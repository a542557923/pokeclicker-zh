/*
 * 宝可梦点击 (PokéClicker) v0.10.26 - 图鉴获取来源 + 右侧快捷菜单模块
 * 功能：
 *   1. 直接复用游戏内置 PokemonLocations.* 查询引擎与现有中文词库，在 #pokemonStatisticsModal 底部
 *      自动展示 24 类获取途径（道路、漫游、地牢野生/首领/宝箱/暗影、进化、生蛋、幼年期、商店、
 *      化石、狩猎地带/道具、对战开拓区、农场游荡、兑换码、任务线/道馆/地牢/临时战斗奖励、
 *      交换、NPC 赠送、梦境宝珠、对战咖啡馆）。
 *   2. 进化前形态支持点击直接跳转查看。
 *   3. 管理右侧固定快捷菜单的展开/收起偏好（localStorage: pch_quick_menu_collapsed）。
 */
(() => {
    'use strict';

    const QUICK_MENU_KEY = 'pch_quick_menu_collapsed';

    const REGION_ZH = {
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

    const SAFARI_ENV_ZH = {
        0: '草地',
        1: '水面',
    };

    const SWEET_ZH = {
        0: '草莓糖饰',
        1: '爱心糖饰',
        2: '野莓糖饰',
        3: '四叶草糖饰',
        4: '花朵糖饰',
        5: '星星糖饰',
        6: '蝴蝶结糖饰',
    };

    const SPIN_ZH = {
        0: '白天顺时针 <5 秒',
        1: '白天逆时针 <5 秒',
        2: '夜晚顺时针 <5 秒',
        3: '夜晚逆时针 >5 秒',
        4: '夜晚顺时针 >5 秒',
        5: '夜晚逆时针 <5 秒',
        6: '白天顺时针 >5 秒',
        7: '白天逆时针 >5 秒',
        8: '傍晚 5 点逆时针 >10 秒',
        9: '任意方向旋转 3600°',
    };

    const ORB_ZH = {
        Pink: '粉红梦境宝珠',
        Green: '绿色梦境宝珠',
        Orange: '橙色梦境宝珠',
        Blue: '蓝色梦境宝珠',
    };

    function getDict() {
        return window.__PCH_DICT__ || {};
    }

    function trPokemon(name) {
        if (!name) return '';
        try {
            if (typeof PokemonHelper !== 'undefined' && PokemonHelper.displayName) {
                return PokemonHelper.displayName(name);
            }
        } catch (_) {}
        return getDict().Pokemon?.[name] || name;
    }

    function trTown(name) {
        if (!name) return '';
        return getDict().Town?.[name] || name;
    }

    function trRoute(routeNum, region) {
        try {
            if (typeof Routes !== 'undefined' && Routes.getName) {
                const n = Routes.getName(routeNum, region);
                if (n) return n;
            }
        } catch (_) {}
        return `${REGION_ZH[region] || ''} ${routeNum} 号道路`.trim();
    }

    function trItem(name) {
        if (!name) return '';
        try {
            if (typeof ItemList !== 'undefined' && ItemList[name]?.displayName) {
                return ItemList[name].displayName;
            }
        } catch (_) {}
        return getDict().Item?.ItemName?.[name] || name;
    }

    function trBerry(name) {
        if (!name) return '';
        return getDict().Item?.Berry?.[name] || name;
    }

    function trEgg(eggName) {
        if (!eggName) return '';
        const mapped = {
            Fire_egg: '火属性蛋',
            Water_egg: '水属性蛋',
            Grass_egg: '草属性蛋',
            Electric_egg: '电属性蛋',
            Fighting_egg: '格斗属性蛋',
            Dragon_egg: '龙属性蛋',
            Mystery_egg: '神秘蛋',
        };
        return mapped[eggName] || trItem(eggName) || eggName;
    }

    function trGymLeader(name) {
        return getDict().Gym?.GymLeaderName?.[name] || name;
    }

    function trTempBattle(name) {
        return getDict().TemporaryBattle?.TemporaryBattleName?.[name] || name;
    }

    function trQuestLine(name) {
        const entry = getDict().QuestLine?.[name];
        if (typeof entry === 'string') return entry;
        if (entry && typeof entry.name === 'string') return entry.name;
        return name;
    }

    function trNpc(name) {
        return getDict().NPC?.NPCName?.[name] || name;
    }

    function trReqText(req) {
        if (!req) return '';
        const list = Array.isArray(req) ? req : [req];
        const parts = [];
        for (const r of list) {
            if (!r) continue;
            // 跳过内部噪音限制（已拥有前进化、不能带不变之石、已在主展示里表达的等级条件）
            const cname = r.constructor?.name || '';
            if (cname === 'ObtainedPokemonRequirement') continue;
            try {
                const raw = typeof r.hint === 'function' ? r.hint() : '';
                if (!raw) continue;
                if (/must not be holding an Everstone/i.test(raw)) continue;
                let tr = typeof window.PCH_translatePopupText === 'function'
                    ? window.PCH_translatePopupText(raw)
                    : raw;
                // 清理常见拼接瑕疵
                tr = tr
                    .replace(/地区地区/g, '地区')
                    .replace(/Try again another day and ([^。；]+)/gi, (_, p) => `今日轮换：${trPokemon(p.trim())}`)
                    .replace(/需要拥有\s*今日轮换：([^。；]+)。?/g, '今日轮换：$1')
                    .replace(/。\s*$/g, '')
                    .trim();
                if (tr && !parts.includes(tr)) parts.push(tr);
            } catch (_) {}
        }
        return parts.join('；');
    }

    function safeCall(fn, fallback) {
        try {
            const res = fn();
            return res !== undefined && res !== null ? res : fallback;
        } catch (_) {
            return fallback;
        }
    }

    function getFossilSources(pokemonName) {
        const out = [];
        try {
            if (typeof GameConstants !== 'undefined' && GameConstants.FossilToPokemon) {
                Object.entries(GameConstants.FossilToPokemon).forEach(([fossil, pName]) => {
                    if (pName === pokemonName) out.push(fossil);
                });
            }
        } catch (_) {}
        return out;
    }

    function getHighestRegion() {
        try {
            if (typeof player !== 'undefined' && typeof player.highestRegion === 'function') {
                return player.highestRegion();
            }
        } catch (_) {}
        return 99;
    }

    function collectSources(pokemonName) {
        if (typeof PokemonLocations === 'undefined' || !pokemonName) return [];
        const maxR = (typeof GameConstants !== 'undefined' && typeof GameConstants.MAX_AVAILABLE_REGION === 'number')
            ? GameConstants.MAX_AVAILABLE_REGION
            : 9;
        const highest = getHighestRegion();
        const sections = [];
        const push = (label, items) => {
            if (items && items.length) sections.push({ label, items });
        };

        // 1. 道路
        const routesByRegion = safeCall(() => PokemonLocations.getPokemonRegionRoutes(pokemonName, maxR), {});
        const routeItems = [];
        Object.keys(routesByRegion)
            .map(Number)
            .sort((a, b) => (a <= highest ? 0 : 1) - (b <= highest ? 0 : 1) || a - b)
            .forEach((region) => {
                const seen = new Set();
                (routesByRegion[region] || []).forEach((entry) => {
                    const rName = trRoute(entry.route, region);
                    const reqText = trReqText(entry.requirements);
                    const text = reqText ? `${rName}（${reqText}）` : rName;
                    if (seen.has(text)) return;
                    seen.add(text);
                    routeItems.push({ text, future: region > highest });
                });
            });
        push('道路', routeItems);

        // 2. 进化
        const evos = safeCall(() => PokemonLocations.getPokemonPrevolution(pokemonName, maxR), []);
        const evoItems = [];
        const evoSeen = new Set();
        evos.forEach((evo) => {
            const baseName = evo.basePokemon;
            const baseZh = trPokemon(baseName);
            const rawReqs = Array.isArray(evo.restrictions) ? evo.restrictions : (evo.restrictions ? [evo.restrictions] : []);
            let lvl = evo.level || 0;
            const filteredReqs = [];
            for (const r of rawReqs) {
                if (!r) continue;
                const cname = r.constructor?.name || '';
                if (cname === 'ObtainedPokemonRequirement') continue;
                if (cname === 'PokemonLevelRequirement' && r.requiredValue > 0 && !lvl) {
                    lvl = r.requiredValue;
                    continue;
                }
                // 跳过冗余“需抵达当前已抵达地区”提示，避免刷屏
                if (cname === 'MaxRegionRequirement' && r.requiredValue <= highest) continue;
                filteredReqs.push(r);
            }
            let how = '';
            if (typeof EvoTrigger !== 'undefined' && evo.trigger === EvoTrigger.STONE) {
                const stoneName = evo.stone !== undefined && typeof GameConstants !== 'undefined' && GameConstants.StoneType
                    ? trItem(GameConstants.StoneType[evo.stone])
                    : '进化石';
                how = `使用 ${stoneName}`;
            } else {
                how = lvl ? `Lv.${lvl}` : '条件进化';
            }
            const reqText = trReqText(filteredReqs);
            const detail = reqText ? `${how}（${reqText}）` : how;
            const key = `${baseName}|${detail}`;
            if (evoSeen.has(key)) return;
            evoSeen.add(key);
            const baseObj = typeof pokemonMap !== 'undefined' ? pokemonMap[baseName] : null;
            evoItems.push({
                text: `由 ${baseZh} 进化 · ${detail}`,
                jumpId: baseObj && baseObj.id > 0 ? baseObj.id : null,
            });
        });
        push('进化', evoItems);

        // 3. 漫游
        const roaming = safeCall(() => PokemonLocations.getPokemonRoamingRegions(pokemonName, maxR), []);
        const roamItems = [];
        const roamSeen = new Set();
        roaming.forEach((entry) => {
            const reg = entry.region;
            const regZh = REGION_ZH[reg] || `地区 #${reg}`;
            const reqText = trReqText(entry.requirements);
            const text = reqText ? `${regZh}地区（${reqText}）` : `${regZh}地区`;
            if (roamSeen.has(text)) return;
            roamSeen.add(text);
            roamItems.push({ text, future: reg > highest });
        });
        push('漫游', roamItems);

        // 4. 地牢野生 / 首领 / 宝箱 / 暗影
        const formatDungeonList = (arr, extraTag) => {
            const seen = new Set();
            const items = [];
            (arr || []).forEach((entry) => {
                const dName = typeof entry === 'string' ? entry : entry.dungeon;
                const reqText = typeof entry === 'object' ? trReqText(entry.requirements) : '';
                const base = `${trTown(dName)}${extraTag ? `（${extraTag}）` : ''}`;
                const text = reqText ? `${base} · ${reqText}` : base;
                if (seen.has(text)) return;
                seen.add(text);
                const regIdx = typeof GameConstants !== 'undefined' && Array.isArray(GameConstants.RegionDungeons)
                    ? GameConstants.RegionDungeons.findIndex((list) => list.includes(dName))
                    : -1;
                items.push({ text, future: regIdx > highest });
            });
            return items;
        };
        push('地牢（野生）', formatDungeonList(safeCall(() => PokemonLocations.getPokemonDungeons(pokemonName, maxR), []), ''));
        push('地牢（首领）', formatDungeonList(safeCall(() => PokemonLocations.getPokemonBossDungeons(pokemonName, maxR), []), '首领'));
        push('地牢（宝箱）', formatDungeonList(safeCall(() => PokemonLocations.getPokemonChestDungeons(pokemonName, maxR), []), '宝箱'));
        push('暗影宝可梦', formatDungeonList(safeCall(() => PokemonLocations.getShadowPokemonDungeons(pokemonName, maxR), []), '暗影'));

        // 5. 狩猎地带 & 狩猎道具
        const safari = safeCall(() => PokemonLocations.getPokemonSafariChance(pokemonName), {});
        const safariItems = [];
        Object.entries(safari).forEach(([regStr, info]) => {
            const reg = Number(regStr);
            const regZh = REGION_ZH[reg] || `地区 #${reg}`;
            const envParts = Object.entries(info?.chances || {}).map(([env, pct]) => `${SAFARI_ENV_ZH[env] || env} ${pct}%`);
            const reqText = trReqText(info?.requirement);
            const text = `${regZh}：${envParts.join(' / ')}${reqText ? `（${reqText}）` : ''}`;
            safariItems.push({ text, future: reg > highest });
        });
        push('狩猎地带', safariItems);

        const safariLoot = safeCall(() => PokemonLocations.getPokemonSafariItem(pokemonName, maxR), {});
        const safariLootItems = [];
        Object.entries(safariLoot).forEach(([regStr, info]) => {
            const reg = Number(regStr);
            const pct = typeof info?.chance === 'number' ? ` ${(info.chance * 100).toFixed(2)}%` : '';
            const reqText = trReqText(info?.requirement);
            safariLootItems.push({
                text: `${REGION_ZH[reg] || `地区 #${reg}`} 狩猎道具${pct}${reqText ? `（${reqText}）` : ''}`,
                future: reg > highest,
            });
        });
        push('狩猎地带道具', safariLootItems);

        // 6. 生蛋 & 幼年期
        const eggs = safeCall(() => PokemonLocations.getPokemonEggs(pokemonName, maxR), []);
        push('培育屋蛋', [...new Set(eggs)].map((e) => ({ text: trEgg(e) })));

        const parents = safeCall(() => PokemonLocations.getPokemonParents(pokemonName, maxR), []);
        push('幼年期（亲代生蛋）', [...new Set(parents)].map((pName) => {
            const pObj = typeof pokemonMap !== 'undefined' ? pokemonMap[pName] : null;
            return { text: `由 ${trPokemon(pName)} 孵化`, jumpId: pObj && pObj.id > 0 ? pObj.id : null };
        }));

        // 7. 化石
        const fossils = getFossilSources(pokemonName);
        push('地下矿场化石', fossils.map((f) => ({ text: trItem(f) })));

        // 8. 商店 / 交换 / 赠送
        const shops = safeCall(() => PokemonLocations.getPokemonShops(pokemonName, maxR), []);
        push('商店购买', [...new Set(shops)].map((t) => ({ text: trTown(t) })));

        const trades = safeCall(() => PokemonLocations.getPokemonTrades(pokemonName, maxR), []);
        push('城镇交换', [...new Set(trades)].map((t) => ({ text: trTown(t) })));

        const gifts = safeCall(() => PokemonLocations.getPokemonGifts(pokemonName, maxR), []);
        const giftItems = [];
        const giftSeen = new Set();
        gifts.forEach((g) => {
            const reqText = trReqText(g.requirements);
            const text = `${trTown(g.town)} · ${trNpc(g.npc)}${reqText ? `（${reqText}）` : ''}`;
            if (giftSeen.has(text)) return;
            giftSeen.add(text);
            giftItems.push({ text });
        });
        push('NPC 赠送', giftItems);

        // 9. 农场游荡
        const wander = safeCall(() => PokemonLocations.getPokemonWandering(pokemonName, maxR), []);
        push('农场游荡', [...new Set(wander)].map((b) => ({ text: b === 'Always' ? '任意树果常驻吸引' : `种植 ${trBerry(b)} 吸引` })));

        // 10. 奖励类
        push('任务线奖励', [...new Set(safeCall(() => PokemonLocations.getPokemonQuestLineReward(pokemonName), []))].map((q) => ({ text: trQuestLine(q) })));
        push('道馆首胜奖励', [...new Set(safeCall(() => PokemonLocations.getPokemonGymReward(pokemonName), []))].map((g) => ({ text: trGymLeader(g) })));
        push('地牢首通奖励', [...new Set(safeCall(() => PokemonLocations.getPokemonDungeonReward(pokemonName), []))].map((d) => ({ text: trTown(d) })));
        push('临时战斗奖励', [...new Set(safeCall(() => PokemonLocations.getPokemonTempBattleReward(pokemonName), []))].map((tb) => ({ text: trTempBattle(tb) })));
        push('对战开拓区', [...new Set(safeCall(() => PokemonLocations.getPokemonBattleFrontier(pokemonName), []))].map((stage) => ({ text: `第 ${Number(stage).toLocaleString('en-US')} 层里程碑` })));

        // 11. 梦境宝珠 / 对战咖啡馆 / 兑换码
        const orbs = safeCall(() => PokemonLocations.getPokemonDreamOrbs(pokemonName, maxR), []);
        push('梦境宝珠', [...new Set(orbs)].map((o) => ({ text: ORB_ZH[o] || o })));

        const cafe = safeCall(() => PokemonLocations.getBattleCafeCombination(pokemonName, maxR), {});
        if (cafe && typeof cafe === 'object' && Object.keys(cafe).length) {
            const sweetText = cafe.sweet !== undefined ? `${SWEET_ZH[cafe.sweet] || cafe.sweet} + ` : '';
            const spinText = cafe.spin !== undefined ? (SPIN_ZH[cafe.spin] || String(cafe.spin)) : '';
            push('对战咖啡馆', [{ text: `${sweetText}${spinText}`.trim() }]);
        }

        const discord = safeCall(() => PokemonLocations.getPokemonDiscord(pokemonName), []);
        push('兑换码商店', [...new Set(discord)].map((price) => ({ text: `Discord 积分 ${price}` })));

        return sections;
    }

    function renderSources(pokemonId) {
        const body = document.getElementById('pokedexSourcesBody');
        if (!body) return;
        body.textContent = '';

        const pData = (typeof pokemonMap !== 'undefined' && pokemonId > 0) ? pokemonMap[pokemonId] : null;
        if (!pData || !pData.name) {
            const empty = document.createElement('div');
            empty.className = 'text-muted small py-2 text-center';
            empty.textContent = '暂无可用获取来源数据';
            body.appendChild(empty);
            return;
        }

        const sections = collectSources(pData.name);
        if (!sections.length) {
            const empty = document.createElement('div');
            empty.className = 'text-muted small py-2 text-center';
            empty.textContent = '暂无常规获取来源（可能为限定活动或暂未开放）';
            body.appendChild(empty);
            return;
        }

        const table = document.createElement('table');
        table.className = 'table table-striped table-bordered table-sm m-0 small';
        const tbody = document.createElement('tbody');

        sections.forEach(({ label, items }) => {
            const tr = document.createElement('tr');
            const th = document.createElement('th');
            th.className = 'text-left align-top text-nowrap';
            th.style.width = '104px';
            th.textContent = label;

            const td = document.createElement('td');
            td.className = 'text-left text-wrap';
            items.forEach((item, idx) => {
                if (idx > 0) {
                    const sep = document.createElement('span');
                    sep.className = 'text-muted';
                    sep.textContent = '、';
                    td.appendChild(sep);
                }
                if (item.jumpId) {
                    const link = document.createElement('a');
                    link.href = '#';
                    link.textContent = item.text;
                    link.addEventListener('click', (e) => {
                        e.preventDefault();
                        if (App.game?.statistics?.selectedPokemonID) {
                            App.game.statistics.selectedPokemonID(item.jumpId);
                        }
                    });
                    td.appendChild(link);
                } else {
                    const span = document.createElement('span');
                    span.textContent = item.text;
                    if (item.future) span.className = 'text-muted';
                    td.appendChild(span);
                }
                if (item.future) {
                    const badge = document.createElement('span');
                    badge.className = 'badge badge-secondary ml-1';
                    badge.textContent = '未抵达';
                    td.appendChild(badge);
                }
            });
            tr.appendChild(th);
            tr.appendChild(td);
            tbody.appendChild(tr);
        });

        table.appendChild(tbody);
        body.appendChild(table);
    }

    function applyQuickMenuState(collapsed) {
        const panel = document.getElementById('quickRightMenu');
        const toggleBtn = document.getElementById('quickRightMenuRestoreBtn');
        if (panel) panel.classList.toggle('is-collapsed', !!collapsed);
        if (toggleBtn) toggleBtn.classList.toggle('is-visible', !!collapsed);
    }

    function syncQuickMenuGemState() {
        const gemBtn = document.getElementById('quickMenuGemBtn');
        if (!gemBtn || typeof App === 'undefined' || !App.game?.gems) return;
        const can = !!App.game.gems.canAccess();
        gemBtn.classList.toggle('disabled', !can);
        gemBtn.title = can ? '' : '继续推进进度以解锁……';
    }

    const PokedexSources = {
        collectSources,
        renderSources,

        toggleQuickMenu() {
            const cur = localStorage.getItem(QUICK_MENU_KEY) === '1';
            const next = !cur;
            try { localStorage.setItem(QUICK_MENU_KEY, next ? '1' : '0'); } catch (_) {}
            applyQuickMenuState(next);
        },

        init() {
            const collapsed = localStorage.getItem(QUICK_MENU_KEY) === '1';
            applyQuickMenuState(collapsed);

            if (typeof $ !== 'undefined') {
                $('#pokemonStatisticsModal').on('show.bs.modal shown.bs.modal', () => {
                    if (typeof App !== 'undefined' && App.game?.statistics?.selectedPokemonID) {
                        renderSources(App.game.statistics.selectedPokemonID());
                    }
                });
            }

            const hookGame = () => {
                if (typeof App !== 'undefined' && App.game?.statistics?.selectedPokemonID?.subscribe) {
                    App.game.statistics.selectedPokemonID.subscribe((id) => {
                        renderSources(id);
                    });
                }
                syncQuickMenuGemState();
                setInterval(syncQuickMenuGemState, 2000);
            };

            if (typeof GameLoadState !== 'undefined' && GameLoadState.onLoadState) {
                GameLoadState.onLoadState(GameLoadState.states.running, hookGame, true);
            } else {
                setTimeout(hookGame, 1000);
            }
        },
    };

    window.PokedexSources = PokedexSources;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => PokedexSources.init());
    } else {
        PokedexSources.init();
    }
})();
