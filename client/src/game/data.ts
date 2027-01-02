import { EXPANSION_CHAINS } from "./expansion";
import { EXPANSION2_CHAINS } from "./expansion2";
const EXP_ALL = [...EXPANSION_CHAINS, ...EXPANSION2_CHAINS];
export type ElementId = "fire" | "water" | "grass" | "electric" | "ice" | "wind" | "light" | "dark" | "rock";

export const ELEMENTS: Record<ElementId, { label: string; color: string; soft: string; strong: ElementId[] }> = {
  fire: { label: "火", color: "#ff5a3c", soft: "#ffe3da", strong: ["grass", "ice"] },
  water: { label: "水", color: "#1e9be0", soft: "#d9f1fd", strong: ["fire", "rock"] },
  grass: { label: "草", color: "#3dbb4f", soft: "#dcf6df", strong: ["water", "rock"] },
  electric: { label: "电", color: "#f5b301", soft: "#fff3cf", strong: ["water", "wind"] },
  ice: { label: "冰", color: "#37c8d9", soft: "#d8f7fb", strong: ["grass", "wind"] },
  wind: { label: "风", color: "#2ec4a6", soft: "#d7f5ee", strong: ["grass"] },
  light: { label: "光", color: "#f0a202", soft: "#fff0cf", strong: ["dark"] },
  dark: { label: "暗", color: "#7c4dff", soft: "#e7defe", strong: ["light"] },
  rock: { label: "岩", color: "#a9744f", soft: "#f2e4d5", strong: ["fire", "electric", "wind"] },
};
export const ELEMENT_IDS = Object.keys(ELEMENTS) as ElementId[];

export type Kind = "humanoid" | "fox" | "dolphin" | "deer" | "mouse" | "rabbit" | "bird" | "cat" | "turtle" | "flower" | "horse" | "dog" | "butterfly" | "bat" | "dragon" | "eagle" | "kirin" | "wolf" | "snake" | "bear" | "mushroom" | "ghost" | "insect" | "whale" | "fish" | "golem";
export type Role = "坦克" | "输出" | "辅助" | "控制";

export interface Species {
  id: number; name: string; el: ElementId; rarity: number; kind: Kind; role: Role;
  /** stage = 本链内阶段序号（0 起），链长 stageCount 可为 2/3/4/5。 */
  chainId: number; stage: number; stageCount: number; stageLabel: string; isFinal: boolean;
  habitat: number;
  hp: number; atk: number; def: number; spd: number;
  c1: string; c2: string; desc: string; skills: [string, string, string];
  evolvesTo?: number; evoLevel?: number; evolved?: boolean; superForm?: boolean;
  humanoid?: boolean; story?: [string, string, string];
  /** 旧三阶段故事槽位（0 幼年/1 成年/2 超级）；新增阶段用 storyText 专属故事。 */
  storyStage: 0 | 1 | 2; storyText?: string; isNewForm?: boolean;
}

export const RARITY_LABEL = ["", "普通", "普通", "稀有", "史诗", "传说"];

// [系别, 原型, 稀有度, 定位, 出没区域(0-5), 三阶段名字, 主色, 副色, 特征, 技能词根, 超级大招]
type ChainSpec = [ElementId, Kind, number, Role, number, [string, string, string], string, string, string, string, string];
const CHAINS: ChainSpec[] = [
  // 火系 ×4
  ["fire", "fox", 3, "输出", 3, ["焰尾狐", "赤焰灵狐", "九曜天狐"], "#ff8a3d", "#ffd166", "尾巴尖燃着一簇不灭的小火苗，开心时会摇成爱心形", "焰尾", "九曜焚天"],
  ["fire", "wolf", 3, "输出", 3, ["火鬃狼", "熔火战狼", "焚天魔狼"], "#d84315", "#ffab91", "鬃毛是流动的熔岩，奔跑时在身后留下一串火星", "熔火", "焚天狼啸"],
  ["fire", "dragon", 5, "输出", 3, ["炽鳞幼龙", "烈焰飞龙", "炎帝古龙"], "#e64a19", "#ffcc80", "鳞片下流淌着岩浆，打喷嚏都会喷出小火球", "炽鳞", "炎帝降临"],
  ["fire", "bird", 4, "辅助", 3, ["火羽雀", "烈火灵鸢", "不死火凤"], "#fb8c00", "#ffe082", "羽毛带着暖意，冬天里是小动物们最爱的暖炉", "火羽", "涅槃重生"],
  // 水系 ×4
  ["water", "dolphin", 3, "辅助", 1, ["澜泡豚", "潮汐灵豚", "沧海神豚"], "#29b6f6", "#b3e5fc", "头顶的泡泡里装着一片小小的海，跳跃时洒下彩虹水珠", "澜泡", "沧海无量"],
  ["water", "fish", 2, "辅助", 1, ["泡泡鱼", "碧波锦鲤", "跃龙门金鲤"], "#ff8a65", "#ffe0b2", "吐出的泡泡能困住对手，鳞片在阳光下闪着金光", "碧波", "鲤跃龙门"],
  ["water", "whale", 4, "坦克", 1, ["小蓝鲸", "深海巨鲸", "吞天鲸皇"], "#1565c0", "#90caf9", "歌声能传遍整片海域，背上驮着一座小小的岛", "深海", "吞天巨浪"],
  ["water", "snake", 3, "控制", 1, ["水纹蛇", "碧鳞水蟒", "覆海蛟龙"], "#00897b", "#80cbc4", "身上的水纹会随心情变幻，游动时悄无声息", "水纹", "覆海翻江"],
  // 草系 ×4
  ["grass", "deer", 3, "辅助", 0, ["芽芽鹿", "森语灵鹿", "万木神鹿"], "#66bb6a", "#dcedc8", "鹿角上长着嫩芽，走到哪里，哪里就开出小花", "森语", "万木逢春"],
  ["grass", "flower", 2, "控制", 0, ["风铃花", "铃兰仙子", "花神女王"], "#ec407a", "#f8bbd0", "花瓣被风吹时会发出铃铛声，能让对手昏昏欲睡", "铃音", "花神盛宴"],
  ["grass", "mushroom", 2, "控制", 0, ["孢子菇", "幻彩菌王", "世界树菇皇"], "#ab47bc", "#e1bee7", "伞盖下藏着会发光的孢子，夜里像一盏小灯笼", "孢子", "世界树之怒"],
  ["grass", "bear", 3, "坦克", 0, ["青苔熊", "森野巨熊", "古森熊神"], "#558b2f", "#c5e1a5", "背上长满青苔和小蘑菇，是森林里最可靠的大块头", "森野", "古森咆哮"],
  // 电系 ×4
  ["electric", "mouse", 2, "输出", 2, ["闪电仓鼠", "雷霆战鼠", "天雷神鼠"], "#ffca28", "#fff8e1", "腮帮子里存着电，跑起来像一颗金色的小闪电", "雷霆", "天雷滚滚"],
  ["electric", "eagle", 4, "输出", 2, ["雷云鹰", "霹雳战鹰", "雷神之鹰"], "#3949ab", "#ffca28", "翅膀扇动时会聚起雷云，是高原上最快的猎手", "霹雳", "雷神之怒"],
  ["electric", "cat", 3, "控制", 2, ["电光猫", "雷纹灵猫", "紫电猫神"], "#7e57c2", "#ffe082", "胡须带电，蹭人时会噼里啪啦地冒小火花", "紫电", "万雷天牢"],
  ["electric", "insect", 2, "控制", 2, ["电萤虫", "雷光甲虫", "万雷虫皇"], "#c0ca33", "#f0f4c3", "尾部的小灯能放出电弧，夏夜里整片草原都是它的舞台", "雷光", "虫皇雷狱"],
  // 冰系 ×4
  ["ice", "rabbit", 2, "输出", 4, ["雪团兔", "霜月灵兔", "广寒玉兔"], "#81d4fa", "#ffffff", "浑身像一团刚落的雪，耳朵尖挂着小冰晶，走路没有声音", "霜月", "广寒月华"],
  ["ice", "dragon", 5, "输出", 4, ["冰晶幼龙", "霜翼飞龙", "冰河龙皇"], "#4fc3f7", "#e1f5fe", "呼吸能冻结瀑布，鳞片是万年不化的冰晶", "冰晶", "冰河世纪"],
  ["ice", "bear", 3, "坦克", 4, ["雪原熊", "极地冰熊", "永冻熊王"], "#b0bec5", "#eceff1", "爪子比冰刀还锋利，却最喜欢抱着雪球打滚", "极地", "永冻领域"],
  ["ice", "fish", 3, "控制", 4, ["冰鳞鱼", "极光冰鲤", "玄冰鲸鲨"], "#26c6da", "#b2ebf2", "鳞片映着极光的颜色，在冰层下像一条流动的彩带", "极光", "玄冰绝境"],
  // 风系 ×4
  ["wind", "bird", 2, "输出", 2, ["青羽雀", "疾风灵鸢", "九天风鹏"], "#26a69a", "#b2dfdb", "翅膀扇出的风带着青草香，能一口气飞过三座山", "疾风", "扶摇九天"],
  ["wind", "horse", 3, "输出", 0, ["风鬃马", "踏云天马", "御风神驹"], "#4db6ac", "#e0f2f1", "鬃毛永远被风吹起，蹄下生云，奔跑时不沾尘土", "踏云", "御风而行"],
  ["wind", "butterfly", 2, "辅助", 0, ["风纹蝶", "旋风灵蝶", "天岚蝶后"], "#80cbc4", "#e0f2f1", "翅膀上的纹路是风的形状，飞过时花瓣会跟着起舞", "旋风", "天岚之舞"],
  ["wind", "snake", 4, "控制", 2, ["青岚蛇", "旋风蟒", "风暴蛟龙"], "#00897b", "#a7ffeb", "盘起身体时周围会形成小旋风，落叶绕着它打转", "青岚", "风暴降临"],
  // 光系 ×4
  ["light", "bird", 3, "输出", 5, ["光羽雀", "晨曦凤雀", "太阳神鸟"], "#ffd54f", "#fff8e1", "羽毛会发光，清晨第一声啼叫能唤醒整座小镇", "晨曦", "太阳审判"],
  ["light", "kirin", 5, "辅助", 5, ["幼光麒麟", "彩虹麒麟", "七彩神麒麟"], "#ff8a65", "#81d4fa", "星辉遗迹的守护神兽，见到它的人会得到一整年的好运", "彩虹", "七彩神罚"],
  ["light", "butterfly", 3, "控制", 5, ["星尘蝶", "星辉灵蝶", "银河蝶皇"], "#ba68c8", "#f8bbd0", "翅膀上缀满星尘，飞过夜空时像一条小银河", "星尘", "银河倾泻"],
  ["light", "deer", 4, "辅助", 5, ["晨光鹿", "曦光灵鹿", "圣光神鹿"], "#ffb74d", "#fff3e0", "鹿角间悬着一颗小太阳，走到哪里黑暗就退到哪里", "曦光", "圣光普照"],
  // 暗系 ×4
  ["dark", "cat", 3, "输出", 5, ["影爪猫", "夜幕灵猫", "永夜猫神"], "#5e35b1", "#b39ddb", "能把影子当跳板，在月光下悄无声息地穿梭", "影爪", "永夜吞噬"],
  ["dark", "bat", 2, "控制", 5, ["幽冥蝠", "暗夜血蝠", "幽冥蝠皇"], "#4527a0", "#b39ddb", "住在遗迹深处，超声波能震碎岩石", "幽冥", "蝠皇尖啸"],
  ["dark", "ghost", 3, "控制", 5, ["小幽灵", "暗影幽魂", "冥界鬼王"], "#78909c", "#cfd8dc", "喜欢躲在影子里吓人，其实胆子比谁都小", "暗影", "冥界之门"],
  ["dark", "wolf", 4, "输出", 4, ["影狼", "暗月魔狼", "噬月天狼"], "#37474f", "#90a4ae", "只在月夜出没，嚎叫声能让整片雪原安静下来", "暗月", "噬月天罚"],
  // 岩系 ×4
  ["rock", "turtle", 2, "坦克", 0, ["磐岩龟", "山岳巨龟", "不周山龟"], "#8d6e63", "#d7ccc8", "龟壳上长着小山和青苔，睡一觉就是一个季节", "磐岩", "不周山倾"],
  ["rock", "golem", 3, "坦克", 3, ["小石人", "磐石巨人", "泰坦山神"], "#795548", "#bcaaa4", "身体由会发光的矿石组成，力气大得能搬动山丘", "磐石", "泰坦之怒"],
  ["rock", "snake", 3, "坦克", 3, ["岩纹蛇", "巨岩蟒", "山岳岩龙"], "#6d4c41", "#d7ccc8", "鳞片硬如岩石，盘在山路上时像一段古老的石阶", "巨岩", "山岳崩塌"],
  ["rock", "bear", 4, "坦克", 4, ["岩甲熊", "裂地巨熊", "大地熊神"], "#5d4037", "#bcaaa4", "披着岩石铠甲，一掌能拍裂大地，脾气却意外地温和", "裂地", "大地咆哮"],
  // —— 上古传说 / 至高神话明星链（36-53）——
  ["fire", "bird", 5, "辅助", 3, ["天火雏凰", "天火灵凰", "天火神凰"], "#e64a19", "#ffcc80", "羽毛燃烧着天火，飞过之处冰雪消融、百花盛开", "天火", "天火燎原"],
  ["fire", "dragon", 5, "输出", 3, ["熔心幼龙", "熔心魔龙", "熔心魔帝"], "#b71c1c", "#ff8a65", "心脏是一颗熔岩核心，心跳声如战鼓", "熔心", "熔心灭世"],
  ["water", "whale", 5, "坦克", 1, ["天河幼鲸", "天河灵鲸", "天河神鲸"], "#0277bd", "#b3e5fc", "在天河中遨游，喷出的水柱能化作彩虹桥", "天河", "天河倒灌"],
  ["water", "snake", 5, "控制", 1, ["渊海幼蛇", "渊海魔蛇", "渊海魔君"], "#004d40", "#80cbc4", "潜伏在万丈深渊，眼睛是海底唯一的光", "渊海", "渊海吞天"],
  ["grass", "flower", 5, "辅助", 0, ["世界树芽", "世界树灵", "世界树神"], "#2e7d32", "#c5e1a5", "世界树的一颗种子，根须连着大陆的命脉", "世界树", "万物生发"],
  ["grass", "snake", 5, "控制", 0, ["枯荣藤蛇", "枯荣魔藤", "枯荣魔君"], "#33691e", "#aed581", "一半枯萎一半繁盛，掌管草木的生与死", "枯荣", "枯荣轮回"],
  ["electric", "eagle", 5, "输出", 2, ["九霄雏鹏", "九霄雷鹏", "九霄雷帝"], "#283593", "#ffca28", "翼展遮天，雷电在羽翼间奔流", "九霄", "九霄雷罚"],
  ["electric", "bat", 5, "控制", 2, ["暗雷幼蝠", "暗雷魔蝠", "暗雷魔君"], "#1a237e", "#9575cd", "在雷云中沉睡，醒来时整片天空都在放电", "暗雷", "暗雷天狱"],
  ["ice", "bird", 5, "输出", 4, ["极光雏凰", "极光冰凰", "极光冰帝"], "#4fc3f7", "#e1f5fe", "尾羽是极光织成的，飞过雪原便有极光相随", "极光", "极光绝境"],
  ["ice", "wolf", 5, "输出", 4, ["永夜冰狼崽", "永夜冰狼", "永夜冰魔君"], "#37474f", "#b0bec5", "在永夜中狩猎，爪印结成冰晶之路", "永夜冰", "永夜冰封"],
  ["wind", "dragon", 5, "输出", 2, ["苍穹幼龙", "苍穹风龙", "苍穹龙帝"], "#00897b", "#a7ffeb", "生于九天之上，呼吸即是季风", "苍穹", "苍穹龙吟"],
  ["wind", "eagle", 5, "输出", 2, ["裂空雏鹰", "裂空魔鹰", "裂空魔君"], "#263238", "#80cbc4", "翅膀能撕裂空间，俯冲时留下真空的轨迹", "裂空", "裂空绝杀"],
  ["light", "horse", 5, "辅助", 5, ["圣光幼驹", "圣光天马", "圣光天帝"], "#ffb74d", "#fff8e1", "蹄踏圣光，所过之处伤痛消散", "圣光", "圣光天罚"],
  ["light", "butterfly", 5, "控制", 5, ["堕光幼蝶", "堕光魔蝶", "堕光魔君"], "#6a1b9a", "#f8bbd0", "曾是光明的使者，翅膀一半圣洁一半幽暗", "堕光", "堕光审判"],
  ["dark", "bird", 5, "输出", 5, ["冥月雏凰", "冥月魔凰", "冥月魔帝"], "#311b92", "#b39ddb", "在冥月下重生，羽毛吸收一切光线", "冥月", "冥月吞日"],
  ["dark", "cat", 5, "控制", 5, ["双生幼猫", "光暗双生猫", "光暗双生帝"], "#455a64", "#ffe082", "一半光明一半暗影，两个灵魂共用一个身体", "双生", "光暗同辉"],
  ["rock", "turtle", 5, "坦克", 0, ["天柱幼龟", "天柱神龟", "天柱神帝"], "#6d4c41", "#d7ccc8", "背上驮着天柱的一角，撑起苍穹", "天柱", "天柱倾塌"],
  ["rock", "bear", 5, "坦克", 4, ["裂天幼熊", "裂天魔熊", "裂天魔君"], "#3e2723", "#bcaaa4", "一掌裂天，一吼碎山", "裂天", "裂天一击"],
];

/** 明星团成员链成员链（星穹五曜 / 渊月五极），传说稀有度，只能通过专属挑战获得。 */
export const STAR_CHAINS_A = [25, 3, 13, 21, 17];
export const STAR_CHAINS_B = [31, 2, 30, 14, 6];
/** 天命五圣 × 逆命五魔 */
export const STAR_CHAINS_C = [36, 38, 40, 42, 48];
export const STAR_CHAINS_D = [37, 39, 41, 43, 49];
/** 苍穹五帝 × 幽冥五君 */
export const STAR_CHAINS_E = [24, 44, 46, 52, 51];
export const STAR_CHAINS_F = [28, 45, 47, 53, 50];
export const STAR_CHAINS = [...STAR_CHAINS_A, ...STAR_CHAINS_B, ...STAR_CHAINS_C, ...STAR_CHAINS_D, ...STAR_CHAINS_E, ...STAR_CHAINS_F];

const ROLE_STATS: Record<Role, { hp: number; atk: number; def: number; spd: number }> = {
  "坦克": { hp: 92, atk: 11, def: 17, spd: 7 },
  "输出": { hp: 58, atk: 18, def: 8, spd: 16 },
  "辅助": { hp: 66, atk: 13, def: 11, spd: 13 },
  "控制": { hp: 56, atk: 15, def: 9, spd: 19 },
};
/** 各链长阶段属性倍率：3 阶段与旧版一致，4/5 阶段终局更强，2 阶段一步到位。 */
const STAGE_MULT: Record<number, number[]> = {
  2: [1, 2.0],
  3: [1, 1.55, 2.35],
  4: [1, 1.45, 1.95, 2.6],
  5: [1, 1.35, 1.7, 2.15, 2.75],
};
/** 各链长进化等级（下标 = 当前阶段，值 = 进化到下一阶段所需等级）。 */
const EVO_LEVELS: Record<number, number[]> = {
  2: [24],
  3: [16, 36],
  4: [16, 32, 44],
  5: [12, 24, 36, 46],
};
export const STAGE_LABELS: Record<number, string[]> = {
  2: ["幼年期", "成熟期"],
  3: ["幼年期", "成年期", "超级进化"],
  4: ["幼年期", "成熟期", "超级进化", "究极形态"],
  5: ["幼年期", "成长期", "成熟期", "超级进化", "究极形态"],
};
/** 明星 30 链新增「成长期 / 超级进化」形态名（原三形态变为幼年/成熟/究极）。 */
const STAR_EXTRA_NAMES: Record<number, [string, string]> = {
  25: ["流光麒麟", "彩虹天麒麟"], 3: ["赤羽灵雀", "烈焰火凤"], 13: ["雷云战鹰", "天雷神鹰"],
  21: ["踏风灵驹", "御风天马"], 17: ["冰翼幼龙", "霜翼龙王"], 31: ["暗月影狼", "噬月魔狼"],
  2: ["炽鳞飞龙", "烈焰古龙"], 30: ["影幽灵", "冥界鬼将"], 14: ["紫电灵猫", "雷纹猫王"],
  6: ["深海灵鲸", "吞海鲸王"], 36: ["天火羽凰", "天火圣凰"], 38: ["星河幼鲸", "天河鲸皇"],
  40: ["世界树苗", "世界树圣灵"], 42: ["雷云雏鹏", "九霄雷皇"], 48: ["圣光灵驹", "圣光天君"],
  37: ["熔鳞幼龙", "熔心魔皇"], 39: ["渊鳞魔蛇", "渊海魔皇"], 41: ["枯荣灵藤", "枯荣魔皇"],
  43: ["暗雷灵蝠", "暗雷魔皇"], 49: ["堕光灵蝶", "堕光魔皇"], 24: ["晨光灵雀", "曜阳神雀"],
  44: ["极光灵凰", "极光冰皇"], 46: ["苍鳞幼龙", "苍穹龙皇"], 52: ["天柱灵龟", "天柱龟皇"],
  51: ["双生灵猫", "光暗双生皇"], 28: ["夜影灵猫", "永夜猫皇"], 45: ["永夜冰灵狼", "永夜冰魔皇"],
  47: ["裂空灵鹰", "裂空魔皇"], 53: ["裂天灵熊", "裂天魔皇"], 50: ["冥月灵凰", "冥月魔皇"],
};
/** 初始三链新增「超级进化」形态名（原超级进化升为究极形态）。 */
const STARTER_SUPER_NAMES: Record<number, string> = { 0: "赤焰天狐", 4: "潮汐天豚", 8: "森语天鹿" };
/** 传奇链新增「超级进化」形态名：成年名升格为「尊」级，介于成熟与究极之间。 */
function legendSuperName(adult: string): string {
  if (adult.endsWith("巨人")) return adult.slice(0, -2) + "山尊";
  if (adult.endsWith("祭司")) return adult.slice(0, -2) + "圣尊";
  if (/[士师姬女]$/.test(adult)) return adult.slice(0, -1) + "尊";
  return adult + "尊";
}

const ALL_CHAINS: ChainSpec[] = [
  ...CHAINS,
  ...EXP_ALL.map((c): ChainSpec => [c.el, c.kind, c.rarity, c.role, c.habitat, c.names, c.c1, c.c2, c.trait, c.stem, c.ult]),
];
/** 18 地区系别亲和（下标即地区序号，见 REGIONS）：精灵按系别栖息到亲和地区，贪心均衡到每地区约 18-20 链。 */
export const REGION_AFFINITY: ElementId[][] = [
  ["grass", "wind"], ["grass", "dark"], ["grass", "light"], ["fire"], ["fire", "rock"],
  ["water", "light"], ["water", "grass", "electric"], ["water", "dark"], ["electric"], ["electric", "wind"],
  ["ice"], ["ice", "wind"], ["wind"], ["rock"], ["rock", "water"],
  ["light"], ["dark"], ["dark", "rock"],
];
const HABITAT_OF: Record<number, number> = (() => {
  const counts = new Array(18).fill(0) as number[];
  const map: Record<number, number> = {};
  // 明星链不占野外名额，先按亲和首选地区标注（图鉴显示明星圣殿）
  ALL_CHAINS.forEach((c, chainId) => {
    const candidates = REGION_AFFINITY.map((els, ri) => (els.includes(c[0]) ? ri : -1)).filter((ri) => ri >= 0);
    if (STAR_CHAINS.includes(chainId)) { map[chainId] = candidates[0] ?? 0; return; }
    let best = candidates[0] ?? 0;
    for (const ri of candidates) if ((counts[ri] ?? 0) < (counts[best] ?? 0)) best = ri;
    map[chainId] = best;
    counts[best] = (counts[best] ?? 0) + 1;
  });
  // 再平衡：把过满地区的精灵挪到亲和的过空地区，目标每地区 16-20 链
  for (let iter = 0; iter < 3000; iter++) {
    let moved = false;
    const order = counts.map((n, ri) => [n, ri] as const).sort((a, b) => b[0] - a[0]);
    for (const [maxN, maxRi] of order) {
      if (maxN <= Math.ceil(ALL_CHAINS.length / 18) + 2) break;
      const targets = counts.map((n, ri) => [n, ri] as const).filter(([n]) => n < maxN - 2).sort((a, b) => a[0] - b[0]);
      for (const [, minRi] of targets) {
        const movable = ALL_CHAINS.findIndex((c, chainId) =>
          map[chainId] === maxRi && !STAR_CHAINS.includes(chainId) && REGION_AFFINITY[minRi]!.includes(c[0]));
        if (movable >= 0) {
          map[movable] = minRi;
          counts[maxRi] = (counts[maxRi] ?? 0) - 1;
          counts[minRi] = (counts[minRi] ?? 0) + 1;
          moved = true;
          break;
        }
      }
      if (moved) break;
    }
    if (!moved) break;
  }
  return map;
})();
/**
 * 分阶段立绘分批完善（v1.1.0）：原 54 链本就有三阶段独立图；本轮明星 30 链扩 5 阶段、
 * 传奇 36 链与初始 3 链扩 4 阶段并补齐每阶段独立图，另抽 50 条史诗链补幼年/成年图、
 * 50 条普通链改为 2 阶段并补幼年图。抽选按链号均匀跨系别分布，后续批次沿同一规则推进。
 */
function spreadPick(chainIds: number[], n: number): number[] {
  if (chainIds.length <= n) return [...chainIds];
  return Array.from({ length: n }, (_, i) => chainIds[Math.floor((i * chainIds.length) / n)]!);
}
const expansionChainsByRarity = (rarity: number) =>
  ALL_CHAINS.map((c, chainId) => ({ c, chainId })).filter(({ c, chainId }) => chainId >= 54 && c[2] === rarity).map(({ chainId }) => chainId);
/** 本轮补齐幼年/成年独立立绘的史诗链（3 阶段不变）。 */
export const EPIC_ART_BATCH: number[] = spreadPick(expansionChainsByRarity(4), 50);
/** 本轮改为 2 阶段（幼年→成熟）并补幼年独立立绘的普通链。 */
export const TWO_STAGE_CHAINS: number[] = spreadPick(expansionChainsByRarity(2), 50);
const TWO_STAGE_SET = new Set(TWO_STAGE_CHAINS);
/** 每阶段都有独立立绘的进化链（图鉴明示分批进度，其余链三阶段共用一图待补）。 */
export const STAGE_ART_CHAINS: ReadonlySet<number> = new Set([
  ...Array.from({ length: 54 }, (_, i) => i),
  ...ALL_CHAINS.map((c, chainId) => ({ c, chainId })).filter(({ c, chainId }) => chainId >= 54 && c[2] === 5).map(({ chainId }) => chainId),
  ...EPIC_ART_BATCH,
  ...TWO_STAGE_CHAINS,
]);

interface FormSpec { name: string; oldStage?: 0 | 1 | 2; isNew?: boolean }
/** 一条链的形态序列：旧三形态 ID 不变（存档兼容），新增形态分配新 ID，2 阶段链合并中间形态。 */
function formsFor(chainId: number, names: [string, string, string], rarity: number): FormSpec[] {
  if (STAR_CHAINS.includes(chainId)) {
    const [growth, sup] = STAR_EXTRA_NAMES[chainId]!;
    return [
      { name: names[0], oldStage: 0 }, { name: growth, isNew: true }, { name: names[1], oldStage: 1 },
      { name: sup, isNew: true }, { name: names[2], oldStage: 2 },
    ];
  }
  if (STARTER_SUPER_NAMES[chainId]) {
    return [
      { name: names[0], oldStage: 0 }, { name: names[1], oldStage: 1 },
      { name: STARTER_SUPER_NAMES[chainId]!, isNew: true }, { name: names[2], oldStage: 2 },
    ];
  }
  if (rarity === 5) {
    return [
      { name: names[0], oldStage: 0 }, { name: names[1], oldStage: 1 },
      { name: legendSuperName(names[1]), isNew: true }, { name: names[2], oldStage: 2 },
    ];
  }
  if (TWO_STAGE_SET.has(chainId)) {
    return [{ name: names[0], oldStage: 0 }, { name: names[2], oldStage: 2 }];
  }
  return [{ name: names[0], oldStage: 0 }, { name: names[1], oldStage: 1 }, { name: names[2], oldStage: 2 }];
}

let nextNewId = 3601;
export const SPECIES: Species[] = ALL_CHAINS.flatMap((c, chainId) => {
  const [el, kind, baseRarity, role, habitat, names, c1, c2, trait, stem, ult] = c;
  const rarity = STAR_CHAINS.includes(chainId) ? 5 : baseRarity;
  const base = ROLE_STATS[role];
  const rarityBoost = 1 + (rarity - 2) * 0.13 + (rarity === 5 ? 0.14 : 0); // 传说强度明显高于史诗，配得上获取难度
  const forms = formsFor(chainId, names, rarity);
  const stageCount = forms.length;
  const ids = forms.map((f) => (f.oldStage !== undefined ? chainId * 3 + f.oldStage + 1 : nextNewId++));
  return forms.map((f, stage) => {
    const m = STAGE_MULT[stageCount]![stage]! * rarityBoost;
    const label = STAGE_LABELS[stageCount]![stage]!;
    const isFinal = stage === stageCount - 1;
    const superForm = stageCount >= 3 && stage >= stageCount - 2;
    const desc = label === "究极形态"
      ? `究极形态降临！${f.name}的大招【${ult}】足以扭转战局，${trait}。`
      : label === "超级进化"
        ? `超级进化完成！${f.name}拥有专属大招【${ult}】，${trait}。`
        : stage === 0
          ? `${trait}。`
          : isFinal
            ? `进化完成！${f.name}是这条进化链的成熟形态，${trait}。`
            : `${label}的${f.name}力量正在觉醒，${trait}。`;
    const storyText = f.isNew
      ? label === "成长期"
        ? `${names[0]}褪去幼年的稚气，成为${f.name}。它开始学着收敛与释放自己的力量，${trait}。训练师们说，成长期最能看出它将来会成为什么样的存在——而${f.name}的眼里，已经有了${names[2]}的影子。`
        : `${f.name}是${names[1]}踏入超级进化后的姿态，神装与光环初成，${trait}。它离究极形态只差最后一步，却已经能与传说中的存在正面交锋。见过它的人都说，那一刻的威压，让整片战场都安静了下来。`
      : undefined;
    return {
      id: ids[stage]!, name: f.name, el, rarity, kind, role, chainId, stage, stageCount, stageLabel: label, isFinal,
      habitat: HABITAT_OF[chainId] ?? habitat,
      humanoid: chainId >= 54 ? EXP_ALL[chainId - 54]?.humanoid : false,
      story: chainId >= 54 ? EXP_ALL[chainId - 54]?.story : undefined,
      storyStage: f.oldStage ?? (label === "成长期" ? 0 : 2),
      storyText, isNewForm: f.isNew,
      hp: Math.round(base.hp * m), atk: Math.round(base.atk * m), def: Math.round(base.def * m),
      spd: Math.round(base.spd * (1 + stage * 0.22)),
      c1, c2, desc,
      skills: [`${stem}冲击`, `${stem}连击`, superForm ? ult : `${stem}爆发`] as [string, string, string],
      evolvesTo: isFinal ? undefined : ids[stage + 1],
      evoLevel: isFinal ? undefined : EVO_LEVELS[stageCount]![stage],
      evolved: stage >= 1, superForm,
    };
  });
});
/* ---------------- 合体精灵（双精灵/三精灵合体得到的新精灵） ----------------
 * 双合体 66 组 + 三合一 24 组 = 90 只合体精灵，独立名字/技能/超杀/立绘，
 * 图鉴单独分类。材料需终局形态+等级+进化石，合体消耗材料（界面二次确认明示）。
 * 强度：双合体介于史诗超级与传说究极之间，三合一接近传说究极、不碾压明星究极。 */
export interface FusionRecipe { id: number; members: number[]; speciesId: number; size: 2 | 3; levelNeed: number; stoneCost: number; }
const chainFinal = (chainId: number): Species => SPECIES.find((s) => s.chainId === chainId && s.isFinal)!;
const epicChainsOf = (el: ElementId): number[] =>
  SPECIES.filter((s) => s.stage === 0 && s.el === el && s.rarity === 4 && !STAR_CHAINS.includes(s.chainId)).map((s) => s.chainId);
const legendChainsAll: number[] =
  SPECIES.filter((s) => s.stage === 0 && s.rarity === 5 && !STAR_CHAINS.includes(s.chainId)).map((s) => s.chainId);

const fusionMemberSets: number[][] = (() => {
  const sets: number[][] = [];
  const seen = new Set<string>();
  const add = (members: number[]) => {
    const key = [...members].sort((x, y) => x - y).join("-");
    if (members.length >= 2 && new Set(members).size === members.length && !seen.has(key)) { seen.add(key); sets.push(members); }
  };
  /* 双合体：明星 CP 15 对（与 lore.ts CP_PAIRS 一致） */
  for (const [ca, cb] of [[25, 31], [3, 14], [13, 30], [21, 2], [17, 6], [36, 37], [38, 39], [40, 41], [42, 43], [48, 49], [24, 28], [44, 45], [46, 47], [52, 53], [51, 50]] as const) {
    add([ca, cb]);
  }
  /* 双合体：御三家两两 3 组 */
  add([0, 4]); add([4, 8]); add([0, 8]);
  /* 双合体：每系史诗同系配对 4 组 ×9 系 = 36 组 */
  for (const el of ELEMENT_IDS) {
    const cs = epicChainsOf(el);
    for (let i = 0; i < 4 && cs.length >= (i + 1) * 2; i++) add([cs[i * 2]!, cs[i * 2 + 1]!]);
  }
  /* 双合体：传说跨系配对 12 组 */
  for (let i = 0; i < 12 && legendChainsAll.length >= (i + 1) * 2; i++) add([legendChainsAll[i * 2]!, legendChainsAll[i * 2 + 1]!]);
  /* 三合一：明星六团各 1 组（团内前三） */
  for (const g of [STAR_CHAINS_A, STAR_CHAINS_B, STAR_CHAINS_C, STAR_CHAINS_D, STAR_CHAINS_E, STAR_CHAINS_F]) add(g.slice(0, 3));
  /* 三合一：御三家合体 */
  add([0, 4, 8]);
  /* 三合一：系别三角 6 组（史诗代表） */
  const triangles: [ElementId, ElementId, ElementId][] = [
    ["fire", "grass", "water"], ["electric", "wind", "rock"], ["ice", "light", "dark"],
    ["fire", "electric", "light"], ["water", "ice", "wind"], ["grass", "rock", "dark"],
  ];
  triangles.forEach((tri, ti) => add(tri.map((el) => epicChainsOf(el)[ti % 3]!)));
  /* 三合一：同系三合一 9 组（每系一组） */
  for (const el of ELEMENT_IDS) { const cs = epicChainsOf(el); if (cs.length >= 11) add([cs[8]!, cs[9]!, cs[10]!]); }
  /* 三合一：传说三合一 2 组 */
  if (legendChainsAll.length >= 30) { add([legendChainsAll[24]!, legendChainsAll[25]!, legendChainsAll[26]!]); add([legendChainsAll[27]!, legendChainsAll[28]!, legendChainsAll[29]!]); }
  return sets;
})();

const TITLE_SUFFIX = /[皇帝神尊王君后圣]$/;
function fusionName(members: number[], used: Set<string>): string {
  const finals = members.map(chainFinal);
  const strip = (n: string) => n.replace(TITLE_SUFFIX, "");
  const head = strip(finals[0]!.name).slice(0, 2);
  const core = strip(finals[1]!.name).slice(-2);
  const tail = members.length === 3 ? strip(finals[2]!.name).slice(-1) : "";
  const suffixes = members.length === 3 ? ["帝", "神", "尊"] : ["皇", "尊", "王"];
  for (const suf of suffixes) {
    const name = `${head}${core}${tail}${suf}`;
    if (!used.has(name)) { used.add(name); return name; }
  }
  const name = `融·${head}${core}${tail}${suffixes[0]}`;
  used.add(name);
  return name;
}

export const FUSION_RECIPES: FusionRecipe[] = [];
{
  const usedNames = new Set(SPECIES.map((s) => s.name));
  fusionMemberSets.forEach((members, i) => {
    const size = members.length as 2 | 3;
    const finals = members.map(chainFinal);
    const a = finals[0]!;
    const name = fusionName(members, usedNames);
    const memberNames = finals.map((f) => f.name).join("、");
    const elLabels = [...new Set(finals.map((f) => ELEMENTS[f.el].label))].join("");
    const base = ROLE_STATS[a.role];
    const mult = size === 3 ? 3.85 : 3.3;
    const speciesId = 10001 + i;
    SPECIES.push({
      id: speciesId, name, el: a.el, rarity: 5, kind: a.kind, role: a.role,
      chainId: 2000 + i, stage: 0, stageCount: 1, stageLabel: "合体形态", isFinal: true,
      habitat: 99, humanoid: finals.some((f) => f.humanoid), storyStage: 2, superForm: true, evolved: true,
      hp: Math.round(base.hp * mult), atk: Math.round(base.atk * mult), def: Math.round(base.def * mult),
      spd: Math.round(base.spd * (size === 3 ? 1.65 : 1.5)),
      c1: a.c1, c2: finals[1]!.c2,
      desc: `${size === 3 ? "三" : "双"}精灵合体诞生的合体精灵，由${memberNames}融合而成，${elLabels}系力量在体内交融。`,
      storyText: `${name}并非天生，而是${memberNames}在合体祭坛上心意相通、力量交融后诞生的新生命。它同时记得${size === 3 ? "三位" : "两位"}前身的记忆与羁绊，每一次出手，都是${size === 3 ? "三颗" : "两颗"}心一起在战斗。训练师们说，合体精灵最珍贵的不是力量，而是那份愿意为彼此融为一体的信任。`,
      skills: [`${ELEMENTS[a.el].label}系合体冲击`, `${elLabels}连携`, `${name}·${elLabels}${size === 3 ? "三重" : "双生"}合体炮`] as [string, string, string],
    });
    FUSION_RECIPES.push({ id: i, members, speciesId, size, levelNeed: size === 3 ? 40 : 30, stoneCost: size === 3 ? 3 : 2 });
  });
}
export const FUSION_DUO_COUNT = FUSION_RECIPES.filter((r) => r.size === 2).length;
export const FUSION_TRIO_COUNT = FUSION_RECIPES.filter((r) => r.size === 3).length;
export const fusionRecipeOfSpecies = (speciesId: number): FusionRecipe | undefined =>
  FUSION_RECIPES.find((r) => r.speciesId === speciesId);

/** 旧存档形态 ID 映射：2 阶段链被合并的中间形态 → 成熟形态，等级/星级不丢。 */
export const LEGACY_ID_MAP: Record<number, number> = Object.fromEntries(
  TWO_STAGE_CHAINS.map((chainId) => [chainId * 3 + 2, chainId * 3 + 3]),
);
export const TOTAL_CHAINS = ALL_CHAINS.length;

/* 热路径索引：3739 形态下 find/filter 每次渲染被调用成百上千次，全部走 Map 缓存（v1.4.0 性能）。 */
const SPECIES_BY_ID = new Map(SPECIES.map((s) => [s.id, s]));
export const speciesById = (id: number): Species => SPECIES_BY_ID.get(id) ?? SPECIES[0]!;
const CHAIN_CACHE = new Map<number, Species[]>();
for (const s of SPECIES) { const list = CHAIN_CACHE.get(s.chainId); if (list) list.push(s); else CHAIN_CACHE.set(s.chainId, [s]); }
for (const list of CHAIN_CACHE.values()) list.sort((a, b) => a.stage - b.stage);
export const chainOf = (sp: Species): Species[] => CHAIN_CACHE.get(sp.chainId) ?? [sp];
export const chainFinalOf = (chainId: number): Species => { const list = CHAIN_CACHE.get(chainId); return list?.[list.length - 1] ?? SPECIES[0]!; };
export const chainFirstOf = (chainId: number): Species => CHAIN_CACHE.get(chainId)?.[0] ?? SPECIES[0]!;
export const STARTER_IDS = [1, 13, 25]; // 焰尾狐 / 澜泡豚 / 芽芽鹿

export function statsAt(sp: Species, level: number, star = 0, talent: "atk" | "def" | "spd" | null = null, rune = 0) {
  const k = level - 1;
  const starMult = 1 + star * 0.09;
  const runeMult = 1 + rune * 0.04;
  /* v1.5.0 全数值×100：源头放大，血量/攻击/防御/速度/战力/伤害/治疗护盾同比例，
     平衡与旧存档完全不变（存档只存等级星级，属性实时计算）。 */
  return {
    maxHp: Math.round((sp.hp + k * (6 + sp.rarity + sp.stage * 2)) * starMult * runeMult) * 100,
    atk: Math.round((sp.atk + k * (2 + sp.stage * 0.7)) * starMult * runeMult * (talent === "atk" ? 1.12 : 1)) * 100,
    def: Math.round((sp.def + k * 1.6) * starMult * runeMult * (talent === "def" ? 1.14 : 1)) * 100,
    spd: Math.round((sp.spd + k * 0.8) * (talent === "spd" ? 1.15 : 1)) * 100,
  };
}

export function powerOf(sp: Species, level: number, star = 0, talent: "atk" | "def" | "spd" | null = null, rune = 0): number {
  const st = statsAt(sp, level, star, talent, rune);
  return Math.round(st.maxHp * 0.55 + st.atk * 4.2 + st.def * 3.1 + st.spd * 2 + star * 6000);
}

export function elementMult(atkEl: ElementId, defEl: ElementId): number {
  if (ELEMENTS[atkEl].strong.includes(defEl)) return 1.5;
  if (ELEMENTS[defEl].strong.includes(atkEl)) return 0.67;
  return 1;
}

export interface Region {
  id: string; name: string; desc: string; sky: [string, string]; ground: string;
  bossChain: number; baseLevel: number; landmark: string;
}

export const REGIONS: Region[] = [
  { id: "forest", name: "青芽森林", desc: "阳光洒在嫩芽上，芽芽鹿在林间散步，草系精灵的故乡。", sky: ["#7ed6a5", "#e8fbe9"], ground: "#3d9b4f", bossChain: 8, baseLevel: 3, landmark: "" },
  { id: "mist", name: "迷雾沼泽", desc: "雾气终年不散，沼泽深处有幽光闪烁，草与暗交织的湿地。", sky: ["#5f8f7b", "#dcefe2"], ground: "#3f6b52", bossChain: 8, baseLevel: 5, landmark: "" },
  { id: "court", name: "精灵王庭", desc: "世界树下王庭巍峨，花瓣雨中栖息着高贵的草光精灵。", sky: ["#a8e6a1", "#fffbe7"], ground: "#5da85e", bossChain: 8, baseLevel: 7, landmark: "" },
  { id: "volcano", name: "熔火山脉", desc: "熔岩河缓缓流淌，焰尾狐在火山口玩耍，火系精灵的领地。", sky: ["#ff9a5c", "#ffe9d6"], ground: "#b34a2e", bossChain: 1, baseLevel: 9, landmark: "" },
  { id: "ash", name: "灰烬荒原", desc: "火山灰覆盖的焦土上，岩火精灵在余烬中重生。", sky: ["#c96f4a", "#f5e0d0"], ground: "#8a5a44", bossChain: 1, baseLevel: 11, landmark: "" },
  { id: "sea", name: "澜沧海域", desc: "碧波万顷，澜泡豚跃出水面画彩虹，水系精灵的乐园。", sky: ["#5ec8f2", "#e3f6fd"], ground: "#2e9e8b", bossChain: 7, baseLevel: 13, landmark: "" },
  { id: "coral", name: "珊瑚浅滩", desc: "五彩珊瑚与海草摇曳，水草精灵在浅滩嬉戏。", sky: ["#6fe3d4", "#eafff8"], ground: "#3fbfae", bossChain: 7, baseLevel: 15, landmark: "" },
  { id: "deepsea", name: "深海遗迹", desc: "沉没的古城在幽暗海底发光，水暗精灵守护着宝藏。", sky: ["#1d4e89", "#7fb8d9"], ground: "#24507a", bossChain: 7, baseLevel: 17, landmark: "" },
  { id: "thunder", name: "雷鸣峡谷", desc: "雷云常年不散，闪电仓鼠在山顶充电，电系精灵的峡谷。", sky: ["#8e7cf0", "#efe9ff"], ground: "#6a5acd", bossChain: 23, baseLevel: 19, landmark: "" },
  { id: "storm", name: "风暴高原", desc: "狂风卷着雷电掠过高原，电风精灵在风暴眼中翱翔。", sky: ["#7a8fd9", "#e8ecff"], ground: "#5a6bb0", bossChain: 23, baseLevel: 21, landmark: "" },
  { id: "ice", name: "极光冰原", desc: "万里雪原寂静无声，极光在夜空起舞，冰系精灵的冰原。", sky: ["#a8e6f5", "#ffffff"], ground: "#cfe6f2", bossChain: 18, baseLevel: 23, landmark: "" },
  { id: "peak", name: "雪山之巅", desc: "云海之上的雪峰，冰风精灵在绝壁间筑巢。", sky: ["#bfe9ff", "#ffffff"], ground: "#d9ecf7", bossChain: 18, baseLevel: 25, landmark: "" },
  { id: "sky", name: "流风云海", desc: "浮空岛漂在云海之上，疾风在耳边呼啸，风系精灵的天空。", sky: ["#7fd4f7", "#eaf9ff"], ground: "#4db6ac", bossChain: 20, baseLevel: 27, landmark: "" },
  { id: "desert", name: "磐岩荒漠", desc: "黄沙掩埋着远古遗迹，磐岩龟在沙丘上沉睡，岩系精灵的荒漠。", sky: ["#f7c873", "#fff3d6"], ground: "#c98a4b", bossChain: 35, baseLevel: 29, landmark: "" },
  { id: "oasis", name: "绿洲古城", desc: "沙海中的泉眼古城，岩水精灵守着驿站与商队。", sky: ["#f2d492", "#eafff2"], ground: "#b8934f", bossChain: 35, baseLevel: 31, landmark: "" },
  { id: "light", name: "圣光高原", desc: "圣光洒满高原，晨光鹿角间悬着小太阳，光系精灵的圣地。", sky: ["#ffe082", "#fffde7"], ground: "#d9b45b", bossChain: 27, baseLevel: 33, landmark: "" },
  { id: "dark", name: "幽冥深渊", desc: "紫雾弥漫的深渊，幽冥蝠在裂隙间穿梭，暗系精灵的领地。", sky: ["#2b2a6e", "#7c6bd9"], ground: "#4a4480", bossChain: 29, baseLevel: 35, landmark: "" },
  { id: "tomb", name: "亡者墓园", desc: "大陆尽头的古墓群，暗岩精灵在碑林间徘徊，终局之地。", sky: ["#3a3a5e", "#8a8ab0"], ground: "#4a4a66", bossChain: 29, baseLevel: 37, landmark: "" },
];

/** 某区域野外可遇到的精灵：初始形态为主，二阶稀有出现，超级形态只能靠养成。 */
const STAR_CHAIN_SET = new Set(STAR_CHAINS);
const POOL_CACHE = new Map<string, Species[]>();
function cachedPool(key: string, build: () => Species[]): Species[] {
  let hit = POOL_CACHE.get(key);
  if (!hit) { hit = build(); POOL_CACHE.set(key, hit); }
  return hit;
}
export function regionPool(regionIndex: number): Species[] {
  // 传说（rarity 5）不进普通野外池：只能靠传说试炼/深处偶遇获得
  return cachedPool(`pool-${regionIndex}`, () =>
    SPECIES.filter((s) => s.habitat === regionIndex && s.stage === 0 && s.rarity < 5 && !STAR_CHAIN_SET.has(s.chainId)));
}
export function regionRarePool(regionIndex: number): Species[] {
  // 二阶段形态稀有出现；2 阶段链的成熟形态是终局形态，只能靠进化获得，不进野外池
  return cachedPool(`rare-${regionIndex}`, () =>
    SPECIES.filter((s) => s.habitat === regionIndex && s.stage === 1 && !s.isFinal && s.rarity < 5 && !STAR_CHAIN_SET.has(s.chainId)));
}
/** 本地区栖息的非明星传说链（初始形态），传说试炼与碎片的目标。 */
export function regionLegends(regionIndex: number): Species[] {
  return cachedPool(`legend-${regionIndex}`, () =>
    SPECIES.filter((s) => s.habitat === regionIndex && s.stage === 0 && s.rarity === 5 && !STAR_CHAIN_SET.has(s.chainId)));
}

/** 每地区 Boss = 本地区野外池中稀有度最高的进化链（超级形态镇守），与精灵分布永远一致。 */
for (let ri = 0; ri < REGIONS.length; ri++) {
  const pool = regionPool(ri);
  const best = [...pool].sort((a, b) => b.rarity - a.rarity || a.chainId - b.chainId)[0];
  if (best) REGIONS[ri]!.bossChain = best.chainId;
}

export interface Stage { id: string; region: Region; regionIndex: number; index: number; globalIndex: number; name: string; isBoss: boolean; level: number; teamSize: number; energy: number; recommendPower: number; }

export const STAGES: Stage[] = REGIONS.flatMap((region, ri) =>
  [0, 1, 2].map((i) => ({
    id: `${region.id}-${i + 1}`,
    region, regionIndex: ri, index: i, globalIndex: ri * 3 + i,
    name: i === 2 ? `${region.name} · 守护者` : `${region.name} ${["一", "二"][i]}`,
    isBoss: i === 2,
    level: region.baseLevel + i * 3,
    teamSize: Math.min(7, 2 + Math.floor(ri / 3) + (i === 2 ? 1 : 0)),
    energy: 0,
    recommendPower: Math.round((2 + Math.floor(ri / 1.5) + (i === 2 ? 1 : 0)) * powerOf(SPECIES[ri * 6]!, region.baseLevel + i * 3) * 0.55),
  })),
);

export function stageRewards(stage: Stage) {
  return {
    gold: 50 + stage.globalIndex * 22 + (stage.isBoss ? 120 : 0),
    spiritExp: 34 + stage.globalIndex * 9,
    playerExp: 14 + stage.globalIndex * 4,
  };
}

export function habitatName(sp: Species): string {
  if (sp.id >= 10000) return "合体祭坛";
  if (STAR_CHAINS.includes(sp.chainId)) return "明星圣殿";
  const r = REGIONS[sp.habitat];
  if (!r) return "未知";
  return `${r.name} · ${subAreaOf(sp).name}`;
}

/** 子地域：每地区 4 个子域，精灵按进化链稳定分布在不同子域（图鉴栖息地精确到子域）。 */
export interface SubArea { name: string; icon: string; levelBonus: number; reward: string; tier: string; danger: string }
const SUB_AREA_NAMES: Record<string, [string, string][]> = {
  forest: [["林间空地",""],["古树洞",""],["清溪岸边",""],["蘑菇圈",""]],
  mist: [["雾桥",""],["幽光沼心",""],["芦苇荡",""],["沉船残骸",""]],
  court: [["花瓣广场",""],["世界树根",""],["王庭回廊",""],["晨光花园",""]],
  volcano: [["熔岩河岸",""],["火山口",""],["黑曜石林",""],["温泉泉眼",""]],
  ash: [["余烬平原",""],["焦土裂谷",""],["灰烬哨塔",""],["重生草甸",""]],
  sea: [["彩虹海面",""],["珊瑚礁群",""],["沉船湾",""],["灯塔礁",""]],
  coral: [["珊瑚花园",""],["海草草原",""],["贝壳沙滩",""],["潮汐池",""]],
  deepsea: [["沉没广场",""],["发光海沟",""],["古城宝库",""],["鲸落之地",""]],
  thunder: [["充电山顶",""],["雷云峡口",""],["避雷石林",""],["电弧瀑布",""]],
  storm: [["风暴眼",""],["高原哨站",""],["雷羽崖",""],["疾风草原",""]],
  ice: [["极光雪原",""],["冰晶湖",""],["雪兔丘陵",""],["冰宫遗迹",""]],
  peak: [["云海绝壁",""],["冰风巢穴",""],["雪莲峰顶",""],["极光天台",""]],
  sky: [["浮空岛群",""],["云海瀑布",""],["疾风航道",""],["星桥",""]],
  desert: [["黄沙遗迹",""],["磐岩山丘",""],["化石谷",""],["沙暴眼",""]],
  oasis: [["泉眼古城",""],["商队驿站",""],["椰枣林",""],["古井广场",""]],
  light: [["圣光祭坛",""],["晨光草甸",""],["光羽林",""],["圣泉",""]],
  dark: [["紫雾裂隙",""],["幽冥洞窟",""],["暗影祭坛",""],["深渊之眼",""]],
  tomb: [["碑林墓园",""],["古墓入口",""],["亡者回廊",""],["终局之门",""]],
};
export function subAreasOf(regionIndex: number): SubArea[] {
  const r = REGIONS[regionIndex];
  const names = (r && SUB_AREA_NAMES[r.id]) || [["东部",""],["南部",""],["西部",""],["深处",""]];
  return names.map(([name, icon], i) => ({
    name, icon, levelBonus: [-2, 6, 16, 30][i]!,
    tier: ["低级聚集地", "中级聚集地", "高级聚集地", "危险深处"][i]!,
    danger: ["★☆☆☆ 安全", "★★☆☆ 适中", "★★★☆ 危险", "★★★★ 极危险"][i]!,
    reward: ["低等级精灵聚集 · 金币/糖果常见", "中等级精灵聚集 · 进化石概率↑", "高等级稀有精灵聚集 · 稀有概率↑", "高等级史诗精灵聚集 · 闪光概率↑ · 各系高等级个体出没"][i]!,
  }));
}
/** 精灵所在子域：按稀有度分聚集地——普通精灵在低/中级聚集地，
 *  稀有精灵在高级聚集地，史诗精灵只在危险深处（高级区稀有精灵多）。 */
export function subAreaIndexOf(sp: Species): number {
  if (sp.rarity >= 4) return 3;
  if (sp.rarity === 3) return 2;
  const chains = regionChains(sp.habitat);
  const i = chains.indexOf(sp.chainId);
  return i < 0 ? 0 : i % 2;
}
export function subAreaOf(sp: Species): SubArea {
  return subAreasOf(sp.habitat)[subAreaIndexOf(sp)]!;
}
/** 某子域分布的精灵（初始形态，可捕捉）。 */
export function subAreaPool(regionIndex: number, sub: number): Species[] {
  return regionPool(regionIndex).filter((sp) => subAreaIndexOf(sp) === sub);
}
/** 某地区可捕捉的进化链（初始形态）数量与名单，供地图收集进度。 */
const REGION_CHAINS_CACHE = new Map<number, number[]>();
export function regionChains(regionIndex: number): number[] {
  let hit = REGION_CHAINS_CACHE.get(regionIndex);
  if (!hit) { hit = [...new Set(regionPool(regionIndex).map((s) => s.chainId))]; REGION_CHAINS_CACHE.set(regionIndex, hit); }
  return hit;
}
