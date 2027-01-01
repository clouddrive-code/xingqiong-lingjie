import type { Species } from "./data";
import { BASE2_EN } from "./expansion2";

/** 英文名体系：原 54 链手写英文名；扩充 306 链由「词根 + 称号/动物」组合生成（意译为主）。 */

export const BASE_EN: Record<string, string> = {
  // 草
  "森语": "Sylva", "花冠": "Corolia", "藤蔓": "Vinea", "叶影": "Leafshade", "菌菇": "Mycelia", "竹心": "Bamboa",
  "樱雪": "Sakura", "鹿角": "Cervia", "青藤": "Ivy", "古树": "Elderwood", "芳草": "Meadow", "蝶翼": "Papilia",
  "青苔": "Moss", "藤甲": "Vinebark", "叶翼": "Leafwing", "菌光": "Glowcap", "竹林": "Bamboo", "樱羽": "Petalwing",
  "森罗": "Verdant", "花语": "Florina", "古木": "Oldwood", "森海": "Sylvan", "藤花": "Vinebloom", "青芽": "Sprout",
  "树冠": "Canopy", "花蜜": "Nectar", "森月": "Moonwood", "青岚": "Mistvale", "藤心": "Vineheart",
  // 火
  "绯焰": "Scarlet", "赤霄": "Crimson", "黑曜": "Obsidian", "凤羽": "Phoenix", "龙焰": "Drakeflame", "炎阳": "Solflame",
  "灰烬": "Ashen", "熔拳": "Magmafist", "日轮": "Sundisc", "烈锤": "Emberhammer", "火舞": "Firedance", "狐火": "Foxfire",
  "熔鬃": "Magmamane", "焰翼": "Flamewing", "熔岩": "Lava", "余烬": "Ember", "火山": "Volcano", "炽羽": "Blazefeather",
  "灰烟": "Ashsmoke", "曜阳": "Sunspark", "火绒": "Tinder", "熔核": "Magmacore", "炎鳞": "Flamescale", "炭火": "Charcoal",
  "火花": "Spark", "熔浆": "Magmaflow", "赤炭": "Redcoal", "火晶": "Firecrystal", "焰尾": "Flametail", "炽角": "Blazehorn",
  "熔羽": "Magmafeather", "火莲": "Firelotus", "炎鬃": "Blazemane", "熔心": "Magmaheart",
  // 水
  "澜汐": "Tide", "潮声": "Tidesong", "珍珠": "Pearl", "深澜": "Deepwave", "泡影": "Bubble", "浪花": "Wavefoam",
  "珊瑚": "Coral", "沧浪": "Billow", "雾海": "Mistsea", "贝光": "Shellglow", "漩涡": "Vortex", "渔火": "Fisherlight",
  "潮鬃": "Tidemane", "浪鳞": "Wavescale", "澜光": "Waveglow", "深渊": "Abyss", "潮汐": "Tidal", "沧海": "Ocean",
  "雾澜": "Mistwave", "海藻": "Kelp", "澜月": "Moonwave", "浪尖": "Wavecrest", "深海": "Deepsea", "潮音": "Tidechime",
  "沧澜": "Azurewave", "水晶": "Crystal", "浪琴": "Waveharp", "海雾": "Seamist", "澜星": "Starwave",
  // 电
  "雷光": "Thunderlight", "紫电": "Violetbolt", "雷霆": "Thunder", "电弧": "Arc", "雷羽": "Thunderfeather", "磁光": "Magnetglow",
  "雷猫": "Voltcat", "霹雳": "Thunderbolt", "雷云": "Stormcloud", "电光": "Lightning", "雷鼓": "Thunderdrum", "天雷": "Skythunder",
  "雷鬃": "Thundermane", "电翼": "Voltwing", "雷纹": "Thundermark", "雷角": "Thunderhorn", "磁石": "Magnet", "雷晶": "Thundercrystal",
  "电鳗": "Eelvolt", "紫雷": "Violetthunder", "雷翼": "Thunderwing", "电花": "Sparkflower", "雷爪": "Thunderclaw",
  // 冰
  "霜华": "Frostbloom", "极光": "Aurora", "冰晶": "Icecrystal", "雪月": "Snowmoon", "霜羽": "Frostfeather", "冰河": "Glacier",
  "雪兔": "Snowbunny", "寒霜": "Hoarfrost", "冰莲": "Icelotus", "霜雪": "Frostsnow", "极地": "Polar", "冰龙": "Icedrake",
  "霜鬃": "Frostmane", "霜晶": "Frostcrystal", "雪原": "Snowfield", "雪绒": "Snowdown", "霜角": "Frosthorn", "冰鳞": "Icescale",
  "霜翼": "Frostwing", "雪花": "Snowflake", "寒冰": "Deepfrost", "霜语": "Frostwhisper", "冰原": "Icefield", "雪松": "Snowpine",
  "霜心": "Frostheart",
  // 风
  "流风": "Zephyr", "云端": "Cloudpeak", "疾风": "Gale", "羽扇": "Featherfan", "天岚": "Skymist", "风铃": "Windchime",
  "云海": "Cloudsea", "旋风": "Cyclone", "羽翼": "Wing", "长风": "Longwind", "云雀": "Skylark", "天空": "Sky",
  "云翼": "Cloudwing", "羽光": "Featherlight", "风羽": "Windfeather", "羽衣": "Featherrobe", "天风": "Skywind",
  "风语": "Windwhisper", "云帆": "Cloudsail", "旋翼": "Rotorwing", "流云": "Driftcloud", "风暴": "Storm",
  // 岩
  "磐岩": "Bedrock", "大地": "Terra", "晶石": "Gemrock", "黄沙": "Goldsand", "岩甲": "Rockarmor", "宝玉": "Jade",
  "山岳": "Mountain", "峡谷": "Canyon", "宝石": "Gem", "沙漠": "Desert", "化石": "Fossil", "镇岳": "Peakguard",
  "磐石": "Boulder", "岩石": "Stone", "晶簇": "Geode", "沙丘": "Dune", "岩心": "Rockheart", "玉石": "Jadeite",
  "山岚": "Mountainmist", "岩羽": "Rockfeather", "晶光": "Crystalglow", "沙海": "Sandsea",
  // 光
  "曜光": "Radiance", "圣辉": "Holyglow", "晨星": "Morningstar", "光羽": "Lightfeather", "日冕": "Corona", "圣歌": "Hymn",
  "曦光": "Dawnlight", "光明": "Bright", "星辉": "Starglow", "圣洁": "Pure", "黎明": "Dawn", "天使": "Angel",
  "光晶": "Lightcrystal", "圣光": "Holylight", "晨曦": "Daybreak", "光语": "Lightwhisper", "星尘": "Stardust",
  "辉光": "Glow", "圣羽": "Holyfeather", "光莲": "Lightlotus", "曜月": "Brightmoon",
  // 暗
  "永夜": "Nightfall", "幽冥": "Nether", "暗月": "Darkmoon", "夜影": "Nightshade", "冥河": "Styx", "梦魇": "Nightmare",
  "幽火": "Ghostfire", "暗羽": "Darkfeather", "夜幕": "Nightveil", "冥月": "Moonshadow", "亡灵": "Revenant",
  "冥渊": "Netherdeep", "暗影": "Shadow", "幽暗": "Gloom", "夜语": "Nightwhisper", "冥火": "Netherfire", "暗晶": "Darkcrystal",
  "幽兰": "Ghostorchid", "夜巡": "Nightwatch", "夜月": "Nightmoon", "幽魂": "Phantom",
  "雪樱": "Snowblossom", "磐木": "Stonewood", "夜琴": "Nightlyre", "岩鼓": "Rockdrum", "澜霆": "Tidebolt",
  "岩花": "Rockbloom", "冥岳": "Netherpeak", "熔骨": "Magmabone", "澜心": "Tideheart", "澜晶": "Tidecrystal",
  "澜甲": "Tidearmor", "澜玉": "Tidejade", "冥海": "Nethersea", "幽月": "Gloommoon", "澜莲": "Tidelotus",
  "冰心": "Iceheart", "苔岩": "Mossrock", "岩渊": "Rockabyss", "雷雾": "Thundermist", "曜鬃": "Sunmane",
  "霜电": "Frostvolt", "森角": "Woodhorn", "焰光": "Flameglow", "澜暴": "Tidestorm", "冥沙": "Nethersand",
  "森玉": "Woodjade", "澜辉": "Tidegleam", "霜明": "Frostdawn", "焰晶": "Flamecrystal", "冥尘": "Netherdust",
  "雷月": "Thundermoon", "焰铃": "Flamebell", "雷蝶": "Voltbutterfly", "焰龙": "Flamedrake", "焰凤": "Flamephoenix",
  "焰羽": "Flamefeather", "焰沙": "Flamesand", "焰蝶": "Flamebutterfly", "星澜": "Startide",
};

const TITLE_MID_EN: Record<string, string> = {
  "公主": "Princess", "巫女": "Shrine Maiden", "骑士": "Knight", "刺客": "Assassin", "魔女": "Witch",
  "剑士": "Swordmaster", "祭司": "Priestess", "医师": "Healer", "舞姬": "Dancer", "守护者": "Guardian",
  "女王": "Queen",
  "乐师": "Musician", "姬": "Lady", "王子": "Prince", "弓手": "Archer", "法师": "Mage", "歌姬": "Songstress",
  "斗士": "Fighter", "锻造师": "Smith", "猎手": "Hunter", "学者": "Scholar",
};
const TITLE_TOP_EN: Record<string, string> = {
  "剑尊": "Blade Venerable", "法尊": "Archmage Venerable", "舞尊": "Dance Venerable", "歌尊": "Song Venerable",
  "圣尊": "Holy Venerable", "山尊": "Mountain Venerable", "魔尊": "Demon Venerable",
  "女王": "Queen", "巫后": "Witch Queen", "君王": "Sovereign", "影皇": "Shadow Emperor", "魔后": "Demon Queen",
  "剑皇": "Blade Emperor", "圣女": "Saintess", "舞后": "Dance Queen", "守护神": "Guardian God", "乐圣": "Music Saint",
  "蝶后": "Butterfly Queen", "凰后": "Phoenix Queen", "龙后": "Dragon Queen", "法皇": "Archmage", "匠神": "Craft God",
  "歌后": "Song Queen", "海皇": "Sea Emperor", "箭皇": "Arrow Emperor", "拳皇": "Fist Emperor", "沙皇": "Sand Emperor",
  "猎皇": "Hunt Emperor", "贤者": "Sage", "天使后": "Angel Queen", "花后": "Flower Queen",
};
const ANIMAL_EN: Record<string, string> = {
  "鹿": "Deer", "狮": "Lion", "龟": "Turtle", "龙": "Dragon", "狐": "Fox", "熊": "Bear", "鹤": "Crane", "虎": "Tiger",
  "蛇": "Serpent", "兔": "Rabbit", "象": "Elephant", "马": "Horse", "猫": "Cat", "蛙": "Frog", "鲸": "Whale",
  "蝶": "Butterfly", "羊": "Goat", "鹰": "Eagle", "蜂": "Bee", "狼": "Wolf", "雀": "Sparrow", "猴": "Monkey",
  "蟹": "Crab", "牛": "Bull", "蝎": "Scorpion", "蛟": "Flood Dragon", "蚌": "Clam", "鲨": "Shark", "螺": "Conch",
  "鱿": "Squid", "豚": "Dolphin", "鱼": "Fish", "鼠": "Mouse", "蝠": "Bat", "豹": "Leopard", "驼": "Camel",
  "鲤": "Koi", "鸢": "Kite", "犀": "Rhino", "翼龙": "Pterosaur", "鸦": "Crow", "凤": "Phoenix", "虫": "Beetle", "水母": "Jellyfish", "巨人": "Giant", "獭": "Otter", "雏凤": "Phoenix Chick", "冰凤": "Ice Phoenix", "岩龙": "Rock Dragon", "石灵": "Stone Spirit", "山神": "Mountain God", "甲虫": "Beetle", "蛟龙": "Flood Dragon", "驹": "Horse", "母后": "Jellyfish Queen", "冥凤": "Nether Phoenix",
};
const YOUNG_EN: Record<string, string> = {
  "鹿": "Fawn", "狮": "Cub", "龟": "Hatchling", "龙": "Whelp", "狐": "Kit", "熊": "Cub", "鹤": "Chick", "虎": "Cub",
  "蛇": "Hatchling", "兔": "Kit", "象": "Calf", "马": "Foal", "猫": "Kitten", "蛙": "Tadpole", "鲸": "Calf",
  "蝶": "Caterpillar", "羊": "Kid", "鹰": "Eaglet", "蜂": "Larva", "狼": "Pup", "雀": "Chick", "猴": "Cub",
  "蟹": "Crablet", "牛": "Calf", "蝎": "Scorpling", "蛟": "Whelp", "蚌": "Clamlet", "鲨": "Pup", "螺": "Conchlet",
  "鱿": "Squidlet", "豚": "Calf", "鱼": "Fry", "鼠": "Pup", "蝠": "Pup", "豹": "Cub", "驼": "Calf", "鲤": "Fry",
  "鸢": "Chick", "犀": "Calf", "翼龙": "Hatchling", "鸦": "Chick", "凤": "Chick", "虫": "Larva", "水母": "Polyp", "巨人": "Youngling", "獭": "Pup", "驹": "Foal",
};

/** 原 54 链三阶段英文名（下标 = chainId）。 */
export const ORIGINAL_NAMES_EN: [string, string, string][] = [
  ["Emberfox", "Crimson Spirit Fox", "Nine-Sun Celestial Fox"],
  ["Firemane Wolf", "Magma Warwolf", "Skyburn Demon Wolf"],
  ["Blazescale Whelp", "Flame Wyvern", "Flame Emperor Ancient Dragon"],
  ["Firefeather Sparrow", "Blazing Spirit Kite", "Undying Phoenix"],
  ["Bubbletide Dolphin", "Tidal Spirit Dolphin", "Ocean God Dolphin"],
  ["Bubble Fish", "Azure Koi", "Dragon-Gate Golden Koi"],
  ["Little Blue Whale", "Deep-Sea Giant Whale", "Sky-Swallowing Whale Emperor"],
  ["Ripple Serpent", "Jade-Scale Water Python", "Sea-Overturning Flood Dragon"],
  ["Sprout Deer", "Sylva Spirit Deer", "Myriad-Wood God Deer"],
  ["Windchime Flower", "Lily Fairy", "Flower God Queen"],
  ["Spore Mushroom", "Prism Fungus King", "World-Tree Mushroom Emperor"],
  ["Moss Bear", "Forest Giant Bear", "Ancient Forest Bear God"],
  ["Lightning Hamster", "Thunder War Mouse", "Sky-Thunder God Mouse"],
  ["Stormcloud Eagle", "Thunderbolt War Eagle", "Thunder God Eagle"],
  ["Sparklight Cat", "Thundermark Spirit Cat", "Violetbolt Cat God"],
  ["Electric Firefly", "Thunderlight Beetle", "Myriad-Thunder Insect Emperor"],
  ["Snowball Rabbit", "Frostmoon Spirit Rabbit", "Moon Palace Jade Rabbit"],
  ["Icecrystal Whelp", "Frostwing Wyvern", "Glacier Dragon Emperor"],
  ["Snowfield Bear", "Polar Ice Bear", "Permafrost Bear King"],
  ["Icescale Fish", "Aurora Ice Koi", "Dark-Ice Whale Shark"],
  ["Azurefeather Sparrow", "Gale Spirit Kite", "Nine-Heaven Wind Roc"],
  ["Windmane Horse", "Cloudstep Sky Horse", "Wind-Riding God Steed"],
  ["Windmark Butterfly", "Cyclone Spirit Butterfly", "Skymist Butterfly Queen"],
  ["Azuremist Serpent", "Cyclone Python", "Storm Flood Dragon"],
  ["Lightfeather Sparrow", "Dawn Phoenix Sparrow", "Sun God Bird"],
  ["Young Light Qilin", "Rainbow Qilin", "Seven-Color God Qilin"],
  ["Stardust Butterfly", "Starglow Spirit Butterfly", "Galaxy Butterfly Emperor"],
  ["Morninglight Deer", "Dawnlight Spirit Deer", "Holylight God Deer"],
  ["Shadowclaw Cat", "Nightveil Spirit Cat", "Nightfall Cat God"],
  ["Nether Bat", "Darknight Blood Bat", "Nether Bat Emperor"],
  ["Little Ghost", "Shadow Wraith", "Underworld Ghost King"],
  ["Shadow Wolf", "Darkmoon Demon Wolf", "Moon-Devouring Sky Wolf"],
  ["Bedrock Turtle", "Mountain Giant Turtle", "Mount Buzhou Turtle"],
  ["Little Stone Golem", "Boulder Giant", "Titan Mountain God"],
  ["Rockmark Serpent", "Giant Rock Python", "Mountain Rock Dragon"],
  ["Rockarmor Bear", "Earthsplit Giant Bear", "Earth Bear God"],
  ["Skyfire Phoenix Chick", "Skyfire Spirit Phoenix", "Skyfire God Phoenix"],
  ["Magmaheart Whelp", "Magmaheart Demon Dragon", "Magmaheart Demon Emperor"],
  ["Skyriver Whale Calf", "Skyriver Spirit Whale", "Skyriver God Whale"],
  ["Abyss-Sea Hatchling", "Abyss-Sea Demon Serpent", "Abyss-Sea Demon Lord"],
  ["World-Tree Sprout", "World-Tree Spirit", "World-Tree God"],
  ["Wither-Bloom Vine Serpent", "Wither-Bloom Demon Vine", "Wither-Bloom Demon Lord"],
  ["Nine-Heaven Roc Chick", "Nine-Heaven Thunder Roc", "Nine-Heaven Thunder Emperor"],
  ["Darkthunder Bat Pup", "Darkthunder Demon Bat", "Darkthunder Demon Lord"],
  ["Aurora Phoenix Chick", "Aurora Ice Phoenix", "Aurora Ice Emperor"],
  ["Nightfall Ice Wolf Pup", "Nightfall Ice Wolf", "Nightfall Ice Demon Lord"],
  ["Firmament Whelp", "Firmament Wind Dragon", "Firmament Dragon Emperor"],
  ["Skyrend Eaglet", "Skyrend Demon Eagle", "Skyrend Demon Lord"],
  ["Holylight Foal", "Holylight Sky Horse", "Holylight Sky Emperor"],
  ["Fallenlight Caterpillar", "Fallenlight Demon Butterfly", "Fallenlight Demon Lord"],
  ["Nethermoon Phoenix Chick", "Nethermoon Demon Phoenix", "Nethermoon Demon Emperor"],
  ["Twin Kitten", "Light-Dark Twin Cat", "Light-Dark Twin Emperor"],
  ["Skypillar Hatchling", "Skypillar God Turtle", "Skypillar God Emperor"],
  ["Heavenrend Bear Cub", "Heavenrend Demon Bear", "Heavenrend Demon Lord"],
];

const STEM_EN: Record<string, string> = {
  "焰尾": "Flametail", "熔火": "Magma", "炽鳞": "Blazescale", "火羽": "Firefeather", "澜泡": "Bubbletide",
  "碧波": "Azurewave", "水纹": "Ripple", "铃音": "Bellchime", "孢子": "Spore", "森野": "Forest",
  "踏云": "Cloudstep", "霜月": "Frostmoon", "青岚": "Azuremist", "彩虹": "Rainbow", "影爪": "Shadowclaw", "巨岩": "Giantrock",
  "裂地": "Earthsplit", "天火": "Skyfire", "天河": "Skyriver", "渊海": "Abyss-Sea", "世界树": "World-Tree",
  "枯荣": "Wither-Bloom", "九霄": "Nine-Heaven", "暗雷": "Darkthunder", "永夜冰": "Nightfall Ice",
  "苍穹": "Firmament", "裂空": "Skyrend", "堕光": "Fallenlight", "双生": "Twin", "天柱": "Skypillar", "裂天": "Heavenrend",
};
export const ULT_EN: Record<string, string> = {
  "九曜焚天": "Nine Suns Scorch Heaven", "焚天狼啸": "Skyburn Wolf Howl", "炎帝降临": "Flame Emperor Descends",
  "涅槃重生": "Nirvana Rebirth", "沧海无量": "Boundless Ocean", "鲤跃龙门": "Koi Leaps the Dragon Gate",
  "吞天巨浪": "Sky-Swallowing Giant Wave", "覆海翻江": "Overturn Seas and Rivers", "万木逢春": "Myriad Woods in Spring",
  "花神盛宴": "Flower God Feast", "世界树之怒": "Wrath of the World Tree", "古森咆哮": "Ancient Forest Roar",
  "天雷滚滚": "Rolling Sky Thunder", "雷神之怒": "Wrath of the Thunder God", "万雷天牢": "Myriad-Thunder Sky Prison",
  "虫皇雷狱": "Insect Emperor Thunder Prison", "广寒月华": "Moon Palace Radiance", "冰河世纪": "Ice Age",
  "永冻领域": "Permafrost Domain", "玄冰绝境": "Dark-Ice Desperation", "扶摇九天": "Soar to the Ninth Heaven",
  "御风而行": "Ride the Wind", "天岚之舞": "Skymist Dance", "风暴降临": "Storm Descends",
  "太阳审判": "Sun Judgment", "七彩神罚": "Seven-Color Divine Punishment", "银河倾泻": "Galaxy Downpour",
  "圣光普照": "Holylight Shines Everywhere", "永夜吞噬": "Nightfall Devours", "蝠皇尖啸": "Bat Emperor Screech",
  "冥界之门": "Gate of the Underworld", "噬月天罚": "Moon-Devouring Heavenly Punishment", "不周山倾": "Mount Buzhou Topples",
  "泰坦之怒": "Titan Wrath", "山岳崩塌": "Mountains Collapse", "大地咆哮": "Earth Roar",
  "天火燎原": "Skyfire Prairie Blaze", "熔心灭世": "Magmaheart Destroys the World", "天河倒灌": "Skyriver Floods Down",
  "渊海吞天": "Abyss-Sea Swallows Heaven", "万物生发": "All Things Grow", "枯荣轮回": "Wither-Bloom Cycle",
  "九霄雷罚": "Nine-Heaven Thunder Punishment", "暗雷天狱": "Darkthunder Sky Prison", "极光绝境": "Aurora Desperation",
  "永夜冰封": "Nightfall Freeze", "苍穹龙吟": "Firmament Dragon Song", "裂空绝杀": "Skyrend Killing Strike",
  "圣光天罚": "Holylight Heavenly Punishment", "堕光审判": "Fallenlight Judgment", "冥月吞日": "Nethermoon Swallows the Sun",
  "光暗同辉": "Light and Dark Shine Together", "天柱倾塌": "Skypillar Topples", "裂天一击": "Heavenrend Strike",
  // 扩充超杀词池
  "森罗万象": "Verdant Myriad", "万木朝宗": "Myriad Woods Homage", "花海葬礼": "Flower Sea Funeral",
  "春回大地": "Spring Returns to Earth", "焚天灭世": "Scorch Heaven, Destroy the World", "九曜天火": "Nine-Sun Skyfire",
  "熔心爆发": "Magmaheart Eruption", "涅槃真炎": "Nirvana True Flame", "万浪朝宗": "Myriad Waves Homage",
  "深渊吞天": "Abyss Swallows Heaven", "潮汐审判": "Tidal Judgment", "雷霆万钧": "Thunderous Might",
  "紫电天狱": "Violetbolt Sky Prison", "霜华天降": "Frostbloom Descent", "玄冰天狱": "Dark-Ice Sky Prison",
  "镇岳天崩": "Peakguard Sky Collapse", "黎明之光": "Light of Dawn", "暗月天罚": "Darkmoon Heavenly Punishment",
  "深渊降临": "Abyss Descends", "幽冥绝境": "Nether Desperation",
};

export const REGION_EN: Record<string, string> = {
  "青芽森林": "Verdant Sprout Forest", "迷雾沼泽": "Mist Swamp", "精灵王庭": "Spirit Royal Court",
  "熔火山脉": "Magmafire Mountains", "灰烬荒原": "Ashen Wastes", "澜沧海域": "Azure Ocean",
  "珊瑚浅滩": "Coral Shallows", "深海遗迹": "Deep-Sea Ruins", "雷鸣峡谷": "Thunder Canyon",
  "风暴高原": "Storm Plateau", "极光冰原": "Aurora Icefield", "雪山之巅": "Snowpeak Summit",
  "流风云海": "Zephyr Cloudsea", "磐岩荒漠": "Bedrock Desert", "绿洲古城": "Oasis Old City",
  "圣光高原": "Holylight Plateau", "幽冥深渊": "Nether Abyss", "亡者墓园": "Graveyard of the Dead",
  "明星圣殿": "Star Temple",
};
export const STAR_GROUP_EN: Record<string, string> = {
  "星穹五曜": "Five Radiants of the Starry Vault", "渊月五极": "Five Extremes of the Abyss Moon",
  "天命五圣": "Five Saints of Destiny", "逆命五魔": "Five Demons Against Fate",
  "苍穹五帝": "Five Emperors of the Firmament", "幽冥五君": "Five Lords of the Nether",
};
export const STAR_TITLE_EN: Record<string, string> = {
  "星穹帝君": "Starry Vault Emperor", "涅槃凰后": "Nirvana Phoenix Queen", "雷霆天师": "Thunder Heavenly Master",
  "疾风战神": "Gale War God", "广寒冰帝": "Moon Palace Ice Emperor", "渊月魔君": "Abyss Moon Demon Lord",
  "焚天龙帝": "Skyburn Dragon Emperor", "冥界鬼帝": "Underworld Ghost Emperor", "紫电天后": "Violetbolt Heavenly Queen",
  "沧海鲸皇": "Ocean Whale Emperor", "天火圣凰": "Skyfire Saint Phoenix", "天河圣鲸": "Skyriver Saint Whale",
  "世界树圣灵": "World-Tree Saint Spirit", "九霄雷圣": "Nine-Heaven Thunder Saint", "圣光天圣": "Holylight Heavenly Saint",
  "熔心魔帝": "Magmaheart Demon Emperor", "渊海魔君": "Abyss-Sea Demon Lord", "枯荣魔君": "Wither-Bloom Demon Lord",
  "暗雷魔君": "Darkthunder Demon Lord", "堕光魔君": "Fallenlight Demon Lord", "太阳神帝": "Sun God Emperor",
  "极光冰帝": "Aurora Ice Emperor", "苍穹龙帝": "Firmament Dragon Emperor", "天柱神帝": "Skypillar God Emperor",
  "光暗双生帝": "Light-Dark Twin Emperor", "永夜猫帝": "Nightfall Cat Emperor", "永夜冰魔君": "Nightfall Ice Demon Lord",
  "裂空魔君": "Skyrend Demon Lord", "裂天魔君": "Heavenrend Demon Lord", "冥月魔帝": "Nethermoon Demon Emperor",
};

const ALL_BASE_EN: Record<string, string> = { ...BASE2_EN, ...BASE_EN };
const BASE_KEYS = Object.keys(ALL_BASE_EN).sort((a, b) => b.length - a.length);
function splitBase(name: string): [string, string] | null {
  for (const base of BASE_KEYS) {
    if (name.startsWith(base) && name.length > base.length) return [base, name.slice(base.length)];
  }
  return null;
}

/** 明星成长期/超级进化与初始超级进化新形态英文名（键 = chainId-stage）。 */
const NEW_FORM_EN: Record<string, string> = {
  "25-1": "Streamlight Qilin", "25-3": "Rainbow Sky Qilin", "3-1": "Crimsonfeather Spirit Sparrow", "3-3": "Blazing Fire Phoenix",
  "13-1": "Stormcloud War Eagle", "13-3": "Sky-Thunder God Eagle", "21-1": "Windstep Spirit Foal", "21-3": "Wind-Riding Sky Horse",
  "17-1": "Icewing Young Dragon", "17-3": "Frostwing Dragon King", "31-1": "Darkmoon Shadow Wolf", "31-3": "Moon-Devouring Demon Wolf",
  "2-1": "Blazescale Wyvern", "2-3": "Blazing Ancient Dragon", "30-1": "Shadow Wraithling", "30-3": "Underworld Ghost General",
  "14-1": "Violetbolt Spirit Cat", "14-3": "Thundermark Cat King", "6-1": "Deep-Sea Spirit Whale", "6-3": "Sea-Swallowing Whale King",
  "36-1": "Skyfire Feather Phoenix", "36-3": "Skyfire Holy Phoenix", "38-1": "Star-River Whale Calf", "38-3": "Skyriver Whale Emperor",
  "40-1": "World-Tree Sapling", "40-3": "World-Tree Holy Spirit", "42-1": "Stormcloud Roc Chick", "42-3": "Nine-Heaven Thunder Emperor Roc",
  "48-1": "Holylight Spirit Foal", "48-3": "Holylight Sky Lord", "37-1": "Magmascale Young Dragon", "37-3": "Magmaheart Demon Emperor Dragon",
  "39-1": "Abyss-Scale Demon Serpent", "39-3": "Abyss-Sea Demon Emperor Serpent", "41-1": "Wither-Bloom Spirit Vine", "41-3": "Wither-Bloom Demon Emperor",
  "43-1": "Darkthunder Spirit Bat", "43-3": "Darkthunder Demon Emperor Bat", "49-1": "Fallenlight Spirit Butterfly", "49-3": "Fallenlight Demon Emperor Butterfly",
  "24-1": "Dawnlight Spirit Sparrow", "24-3": "Radiant Sun God Sparrow", "44-1": "Aurora Spirit Phoenix", "44-3": "Aurora Ice Emperor Phoenix",
  "46-1": "Azure-Scale Young Dragon", "46-3": "Firmament Dragon Emperor Wyrm", "52-1": "Skypillar Spirit Turtle", "52-3": "Skypillar Turtle Emperor",
  "51-1": "Twin Spirit Cat", "51-3": "Light-Dark Twin Emperor Cat", "28-1": "Nightshadow Spirit Cat", "28-3": "Nightfall Cat Emperor",
  "45-1": "Nightfall Ice Spirit Wolf", "45-3": "Nightfall Ice Demon Emperor Wolf", "47-1": "Skyrend Spirit Eagle", "47-3": "Skyrend Demon Emperor Eagle",
  "53-1": "Heavenrend Spirit Bear", "53-3": "Heavenrend Demon Emperor Bear", "50-1": "Nethermoon Spirit Phoenix", "50-3": "Nethermoon Demon Emperor Phoenix",
  "0-2": "Crimson Sky Fox", "4-2": "Tidal Sky Dolphin", "8-2": "Sylva Sky Deer",
};

/** 任意精灵形态的英文名（全形态覆盖）。 */
export function englishName(sp: Species): string {
  if (sp.id >= 10000) {
    const head = ALL_BASE_EN[sp.name.slice(0, 2)] ?? "Fusion";
    const core = ALL_BASE_EN[sp.name.slice(2, 4)] ?? ANIMAL_EN[sp.name.slice(2, 4)] ?? "";
    return `${head}${core ? ` ${core}` : ""} Fusion ${sp.name.endsWith("帝") ? "Emperor" : "King"}`;
  }
  if (sp.isNewForm && NEW_FORM_EN[`${sp.chainId}-${sp.stage}`]) return NEW_FORM_EN[`${sp.chainId}-${sp.stage}`]!;
  if (sp.chainId < 54) return ORIGINAL_NAMES_EN[sp.chainId]?.[sp.storyStage] ?? sp.name;
  const name = sp.name;
  if (sp.humanoid) {
    if (sp.stage === 0 && name.startsWith("小")) {
      const base = name.slice(1);
      return `Little ${ALL_BASE_EN[base] ?? base}`;
    }
    const parts = splitBase(name);
    if (parts) {
      const [base, rest] = parts;
      const title = TITLE_MID_EN[rest] ?? TITLE_TOP_EN[rest];
      if (title) return `${ALL_BASE_EN[base]} ${title}`;
    }
  } else {
    const parts = splitBase(name);
    if (parts) {
      const [base, rest] = parts;
      if (rest.startsWith("幼")) {
        const animal = rest.slice(1);
        return `${ALL_BASE_EN[base]} ${YOUNG_EN[animal] ?? ANIMAL_EN[animal] ?? animal}`;
      }
      const topMatch = rest.match(/^(.*?)(王|皇|后)$/);
      if (topMatch && ANIMAL_EN[topMatch[1]!]) {
        const rank = topMatch[2] === "王" ? "King" : topMatch[2] === "皇" ? "Emperor" : "Queen";
        return `${ALL_BASE_EN[base]} ${ANIMAL_EN[topMatch[1]!]} ${rank}`;
      }
      if (rest.endsWith("尊") && ANIMAL_EN[rest.slice(0, -1)]) return `${ALL_BASE_EN[base]} ${ANIMAL_EN[rest.slice(0, -1)]} Venerable`;
      if (ANIMAL_EN[rest]) return `${ALL_BASE_EN[base]} ${ANIMAL_EN[rest]}`;
    }
  }
  return name;
}

/** 技能英文名：词根 + 冲击/连击/爆发，或超杀名。 */
export function englishSkill(skill: string): string {
  for (const [suffix, en] of [["冲击", "Strike"], ["连击", "Combo"], ["爆发", "Burst"]] as const) {
    if (skill.endsWith(suffix)) {
      const stem = skill.slice(0, -suffix.length);
      const stemEn = STEM_EN[stem] ?? BASE_EN[stem];
      if (stemEn) return `${stemEn} ${en}`;
    }
  }
  if (ULT_EN[skill]) return ULT_EN[skill];
  const parts = splitBase(skill);
  if (parts && ULT_EN[parts[1]]) return `${BASE_EN[parts[0]]}: ${ULT_EN[parts[1]]}`;
  return skill;
}
