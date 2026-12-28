/*
 * 宝可梦点击 (PokéClicker) v0.10.26 - 动态内核子系统汉化引擎 (P3)
 * 同步 Hook 所有未纳入 pch-translation.js 基础 12 模块的动态 JS 系统：
 *   - 全部 16 个 TownContent 子类按钮文本
 *   - 6 名地牢向导 (DungeonGuide) 描述
 *   - 12 名培育屋助手 (HatcheryHelper) 悬停提示与下一只宝可梦提示
 *   - 12 件大木博士道具 (OakItem) 名称与描述
 *   - 10 项挑战模式 (Challenges) 标题与描述
 *   - 11 种天气 (Weather) 描述
 *   - 8 种月相 (MoonCycle) 描述
 *   - 7 种矿脉 (MineConfigs) 名称与 3 种挖掘工具说明
 *   - 近 7 个版本更新日志 (v0.10.20–v0.10.26)
 * 注：保留游戏原创角色英文名（Alex/Jimmy/Sam/Gemma 等），保留农场助手数值重做与地图四色方案。
 */
(() => {
    'use strict';

    const getAPI = () => window.PCHTranslationHelper?.TranslationAPI || {};
    const trTown = (name) => (name ? (getAPI().Town?.(name) || name) : name);
    const trDungeon = (name) => (name ? (getAPI().Dungeon?.(name) || name) : name);
    const trRegion = (name) => (name ? (getAPI().RegionFull?.(name) || getAPI().Region?.(name) || name) : name);

    const DUNGEON_GUIDE_DESC_ZH = {
        Jimmy: '不太认得地牢里的路，但一定会拼尽全力带路！',
        Timmy: '能嗅出附近格子上有没有藏着宝箱！',
        Shelly: '偏爱探索未知的区域！',
        Angeline: '到处都能发现宝藏，也非常喜欢探索新区域！',
        Georgia: '知道通往首领的路线，并尽量避开随机遭遇。',
        Drake: '熟知直达首领的最短路线！',
    };

    const CHALLENGE_ZH = {
        regionalAttackDebuff: {
            type: '地区攻击力削弱（推荐）',
            description: '根据宝可梦原产地区与玩家最高到达地区降低其攻击力。',
        },
        requireCompletePokedex: {
            type: '要求集齐地区图鉴（推荐）',
            description: '前往下一个地区之前，必须集齐当前地区的全部图鉴。',
        },
        disableClickAttack: {
            type: '禁用点击攻击',
            description: '无法通过点击屏幕造成伤害。',
        },
        disableBattleItems: {
            type: '禁用战斗道具',
            description: '无法使用力量强化、点击强化、幸运薰香等战斗道具。',
        },
        disableMasterballs: {
            type: '禁用大师球',
            description: '无法使用大师球捕捉宝可梦。',
        },
        disableOakItems: {
            type: '禁用大木博士道具',
            description: '无法装备或使用任何大木博士道具。',
        },
        disableGems: {
            type: '禁用宝石升级',
            description: '无法使用宝石提升属性克制伤害倍率。',
        },
        disableVitamins: {
            type: '禁用增强剂',
            description: '无法给宝可梦使用攻击/特攻/速度增强剂。',
        },
        slowEVs: {
            type: '慢速努力值',
            description: '努力值（EVs）获取速度降低至原来的 1/10。',
        },
        realEvolutions: {
            type: '真实进化',
            description: '宝可梦进化为新形态后，原形态将被移除；攻击加成、闪光、宝可病毒、努力值及其他统计会转移至进化形态。',
        },
    };

    const WEATHER_DESC_ZH = {
        'The weather is clear and pleasant.': '天气晴朗宜人。',
        'Clouds fill the skies.': '天空乌云密布。',
        "It's rainy and humid.": '正在下雨，空气潮湿。',
        "It's currently raining heavily with thunder.": '电闪雷鸣，正在下暴雨。',
        "It's cold and snowing.": '天气寒冷，正在下雪。',
        "It's cold and hailing.": '天气寒冷，正在下冰雹。',
        'A howling blizzard blows.': '凛冽的暴风雪正在呼啸。',
        'The sunlight is strong.': '日照非常强烈。',
        'A sandstorm is raging.': '沙暴正在肆虐。',
        'The fog is deep...': '浓雾弥漫……',
        'Mysterious strong winds blow.': '神秘的强风正在吹拂。',
    };

    const WEATHER_NAME_ZH = {
        Clear: '晴天',
        Overcast: '阴天',
        Rain: '雨天',
        Thunderstorm: '雷雨',
        Snow: '雪天',
        Hail: '冰雹',
        Blizzard: '暴风雪',
        Harsh_Sunlight: '大晴天',
        Sandstorm: '沙暴',
        Fog: '大雾',
        Windy: '乱流',
    };

    const MOON_DESC_ZH = {
        'New Moon': '新月',
        'Waxing Crescent Moon': '蛾眉月',
        'First Quarter Moon': '上弦月',
        'Waxing Gibbous Moon': '盈凸月',
        'Full Moon': '满月',
        'Waning Gibbous Moon': '亏凸月',
        'Third Quarter Moon': '下弦月',
        'Waning Crescent Moon': '残月',
    };

    const OAK_ITEM_ZH = {
        'Magic Ball': ['魔法球', '提高捕捉率'],
        'Amulet Coin': ['护符金币', '战斗获得更多宝可币'],
        'Rocky Helmet': ['凸凸头盔', '提高点击伤害'],
        'EXP Share': ['学习装置', '战斗获得更多经验'],
        'Sprayduck': ['可达鸭喷壶', '加快树果生长速度'],
        'Shiny Charm': ['闪耀护符', '提高遭遇闪光宝可梦的几率'],
        'Magma Stone': ['熔岩之石', '加快孵蛋速度'],
        'Cell Battery': ['充电电池', '加快蓄电池充能速度'],
        'Squirtbottle': ['杰尼龟喷壶', '提高树果变异几率'],
        'Sprinklotad': ['莲叶童子喷壶', '延长肥料持续时间'],
        'Explosive Charge': ['爆炸装置', '增加炸弹工具可破坏的格子数'],
        'Treasure Scanner': ['宝藏扫描仪', '挖出宝藏时有几率额外复制一份'],
    };

    const MINE_NAME_ZH = {
        'Chaos Cavern': '混沌洞穴',
        'Treasure Trove': '宝藏密窟',
        "Arceus' Forge": '阿尔宙斯锻炉',
        'Fractured Quarry': '碎晶采石场',
        'Ancient Excavation': '远古发掘场',
        'Evolution Nexus': '进化枢纽',
        'Mystery Mine': '神秘矿脉',
    };

    const TOOL_ZH = {
        Chisel: ['凿子', '在选定格子上挖掘 2 层岩层。'],
        Hammer: ['锤子', '在 3×3 的 9 格范围内各挖掘 1 层岩层。'],
        Bomb: ['炸弹', '随机挑选 10 格（含已挖空）各挖掘最多 2 层；装备「爆炸装置」大木博士道具可增加格数。被炸弹直接挖出的宝藏有较高几率损毁，损毁的宝藏不给经验。'],
        Survey: ['探测仪', '探测矿脉中隐藏宝藏的大致区域。'],
    };

    const BATTERY_PATTERN_ZH = {
        Eruption: '喷火',
        'Hydro Cannon': '加农水炮',
        'Dragon Breath': '龙息',
        'Leaf Tornado': '青草搅拌器',
        Overdrive: '破音',
        '10,000,000 Volt Thunderbolt': '千万伏特',
        'Draco Meteor': '流星群',
        'Heart Stamp': '爱心印章',
        'Pokéball': '精灵球',
        Surf: '冲浪',
        Explosion: '大爆炸',
        'Fleur Cannon': '花朵加农炮',
        'Hyper Beam': '破坏光线',
    };

    function trBatteryHint(raw) {
        if (!raw || raw === '.') return '';
        let text = String(raw).trim();
        if (typeof window.PCH_translatePopupText === 'function') {
            text = window.PCH_translatePopupText(text);
        }
        return text
            .replace(/Requires level\s+(\d+)\s+in the Underground\s+and\s+(\d+)\s+Pokeball\s+need to be obtained\.?/i, '需要地下矿场等级达到 $1 级，且累计获得 $2 个精灵球。')
            .replace(/Requires level\s+(\d+)\s+in the Underground\.?/i, '需要地下矿场等级达到 $1 级。')
            .replace(/and\s+(\d+)\s+([A-Za-z ]+)\s+need to be obtained\.?/i, (_, n, item) => `，且累计获得 ${n} 个${trItemName(item.trim())}。`)
            .replace(/。\s*，/g, '，')
            .replace(/个\s*Pok[eé]ball/gi, '个精灵球');
    }

    const CHANGELOG_TYPE_ZH = {
        UPDATE: '版本',
        NEW: '新增',
        CHANGE: '调整',
        FIXED: '修复',
        REMOVED: '移除',
        DEFAULT: '其他',
    };

    const CHANGELOG_ZH = {
        // v0.10.26
        'New Pokémon': '新增多只宝可梦',
        "New Event - A Pirate's Life - and its pirate-themed Pokémon": '新增限时活动「海盗生涯」及其海盗主题宝可梦',
        'Event achievement category and new achievements': '新增活动成就分类与一批新成就',
        'Veteran Shop allowing early access to unlocks for experienced players': '新增老手商店，方便老玩家提前解锁功能',
        'Trophy Garden added to Sinnoh': '神奥地区新增自豪的后院',
        '"Perfumer" trader in Orre will trade scents for stronger ones': '欧雷地区新增「调香师」兑换更强香料',
        'New Safari bait type, Pinap, which adds a second item roll upon capturing a Pokémon': '狩猎地带新增凰梨果诱饵，捕捉成功时额外判定一次道具掉落',
        'Rindo Berry now increases rare hold item chances': '罗子果现可提高稀有掉落道具几率',
        'Dungeon loot information now displays the chance of obtaining each item': '地牢战利品列表现已显示各道具的掉落几率',
        'Added sorting functionality to the Pokédex': '宝可梦图鉴新增排序功能',
        'Battle Café spins now accumulate instead of resetting; spins are no longer consumed if the resulting Alcremie is already caught': '对战咖啡厅旋转次数改为累计保留；若摇出的霜奶仙已捕捉则不再消耗次数',
        'Jaboca Berry has been rebalanced - stronger aura and shorter growth time': '调整嘉伯果平衡性：强化光环并缩短生长时间',
        'Berry mutations that required an Oak Item to be equipped or a Pokémon to be obtained have been reworked': '重做需要装备大木博士道具或拥有特定宝可梦的树果变异条件',
        'Dungeon entry cost now decreases as dungeon size shrinks': '地牢门票费用随地牢尺寸缩小而降低',
        'Medichamite is more likely to drop at higher quest level': '任务等级越高，恰雷姆进化石掉落几率越高',
        'Improved formula for Contest Tokens obtained in the Bug Catching Contest': '优化捕虫大会华丽大赛代币结算公式',
        'Master Balls no longer have a price cap and will continue to get more expensive indefinitely': '移除大师球价格上限，购买越多价格持续上涨',
        'Time Flute now additionally affects Flow gain': '时间玻璃哨现同时提升净化舱流量获取',
        'Adjusted several Pokémon locations and evolution methods': '调整部分宝可梦的栖息地与进化方式',
        'Swapped the Safari effects of the Razz and Nanab bait': '互换狩猎地带蔓莓果与蕉香果诱饵效果',
        'Power Herb held item now boosts Attack in Battle Frontier rather than against Dungeon bosses': '强力香草改为在对战开拓区提高攻击力（原为地牢首领战）',
        'Some Hatchery and Pokédex filters now support selecting multiple options': '部分培育屋与图鉴筛选器现支持多选',
        'Poké Mart shortcut shop now includes Farm items': '友好商店快捷入口现已包含农场道具',
        'Halloween Pokémon can now drop Rare Candy': '万圣节宝可梦现可掉落神奇糖果',
        'Cell Battery effect has been reworked': '重做「充电电池」大木博士道具效果',
        'Berry plants will now flash to indicate they are close to withering': '树果植株濒临枯萎时会闪烁提醒',
        'Several UI changes and improvements': '多项界面细节优化',
        'Misc text changes': '多处文案修正',
        'Lum Berry incorrectly interacting with Micle Berry': '修复木子果与米枕果交互异常',
        'Dungeon Guides potentially getting stuck when the player makes a manual movement': '修复玩家手动移动可能导致地牢向导卡死',
        'Issues downloading/copying save data on iOS devices': '修复 iOS 设备下载/复制存档异常',
        'Various styling issues across several themes': '修复多套主题的样式问题',
        'Magic Ball not gaining XP from capturing Pokémon in the Safari': '修复魔法球在狩猎地带捕捉不涨经验',
        // v0.10.25
        'Added quest line <b>Destiny Deoxys</b>, available at the Unova bulletin board after completing <i>Hollow Truth and Ideals</i>': '合众地区告示板新增任务线<b>「命运的代欧奇希斯」</b>（需先完成<i>「虚幻的真实与理想」</i>）',
        'Removed <i>Incomplete Area</i> status from Battle Café': '移除对战咖啡厅的<i>未通关区域</i>状态',
        'Secret achievements are now only shown when the <i>Secret</i> category is selected': '隐藏成就现仅在选中<i>「隐藏」</i>分类时显示',
        'Adjusted requirement for <i>Blue is my favorite color</i> secret achievement (1,000,000 → 123,456)': '调整隐藏成就要求（1,000,000 → 123,456）',
        'Pokémon search fields now support searching by nickname, current language name, and English name': '宝可梦搜索栏现支持昵称、当前语言名与英文名搜索',
        'Reduced clear requirement for Castelia Sewers in <i>Hollow Truth and Ideals</i> (10 → 1)': '降低任务线中飞云市下水道的通关次数要求（10 → 1）',
        'Farm mutation indicator will now appear even if the player has not discovered the hint for the mutated Berry': '即使尚未解锁对应树果提示，农场现也会显示变异位置标记',
        'Adjustments to where some Pokémon can be obtained': '调整部分宝可梦的获取地点',
        'Fixed bug that allowed duplicate Pokémon to be added to the hatchery queue': '修复可将重复宝可梦加入培育队列的 Bug',
        'Fixed ability to sell/trade fractional items': '修复可出售/交易小数数量道具的问题',
        'Fixed issues with several secret achievements': '修复多项隐藏成就问题',
        'Fixed Farm Hands instantly regaining all energy after being fired': '修复解雇农场助手后立即回满体力的问题',
        // v0.10.24
        'New Achievements': '新增成就',
        'New Held Items': '新增携带道具',
        'Map Colors can now be reordered in the Display settings': '地图状态配色现可在显示设置中拖拽调整优先级',
        'Fossil revive system - fossils are now revived by a NPC in each region rather than in the Hatchery': '化石复活改版：改为由各地区 NPC 负责复活化石',
        'Eggs can now be added to the hatchery queue': '蛋现可加入培育屋队列',
        'Completing all quests in the list now awards bonus Quest Points': '完成当前列表的全部任务可获额外任务点数奖励',
        'Ability to bulk sell Underground treasures': '地下矿场新增批量出售宝藏功能',
        'Shortcut for the Castform (weather) App available after clearing Weather Institute 25 times': '通关天气研究所 25 次后解锁「漂浮泡泡天气」快捷入口',
        'Shortcut for the Purify Chamber available upon purifying your first Shadow Pokémon': '首次净化暗影宝可梦后解锁「净化舱」快捷入口',
        'Added the ability to quickly search for berries in the Farm view': '农场界面新增树果快速搜索',
        'Farm plots will now indicate where mutations can occur if the player has unlocked the hint': '解锁提示后农场地块会标出可能发生变异的位置',
        'Eggs tab in the Hatchery now lists which Pokémon can be hatched from each egg along with caught status': '培育屋「蛋」标签页现可显示各蛋种可孵出的宝可梦及捕捉状态',
        'Added keybinds to open the Achievement Tracker (T) and activate Battery Discharge (D)': '新增成就追踪（T）与电池放电（D）快捷键',
        'Shop item tooltip now displays how much of the item the player owns': '商店道具悬停提示现已显示当前持有数量',
        'Clicking the Moon Phase icon will now display information about Moon Phases': '点击月相图标可查看月相说明弹窗',
        'Click Attack breakdown added to Statistics menu': '统计菜单新增点击伤害详情页',
        'Underground Helpers renamed to Underground Experts and Mines given unique names': '地下助手更名为「挖矿专家」，各矿脉获得专属名称',
        'Kanto Berry Master will no longer give duplicate Enigma Berry directional hints': '关都树果大师不再重复给出谜芝果的方位提示',
        'Battle Café now affects map overlay colors': '对战咖啡厅状态现会反映在地图颜色上',
        'Energy Restore prices adjusted': '调整能量恢复药价格',
        'Palaeontologist Token can now be traded for Diamonds': '古生物学家徽章现可兑换钻石',
    };

    const trItemName = (name) => {
        if (!name) return name;
        const api = getAPI();
        return api.Item?.(name) || OAK_ITEM_ZH[name]?.[0] || name;
    };

    function patchTownContentPrototypes() {
        const map = [
            ['DockTownContent', () => '港口'],
            ['BattleFrontierTownContent', () => '进入对战开拓区'],
            ['BulletinBoard', () => '告示板'],
            ['BattleCafe', () => '对战咖啡厅'],
            ['DreamOrbTownContent', () => '开启梦境宝珠'],
            ['PurifyChamberTownContent', () => '净化舱'],
            ['WeatherAppTownContent', () => '打开漂浮泡泡天气'],
            ['PickStarterContent', () => '选择初始宝可梦'],
            ['NextRegionTownContent', function () {
                const reg = GameConstants.camelCaseToString(GameConstants.Region[player.highestRegion() + 1]);
                return `前往${trRegion(reg)}`;
            }],
            ['MoveToDungeon', function () {
                return trDungeon(this.dungeon?.name || '');
            }],
            ['MoveToTown', function () {
                return trTown(this.townName || '');
            }],
            ['TemporaryBattle', function () {
                const raw = typeof this.getDisplayName === 'function' ? this.getDisplayName() : '';
                const api = getAPI();
                const zh = api.TemporaryBattleName?.(raw) || api.Town?.(raw) || raw;
                return `挑战 ${zh}`;
            }],
        ];
        const g = window;
        for (const [clsName, fn] of map) {
            const C = g[clsName];
            if (C && C.prototype && !C.prototype.__pchTextHooked) {
                C.prototype.text = fn;
                C.prototype.__pchTextHooked = true;
            }
        }
        // AccessGym & Gym 需保留原有徽章/道馆名称，仅处理常见后缀
        if (typeof AccessGym !== 'undefined' && AccessGym.prototype && !AccessGym.prototype.__pchTextHooked) {
            AccessGym.prototype.text = function () {
                const bt = this.gym?.buttonText || '';
                const api = getAPI();
                return api.GymName?.(bt) || bt;
            };
            AccessGym.prototype.__pchTextHooked = true;
        }
        if (typeof Gym !== 'undefined' && Gym.prototype && !Gym.prototype.__pchTextHooked) {
            const origGymText = Gym.prototype.text;
            Gym.prototype.text = function () {
                const raw = origGymText.call(this);
                const api = getAPI();
                return api.GymName?.(raw) || raw;
            };
            Gym.prototype.__pchTextHooked = true;
        }
        // SafariTownContent（含城都自然公园「捕虫大赛」、朋友狩猎区、钓鱼池等）
        if (typeof SafariTownContent !== 'undefined' && SafariTownContent.prototype && !SafariTownContent.prototype.__pchTextHooked) {
            const SAFARI_BTN_ZH = {
                'Enter Safari Zone': '进入狩猎地带',
                'Bug Catching Contest': '捕虫大赛',
                'Enter Friend Safari': '进入朋友狩猎区',
                'Fishing Pond': '钓鱼池',
            };
            const origSafariText = SafariTownContent.prototype.text;
            SafariTownContent.prototype.text = function () {
                const raw = origSafariText.call(this);
                return SAFARI_BTN_ZH[raw] || raw;
            };
            SafariTownContent.prototype.__pchTextHooked = true;
        }
        // Shop（友好商店、自然公园「大赛商店」、百货大楼等）
        if (typeof Shop !== 'undefined' && Shop.prototype && !Shop.prototype.__pchTextHooked) {
            const SHOP_BTN_ZH = {
                'Poké Mart': '友好商店',
                'Contest Shop': '大赛商店',
                'Explorers Poké Mart': '探险队友好商店',
                'Department Store': '百货大楼',
                'Game Corner Shop': '游戏城兑换处',
                'Gift Shop': '礼品店',
                'Secret Berry Shop': '秘密树果店',
                'Badly Disguised Shop': '可疑的伪装商店',
            };
            const origShopText = Shop.prototype.text;
            Shop.prototype.text = function () {
                const raw = origShopText.call(this);
                return SHOP_BTN_ZH[raw] || raw;
            };
            Shop.prototype.__pchTextHooked = true;
        }
    }

    function patchHatcheryHelperPrototype() {
        if (typeof HatcheryHelper === 'undefined' || !HatcheryHelper.prototype) return;
        if (!HatcheryHelper.prototype.__pchTipHooked) {
            HatcheryHelper.prototype.__pchTipHooked = true;
            HatcheryHelper.prototype.nextPokemonTooltip = function () {
                const list = typeof this.nextPokemon === 'function' ? this.nextPokemon() : [];
                return `<strong><u>下一只宝可梦</u></strong><br/>${list.length ? list.join('<br/>') : '无！请检查筛选与设置。'}`;
            };
        }
    }

    function patchStaticRegistries() {
        const wrapReqHint = (req) => {
            if (!req || req.__pchHintWrapped || typeof req.hint !== 'function') return;
            req.__pchHintWrapped = true;
            const origHint = req.hint.bind(req);
            req.hint = function () {
                const raw = origHint();
                return typeof window.PCH_translatePopupText === 'function'
                    ? window.PCH_translatePopupText(raw)
                    : raw;
            };
        };
        // 1. DungeonGuides (6) descriptions & unlockRequirement hints
        if (typeof DungeonGuides !== 'undefined' && Array.isArray(DungeonGuides.list)) {
            DungeonGuides.list.forEach((g) => {
                if (!g) return;
                if (DUNGEON_GUIDE_DESC_ZH[g.name]) {
                    g.description = DUNGEON_GUIDE_DESC_ZH[g.name];
                }
                wrapReqHint(g.unlockRequirement);
            });
        }
        // 2. HatcheryHelpers (12) tooltips & unlockRequirement hints
        if (typeof HatcheryHelpers !== 'undefined' && Array.isArray(HatcheryHelpers.list)) {
            HatcheryHelpers.list.forEach((h) => {
                if (!h) return;
                wrapReqHint(h.unlockRequirement);
                if (h.__pchTooltipWrapped) return;
                h.__pchTooltipWrapped = true;
                h.tooltip = ko.pureComputed(() => `<strong>${h.name}</strong><br/>
                    费用：<img src="assets/images/currency/${GameConstants.Currency[h.cost.currency]}.svg" width="20px">&nbsp;${(h.cost.amount).toLocaleString('en-US')}/次孵化<br/>
                    步数效率：${h.stepEfficiency()}%<br/>
                    攻击效率：${h.attackEfficiency()}%<br/>
                    已孵化：${h.hatched().toLocaleString('en-US')}<br/><br/>
                    ${h.nextPokemonTooltip()}`);
            });
        }
        // 2b. FarmHands (9) unlockRequirement hints
        if (typeof FarmHands !== 'undefined' && Array.isArray(FarmHands.list)) {
            FarmHands.list.forEach((fh) => {
                if (fh) wrapReqHint(fh.unlockRequirement);
            });
        }
        // 3. Weather conditions
        if (typeof Weather !== 'undefined' && Weather.weatherConditions) {
            Object.values(Weather.weatherConditions).forEach((wc) => {
                if (wc && WEATHER_DESC_ZH[wc.description]) {
                    wc.description = WEATHER_DESC_ZH[wc.description];
                }
            });
        }
        // 4. MoonCycle phases (真实属性为 MoonCycle.currentMoonPhases 对象映射)
        if (typeof MoonCycle !== 'undefined' && MoonCycle.currentMoonPhases) {
            Object.values(MoonCycle.currentMoonPhases).forEach((mp) => {
                if (mp && MOON_DESC_ZH[mp.description]) {
                    mp.description = MOON_DESC_ZH[mp.description];
                }
            });
        }
        // 5. MineConfigs (真实属性为 MineConfigs._list 数组)
        if (typeof MineConfigs !== 'undefined' && Array.isArray(MineConfigs._list)) {
            MineConfigs._list.forEach((cfg) => {
                if (cfg && MINE_NAME_ZH[cfg.displayName]) {
                    cfg.displayName = MINE_NAME_ZH[cfg.displayName];
                }
            });
        }
        // 6. Changelog (v0.10.20–v0.10.26 + 类型标签)
        if (typeof ChangelogItems !== 'undefined' && Array.isArray(ChangelogItems)) {
            ChangelogItems.forEach((entry) => {
                if (!entry || entry.__pchTranslated) return;
                entry.__pchTranslated = true;
                if (entry.type && entry.type.label && CHANGELOG_TYPE_ZH[entry.type.label]) {
                    entry.type = Object.assign({}, entry.type, { label: CHANGELOG_TYPE_ZH[entry.type.label] });
                }
                if (typeof entry.description === 'string') {
                    const plain = entry.description.trim();
                    if (CHANGELOG_ZH[plain]) {
                        entry.description = CHANGELOG_ZH[plain];
                    } else if (/^v\d+\.\d+\.\d+\s*-\s*/.test(plain)) {
                        entry.description = plain.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/, '$1-$2-$3');
                    }
                }
            });
        }
    }

    function patchGameInstances() {
        // 7. Challenges (10)
        try {
            if (typeof App !== 'undefined' && App.game?.challenges?.list) {
                for (const [key, ch] of Object.entries(App.game.challenges.list)) {
                    const tr = CHALLENGE_ZH[key];
                    if (ch && tr) {
                        ch.type = tr.type;
                        ch.description = tr.description;
                    }
                }
            }
        } catch (e) {
            console.warn('[PCH systems] Challenges 汉化失败:', e);
        }
        // 8. OakItems (12)
        try {
            if (typeof App !== 'undefined' && Array.isArray(App.game?.oakItems?.itemList)) {
                App.game.oakItems.itemList.forEach((item) => {
                    if (!item || item.__pchOakZh) return;
                    const tr = OAK_ITEM_ZH[item.displayName];
                    if (tr) {
                        item.__pchOakZh = true;
                        item.displayName = tr[0];
                        item.description = tr[1];
                    }
                });
            }
        } catch (e) {
            console.warn('[PCH systems] OakItems 汉化失败:', e);
        }
        // 9. Underground tools (真实属性为只读 getter，底层保存在 _toolProperties 中)
        try {
            if (typeof App !== 'undefined' && Array.isArray(App.game?.underground?.tools?.tools)) {
                App.game.underground.tools.tools.forEach((tool) => {
                    if (!tool || tool.__pchToolZh) return;
                    const tr = TOOL_ZH[tool.displayName];
                    if (!tr) return;
                    tool.__pchToolZh = true;
                    if (tool._toolProperties && typeof tool._toolProperties === 'object') {
                        tool._toolProperties.displayName = tr[0];
                        tool._toolProperties.description = tr[1];
                    } else {
                        Object.defineProperty(tool, 'displayName', { value: tr[0], configurable: true });
                        Object.defineProperty(tool, 'description', { value: tr[1], configurable: true });
                    }
                });
            }
        } catch (e) {
            console.warn('[PCH systems] UndergroundTools 汉化失败:', e);
        }
        // 10. UndergroundBattery patterns (13，name 与 hint 为只读 getter)
        try {
            if (typeof App !== 'undefined' && Array.isArray(App.game?.underground?.battery?.patterns)) {
                App.game.underground.battery.patterns.forEach((pat) => {
                    if (!pat || pat.__pchPatZh) return;
                    pat.__pchPatZh = true;
                    const zhName = BATTERY_PATTERN_ZH[pat.id] || BATTERY_PATTERN_ZH[pat.name];
                    if (zhName) {
                        Object.defineProperty(pat, 'name', { value: zhName, configurable: true });
                    }
                    const origHint = pat._requirement?.hint ? pat._requirement.hint() : pat.hint;
                    if (origHint) {
                        Object.defineProperty(pat, 'hint', {
                            get() {
                                const h = this._requirement?.hint ? this._requirement.hint() : origHint;
                                return trBatteryHint(h);
                            },
                            configurable: true,
                        });
                    }
                });
            }
        } catch (e) {
            console.warn('[PCH systems] UndergroundBattery 汉化失败:', e);
        }
        // 11. UndergroundHelpers：移除战利品截留率（0%），改为每小时扣除 500 农场点数
        try {
            const HELPER_FP_PER_HOUR = 500;
            const list = typeof App !== 'undefined' && typeof App.game?.underground?.helpers?.available === 'function'
                ? App.game.underground.helpers.available()
                : null;
            if (Array.isArray(list)) {
                list.forEach((helper) => {
                    if (!helper || helper.__pchNoRetention) return;
                    helper.__pchNoRetention = true;
                    // 彻底关闭战利品截留（0% 截留率）
                    helper._rewardRetention = ko.pureComputed(() => 0);
                    helper.retainItem = function () {};
                    helper.__pchCostSec = 0;

                    const origHire = helper.hire.bind(helper);
                    helper.hire = function () {
                        const fee = new Amount(HELPER_FP_PER_HOUR, GameConstants.Currency.farmPoint);
                        if (!App.game.wallet.hasAmount(fee)) {
                            Notifier.notify({
                                title: '挖矿专家',
                                message: `农场点数不足！雇佣 ${this.name} 需要预付 ${HELPER_FP_PER_HOUR} 农场点数（每小时）。`,
                                type: NotificationConstants.NotificationOption.warning,
                                timeout: 10000,
                            });
                            return false;
                        }
                        const prevHired = this.hired;
                        const ret = origHire();
                        if (this.hired && !prevHired) {
                            App.game.wallet.loseAmount(fee);
                            this.__pchCostSec = 0;
                        }
                        return ret;
                    };

                    const origTick = helper.tick.bind(helper);
                    helper.tick = function (delta) {
                        if (this.hired && typeof delta === 'number' && delta > 0) {
                            this.__pchCostSec = (this.__pchCostSec || 0) + delta;
                            if (this.__pchCostSec >= 3600) {
                                this.__pchCostSec -= 3600;
                                const fee = new Amount(HELPER_FP_PER_HOUR, GameConstants.Currency.farmPoint);
                                if (!App.game.wallet.loseAmount(fee)) {
                                    Notifier.notify({
                                        title: '挖矿专家',
                                        message: `农场点数不足（需要 ${HELPER_FP_PER_HOUR}/小时），${this.name} 已自动离职！`,
                                        type: NotificationConstants.NotificationOption.warning,
                                        timeout: 15000,
                                    });
                                    this.fire();
                                    return;
                                }
                            }
                        }
                        return origTick(delta);
                    };
                });
            }
        } catch (e) {
            console.warn('[PCH systems] UndergroundHelpers 农场点数计费补丁失败:', e);
        }
    }

    function applyAll() {
        for (const fn of [patchTownContentPrototypes, patchHatcheryHelperPrototype, patchStaticRegistries, patchGameInstances]) {
            try {
                fn();
            } catch (e) {
                console.warn('[PCH systems] 挂载失败:', fn.name, e);
            }
        }
    }

    // 一键售卖地下矿场「钻石类」与「石板类」宝藏
    const BULK_SELL_PREF_KEY = 'pch_bulk_sell_keep_key';
    const BULK_SELL_KEEP_MAP = {
        Everstone: Infinity, // 携带可阻止进化
        Star_piece: 1,       // 丰缘 Delta Episode 任务线需要 1 颗
        Heat_rock: 3,        // 丰缘原始回归任务线需要 3 颗
    };
    const loadBulkKeep = () => {
        try {
            return localStorage.getItem(BULK_SELL_PREF_KEY) !== '0';
        } catch (_) {
            return true;
        }
    };
    const UndergroundBulkSell = {
        keepKeyItems: (typeof ko !== 'undefined' && ko.observable) ? ko.observable(loadBulkKeep()) : (() => true),

        getPlan() {
            const items = (typeof UndergroundItems !== 'undefined' && Array.isArray(UndergroundItems.list))
                ? UndergroundItems.list
                : [];
            const keepKey = !!this.keepKeyItems();
            const entries = [];
            let diamondCount = 0;
            let diamondValue = 0;
            let plateCount = 0;
            let gemValue = 0;
            let skippedLocked = 0;
            let skippedKept = 0;
            let skippedGemsLocked = 0;
            const gemsUnlocked = !!(typeof App !== 'undefined' && App.game?.gems?.canAccess?.());

            for (const item of items) {
                if (!item) continue;
                const isDiamond = item.valueType === UndergroundItemValueType.Diamond;
                const isGem = item.valueType === UndergroundItemValueType.Gem;
                if (!isDiamond && !isGem) continue;

                const owned = Number(player?.itemList?.[item.itemName]?.() || 0);
                if (owned <= 0) continue;

                if (isGem && (!gemsUnlocked || (typeof PokemonType !== 'undefined' && item.type === PokemonType.None))) {
                    skippedGemsLocked += owned;
                    continue;
                }

                if (typeof item.sellLocked === 'function' && item.sellLocked()) {
                    skippedLocked += owned;
                    continue;
                }

                const keepAmt = (keepKey && Object.prototype.hasOwnProperty.call(BULK_SELL_KEEP_MAP, item.itemName))
                    ? BULK_SELL_KEEP_MAP[item.itemName]
                    : 0;
                const sellAmt = Math.max(0, owned - Math.min(owned, keepAmt));
                if (owned > sellAmt) skippedKept += (owned - sellAmt);
                if (sellAmt <= 0) continue;

                entries.push({ item, sellAmt, isDiamond, isGem });
                if (isDiamond) {
                    diamondCount += sellAmt;
                    diamondValue += sellAmt * (item.value || 0);
                } else {
                    plateCount += sellAmt;
                    gemValue += sellAmt * (item.value || 100);
                }
            }

            return { entries, diamondCount, diamondValue, plateCount, gemValue, skippedLocked, skippedKept, skippedGemsLocked };
        },

        execute() {
            const plan = this.getPlan();
            if (!plan.entries.length) {
                if (typeof Notifier !== 'undefined') {
                    Notifier.notify({
                        title: '地下矿场',
                        message: '当前没有可售卖的钻石类或石板类宝藏（已自动排除已锁定及受保护物品）。',
                        type: NotificationConstants.NotificationOption.info,
                    });
                }
                return { sold: 0, diamondCount: 0, diamondValue: 0, plateCount: 0, gemValue: 0 };
            }

            const lines = [];
            if (plan.diamondCount > 0) {
                lines.push(`• 钻石类：${plan.diamondCount.toLocaleString('en-US')} 件 → ${plan.diamondValue.toLocaleString('en-US')} 钻石`);
            }
            if (plan.plateCount > 0) {
                lines.push(`• 石板类：${plan.plateCount.toLocaleString('en-US')} 件 → ${plan.gemValue.toLocaleString('en-US')} 宝石`);
            }
            if (this.keepKeyItems()) {
                lines.push('', '默认保留：不变之石（全留）、星星碎片（留 1）、炽热岩石（留 3）');
            }
            if (plan.skippedLocked > 0) {
                lines.push(`已跳过手动锁定物品：${plan.skippedLocked.toLocaleString('en-US')} 件`);
            }
            if (plan.skippedGemsLocked > 0) {
                lines.push(`已跳过石板类（尚未解锁宝石盒或无属性石板，防止白白损失）：${plan.skippedGemsLocked.toLocaleString('en-US')} 件`);
            }

            const doSell = () => {
                for (const { item, sellAmt } of plan.entries) {
                    UndergroundController.sellMineItem(item, sellAmt);
                }
                const summary = [];
                if (plan.diamondValue > 0) summary.push(`${plan.diamondValue.toLocaleString('en-US')} 钻石`);
                if (plan.gemValue > 0) summary.push(`${plan.gemValue.toLocaleString('en-US')} 宝石`);
                if (typeof Notifier !== 'undefined') {
                    Notifier.notify({
                        title: '地下矿场',
                        message: `一键售卖完成：共售出 ${(plan.diamondCount + plan.plateCount).toLocaleString('en-US')} 件，获得 ${summary.join(' + ')}。`,
                        type: NotificationConstants.NotificationOption.success,
                    });
                }
            };

            if (typeof Notifier !== 'undefined' && typeof Notifier.confirm === 'function') {
                Notifier.confirm({
                    title: '一键售卖钻石与石板',
                    message: lines.join('\n'),
                    type: NotificationConstants.NotificationOption.warning,
                    confirm: '确认售卖',
                    cancel: '取消',
                }).then((confirmed) => {
                    if (confirmed) doSell();
                });
            } else {
                doSell();
            }
            return plan;
        },
    };
    if (typeof UndergroundBulkSell.keepKeyItems.subscribe === 'function') {
        UndergroundBulkSell.keepKeyItems.subscribe((v) => {
            try { localStorage.setItem(BULK_SELL_PREF_KEY, v ? '1' : '0'); } catch (_) {}
        });
    }

    window.UndergroundBulkSell = UndergroundBulkSell;
    window.PCH_WEATHER_NAME_ZH = WEATHER_NAME_ZH;
    window.PCH_systemsApplyAll = applyAll;
    window.PCH_trItemName = trItemName;

    applyAll();
    if (typeof GameLoadState !== 'undefined' && typeof GameLoadState.onLoadState === 'function') {
        GameLoadState.onLoadState(GameLoadState.states.initialized, applyAll, true);
        GameLoadState.onLoadState(GameLoadState.states.running, applyAll, true);
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applyAll, { once: true });
    }
})();
