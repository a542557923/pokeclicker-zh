/*
 * 宝可梦点击 (PokéClicker) v0.10.26 - 全量弹窗 / 通知 / 确认框 / 提示语汉化引擎
 * 直接拦截 Notifier.notify / Notifier.confirm / Notifier.prompt（同时覆盖桌面通知与游戏内 Toast）
 */
(() => {
    'use strict';

    const CURRENCY_ZH = {
        'money': '宝可币',
        'pokédollar': '宝可币',
        'pokédollars': '宝可币',
        'pokedollar': '宝可币',
        'pokedollars': '宝可币',
        'dungeon token': '地牢代币',
        'dungeon tokens': '地牢代币',
        'dungeontoken': '地牢代币',
        'farm point': '农场点数',
        'farm points': '农场点数',
        'farmpoint': '农场点数',
        'quest point': '任务点数',
        'quest points': '任务点数',
        'questpoint': '任务点数',
        'qp': '任务点数',
        'battle point': '对战点数',
        'battle points': '对战点数',
        'battlepoint': '对战点数',
        'bp': '对战点数',
        'diamond': '钻石',
        'diamonds': '钻石',
        'contest token': '华丽大赛代币',
        'contest tokens': '华丽大赛代币',
        'contesttoken': '华丽大赛代币',
    };

    const MULCH_ZH = {
        'Boost Mulch': '劲劲肥',
        'Rich Mulch': '硕果肥',
        'Surprise Mulch': '吃惊肥',
        'Amaze Mulch': '超效肥',
        'Freeze Mulch': '冰冻肥',
        'Gooey Mulch': '粘粘肥',
        'Boost_Mulch': '劲劲肥',
        'Rich_Mulch': '硕果肥',
        'Surprise_Mulch': '吃惊肥',
        'Amaze_Mulch': '超效肥',
        'Freeze_Mulch': '冰冻肥',
        'Gooey_Mulch': '粘粘肥',
    };

    const RIVAL_ZH = {
        'Silver': '小银',
        'Wally': '满充',
        'Barry': '阿驯',
        'Hugh': '修',
        'Calem': '卡勒姆',
        'the Super Nerd': '理科男',
        'Super Nerd': '理科男',
    };

    const VITAMIN_ZH = {
        'Protein': '攻击增强剂',
        'Proteins': '攻击增强剂',
        'Calcium': '特攻增强剂',
        'Calciums': '特攻增强剂',
        'Carbos': '速度增强剂',
    };

    const EVENT_TITLE_ZH = {
        'Lunar New Year': '农历新年',
        'Hoopa Day': '胡帕日',
        'Easter': '复活节',
        'Golden Week': '黄金周',
        'Flying Pikachu': '飞翔皮卡丘',
        'Mewtwo strikes back!': '超梦的逆袭！',
        "A Pirate's Life": '海盗生涯',
        'Halloween!': '万圣节！',
        "Let's GO!": '出发吧！',
        'Merry Christmas!': '圣诞快乐！',
    };

    const BUTTON_ZH = {
        'Ok': '确定',
        'OK': '确定',
        'Cancel': '取消',
        'Yes': '是',
        'No': '否',
        'Disable': '禁用',
        'Enable': '启用',
        'Reset': '重置',
        'Leave': '离开',
        'Clear': '清空',
        'Continue': '继续',
        'Mulch': '施肥',
        'Remove': '移除',
        'Quit': '放弃',
        'Refresh': '刷新',
        'Delete': '删除',
        'Permanently disable': '永久禁用',
    };

    const EXACT_ZH = {
        // === 基础 / 存档 / 更新 ===
        'just now': '刚刚',
        'Game loaded': '存档已加载',
        'Game Saved!': '游戏已保存！',
        'Auto Save Disabled': '自动存档已禁用',
        'You have disabled auto saving! Be sure to manually save before exiting or any progress will be lost!': '你已禁用自动存档！退出前请务必手动保存，否则进度将会丢失！',
        'Offline Bonus': '离线收益',
        'Dream Orbs': '梦境宝珠',
        'Welcome Time Traveller!': '欢迎，时间旅行者！',
        'Please ensure you keep a backup of your old save as travelling through time can cause some serious problems. Any Pokémon you may have obtained in the future could cease to exist which could corrupt your save file!': '请务必保留旧存档备份，修改系统时间可能导致严重问题！你在“未来”获得的宝可梦可能会消失并损坏存档文件。',
        "It's a new day!": '新的一天开始了！',
        '<i>You have a free quest refresh.</i>': '<i>你获得了一次免费刷新任务的机会。</i>',
        'Failed to download save data': '下载存档数据失败',
        'Please check the console for errors, and report them on our Discord.': '请检查浏览器控制台报错，并前往 Discord 社区反馈。',
        'Save copied': '存档已复制',
        "Please paste the clipboard contents into a new '.txt' file.": '请将剪贴板内容粘贴并保存为新的 .txt 文件。',
        'Failed to copy save data': '复制存档数据失败',
        'Please try the Download Save button instead.': '请改用“下载存档”按钮。',
        'This is not a valid decoded savefile': '这不是有效的已解码存档文件',
        'This is not a valid savefile': '这不是有效的存档文件',
        'Importing this save will cause errors!': '导入此存档可能会导致错误！',
        'Please only use saves from the main website https://pokeclicker.com/': '请仅使用主站或兼容版本的存档文件。',
        'Save version is newer than game version!': '存档版本高于当前游戏版本！',
        'Save Reminder': '存档备份提醒',
        'Download Save': '下载存档',
        'Reset save': '重置存档',
        'Are you sure you want to reset your save? This cannot be undone, so please make sure you have a backup first!': '确定要重置存档吗？此操作无法撤销，请务必先做好备份！',
        'Delete save file': '删除存档文件',
        'Are you sure you want delete your save file? To confirm, type "DELETE"': '确定要删除此存档文件吗？如需确认，请输入“DELETE”',
        'Desktop notifications blocked': '桌面通知已被拦截',
        'Your browser does not support desktop notifications.': '你的浏览器不支持桌面通知。',
        'Your browser is blocking desktop notifications.': '你的浏览器拦截了桌面通知权限。',
        'What a lovely profile!': '真是一张可爱的训练家名片！',
        'A newer version of the game is available: <a class="btn btn-warning btn-block" href="#" onclick="location.reload(true);">Reload Page</a>': '发现游戏新版本：<a class="btn btn-warning btn-block" href="#" onclick="location.reload(true);">刷新页面</a>',

        // === 挑战模式 ===
        'Challenge Mode': '挑战模式',
        'Active Challenge Mode?': '要启用挑战模式吗？',
        'Battle Items are Disabled': '战斗道具已被禁用',
        'Battle Items are disabled': '战斗道具已被禁用',
        'Vitamins are disabled': '增强剂已被禁用',
        'Master Balls are disabled!': '大师球已被禁用！',
        'DISABLE CHALLENGE': '禁用挑战模式',
        'Regional Attack Debuff (recommended)': '地区攻击力削弱（推荐）',
        'New challenge mode added: Regional Attack Debuff. Lowers Pokémon attack based on native region and highest reached region. This is the default and recommended way to play, but is now an optional challenge. Please choose if you would like this challenge mode to be enabled or disabled (cannot be re-enabled later)': '新增挑战模式：地区攻击力削弱。会根据宝可梦原产地区和玩家最高到达地区降低其攻击力。这是默认且推荐的游玩方式，现为可选挑战。请选择禁用或启用（禁用后无法重新启用）。',
        'Require Complete Pokédex (recommended)': '要求集齐地区图鉴（推荐）',
        'New challenge mode added: Require Complete Pokédex. Requires a complete regional pokédex before moving on to the next region. This is the default and recommended way to play, but is now an optional challenge. Please choose if you would like this challenge mode to be enabled or disabled (cannot be re-enabled later)': '新增挑战模式：要求集齐地区图鉴。前往下一地区前必须集齐当前地区图鉴。这是默认且推荐的游玩方式，现为可选挑战。请选择禁用或启用（禁用后无法重新启用）。',
        'Slow EVs': '慢速努力值',
        'New challenge mode added: Slow EVs. Diminishes the rate at which EVs are gained. This is an optional challenge and is NOT the recommended way to play. Please choose if you would like this challenge mode to be disabled or enabled. Can be disabled later. Can NOT be enabled later!': '新增挑战模式：慢速努力值。大幅降低努力值获取速度。这是可选挑战，不推荐普通玩家启用。请选择禁用或启用（后续可禁用，但不可重新启用）。',

        // === 对战开拓区 ===
        'Battle Frontier': '对战开拓区',
        'Restart Battle Frontier?': '重新开始对战开拓区？',
        'Current progress will be lost and you will restart from the first stage.': '当前进度将丢失，并将从第 1 层重新开始。',
        'Are you sure you want to leave? You can always return later and start off where you left.': '确定要离开吗？你随时可以回来并从当前层数继续。',

        // === 培育屋 / 蛋 ===
        "You don't have any free egg slots": '你没有空闲的孵化槽位',
        "You don't have any free egg slots<br/>Your queue is full": '你没有空闲的孵化槽位<br/>你的培育队列也已满',
        'Your queue is full': '你的培育队列已满',
        'Hatchery queue is empty.': '培育屋队列已空。',
        'An egg is ready to hatch!': '有一颗蛋准备好孵化了！',
        "Vitamins couldn't be modified for Pokémon in Hatchery or Queue.": '无法调整正在培育屋或队列中的宝可梦的增强剂。',
        'Vitamins cannot be modified for Pokémon in the hatchery or queue.': '无法调整正在培育屋或队列中的宝可梦的增强剂。',
        'You do not have access to the Day Care yet. <i>Clear Route 3 first.</i>': '你尚未解锁培育屋。<i>请先通关关都 3 号道路。</i>',
        'Clear Queue': '清空队列',
        'Are you sure? All Pokémon will be removed from your breeding queue.': '确定吗？培育队列中的所有宝可梦都会被移除。',
        'Remove All Vitamins?': '移除全部增强剂？',
        'All vitamins will be removed from <u>every</u> Pokémon in your party.': '将会移除同行队伍中<u>每一只</u>宝可梦的全部增强剂。',

        // === 分类 / 过滤器 ===
        'Batch Add Category': '批量添加分类',
        'Batch Remove Category': '批量移除分类',
        'Remove Category': '删除分类',
        'Delete pokeball filter': '删除精灵球过滤器',
        'Reset filters to defaults': '恢复默认过滤器',
        'Are you sure you want to reset your filters to the default ones?': '确定要将所有过滤器重置为默认设置吗？',

        // === Discord / 兑换码 / 跳过教程 ===
        'Successfully logged in to Discord!': '已成功登录 Discord！',
        'Discord integration not enabled': '未启用 Discord 集成',
        'You must sign in to Discord before attempting to use this code': '使用此兑换码前必须先登录 Discord',
        'Unlink Discord?': '解除绑定 Discord？',
        'Are you sure?': '确定吗？',
        'Already claimed!': '已经领取过了！',
        'Successfully claimed!': '领取成功！',
        'You need to progress further to unlock this pokemon.': '你需要继续推进游戏进度才能解锁这只宝可梦。',
        'You have already redeemed this code.': '你已经兑换过此兑换码。',
        'Cannot redeem this code yet.': '当前尚无法兑换此兑换码。',
        'Code activated!': '兑换码已激活！',
        'Code Activated!': '兑换码已激活！',
        'You gained 10,000 Farm Points and 100 Cheri Berries!': '你获得了 10,000 农场点数和 100 个樱子果！',
        'You gained 10 Great Balls!': '你获得了 10 个超级球！',
        'You gained 1 Everstone!': '你获得了 1 个不变之石！',
        'You gained 3 random Held Items that each boost a specific type!': '你获得了 3 个随机的属性强化携带物品！',
        'You got an Eon Ticket!': '你获得了无限船票！',
        'You gained an Ampharosite!': '你获得了电龙进化石！',
        'You gained 10 Rare Candy!': '你获得了 10 个神奇糖果！',
        'All unused vitamins refunded.': '已退还所有未使用的增强剂。',
        'Refund Unused Vitamins': '退还未使用增强剂',
        'Tutorial Skip': '跳过新手教程',
        'The Tutorial is already completed.': '新手教程已完成。',
        'The first step of the Tutorial must first be completed.': '必须先完成新手教程的第一步。',
        'You have skipped the tutorial, and found a stash of Dungeon Tokens with a Dungeon Ticket.': '你跳过了新手教程，获得了一批地牢代币和地牢门票。',

        // === 助手通用 ===
        "Thanks for hiring me, I won't let you down!": '感谢雇用我，我不会让你失望的！',
        "Thanks for hiring me,\nI won't let you down!": '感谢雇用我，\n我不会让你失望的！',
        "Thanks for the work. Let me know when you're hiring again!": '谢谢关照，下次还需要人手时记得告诉我！',
        "Happy to work for you! Let me know when you're hiring again!": '很高兴为你工作！下次招人时记得告诉我！',
        'I could not enter the dungeon anymore. Here is a refund.': '我无法再进入该地牢了，这是退还的费用。',
        "You can't currently afford to hire me...": '你目前资金不足，无法雇用我……',
        "You can't access that dungeon right now!": '你目前还无法进入该地牢！',

        // === 地牢 / 宝石 / 玻璃哨 / 进化 / 增强剂 / 携带物品 ===
        'Dungeon': '地牢',
        'Leave the dungeon? Current progress will be lost, but you will keep any items obtained from chests.': '确定要离开地牢吗？当前进度将丢失，但已从宝箱获得的道具会保留。',
        'You need the Dungeon Ticket to access dungeons.\n<i>Check out the shop at Viridian City.</i>': '你需要地牢门票才能进入地牢。\n<i>请前往常青市的商店购买。</i>',
        'You need the Dungeon Ticket to access dungeons. <i>Check out the shop at Viridian City.</i>': '你需要地牢门票才能进入地牢。<i>请前往常青市的商店购买。</i>',
        "You can't access this dungeon right now because all of its bosses are locked.": '你目前无法进入该地牢，因为所有首领都尚未解锁。',
        "You don't have enough Dungeon Tokens.": '你的地牢代币不足。',
        "You can't enter this dungeon right now.": '你目前无法进入该地牢。',
        'You could not complete the dungeon in time.': '你未能在限定时间内通关地牢。',
        'You have successfully completed the dungeon.': '你成功通关了地牢！',
        'You are unable to use Flutes yet.\n<i>Visit the Gym in Lavaridge Town.</i>': '你尚无法使用玻璃哨。\n<i>请前往釜炎镇的道馆。</i>',
        'You are unable to use Flutes yet. <i>Visit the Gym in Lavaridge Town.</i>': '你尚无法使用玻璃哨。<i>请前往釜炎镇的道馆。</i>',
        'You do not have the Gem Case.\n<i>Requires the Earth Badge.</i>': '你还没有宝石盒。\n<i>需要绿色徽章。</i>',
        'You do not have the Gem Case. <i>Requires the Earth Badge.</i>': '你还没有宝石盒。<i>需要绿色徽章。</i>',
        "You don't have enough gems to use this Flute.": '你的宝石不足，无法使用这个玻璃哨。',
        'No Pokémon selected.': '尚未选择宝可梦。',
        "You can't use an evolution item on a Pokémon if it's in the hatchery...": '无法对正在培育屋中的宝可梦使用进化道具……',
        'No more Pokémon to infect.': '没有更多可以感染宝可病毒的宝可梦了。',
        'This Pokémon cannot increase their power any higher!': '这只宝可梦无法再进一步增强实力了！',
        'Remove held item': '移除携带物品',
        'Held items are one time use only. Removed items will be lost. Are you sure you want to remove it?': '携带物品为一次性消耗品，移除后将会消失。确定要移除吗？',

        // === 农场 / 树果 ===
        'A Berry is ready to harvest!': '有树果可以收获了！',
        'A Berry plant is about to wither!': '有树果植株快要枯萎了！',
        'A Berry plant has withered!': '有树果植株已经枯萎了！',
        'A Berry plant has mutated!': '有树果植株发生变异了！',
        'A Berry has been replanted!': '有树果已自动重新播种！',
        'A Berry has been dropped!': '有树果掉落了！',
        'A plot has run out of mulch!': '有一块农田的肥料已耗尽！',
        'Mulch All': '全部施肥',
        'You need the Wailmer Pail to access this location. <i>Clear Route 6 first.</i>': '你需要吼吼鲸喷壶才能进入这里。<i>请先通关关都 6 号道路。</i>',
        'You need the Safari Pass to access this location. <i>Visit the Gym in Fuschia City</i>': '你需要狩猎门票才能进入这里。<i>请前往浅红市的道馆。</i>',

        // === 任务 / 任务线 ===
        'New Quest Line Started!': '已开启新任务线！',
        'Tutorial completed!': '新手教程已完成！',
        'You have completed a quest!': '你完成了一个任务！',
        'You cannot start more quests.': '无法再接取更多任务。',
        'You cannot quit this quest.': '无法放弃此任务。',
        'Quit Quest': '放弃任务',
        'Are you sure? You can start the quest again later but you will lose all progress!': '确定要放弃吗？之后可以重新接取，但当前进度会全部丢失！',
        'Refresh Quest List': '刷新任务列表',
        'Are you sure you want to refresh the quest list?': '确定要刷新任务列表吗？',
        'You cannot claim this quest.': '无法领取此任务奖励。',
        'You cannot afford to do that!': '你的货币不足，无法执行该操作！',
        'Cannot afford': '货币不足',
        'Do you want to start this event early?': '确定要提前开启该活动吗？',
        "Bill's Grandpa has given you an Eevee, treat it well!": '正辉的爷爷送给了你一只伊布，好好对待它吧！',
        'The President of Silph Co. has rewarded you with a Master Ball!': '西尔佛公司社长奖励了你一个大师球！',
        'You have gained an Old Amber! <i>Have a look around Cinnabar island to revive this fossil.</i>': '你获得了秘密琥珀！<i>去红莲岛看看能不能复活这块化石吧。</i>',
        'Celio has rewarded you with 1,000 Quest Points!': '锦辉奖励了你 1,000 任务点数！',
        'The grateful radio director gave you a Master Ball!': '满心感激的电台台长送给了你一个大师球！',
        'Kimono Girl Miki has given you a package containing 50 Ultra Balls.': '和服女孩美纪送给了你一个装着 50 个高级球的包裹。',
        'You found a Master Ball!': '你找到了一个大师球！',
        'You have gained 500 Psychic gems!': '你获得了 500 个超能力属性宝石！',
        'You have gained 20 Mind Plates!': '你获得了 20 块神奇石板！',
        'Quest line completed! <i>You have uncovered the Mystery of Deoxys!</i>': '任务线已完成！<i>你揭开了代欧奇希斯之谜！</i>',
        'You find a crate of Luxury Balls in the wreckage.': '你在残骸里发现了一箱豪华球。',
        'Professor Krane gives you a Master Ball.': '克雷博士送给了你一个大师球。',
        'The Poké Ball Factory Director has given you a Master Ball!': '精灵球工厂厂长送给了你一个大师球！',
        'Your Meteorite Shards combine into a Meteorite!': '你的陨石碎片融合成了一块陨石！',
        "Detective Pikachu's partner has been nursed back to health!": '名侦探皮卡丘的搭档已经被照料康复了！',
        'A Vivillon is hiding somewhere. Only the strongest Challengers can reach it.': '有一只彩粉蝶藏在某处，只有最强的挑战者才能找到它。',
        'You caught the last rare Vivillon (Poké Ball). Congratulations!': '你捕捉到了最后一只稀有彩粉蝶（球球花纹）。恭喜！',
        'You received Mewtwonite X from Green!': '你从碧蓝那里获得了超梦进化石Ｘ！',
        'You received Mewtwonite Y from Anomaly Mewtwo!': '你从异变超梦那里获得了超梦进化石Ｙ！',
        'Gladion gave you a Master Ball!': '格拉吉欧送给了你一个大师球！',
        '<del>Emissary</del> Eater of Light': '<del>光之使者</del> 吞噬光辉者',
        'A dangerous Pokémon from another world threatens the Alola region.': '来自异世界的危险宝可梦正在威胁阿罗拉地区。',
        'An Ultra Beast is hiding somewhere...': '有一只究极异兽正藏在某处……',
        'You caught all the Ultra Beasts!': '你已捕捉全部究极异兽！',
        'You found Melmetal!': '你发现了美录梅塔！',
        'Dr. Splash gives you a Saucy Blue Magikarp!': '水溅博士送给了你一只淋酱蓝鲤鱼王！',
        'You were awarded a Magikarp Biscuit!': '你获得了鲤鱼王饼干！',
        'You were awarded a Fighting Egg for defeating Black Belt Kiyo.': '击败空手道王信彦，你获得了格斗属性蛋！',
        'You were awarded a Fighting Egg for defeating the Galactic Grunts.': '击败银河队手下，你获得了格斗属性蛋！',
        'You were awarded a Fighting Egg for defeating the Fighting Dojo!': '击败格斗道场，你获得了格斗属性蛋！',
        'You were awarded a Light Ball for defeating Red.': '击败赤红，你获得了电气球！',
        "You snagged a Magnet from Miror B's Voltorb!": '你从米拉波的霹雳电球身上抢走了磁铁！',
        'You were awarded a Key Stone from Wallace!': '你从米可利那里获得了钥石！',
        'You were awarded Sceptilite!': '你获得了蜥蜴王进化石！',
        'You were awarded Blazikenite!': '你获得了火焰鸡进化石！',
        'You were awarded Swampertite!': '你获得了巨沼怪进化石！',
        'You were awarded a Key Stone!': '你获得了钥石！',
        'You were awarded Venusaurite!': '你获得了妙蛙花进化石！',
        'You were awarded Charizardite Y!': '你获得了喷火龙进化石Ｙ！',
        'You were awarded Blastoisinite!': '你获得了水箭龟进化石！',
        'Z Crystal': 'Ｚ纯晶',

        // === 地下矿场 ===
        'Underground': '地下矿场',
        'Underground refund': '地下矿场退款',
        'Underground changes': '地下矿场改版说明',
        'Underground tools': '地下矿场工具',
        'Cell Battery Discharge': '充电电池放电',
        'Treasure Scanner': '寻宝扫描仪',
        'Item is locked for selling, you first have to unlock it.': '该道具已锁定出售，请先解锁。',
        'You need the Explorer Kit to access this location.\n<i>Check out the shop at Cinnabar Island.</i>': '你需要探险套装才能进入地下矿场。\n<i>请前往红莲岛的商店购买。</i>',
        'You need the Explorer Kit to access this location. <i>Check out the shop at Cinnabar Island.</i>': '你需要探险套装才能进入地下矿场。<i>请前往红莲岛的商店购买。</i>',
        'You dug deeper...': '你向更深处挖掘了……',
        'Your Underground Battery has been fully charged and is ready to be discharged.': '你的地下矿场电池已充能完毕，可以放电了！',
        'A new Underground Layer has been discovered.': '发现了新的地下矿层！',
        'You cannot afford to buy this upgrade yet.': '你的货币不足，暂时无法购买此升级。',
        // 地下矿场助手保留道具台词 (retentionText)
        'This is as rare as a Master Ball. We’re keeping it for our... crafting projects.': '这东西和大师球一样稀有，我们先留着做……手工项目啦。',
        'This treasure’s as valuable as diamonds. We’ll hold onto it for now.': '这宝物和钻石一样珍贵，我们就先保管着吧。',
        'Rare finds like this are hard to come by. Consider it ‘Steve and Alex tax.’': '这么稀有的宝贝可不好找，就当是“史蒂夫与艾莉克斯税”吧。',
        'Shiny, sparkly, and absolutely mine!': '闪闪发光，简直非我莫属！',
        'This is too beautiful to part with. It’s coming with me.': '太漂亮了，实在舍不得交出去，我带走啦。',
        'Looks like I’ve struck crystal gold! Finders keepers, right?': '看来我挖到水晶矿啦！先到先得，对吧？',
        'A treasure this dazzling belongs with someone who appreciates its beauty.': '如此耀眼的宝物，就该留给懂得欣赏它的人。',
        'Ooh, this is as radiant as a Legendary Pokémon! Definitely keeping it.': '哇，这简直像传说的宝可梦一样耀眼！我一定得留着。',
        'This is sharp and shiny—just my style. It’s staying with me!': '既锋利又闪亮，正是我的风格，归我啦！',
        'Looks like another piece for my ultimate collection!': '看来我的终极收藏又多了一件！',
        'Items like these hold secrets. I’ll study this one closely.': '这类道具藏着秘密，我要好好研究研究。',
        'This speaks to me. Its place is with me now.': '它仿佛在呼唤我，现在归我保管了。',
        'A perfect item for a perfect treasure hunter. Thanks for the assist!': '完美的宝物配完美的寻宝猎人，多谢帮忙！',
        'This artifact belongs in a museum—or maybe just my backpack!': '这件文物应该放进博物馆——或者就放进我的背包吧！',
        'A rare treasure like this deserves a careful keeper. That’s me!': '如此稀有的宝物值得细心保管，那就是我啦！',
        'Looks like I’ve uncovered another legendary find. I’ll hold onto it for safekeeping.': '看来我又挖到一件传说级发现，我先替你妥善保管着。',
        'Every dig uncovers a story... and this one’s staying with me.': '每一次挖掘都揭开一段故事……而这一件我就先留下了。',
        'Another relic of the underground! Don’t worry, I’ll keep it safe from Team Rocket.': '又一件地下遗物！别担心，我会保护它不被火箭队抢走的。',
        'Fascinating! This item clearly demonstrates adaptation at its finest. I’ll study it further.': '太有趣了！这件道具完美展现了生态适应性，我会深入研究的。',
        'A perfect example of survival of the fittest... in my bag.': '“适者生存”的绝佳范例……在我的背包里。',
        'This discovery is essential to understanding underground ecosystems. I’ll keep it!': '这项发现对理解地下生态系统至关重要，我就先收下了！',
        'Nature is full of wonders, and this is one I simply must preserve.': '大自然充满奇迹，这一件我无论如何都必须收藏下来。',
        'Remarkable! I’ll add this to my collection of evolutionary evidence.': '了不起！我要把它加入我的进化证据收藏中。',

        // === 10 个季节活动（兜底） ===
        'Two kinds of Vivillon are roaming Kalos and later regions, and ones you\'ve previously caught have returned. Check the Photobook in Santalune City for hints!': '两种彩粉蝶正在卡洛斯及之后的地区漫游，你此前捕捉过的也会再次出现。去白檀市的相册查看线索吧！',
        'The Mischief Pokémon unleashes his tricks upon the world.': '淘气宝可梦向世界释放了它的恶作剧。',
        'Encounter 3 special egg-related forms for a limited time with a dedicated Quest Line.': '限时遭遇 3 种与蛋相关的特殊形态宝可梦，并开放专属任务线。',
        'Enjoy your time off in the "Golden Week"! Travel tip: Visit the Flower Paradise in Sinnoh on your well earned vacation and enjoy the bloom of roses.': '尽情享受“黄金周”假期吧！旅行小贴士：不妨前往神奥地区的花之乐园，欣赏盛开的玫瑰。',
        'Encounter Flying Pikachu and Red Spearow for a limited time roaming Kanto.': '限时在关都地区漫游中遭遇飞翔皮卡丘和红色烈雀。',
        '"New Island" has appeared off the coast of Kanto. Go stop Mewtwo!': '“新岛”出现在了关都地区近海。去阻止超梦吧！',
        'Pirates are causing trouble all over the Seven Seas.': '海盗们正在七海到处作乱。',
        'Spooky Pokémon are trick-or-treating for a limited time around Kanto, Johto and Hoenn.': '万圣节特殊宝可梦正在关都、城都与丰缘地区限时“不给糖就捣蛋”。',
        'Encounter special Eevee and Pikachu roaming in the Kanto region.': '在关都地区漫游中遭遇特殊的伊布和皮卡丘。',
        "Encounter Santa Snorlax roaming the regions and Reindeer Stantler in Johto, discover the mystical creatures of Ilex Forest, Seafoam Islands and Sandgem Town or party at Bill's House.": '遭遇在各地区漫游的圣诞卡比兽与城都地区的驯鹿惊角鹿，探索桐树林、双子岛与真砂镇的神秘宝可梦，或前往正辉的家参加派对吧。',

        // === 其他系统 ===
        'No sweet selected.': '尚未选择糖饰。',
        'Already spinning.': '正在旋转中。',
        'No spins left today.': '今日旋转次数已用完。',
        "Can't spin for more than 20 seconds, unless...": '不能旋转超过 20 秒，除非……',
        'It only counts as spinning, if you spin for some time...': '需要旋转一段时间才算作有效旋转……',
        'Not enough berries for this sweet.': '制作该糖饰的树果不足。',
        'No orbs left.': '没有剩余的梦境宝珠了。',
        'Purify Chamber': '净化舱',
        'Maximum Flow has accumulated at the Purify Chamber in Orre!': '欧雷地区净化舱的净化流量已达上限！',
        'You need to progress in the Shadows in the Desert quest line to unlock this feature.': '你需要推进“沙漠中的暗影”任务线才能解锁此功能。',
        'You need to clear Weather Institute first to unlock this feature.': '你需要先通关天气研究所才能解锁此功能。',
        'Bug Catching Contest': '捕虫大会',
        'Safari Zone': '狩猎地带',
        'Shiny Encounter': '遭遇闪光宝可梦',
        'Are you sure you want to run away from this battle?': '确定要从这场战斗中逃跑吗？',
        'You cannot access this dock yet!': '你暂时无法前往该港口！',
        'You cannot access this dock yet! <i>Progress further to return to previous regions!</i>': '你暂时无法前往该港口！<i>请继续推进进度后再返回之前的地区！</i>',
        'You have an active Safari in': '你有一个正在进行的狩猎地带：',
        'What a lovely view.': '多么迷人的风景啊！',
        'That sure is a tunnel.': '这确实是一条隧道呢。',
        'Use the client': '请使用桌面客户端',
        'Use the browser version': '请使用网页版',
        'This is probably still under development.': '此内容可能仍在开发中。',
        'Level up to evolve.': '升级即可进化。',
        'Find it elsewhere.': '请在其他地方寻找。',
        'Try again another day.': '请改天再试。',
        'The Pokémon seems to be avoiding the area this year.': '这只宝可梦今年似乎避开了这片区域。',
        'Come back when you have more experience.': '积累更多经验后再回来吧。',
        'You are not worthy.': '你的资格还不够。',
        'This is from a region that hasn\'t been released yet.': '此内容来自尚未开放的地区。',
        'This item is from a region that hasn\'t been released yet.': '此道具来自尚未开放的地区。',
    };

    function getAPI() {
        return window.PCHTranslationHelper?.TranslationAPI || {};
    }

    function stripZhPlural(str) {
        if (!str) return str;
        // 避免英文 pluralizeString 残留的 s（如 "精灵球s"、"攻击增强剂s"）
        return str.replace(/([\u4e00-\u9fff])(?:es|s)\b/g, '$1');
    }

    function trTimeWords(s) {
        if (!s) return s;
        return s
            .replace(/\bnow\b/gi, '现在')
            .replace(/<\s*(\d+)\s*days?/gi, '不到 $1 天')
            .replace(/(\d+)\s*days?/gi, '$1 天')
            .replace(/<\s*(\d+)\s*hours?/gi, '不到 $1 小时')
            .replace(/(\d+)\s*hours?/gi, '$1 小时')
            .replace(/<\s*(\d+)\s*mins?/gi, '不到 $1 分钟')
            .replace(/(\d+)\s*mins?/gi, '$1 分钟')
            .replace(/<\s*(\d+)\s*secs?/gi, '不到 $1 秒')
            .replace(/(\d+)\s*secs?/gi, '$1 秒');
    }

    function trCurrency(c) {
        if (!c) return c;
        const k = c.trim().toLowerCase();
        return CURRENCY_ZH[k] || c;
    }

    let _itemNameLowerCache = null;
    function lookupItemNameCI(name) {
        if (!name) return null;
        const dict = window.__PCH_DICT__?.Item?.ItemName;
        if (dict && !_itemNameLowerCache) {
            _itemNameLowerCache = Object.create(null);
            for (const [k, v] of Object.entries(dict)) {
                _itemNameLowerCache[k.toLowerCase()] = v;
                _itemNameLowerCache[k.toLowerCase().replace(/_/g, ' ')] = v;
            }
        }
        if (!_itemNameLowerCache) return null;
        const lower = name.toLowerCase();
        return _itemNameLowerCache[lower] ?? _itemNameLowerCache[lower.replace(/_/g, ' ')] ?? null;
    }

    function trEntity(name) {
        if (!name) return name;
        const trimmed = name.trim().replace(/\(s\)$/i, '');
        if (!/[A-Za-z]/.test(trimmed)) return stripZhPlural(trimmed);
        const api = getAPI();
        const cur = CURRENCY_ZH[trimmed.toLowerCase()];
        if (cur) return cur;
        if (VITAMIN_ZH[trimmed]) return VITAMIN_ZH[trimmed];
        if (RIVAL_ZH[trimmed]) return RIVAL_ZH[trimmed];
        if (MULCH_ZH[trimmed]) return MULCH_ZH[trimmed];
        if (EVENT_TITLE_ZH[trimmed]) return EVENT_TITLE_ZH[trimmed];
        if (EXACT_ZH[trimmed]) return EXACT_ZH[trimmed];
        // 尝试内核词库依次查找
        const checks = [
            () => api.Pokemon?.(trimmed, null),
            () => api.ItemName?.(trimmed, null),
            () => lookupItemNameCI(trimmed),
            () => api.KeyItem?.(trimmed, null),
            () => api.OakItem?.(trimmed, null),
            () => api.Berry?.(trimmed, null),
            () => (/\s*Berr(?:y|ies)$/i.test(trimmed) ? api.Berry?.(trimmed.replace(/\s*Berr(?:y|ies)$/i, ''), null) : null),
            () => api.Town?.(trimmed, null),
            () => api.RegionFull?.(trimmed, null),
            () => api.RegionAll?.(trimmed, null),
            () => api.Route?.(trimmed, null),
            () => api.GymLeaderName?.(trimmed, null),
            () => api.GymBadge?.(trimmed, null),
            () => api.QuestLineName?.(trimmed, null),
            () => api.TemporaryBattleName?.(trimmed, null),
            () => api.PokemonType?.(trimmed, null),
            () => api.AchievementName?.(trimmed, null),
            () => api.AchievementDescription?.(trimmed, null),
        ];
        for (const fn of checks) {
            try {
                const res = fn();
                if (res && res !== trimmed) return stripZhPlural(res);
            } catch (_) {}
        }
        // 去掉末尾复数 ies/es/s 再试一次（覆盖如 Draco plates、Star pieces 等）
        const singularCandidates = [
            trimmed.replace(/ies$/i, 'y'),
            trimmed.replace(/es$/i, ''),
            trimmed.replace(/s$/i, ''),
        ].filter((cand, idx, arr) => cand && cand !== trimmed && arr.indexOf(cand) === idx);
        for (const singular of singularCandidates) {
            if (VITAMIN_ZH[singular]) return VITAMIN_ZH[singular];
            if (MULCH_ZH[singular]) return MULCH_ZH[singular];
            const ciHit = lookupItemNameCI(singular);
            if (ciHit) return stripZhPlural(ciHit);
            const apiHit = (() => {
                try {
                    return api.ItemName?.(singular, null) || api.Pokemon?.(singular, null) || api.KeyItem?.(singular, null);
                } catch (_) {
                    return null;
                }
            })();
            if (apiHit && apiHit !== singular) return stripZhPlural(apiHit);
        }
        // 尝试 chs.js 词表兜底
        if (typeof window.cnItems === 'object' && window.cnItems && typeof window.cnItems[trimmed] === 'string') {
            return stripZhPlural(window.cnItems[trimmed]);
        }
        return stripZhPlural(trimmed);
    }

    function trBerry(name) {
        if (!name) return name;
        const clean = name.trim().replace(/\s*Berr(?:y|ies)$/i, '');
        const api = getAPI();
        const res = api.Berry?.(clean, null);
        if (res) return res;
        return trEntity(clean);
    }

    function trRequirementHints(html) {
        if (!html || !/[A-Za-z]/.test(html)) return html;
        const DAY_ZH = { Sunday: '周日', Monday: '周一', Tuesday: '周二', Wednesday: '周三', Thursday: '周四', Friday: '周五', Saturday: '周六' };
        return html
            .replace(/Have all Flutes active for a total of ([\d,]+) minutes\.?/gi, '全部玻璃哨同时生效累计 $1 分钟。')
            .replace(/([\d,]+)\s+Attack needed\.?/gi, '需要攻击力达到 $1。')
            .replace(/Stage ([\d,]+) needs to be completed at the Battle Frontier\.?/gi, '需要在对战开拓区通关第 $1 层。')
            .replace(/([\d,]+) total Stages need to be completed at the Battle Frontier\.?/gi, '需要在对战开拓区累计通关 $1 层。')
            .replace(/The ([A-Za-z]+) Berry mutation must be unlocked, and your farm arranged so it is possible\.?/gi, (_, b) => `必须已解锁${trBerry(b)}变异，且农场布局满足其变异条件。`)
            .replace(/Your farm must be arranged so an? ([A-Za-z]+) Berry mutation is possible\.?/gi, (_, b) => `你的农场布局必须满足${trBerry(b)}的变异条件。`)
            .replace(/The ([A-Za-z]+) Berry must be (un)?locked\.?/gi, (_, b, un) => `树果 ${trBerry(b)} 必须处于${un ? '已解锁' : '未解锁'}状态。`)
            .replace(/Catch( or breed)? a total of ([\d,]+) ([^.<\n]+)\.?/gi, (_, br, n, p) => `累计捕捉${br ? '或孵化' : ''} ${n} 只 ${trEntity(p)}。`)
            .replace(/([\d,]+) unique Sevii Pok[eé]mon need to be caught\.?/gi, '需要捕捉 $1 种七之岛宝可梦。')
            .replace(/([\d,]+) unique Pok[eé]mon need to be caught\.?/gi, '需要捕捉 $1 种不同宝可梦。')
            .replace(/([\d,]+) Pok[eé]mon need to be captured\.?/gi, '需要捕捉 $1 只宝可梦。')
            .replace(/([\d,]+) Pok[eé]mon needs? to be infected\.?/gi, '需要 $1 只宝可梦感染宝可病毒。')
            .replace(/([\d,]+) click attacks? need to be completed\.?/gi, '需要完成 $1 次点击攻击。')
            .replace(/Clear any dungeon a total of ([\d,]+) times?\.?/gi, '累计通关任意地牢 $1 次。')
            .replace(/([A-Za-z0-9' .\-]+?)\s+needs to be cleared\.?/gi, (_, d) => `需要先通关 ${trEntity(d)}。`)
            .replace(/([A-Za-z0-9' .\-]+?)\s+needs to be completed ([\d,]+) times?\.?/gi, (_, d, n) => `需要先通关 ${trEntity(d)} ${n} 次。`)
            .replace(/([A-Za-z0-9' .\-]+?)\s+needs to be completed\.?/gi, (_, d) => `需要先通关 ${trEntity(d)}。`)
            .replace(/Requires the ([A-Za-z0-9' .\-]+?) Gym to be defeated ([\d,]+) times?\.?/gi, (_, g, n) => `需要击败 ${trEntity(g)} 道馆 ${n} 次。`)
            .replace(/Requires the ([A-Za-z0-9' .\-]+?) Gym to be completed\.?/gi, (_, g) => `需要通关 ${trEntity(g)} 道馆。`)
            .replace(/Requires having beaten ([^.<\n]+)\.?/gi, (_, g) => `需要先击败 ${trEntity(g)}。`)
            .replace(/Requires the ([^.<\n]+) Badge\.?/gi, (_, b) => `需要${trEntity(b + ' Badge')}。`)
            .replace(/Requires the ([^.<\n]+)\./gi, (_, k) => `需要${trEntity(k)}。`)
            .replace(/Requires ([^.<\n]+) to be chosen as your starter\.?/gi, (_, p) => `需要选择${trEntity(p)}作为初始宝可梦。`)
            .replace(/Requires using ([^.<\n]+) ([\d,]+) times?\.?/gi, (_, t, n) => `需要使用 ${trEntity(t)} ${n} 次。`)
            .replace(/Requires level (\d+) in the Underground\.?/gi, '需要地下矿场等级达到 $1 级。')
            .replace(/Requires level (\d+)/gi, '需要等级达到 $1 级')
            .replace(/Your local part of the day must be ([^.<\n]+)\.?/gi, '本地时段需为：$1。')
            .replace(/Come back on (Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)\.?/gi, (_, d) => `请在${DAY_ZH[d] || d}再来。`)
            .replace(/Defeat ([\d,]+) (pure )?([A-Za-z]+)-type Pok[eé]mon\.?/gi, (_, n, pure, t) => `击败 ${n} 只${pure ? '纯' : ''}${trEntity(t)}属性宝可梦。`)
            .replace(/([\d,]+)\s+Pok[eé]mon need to be defeated on ([^.<\n]+)\.?/gi, (_, n, r) => `需要在 ${trEntity(r)} 击败 ${n} 只宝可梦。`)
            .replace(/([\d,]+)\s+Pok[eé]mon need to be defeated\.?/gi, '需要击败 $1 只宝可梦。')
            .replace(/([\d,]+)\s+Diamonds? need to be obtained\.?/gi, '需要获得 $1 颗钻石。')
            .replace(/([\d,]+)\s+Farm Points? need to be obtained\.?/gi, '需要获得 $1 农场点数。')
            .replace(/([\d,]+)\s+Pok[eé]dollars? need to be obtained\.?/gi, '需要获得 $1 宝可币。')
            .replace(/([\d,]+)\s+Dungeon Tokens? need to be obtained\.?/gi, '需要获得 $1 地牢代币。')
            .replace(/([\d,]+)\s+Vitamins? need to be obtained\.?/gi, '需要获得 $1 个增强剂。')
            .replace(/([\d,]+)\s+Mega Stones? need to be obtained\.?/gi, '需要获得 $1 颗超级石。')
            .replace(/([\d,]+)\s+Shadow Pok[eé]mon need to be obtained\.?/gi, '需要获得 $1 只暗影宝可梦。')
            .replace(/([\d,]+)\s+Purified Pok[eé]mon need to be obtained\.?/gi, '需要净化 $1 只暗影宝可梦。')
            .replace(/([\d,]+)\s+Shiny Pok[eé]mon need to be obtained\.?/gi, '需要获得 $1 只闪光宝可梦。')
            .replace(/Reach a x([\d.]+) EV bonus with any Pok[eé]mon\.?/gi, '任意宝可梦的努力值加成达到 ×$1。')
            .replace(/([\d,]+)\s+Farm Hands? needs? to be unlocked\.?/gi, '需要解锁 $1 名农场助手。')
            .replace(/([\d,]+)\s+Plots? in the Farm need to be unlocked\.?/gi, '需要解锁 $1 块农场地块。')
            .replace(/Hatch ([\d,]+) eggs?\.?/gi, '孵化 $1 颗蛋。')
            .replace(/([\d,]+)\s+Hatchery Helpers? need at least ([\d.]+) bonus\.?/gi, '需要 $1 名培育屋助手至少达到 $2 加成。')
            .replace(/([\d,]+)\s+Oak Items? leveled to the maximum level\.?/gi, '需要将 $1 件大木博士道具升至满级。')
            .replace(/Have at least x([\d,]+) Pok[eé]ball Filters?\.?/gi, '需要至少拥有 $1 条精灵球过滤器。')
            .replace(/Have ([\d,]+) different Berry types? unlocked\.?/gi, '需要解锁 $1 种不同树果。')
            .replace(/Have ([\d,]+) or more Special Events? active simultaneously\.?/gi, '需要同时开启至少 $1 个限时活动。')
            .replace(/Complete ([\d,]+) quests?\.?/gi, '完成 $1 个任务。')
            .replace(/Needs quest level (\d+)/gi, '需要任务等级达到 $1 级')
            .replace(/Needs Safari Level (\d+)/gi, '需要狩猎等级达到 $1 级')
            .replace(/Capture (\d+) more Pok[eé]mon/gi, '还需捕捉 $1 只宝可梦')
            .replace(/Progress further in questline ([^.<]+)/gi, (_, q) => `需继续推进任务线「${trEntity(q)}」`)
            .replace(/Questline ([^.<]+) needs to be (completed|incomplete|started|not be started yet)/gi, (_, q, st) => {
                const m = { completed: '已完成', incomplete: '未完成', started: '已开始', 'not be started yet': '尚未开始' };
                return `任务线「${trEntity(q)}」需${m[st] || st}`;
            })
            .replace(/Questline ([^.<]+) has progressed past this point\.?/gi, (_, q) => `任务线「${trEntity(q)}」已过此阶段。`)
            .replace(/You must be in one of the following regions:\s*([^.<\n]+)\.?/gi, (_, rs) => `你必须位于以下地区之一：${rs.split(/,\s*/).map(trEntity).join('、')}。`)
            .replace(/You must be in the ([^.<]+) dungeon\.?/gi, (_, d) => `你必须位于 ${trEntity(d)} 地牢内。`)
            .replace(/You must be in the ([^.<]+) gym\.?/gi, (_, g) => `你必须位于 ${trEntity(g)} 道馆内。`)
            .replace(/You must be in the ([^.<]+)\./gi, (_, loc) => `你必须位于 ${trEntity(loc)}。`)
            .replace(/You need to be in the ([^.<]+)\./gi, (_, loc) => `你必须位于 ${trEntity(loc)}。`)
            .replace(/You need to reach the ([^.<]+) region\.?/gi, (_, r) => `你需要先抵达${trEntity(r).replace(/地区$/, '')}地区。`)
            .replace(/You must defeat ([^.<]+)\./gi, (_, who) => `你必须击败 ${trEntity(who)}。`)
            .replace(/You must clear ([^.<]+)\./gi, (_, d) => `你必须通关 ${trEntity(d)}。`)
            .replace(/Your ([^.<]+) needs to be (at least|below) level (\d+)\.?/gi, (_, p, op, lv) => `你的${trEntity(p)}等级需要${op === 'at least' ? '不低于' : '低于'} ${lv} 级。`)
            .replace(/([^.<]+) needs to be owned\.?/gi, (_, p) => `需要拥有 ${trEntity(p)}。`)
            .replace(/([^.<]+) cannot be owned yet\.?/gi, (_, p) => `当前不能已拥有 ${trEntity(p)}。`)
            .replace(/([^.<]+) needs to be obtained\.?/gi, (_, k) => `需要获得 ${trEntity(k)}。`)
            .replace(/([\d,]+) Bait needs to be thrown in a Safari Zone\.?/gi, '需要在狩猎地带投喂 $1 次诱饵。')
            .replace(/([\d,]+)( Shiny)? Pok[eé]mon needs? to be captured in a Safari Zone\.?/gi, (_, n, sh) => `需要在狩猎地带捕捉 $1 只${sh ? '闪光' : ''}宝可梦。`)
            .replace(/([\d,]+) Items? needs? to be picked up in a Safari Zone\.?/gi, '需要在狩猎地带拾取 $1 件道具。')
            .replace(/([\d,]+) Rocks? needs? to be thrown in a Safari Zone\.?/gi, '需要在狩猎地带投掷 $1 次石头。')
            .replace(/([\d,]+) Steps? needs? to be taken in a Safari Zone\.?/gi, '需要在狩猎地带行走 $1 步。')
            .replace(/([\d,]+) Underground Experts? with at least level (\d+)/gi, '需要 $1 名至少 $2 级的挖矿专家')
            .replace(/Collect ([\d,]+) items? from the Underground mines\.?/gi, '从地下矿场收集 $1 件宝藏。')
            .replace(/Fully mine ([\d,]+) layers? in the Underground\.?/gi, '在地下矿场完全挖空 $1 层岩层。')
            .replace(/Collect all buried treasure ([\d,]+) times? in the Underground mines\.?/gi, '在地下矿场挖出全部宝藏 $1 次。')
            .replace(/Be in-game for a total of ([\d,]+) seconds\.?/gi, '累计游玩时长达到 $1 秒。')
            .replace(/(\d+)\s*\/\s*(\d+) defeated on (Route \d+|[A-Za-z0-9' ]+)\.?/gi, (_, a, b, r) => `在 ${trEntity(r)} 击败 ${a}/${b}`)
            .replace(/The weather needs to be ([^.]+)\.?/gi, (_, w) => `需要特定天气：${w.split(/ or /i).map(x => window.PCH_WEATHER_NAME_ZH?.[x.trim().replace(/\s+/g, '_')] || x.trim()).join('或')}。`)
            .replace(/The moon phase must be ([^.]+)\.?/gi, '需要特定月相：$1。')
            .replace(/The ([A-Za-z]+) Berry must be ([^.]+)\./gi, (_, b, st) => `需要树果 ${trBerry(b)}（${st}）。`)
            .replace(/Obtain and redeem a code from the Pok[eé]Clicker Discord server\.?/gi, '获取并兑换来自 PokéClicker Discord 服务器的兑换码。')
            .replace(/Purchased in the (Kanto|Johto|Hoenn|Sinnoh|Unova|Kalos|Alola|Galar|Hisui|Paldea) region\.?/gi, (_, r) => {
                const rm = { Kanto: '关都', Johto: '城都', Hoenn: '丰缘', Sinnoh: '神奥', Unova: '合众', Kalos: '卡洛斯', Alola: '阿罗拉', Galar: '伽勒尔', Hisui: '洗翠', Paldea: '帕底亚' };
                return `在${rm[r] || r}地区购买。`;
            })
            .replace(/Purchase from the ([^.<]+)/gi, (_, s) => `需在 ${trEntity(s)} 购买`);
    }

    function trInlineHtmlButtons(s) {
        return s
            .replace(/>Activate<\/button>/g, '>启用</button>')
            .replace(/>Open Underground<\/button>/g, '>打开地下矿场</button>')
            .replace(/>Reload Page<\/a>/g, '>刷新页面</a>')
            .replace(/>Download Save<\/button>/g, '>下载存档</button>')
            .replace(/>Reset Save<\/button>/g, '>重置存档</button>')
            .replace(/>Backup Save<\/button>/g, '>备份存档</button>')
            .replace(/<u>changelog<\/u>/gi, '<u>更新日志</u>')
            .replace(/<strong>Start time:<\/strong>/gi, '<strong>开始时间：</strong>')
            .replace(/<strong>End time:<\/strong>/gi, '<strong>结束时间：</strong>')
            .replace(/Please check the console for errors, and report them on our (<a[^>]*><u>Discord<\/u><\/a>)\./gi, '请检查控制台报错，并前往我们的 $1 反馈。')
            .replace(/Please check the console for errors, and report them on our (<a[^>]*><u>Discord<\/u><\/a>) along with your save file\./gi, '请检查控制台报错，并附上存档前往我们的 $1 反馈。')
            .replace(/Failed to download old save\./gi, '下载旧存档备份失败。')
            .replace(/Unable to prepare backup save for download\. Your save file is safe, but report this error as well\./gi, '无法生成备用存档下载文件。你的存档是安全的，但也请一并反馈此错误。');
    }

    const REGEX_RULES = [
        // === 地图跨地区道路 / 彩蛋 ===
        [/^Seems like this path leads to another region\.\s*You can travel there using the dock in (.+?)\.$/is, (_, town) => `这条路似乎通往另一个地区，你可以从${trEntity(town)}的港口乘船前往。`],
        [/^You cannot access this dock yet!(?:\s*<i>Progress further to return to previous regions!<\/i>)?$/is, (m) => m.includes('Progress further') ? '你暂时无法前往该港口！<i>请继续推进进度后再返回之前的地区！</i>' : '你暂时无法前往该港口！'],

        // === 标题类 ===
        [/^\[EVENT\]\s*(.+)$/s, (_, t) => `[活动] ${trEntity(t)}`],
        [/^\[Achievement\]\s*(.+)$/s, (_, t) => `[成就] ${trEntity(t)}`],
        [/^\[Secret Achievement\]\s*(.+)$/s, (_, t) => `[隐藏成就] ${trEntity(t)}`],
        [/^\[UPDATE\]\s*(v[\d.]+.*)$/s, (_, v) => `[更新] ${v}`],
        [/^\[(v[\d.]+)\]\s*Game has been updated!$/s, (_, v) => `[${v}] 游戏已更新！`],
        [/^Failed to update to (v[\d.]+)!$/s, (_, v) => `升级至 ${v} 失败！`],
        [/^\[Discord Code\]\s*(.+)$/s, (_, n) => `[Discord 兑换码] ${n}`],
        [/^\[HATCHERY HELPER\]\s*(.+)$/s, (_, rest) => `[培育屋助手] ${rest}`],
        [/^\[DUNGEON GUIDE\]\s*(.+)$/s, (_, rest) => `[地牢向导] ${rest}`],
        [/^\[FARM HAND\]\s*(.+)$/s, (_, rest) => `[农场助手] ${rest}`],

        // === 活动倒计时 ===
        [/^([\s\S]*?)\n\n<strong>(?:Start time:|开始时间：)<\/strong>/i, (_, body) => `${trEntity(body.trim())}\n\n<strong>开始时间：</strong>`],
        [/^([\s\S]*?)(<br\s*\/?>|\n)+\s*<strong>(?:Start time:|开始时间：)<\/strong>/i, (_, body, sep) => `${trEntity(body.trim())}${sep}<strong>开始时间：</strong>`],
        [/^starts in (.+)!$/i, (_, t) => `将于 ${trTimeWords(t)} 后开始！`],
        [/^ends in (.+)!$/i, (_, t) => `将于 ${trTimeWords(t)} 后结束！`],
        [/^on now!$/i, '正在进行中！'],
        [/^just ended!$/i, '刚刚结束！'],
        [/^This costs ([\d,]+) QP\.$/i, '此操作需要消耗 $1 任务点数。'],
        [/^Starting '([^']+)' early will cost you ([\d,]+) Quest Points for 24 hours of event time\.$/i, (_, e, p) => `提前开启「${trEntity(e)}」将消耗 ${p} 任务点数，持续 24 小时。`],

        // === 离线收益 / 梦境宝珠 / 存档 ===
        [/^Defeated:\s*([\d,]+)\s*Pok[eé]mon\s*Earned:\s*(<img[^>]+>)\s*([\d,]+)$/is, (_, d, img, m) => `击败宝可梦：${d} 只　获得：${img} ${m}`],
        [/^Defeated:\s*([\d,]+)\s*Pok[eé]mon\s*Earned:\s*([\d,]+)\s*Pok[eé]dollars$/is, (_, d, m) => `击败宝可梦：${d} 只　获得：${m} 宝可币`],
        [/^Gained ([\d,]+) Dream Orbs while offline:(.*)$/is, (_, n, rest) => `离线期间获得了 ${n} 颗梦境宝珠：${rest}`],
        [/^Please update your game before attempting to load this save\.\.\s*Save version:\s*(\S+)\s*Game version:\s*(\S+)$/is, '请先更新游戏后再加载此存档！存档版本：$1，当前游戏版本：$2'],
        [/^It has been (.+) since your last save download\. Would you like to download a backup now\?(.*)$/is, (_, t, rest) => `距离你上次下载存档备份已过去 ${trTimeWords(t)}，要现在下载备份吗？${trInlineHtmlButtons(rest)}`],
        [/^The old Underground upgrade system has been removed due to recent changes\. We have refunded ([\d,]+) (<img[^>]+>) to your wallet\.$/is, (_, n, img) => `因近期改版，旧版地下矿场升级系统已移除，已向你退还 ${n} ${img}。`],
        [/^The Underground has been overhauled!.*?(?:(<button[\s\S]+<\/button>))?$/is, (_, btn) => `地下矿场已全面改版！请查看地下矿场帮助页了解新机制详情。${btn ? trInlineHtmlButtons(btn) : ''}`],
        [/^Check the (<a[^>]*><u>(?:changelog|更新日志)<\/u><\/a>) for details!([\s\S]*)$/is, (_, link, rest) => `点击查看 ${trInlineHtmlButtons(link)} 了解详情！${trInlineHtmlButtons(rest)}`],
        [/^Do you want to activate No (.+) challenge mode\?(.*)$/is, (_, mode, rest) => {
            const map = { 'Click Attack': '禁用点击攻击', 'Battle Item': '禁用战斗道具', 'Masterball': '禁用大师球', 'Oak Item': '禁用大木博士道具', 'Shard': '禁用碎片', 'Protein': '禁用增强剂' };
            return `确定要启用「${map[mode] || mode}」挑战模式吗？${trInlineHtmlButtons(rest)}`;
        }],

        // === 捕捉 / 遭遇 / 孵化 / 进化 ===
        [/^✨\s*You have captured a shiny (.+?)!\s*✨$/is, (_, p) => `✨ 你捕捉到了闪光${trEntity(p)}！✨`],
        [/^You have captured a shadow (.+?)!$/is, (_, p) => `你捕捉到了暗影${trEntity(p)}！`],
        [/^You have captured an? (.+?)!$/is, (_, p) => `你捕捉到了${trEntity(p)}！`],
        [/^✨\s*You encountered a shiny (.+?)!\s*✨$/is, (_, p) => `✨ 你遇到了闪光${trEntity(p)}！✨`],
        [/^You encountered a roaming (.+?)!$/is, (_, p) => `你遇到了漫游的${trEntity(p)}！`],
        [/^✨\s*You hatched a shiny (.+?)!\s*✨$/is, (_, p) => `✨ 你孵化出了闪光${trEntity(p)}！✨`],
        [/^You hatched an? (.+?)!$/is, (_, p) => `你孵化出了${trEntity(p)}！`],
        [/^(.+?) is ready to hatch!$/is, (_, p) => `${trEntity(p)} 准备好孵化了！`],
        [/^You also found an? (.+?) nearby!$/is, (_, p) => `你还在附近发现了${trEntity(p)}！`],
        [/^Your (.+?) evolved into a shiny (.+?)!$/is, (_, a, b) => `你的${trEntity(a)}进化成了闪光${trEntity(b)}！`],
        [/^Your (.+?) evolved into an? (.+?)!$/is, (_, a, b) => `你的${trEntity(a)}进化成了${trEntity(b)}！`],
        [/^(.+?) isn't possible to evolve right now\.\.\.<br>Check the lock icons next to the pokeballs for more details\.$/is, (_, p) => `${trEntity(p)} 目前还无法进化……<br>请查看精灵球旁的锁定图标了解详情。`],
        [/^(?:Your )?(.+?) has gained a Mega Stone!$/is, (_, p) => `${trEntity(p)} 获得了超级石！`],
        [/^You have gained a Mega Stone for (.+?)!$/is, (_, p) => `你获得了${trEntity(p)}的超级石！`],
        [/^✨\s*You obtained a shiny (.+?)!\s*✨$/is, (_, p) => `✨ 你获得了闪光${trEntity(p)}！✨`],
        [/^You obtained a shiny (.+?)!$/is, (_, p) => `你获得了闪光${trEntity(p)}！`],
        [/^You obtained ([\d,]+)×(.+?)!$/is, (_, n, item) => `你获得了 ${n}×${trEntity(item)}！`],
        [/^You obtained an? (.+?)!$/is, (_, p) => `你获得了${trEntity(p)}！`],
        [/^You obtained (.+?)!$/is, (_, p) => `你获得了 ${trEntity(p)}！`],
        [/^✨\s*You found a shiny (.+?)!\s*✨$/is, (_, p) => `✨ 你发现了闪光${trEntity(p)}！✨`],

        // === 宝可病毒 / 增强剂 / 携带物品 / 战斗道具 / 玻璃哨 ===
        [/^(?:Your )?(.+?) has been infected with Pok[eé]rus!$/is, (_, p) => `${trEntity(p)} 感染了宝可病毒！`],
        [/^(?:Your )?(.+?) has become Resistant to Pok[eé]rus\.?$/is, (_, p) => `${trEntity(p)} 已对宝可病毒产生抗性！`],
        [/^(.+?) couldn't be modified for Pok[eé]mon in Hatchery or Queue\.$/is, (_, v) => `无法调整培育屋或队列中宝可梦的${trEntity(v)}。`],
        [/^This Pok[eé]mon cannot use (.+?)\.$/is, (_, item) => `这只宝可梦无法使用${trEntity(item)}。`],
        [/^This Pok[eé]mon doesn't have any (.+?) to remove!$/is, (_, v) => `这只宝可梦没有可移除的${trEntity(v)}！`],
        [/^You do not have any more (.+?)$/is, (_, item) => `你的${trEntity(item)}已用完。`],
        [/^You cannot use (.+?) on Pok[eé]mon in the hatchery\.$/is, (_, item) => `无法对培育屋中的宝可梦使用${trEntity(item)}。`],
        [/^(.+?) gained ([\d,]+) attack points$/is, (_, p, n) => `${trEntity(p)} 获得了 ${n} 点攻击力提升！`],
        [/^You used ([\d,]+) of (.+?)$/is, (_, n, item) => `你使用了 ${n} 个${trEntity(item)}。`],
        [/^You used ([\d,]+) × (<img[^>]+>) (.+?) on (.+?)\.$/is, (_, n, img, item, p) => `你对${trEntity(p)}使用了 ${n} × ${img} ${trEntity(item)}。`],
        [/^The (.+?)'s effect is about to wear off!$/is, (_, item) => `${trEntity(item)}的效果即将结束！`],
        [/^You ran out of gems for the (.+?)'s effect!$/is, (_, item) => `用于维持${trEntity(item)}效果的宝石已耗尽！`],
        [/^You don't have the (.+?)\.\.\.$/is, (_, item) => `你还没有${trEntity(item)}……`],
        [/^You don't have any (.+?)s? left\.{0,3}$/is, (_, item) => `你已经没有${trEntity(item)}了……`],

        // === 商店 / 交易 / 掉落 / 宝箱 ===
        [/^You can only buy ([\d,]+) &times; (.+?)!$/is, (_, n, item) => `你最多只能购买 ${n} × ${trEntity(item)}！`],
        [/^(.+?) is sold out!$/is, (_, item) => `${trEntity(item)} 已售罄！`],
        [/^You bought ([\d,]+) × (<img[^>]+>) (.+?)\.$/is, (_, n, img, item) => `你购买了 ${n} × ${img} ${trEntity(item)}。`],
        [/^You traded for ([\d,]+) × (<img[^>]+>) (.+?)\.$/is, (_, n, img, item) => `你兑换了 ${n} × ${img} ${trEntity(item)}。`],
        [/^You don't have enough (.+?) to buy ([\d,]+) (.+?)!$/is, (_, cur, n, item) => `你的${trCurrency(cur)}不足，无法购买 ${n} 个${trEntity(item)}！`],
        [/^You opened the gift and received (<img[^>]+>) ([\d,]+)\.$/is, (_, img, n) => `你打开了礼物，获得了 ${img} ${n}。`],
        [/^The enemy (.+?) dropped ([\d,]+) (.+?)!\s*(<img[^>]+>)?$/is, (_, p, n, item, img) => `敌方的${trEntity(p)}掉落了 ${n} 个${trEntity(item)}！${img ? ' ' + img : ''}`],
        [/^The enemy (.+?) dropped an? (.+?)!\s*(<img[^>]+>)?$/is, (_, p, item, img) => `敌方的${trEntity(p)}掉落了${trEntity(item)}！${img ? ' ' + img : ''}`],
        [/^Found ([\d,]+) × (<img[^>]+>) (.+?) Berr(?:y|ies) in a dungeon chest\.$/is, (_, n, img, b) => `在地牢宝箱中发现了 ${n} × ${img} ${trBerry(b)}。`],
        [/^Found ([\d,]+) × (<img[^>]+>) (.+?) in a dungeon chest\.$/is, (_, n, img, item) => `在地牢宝箱中发现了 ${n} × ${img} ${trEntity(item)}。`],
        [/^Encountered an? (<img[^>]+>) (.+?) in a dungeon chest\.$/is, (_, img, p) => `在地牢宝箱中遭遇了 ${img} ${trEntity(p)}！`],

        // === 地下矿场（必须放在通用 You found 前面！兼容前置 <img> 与 Jackpot） ===
        [/^(?:(<img[^>]+>)\s*)?Jackpot(?:\s*×(\d+))?!\s+(.+?)\s+found an extra\s+(.+?)\s+in the Mine!$/is, (_, img, mult, who, item) => `${img ? img + ' ' : ''}大奖${mult ? ' ×' + mult : ''}！${who === 'You' ? '你' : who}在矿层中额外发现了${trEntity(item)}！`],
        [/^(?:(<img[^>]+>)\s*)?Lucky!\s+(.+?)\s+found an extra\s+(.+?)\s+in the Mine!$/is, (_, img, who, item) => `${img ? img + ' ' : ''}运气爆棚！${who === 'You' ? '你' : who}在矿层中额外发现了${trEntity(item)}！`],
        [/^(?:(<img[^>]+>)\s*)?(.+?)\s+found an extra\s+(.+?)\s+in the Mine!$/is, (_, img, who, item) => `${img ? img + ' ' : ''}${who === 'You' ? '你' : who}在矿层中额外发现了${trEntity(item)}！`],

        // === 农场 / 树果 / 任务线道具奖励 ===
        [/^A wild shiny (.+?) has wandered onto the farm!$/is, (_, p) => `✨ 一只野生闪光${trEntity(p)}游荡到了农场！✨`],
        [/^A wild (.+?) has wandered onto the farm!$/is, (_, p) => `一只野生${trEntity(p)}游荡到了农场！`],
        [/^You found an? (.+?) Berry!$/is, (_, b) => `你发现了${trBerry(b)}！`],
        [/^You've discovered the (.+?) Berry!$/is, (_, b) => `你发现了新树果：${trBerry(b)}！`],
        [/^(.+?) has given you ([\d,]+) (.+?)\(s\)!$/is, (_, npc, n, item) => `${trEntity(npc)}送给了你 ${n} 个${trEntity(item)}！`],
        [/^You found ([\d,]+) (.+?)\(s\)!$/is, (_, n, item) => `你发现了 ${n} 个${trEntity(item)}！`],
        [/^You found an? (.+?)!$/is, (_, item) => `你发现了${trEntity(item)}！`],

        // === 道馆 / 临时对战 / 对战开拓区 ===
        [/^It appears you are not strong enough to defeat (.+?)\.$/is, (_, who) => `看来你目前的实力还不足以击败${trEntity(who)}。`],
        [/^Congratulations, you defeated (.+?)!$/is, (_, who) => `恭喜！你击败了${trEntity(who)}！`],
        [/^Congratulations on beating (.+?) at his best! Come back to fight him again at any time\.$/is, (_, who) => `恭喜你击败了全力以赴的${trEntity(who)}！随时都可以再来挑战他。`],
        [/^You defeated (.+?)!$/is, (_, who) => `你击败了${trEntity(who)}！`],
        [/^You were awarded an? (.+?) for defeating (.+?)[!.]$/is, (_, item, who) => `击败${trEntity(who)}，你获得了${trEntity(item)}！`],
        [/^Fossil Scientist has given you an? (.+?)!$/is, (_, item) => `化石研究员送给了你${trEntity(item)}！`],
        [/^You got the (.+?)!$/is, (_, item) => `你获得了${trEntity(item)}！`],
        [/^(<img[^>]+>)\s*You got the (.+?)!$/is, (_, img, item) => `${img} 你获得了${trEntity(item)}！`],
        [/^You've successfully defeated stage ([\d,]+) and earned:\s*<span>(<img[^>]+>)\s*([^<]+)<\/span>!$/is, (_, s, img, desc) => `成功通过对战开拓区第 ${s} 层，获得：<span>${img} ${trEntity(desc)}</span>！`],
        [/^You managed to beat stage ([\d,]+)\.\s*You received (<img[^>]+>) ([\d,]+)\.\s*You received (<img[^>]+>) ([\d,]+)\.$/is, (_, s, i1, n1, i2, n2) => `成功通过对战开拓区第 ${s} 层！获得 ${i1} ${n1} 与 ${i2} ${n2}。`],
        [/^You managed to beat stage ([\d,]+)\.\s*You received ([\d,]+) Battle Points?\.\s*You received ([\d,]+) Pok[eé]dollars\.$/is, (_, s, n1, n2) => `成功通过对战开拓区第 ${s} 层！获得 ${n1} 对战点数与 ${n2} 宝可币。`],
        [/^Checkpoint set for stage ([\d,]+)\.$/is, '已将检查点设为第 $1 层。'],

        // === 任务 / 捕虫大会 / 彩粉蝶 / 宝藏 ===
        [/^You have completed your quest!\s*You claimed\s*(<img[^>]+>)\s*([\d,]+)!$/is, (_, img, n) => `任务已完成！你领取了 ${img} ${n}！`],
        [/^You have completed your quest!\s*You claimed\s*([\d,]+)!$/is, '任务已完成！你领取了 $1 任务点数！'],
        [/^You have completed your quest and claimed ([\d,]+) Quest Points!$/is, '任务已完成，领取了 $1 任务点数！'],
        [/^You can complete your quest for\s*(<img[^>]+>)\s*([\d,]+)!$/is, (_, img, n) => `任务可提交！可领取 ${img} ${n}！`],
        [/^You can complete your quest for ([\d,]+) Quest Points!$/is, '任务可提交！可领取 $1 任务点数！'],
        [/^All quests completed\. Your quest list has been refreshed and you gained an extra\s*(<img[^>]+>)\s*([\d,]+)\.?$/is, (_, img, n) => `全部任务已完成！任务列表已自动刷新，额外获得 ${img} ${n}。`],
        [/^Your quest level has increased to (\d+)! <i>You have a free quest refresh\.<\/i>$/is, '你的任务等级已提升至 $1 级！<i>你获得了一次免费刷新任务的机会。</i>'],
        [/^(.+?) <i>"([^"]+)" added to the Quest List!<\/i>$/is, (_, desc, name) => {
            const api = getAPI();
            const dZh = api.QuestLineDescription?.(name, desc, null) ?? trEntity(desc);
            return `${dZh} <i>「${trEntity(name)}」已加入任务列表！</i>`;
        }],
        [/^You found the pirate treasure containing ([\d,]+) Pirate Coins!$/is, '你找到了海盗宝藏，内含 $1 枚海盗代币！'],
        [/^(<img[^>]+>)\s*You earned ([\d,]+) Contest Tokens!$/is, '$1 你获得了 $2 华丽大赛代币！'],
        [/^A Vivillon is hiding somewhere\.\s*(.+)$/is, (_, hint) => `有一只彩粉蝶藏在某处。${hint}`],
        [/^You caught the rare (.+?)!$/is, (_, p) => `你捕捉到了稀有的${trEntity(p)}！`],
        [/^(.+?) was defeated!\s*(.+?) got (<img[^>]+>) ([\d,]+) for winning!$/is, (_, foe, player, img, n) => `${trEntity(foe)} 被击败了！${player} 赢得了 ${img} ${n}！`],

        // === 助手 ===
        [/^You don't have enough (.+?) to hire me\.\.\. Cost:\s*(<img[^>]+>)\s*([\d,]+)$/is, (_, cur, img, n) => `你的${trCurrency(cur)}不足，无法雇用我……费用：${img} ${n}`],
        [/^It looks like you are a little short on (.+?) right now\.\.\. Let me know when you're hiring again! Cost:\s*(<img[^>]+>)\s*([\d,]+)$/is, (_, cur, img, n) => `你当前的${trCurrency(cur)}不太够了……下次招人时记得告诉我！费用：${img} ${n}`],
        [/^Here's your bill for the hour! Cost:\s*(<img[^>]+>)\s*([\d,]+)$/is, (_, img, n) => `这是本小时的薪资账单！费用：${img} ${n}`],

        // === 地下矿场 ===
        [/^Your Underground level has increased to (\d+)!$/is, '你的地下矿场等级已提升至 $1 级！'],
        [/^Your Cell Battery has discharged with the move '([^']+)'$/is, '你的充电电池已使用「$1」放电！'],
        [/^(.+?) dug deeper\.\.\.$/is, (_, who) => `${who === 'You' ? '你' : who}向更深处挖掘了……`],
        [/^(<img[^>]+>)\s*(.+?) found an? (.+?), but the item was destroyed in the process\.$/is, (_, img, who, item) => `${img} ${who === 'You' ? '你' : who}发现了${trEntity(item)}，但它不幸在挖掘中损毁了。`],
        [/^(<img[^>]+>)\s*(.+?) found an? (.+?)\.$/is, (_, img, who, item) => `${img} ${who === 'You' ? '你' : who}发现了${trEntity(item)}。`],
        [/^<b>(<img[^>]+>)\s*→\s*(<img[^>]+>)\s*Trade confirmed!<\/b><br\/>([\d,]+)×\s*(.+?)\s*→\s*([\d,]+)×\s*(.+?)\.$/is, (_, i1, i2, n1, a, n2, b) => `<b>${i1} → ${i2} 交换成功！</b><br/>${n1}× ${trEntity(a)} → ${n2}× ${trEntity(b)}。`],
        [/^<b>(<img[^>]+>)\s*Sale Confirmed!<\/b><br\/>([\d,]+)×\s*(.+?)\s*has been boxed up for sale\. Good choice, Trainer!$/is, (_, img, n, item) => `<b>${img} 出售成功！</b><br/>${n}× ${trEntity(item)} 已打包出售，明智的选择，训练家！`],
        [/^(.+?) reached 100% durability!$/is, (_, tool) => `${trEntity(tool)} 耐久度已恢复至 100%！`],

        // === 锁定 / 兑换码 ===
        [/^You need the (.+?) to access this location\.\s*<i>([\s\S]+)<\/i>$/is, (_, item, req) => `你需要${trEntity(item)}才能进入这里。<i>${trRequirementHints(req)}</i>`],
        [/^You don't have access to this dungeon yet\.[\s\n]*<i>([\s\S]+)<\/i>$/is, (_, req) => `你暂时还无法进入该地牢。<i>${trRequirementHints(req)}</i>`],
        [/^You don't have access to that location yet\.\s*<i>([\s\S]+)<\/i>$/is, (_, req) => `你暂时还无法前往该地点。<i>${trRequirementHints(req)}</i>`],
        [/^You don't have access to that route yet\.\s*<i>([\s\S]+)<\/i>$/is, (_, req) => `你暂时还无法前往该道路。<i>${trRequirementHints(req)}</i>`],
        [/^You don't have access yet\.\s*<i>([\s\S]+)<\/i>$/is, (_, req) => `你暂时还没有访问权限。<i>${trRequirementHints(req)}</i>`],
        [/^(.+?) does not exist in the (.+?) region\.$/is, (_, r, reg) => `${trEntity(r)} 并不存在于${trEntity(reg)}地区。`],
        [/^Invalid code (.+)$/is, '无效的兑换码：$1'],

        // === 确认框 (Notifier.confirm) ===
        [/^Remove All (.+?)\?$/is, (_, v) => `移除全部${trEntity(v)}？`],
        [/^All (.+?) will be removed from <u>every<\/u> Pok[eé]mon in your party\.$/is, (_, v) => `将会移除同行队伍中<u>每一只</u>宝可梦的全部${trEntity(v)}。`],
        [/^Add the <strong>(.+?)<\/strong> category to ([\d,]+) Pok[eé]mon\?$/is, '要为 $2 只宝可梦添加 <strong>$1</strong> 分类吗？'],
        [/^Remove the <strong>(.+?)<\/strong> category from ([\d,]+) Pok[eé]mon\?$/is, '要从 $2 只宝可梦中移除 <strong>$1</strong> 分类吗？'],
        [/^This category is in use by the (.+?) Pok[eé]ball filters? and cannot be removed\.$/is, '该分类正在被精灵球过滤器「$1」使用，无法删除。'],
        [/^Are you sure you want to delete "([^"]+)"\?$/is, '确定要删除「$1」吗？'],
        [/^Are you sure you want to use ([\d,]+) (.+?) on all plots\?$/is, (_, n, m) => `确定要对全部农田使用 ${n} 份${trEntity(m)}吗？`],
        [/^You have an active Safari in (.+?)\. Do you want to quit that Safari and start a new one\?$/is, (_, reg) => `你在${trEntity(reg)}还有进行中的狩猎地带行程，要放弃并开始新的吗？`],
        [/^<p class="text-center m-2"><b>Warning<\/b>: Disabling "([^"]+)" challenge is <b>permanent<\/b>\.<br\/><br\/>Are you sure you want to continue\?<\/p>$/is, '<p class="text-center m-2"><b>警告</b>：禁用「$1」挑战模式是<b>永久性</b>操作。<br/><br/>确定要继续吗？</p>'],
        [/^<p class='text-center'>This will refund (.+?) for a total of (.+?)\.<\/p>$/is, (_, items, cur) => `<p class='text-center'>将会退还：${items}，共计 ${cur}。</p>`],
    ];

    function translatePopupText(raw) {
        if (typeof raw !== 'string' || !raw) return raw;
        const trimmed = raw.trim();
        if (!/[A-Za-z]/.test(trimmed)) return raw;

        // 归一化内部换行与连续空格，解决 script.min.js 多行提示词无法命中 EXACT_ZH 的根本缺陷
        const normalized = trimmed.replace(/\s+/g, ' ');
        if (Object.prototype.hasOwnProperty.call(BUTTON_ZH, trimmed)) return BUTTON_ZH[trimmed];
        if (Object.prototype.hasOwnProperty.call(EXACT_ZH, trimmed)) return EXACT_ZH[trimmed];
        if (Object.prototype.hasOwnProperty.call(EXACT_ZH, normalized)) return EXACT_ZH[normalized];

        // 先匹配归一化后的 REGEX_RULES，避免 trInlineHtmlButtons 提前改写部分 HTML 导致正则失配
        for (const [re, repl] of REGEX_RULES) {
            if (re.test(trimmed)) {
                return stripZhPlural(trInlineHtmlButtons(trimmed.replace(re, repl)));
            }
            if (normalized !== trimmed && re.test(normalized)) {
                return stripZhPlural(trInlineHtmlButtons(normalized.replace(re, repl)));
            }
        }

        // 仅在未命中整句规则时替换内联按钮/标签
        let work = trInlineHtmlButtons(normalized);
        for (const [re, repl] of REGEX_RULES) {
            if (re.test(work)) {
                return stripZhPlural(work.replace(re, repl));
            }
        }

        // 兜底：匹配事件描述 / 需求提示 / 实词词库
        const ent = trEntity(normalized);
        if (ent !== normalized) return ent;
        const req = trRequirementHints(work);
        if (req !== work) return stripZhPlural(req);
        return stripZhPlural(work);
    }

    function hookNotifier() {
        if (typeof Notifier === 'undefined' || Notifier.__pchPopupHooked) return;
        Notifier.__pchPopupHooked = true;

        if (typeof Notifier.notify === 'function') {
            const MAX_NOTIFY_TIMEOUT = 5000;
            const origNotify = Notifier.notify.bind(Notifier);
            Notifier.notify = function (opts) {
                if (opts && typeof opts === 'object') {
                    const copy = Object.assign({}, opts);
                    if (typeof copy.title === 'string') copy.title = translatePopupText(copy.title);
                    if (typeof copy.message === 'string') copy.message = translatePopupText(copy.message);
                    if (typeof copy.strippedMessage === 'string') copy.strippedMessage = translatePopupText(copy.strippedMessage);
                    copy.time = typeof copy.time === 'string' ? translatePopupText(copy.time) : '刚刚';
                    if (typeof copy.timeout === 'number' && Number.isFinite(copy.timeout) && copy.timeout > 0) {
                        copy.timeout = Math.min(copy.timeout, MAX_NOTIFY_TIMEOUT);
                    } else {
                        copy.timeout = copy.timeout === undefined ? 3000 : MAX_NOTIFY_TIMEOUT;
                    }
                    return origNotify(copy);
                }
                return origNotify(opts);
            };
        }

        if (typeof Notifier.confirm === 'function') {
            const origConfirm = Notifier.confirm.bind(Notifier);
            Notifier.confirm = function (opts) {
                if (opts && typeof opts === 'object') {
                    const copy = Object.assign({}, opts);
                    if (typeof copy.title === 'string') copy.title = translatePopupText(copy.title);
                    if (typeof copy.message === 'string') copy.message = translatePopupText(copy.message);
                    copy.confirm = typeof copy.confirm === 'string' ? translatePopupText(copy.confirm) : '确定';
                    copy.cancel = typeof copy.cancel === 'string' ? translatePopupText(copy.cancel) : '取消';
                    return origConfirm(copy);
                }
                return origConfirm(opts);
            };
        }

        if (typeof Notifier.prompt === 'function') {
            const origPrompt = Notifier.prompt.bind(Notifier);
            Notifier.prompt = function (opts) {
                if (opts && typeof opts === 'object') {
                    const copy = Object.assign({}, opts);
                    if (typeof copy.title === 'string') copy.title = translatePopupText(copy.title);
                    if (typeof copy.message === 'string') copy.message = translatePopupText(copy.message);
                    return origPrompt(copy);
                }
                return origPrompt(opts);
            };
        }
    }

    window.PCH_translatePopupText = translatePopupText;
    window.PCH_hookNotifier = hookNotifier;
    hookNotifier();
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', hookNotifier, { once: true });
    }
})();
