# 宝可梦点击 (PokéClicker) 简体中文离线版

基于 PokéClicker（`v0.10.26`，ISC License）与社区简体中文词库（MIT License）整合优化的 **100% 离线可玩、统一宝可梦官方简体中文术语** 版本（详细协议与版权声明见 [`LICENSE`](LICENSE)）。

## 主要改进

- **版本同步至 v0.10.26**：支持直接导入 `v0.10.24` 存档并自动升级。
- **100% 离线本地化**：
  - 将 `DreamNya/PokeClickerHelper-Translation` 全部 10 份内核汉化词库（`Pokemon`、`Item`、`Regions`、`Route`、`Town`、`NPC`、`Gym`、`TemporaryBattle`、`QuestLine`、`Achievement`）内置至 `translations/json/`，不再依赖外部 CDN，也不占用浏览器 `localStorage` 存档配额。
  - 修复 `scripts/modules.min.js`，默认语言设为 `zh-Hans`，仅从本地 `./locales/` 加载，不再请求 `translations.pokeclicker.com`。
  - 全部 21 套 Bootswatch 4 样式主题已内置至 `libs/themes/`，离线切换主题无延迟。
  - 移除原站点百度统计脚本及外链徽章图片。
- **官方宝可梦简体中文词条统一**：
  - 补全并校对 `Pokemon.json`、`Item.json`、`locales/zh-Hans/settings.json`（补全全部 84 个空词条）、`locales/zh-Hans/logbook.json` 与 `chs.js`。
  - 统一官方译名：如 `关都`（非关东）、`宝可梦`（统一原混用的口袋妖怪/神奇宝贝/宠物小精灵）、`攻击增强剂`/`特攻增强剂`/`速度增强剂`、`力量强化`/`点击强化`、`幸运薰香`、`超级进化`/`超级石`/`超级妙蛙花` 等、`大木博士道具`、`对战开拓区`、`闪光`、`地牢`、`培育屋`、`树果铲`、`糖饰`、`爆炸装置` 等。
  - 新增全部 **70 种树果**官方简体中文译名（核对自 PokeAPI 官方 `zh-Hans` 数据库，含 `洛玫果`、`花啤果`、`比巴果`、`萄葡果`、`亚开果`、`香罗果` 等）、**6 种玻璃哨效果说明**、**36 条树果变异提示**，并接入 `HarvestBerriesQuest`、`FarmController.getHint` 与农场/树果图鉴显示。
- **彻底根治异步竞态掉汉化**：将全部 10 份内核词库合并为同步词库包 `translations/dict-bundle.js`，`pch-translation.js` 在 `ko.applyBindings` 前同步完成全部 Hook 与 `data-bind` 改写并直接切至中文（零 `fetch` 等待与竞态），同时保留异步 `fetch` 重试兜底；`core.js` 新增安全监听动态 `title` / `data-original-title` / `placeholder` 属性。
- **全仓系统级汉化清盘（v0.10.26-zh9）**：
  - 将 `index.html` 67 个弹窗、35 个 Knockout 模板、全部属性提示与 FAQ 帮助文档直译为简体中文（未覆盖文本节点由 1,215 降至 77，属性与模板清零），不再依赖 `chs.js` 事后猜词。
  - 新增 `translations/systems-zh.js` 同步 Hook 全部 16 类 `TownContent`、6 名地牢向导、12 名培育屋助手、12 件大木博士道具、10 项挑战模式、11 种天气、8 种月相、7 种矿脉与工具、以及近版更新日志（`v0.10.24–v0.10.26`）；扩充 `popup-zh.js` 覆盖全部 96 类 `Requirement` 解锁条件提示。
  - 修复 `chs.js` 严重错译（`Cheri Berry` 原误译为 `Rawst 树果`）与 39 处中英混译，补全 `locales/zh-Hans/pokemon.json` 空键，并新增仓库内自动化门禁 `tools/audit-i18n.py` 与打包脚本 `tools/build-dict-bundle.py`。
- **地图配色精简（黑 / 红 / 黄 / 绿）**：仅保留 4 类核心状态（黑 `#000000` 无法前往、红 `#e53935` 未通关、黄 `#ffee00` 有未捕捉的宝可梦（不含漫游）、绿 `#55ff00` 任务），并自动一次性迁移老存档配色。
- **地牢与狩猎地带全自动优化**：
  - 移除地牢向导（全自动探索）必须通关 10 次的限制，任意已解锁地牢可直接点击 `↻` 雇佣向导。
  - 新增狩猎地带全自动探索（`translations/safari-auto.js`）：支持 BFS 自动寻路（优先闪光 → 未捕捉 → 道具 → 草丛/水面巡逻）、3 种捕捉策略（仅抓未捕捉/闪光、抓全部、仅抓闪光，任何模式下都不会对闪光逃跑），可选「自动续票」及默认开启的「跳过改丢石头（刷经验）」（遇重复非闪光时 0 球耗丢石头刷 +10 狩猎经验）。
- **GitHub 私有仓库云存档（`translations/cloud-save.js`）**：
  - 在选档界面、主菜单与「存档 / 兑换码」弹窗内新增「云存档」面板，支持直接读写你自己名下的 GitHub 私有仓库（推荐 Fine-grained PAT，仅授权该仓库 `Contents: Read and write`；Token 仅存本机浏览器 `localStorage`，不写入代码）。
  - 支持多存档槽位（上限 **5 个**，支持在列表直接删除云端槽位及其分片）、浏览器原生 **gzip 压缩 + ≤10 KB 原子分片**（通过 Git Data API 单次提交，单次上传请求体 < 14 KB、下载响应体 ≤ 10 KB，稳过 20 KB 网关上限；兼容读取旧版明文 JSON）、SHA-256 校验、非快进冲突保护（`422`）、拉取前自动备份本地原档（可一键还原），以及可选的定时/手动保存自动同步。
- **图鉴获取来源 & 右侧快捷菜单（`translations/pokedex-locations.js`）**：
  - 图鉴列表保留未见过宝可梦的黑剪影，但支持直接点击任意宝可梦打开详情查看 **24 类获取来源**（道路、漫游、地牢野生/首领/宝箱/暗影、进化链点击跳转、生蛋/幼年期、化石、狩猎地带/道具、商店/交换/NPC 赠送、任务线/道馆/地牢/临时战斗奖励、农场游荡、对战开拓区、梦境宝珠、对战咖啡馆、兑换码），并标注未抵达地区。
  - 内置可拖动且强制展开的「快捷菜单」卡片（仅保留宝可梦图鉴、道具背包、宝石、云存档，采用清晰的 `2×2` 网格并收紧侧栏卡片间距与标题高度，确保宽屏一屏完整显示不滚动）；默认启用五列宽屏布局、`Solar` 主题、动态背景、简写货币、等级/孵化次数排序、自动重开矿脉、隐藏已完成任务线步骤、购买不重置数量、孵化弹窗显示队列等实用设置及五列组件顺序（老存档首次刷新自动一次性同步，后续手动调整不被覆盖）；同步优化 `Solar` 主题卡片透明度与左侧列表文字对比度，避免动态背景月亮遮挡文字；移除外部悬浮脚本、原站与镜像站外链。
- **农场助手平衡优化（锚定 5 分钟 8 格 → 最快树果 30s 的 50%）**：
  - 农场助手按解锁阶段平滑插值：`Alex` **5m / 16 次（8 格）**、`Logan` **4m / 24 次（12 格）**、`Joey` **3m / 32 次（16 格）**、`Charlie` **2m / 40 次（20 格）**、`Bailey` **90s / 50 次（25 格满田）**、`Kerry` **60s / 50 次**、`Riley` **45s / 50 次**、`Jamie` **30s / 50 次**、`Jessie` **15s / 50 次**；并常驻满体力、捕获游荡宝可梦不占收/种次数。
- **地下矿场专家取消战利品截留**：
  - 所有挖矿专家截留率固定为 **0%**（不再拿走你的宝藏），改为每小时扣除 **500 农场点数**（雇佣时先扣首小时费用；农场点数不足时自动离职）。
  - 同时补全矿场帮助页全部 13 个蓄电池图案中文名称与解锁条件，并修正「搜索耗时计算」说明。
- **日常任务去坑优化**：
  - 屏蔽 6 类高随机性/强打断节奏/低性价比的日常任务（`捕捉或孵化闪光宝可梦`、`捕捉暗影宝可梦`、`通关 50～200 层对战开拓区`、`挖空整层矿脉 1～3 次`、`使用指定精灵球`、`使用大木博士道具`），保留类定义兼容老存档。
  - 地下矿场宝藏页新增「一键售卖钻石与石板」按钮（弹出确认框预览获得钻石与宝石数，自动跳过手动锁定物品，默认保留不变之石、星星碎片×1、炽热岩石×3）。
- **性能优化与防冲突**：
  - 重写 `core.js`，跳过不包含英文字母的文本节点（不再重复扫描或覆盖内核汉化输出的中文）及 `<input>`/`<code>`/`<pre>` 等节点，并移除原生词表每帧排序瓶颈。

## 本地游玩

由于浏览器安全策略限制，直接双击 `index.html` 无法通过 `fetch()` 加载本地 JSON 词库。请使用以下方式之一启动：

- **Windows 一键启动**：双击根目录下的 [`启动游戏.bat`](启动游戏.bat)，会自动启动本地服务并打开 `http://localhost:8080/`。
- **命令行启动**：
  ```bash
  python -m http.server 8080 --bind 127.0.0.1
  ```
  然后访问 `http://localhost:8080/`。

## 在线游玩与存档迁移

- 部署到 GitHub Pages 后可直接在浏览器游玩，所有相对路径（`./locales/`、`./translations/`、`./libs/themes/`）均兼容子路径部署。
- 如需迁移旧版（`v0.10.24`）存档：
  1. 在旧页面打开菜单 → `存档` → `导出存档`（下载 `.txt` 文件）。
  2. 在本版首页点击 `导入存档` 并选择该文件，游戏会自动完成版本升级。
- 在浏览器控制台调用 `window.PCH_toggleRaw()` 可临时切换内核汉化中/英文原文。

## 协议与声明

完整开源许可协议原文与版权声明见 [`LICENSE`](LICENSE)：

- 游戏本体代码：`pokeclicker/pokeclicker`（ISC License，Copyright RedSparr0w and PokéClicker contributors）
- 官方多语言词库：`pokeclicker/pokeclicker-translations`（MIT License，Copyright 2022 PokeClicker）
- 内核汉化脚本与词库：`DreamNya/PokeClickerHelper-Translation`（MIT License，Copyright 2024 DreamNya；贡献者：DreamNya, ICEYe, iktsuarpok, 我是谁？, 顶不住了, 银☆星, TerVoid）
- UI 词表基础贡献者：麦子、JAR、小蓝、好阳光的小锅巴、God_Dragon

上述开源协议仅适用于代码与翻译文件。宝可梦相关名称、立绘、徽章等版权归 Nintendo / Creatures Inc. / GAME FREAK inc. / The Pokémon Company 所有，本项目仅供非盈利学习交流。
