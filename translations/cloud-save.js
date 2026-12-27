/*
 * 宝可梦点击 (PokéClicker) v0.10.26 - GitHub 私有仓库云存档模块（gzip + 10 KB 原子分片版）
 * 特性：
 *   - 浏览器原生 CompressionStream('gzip') 压缩 + 每片 ≤ 10 KB 原始字节切片
 *   - 经由 GitHub Git Data API（blobs -> trees -> commits -> ref fast-forward）单次原子提交：
 *       * 单次上传 HTTP 请求体 ≤ ~13.7 KB（稳过 20 KB 网关上限）
 *       * 单次下载 HTTP 响应体 ≤ 10 KB（raw 读取，下行同样稳过 20 KB 上限）
 *       * 每次同步只产生 1 个 Git commit，断片不会留下半截损坏存档
 *       * ref 非快进冲突保护（422）+ 槽位级 SHA-256 与游玩时长对比确认
 *   - 完全向后兼容读取旧的明文 saves/*.json 存档
 *   - Token 仅保存在当前浏览器 localStorage，绝不写入代码或发往第三方服务器
 */
(() => {
    'use strict';

    // 注意：绝不能以 "save" 开头，以免被 SaveSelector.loadSaves() 误识别为游戏存档槽
    const CONFIG_KEY = 'pch_cloud_save_config';
    const META_KEY = 'pch_cloud_meta';
    const BACKUP_KEY = 'pch_cloud_local_backup';
    const API_BASE = 'https://api.github.com';
    const API_VERSION = '2022-11-28';
    const CHUNKED_FORMAT = 'pokeclicker-zh-cloud-chunked-v2';
    const CHUNK_BYTES = 10 * 1024; // 10 KB raw -> Base64 JSON ~13.4 KB，留足 20 KB 余量
    const MAX_CLOUD_SLOTS = 5; // 云端存档槽位上限

    let _sessionToken = '';
    let _autoTimer = null;
    let _busy = false;
    let _storeHooked = false;
    let _remoteList = [];

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (_) {
            return fallback;
        }
    }

    function writeJson(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function loadConfig() {
        const raw = readJson(CONFIG_KEY, {});
        const interval = Number(raw.autoSyncMinutes);
        return {
            ownerRepo: typeof raw.ownerRepo === 'string' ? raw.ownerRepo.trim() : '',
            branch: typeof raw.branch === 'string' && raw.branch.trim() ? raw.branch.trim() : 'main',
            rememberToken: raw.rememberToken !== false,
            token: raw.rememberToken !== false ? (typeof raw.token === 'string' ? raw.token.trim() : '') : _sessionToken,
            autoSyncMinutes: [0, 15, 30, 60].includes(interval) ? interval : 0,
            autoOnManualSave: !!raw.autoOnManualSave,
        };
    }

    function saveConfig(cfg) {
        _sessionToken = cfg.token || '';
        writeJson(CONFIG_KEY, {
            ownerRepo: cfg.ownerRepo.trim(),
            branch: (cfg.branch || 'main').trim(),
            rememberToken: !!cfg.rememberToken,
            token: cfg.rememberToken ? (cfg.token || '').trim() : '',
            autoSyncMinutes: [0, 15, 30, 60].includes(Number(cfg.autoSyncMinutes)) ? Number(cfg.autoSyncMinutes) : 0,
            autoOnManualSave: !!cfg.autoOnManualSave,
        });
    }

    function loadMeta() {
        const raw = readJson(META_KEY, {});
        return raw && typeof raw === 'object' ? raw : {};
    }

    function setSlotMeta(slotKeyPath, info) {
        const meta = loadMeta();
        meta[slotKeyPath] = Object.assign({}, meta[slotKeyPath] || {}, info);
        writeJson(META_KEY, meta);
    }

    function getSlotMeta(slotKeyPath) {
        const meta = loadMeta();
        return meta[slotKeyPath] || {};
    }

    function isInGame() {
        return typeof App !== 'undefined' && !!App.game && typeof player !== 'undefined' && !!player && !document.getElementById('saveSelector');
    }

    function sanitizeKey(key) {
        return String(key || '').replace(/[^A-Za-z0-9_-]/g, '_');
    }

    function getSlotBaseName(saveKey) {
        const k = String(saveKey || '');
        if (!k) return 'default';
        return `slot-${sanitizeKey(k)}`;
    }

    function getManifestPath(saveKey) {
        return `saves/${getSlotBaseName(saveKey)}.manifest.json`;
    }

    function getChunksDir(saveKey) {
        return `saves/${getSlotBaseName(saveKey)}.chunks`;
    }

    function getLegacyPath(saveKey) {
        return `saves/${getSlotBaseName(saveKey)}.json`;
    }

    function getCurrentSaveKey() {
        return typeof Save !== 'undefined' && typeof Save.key === 'string' ? Save.key : '';
    }

    function parseOwnerRepo(ownerRepo) {
        const clean = String(ownerRepo || '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/^\/+|\/+$/g, '');
        const parts = clean.split('/').filter(Boolean);
        if (parts.length !== 2) return null;
        if (!/^[A-Za-z0-9_.-]+$/.test(parts[0]) || !/^[A-Za-z0-9_.-]+$/.test(parts[1])) return null;
        return { owner: parts[0], repo: parts[1], normalized: `${parts[0]}/${parts[1]}` };
    }

    function bytesToBase64(bytes) {
        const chunkSize = 0x8000;
        const parts = [];
        for (let i = 0; i < bytes.length; i += chunkSize) {
            parts.push(String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize)));
        }
        return btoa(parts.join(''));
    }

    function base64ToBytes(b64) {
        const clean = String(b64 || '').replace(/\s+/g, '');
        const bin = atob(clean);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) {
            bytes[i] = bin.charCodeAt(i);
        }
        return bytes;
    }

    function utf8ToBase64(str) {
        return bytesToBase64(new TextEncoder().encode(str));
    }

    function base64ToUtf8(b64) {
        return new TextDecoder().decode(base64ToBytes(b64));
    }

    function encodeRepoPath(path) {
        return String(path || '').split('/').map(encodeURIComponent).join('/');
    }

    function padChunkIndex(i) {
        return String(i).padStart(3, '0');
    }

    function splitBytes(bytes, size = CHUNK_BYTES) {
        const chunks = [];
        if (bytes.length === 0) return chunks;
        for (let offset = 0; offset < bytes.length; offset += size) {
            chunks.push(bytes.subarray(offset, Math.min(offset + size, bytes.length)));
        }
        return chunks;
    }

    function concatBytes(chunks) {
        const total = chunks.reduce((sum, c) => sum + c.length, 0);
        const out = new Uint8Array(total);
        let offset = 0;
        for (const c of chunks) {
            out.set(c, offset);
            offset += c.length;
        }
        return out;
    }

    async function gzipBytes(bytes) {
        if (typeof CompressionStream === 'undefined') {
            throw new Error('当前浏览器不支持原生 gzip 压缩（CompressionStream），请升级 Chrome/Edge/Firefox/Safari。');
        }
        const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'));
        const buf = await new Response(stream).arrayBuffer();
        return new Uint8Array(buf);
    }

    async function gunzipBytes(bytes) {
        if (typeof DecompressionStream === 'undefined') {
            throw new Error('当前浏览器不支持原生 gzip 解压（DecompressionStream），请升级浏览器。');
        }
        const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
        const buf = await new Response(stream).arrayBuffer();
        return new Uint8Array(buf);
    }

    async function sha256Hex(bytes) {
        if (typeof crypto === 'undefined' || !crypto.subtle) return '';
        try {
            const digest = await crypto.subtle.digest('SHA-256', bytes);
            return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
        } catch (_) {
            return '';
        }
    }

    function formatPlaytime(seconds) {
        const s = Math.max(0, Math.floor(Number(seconds) || 0));
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        if (h > 0) return `${h} 小时 ${m} 分钟`;
        if (m > 0) return `${m} 分钟`;
        return `${s} 秒`;
    }

    function formatLocalTime(iso) {
        if (!iso) return '未知';
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return String(iso);
        const pad = (n) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    }

    function extractSecondsPlayed(saveObj) {
        const v = saveObj?.statistics?.secondsPlayed;
        return typeof v === 'number' && Number.isFinite(v) ? v : 0;
    }

    function extractRegion(playerObj) {
        const r = playerObj?._region ?? playerObj?.region;
        return typeof r === 'number' ? r : 0;
    }

    function extractTrainerName(saveObj) {
        return typeof saveObj?.profile?.name === 'string' ? saveObj.profile.name : '';
    }

    function getRegionName(regionIdx) {
        const names = {
            0: '关都',
            1: '城都',
            2: '丰缘',
            3: '神奥',
            4: '合众',
            5: '卡洛斯',
            6: '阿罗拉',
            7: '伽勒尔',
            8: '洗翠',
            9: '帕底亚',
        };
        return names[regionIdx] || `地区 #${regionIdx}`;
    }

    function buildLocalPayload() {
        const saveKey = getCurrentSaveKey();
        if (isInGame() && typeof Save !== 'undefined' && typeof Save.getSaveObject === 'function') {
            Save.store(player, false);
        }
        const rawPlayer = localStorage.getItem(`player${saveKey}`);
        const rawSave = localStorage.getItem(`save${saveKey}`);
        const rawSettings = localStorage.getItem(`settings${saveKey}`);
        if (!rawPlayer || !rawSave) {
            throw new Error('当前没有可上传的本地存档数据。');
        }
        const playerObj = JSON.parse(rawPlayer);
        const saveObj = JSON.parse(rawSave);
        const settingsObj = rawSettings ? JSON.parse(rawSettings) : {};
        const version = (typeof App !== 'undefined' && App.game?.update?.version) ? App.game.update.version : '0.10.26';
        return {
            format: 'pokeclicker-zh-cloud-v1',
            version,
            saveKey,
            savedAt: new Date().toISOString(),
            secondsPlayed: extractSecondsPlayed(saveObj),
            region: extractRegion(playerObj),
            trainerName: extractTrainerName(saveObj),
            player: playerObj,
            save: saveObj,
            settings: settingsObj,
            extras: {
                mapColorsFlag: localStorage.getItem(`pch_map_colors_v1_${saveKey}`),
                safariAutoPrefs: localStorage.getItem('pch_safari_auto_prefs'),
            },
        };
    }

    function validateCloudPayload(json) {
        if (!json || typeof json !== 'object' || !json.player || !json.save) {
            throw new Error('云端文件内容不是有效的 PokéClicker 存档 JSON。');
        }
        return json;
    }

    function isManifestPath(path) {
        return /\.manifest\.json$/i.test(String(path || ''));
    }

    function slotBaseFromFileName(name) {
        return String(name || '').replace(/\.manifest\.json$/i, '').replace(/\.json$/i, '');
    }

    async function fetchRemoteSlotList(cfg, parsed) {
        const ref = encodeURIComponent(cfg.branch || 'main');
        const res = await githubRequest(cfg, `/repos/${parsed.normalized}/contents/saves?ref=${ref}`);
        if (res.status === 404) {
            return [];
        }
        if (!res.ok) {
            throw new Error(describeHttpError(res.status, res.message, 'repo'));
        }
        const files = Array.isArray(res.data)
            ? res.data.filter((f) => f.type === 'file' && /\.json$/i.test(f.name))
            : [];
        const manifestBases = new Set(
            files.filter((f) => isManifestPath(f.name)).map((f) => slotBaseFromFileName(f.name))
        );
        return files
            .filter((f) => isManifestPath(f.name) || !manifestBases.has(slotBaseFromFileName(f.name)))
            .sort((a, b) => a.name.localeCompare(b.name));
    }

    function describeHttpError(status, message, context) {
        const msg = String(message || '');
        if (status === 401) {
            return 'Token 无效或已过期，请检查 Fine-grained PAT。';
        }
        if (status === 403) {
            if (/rate limit/i.test(msg)) {
                return '触发 GitHub API 频率限制，请稍后再试。';
            }
            return '权限不足，请确认 Token 已授予该私有仓库 Contents: Read and write 权限。';
        }
        if (status === 404) {
            if (context === 'repo') {
                return '找不到该仓库或无权访问，请检查「用户名/仓库名」及 Token 仓库授权范围。';
            }
            return '云端暂未找到对应文件。';
        }
        if (status === 409) {
            return '发生并发冲突（另一台设备刚更新过或仓库尚未初始化），请重试或先拉取。';
        }
        if (status === 413) {
            return '单次请求体超过网关上限（HTTP 413）。';
        }
        if (status === 422) {
            return '分支已被其他设备更新（非快进冲突），已中止覆盖以保护远端进度，请先拉取或重试。';
        }
        return `GitHub API 请求失败（HTTP ${status}）${msg ? '：' + msg : ''}`;
    }

    async function githubRequest(cfg, path, options = {}, context = '') {
        const parsed = parseOwnerRepo(cfg.ownerRepo);
        if (!parsed) throw new Error('仓库格式不正确，请填写「用户名/仓库名」。');
        if (!cfg.token) throw new Error('请先填写 GitHub Fine-grained Token。');

        const url = `${API_BASE}${path}`;
        const headers = Object.assign({
            Authorization: `Bearer ${cfg.token}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': API_VERSION,
        }, options.headers || {});

        let resp;
        try {
            resp = await fetch(url, {
                method: options.method || 'GET',
                headers,
                body: options.body,
                cache: 'no-store',
            });
        } catch (_) {
            throw new Error('网络请求失败，无法连接 api.github.com（若当前环境需代理请先开启）。');
        }

        if (options.binary && resp.ok) {
            const buf = await resp.arrayBuffer();
            return { ok: true, status: resp.status, bytes: new Uint8Array(buf) };
        }
        if (options.raw && resp.ok) {
            return { ok: true, status: resp.status, text: await resp.text() };
        }

        let data = null;
        const text = await resp.text();
        if (text) {
            try { data = JSON.parse(text); } catch (_) { data = null; }
        }
        return {
            ok: resp.ok,
            status: resp.status,
            data,
            message: data?.message || text.slice(0, 200),
        };
    }

    async function fetchBranchHead(cfg, parsed) {
        const branch = encodeURIComponent(cfg.branch || 'main');
        const refRes = await githubRequest(cfg, `/repos/${parsed.normalized}/git/ref/heads/${branch}`);
        if (refRes.status === 404 || refRes.status === 409) {
            return null;
        }
        if (!refRes.ok) {
            throw new Error(describeHttpError(refRes.status, refRes.message, 'repo'));
        }
        const commitSha = refRes.data?.object?.sha;
        if (!commitSha) return null;
        const commitRes = await githubRequest(cfg, `/repos/${parsed.normalized}/git/commits/${encodeURIComponent(commitSha)}`);
        if (!commitRes.ok) {
            throw new Error(describeHttpError(commitRes.status, commitRes.message, 'repo'));
        }
        return {
            commitSha,
            treeSha: commitRes.data?.tree?.sha || '',
        };
    }

    async function seedEmptyRepo(cfg, parsed) {
        const res = await githubRequest(cfg, `/repos/${parsed.normalized}/contents/saves/.keep`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: 'chore: initialize saves directory',
                content: utf8ToBase64(''),
                branch: cfg.branch || 'main',
            }),
        }, 'repo');
        if (!res.ok) {
            throw new Error(describeHttpError(res.status, res.message, 'repo'));
        }
    }

    async function fetchManifest(cfg, parsed, manifestPath) {
        const ref = encodeURIComponent(cfg.branch || 'main');
        const res = await githubRequest(cfg, `/repos/${parsed.normalized}/contents/${encodeRepoPath(manifestPath)}?ref=${ref}`, {
            headers: { Accept: 'application/vnd.github.raw' },
            raw: true,
        });
        if (res.status === 404) return null;
        if (!res.ok) {
            throw new Error(describeHttpError(res.status, res.message, 'file'));
        }
        const manifest = JSON.parse(res.text);
        if (!manifest || manifest.format !== CHUNKED_FORMAT || !Array.isArray(manifest.chunks)) {
            throw new Error('云端 manifest 文件格式无效。');
        }
        return manifest;
    }

    async function fetchChunkedSave(cfg, parsed, manifest, onProgress) {
        const parts = [];
        for (let i = 0; i < manifest.chunks.length; i++) {
            const sha = manifest.chunks[i];
            if (typeof onProgress === 'function') onProgress(i + 1, manifest.chunks.length);
            const blobRes = await githubRequest(cfg, `/repos/${parsed.normalized}/git/blobs/${encodeURIComponent(sha)}`, {
                headers: { Accept: 'application/vnd.github.raw' },
                binary: true,
            });
            if (!blobRes.ok) {
                throw new Error(describeHttpError(blobRes.status, blobRes.message, 'file'));
            }
            parts.push(blobRes.bytes);
        }
        const gzData = concatBytes(parts);
        if (typeof manifest.gzBytes === 'number' && gzData.length !== manifest.gzBytes) {
            throw new Error(`云端分片大小校验失败（期望 ${manifest.gzBytes} 字节，实得 ${gzData.length} 字节）。`);
        }
        if (manifest.gzSha256) {
            const actualHash = await sha256Hex(gzData);
            if (actualHash && actualHash !== manifest.gzSha256) {
                throw new Error('云端分片 SHA-256 校验失败，文件可能已损坏。');
            }
        }
        const rawBytes = await gunzipBytes(gzData);
        const rawText = new TextDecoder().decode(rawBytes);
        const json = validateCloudPayload(JSON.parse(rawText));
        return {
            isChunked: true,
            manifest,
            json,
            gzSha256: manifest.gzSha256 || '',
            secondsPlayed: typeof manifest.secondsPlayed === 'number' ? manifest.secondsPlayed : extractSecondsPlayed(json.save),
            savedAt: manifest.savedAt || json.savedAt || '',
            trainerName: manifest.trainerName || json.trainerName || extractTrainerName(json.save),
            region: typeof manifest.region === 'number' ? manifest.region : extractRegion(json.player),
        };
    }

    async function fetchLegacySave(cfg, parsed, legacyPath) {
        const ref = encodeURIComponent(cfg.branch || 'main');
        const res = await githubRequest(cfg, `/repos/${parsed.normalized}/contents/${encodeRepoPath(legacyPath)}?ref=${ref}`);
        if (res.status === 404) return null;
        if (!res.ok) {
            throw new Error(describeHttpError(res.status, res.message, 'file'));
        }
        let rawText = '';
        if (res.data?.content) {
            rawText = base64ToUtf8(res.data.content);
        } else if (res.data?.sha) {
            const blobRes = await githubRequest(cfg, `/repos/${parsed.normalized}/git/blobs/${encodeURIComponent(res.data.sha)}`, {
                headers: { Accept: 'application/vnd.github.raw' },
                raw: true,
            });
            if (!blobRes.ok) {
                throw new Error(describeHttpError(blobRes.status, blobRes.message, 'file'));
            }
            rawText = blobRes.text;
        } else {
            throw new Error('未能读取旧版云端存档内容。');
        }
        const json = validateCloudPayload(JSON.parse(rawText));
        return {
            isChunked: false,
            sha: res.data?.sha || '',
            json,
            gzSha256: '',
            secondsPlayed: typeof json.secondsPlayed === 'number' ? json.secondsPlayed : extractSecondsPlayed(json.save),
            savedAt: json.savedAt || '',
            trainerName: json.trainerName || extractTrainerName(json.save),
            region: typeof json.region === 'number' ? json.region : extractRegion(json.player),
        };
    }

    async function createGitBlob(cfg, parsed, content, encoding) {
        const res = await githubRequest(cfg, `/repos/${parsed.normalized}/git/blobs`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content, encoding }),
        }, 'file');
        if (!res.ok || !res.data?.sha) {
            throw new Error(describeHttpError(res.status, res.message, 'file'));
        }
        return res.data.sha;
    }

    function notify(message, type = 'info') {
        if (typeof Notifier !== 'undefined' && Notifier.notify && typeof NotificationConstants !== 'undefined') {
            const opt = NotificationConstants.NotificationOption[type] ?? NotificationConstants.NotificationOption.info;
            Notifier.notify({
                title: 'GitHub 云存档',
                message,
                type: opt,
                timeout: type === 'danger' ? 10000 : 5000,
            });
        }
    }

    function setStatus(message, tone = 'muted') {
        const el = document.getElementById('cloudSaveStatus');
        if (!el) return;
        el.textContent = message;
        el.className = `small mb-2 text-${tone}`;
    }

    function backupLocalSave(saveKey) {
        const backup = {
            backedUpAt: new Date().toISOString(),
            saveKey,
            player: localStorage.getItem(`player${saveKey}`),
            save: localStorage.getItem(`save${saveKey}`),
            settings: localStorage.getItem(`settings${saveKey}`),
            mapColorsFlag: localStorage.getItem(`pch_map_colors_v1_${saveKey}`),
            safariAutoPrefs: localStorage.getItem('pch_safari_auto_prefs'),
        };
        writeJson(BACKUP_KEY, backup);
    }

    function applyCloudPayload(targetKey, payload, syncInfo = {}) {
        backupLocalSave(targetKey);
        localStorage.setItem(`player${targetKey}`, JSON.stringify(payload.player));
        localStorage.setItem(`save${targetKey}`, JSON.stringify(payload.save));
        if (payload.settings && typeof payload.settings === 'object') {
            localStorage.setItem(`settings${targetKey}`, JSON.stringify(payload.settings));
        } else {
            localStorage.removeItem(`settings${targetKey}`);
        }
        if (payload.extras?.mapColorsFlag) {
            localStorage.setItem(`pch_map_colors_v1_${targetKey}`, String(payload.extras.mapColorsFlag));
        }
        if (payload.extras?.safariAutoPrefs) {
            localStorage.setItem('pch_safari_auto_prefs', String(payload.extras.safariAutoPrefs));
        }
        const manifestPath = getManifestPath(targetKey);
        setSlotMeta(manifestPath, {
            lastSyncedGzSha256: syncInfo.gzSha256 || '',
            lastSyncedAt: syncInfo.savedAt || payload.savedAt || new Date().toISOString(),
            lastAction: '拉取成功',
            lastActionAt: new Date().toISOString(),
        });
        window.onbeforeunload = () => {};
        location.reload();
    }

    function renderRemoteList() {
        const countEl = document.getElementById('cloudSaveSlotCount');
        if (countEl) countEl.textContent = `${_remoteList.length} / ${MAX_CLOUD_SLOTS}`;
        const container = document.getElementById('cloudSaveList');
        if (!container) return;
        container.textContent = '';
        if (!_remoteList.length) {
            const empty = document.createElement('div');
            empty.className = 'text-muted small py-2 text-center';
            empty.textContent = '云端 saves/ 目录下暂无存档文件';
            container.appendChild(empty);
            return;
        }
        _remoteList.forEach((item) => {
            const row = document.createElement('div');
            row.className = 'd-flex align-items-center justify-content-between border-bottom py-2 px-1';

            const info = document.createElement('div');
            info.className = 'small text-left mr-2 flex-grow-1';
            const title = document.createElement('div');
            title.className = 'font-weight-bold';
            const isChunked = isManifestPath(item.path);
            title.textContent = isChunked
                ? `${item.name.replace(/\.manifest\.json$/i, '')}（gzip 分片）`
                : `${item.name}（旧明文）`;
            const sub = document.createElement('div');
            sub.className = 'text-muted';
            sub.textContent = isChunked ? `索引文件：${item.path}` : `大小：${(item.size / 1024).toFixed(1)} KB`;
            info.appendChild(title);
            info.appendChild(sub);

            const actions = document.createElement('div');
            actions.className = 'd-flex flex-shrink-0';
            actions.style.gap = '4px';

            const pullBtn = document.createElement('button');
            pullBtn.type = 'button';
            pullBtn.className = 'btn btn-sm btn-outline-primary';
            pullBtn.textContent = '拉取';
            pullBtn.addEventListener('click', () => {
                CloudSave.pull(item.path);
            });

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'btn btn-sm btn-outline-danger';
            delBtn.textContent = '删除';
            delBtn.addEventListener('click', () => {
                CloudSave.remove(item.path);
            });

            actions.appendChild(pullBtn);
            actions.appendChild(delBtn);

            row.appendChild(info);
            row.appendChild(actions);
            container.appendChild(row);
        });
    }

    function syncFormFromConfig() {
        const cfg = loadConfig();
        const repoEl = document.getElementById('cloudSaveRepo');
        const branchEl = document.getElementById('cloudSaveBranch');
        const tokenEl = document.getElementById('cloudSaveToken');
        const rememberEl = document.getElementById('cloudSaveRememberToken');
        const autoMinEl = document.getElementById('cloudSaveAutoMinutes');
        const autoManualEl = document.getElementById('cloudSaveAutoManual');

        if (repoEl) repoEl.value = cfg.ownerRepo;
        if (branchEl) branchEl.value = cfg.branch;
        if (tokenEl) tokenEl.value = cfg.token;
        if (rememberEl) rememberEl.checked = cfg.rememberToken;
        if (autoMinEl) autoMinEl.value = String(cfg.autoSyncMinutes);
        if (autoManualEl) autoManualEl.checked = cfg.autoOnManualSave;

        CloudSave.refreshUI();
    }

    function readConfigFromForm() {
        const repoEl = document.getElementById('cloudSaveRepo');
        const branchEl = document.getElementById('cloudSaveBranch');
        const tokenEl = document.getElementById('cloudSaveToken');
        const rememberEl = document.getElementById('cloudSaveRememberToken');
        const autoMinEl = document.getElementById('cloudSaveAutoMinutes');
        const autoManualEl = document.getElementById('cloudSaveAutoManual');
        return {
            ownerRepo: repoEl ? repoEl.value.trim() : loadConfig().ownerRepo,
            branch: branchEl && branchEl.value.trim() ? branchEl.value.trim() : 'main',
            token: tokenEl ? tokenEl.value.trim() : loadConfig().token,
            rememberToken: rememberEl ? rememberEl.checked : true,
            autoSyncMinutes: autoMinEl ? Number(autoMinEl.value) : 0,
            autoOnManualSave: autoManualEl ? autoManualEl.checked : false,
        };
    }

    const CloudSave = {
        open() {
            syncFormFromConfig();
            this.installHooks();
            this.applyAutoTimer();
        },

        refreshUI() {
            const inGame = isInGame();
            const saveKey = getCurrentSaveKey();
            const manifestPath = getManifestPath(saveKey);
            const meta = getSlotMeta(manifestPath);
            const backup = readJson(BACKUP_KEY, null);

            const modeEl = document.getElementById('cloudSaveMode');
            if (modeEl) modeEl.textContent = inGame ? '游戏中' : '选档界面';

            const slotEl = document.getElementById('cloudSaveSlotPath');
            if (slotEl) slotEl.textContent = inGame ? manifestPath : '（进入存档后自动匹配槽位，或从下方列表拉取）';

            const localTimeEl = document.getElementById('cloudSaveLocalTime');
            if (localTimeEl) {
                if (inGame) {
                    const sec = App.game.statistics?.secondsPlayed ? App.game.statistics.secondsPlayed() : 0;
                    localTimeEl.textContent = formatPlaytime(sec);
                } else {
                    localTimeEl.textContent = '未加载存档';
                }
            }

            const lastEl = document.getElementById('cloudSaveLastSync');
            if (lastEl) {
                lastEl.textContent = meta.lastActionAt
                    ? `${meta.lastAction || '已同步'}（${formatLocalTime(meta.lastActionAt)}）`
                    : '尚未同步';
            }

            const uploadBtn = document.getElementById('cloudSaveUploadBtn');
            if (uploadBtn) uploadBtn.disabled = !inGame;

            const pullCurrentBtn = document.getElementById('cloudSavePullCurrentBtn');
            if (pullCurrentBtn) pullCurrentBtn.disabled = !inGame;

            const restoreBtn = document.getElementById('cloudSaveRestoreBackupBtn');
            if (restoreBtn) {
                if (backup && backup.player && backup.save) {
                    restoreBtn.style.display = '';
                    restoreBtn.textContent = `恢复上次拉取前本地备份（${formatLocalTime(backup.backedUpAt)}）`;
                } else {
                    restoreBtn.style.display = 'none';
                }
            }
        },

        saveFormConfig() {
            const cfg = readConfigFromForm();
            if (cfg.ownerRepo && !parseOwnerRepo(cfg.ownerRepo)) {
                setStatus('仓库格式应为「用户名/仓库名」，例如 example/pokeclicker-saves。', 'danger');
                return false;
            }
            saveConfig(cfg);
            this.applyAutoTimer();
            this.refreshUI();
            setStatus(cfg.rememberToken ? '配置已保存到本机浏览器（localStorage）。' : '配置已保存（Token 仅本次页面有效，刷新后需重填）。', 'success');
            return true;
        },

        clearConfig() {
            if (!window.confirm('确定清除本机保存的云存档仓库与 Token 配置吗？（不会删除云端或本地游戏存档）')) {
                return;
            }
            _sessionToken = '';
            localStorage.removeItem(CONFIG_KEY);
            localStorage.removeItem(META_KEY);
            _remoteList = [];
            this.applyAutoTimer();
            syncFormFromConfig();
            renderRemoteList();
            setStatus('已清除本机云存档配置。', 'info');
        },

        toggleTokenVisibility() {
            const el = document.getElementById('cloudSaveToken');
            const btn = document.getElementById('cloudSaveTokenToggle');
            if (!el) return;
            const show = el.type === 'password';
            el.type = show ? 'text' : 'password';
            if (btn) btn.textContent = show ? '隐藏' : '显示';
        },

        async testConnection() {
            if (!this.saveFormConfig()) return;
            const cfg = loadConfig();
            const parsed = parseOwnerRepo(cfg.ownerRepo);
            if (!parsed || !cfg.token) {
                setStatus('请先填写有效的「用户名/仓库名」和 GitHub Token。', 'danger');
                return;
            }
            setStatus('正在测试连接……', 'info');
            try {
                const res = await githubRequest(cfg, `/repos/${parsed.normalized}`, {}, 'repo');
                if (!res.ok) {
                    throw new Error(describeHttpError(res.status, res.message, 'repo'));
                }
                const isPrivate = !!res.data?.private;
                const pushPerm = res.data?.permissions?.push;
                const warn = !isPrivate ? '（警告：该仓库是公开的，建议改为私有！）' : (pushPerm === false ? '（警告：当前 Token 似乎没有写入权限）' : '');
                setStatus(`连接成功：${res.data.full_name}（${isPrivate ? '私有仓库' : '公开仓库'}）${warn}`, isPrivate && pushPerm !== false ? 'success' : 'warning');
                await this.listRemoteSaves(true);
            } catch (err) {
                setStatus(err.message || String(err), 'danger');
            }
        },

        async listRemoteSaves(silent = false) {
            const cfg = loadConfig();
            const parsed = parseOwnerRepo(cfg.ownerRepo);
            if (!parsed || !cfg.token) {
                if (!silent) setStatus('请先填写并保存仓库名和 Token。', 'danger');
                return [];
            }
            if (!silent) setStatus('正在读取云端存档列表……', 'info');
            try {
                _remoteList = await fetchRemoteSlotList(cfg, parsed);
                renderRemoteList();
                if (!silent) {
                    setStatus(_remoteList.length ? `已加载 ${_remoteList.length}/${MAX_CLOUD_SLOTS} 个云端存档。` : '云端 saves/ 目录为空（尚未上传过存档）。', _remoteList.length ? 'success' : 'info');
                }
                return _remoteList;
            } catch (err) {
                if (!silent) setStatus(err.message || String(err), 'danger');
                return [];
            }
        },

        async upload(options = {}) {
            const isAuto = !!options.auto;
            if (_busy) return false;
            if (!isInGame()) {
                if (!isAuto) setStatus('请先进入一个存档再上传。', 'warning');
                return false;
            }
            if (!isAuto && !this.saveFormConfig()) return false;
            const cfg = loadConfig();
            const parsed = parseOwnerRepo(cfg.ownerRepo);
            if (!parsed || !cfg.token) {
                if (!isAuto) setStatus('请先填写并保存仓库名和 GitHub Token。', 'danger');
                return false;
            }

            _busy = true;
            try {
                if (!isAuto) setStatus('正在压缩并检查云端版本……', 'info');
                const payload = buildLocalPayload();
                const manifestPath = getManifestPath(payload.saveKey);
                const chunksDir = getChunksDir(payload.saveKey);
                const slotMeta = getSlotMeta(manifestPath);

                const rawStr = JSON.stringify(payload);
                const rawBytes = new TextEncoder().encode(rawStr);
                const gzData = await gzipBytes(rawBytes);
                const gzHash = await sha256Hex(gzData);
                const chunks = splitBytes(gzData, CHUNK_BYTES);

                // 确保分支存在（若为全新空仓库，先写入 saves/.keep 初始化分支）
                let head = await fetchBranchHead(cfg, parsed);
                if (!head) {
                    await seedEmptyRepo(cfg, parsed);
                    head = await fetchBranchHead(cfg, parsed);
                    if (!head) throw new Error('初始化仓库分支失败，请检查分支名是否正确。');
                }

                // 冲突检测 + 云端槽位上限（5 个）检查
                const slotBase = getSlotBaseName(payload.saveKey);
                const remoteSlots = await fetchRemoteSlotList(cfg, parsed);
                const slotExists = remoteSlots.some((f) => slotBaseFromFileName(f.name) === slotBase);
                if (!slotExists && remoteSlots.length >= MAX_CLOUD_SLOTS) {
                    const msg = `云端存档槽位已达上限（${remoteSlots.length}/${MAX_CLOUD_SLOTS}），请先在下方列表删除不需要的云端存档后再上传新槽位。`;
                    setStatus(msg, 'warning');
                    if (!isAuto) notify(msg, 'warning');
                    _remoteList = remoteSlots;
                    renderRemoteList();
                    return false;
                }
                const existingManifest = await fetchManifest(cfg, parsed, manifestPath);
                if (existingManifest) {
                    const cloudNewerPlaytime = (existingManifest.secondsPlayed || 0) > payload.secondsPlayed;
                    const hashDiverged = !!slotMeta.lastSyncedGzSha256 && !!existingManifest.gzSha256 && existingManifest.gzSha256 !== slotMeta.lastSyncedGzSha256;
                    if (cloudNewerPlaytime || hashDiverged) {
                        const msg = `检测到云端存档可能较新或已被其他设备修改：\n` +
                            `• 本地：游玩 ${formatPlaytime(payload.secondsPlayed)}\n` +
                            `• 云端：游玩 ${formatPlaytime(existingManifest.secondsPlayed || 0)}（${formatLocalTime(existingManifest.savedAt)}）\n` +
                            (isAuto ? '\n自动上传已取消，请手动打开云存档确认。' : '\n确定要用本地存档覆盖云端吗？');
                        if (isAuto) {
                            setSlotMeta(manifestPath, { lastAction: '自动上传跳过（云端有更新）', lastActionAt: new Date().toISOString() });
                            notify('云端存档已被其他设备更新，已跳过自动上传以免覆盖。', 'warning');
                            setStatus('云端存档较新，已跳过自动上传。', 'warning');
                            this.refreshUI();
                            return false;
                        }
                        if (!window.confirm(msg)) {
                            setStatus('已取消上传。', 'info');
                            return false;
                        }
                    }
                }

                // 逐片上传压缩数据（每片请求体 ≤ ~13.7 KB）
                const chunkShas = [];
                for (let i = 0; i < chunks.length; i++) {
                    if (!isAuto) setStatus(`正在上传分片 ${i + 1}/${chunks.length}（每片 ≤ 10 KB 原始数据）……`, 'info');
                    const sha = await createGitBlob(cfg, parsed, bytesToBase64(chunks[i]), 'base64');
                    chunkShas.push(sha);
                }

                const manifest = {
                    format: CHUNKED_FORMAT,
                    encoding: 'gzip',
                    version: payload.version,
                    saveKey: payload.saveKey,
                    savedAt: payload.savedAt,
                    secondsPlayed: payload.secondsPlayed,
                    region: payload.region,
                    trainerName: payload.trainerName,
                    rawBytes: rawBytes.length,
                    gzBytes: gzData.length,
                    gzSha256: gzHash,
                    chunkBytes: CHUNK_BYTES,
                    chunksDir,
                    chunks: chunkShas,
                };
                const manifestBlobSha = await createGitBlob(cfg, parsed, JSON.stringify(manifest, null, 2), 'utf-8');

                const treeEntries = chunkShas.map((sha, i) => ({
                    path: `${chunksDir}/${padChunkIndex(i)}.gzp`,
                    mode: '100644',
                    type: 'blob',
                    sha,
                }));
                treeEntries.push({
                    path: manifestPath,
                    mode: '100644',
                    type: 'blob',
                    sha: manifestBlobSha,
                });
                // 若上次分片数更多，删除多余的旧分片文件保持仓库整洁
                if (existingManifest && existingManifest.chunks.length > chunkShas.length) {
                    const oldDir = existingManifest.chunksDir || chunksDir;
                    for (let i = chunkShas.length; i < existingManifest.chunks.length; i++) {
                        treeEntries.push({
                            path: `${oldDir}/${padChunkIndex(i)}.gzp`,
                            mode: '100644',
                            type: 'blob',
                            sha: null,
                        });
                    }
                }

                const treeRes = await githubRequest(cfg, `/repos/${parsed.normalized}/git/trees`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ base_tree: head.treeSha, tree: treeEntries }),
                }, 'file');
                if (!treeRes.ok || !treeRes.data?.sha) {
                    throw new Error(describeHttpError(treeRes.status, treeRes.message, 'file'));
                }

                const slotLabel = getSlotBaseName(payload.saveKey);
                const commitMsg = `sync ${slotLabel} | ${(gzData.length / 1024).toFixed(1)}KB (${chunkShas.length}片) | 游玩 ${formatPlaytime(payload.secondsPlayed)}`;
                const commitRes = await githubRequest(cfg, `/repos/${parsed.normalized}/git/commits`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        message: commitMsg,
                        tree: treeRes.data.sha,
                        parents: [head.commitSha],
                    }),
                }, 'file');
                if (!commitRes.ok || !commitRes.data?.sha) {
                    throw new Error(describeHttpError(commitRes.status, commitRes.message, 'file'));
                }

                const branch = encodeURIComponent(cfg.branch || 'main');
                const refUpdateRes = await githubRequest(cfg, `/repos/${parsed.normalized}/git/refs/heads/${branch}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sha: commitRes.data.sha, force: false }),
                }, 'file');
                if (!refUpdateRes.ok) {
                    throw new Error(describeHttpError(refUpdateRes.status, refUpdateRes.message, 'file'));
                }

                setSlotMeta(manifestPath, {
                    lastSyncedGzSha256: gzHash,
                    lastSyncedCommitSha: commitRes.data.sha,
                    lastSyncedAt: payload.savedAt,
                    lastAction: isAuto ? `自动上传成功（${chunkShas.length} 片）` : `上传成功（${chunkShas.length} 片）`,
                    lastActionAt: new Date().toISOString(),
                });
                const maxRawChunkKB = (chunks.reduce((m, c) => Math.max(m, c.length), 0) / 1024).toFixed(1);
                const tip = `已上传 ${manifestPath}：原始 ${(rawBytes.length / 1024).toFixed(1)} KB → gzip ${(gzData.length / 1024).toFixed(1)} KB，共 ${chunkShas.length} 片（最大单片 ${maxRawChunkKB} KB）。`;
                setStatus(tip, 'success');
                if (!isAuto) notify(tip, 'success');
                this.refreshUI();
                await this.listRemoteSaves(true);
                return true;
            } catch (err) {
                const msg = err.message || String(err);
                setStatus(msg, 'danger');
                if (!isAuto) notify(`上传失败：${msg}`, 'danger');
                return false;
            } finally {
                _busy = false;
            }
        },

        async pull(explicitPath = '') {
            if (_busy) return false;
            if (!this.saveFormConfig()) return false;
            const cfg = loadConfig();
            const parsed = parseOwnerRepo(cfg.ownerRepo);
            if (!parsed || !cfg.token) {
                setStatus('请先填写并保存仓库名和 GitHub Token。', 'danger');
                return false;
            }

            const inGame = isInGame();
            const currentKey = getCurrentSaveKey();
            _busy = true;
            try {
                let remote = null;
                let sourcePath = explicitPath;

                if (explicitPath) {
                    setStatus(`正在读取 ${explicitPath}……`, 'info');
                    if (isManifestPath(explicitPath)) {
                        const manifest = await fetchManifest(cfg, parsed, explicitPath);
                        if (manifest) {
                            remote = await fetchChunkedSave(cfg, parsed, manifest, (cur, tot) => {
                                setStatus(`正在下载分片 ${cur}/${tot}（每片 ≤ 10 KB）……`, 'info');
                            });
                        }
                    } else {
                        remote = await fetchLegacySave(cfg, parsed, explicitPath);
                    }
                } else {
                    const manifestPath = getManifestPath(currentKey);
                    setStatus(`正在读取 ${manifestPath}……`, 'info');
                    const manifest = await fetchManifest(cfg, parsed, manifestPath);
                    if (manifest) {
                        sourcePath = manifestPath;
                        remote = await fetchChunkedSave(cfg, parsed, manifest, (cur, tot) => {
                            setStatus(`正在下载分片 ${cur}/${tot}（每片 ≤ 10 KB）……`, 'info');
                        });
                    } else {
                        const legacyPath = getLegacyPath(currentKey);
                        remote = await fetchLegacySave(cfg, parsed, legacyPath);
                        if (remote) sourcePath = legacyPath;
                    }
                }

                if (!remote) {
                    setStatus(`云端未找到存档（${sourcePath || getManifestPath(currentKey)}）。`, 'warning');
                    return false;
                }

                const targetKey = inGame
                    ? currentKey
                    : (typeof remote.json.saveKey === 'string' ? remote.json.saveKey : '');
                const localRaw = localStorage.getItem(`save${targetKey}`);
                let localDesc = '（本机暂无该槽位存档）';
                if (localRaw) {
                    try {
                        const localSaveObj = JSON.parse(localRaw);
                        localDesc = `游玩 ${formatPlaytime(extractSecondsPlayed(localSaveObj))}`;
                    } catch (_) {
                        localDesc = '（本机已有存档）';
                    }
                }
                const cloudTrainer = remote.trainerName ? `${remote.trainerName} | ` : '';
                const formatTag = remote.isChunked
                    ? `gzip 分片（${remote.manifest.chunks.length} 片，${(remote.manifest.gzBytes / 1024).toFixed(1)} KB）`
                    : '旧版明文 JSON';
                const confirmMsg =
                    `即将从云端拉取：${sourcePath}\n` +
                    `• 格式：${formatTag}\n` +
                    `• 云端：${cloudTrainer}${getRegionName(remote.region)} | 游玩 ${formatPlaytime(remote.secondsPlayed)}（${formatLocalTime(remote.savedAt)}）\n` +
                    `• 本地目标槽位（${targetKey || 'default'}）：${localDesc}\n\n` +
                    `拉取前会自动备份本地原档到本机浏览器，随后刷新页面加载云端存档。\n确定继续吗？`;

                if (!window.confirm(confirmMsg)) {
                    setStatus('已取消拉取。', 'info');
                    return false;
                }

                applyCloudPayload(targetKey, remote.json, {
                    gzSha256: remote.gzSha256,
                    savedAt: remote.savedAt,
                });
                return true;
            } catch (err) {
                const msg = err.message || String(err);
                setStatus(msg, 'danger');
                notify(`拉取失败：${msg}`, 'danger');
                return false;
            } finally {
                _busy = false;
            }
        },

        async remove(targetPath) {
            if (_busy || !targetPath) return false;
            if (!this.saveFormConfig()) return false;
            const cfg = loadConfig();
            const parsed = parseOwnerRepo(cfg.ownerRepo);
            if (!parsed || !cfg.token) {
                setStatus('请先填写并保存仓库名和 GitHub Token。', 'danger');
                return false;
            }
            if (!window.confirm(`确定从云端仓库永久删除 ${targetPath} 及其分片文件吗？（不会影响本机存档）`)) {
                return false;
            }
            _busy = true;
            try {
                setStatus(`正在删除云端存档 ${targetPath}……`, 'info');
                const head = await fetchBranchHead(cfg, parsed);
                if (!head) {
                    setStatus('云端分支不存在或仓库为空。', 'warning');
                    return false;
                }
                const treeEntries = [{ path: targetPath, mode: '100644', type: 'blob', sha: null }];
                if (isManifestPath(targetPath)) {
                    const manifest = await fetchManifest(cfg, parsed, targetPath);
                    if (manifest && Array.isArray(manifest.chunks)) {
                        const chunksDir = manifest.chunksDir || targetPath.replace(/\.manifest\.json$/i, '.chunks');
                        for (let i = 0; i < manifest.chunks.length; i++) {
                            treeEntries.push({
                                path: `${chunksDir}/${padChunkIndex(i)}.gzp`,
                                mode: '100644',
                                type: 'blob',
                                sha: null,
                            });
                        }
                    }
                }
                const treeRes = await githubRequest(cfg, `/repos/${parsed.normalized}/git/trees`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ base_tree: head.treeSha, tree: treeEntries }),
                }, 'file');
                if (!treeRes.ok || !treeRes.data?.sha) {
                    throw new Error(describeHttpError(treeRes.status, treeRes.message, 'file'));
                }
                const commitRes = await githubRequest(cfg, `/repos/${parsed.normalized}/git/commits`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        message: `chore: delete cloud save ${slotBaseFromFileName(targetPath.split('/').pop())}`,
                        tree: treeRes.data.sha,
                        parents: [head.commitSha],
                    }),
                }, 'file');
                if (!commitRes.ok || !commitRes.data?.sha) {
                    throw new Error(describeHttpError(commitRes.status, commitRes.message, 'file'));
                }
                const branch = encodeURIComponent(cfg.branch || 'main');
                const refUpdateRes = await githubRequest(cfg, `/repos/${parsed.normalized}/git/refs/heads/${branch}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ sha: commitRes.data.sha, force: false }),
                }, 'file');
                if (!refUpdateRes.ok) {
                    throw new Error(describeHttpError(refUpdateRes.status, refUpdateRes.message, 'file'));
                }
                const meta = loadMeta();
                delete meta[targetPath];
                writeJson(META_KEY, meta);
                _remoteList = await fetchRemoteSlotList(cfg, parsed);
                renderRemoteList();
                this.refreshUI();
                const tip = `已删除云端存档 ${targetPath}（当前 ${_remoteList.length}/${MAX_CLOUD_SLOTS}）。`;
                setStatus(tip, 'success');
                notify(tip, 'info');
                return true;
            } catch (err) {
                const msg = err.message || String(err);
                setStatus(msg, 'danger');
                notify(`删除失败：${msg}`, 'danger');
                return false;
            } finally {
                _busy = false;
            }
        },

        restoreLocalBackup() {
            const backup = readJson(BACKUP_KEY, null);
            if (!backup || !backup.player || !backup.save) {
                setStatus('没有可恢复的本地备份。', 'warning');
                return;
            }
            const k = typeof backup.saveKey === 'string' ? backup.saveKey : '';
            if (!window.confirm(`确定恢复 ${formatLocalTime(backup.backedUpAt)} 备份的本地存档（槽位 ${k || 'default'}）吗？当前进度会被替换。`)) {
                return;
            }
            localStorage.setItem(`player${k}`, backup.player);
            localStorage.setItem(`save${k}`, backup.save);
            if (backup.settings) {
                localStorage.setItem(`settings${k}`, backup.settings);
            } else {
                localStorage.removeItem(`settings${k}`);
            }
            if (backup.mapColorsFlag) {
                localStorage.setItem(`pch_map_colors_v1_${k}`, backup.mapColorsFlag);
            }
            if (backup.safariAutoPrefs) {
                localStorage.setItem('pch_safari_auto_prefs', backup.safariAutoPrefs);
            }
            window.onbeforeunload = () => {};
            location.reload();
        },

        applyAutoTimer() {
            if (_autoTimer) {
                clearInterval(_autoTimer);
                _autoTimer = null;
            }
            const cfg = loadConfig();
            if (cfg.autoSyncMinutes > 0 && parseOwnerRepo(cfg.ownerRepo) && cfg.token) {
                _autoTimer = setInterval(() => {
                    if (isInGame()) {
                        CloudSave.upload({ auto: true });
                    }
                }, cfg.autoSyncMinutes * 60 * 1000);
            }
        },

        installHooks() {
            if (_storeHooked || typeof Save === 'undefined' || typeof Save.store !== 'function') return;
            const origStore = Save.store;
            Save.store = function (p, showNotification = false) {
                const ret = origStore.call(this, p, showNotification);
                if (showNotification === true && isInGame()) {
                    const cfg = loadConfig();
                    if (cfg.autoOnManualSave && parseOwnerRepo(cfg.ownerRepo) && cfg.token) {
                        setTimeout(() => CloudSave.upload({ auto: true }), 100);
                    }
                }
                return ret;
            };
            _storeHooked = true;
        },

        // 暴露内部纯函数供单测校验
        _internal: {
            parseOwnerRepo,
            getManifestPath,
            getChunksDir,
            getLegacyPath,
            bytesToBase64,
            base64ToBytes,
            utf8ToBase64,
            base64ToUtf8,
            splitBytes,
            concatBytes,
            gzipBytes,
            gunzipBytes,
            sha256Hex,
            validateCloudPayload,
            describeHttpError,
            formatPlaytime,
            CHUNK_BYTES,
            MAX_CLOUD_SLOTS,
            CHUNKED_FORMAT,
            CONFIG_KEY,
            META_KEY,
            BACKUP_KEY,
        },
    };

    window.CloudSave = CloudSave;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            CloudSave.installHooks();
            CloudSave.applyAutoTimer();
        });
    } else {
        CloudSave.installHooks();
        CloudSave.applyAutoTimer();
    }
})();
