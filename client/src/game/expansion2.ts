import type { ElementId, Kind, Role } from "./data";
import type { ExpansionChain } from "./expansion";

/**
 * 精灵大扩充（v1.0.0）：新增 840 条进化链，与原 360 链合计 1200 链 × 3 阶段 = 3600 形态。
 * 分布：9 系均衡（每系 93-94 链）、类人形约三分之一（279 链）、稀有度普通为主/稀有/史诗，
 * 不新增传说与明星（传奇 36 链、明星 30 链地位不变）。名字由系别词根组合生成且全唯一，
 * 物种/身份与系别一致（名图对应铁律）；立绘分批补齐，未覆盖链在图鉴明示「立绘待补」。
 */
interface El2 {
  habitat: number; region: string; palette: [string, string][];
  first: [string, string][]; second: [string, string][];
  species: string[]; traits: string[]; ults: string[];
}
const META2: Record<ElementId, El2> = {
  grass: { habitat: 0, region: "青芽森林", palette: [["#43a047", "#c5e1a5"], ["#00897b", "#b2dfdb"], ["#7cb342", "#f0f4c3"], ["#ec407a", "#f8bbd0"]],
    first: [["青", "Verd"], ["翠", "Jade"], ["碧", "Azureleaf"], ["森", "Syl"], ["藤", "Vine"], ["叶", "Leaf"], ["花", "Flor"], ["樱", "Saku"], ["竹", "Bam"], ["苔", "Moss"], ["芽", "Sprout"], ["兰", "Orchid"]],
    second: [["岚", "mist"], ["谣", "ballad"], ["心", "heart"], ["影", "shade"], ["冠", "crown"], ["溪", "brook"], ["丘", "hill"], ["原", "field"], ["泽", "marsh"], ["庭", "court"]],
    species: ["鹿", "狐", "兔", "熊", "蛇", "龟", "蝶", "蜂", "鹤", "羊", "猴", "雀", "蛙", "猫"],
    traits: ["走过的地方会抽出新芽，衣角总沾着花粉", "能听懂老树的年轮里藏着的话", "笑声能让枯萎的花重新抬头", "身上带着雨后森林的清香"],
    ults: ["森罗万象", "万木朝宗", "花海盛宴", "春回大地"] },
  fire: { habitat: 3, region: "熔火山脉", palette: [["#e64a19", "#ffcc80"], ["#d84315", "#ffab91"], ["#fb8c00", "#ffe082"], ["#b71c1c", "#ff8a65"]],
    first: [["焰", "Flame"], ["炽", "Blaze"], ["熔", "Magma"], ["赤", "Crimson"], ["绯", "Scarlet"], ["炎", "Inferno"], ["烬", "Ember"], ["曜", "Solar"], ["炉", "Forge"], ["燎", "Wildfire"], ["煜", "Radiantfire"], ["焱", "Pyre"]],
    second: [["心", "heart"], ["羽", "feather"], ["鳞", "scale"], ["鬃", "mane"], ["角", "horn"], ["尾", "tail"], ["冠", "crown"], ["瞳", "eye"], ["蹄", "hoof"], ["翼", "wing"]],
    species: ["狮", "虎", "狐", "龙", "凤", "狼", "马", "牛", "蛇", "鹰", "兔", "猴", "熊", "雀"],
    traits: ["鬃毛燃着不灭的火苗，心情越好火光越亮", "走过的地方留下一串温暖的火星脚印", "能在熔岩里游泳却不沾一点灰", "笑起来像太阳"],
    ults: ["焚天灭世", "九曜天火", "熔心爆发", "涅槃真炎"] },
  water: { habitat: 5, region: "澜沧海域", palette: [["#039be5", "#b3e5fc"], ["#00897b", "#b2dfdb"], ["#3949ab", "#c5cae9"], ["#00acc1", "#b2ebf2"]],
    first: [["澜", "Tide"], ["潮", "Surge"], ["沧", "Ocean"], ["碧", "Azure"], ["渊", "Abyss"], ["浪", "Wave"], ["雾", "Mist"], ["珠", "Pearl"], ["珊", "Coral"], ["漩", "Vortex"], ["泉", "Spring"], ["汐", "Dusk"]],
    second: [["心", "heart"], ["歌", "song"], ["鳞", "scale"], ["羽", "feather"], ["月", "moon"], ["星", "star"], ["琴", "lyre"], ["镜", "mirror"], ["津", "ford"], ["港", "harbor"]],
    species: ["鲸", "豚", "鱼", "鲨", "龟", "蟹", "螺", "蚌", "水母", "鹿", "马", "猫", "蛇", "鹤"],
    traits: ["歌声像浪花，听过的人都会做个好梦", "身上总带着海风的咸味和珍珠的光泽", "能在水面行走，脚下泛起涟漪", "预知风暴比天气预报还准"],
    ults: ["沧海无量", "天河倒灌", "万浪朝宗", "潮汐审判"] },
  electric: { habitat: 8, region: "雷鸣峡谷", palette: [["#f9a825", "#fff9c4"], ["#5e35b1", "#d1c4e9"], ["#3949ab", "#ffca28"], ["#00838f", "#b2ebf2"]],
    first: [["雷", "Thunder"], ["电", "Volt"], ["霆", "Stormbolt"], ["紫", "Violet"], ["磁", "Magnet"], ["弧", "Arc"], ["霹", "Crash"], ["震", "Quake"], ["鸣", "Resonance"], ["闪", "Flash"], ["极", "Polar"], ["天", "Sky"]],
    second: [["心", "heart"], ["羽", "feather"], ["痕", "scar"], ["角", "horn"], ["爪", "claw"], ["翼", "wing"], ["鼓", "drum"], ["瞳", "eye"], ["鬃", "mane"], ["盔", "helm"]],
    species: ["虎", "狮", "鹰", "狐", "狼", "猫", "鼠", "蛇", "蝶", "蝠", "马", "熊", "雀", "猴"],
    traits: ["跑起来身后拖着电火花，像一颗小流星", "能给整个村庄充电", "心情激动时头顶会聚起一小朵雷云", "速度快到能追上自己的影子"],
    ults: ["万雷天牢", "九霄雷罚", "雷霆万钧", "紫电天狱"] },
  ice: { habitat: 10, region: "极光冰原", palette: [["#29b6f6", "#e1f5fe"], ["#26c6da", "#e0f7fa"], ["#7986cb", "#e8eaf6"], ["#4db6ac", "#e0f2f1"]],
    first: [["霜", "Frost"], ["雪", "Snow"], ["冰", "Ice"], ["寒", "Hoar"], ["极", "Polar"], ["凛", "Rime"], ["冻", "Freeze"], ["晶", "Crystal"], ["月", "Moon"], ["银", "Silver"], ["白", "White"], ["玄", "Mystic"]],
    second: [["心", "heart"], ["羽", "feather"], ["花", "bloom"], ["魄", "soul"], ["晶", "crystal"], ["原", "field"], ["峰", "peak"], ["湖", "lake"], ["语", "whisper"], ["冠", "crown"]],
    species: ["狐", "狼", "熊", "兔", "鹿", "鹰", "龙", "鲸", "猫", "羊", "豹", "鹤", "雀", "蛇"],
    traits: ["呼吸带着冰雾，睫毛上挂着小冰晶", "走过雪地不留脚印，只留一串冰花", "眼睛映着极光的颜色", "睡觉时周围会结出一圈霜花"],
    ults: ["冰河世纪", "极光绝境", "永冻领域", "霜华天降"] },
  wind: { habitat: 12, region: "流风云海", palette: [["#26a69a", "#b2dfdb"], ["#42a5f5", "#bbdefb"], ["#66bb6a", "#dcedc8"], ["#ab47bc", "#e1bee7"]],
    first: [["风", "Wind"], ["云", "Cloud"], ["岚", "Mist"], ["羽", "Feather"], ["天", "Sky"], ["流", "Drift"], ["旋", "Cyclone"], ["疾", "Gale"], ["长", "Long"], ["青", "Azure"], ["空", "Void"], ["翔", "Soar"]],
    second: [["心", "heart"], ["铃", "bell"], ["翼", "wing"], ["歌", "song"], ["帆", "sail"], ["桥", "bridge"], ["塔", "tower"], ["原", "field"], ["语", "whisper"], ["穹", "dome"]],
    species: ["鹰", "马", "龙", "狐", "狼", "鹿", "兔", "雀", "鹤", "蝶", "蛇", "猫", "狮", "豹"],
    traits: ["衣角永远被风吹起，像随时要起飞", "能听懂风带来的远方消息", "睡觉漂浮在半空，随着微风摇晃", "身上带着云朵和青草的香气"],
    ults: ["扶摇九天", "风暴降临", "天岚之舞", "裂空绝杀"] },
  rock: { habitat: 13, region: "磐岩荒漠", palette: [["#8d6e63", "#d7ccc8"], ["#a1887f", "#efebe9"], ["#ffb300", "#ffecb3"], ["#78909c", "#eceff1"]],
    first: [["磐", "Bedrock"], ["岩", "Rock"], ["晶", "Gem"], ["沙", "Sand"], ["岳", "Peak"], ["峡", "Canyon"], ["玉", "Jade"], ["石", "Stone"], ["镇", "Guard"], ["黄", "Gold"], ["苍", "Grey"], ["玄", "Mystic"]],
    second: [["心", "heart"], ["甲", "armor"], ["纹", "mark"], ["冠", "crown"], ["丘", "hill"], ["原", "field"], ["塔", "tower"], ["桥", "bridge"], ["泉", "spring"], ["城", "city"]],
    species: ["龟", "熊", "虎", "狮", "鹿", "蛇", "鹰", "狐", "猫", "兔", "羊", "蝎", "驼", "犀"],
    traits: ["甲壳带着矿石的光泽，坚硬又温暖", "力气大得惊人，脾气却意外地温和", "能在沙漠里找到地下水", "记得每一块岩石的故事"],
    ults: ["不周山倾", "泰坦之怒", "大地咆哮", "镇岳天崩"] },
  light: { habitat: 15, region: "圣光高原", palette: [["#ffb300", "#fff8e1"], ["#f48fb1", "#fce4ec"], ["#ba68c8", "#f3e5f5"], ["#4fc3f7", "#e1f5fe"]],
    first: [["曜", "Radiant"], ["圣", "Holy"], ["晨", "Dawn"], ["曦", "Daybreak"], ["光", "Light"], ["星", "Star"], ["辉", "Gleam"], ["黎", "Firstlight"], ["日", "Sun"], ["月", "Moon"], ["天", "Heaven"], ["灵", "Spirit"]],
    second: [["心", "heart"], ["翎", "plume"], ["谣", "ballad"], ["冠", "crown"], ["塔", "tower"], ["桥", "bridge"], ["原", "field"], ["湖", "lake"], ["语", "whisper"], ["铃", "bell"]],
    species: ["狮", "鹿", "龙", "凤", "马", "狐", "鹰", "兔", "猫", "羊", "雀", "龟", "蝶", "鹤"],
    traits: ["周身萦绕柔和的光晕，夜里像一盏小灯", "歌声能驱散噩梦", "走到哪里黑暗就退到哪里", "笑容温暖得像清晨第一缕阳光"],
    ults: ["圣光普照", "太阳审判", "七彩神罚", "黎明之光"] },
  dark: { habitat: 16, region: "幽冥深渊", palette: [["#5e35b1", "#d1c4e9"], ["#37474f", "#b0bec5"], ["#6a1b9a", "#e1bee7"], ["#283593", "#c5cae9"]],
    first: [["幽", "Gloom"], ["冥", "Nether"], ["暗", "Dark"], ["夜", "Night"], ["影", "Shadow"], ["梦", "Dream"], ["渊", "Abyss"], ["亡", "Revenant"], ["永", "Eternal"], ["玄", "Mystic"], ["紫", "Violet"], ["月", "Moon"]],
    second: [["心", "heart"], ["羽", "feather"], ["谣", "ballad"], ["冕", "diadem"], ["塔", "tower"], ["桥", "bridge"], ["原", "field"], ["湖", "lake"], ["谣", "ballad"], ["铃", "bell"]],
    species: ["狼", "龙", "猫", "豹", "狐", "蛇", "鹰", "蝠", "蝶", "兔", "雀", "鲸", "虎", "鹿"],
    traits: ["能在影子之间穿梭，月光下悄无声息", "眼睛像紫水晶", "外表冷峻，雨夜却会把伞留给小动物", "守护着夜晚的安眠"],
    ults: ["永夜吞噬", "冥界之门", "暗月天罚", "幽冥绝境"] },
};

const ROLES_HUM: [string, string][] = [
  ["公主", "女王"], ["巫女", "巫后"], ["骑士", "君王"], ["刺客", "影皇"], ["魔女", "魔后"],
  ["剑士", "剑皇"], ["祭司", "圣女"], ["医师", "圣女"], ["舞姬", "舞后"], ["歌姬", "歌后"],
  ["乐师", "乐圣"], ["弓手", "箭皇"], ["斗士", "拳皇"], ["法师", "法皇"], ["守护者", "守护神"],
  ["猎手", "猎皇"], ["学者", "贤者"], ["锻造师", "匠神"], ["王子", "君王"], ["姬", "女王"],
];
const KIND_OF: Record<string, Kind> = {
  鹿: "deer", 狐: "fox", 兔: "rabbit", 熊: "bear", 蛇: "snake", 龟: "turtle", 蝶: "butterfly", 蜂: "insect",
  鹤: "bird", 羊: "deer", 猴: "dog", 雀: "bird", 蛙: "fish", 猫: "cat", 狮: "cat", 虎: "cat", 龙: "dragon",
  凤: "bird", 狼: "wolf", 马: "horse", 牛: "golem", 鹰: "eagle", 鲸: "whale", 豚: "dolphin", 鱼: "fish",
  鲨: "fish", 蟹: "insect", 螺: "fish", 蚌: "fish", 水母: "fish", 鼠: "mouse", 蝠: "bat", 蝎: "insect",
  驼: "horse", 犀: "golem", 豹: "cat",
};
const ROLE_CYCLE: Role[] = ["输出", "辅助", "坦克", "控制"];
const RARITY_CYCLE = [2, 3, 2, 2, 3, 2, 4, 2, 3, 2];

/** 新增链的英文词根（供 i18n-names 组合英文名）。 */
export const BASE2_EN: Record<string, string> = {};

function build2(el: ElementId, meta: El2, count: number, elIdx: number): ExpansionChain[] {
  const out: ExpansionChain[] = [];
  const humCount = Math.round(count / 3);
  for (let i = 0; i < count; i++) {
    const humanoid = i < humCount;
    // 词根组合：first 轮转 + second 错位，保证同系内不重复
    const f = meta.first[(i + elIdx) % meta.first.length]!;
    const s = meta.second[(Math.floor(i / meta.first.length) + elIdx * 3) % meta.second.length]!;
    const base = f[0] + s[0];
    BASE2_EN[base] = f[1] + s[1];
    const [c1, c2] = meta.palette[i % meta.palette.length]!;
    const trait = meta.traits[i % meta.traits.length]!;
    const ult = `${base}${meta.ults[i % meta.ults.length]!}`;
    let names: [string, string, string];
    let kind: Kind;
    if (humanoid) {
      const [mid, top] = ROLES_HUM[i % ROLES_HUM.length]!;
      names = [`小${base}`, `${base}${mid}`, `${base}${top}`];
      kind = "humanoid";
    } else {
      const sp = meta.species[(i - humCount) % meta.species.length]!;
      const rank = sp === "蝶" || sp === "猫" ? "后" : i % 3 === 0 ? "皇" : "王";
      names = [`${base}幼${sp}`, `${base}${sp}`, `${base}${sp}${rank}`];
      kind = KIND_OF[sp] ?? "dog";
    }
    const story: [string, string, string] = humanoid
      ? [
          `${names[0]}出生在${meta.region}，自幼${trait}。`,
          `长大后的${names[1]}守护着${meta.region}，名字被刻在村口的石碑上。`,
          `超级进化后的${names[2]}掌握了专属超杀【${ult}】，是${meta.region}的传说。`,
        ]
      : [
          `${names[0]}是${meta.region}的幼崽，${trait}。`,
          `进化后的${names[1]}成了${meta.region}小有名气的守护者。`,
          `超级进化后的${names[2]}拥有专属超杀【${ult}】，是${meta.region}传说里的一页。`,
        ];
    out.push({
      el, kind, rarity: RARITY_CYCLE[i % RARITY_CYCLE.length]!, role: ROLE_CYCLE[i % ROLE_CYCLE.length]!,
      habitat: meta.habitat, names, c1, c2, trait, stem: base, ult, humanoid, story,
    });
  }
  return out;
}

/** 新增 840 链：草/火/水各 94 链，其余每系 93 链，合计 840。 */
const COUNTS: Record<ElementId, number> = { grass: 94, fire: 94, water: 94, electric: 93, ice: 93, wind: 93, rock: 93, light: 93, dark: 93 };
export const EXPANSION2_CHAINS: ExpansionChain[] = (Object.keys(META2) as ElementId[]).flatMap((el, elIdx) => build2(el, META2[el], COUNTS[el], elIdx));
export const EXPANSION2_HUMANOID_COUNT = EXPANSION2_CHAINS.filter((c) => c.humanoid).length;
