/*
 * 宝可梦点击 (PokéClicker) v0.10.26 - 树果图鉴变异配方与来源模块
 * 直接读取游戏运行时的 App.game.farming.mutations、dungeonList 与 pokemonList：
 *   1. 在 #berryDexModal 与 #berryDexPreviewTable 中实时展示：
 *      - 变异获得方式（全部 12 类 Mutation 子类 + 本存档训练家 ID 专属 Enigma 谜之果 4 方位配方）
 *      - 其他获得途径（地牢宝箱掉落、野生宝可梦携带掉落、粉红主题公园任务线等）
 *      - 可用于变异出（反向索引，支持一键点击跳转到目标树果）
 *   2. 保留未解锁树果的黑剪影，但支持点击直接查看配方与来源（与宝可梦图鉴体验一致）
 */
(() => {
    'use strict';

    const FLAVOR_ZH = ['辣', '涩', '甜', '苦', '酸'];
    const STAGE_ZH = {
        0: '种子',
        1: '发芽',
        2: '长大',
        3: '开花',
        4: '成熟',
    };
    const TIER_ZH = {
        common: '普通',
        uncommon: '罕见',
        rare: '稀有',
        epic: '史诗',
        legendary: '传说',
        mythic: '幻之',
    };
    const PLUS_DIR_ZH = ['上', '左', '右', '下'];

    let _cachedDungeonSources = null;
    let _cachedHeldSources = null;
    let _cachedEnigmaTrainer = null;
    let _cachedEnigmaReqs = null;
    let _cachedReverseMap = null;
    let _cachedReverseTrainer = null;
    let _subscribed = false;

    function trBerry(berryId) {
        const key = BerryType[berryId];
        if (!key) return `#${berryId}`;
        return window.PCHTranslationHelper?.TranslationAPI?.Berry?.(key) || key;
    }

    function trPokemon(name) {
        if (!name) return '';
        try {
            if (typeof PokemonHelper !== 'undefined' && PokemonHelper.displayName) {
                return PokemonHelper.displayName(name);
            }
        } catch (_) {}
        return window.__PCH_DICT__?.Pokemon?.[name] || name;
    }

    function trDungeon(name) {
        if (!name) return '';
        return window.__PCH_DICT__?.Town?.[name] || name;
    }

    function trChance(chance) {
        if (!chance || chance <= 0) return '';
        const pct = chance * 100;
        if (pct >= 0.1) return `${pct.toFixed(2)}%`;
        if (pct >= 0.01) return `${pct.toFixed(3)}%`;
        return `${pct.toFixed(4)}%`;
    }

    function getEnigmaReqsSafe() {
        try {
            if (typeof EnigmaMutation === 'undefined' || typeof player === 'undefined') return [];
            const tid = +player.trainerId;
            if (_cachedEnigmaTrainer === tid && _cachedEnigmaReqs) return _cachedEnigmaReqs;
            const prevState = typeof SeededRand !== 'undefined' ? SeededRand.state : undefined;
            const reqs = EnigmaMutation.getReqs();
            if (prevState !== undefined && typeof SeededRand !== 'undefined') SeededRand.state = prevState;
            _cachedEnigmaTrainer = tid;
            _cachedEnigmaReqs = Array.isArray(reqs) ? reqs : [];
            return _cachedEnigmaReqs;
        } catch (_) {
            return [];
        }
    }

    function getDungeonSources() {
        if (_cachedDungeonSources) return _cachedDungeonSources;
        const map = {};
        if (typeof dungeonList !== 'undefined') {
            for (const [dName, dObj] of Object.entries(dungeonList)) {
                const lt = dObj?.lootTable;
                if (!lt) continue;
                for (const [tier, entries] of Object.entries(lt)) {
                    if (!Array.isArray(entries)) continue;
                    for (const ent of entries) {
                        const loot = ent?.loot;
                        if (typeof loot !== 'string') continue;
                        const bId = BerryType[loot];
                        if (typeof bId !== 'number' || bId < 0) continue;
                        if (!map[bId]) map[bId] = [];
                        map[bId].push({ dungeon: dName, tier });
                    }
                }
            }
        }
        _cachedDungeonSources = map;
        return map;
    }

    function getHeldSources() {
        if (_cachedHeldSources) return _cachedHeldSources;
        const map = {};
        if (typeof pokemonList !== 'undefined' && typeof ItemType !== 'undefined') {
            for (const p of pokemonList) {
                const hi = p?.heldItem;
                if (!hi || hi.type !== ItemType.berry) continue;
                const bId = typeof hi.id === 'number' ? hi.id : BerryType[hi.id];
                if (typeof bId !== 'number' || bId < 0) continue;
                if (!map[bId]) map[bId] = [];
                if (!map[bId].includes(p.name)) map[bId].push(p.name);
            }
        }
        _cachedHeldSources = map;
        return map;
    }

    function isCls(mut, name) {
        return mut && mut.constructor && mut.constructor.name === name;
    }

    function makeBerryChip(berryId, extraText = '') {
        const span = document.createElement('span');
        span.className = 'badge badge-secondary mr-1 mb-1 px-1 py-1';
        span.style.cssText = 'cursor:pointer; font-size:0.78rem; font-weight:normal;';
        const unlocked = !!App.game?.farming?.unlockedBerries?.[berryId]?.();
        span.textContent = `${trBerry(berryId)}${extraText}${unlocked ? '' : '（未解锁）'}`;
        span.title = `点击查看 ${trBerry(berryId)} 的变异与来源`;
        span.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (typeof App !== 'undefined' && App.game?.statistics?.selectedBerryID) {
                App.game.statistics.selectedBerryID(berryId);
            }
        });
        return span;
    }

    function appendText(parent, txt) {
        parent.appendChild(document.createTextNode(txt));
    }

    function formatFlavorReqs(flavorReqs) {
        const parts = [];
        for (let i = 0; i < 5; i++) {
            const pair = flavorReqs?.[i];
            if (!pair) continue;
            const [minV, maxV] = pair;
            if (minV > 0 || (maxV !== undefined && maxV < 80)) {
                parts.push(`${FLAVOR_ZH[i]} ${minV}～${maxV}`);
            }
        }
        return parts.length ? parts.join('、') : '任意口味组合';
    }

    function formatFieldFlavor(fieldFlavor) {
        const parts = [];
        for (let i = 0; i < 5; i++) {
            const v = fieldFlavor?.[i] || 0;
            if (v > 0) parts.push(`${FLAVOR_ZH[i]} ≥ ${v}`);
        }
        return parts.length ? parts.join('、') : '任意口味';
    }

    function renderBerryReqCounts(container, reqMap, suffix) {
        const keys = Object.keys(reqMap || {});
        if (!keys.length) {
            appendText(container, '周围 8 格无其他树果');
            return;
        }
        keys.forEach((k, idx) => {
            const bId = Number(k);
            const cnt = reqMap[k];
            if (idx > 0) appendText(container, '+ ');
            container.appendChild(makeBerryChip(bId, ` ×${cnt}`));
        });
        if (suffix) appendText(container, suffix);
    }

    function buildMutationNode(mut) {
        const wrap = document.createElement('div');
        wrap.className = 'mb-1';
        wrap.style.lineHeight = '1.5';

        const rate = trChance(mut._mutationChance);
        const rateBadge = (txt) => {
            if (!txt) return;
            const b = document.createElement('span');
            b.className = 'badge badge-info ml-1';
            b.style.fontWeight = 'normal';
            b.textContent = `${txt}/秒`;
            wrap.appendChild(b);
        };

        if (isCls(mut, 'BlankMutation')) {
            if (mut.mutatedBerry === BerryType.Kasib) {
                appendText(wrap, '任意树果枯萎后低概率在原地长出（需远离刺耳果）。');
            } else if (mut.mutatedBerry === BerryType.Starf) {
                appendText(wrap, '空地旁出现并捕获闪光游荡宝可梦后低概率长出。');
            } else {
                appendText(wrap, '特殊条件变异获得。');
            }
            return wrap;
        }

        if (isCls(mut, 'ParasiteMutation')) {
            const tag = document.createElement('span');
            tag.className = 'badge badge-danger mr-1';
            tag.textContent = '寄生扩散';
            wrap.appendChild(tag);
            appendText(wrap, '成熟后会自动覆盖周围 8 格内其他已种树果（霹霹果免疫）');
            rateBadge(rate);
            return wrap;
        }

        if (isCls(mut, 'GrowNearBerryMutation')) {
            appendText(wrap, '空地周围 8 格同时有成熟：');
            (mut.berryReqs || []).forEach((bId) => wrap.appendChild(makeBerryChip(bId)));
            rateBadge(rate);
            return wrap;
        }

        if (isCls(mut, 'GrowNearBerryStrictMutation')) {
            appendText(wrap, '空地周围 8 格恰好只有成熟：');
            renderBerryReqCounts(wrap, mut.berryReqs, '（不能有其他成熟果）');
            rateBadge(rate);
            return wrap;
        }

        if (isCls(mut, 'GrowNearFlavorMutation')) {
            appendText(wrap, `空地周围 8 格口味合计满足：${formatFlavorReqs(mut.flavorReqs)}`);
            rateBadge(rate);
            return wrap;
        }

        if (isCls(mut, 'EvolveNearBerryMutation')) {
            appendText(wrap, '原地进化：');
            wrap.appendChild(makeBerryChip(mut.originalBerry));
            appendText(wrap, '（长大起）周围 8 格有成熟：');
            (mut.berryReqs || []).forEach((bId) => wrap.appendChild(makeBerryChip(bId)));
            rateBadge(rate);
            return wrap;
        }

        if (isCls(mut, 'EvolveNearBerryStrictMutation')) {
            appendText(wrap, '原地进化：');
            wrap.appendChild(makeBerryChip(mut.originalBerry));
            const st = STAGE_ZH[mut.neighborStageReq] || '指定阶段';
            appendText(wrap, `（长大起）周围 8 格（${st}及以上）严格为：`);
            renderBerryReqCounts(wrap, mut.berryReqs, '');
            rateBadge(rate);
            return wrap;
        }

        if (isCls(mut, 'EvolveNearBerryMinMutation')) {
            appendText(wrap, '原地进化：');
            wrap.appendChild(makeBerryChip(mut.originalBerry));
            appendText(wrap, '（长大起）周围 8 格至少有成熟：');
            renderBerryReqCounts(wrap, mut.berryReqs, '');
            rateBadge(rate);
            return wrap;
        }

        if (isCls(mut, 'EvolveNearFlavorMutation')) {
            appendText(wrap, '原地进化：');
            wrap.appendChild(makeBerryChip(mut.originalBerry));
            appendText(wrap, `（长大起）周围 8 格口味合计：${formatFlavorReqs(mut.flavorReqs)}`);
            rateBadge(rate);
            return wrap;
        }

        if (isCls(mut, 'FieldMutation')) {
            appendText(wrap, '全农场同时拥有成熟：');
            (mut.fieldBerries || []).forEach((fb) => {
                wrap.appendChild(makeBerryChip(fb.berry, ` ×${fb.amountRequired}`));
            });
            appendText(wrap, '后在空地上出现');
            rateBadge(rate);
            return wrap;
        }

        if (isCls(mut, 'FieldFlavorMutation')) {
            appendText(wrap, `全农场累计口味达标：${formatFieldFlavor(mut.fieldFlavor)}，在空地上出现`);
            rateBadge(rate);
            return wrap;
        }

        if (isCls(mut, 'PetayaMutation')) {
            appendText(wrap, '全农场同时成熟全部第 3 代树果（共 18 种）后在空地上出现');
            rateBadge(rate);
            return wrap;
        }

        if (isCls(mut, 'EnigmaMutation')) {
            const reqs = getEnigmaReqsSafe();
            appendText(wrap, '空地十字 4 格（按你本存档训练家 ID 计算）需成熟：');
            if (reqs.length === 4) {
                reqs.forEach((bId, i) => {
                    appendText(wrap, `${PLUS_DIR_ZH[i]}:`);
                    wrap.appendChild(makeBerryChip(bId));
                });
            } else {
                appendText(wrap, '（4 方位随机指定树果）');
            }
            rateBadge(rate);
            return wrap;
        }

        appendText(wrap, '满足特定种植条件后变异出现');
        rateBadge(rate);
        return wrap;
    }

    function getReverseMutations(berryId) {
        if (typeof App === 'undefined' || !App.game?.farming?.mutations) return [];
        const tid = typeof player !== 'undefined' ? +player.trainerId : 0;
        if (!_cachedReverseMap || _cachedReverseTrainer !== tid) {
            const rev = {};
            const add = (fromId, toId) => {
                const n = Number(fromId);
                if (Number.isNaN(n) || n < 0 || n === toId) return;
                if (!rev[n]) rev[n] = new Set();
                rev[n].add(toId);
            };
            const gen3 = typeof Farming !== 'undefined' && Farming.getGeneration ? Farming.getGeneration(3) : [];
            const enigmaReqs = getEnigmaReqsSafe();
            App.game.farming.mutations.forEach((mut) => {
                if (isCls(mut, 'BlankMutation') || isCls(mut, 'ParasiteMutation')) return;
                const target = mut.mutatedBerry;
                if (typeof mut.originalBerry === 'number') add(mut.originalBerry, target);
                if (Array.isArray(mut.berryReqs)) {
                    mut.berryReqs.forEach((b) => add(b, target));
                } else if (mut.berryReqs && typeof mut.berryReqs === 'object') {
                    Object.keys(mut.berryReqs).forEach((k) => add(Number(k), target));
                }
                if (Array.isArray(mut.fieldBerries)) {
                    mut.fieldBerries.forEach((fb) => add(fb.berry, target));
                }
                if (isCls(mut, 'PetayaMutation')) {
                    gen3.forEach((b) => add(b, target));
                }
                if (isCls(mut, 'EnigmaMutation')) {
                    enigmaReqs.forEach((b) => add(b, target));
                }
            });
            _cachedReverseMap = rev;
            _cachedReverseTrainer = tid;
        }
        return _cachedReverseMap[berryId] ? Array.from(_cachedReverseMap[berryId]).sort((a, b) => a - b) : [];
    }

    function renderInto(tbody, berryId) {
        if (!tbody || typeof App === 'undefined' || !App.game?.farming) return;
        const id = Number(berryId);
        if (Number.isNaN(id) || id < 0) return;

        tbody.textContent = '';

        const addRow = (label, contentNode) => {
            const tr = document.createElement('tr');
            const th = document.createElement('td');
            th.className = 'text-left font-weight-bold align-top';
            th.style.cssText = 'width: 28%; white-space: nowrap;';
            th.textContent = label;
            const td = document.createElement('td');
            td.className = 'text-left small';
            td.appendChild(contentNode);
            tr.appendChild(th);
            tr.appendChild(td);
            tbody.appendChild(tr);
        };

        // 1. 变异获得方式
        const muts = (App.game.farming.mutations || []).filter((m) => m.mutatedBerry === id);
        if (muts.length) {
            const box = document.createElement('div');
            muts.forEach((m) => box.appendChild(buildMutationNode(m)));
            // 对有特殊解锁/概率说明的树果（如卡比/帕鲁/列克等）附一句官方线索
            const extraHint = (id === BerryType.Snover || id === BerryType.Liechi || id === BerryType.Ganlon || id === BerryType.Salac || id === BerryType.Apicot || id === BerryType.Lansat);
            if (extraHint) {
                const rawHint = typeof FarmController !== 'undefined' && FarmController.getHint ? FarmController.getHint(id, false, false) : '';
                if (rawHint) {
                    const note = document.createElement('div');
                    note.className = 'text-muted mt-1';
                    note.textContent = `补充条件：${rawHint}`;
                    box.appendChild(note);
                }
            } else if (id === BerryType.Hopo) {
                const note = document.createElement('div');
                note.className = 'text-muted mt-1';
                note.textContent = '补充条件：需先解锁上述全部 6 种前置树果后才会触发。';
                box.appendChild(note);
            }
            addRow('变异配方', box);
        }

        // 2. 其他获取来源（地牢 / 宝可梦掉落 / 初始 / 任务线）
        const otherBox = document.createElement('div');
        let hasOther = false;

        if (id === BerryType.Cheri) {
            hasOther = true;
            const d = document.createElement('div');
            d.textContent = '• 初始解锁树果（解锁农场即获得）';
            otherBox.appendChild(d);
        }
        if (id === BerryType.Pinkan) {
            hasOther = true;
            const d = document.createElement('div');
            d.textContent = '• 任务线「粉红主题公园」奖励（20 颗）';
            otherBox.appendChild(d);
        }

        const held = getHeldSources()[id];
        if (held && held.length) {
            hasOther = true;
            const d = document.createElement('div');
            d.textContent = `• 宝可梦掉落：${held.slice(0, 8).map(trPokemon).join('、')}${held.length > 8 ? ` 等 ${held.length} 种` : ''}`;
            otherBox.appendChild(d);
        }

        const dungList = getDungeonSources()[id];
        if (dungList && dungList.length) {
            hasOther = true;
            const shown = dungList.slice(0, 6).map((x) => `${trDungeon(x.dungeon)}（${TIER_ZH[x.tier] || x.tier}）`);
            const d = document.createElement('div');
            d.textContent = `• 地牢宝箱：${shown.join('、')}${dungList.length > 6 ? ` 等 ${dungList.length} 处` : ''}`;
            otherBox.appendChild(d);
        }

        if (hasOther) {
            addRow('其他来源', otherBox);
        } else if (!muts.length) {
            const empty = document.createElement('div');
            empty.className = 'text-muted';
            empty.textContent = '暂无特殊变异配方，请通过地牢或活动获取。';
            addRow('来源', empty);
        }

        // 3. 可用于变异出（反向）
        const revIds = getReverseMutations(id);
        if (revIds.length) {
            const box = document.createElement('div');
            revIds.forEach((toId) => box.appendChild(makeBerryChip(toId)));
            addRow('可变异为', box);
        }
    }

    function refreshAll() {
        if (typeof App === 'undefined' || !App.game?.statistics?.selectedBerryID) return;
        const id = App.game.statistics.selectedBerryID();
        renderInto(document.getElementById('pch-berry-sources-tbody'), id);
        renderInto(document.getElementById('pch-berry-preview-sources-tbody'), id);
    }

    function attach() {
        if (typeof App === 'undefined' || !App.game?.statistics?.selectedBerryID || !App.game?.farming) return false;
        if (!_subscribed) {
            _subscribed = true;
            App.game.statistics.selectedBerryID.subscribe(() => {
                setTimeout(refreshAll, 0);
            });
            // 当弹窗打开时再刷一次，确保刚切换未解锁树果时也渲染完整
            if (typeof $ !== 'undefined') {
                $(document).on('shown.bs.modal', '#berryDexModal', refreshAll);
                $(document).on('shown.bs.tab', 'a[href="#berryDexView"]', refreshAll);
            }
            // 让 FarmController.handleBerryDexClick 支持在预览模式下双击未解锁树果也打开详情弹窗
            if (typeof FarmController !== 'undefined' && typeof FarmController.handleBerryDexClick === 'function') {
                FarmController.handleBerryDexClick = function (berryId) {
                    if (App.game.statistics.selectedBerryID() === berryId && typeof $ !== 'undefined') {
                        $('#berryDexModal').modal('show');
                    }
                    App.game.statistics.selectedBerryID(berryId);
                };
            }
        }
        refreshAll();
        return true;
    }

    if (typeof GameLoadState !== 'undefined' && GameLoadState.onLoadState) {
        GameLoadState.onLoadState(GameLoadState.states.running, () => {
            setTimeout(attach, 200);
        }, true);
    } else {
        window.addEventListener('load', () => {
            const iv = setInterval(() => {
                if (attach()) clearInterval(iv);
            }, 300);
        });
    }

    window.BerryDexMutations = { refreshAll, renderInto, getReverseMutations, getEnigmaReqsSafe };
})();
