/* v1.5.2 明星专属背景：30 只明星每只一张独立场景图，按各自称号/属性/职业设计，
 * 不共用模板、不换色。首页跟随精灵与图鉴详情共用同一张专属背景。 */
import bg25 from "../assets/starbg-25.webp";
import bg3 from "../assets/starbg-3.webp";
import bg13 from "../assets/starbg-13.webp";
import bg21 from "../assets/starbg-21.webp";
import bg17 from "../assets/starbg-17.webp";
import bg31 from "../assets/starbg-31.webp";
import bg2 from "../assets/starbg-2.webp";
import bg30 from "../assets/starbg-30.webp";
import bg14 from "../assets/starbg-14.webp";
import bg6 from "../assets/starbg-6.webp";
import bg36 from "../assets/starbg-36.webp";
import bg38 from "../assets/starbg-38.webp";
import bg40 from "../assets/starbg-40.webp";
import bg42 from "../assets/starbg-42.webp";
import bg48 from "../assets/starbg-48.webp";
import bg37 from "../assets/starbg-37.webp";
import bg39 from "../assets/starbg-39.webp";
import bg41 from "../assets/starbg-41.webp";
import bg43 from "../assets/starbg-43.webp";
import bg49 from "../assets/starbg-49.webp";
import bg24 from "../assets/starbg-24.webp";
import bg44 from "../assets/starbg-44.webp";
import bg46 from "../assets/starbg-46.webp";
import bg52 from "../assets/starbg-52.webp";
import bg51 from "../assets/starbg-51.webp";
import bg28 from "../assets/starbg-28.webp";
import bg45 from "../assets/starbg-45.webp";
import bg47 from "../assets/starbg-47.webp";
import bg53 from "../assets/starbg-53.webp";
import bg50 from "../assets/starbg-50.webp";

/** chainId -> 专属背景图 + 专属场景名（30 只明星各不相同） */
export const STAR_BG: Record<number, { img: string; place: string }> = {
  // 星穹五曜
  25: { img: bg25, place: "星穹帝座 · 虹桥云宫" }, // 七彩神麒麟 / 星穹帝君 / 光·通灵师
  3: { img: bg3, place: "涅槃梧桐 · 焰花海" }, // 不死火凤 / 涅槃凰后 / 火·治疗
  13: { img: bg13, place: "雷霆天坛 · 浮空石阵" }, // 雷神之鹰 / 雷霆天师 / 电·射手
  21: { img: bg21, place: "疾风草原 · 风车峡谷" }, // 御风神驹 / 疾风战神 / 风·强攻
  17: { img: bg17, place: "广寒冰宫 · 月下冰河" }, // 冰河龙皇 / 广寒冰帝 / 冰·法术
  // 渊月五极
  31: { img: bg31, place: "噬月荒原 · 血月枯原" }, // 噬月天狼 / 渊月魔君 / 暗·强攻
  2: { img: bg2, place: "焚天火山 · 熔岩龙巢" }, // 炎帝古龙 / 焚天龙帝 / 火·法术
  30: { img: bg30, place: "冥界鬼门 · 彼岸冥河" }, // 冥界鬼王 / 冥界鬼帝 / 暗·通灵师
  14: { img: bg14, place: "紫电夜市 · 霓虹雨巷" }, // 紫电猫神 / 紫电天后 / 电·突袭
  6: { img: bg6, place: "沧海鲸湾 · 珊瑚海宫" }, // 吞天鲸皇 / 沧海鲸皇 / 水·守护
  // 天命五圣
  36: { img: bg36, place: "天火圣坛 · 焰莲云阶" }, // 天火神凰 / 天火圣凰 / 火·治疗
  38: { img: bg38, place: "天河星海 · 星瀑浮岛" }, // 天河神鲸 / 天河圣鲸 / 水·守护
  40: { img: bg40, place: "世界树冠 · 萤火树村" }, // 世界树神 / 世界树圣灵 / 草·召唤师
  42: { img: bg42, place: "九霄雷宫 · 云塔天雷" }, // 九霄雷帝 / 九霄雷圣 / 电·射手
  48: { img: bg48, place: "圣光天门 · 云梯圣光" }, // 圣光天帝 / 圣光天圣 / 光·辅助
  // 逆命五魔
  37: { img: bg37, place: "熔心地宫 · 熔岩之心" }, // 熔心魔帝 / 火·强攻
  39: { img: bg39, place: "渊海魔渊 · 沉船漩涡" }, // 渊海魔君 / 水·控制
  41: { img: bg41, place: "枯荣双生林 · 半枯半荣" }, // 枯荣魔君 / 草·控制
  43: { img: bg43, place: "暗雷蝠窟 · 紫晶雷洞" }, // 暗雷魔君 / 电·突袭
  49: { img: bg49, place: "堕光蝶园 · 破碎圣园" }, // 堕光魔君 / 光·召唤师
  // 苍穹五帝
  24: { img: bg24, place: "太阳神殿 · 绿洲日轮" }, // 太阳神鸟 / 太阳神帝 / 光·法术
  44: { img: bg44, place: "极光冰原 · 冰晶湖" }, // 极光冰帝 / 冰·法术
  46: { img: bg46, place: "苍穹龙巢 · 浮空瀑岛" }, // 苍穹龙帝 / 风·法术
  52: { img: bg52, place: "天柱神山 · 云海龟台" }, // 天柱神帝 / 岩·守护
  51: { img: bg51, place: "光暗双生界 · 双塔桥" }, // 光暗双生帝 / 暗·通灵师
  // 幽冥五君
  28: { img: bg28, place: "永夜猫巷 · 月夜屋顶" }, // 永夜猫神 / 永夜猫帝 / 暗·突袭
  45: { img: bg45, place: "永夜冰窟 · 黑冰峡谷" }, // 永夜冰魔君 / 冰·突袭
  47: { img: bg47, place: "裂空鹰崖 · 风暴裂隙" }, // 裂空魔君 / 风·射手
  53: { img: bg53, place: "裂天熊岭 · 破碎裂谷" }, // 裂天魔君 / 岩·强攻
  50: { img: bg50, place: "冥月凰台 · 紫月花海" }, // 冥月魔帝 / 暗·法术
};
