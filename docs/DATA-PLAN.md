# Data Plan

No external data sources: the artifact is populated by user input and its own actions.

## Generated art assets (build-time, owned bytes in client/src/assets/)

- `spirits-starters.webp` — AI-generated 3x3 illustration sheet: the three starter chains, one row per chain, columns are evolution stages.
- `spirits-stars-light.webp` / `spirits-stars-dark.webp` — AI-generated 5x3 illustration sheets covering the 30 star chains' super forms.
- `spirits-ordinary.webp` — AI-generated 5x5 illustration sheet covering the 21 ordinary chains plus 4 super-form variants.
- `continent.webp`, `arena.webp`, `starposter.webp` — AI-generated scene/poster backgrounds from the previous visual pass.

All spirit portraits in the UI are cropped from these owned sheets in `client/src/game/SpiritArt.tsx`; no remote image URLs are rendered.
- `evo-a.webp` / `evo-b.webp` / `evo-c.webp` (5×5) + `evo-d.webp` (5×6) — AI-generated evolution sheets: juvenile (stage 0) and adult (stage 1) forms for all 30 star chains and 21 ordinary chains, plus dedicated super-form cells for 吞天鲸皇 / 不周山龟 / 世界树菇皇 in evo-d's last row. With the starter 3×3 sheet and the super-form sheets, all 162 forms (54 chains × 3 stages) now have independent illustrations; mapping lives in `client/src/game/SpiritArt.tsx`.
- `bg-*.webp`（13 张）— AI-generated battle scene backgrounds cropped from 3 generated 2x2 sheets + 1 light-highland image: forest/volcano/lake/thunder/snow/sky/desert/light/abyss/canyon/colosseum/altar/cavern. Scene mapping in `sceneForStage` (App.tsx).
- `worldmap.webp` — AI-generated illustrated world map (9 biomes + capital + star temple), region nodes overlaid in MapView.
- `spirits-hum-*.webp`（5 张 5x5）+ `spirits-beast-*.webp`（3 张 5x5）— AI-generated full-body sheets for the 306 expansion chains (360 chains / 1080 forms total, 108 humanoid). Coverage: humanoid 108/108 chains, beast 75/198 chains by rarity priority = 183/306 new chains with a dedicated cell (3 stages share cell, zoom/glow differentiated); remaining 123 chains use an element-badge placeholder in SpiritArt, to be filled in later rounds. Expansion design data in `client/src/game/expansion.ts`.
- 18 地区地图（2026-12-31）：原 9 地区扩为 18 地区线性路线（新增迷雾沼泽/精灵王庭/灰烬荒原/珊瑚浅滩/深海遗迹/风暴高原/雪山之巅/绿洲古城/亡者墓园），330 条非明星进化链按系别亲和贪心均衡分布到每地区 16-20 链（`REGION_AFFINITY` + 再平衡，`client/src/game/data.ts`），地区 Boss 为本地区池内最高稀有度链。战斗背景复用已有 `bg-*.webp` 并以不同粒子/地名区分新地区。参考奥奇传说挑战地图的线性推进/节点解锁/主城分区结构（公开攻略检索，2026-12-31），命名与美术均为原创。
- 家园仓库/背包：存档新增 `backpack/backpackCap/locked/presets`，旧存档迁移时阵容自动入背包、其余进仓库；新抓/明星精灵自动进仓库。
- 传奇收紧+四家借鉴（2026-12-31）：传说（36非明星链）移出野外/副本池，Boss改史诗；传说试炼（12碎片召唤）+连锁≥15时0.5%偶遇+捕捉基础6%/传说球+35%/失败50%逃跑留线索；道馆徽章墙、图鉴里程碑、异色1%~8%、性格/个体值、20链分支进化、10组融合、培育孵蛋。机制借鉴宝可梦/奥奇/奥拉星/赛尔号公开玩法感觉，世界/名字/素材全原创。
- 中英双语（2026-12-31）：`client/src/game/i18n.ts`（语言状态/翻译引擎/DOM 实时翻译层）+ `i18n-dict.ts`（UI/羁绊/CP/职业/机制/地区描述/特征池词典）+ `i18n-names.ts`（1080 形态英文名：原 54 链手写、扩充 306 链词根+称号组合；技能/超杀/地区/明星称号英文名）+ `i18n-stories.ts`（明星 30 链+初始 3 链完整英文故事，其余 327 链模板化英文梗概）。语言存 localStorage + 存档 `lang` 字段，首次按浏览器语言；切换只改显示层。离线覆盖测试 9118 项（全部文案碎片+1080 名/技能/描述/故事/英雄技/羁绊/CP）零中文残留。
- 四家深化+专业化（2026-12-31）：星球秘境 3 颗（熔核/潮汐/虚空，徽章 6/12/18 解锁，异星池+守卫Boss）、战斗合体技（融合组合双气势≥80）、系别专用球 9 系（商店 250 金币，捕捉+30%）、四天王+冠军（18 徽章）、精灵交换站 6 条 NPC、垂钓/摇树场景互动、王者之路奖励梯度（每5层进化石/每10层传说球）、破阵条件扩至 5 条、系别之王 9 系、特性明示（MECHANIC_INFO 被动）、稀有任务链 6 条、VIP 1-10（游玩点数、无支付、特权真实生效）、道具图鉴 22 种（items.webp 5×5 图标图集 AI 生成）、新手引导、设置倍速/减少动画。
- 明星收紧（2026-12-31 更正口径）：当代明星（星穹五曜×渊月五极）入门挑战 Lv.14-22 单场赢得但难养（经验×2、升星/灵纹×2、进化需好感40/70+专属试炼）；上古传说 Lv.34-42 多阶段（3 信物→试炼→本体战 CP 助阵，失败+1 碎片、5 碎片召唤幼年）；至高神话 Lv.46-50 需 18 徽章+冠军+5 信物+试炼+本体战。初始三精灵正常成长（用户更正，难养指令作废）。
- 美术补图（2026-12-31）：spirits-beast-d/e/f.webp 三张 5×5 AI 图集补兽形 75 链，扩充链立绘覆盖 183→258/306，占位 123→48 链；items.webp 道具图标图集 25 格。
- 明星团整队战（2026-12-31）：六团各加整队战（整团5名超级进化+团羁绊/英雄技全激活+职业站位+AI集火残血/治疗/控制盯关键位+气势管理留超杀+团长半血狂怒召CP援军合击+成员倒下团怒+限时破阵18/16/15回合）。三档当代Lv.22×0.85/上古Lv.40×1.04/至高Lv.50×1.22（至高需18徽章+冠军），推荐战力=整团战力×倍率×1.9，战前侦查敌阵系别/职业/英雄技，首通称号+钻石+材料（上古/至高全团信物各2、至高传说球），重复给养成材料，失败针对性建议。单体挑战同步收紧：当代Lv.16-24四人敌阵、上古Lv.36-44试炼Lv-4。离线模拟（真实公式，200场/组）：当代vsLv28克制队胜率36%/无克制0%，上古vsLv42克制+英雄技100%/无英雄技0%，至高vs满配克制+英雄技100%/无脑队0%。
- 美术补齐（2026-12-31）：spirits-beast-g/h.webp 两张5×5 AI图集补最后48兽形链，扩充链立绘306/306全覆盖无占位；starposter.webp 重绘为五曜×五极完整全身站姿海报、沧海鲸皇巨鲸完整横贯夜空，封面去除椭圆裁切小图改为海报全幅展示，SpiritArt全身羽化蒙版放宽不再切头脚。
- 英文故事（2026-12-31）：史诗/传说132链英文完整故事全覆盖（手写33链含明星30+初始3，其余102链三阶段完整英文叙事，链专属特征/栖息地/大招入文），1080形态英文故事零中文残留复测通过。
- 名图对应审计（2026-12-31）：逐张目检全部 22 张精灵图集，扩充 306 链按物种/系别/职业/性别/特征与格位重配（`client/src/game/artmap.ts`）；兽形 168 链物种+系别精确对应，30 链改名贴图，23 链物种对应系别随图校正，类人形 25 链改名贴图；藤花蝶后配紫花蝶后图（beast-h 格21，系别校正为暗）。原 54 链（初始/明星/普通/进化图集）目检对应良好。
- 精灵大扩充 v1.0.0（2026-12-31）：新增 840 链（`client/src/game/expansion2.ts`），总计 1200 链/3600 形态，9 系均衡、类人形 388 链、传说 66 链与明星 30 链不变；新图集 `spirits-new-a..d.webp`（AI 生成 5×5×4，逐格指定物种/身份并目检）覆盖新增史诗+类人形优先 100 链（`artmap2.ts`），其余 740 链图鉴明示「立绘待补」占位，后续轮次补齐。游戏正式名《星穹灵界》Starbound Spirit Realm，版本 v1.0.0。
- 明星名图修复 v1.0.1（2026-12-31）：明星30链90形态逐只目检，发现七彩神麒麟三阶段为独角兽/小鸡/凤凰（与太阳神鸟格位互换）、极光雏凰为独角小马、裂天魔熊成年为石头人、永夜猫神为猫耳少女、枯荣魔君为藤蔓少女、天火神凰为凤凰女神、圣光天帝为独角天马、暗影幽魂性别与鬼王不一致，及圣光神鹿/山岳岩龙超级格物种系别错位。新增 AI 生成修复图集 `spirits-stars-fix.webp`（4×3，12格）覆盖上述形态，太阳神鸟改回 evo-a 本格，圣光神鹿/山岳岩龙改回普通图集本格；`starposter.webp` 重绘为五曜（真麒麟/火凤/雷鹰/天马/冰龙）×五极完整十只。映射见 `SpiritArt.tsx` 的 `STAR_FIX`。
- 740链立绘补齐 v1.0.1（2026-12-31）：新增 AI 生成图集 `spirits-fill-00..29.webp`（30 张 5×5，逐格按名字物种/身份/系别指定生成、逐批目检，1280px/q72 压缩共约 8.7MB），映射 `client/src/game/artmap3.ts`；全图鉴 1200/1200 链、3600/3600 形态有立绘，零「立绘待补」占位（同链三阶段共用一格，缩放/光效区分，与既有扩充链一致）。
- 进化阶段重构 v1.1.0（2026-12-31）：进化链改为 2–5 阶段（2阶段50链/3阶段1081链/4阶段39链/5阶段30链明星），总形态 3649。新增 AI 生成图集 `spirits-stage-00..12.webp`（13 张 5×5，321 格分阶段立绘，逐张目检，映射 `artmap4.ts`）：明星30链5阶段、传奇36链4阶段、初始3链4阶段每阶段独立图全齐，另史诗50链补幼年/成年、普通50链改2阶段补幼年；190/1200 链每阶段独立立绘，1010 链仍共用一图待后续批次（图鉴明示）。旧存档 ID 映射迁移不丢等级。
- 合体技系统 v1.2.0（2026-12-31）：`client/src/game/combos.ts` 双人105组/三人47组/五人6组（CP15+羁绊+同系同职业+克制环+明星三人每组3组+御三家+系别三角+职业铁三角+规则组合7种），共同上阵存活+气势满足自动释放（双人各60/三人各70/五人各80）、冷却3回合、布阵凑齐/差一只提示、图鉴详情搭档、羁绊页合体技图鉴、敌方明星队三人/五人合体。
- 合体精灵 v1.2.0（2026-12-31）：双精灵合体66组+三精灵合体24组=90只合体精灵（`FUSION_RECIPES` in data.ts），独立名字/技能/超杀/故事，图鉴单独分类，总形态3739。新增 AI 生成图集 `spirits-fusion-0..3.webp`（4 张 5×5，90 格逐格按双亲/三亲物种特征融合生成并目检）。材料终局形态+等级（双Lv.30/三Lv.40）+进化石（×2/×3），消耗材料二次确认，合体演出光柱汇聚。
- 左右对战 v1.2.1（2027-01-01）：战斗与布阵由上下改为左右——我方左、敌方右，九宫纵深映射横向（前排靠中线、后排靠边，slot%3 为上中下三路），敌方立绘镜像朝左；前冲/弹道/击退/超杀合体技特写/技能横幅横向适配；竖屏 6 列紧凑格（流体立绘+紧凑名牌），横屏以 dvh 限高。布阵页左阵可编辑 + 右阵敌方预览。站位数值规则不变。
- 战场舞台 v1.3.0（2027-01-01）：战斗与布阵去卡牌格子——立绘四边羽化直接站在场景地面光圈上，前排大后排小错落透视站位，悬浮半透明名牌（血条/气势细条），行动者光柱光晕+地面环、目标锁定菱形，布阵保留拖拽换位、养成/下阵移至选中站位操作栏。无新增外部数据源。
- Bug修复+性能+战斗清晰化 v1.4.0（2027-01-01）：头像安全裁切（裁切窗口内缩格内，修邻格漏图）、技能横幅带头像/超杀合体特写改卡面立绘（修特写头像不显示，单层径向蒙版替代 mask-composite）、伤害大字描边+群攻汇总+顶部局势条、字体栈升级（离线系统字体）、流畅模式（auto 低端判定/smooth/quality + 战斗帧率自适应降粒子）、数据索引 Map 缓存、图鉴/仓库/地图列表分批渲染、存档 1.2s 防抖串行+切后台落盘、英文翻译层去 600ms 全页扫描改微任务批处理。无新增外部数据源。
- 明星专属背景 v1.5.2（2027-01-01）：`starbg-*.webp` 30 张 AI 生成独立场景图（3 张图集裁切，逐张目检无文字），30 只明星每只一张、哈希互不相同，按称号/属性/职业设计（星穹帝座虹桥云宫、涅槃梧桐焰花海、雷霆天坛、广寒冰宫、噬月荒原血月、紫电夜市、沧海鲸湾、天河星海、世界树冠、熔心地宫、枯荣双生林、太阳神殿、极光冰原、光暗双生界、永夜猫巷、冥月凰台等），映射 `client/src/game/starbg.ts`（STAR_BG），首页跟随与图鉴详情共用。无外部数据源。

- 主城减负 v1.5.3（2027-01-01）：新增 4 张 AI 生成专属图标图集（各 5×5，1280px/q82）：`items-treasure.webp`（珍宝道具 9+家具 10+精灵蛋/通圣石/复活羽/VIP）、`outfit-sheet.webp`（装扮 16+训练师全身 4+饰品 5）、`npc-prof-sheet.webp`（NPC 肖像 10+职业徽章 10+状态 5）、`element-status-sheet.webp`（元素徽章 9+圣阶+状态/羁绊/CP/合体等 15），逐格目检对齐无文字；全游戏 emoji 图标清零，道具/按钮/状态/职业/元素改专属图。主城一屏广场+建筑单独窗口，主页/地图/布阵/仓库/明星殿堂分页签一窗口一功能。无外部数据源。
- v1.5.4 真穿戴服装 + 竞技场段位赛：AI 生成绿幕图集 4 张（训练师素体 2x2、服装 4x4×3 共48件、段位徽章 4x2），构建时色键抠图切片为透明图层 `trainer-base-*.webp` / `wear-*.webp`（48件）/ `arena-badge-0..7.webp`，owned bytes 在 client/src/assets/，图层规格 WEAR_SPEC 在 App.tsx。竞技场/赛季数据为游戏内规则生成，无外部数据源。
- v1.5.5 形象与服装贴合（2027-01-02）：AI 生成绿幕图集 5 张（训练师素体 2x2：亚洲/欧洲×少年/少女；服装正面穿戴模板 4 张：头饰12/上装12/下装鞋眼镜18/坐骑背饰8），色键抠图+连通域切片为 `trainer-{asia,euro}-{boy,girl}[-fair|-wheat|-deep].webp`（四素体×四肤色，肤色为皮肤像素重着色）与 `wear-*.webp`（48件全替换），WEAR_SPEC 逐件按眼线/颈口/腰线/脚底锚点校准并四素体合成目检。无外部数据源。v1.5.4 三件套已传新游戏网盘（cloud-drive-000.ibia.workers.dev 分享盘）并对账+分段下载实测通过。
