import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { offlineApi } from "./api";
import { ELEMENTS, ELEMENT_IDS, FUSION_DUO_COUNT, chainFinalOf, FUSION_RECIPES, FUSION_TRIO_COUNT, LEGACY_ID_MAP, REGIONS, RARITY_LABEL, SPECIES, STAGE_ART_CHAINS, STARTER_IDS, STAGES, TOTAL_CHAINS, chainOf, elementMult, fusionRecipeOfSpecies, habitatName, powerOf, regionChains, regionLegends, regionPool, regionRarePool, subAreaPool, subAreasOf, speciesById, stageRewards, statsAt, type ElementId, type FusionRecipe, type Stage } from "./game/data";
import { COMBOS, COMBO_COOLDOWN_ROUNDS, COMBO_DUO, COMBO_FIVE, COMBO_TRIO, comboStatus, combosOfChain, matchCombo, type ComboDef, type ComboMember } from "./game/combos";
import { SpiritArt, titledName } from "./game/SpiritArt";
import continentImg from "./assets/continent.webp";
import starPosterImg from "./assets/starposter.webp";
import arenaImg from "./assets/arena.webp";
import worldMapImg from "./assets/worldmap-v150.webp";
import itemsSheet from "./assets/items.webp";
import treasureSheet from "./assets/items-treasure.webp";
import outfitSheet from "./assets/outfit-sheet.webp";
import npcProfSheet from "./assets/npc-prof-sheet.webp";
import elementStatusSheet from "./assets/element-status-sheet.webp";
import wearHatCap from "./assets/wear-hat-cap.webp";
import wearHatCrown from "./assets/wear-hat-crown.webp";
import wearHatWig from "./assets/wear-hat-wig.webp";
import wearHatWizard from "./assets/wear-hat-wizard.webp";
import wearEyesSun from "./assets/wear-eyes-sun.webp";
import wearEyesStar from "./assets/wear-eyes-star.webp";
import wearTopHoodie from "./assets/wear-top-hoodie.webp";
import wearTopArmor from "./assets/wear-top-armor.webp";
import wearTopDress from "./assets/wear-top-dress.webp";
import wearBottomJeans from "./assets/wear-bottom-jeans.webp";
import wearBottomSkirt from "./assets/wear-bottom-skirt.webp";
import wearShoesRun from "./assets/wear-shoes-run.webp";
import wearShoesBoots from "./assets/wear-shoes-boots.webp";
import wearBoardSkate from "./assets/wear-board-skate.webp";
import wearBoardSurf from "./assets/wear-board-surf.webp";
import wearBoardWings from "./assets/wear-board-wings.webp";
import wearHatCat from "./assets/wear-hat-cat.webp";
import wearHatKnight from "./assets/wear-hat-knight.webp";
import wearHatSilverwig from "./assets/wear-hat-silverwig.webp";
import wearHatWitch from "./assets/wear-hat-witch.webp";
import wearEyesRound from "./assets/wear-eyes-round.webp";
import wearEyesGoggles from "./assets/wear-eyes-goggles.webp";
import wearTopKnight from "./assets/wear-top-knight.webp";
import wearTopMage from "./assets/wear-top-mage.webp";
import wearTopKimono from "./assets/wear-top-kimono.webp";
import wearTopSailor from "./assets/wear-top-sailor.webp";
import wearBottomBlack from "./assets/wear-bottom-black.webp";
import wearBottomPlaidskirt from "./assets/wear-bottom-plaidskirt.webp";
import wearShoesCanvas from "./assets/wear-shoes-canvas.webp";
import wearShoesCrystal from "./assets/wear-shoes-crystal.webp";
import wearBoardFlame from "./assets/wear-board-flame.webp";
import wearBoardDragon from "./assets/wear-board-dragon.webp";
import wearHatIcecrown from "./assets/wear-hat-icecrown.webp";
import wearHatFlamehelm from "./assets/wear-hat-flamehelm.webp";
import wearHatSakura from "./assets/wear-hat-sakura.webp";
import wearHatPirate from "./assets/wear-hat-pirate.webp";
import wearEyesHeart from "./assets/wear-eyes-heart.webp";
import wearEyesMonocle from "./assets/wear-eyes-monocle.webp";
import wearTopIcegown from "./assets/wear-top-icegown.webp";
import wearTopLava from "./assets/wear-top-lava.webp";
import wearTopPirate from "./assets/wear-top-pirate.webp";
import wearTopPanda from "./assets/wear-top-panda.webp";
import wearBottomIceskirt from "./assets/wear-bottom-iceskirt.webp";
import wearBottomPlaidpants from "./assets/wear-bottom-plaidpants.webp";
import wearShoesSnow from "./assets/wear-shoes-snow.webp";
import wearShoesFlameboots from "./assets/wear-shoes-flameboots.webp";
import wearBoardIce from "./assets/wear-board-ice.webp";
import wearBoardButterfly from "./assets/wear-board-butterfly.webp";
import trainerAsiaBoy from "./assets/trainer-asia-boy.webp";
import trainerAsiaBoyFair from "./assets/trainer-asia-boy-fair.webp";
import trainerAsiaBoyWheat from "./assets/trainer-asia-boy-wheat.webp";
import trainerAsiaBoyDeep from "./assets/trainer-asia-boy-deep.webp";
import trainerAsiaGirl from "./assets/trainer-asia-girl.webp";
import trainerAsiaGirlFair from "./assets/trainer-asia-girl-fair.webp";
import trainerAsiaGirlWheat from "./assets/trainer-asia-girl-wheat.webp";
import trainerAsiaGirlDeep from "./assets/trainer-asia-girl-deep.webp";
import trainerEuroBoy from "./assets/trainer-euro-boy.webp";
import trainerEuroBoyFair from "./assets/trainer-euro-boy-fair.webp";
import trainerEuroBoyWheat from "./assets/trainer-euro-boy-wheat.webp";
import trainerEuroBoyDeep from "./assets/trainer-euro-boy-deep.webp";
import trainerEuroGirl from "./assets/trainer-euro-girl.webp";
import trainerEuroGirlFair from "./assets/trainer-euro-girl-fair.webp";
import trainerEuroGirlWheat from "./assets/trainer-euro-girl-wheat.webp";
import trainerEuroGirlDeep from "./assets/trainer-euro-girl-deep.webp";
import arenaBadge0 from "./assets/arena-badge-0.webp";
import arenaBadge1 from "./assets/arena-badge-1.webp";
import arenaBadge2 from "./assets/arena-badge-2.webp";
import arenaBadge3 from "./assets/arena-badge-3.webp";
import arenaBadge4 from "./assets/arena-badge-4.webp";
import arenaBadge5 from "./assets/arena-badge-5.webp";
import arenaBadge6 from "./assets/arena-badge-6.webp";
import arenaBadge7 from "./assets/arena-badge-7.webp";
import fitBoardButterfly from "./assets/wearfit-board-butterfly.webp";
import fitBoardDragon from "./assets/wearfit-board-dragon.webp";
import fitBoardFlame from "./assets/wearfit-board-flame.webp";
import fitBoardIce from "./assets/wearfit-board-ice.webp";
import fitBoardSkate from "./assets/wearfit-board-skate.webp";
import fitBoardSurf from "./assets/wearfit-board-surf.webp";
import fitBoardWings from "./assets/wearfit-board-wings.webp";
import fitBottomBlack from "./assets/wearfit-bottom-black.webp";
import fitBottomIceskirt from "./assets/wearfit-bottom-iceskirt.webp";
import fitBottomJeans from "./assets/wearfit-bottom-jeans.webp";
import fitBottomPlaidpants from "./assets/wearfit-bottom-plaidpants.webp";
import fitBottomPlaidskirt from "./assets/wearfit-bottom-plaidskirt.webp";
import fitBottomSkirt from "./assets/wearfit-bottom-skirt.webp";
import fitEyesGoggles from "./assets/wearfit-eyes-goggles.webp";
import fitEyesHeart from "./assets/wearfit-eyes-heart.webp";
import fitEyesMonocle from "./assets/wearfit-eyes-monocle.webp";
import fitEyesRound from "./assets/wearfit-eyes-round.webp";
import fitEyesStar from "./assets/wearfit-eyes-star.webp";
import fitEyesSun from "./assets/wearfit-eyes-sun.webp";
import fitHatCap from "./assets/wearfit-hat-cap.webp";
import fitHatCat from "./assets/wearfit-hat-cat.webp";
import fitHatCrown from "./assets/wearfit-hat-crown.webp";
import fitHatFlamehelm from "./assets/wearfit-hat-flamehelm.webp";
import fitHatIcecrown from "./assets/wearfit-hat-icecrown.webp";
import fitHatKnight from "./assets/wearfit-hat-knight.webp";
import fitHatPirate from "./assets/wearfit-hat-pirate.webp";
import fitHatSakura from "./assets/wearfit-hat-sakura.webp";
import fitHatSilverwig from "./assets/wearfit-hat-silverwig.webp";
import fitHatWig from "./assets/wearfit-hat-wig.webp";
import fitHatWitch from "./assets/wearfit-hat-witch.webp";
import fitHatWizard from "./assets/wearfit-hat-wizard.webp";
import fitShoesBoots from "./assets/wearfit-shoes-boots.webp";
import fitShoesCanvas from "./assets/wearfit-shoes-canvas.webp";
import fitShoesCrystal from "./assets/wearfit-shoes-crystal.webp";
import fitShoesFlameboots from "./assets/wearfit-shoes-flameboots.webp";
import fitShoesRun from "./assets/wearfit-shoes-run.webp";
import fitShoesSnow from "./assets/wearfit-shoes-snow.webp";
import fitTopArmor from "./assets/wearfit-top-armor.webp";
import fitTopDress from "./assets/wearfit-top-dress.webp";
import fitTopHoodie from "./assets/wearfit-top-hoodie.webp";
import fitTopIcegown from "./assets/wearfit-top-icegown.webp";
import fitTopKimono from "./assets/wearfit-top-kimono.webp";
import fitTopKnight from "./assets/wearfit-top-knight.webp";
import fitTopLava from "./assets/wearfit-top-lava.webp";
import fitTopMage from "./assets/wearfit-top-mage.webp";
import fitTopPanda from "./assets/wearfit-top-panda.webp";
import fitTopPirate from "./assets/wearfit-top-pirate.webp";
import fitTopSailor from "./assets/wearfit-top-sailor.webp";
import hairFrontAsiaBoy from "./assets/hairfront-asia-boy.webp";
import handsAsiaBoyNatural from "./assets/hands-asia-boy-natural.webp";
import handsAsiaBoyFair from "./assets/hands-asia-boy-fair.webp";
import handsAsiaBoyWheat from "./assets/hands-asia-boy-wheat.webp";
import handsAsiaBoyDeep from "./assets/hands-asia-boy-deep.webp";
import hairFrontAsiaGirl from "./assets/hairfront-asia-girl.webp";
import handsAsiaGirlNatural from "./assets/hands-asia-girl-natural.webp";
import handsAsiaGirlFair from "./assets/hands-asia-girl-fair.webp";
import handsAsiaGirlWheat from "./assets/hands-asia-girl-wheat.webp";
import handsAsiaGirlDeep from "./assets/hands-asia-girl-deep.webp";
import hairFrontEuroBoy from "./assets/hairfront-euro-boy.webp";
import handsEuroBoyNatural from "./assets/hands-euro-boy-natural.webp";
import handsEuroBoyFair from "./assets/hands-euro-boy-fair.webp";
import handsEuroBoyWheat from "./assets/hands-euro-boy-wheat.webp";
import handsEuroBoyDeep from "./assets/hands-euro-boy-deep.webp";
import hairFrontEuroGirl from "./assets/hairfront-euro-girl.webp";
import handsEuroGirlNatural from "./assets/hands-euro-girl-natural.webp";
import handsEuroGirlFair from "./assets/hands-euro-girl-fair.webp";
import handsEuroGirlWheat from "./assets/hands-euro-girl-wheat.webp";
import handsEuroGirlDeep from "./assets/hands-euro-girl-deep.webp";
import furnBed from "./assets/furn-bed.webp";
import furnRug from "./assets/furn-rug.webp";
import furnLamp from "./assets/furn-lamp.webp";
import furnGarden from "./assets/furn-garden.webp";
import furnGym from "./assets/furn-gym.webp";
import furnOnsen from "./assets/furn-onsen.webp";
import furnFountain from "./assets/furn-fountain.webp";
import furnTreehouse from "./assets/furn-treehouse.webp";
import furnObservatory from "./assets/furn-observatory.webp";
import furnPalace from "./assets/furn-palace.webp";
import starTierContemporary from "./assets/star-tier-contemporary.webp";
import starTierAncient from "./assets/star-tier-ancient.webp";
import starTierSupreme from "./assets/star-tier-supreme.webp";
import bgForest from "./assets/bg-forest.webp";
import bgVolcano from "./assets/bg-volcano.webp";
import bgLake from "./assets/bg-lake.webp";
import bgThunder from "./assets/bg-thunder.webp";
import bgSnow from "./assets/bg-snow.webp";
import bgSky from "./assets/bg-sky.webp";
import bgDesert from "./assets/bg-desert.webp";
import bgLight from "./assets/bg-light.webp";
import bgAbyss from "./assets/bg-abyss.webp";
import bgCanyon from "./assets/bg-canyon.webp";
import bgColosseum from "./assets/bg-colosseum.webp";
import bgAltar from "./assets/bg-altar.webp";
import bgCavern from "./assets/bg-cavern.webp";
import { BONDS, CP_PAIRS, MECHANIC_INFO, PERSONALITY, PROFESSION_IDS, PROFESSION_INFO, STAR_GROUP_A_NAME, STAR_GROUP_B_NAME, STAR_TITLES_A, STAR_TITLES_B, STAR_TITLES_C, STAR_TITLES_D, STAR_TITLES_E, STAR_TITLES_F, bondOfChain, heroCondCount, heroSkillOf, mechanicOf, professionOf, storyOf, type BondGroup, type Profession } from "./game/lore";
import { STAR_CHAINS, STAR_CHAINS_A, STAR_CHAINS_B, STAR_CHAINS_C, STAR_CHAINS_D, STAR_CHAINS_E, STAR_CHAINS_F } from "./game/data";
import { STAR_BG } from "./game/starbg";
import { getLang, initialLang, installTranslator, regionMatchesQuery, setLang as setGlobalLang, speciesMatchesQuery, type Lang } from "./game/i18n";

const STAR_CHAIN_IDS = new Set(STAR_CHAINS);
const STAR_GROUPS = [
  { name: "星穹五曜", chains: STAR_CHAINS_A },
  { name: "渊月五极", chains: STAR_CHAINS_B },
  { name: "天命五圣", chains: STAR_CHAINS_C },
  { name: "逆命五魔", chains: STAR_CHAINS_D },
  { name: "苍穹五帝", chains: STAR_CHAINS_E },
  { name: "幽冥五君", chains: STAR_CHAINS_F },
];

/* ---------------- 类型与存档 ---------------- */
interface Owned { uid: string; speciesId: number; level: number; exp: number; star: number; affection: number; talent: "atk" | "def" | "spd" | null; rune: number; nature?: string; iv?: number; branch?: "A" | "B"; fusion?: number; shiny?: boolean; saint?: boolean; }
interface GameState {
  trainer: string;
  playerLevel: number; playerExp: number;
  gold: number; gems: number; energy: number; lastEnergyAt: number;
  /** 体力无限标记：仅特定存档拥有，新存档默认无（体力正常上限/恢复/消耗） */
  energyInfinite?: boolean;
  owned: Owned[]; team: (string | null)[];
  cleared: string[]; dexCaught: number[]; dexSeen: number[];
  bag: { ball: number; superBall: number; legendBall: number; candy: number; stone: number; potion: number; shards: number; gift: number; saintStone: number };
  daily: { date: string; battles: number; wins: number; captures: number; claimed: string[]; signed: boolean };
  achievementsClaimed: string[];
  totalBattles: number; totalCaptures: number; totalEvolves: number;
  clearedStars: Record<string, number>;
  followUid: string | null;
  towerFloor: number; arenaPoints: number;
  dispatch: { uid: string; at: number } | null;
  houseGiftDate: string; exploreDate: string; themeClaimDate: string; capturePity: number;
  exploreChain: number; chestClaims: Record<string, string>;
  /** 随身背包：只有背包里的精灵能上阵；其余都在家园仓库。 */
  backpack: string[]; backpackCap: number;
  locked: string[];
  presets: { name: string; team: (string | null)[]; backpack: string[] }[];
  /** 传说碎片：按进化链计，集齐 12 枚召唤传说试炼。 */
  legendShards: Record<string, number>;
  dexMilestones: string[]; shinyDex: number[];
  egg: { speciesId: number; nature: string; iv: number; hatchAt: number } | null;
  /** 显示语言（中英切换，只影响显示层，不影响进度）。 */
  lang?: Lang;
  /** 系别专用捕捉球数量（按系别）。 */
  typeBalls: Record<string, number>;
  /** 明星信物/碎片（按链），试炼通关记录。 */
  starTokens: Record<string, number>; starShards: Record<string, number>; starTrial: number[];
  /** 四天王进度 0-5（5=冠军已击败）。 */
  eliteCleared: number;
  questClaimed: string[]; tradeDate: Record<string, string>;
  /** 明星进化试炼通关（"chain-stage"）。 */
  evoTrial: string[];
  vipPoints: number; vipGiftDate: string;
  settings: { speed: number; reduceFx: boolean; perfMode?: "auto" | "smooth" | "quality" };
  guideSeen: boolean;
  /** v1.5.0 训练场（最多5只仓库精灵）/ 家园家具与背景 / 离线结算时间戳 */
  training: string[]; furniture: string[]; homeBg: string; ownedBgs: string[]; homeSettleAt: number; titleTier: number; interact: { date: string; count: number; mood: number }; outfit: Record<string, string>; ownedOutfit: string[];
  /** v1.5.4 竞技场段位淘汰赛 */
  arena: ArenaState;
  /** v1.5.8 家园房间家具自由摆放位置（百分比坐标） */
  furniturePos: Record<string, { x: number; y: number }>;
  /** v1.5.8 主线故事：当前章节(地区序号,18=完结) / 已领取任务 / 已读对话 */
  story: { chapter: number; claimed: string[]; seen: string[] };
  /** v1.5.8 试炼塔本地纪录与每日扫荡 */
  towerBest: number; towerSweepDate: string;
}
type Tab = "home" | "map" | "team" | "spirits" | "stars" | "town";

const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
/* v1.5.8 体力正常化：上限120，每5分钟恢复1点；地区关卡6/守护者8/野外4/副本10/试炼塔6，
   竞技场/称号/明星挑战不耗体力。仅带 energyInfinite 标记的存档无限体力。 */
const ENERGY_MAX = 120;
const ENERGY_REGEN_MS = 5 * 60 * 1000;
const energyCostOf = (stage: Stage): number => {
  if (stage.energy > 0) return stage.energy;
  if (stage.id.startsWith("wild-")) return 4;
  if (stage.id.startsWith("tower-")) return 6;
  if (STAGES.some((x) => x.id === stage.id)) return stage.isBoss ? 8 : 6;
  return 0;
};
const regenEnergy = (g: GameState, now = Date.now()): GameState => {
  if (g.energyInfinite || g.energy >= ENERGY_MAX) return { ...g, lastEnergyAt: now };
  const gained = Math.floor((now - (g.lastEnergyAt || now)) / ENERGY_REGEN_MS);
  if (gained <= 0) return g;
  return { ...g, energy: Math.min(ENERGY_MAX, g.energy + gained), lastEnergyAt: (g.lastEnergyAt || now) + gained * ENERGY_REGEN_MS };
};
const uid = () => Math.random().toString(36).slice(2, 10);
/* v1.5.0 升级节奏重标：经验需求提高，50 后陡增，圣阶 100-150 终局长线 */
const expNeed = (level: number) => Math.round(
  36 + level * 26
  + (level > 50 ? Math.pow(level - 50, 1.6) * 9 : 0)
  + (level > 100 ? Math.pow(level - 100, 1.7) * 26 : 0));
const levelCapOf = (o: Owned) => (o.saint ? 150 : 100);
/* v1.5.0 大数字千分位：血量/伤害/战力等 ×100 后统一格式化显示 */
const fmtN = (n: number) => Math.round(n).toLocaleString("en-US");
const playerExpNeed = (level: number) => Math.round(60 + level * 45 + Math.pow(level, 1.5) * 2);
/* 训练师称号：每10级一档，称号增益全队生效（攻击/生命/速度/经验/捕捉率梯度递增） */
const TRAINER_TITLES = ["见习训练师", "精灵训练师", "精英训练师", "道馆挑战者", "地区新星", "道馆馆主级", "地区冠军", "精灵大师", "传说训练师", "星穹守护者", "圣阶训练师"];
const trainerBuffOf = (level: number, titleTier = 0) => {
  const t = Math.min(10, Math.max(0, titleTier));
  const lv = Math.min(100, Math.max(1, level));
  return { tier: t,
    atkPct: Math.round((t * 2 + lv * 0.2) * 10) / 10,
    hpPct: Math.round((t * 2 + lv * 0.2) * 10) / 10,
    spdPct: Math.round((t * 1 + lv * 0.1) * 10) / 10,
    expPct: Math.round((t * 3 + lv * 0.1) * 10) / 10,
    capturePct: Math.round((t * 1 + lv * 0.05) * 10) / 10 };
};
const titleStageOf = (tier: number): Stage & { poolIds: number[] } => ({
  id: `title-${tier}`, region: REGIONS[16]!, regionIndex: 16, index: 2, globalIndex: 99,
  name: `称号副本 · ${TRAINER_TITLES[tier]}试炼`, isBoss: true,
  level: tier * 10 + 3, teamSize: Math.min(7, 4 + tier), energy: 0,
  recommendPower: Math.round(powerOf(SPECIES[10]!, tier * 10 + 3) * Math.min(7, 4 + tier) * 0.72),
  poolIds: SPECIES.filter((x) => x.isFinal && x.rarity >= 4).slice(tier * 3, tier * 3 + 7).map((x) => x.id),
});
/* v1.5.8 称号试炼首通奖励（预览与发放共用同一常量，保证一致） */
const titleRewardOf = (tier: number) => ({
  gold: 1000 * tier, gems: 10 * tier, candy: 5 * tier,
  stone: tier >= 5 ? 1 : 0, saintStone: tier >= 8 ? 1 : 0, legendBall: tier >= 10 ? 1 : 0,
});
/* v1.5.8 日常副本奖励梯度（预览与结算共用） */
const DUNGEON_TIERS = [
  { diff: "普通", lv: 18, size: 4, gold: 120, candy: 2, shards: 0 },
  { diff: "困难", lv: 45, size: 5, gold: 420, candy: 5, shards: 8 },
  { diff: "噩梦", lv: 75, size: 6, gold: 1100, candy: 10, shards: 20 },
  { diff: "圣阶", lv: 110, size: 7, gold: 2600, candy: 18, shards: 40 },
] as const;
/* v1.5.8 试炼塔守关阵容：按层确定性轮换高稀有终局精灵，预览与实战一致 */
const towerPoolOf = (floor: number): number[] => {
  const pool = SPECIES.filter((x) => x.isFinal && x.rarity >= 4 && x.id < 10000);
  const size = Math.min(7, 3 + Math.floor(floor / 2));
  return Array.from({ length: size }, (_, i) => pool[(floor * 7 + i * 13) % pool.length]!.id);
};
const towerStageOf = (floor: number): Stage & { poolIds: number[] } => ({
  id: `tower-${floor}`, region: REGIONS[16]!, regionIndex: 16, index: 0, globalIndex: 99,
  name: `试炼塔第${floor}层`, isBoss: floor % 10 === 0, level: 6 + floor * 2,
  teamSize: Math.min(7, 3 + Math.floor(floor / 2)), energy: 0,
  recommendPower: Math.round(powerOf(SPECIES[10]!, 6 + floor * 2) * Math.min(7, 3 + Math.floor(floor / 2)) * 0.62),
  poolIds: towerPoolOf(floor),
});
/* ---------------- v1.5.8 主线故事模式 ----------------
   雾蚀教团在各地抽取「星核」妄图唤醒沉睡的蚀月魔神；主角随地区推进逐章追查，
   每章三任务（探查→深入→守护者决战）复用真实进度判定，明星团在各章留下伏笔。 */
const STORY_NPCS = ["林间向导·青禾", "沼泽医师·雾岚", "王庭侍女·花铃", "熔火铁匠·岩锤", "荒原拾荒者·灰烬", "海域船长·澜歌", "浅滩渔女·珊瑚", "深海学者·渊博", "峡谷电工·雷子", "高原牧人·风铃", "冰原猎手·雪原", "雪峰守望者·极光", "云海信使·流风", "荒漠考古家·沙语", "绿洲商人·泉眼", "高原祭司·晨光", "深渊守夜人·夜枭", "墓园守墓人·终章"];
const STORY_LINES: { intro: string; villain: string; star: string }[] = [
  { intro: "青芽森林的芽芽鹿最近总往林子深处躲——昨晚有紫雾从古树洞里冒出来，芽尖都蔫了。", villain: "雾蚀教团的黑袍人昨夜来过，说要取走森林的「星核」。", star: "古树年轮里刻着七彩的纹路，像极了传说中七彩神麒麟的足迹。" },
  { intro: "迷雾沼泽的雾比往年浓了三倍，幽光沼心的水位一夜涨了半尺。", villain: "教团的人在沉船残骸里布了阵，雾就是从那里漫出来的。", star: "雾里偶尔传来狼嚎——噬月天狼只在大事发生前才会靠近人间。" },
  { intro: "精灵王庭的花瓣雨停了。世界树的根须在发抖，王庭回廊夜夜有哭声。", villain: "教团想借世界树的根须抽取整片大陆的星核之力。", star: "王庭壁画上，星穹五曜与渊月五极曾并肩守护世界树。" },
  { intro: "熔火山脉的熔岩河改道了，火山口的温度高得不正常。", villain: "黑袍人在黑曜石林立了祭坛，熔岩正被引向祭坛中心。", star: "山腹深处传来龙吟——炎帝古龙在警告什么。" },
  { intro: "灰烬荒原的余烬里长出了黑色的花，拾荒者们都不敢靠近焦土裂谷。", villain: "教团在灰烬哨塔顶层藏了东西，夜里有紫光闪烁。", star: "黑花只在熔心魔帝的传说里出现过：魔帝苏醒，焦土开花。" },
  { intro: "澜沧海域的潮汐乱了，澜泡豚群整夜围着灯塔礁打转。", villain: "教团的船在沉船湾抛锚三天，没人见过他们上岸。", star: "海底传来鲸歌的变调——天河神鲸在不安。" },
  { intro: "珊瑚浅滩的珊瑚一夜褪色，潮汐池里浮着紫色的泡沫。", villain: "有人在珊瑚花园底下埋了雾蚀晶簇，正在污染整片浅滩。", star: "褪色的珊瑚拼出了一个图案，像御风神驹的蹄印。" },
  { intro: "沉没广场的古城宝库被打开了，封印的石门碎成了粉末。", villain: "教团取走了宝库深处的星核碎片，鲸落之地的水都变黑了。", star: "古城壁画记载：渊海魔君曾在此与蚀月魔神大战。" },
  { intro: "雷鸣峡谷的雷云三天没散，充电山顶的闪电仓鼠全躲起来了。", villain: "教团在避雷石林引雷布阵，想用天雷劈开星核封印。", star: "雷声里夹着鹰啸，九霄雷帝的羽翼在云层上投下影子。" },
  { intro: "风暴高原的风暴眼停在雷羽崖上空不动了，牧群整夜惊叫。", villain: "风暴眼中心悬着教团的祭坛，他们在等月圆之夜。", star: "疾风草原的草倒向同一个方向——苍穹龙帝在云端注视。" },
  { intro: "极光冰原的极光变成了紫色，冰晶湖的冰面下有东西在动。", villain: "教团在冰宫遗迹里融冰，冰层下封着的星核快露出来了。", star: "极光冰凰的尾羽扫过雪原，紫光退了半分。" },
  { intro: "雪山之巅的雪莲一夜全开了，云海绝壁上有黑色的脚印。", villain: "脚印通向极光天台，教团的旗子插在天台正中。", star: "永夜冰魔君的爪印与黑脚印并行——它在跟踪教团。" },
  { intro: "流风云海的浮空岛开始下沉，星桥的桥面出现了裂纹。", villain: "教团抽走了星桥的星核，浮空岛群的平衡正在崩坏。", star: "裂空魔君撕开的空间裂缝里，漏出了教团祭坛的气息。" },
  { intro: "磐岩荒漠的沙暴眼三天不散，黄沙遗迹的石门自己打开了。", villain: "教团在化石谷挖到了远古星核，沙暴是星核失控的征兆。", star: "沙丘下传来沉闷的吼声，裂天魔君在警告闯入者。" },
  { intro: "绿洲古城的泉眼水位暴涨，古井广场夜夜有钟声。", villain: "商队里混进了教团的人，驿站的货物少了一箱晶簇。", star: "泉眼倒影里闪过圣光天帝的羽翼——它来过这里。" },
  { intro: "圣光高原的圣泉干了，圣光祭坛的光柱变成了灰白色。", villain: "教团在光羽林布下蚀光阵，圣光正在被一点点吞掉。", star: "晨光草甸的露珠里，映着堕光魔君一半圣洁一半幽暗的翅膀。" },
  { intro: "幽冥深渊的紫雾漫过了裂隙，深渊之眼睁开了。", villain: "教团总坛就在暗影祭坛之下，蚀月魔神的封印只剩最后一层。", star: "冥月魔帝在深渊上空盘旋，明星团正在集结。" },
  { intro: "亡者墓园的碑林全部转向了终局之门，守墓人说：今晚是最后的月圆。", villain: "教主蚀月将在终局之门前献祭全部星核，唤醒魔神。", star: "六大明星团的影子同时出现在墓园上空——决战之夜到了。" },
];
const storyRewardOf = (chapter: number, quest: number) => quest === 2
  ? { gold: 600 + chapter * 250, gems: 15 + chapter * 3, candy: 4 + chapter, stone: chapter % 3 === 2 ? 1 : 0, saintStone: chapter === 17 ? 2 : chapter % 6 === 5 ? 1 : 0, legendBall: chapter === 17 ? 1 : 0 }
  : { gold: 200 + chapter * 80 + quest * 100, gems: quest === 1 ? 5 : 0, candy: 2 + quest, stone: 0, saintStone: 0, legendBall: 0 };
const hashStr = (t: string) => { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
/* v1.4.0 流畅模式：auto 按设备能力判定（低核/小内存/省流量自动降特效），smooth 强制流畅，quality 强制画质。 */
const AUTO_LOW_END = (() => {
  try {
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    return (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 2 || !!nav.connection?.saveData;
  } catch { return false; }
})();
export const isLowFx = (g: GameState | null): boolean =>
  !!g && (g.settings.perfMode === "smooth" || (g.settings.perfMode !== "quality" && AUTO_LOW_END));
/* 性格与个体值（借鉴宝可梦系）：同种精灵强弱不同，刷极品有追求 */
const NATURES = [
  { name: "勇敢", desc: "攻击+6% 速度-4%", atk: 1.06, def: 1, spd: 0.96, hp: 1 },
  { name: "沉稳", desc: "防御+7% 攻击-4%", atk: 0.96, def: 1.07, spd: 1, hp: 1 },
  { name: "疾风", desc: "速度+8% 防御-4%", atk: 1, def: 0.96, spd: 1.08, hp: 1 },
  { name: "健壮", desc: "生命+7% 攻击-3%", atk: 0.97, def: 1, spd: 1, hp: 1.07 },
  { name: "均衡", desc: "无增减", atk: 1, def: 1, spd: 1, hp: 1 },
];
const natureOf = (o: Owned) => NATURES.find((n) => n.name === o.nature) ?? NATURES[4]!;
const ivGrade = (iv: number) => iv >= 28 ? "极品" : iv >= 22 ? "优秀" : iv >= 14 ? "良好" : iv >= 7 ? "普通" : "平凡";
const randomNatureIv = () => ({ nature: NATURES[Math.floor(Math.random() * NATURES.length)]!.name, iv: Math.floor(Math.random() * 32) });
/* 进化分支（借鉴奥拉星系）：20 条史诗/传说链超级进化时二选一，B 分支转系别+攻速倾斜 */
const BRANCH_CHAINS = SPECIES.filter((x) => x.stage === 0 && x.rarity >= 4 && !STAR_CHAIN_IDS.has(x.chainId)).slice(0, 20).map((x) => x.chainId);
const branchElOf = (o: Owned): ElementId => { const sp = speciesById(o.speciesId); return o.branch === "B" ? ELEMENT_IDS[(ELEMENT_IDS.indexOf(sp.el) + 1) % ELEMENT_IDS.length]! : sp.el; };
const displayName = (o: Owned) => `${o.fusion !== undefined && o.speciesId < 10000 ? "融合·" : ""}${speciesById(o.speciesId).name}${o.branch === "B" ? "·异化" : ""}${o.shiny ? " " : ""}`;
function ownedStats(o: Owned) {
  const sp = speciesById(o.speciesId); const st = statsAt(sp, o.level, o.star, o.talent, o.rune);
  const n = natureOf(o); const ivM = 1 + ((o.iv ?? 15) / 31) * 0.06;
  const br = o.branch === "B" ? { atk: 1.08, def: 0.95, spd: 1.08, hp: 1 } : { atk: 1, def: 1, spd: 1, hp: 1 };
  const fu = (o.fusion !== undefined && o.speciesId < 10000 ? 1.25 : 1) * (o.saint ? 1.18 : 1);
  return { maxHp: Math.round(st.maxHp * n.hp * ivM * br.hp * fu), atk: Math.round(st.atk * n.atk * ivM * br.atk * fu), def: Math.round(st.def * n.def * ivM * br.def * fu), spd: Math.round(st.spd * n.spd * br.spd * (o.fusion !== undefined && o.speciesId < 10000 ? 1.1 : 1) * (o.saint ? 1.1 : 1)) };
}
const ownedPower = (o: Owned) => { const st = ownedStats(o); return Math.round(st.maxHp * 0.55 + st.atk * 4.2 + st.def * 3.1 + st.spd * 2 + o.star * 6000); };
const LEGEND_SHARDS_NEED = 12;
/* ---------------- 明星档位 / VIP / 道具图标 / 秘境数据 ---------------- */
/** 明星三档：0=当代明星（好得难养）1=上古传说 2=至高神话（难得难养）。 */
const starTierOf = (chain: number): number =>
  STAR_CHAINS_A.includes(chain) || STAR_CHAINS_B.includes(chain) ? 0
  : STAR_CHAINS_C.includes(chain) || STAR_CHAINS_D.includes(chain) ? 1 : 2;
const STAR_TIER_NAME = ["当代明星", "上古传说", "至高神话"];
/** 明星团整队战三档：整团 5 名超级进化成员整队上阵（团羁绊+英雄技全激活），
 *  团长半血狂怒并召 CP 搭档援军触发 CP 合击，成员倒下触发团怒，限定回合内必须破阵。
 *  当代 Lv.22 中期认真配队+克制可过；上古 Lv.40 需传说/养成明星主力；
 *  至高 Lv.50+全属性×1.22 终局级，需满配+英雄技阵容+针对性布阵。
 *  数值经离线模拟校准：同战力无克制无脑队胜率≈0，克制+英雄技阵容可稳定过。 */
const STAR_TEAM = [
  { level: 38, statMult: 1.12, charge: 35, roundLimit: 16, label: "中后期强敌：认真配队 + 系别克制 + 英雄技才能过" },
  { level: 72, statMult: 1.3, charge: 60, roundLimit: 14, label: "后期终局：需传说/明星主力满养成 + 针对性布阵" },
  { level: 112, statMult: 1.02, charge: 85, roundLimit: 12, label: "圣阶门槛：全团圣阶克制所有属性，需圣阶队伍才有胜算" },
];
/* v1.5.0 家园：家具（金币）+ 背景主题（金币/钻石），舒适度影响仓库亲密度与训练经验速率 */
const FURNITURE: { id: string; icon: string; name: string; price: number; comfort: number; desc: string }[] = [
  { id: "bed", icon: "", name: "云朵软床", price: 800, comfort: 6, desc: "仓库精灵睡得香" },
  { id: "rug", icon: "", name: "星纹地毯", price: 1200, comfort: 8, desc: "踩上去暖暖的" },
  { id: "lamp", icon: "", name: "萤火灯笼", price: 1800, comfort: 10, desc: "夜里有微光陪伴" },
  { id: "garden", icon: "", name: "小花园", price: 3000, comfort: 14, desc: "花香让亲密度涨得快" },
  { id: "gym", icon: "", name: "训练器材组", price: 4500, comfort: 16, desc: "训练经验速率提升" },
  { id: "onsen", icon: "", name: "露天温泉", price: 7000, comfort: 22, desc: "泡完浑身舒坦" },
  { id: "fountain", icon: "", name: "元素喷泉", price: 10000, comfort: 28, desc: "九系元素水雾缭绕" },
  { id: "treehouse", icon: "", name: "世界树小屋", price: 16000, comfort: 38, desc: "家园的灵魂建筑" },
  { id: "observatory", icon: "", name: "星空瞭望台", price: 24000, comfort: 50, desc: "与明星精灵共望星河" },
  { id: "palace", icon: "", name: "圣阶行宫", price: 40000, comfort: 72, desc: "圣阶精灵的居所" },
];
const HOME_BGS: { id: string; name: string; gold: number; gems: number; comfort: number; img: string }[] = [
  { id: "meadow", name: "星辉小屋（默认）", gold: 0, gems: 0, comfort: 0, img: continentImg },
  { id: "forest", name: "森林小屋", gold: 3000, gems: 0, comfort: 12, img: bgForest },
  { id: "lake", name: "海边别墅", gold: 8000, gems: 0, comfort: 22, img: bgLake },
  { id: "snow", name: "雪山温泉", gold: 15000, gems: 60, comfort: 34, img: bgSnow },
  { id: "sky", name: "云端花园", gold: 0, gems: 150, comfort: 48, img: bgSky },
  { id: "light", name: "星空城堡", gold: 0, gems: 300, comfort: 68, img: bgLight },
];
const comfortOf = (g: GameState) => 10
  + FURNITURE.filter((f) => g.furniture.includes(f.id)).reduce((x, f) => x + f.comfort, 0)
  + (HOME_BGS.find((b) => b.id === g.homeBg)?.comfort ?? 0);
const homeBgImg = (g: GameState) => HOME_BGS.find((b) => b.id === g.homeBg)?.img ?? continentImg;
/** 首页背景按跟随精灵属性自动匹配（九系场景），职业决定色调氛围；家园背景仍是自选购买，两者分开。 */
const ELEMENT_HOME_BG: Record<ElementId, { img: string; place: string }> = {
  fire: { img: bgVolcano, place: "熔火山脉" }, water: { img: bgLake, place: "澜沧湖畔" },
  grass: { img: bgForest, place: "青芽森林" }, electric: { img: bgThunder, place: "雷鸣峡谷" },
  ice: { img: bgSnow, place: "极光冰原" }, wind: { img: bgSky, place: "流风云海" },
  light: { img: bgLight, place: "圣光高原" }, dark: { img: bgAbyss, place: "幽冥深渊" },
  rock: { img: bgCanyon, place: "磐岩峡谷" },
};
const PROFESSION_TINT: Record<Profession, string> = {
  guardian: "rgba(70,130,220,.20)", striker: "rgba(230,90,40,.20)", assassin: "rgba(120,60,200,.24)",
  mage: "rgba(90,160,255,.20)", archer: "rgba(80,200,140,.18)", healer: "rgba(120,230,170,.20)",
  support: "rgba(255,210,90,.20)", control: "rgba(170,110,255,.22)", summoner: "rgba(255,140,200,.20)",
  medium: "rgba(90,220,220,.20)",
};
/** 训练/家园离线结算：训练位精灵涨经验（上限12小时），仓库精灵亲密度随舒适度上涨。 */
function settleHome(g: GameState, now = Date.now()): { game: GameState; notes: string[] } {
  const hours = Math.min(12, Math.max(0, (now - (g.homeSettleAt || now)) / 3600000));
  if (hours < 0.02) return { game: g, notes: [] };
  const comfort = comfortOf(g);
  const notes: string[] = [];
  const trainSet = new Set(g.training);
  const owned = g.owned.map((o) => {
    let next = o;
    if (trainSet.has(o.uid) && o.level < levelCapOf(o)) {
      const rate = (16 + o.level * 1.1) * (1 + comfort / 160);
      const res = gainExp(next, Math.round(rate * hours));
      if (res.leveled > 0) notes.push(` ${speciesById(o.speciesId).name} 训练升到 Lv.${res.owned.level}`);
      next = res.owned;
    }
    if (!g.backpack.includes(o.uid)) {
      const gain = Math.floor(hours * (0.5 + comfort / 55) * (trainSet.has(o.uid) ? 1.6 : 1));
      if (gain > 0) next = { ...next, affection: Math.min(100, next.affection + gain) };
    }
    return next;
  });
  return { game: { ...g, owned, homeSettleAt: now }, notes };
}
/** 圣阶克制：圣阶对非圣阶全属性克制(1.5)且不受克制(对方0.67)；圣阶对圣阶恢复正常克制表 */
const saintMult = (actor: Combatant, t: Combatant, atkEl: ElementId, defEl: ElementId) =>
  actor.saint && !t.saint ? 1.5 : !actor.saint && t.saint ? 0.67 : elementMult(atkEl, defEl);
const starTeamTierOf = (stageId: string) => stageId.startsWith("starteam-") ? Number(stageId.split("-")[2] ?? 0) : -1;
/** 明星升级经验约为普通 2 倍：早早拿到爽，养满是长线工程。已有等级不回退。 */
const expNeedFor = (o: Owned, level: number) =>
  Math.round(expNeed(level) * (STAR_CHAIN_IDS.has(speciesById(o.speciesId).chainId) ? 2 : 1));
const effCap = (g: GameState) => g.backpackCap + vipPerks(vipLevelOf(g.vipPoints)).backpackBonus;
const badgesOf = (g: GameState) => REGIONS.filter((_r, ri) => g.cleared.includes(STAGES[ri * 3 + 2]!.id)).length;
/** VIP（单机版）：点数只靠钻石充值涨（游玩不给点，已涨不回收），不锁精灵不锁玩法，只给便利加速。 */
const VIP_THRESHOLDS = [0, 100, 240, 440, 700, 1040, 1500, 2100, 2900, 4000];
const vipLevelOf = (points: number) => { let lv = 1; VIP_THRESHOLDS.forEach((t, i) => { if (points >= t) lv = i + 1; }); return lv; };
const vipPerks = (lv: number) => ({
  expGoldPct: lv * 2, capturePct: lv * 0.5, shinyPct: lv * 0.1,
  shopDiscountPct: Math.min(10, lv), backpackBonus: (lv >= 3 ? 2 : 0) + (lv >= 7 ? 3 : 0),
});
const VIP_TITLES = ["见习会员", "青铜会员", "白银会员", "黄金会员", "铂金会员", "钻石会员", "星辉会员", "月华会员", "日曜会员", "至尊会员"];
/** 道具图标图集（5×5）：统一画风，禁止 emoji 占位。 */
const ITEM_CELL: Record<string, number> = {
  ball: 0, superBall: 1, legendBall: 2,
  "type-fire": 3, "type-water": 4, "type-grass": 5, "type-electric": 6, "type-ice": 7,
  "type-wind": 8, "type-light": 9, "type-dark": 10, "type-rock": 11,
  candy: 12, stone: 13, potion: 14, shards: 15, gift: 16, egg: 17, badge: 18,
  token: 19, rune: 20, gold: 21, gem: 22, legendShard: 23, backpack: 24,
};
/* v1.5.3 专属插画图标图集（各 5×5）：珍宝道具/家具、装扮/训练师、NPC/职业、元素/状态。
   全游戏禁止 emoji 图标：道具、按钮、状态、职业、元素一律用对应专属图。 */
const TREASURE_CELL: Record<string, number> = {
  shiny: 0, cake: 1, toy: 2, exp2: 3, master: 4, clover: 5, saintfrag: 6, furnbox: 7, bgfrag: 8, energy: 9,
  bed: 10, rug: 11, lamp: 12, garden: 13, gym: 14, onsen: 15, fountain: 16, treehouse: 17, observatory: 18, palace: 19,
  "egg-random": 20, "egg-elite": 21, saintStone: 22, revive: 23, vip: 24,
};
const WEAR_IMG: Record<string, string> = {
  "hat-cap": wearHatCap,
  "hat-crown": wearHatCrown,
  "hat-wig": wearHatWig,
  "hat-wizard": wearHatWizard,
  "eyes-sun": wearEyesSun,
  "eyes-star": wearEyesStar,
  "top-hoodie": wearTopHoodie,
  "top-armor": wearTopArmor,
  "top-dress": wearTopDress,
  "bottom-jeans": wearBottomJeans,
  "bottom-skirt": wearBottomSkirt,
  "shoes-run": wearShoesRun,
  "shoes-boots": wearShoesBoots,
  "board-skate": wearBoardSkate,
  "board-surf": wearBoardSurf,
  "board-wings": wearBoardWings,
  "hat-cat": wearHatCat,
  "hat-knight": wearHatKnight,
  "hat-silverwig": wearHatSilverwig,
  "hat-witch": wearHatWitch,
  "eyes-round": wearEyesRound,
  "eyes-goggles": wearEyesGoggles,
  "top-knight": wearTopKnight,
  "top-mage": wearTopMage,
  "top-kimono": wearTopKimono,
  "top-sailor": wearTopSailor,
  "bottom-black": wearBottomBlack,
  "bottom-plaidskirt": wearBottomPlaidskirt,
  "shoes-canvas": wearShoesCanvas,
  "shoes-crystal": wearShoesCrystal,
  "board-flame": wearBoardFlame,
  "board-dragon": wearBoardDragon,
  "hat-icecrown": wearHatIcecrown,
  "hat-flamehelm": wearHatFlamehelm,
  "hat-sakura": wearHatSakura,
  "hat-pirate": wearHatPirate,
  "eyes-heart": wearEyesHeart,
  "eyes-monocle": wearEyesMonocle,
  "top-icegown": wearTopIcegown,
  "top-lava": wearTopLava,
  "top-pirate": wearTopPirate,
  "top-panda": wearTopPanda,
  "bottom-iceskirt": wearBottomIceskirt,
  "bottom-plaidpants": wearBottomPlaidpants,
  "shoes-snow": wearShoesSnow,
  "shoes-flameboots": wearShoesFlameboots,
  "board-ice": wearBoardIce,
  "board-butterfly": wearBoardButterfly,
};
/* v1.5.7 训练师形象：四素体面孔/发型/瞳色/体型/气质各不相同（界面不写地域字样），同锚点站姿，每素体四档肤色可切换 */
const TRAINER_BASE_IMG: Record<string, string> = {
  "asia-boy": trainerAsiaBoy, "asia-boy-fair": trainerAsiaBoyFair, "asia-boy-wheat": trainerAsiaBoyWheat, "asia-boy-deep": trainerAsiaBoyDeep,
  "asia-girl": trainerAsiaGirl, "asia-girl-fair": trainerAsiaGirlFair, "asia-girl-wheat": trainerAsiaGirlWheat, "asia-girl-deep": trainerAsiaGirlDeep,
  "euro-boy": trainerEuroBoy, "euro-boy-fair": trainerEuroBoyFair, "euro-boy-wheat": trainerEuroBoyWheat, "euro-boy-deep": trainerEuroBoyDeep,
  "euro-girl": trainerEuroGirl, "euro-girl-fair": trainerEuroGirlFair, "euro-girl-wheat": trainerEuroGirlWheat, "euro-girl-deep": trainerEuroGirlDeep,
};
const TRAINER_SKINS = [
  { id: "fair", name: "白皙", color: "#ffe3c8" }, { id: "natural", name: "自然", color: "#f7cfa5" },
  { id: "wheat", name: "小麦", color: "#d99e6a" }, { id: "deep", name: "深棕", color: "#9a6238" },
] as const;
const ARENA_BADGES = [arenaBadge0, arenaBadge1, arenaBadge2, arenaBadge3, arenaBadge4, arenaBadge5, arenaBadge6, arenaBadge7];
/* v1.5.7 真穿戴图层：全部48件服装按「穿在身上」的形状重绘——上装袖子顺手臂下垂包住手臂、腰身收分，
   裤子两条裤腿分开包住双腿、裙子腰头贴合胯部，鞋子正面一双包住双脚，帽子贴头、假发框住脸、头盔面部镂空露脸，
   翅膀背饰垫在素体后，滑板在脚下。[宽度, 顶部, 横向偏移] 按 512×640 素体画布校准，
   再按素体体型缩放（TRAINER_FIT：纤细素体收窄、健壮素体放宽），四素体逐套合成检查。 */
/** 各素体体型缩放：服装宽度按体型收放，贴合肩宽/腰胯/腿距。 */
const TRAINER_FIT: Record<string, number> = { "asia-boy": 1.0, "asia-girl": 0.93, "euro-boy": 1.13, "euro-girl": 0.99 };
/* v1.5.8 真换装穿戴层：48 件服装全部变形为与素体同画布(512×640)同姿势的穿戴图层——
   袖子沿手臂、裤腿沿双腿、腰头贴胯、鞋包双脚，烘焙贴身阴影；再叠前发层+手部层实现真实遮挡：
   手从袖口露出、长发垂在衣服前面，戴假发/头盔时抑制前发避免双色头发。 */
const WEAR_FIT_IMG: Record<string, string> = {
  "board-butterfly": fitBoardButterfly,
  "board-dragon": fitBoardDragon,
  "board-flame": fitBoardFlame,
  "board-ice": fitBoardIce,
  "board-skate": fitBoardSkate,
  "board-surf": fitBoardSurf,
  "board-wings": fitBoardWings,
  "bottom-black": fitBottomBlack,
  "bottom-iceskirt": fitBottomIceskirt,
  "bottom-jeans": fitBottomJeans,
  "bottom-plaidpants": fitBottomPlaidpants,
  "bottom-plaidskirt": fitBottomPlaidskirt,
  "bottom-skirt": fitBottomSkirt,
  "eyes-goggles": fitEyesGoggles,
  "eyes-heart": fitEyesHeart,
  "eyes-monocle": fitEyesMonocle,
  "eyes-round": fitEyesRound,
  "eyes-star": fitEyesStar,
  "eyes-sun": fitEyesSun,
  "hat-cap": fitHatCap,
  "hat-cat": fitHatCat,
  "hat-crown": fitHatCrown,
  "hat-flamehelm": fitHatFlamehelm,
  "hat-icecrown": fitHatIcecrown,
  "hat-knight": fitHatKnight,
  "hat-pirate": fitHatPirate,
  "hat-sakura": fitHatSakura,
  "hat-silverwig": fitHatSilverwig,
  "hat-wig": fitHatWig,
  "hat-witch": fitHatWitch,
  "hat-wizard": fitHatWizard,
  "shoes-boots": fitShoesBoots,
  "shoes-canvas": fitShoesCanvas,
  "shoes-crystal": fitShoesCrystal,
  "shoes-flameboots": fitShoesFlameboots,
  "shoes-run": fitShoesRun,
  "shoes-snow": fitShoesSnow,
  "top-armor": fitTopArmor,
  "top-dress": fitTopDress,
  "top-hoodie": fitTopHoodie,
  "top-icegown": fitTopIcegown,
  "top-kimono": fitTopKimono,
  "top-knight": fitTopKnight,
  "top-lava": fitTopLava,
  "top-mage": fitTopMage,
  "top-panda": fitTopPanda,
  "top-pirate": fitTopPirate,
  "top-sailor": fitTopSailor,
};
const HAIR_FRONT_IMG: Record<string, string> = {
  "asia-boy": hairFrontAsiaBoy, "asia-girl": hairFrontAsiaGirl, "euro-boy": hairFrontEuroBoy, "euro-girl": hairFrontEuroGirl,
};
const HANDS_IMG: Record<string, string> = {
  "asia-boy-natural": handsAsiaBoyNatural,
  "asia-boy-fair": handsAsiaBoyFair,
  "asia-boy-wheat": handsAsiaBoyWheat,
  "asia-boy-deep": handsAsiaBoyDeep,
  "asia-girl-natural": handsAsiaGirlNatural,
  "asia-girl-fair": handsAsiaGirlFair,
  "asia-girl-wheat": handsAsiaGirlWheat,
  "asia-girl-deep": handsAsiaGirlDeep,
  "euro-boy-natural": handsEuroBoyNatural,
  "euro-boy-fair": handsEuroBoyFair,
  "euro-boy-wheat": handsEuroBoyWheat,
  "euro-boy-deep": handsEuroBoyDeep,
  "euro-girl-natural": handsEuroGirlNatural,
  "euro-girl-fair": handsEuroGirlFair,
  "euro-girl-wheat": handsEuroGirlWheat,
  "euro-girl-deep": handsEuroGirlDeep,
};
const HAIR_HIDE_HAT = new Set(["hat-wig", "hat-silverwig", "hat-knight", "hat-flamehelm"]);
const FURN_IMG: Record<string, string> = {
  bed: furnBed, rug: furnRug, lamp: furnLamp, garden: furnGarden, gym: furnGym,
  onsen: furnOnsen, fountain: furnFountain, treehouse: furnTreehouse, observatory: furnObservatory, palace: furnPalace,
};
/* v1.5.8 明星三档专属精致海报：当代(彩虹庆典)/上古(青铜遗迹)/至高(星海神宫)分档风格 */
const STAR_TIER_ART = [
  { img: starTierContemporary, name: "当代明星", desc: "彩虹庆典 · 星辉小镇上空的当代明星团", frame: "#ff9ecb" },
  { img: starTierAncient, name: "上古传说", desc: "青铜遗迹 · 天命五圣与逆命五魔的千年对峙", frame: "#c99b4a" },
  { img: starTierSupreme, name: "至高神话", desc: "星海神宫 · 苍穹五帝与幽冥五君俯瞰星河", frame: "#ffd54f" },
];
const OUTFIT_CELL: Record<string, number> = {
  "hat-cap": 0, "hat-crown": 1, "hat-wig": 2, "hat-wizard": 3, "eyes-sun": 4, "eyes-star": 5,
  "top-hoodie": 6, "top-armor": 7, "top-dress": 8, "bottom-jeans": 9, "bottom-skirt": 10,
  "shoes-run": 11, "shoes-boots": 12, "board-skate": 13, "board-surf": 14, "board-wings": 15,
  "trainer-man": 16, "trainer-woman": 17, "trainer-boy": 18, "trainer-elder": 19,
};
const PROF_CELL: Record<string, number> = { guardian: 10, striker: 11, assassin: 12, mage: 13, archer: 14, healer: 15, support: 16, control: 17, summoner: 18, medium: 19 };
const STATUS_CELL: Record<string, number> = { poison: 20, burn: 21, stun: 22, freeze: 23, sleep: 24 };
const ELEMENT_CELL: Record<string, number> = { fire: 0, water: 1, grass: 2, electric: 3, ice: 4, wind: 5, light: 6, dark: 7, rock: 8, saint: 9 };
const STATUS2_CELL: Record<string, number> = { shield: 10, heal: 11, atkUp: 12, break: 13, silence: 14, slow: 15, regen: 16, capture: 17, shiny: 18, bond: 19, cp: 20, fusion: 21, incubator: 22, home: 23, trophy: 24 };
function SheetIcon({ sheet, cell, size = 34, round = 12 }: { sheet: string; cell: number; size?: number; round?: number }) {
  return (
    <span aria-hidden className={`relative shrink-0 overflow-hidden align-middle ${size >= 900 ? "block w-full" : "inline-block"}`}
      style={size >= 900 ? { width: "100%", aspectRatio: "1", borderRadius: round, border: "1px solid rgba(232,197,120,.65)", background: "#141a44", boxShadow: "0 3px 10px rgba(0,0,0,.45)" } : { width: size, height: size, borderRadius: round, border: "1px solid rgba(232,197,120,.65)", background: "#141a44", boxShadow: "0 3px 10px rgba(0,0,0,.45)" }}>
      <img src={sheet} alt=""draggable={false} className="pointer-events-none absolute max-w-none select-none"
        style={{ width: "500%", height: "500%", left: `${-(cell % 5) * 100}%`, top: `${-Math.floor(cell / 5) * 100}%` }} />
    </span>
  );
}
function ItemIcon({ id, size = 34 }: { id: string; size?: number }) {
  if (WEAR_IMG[id]) return (
    <span aria-hidden className="relative inline-block shrink-0 overflow-hidden align-middle"
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.26), border: "1px solid rgba(232,197,120,.65)", background: "radial-gradient(circle at 50% 38%, rgba(216,178,106,.3), rgba(20,26,68,.92) 78%)", boxShadow: "0 3px 10px rgba(0,0,0,.45)" }}>
      <img src={WEAR_IMG[id]} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain p-[7%]" />
    </span>);
  if (id in TREASURE_CELL) return <SheetIcon sheet={treasureSheet} cell={TREASURE_CELL[id]!} size={size} />;
  if (id in OUTFIT_CELL) return <SheetIcon sheet={outfitSheet} cell={OUTFIT_CELL[id]!} size={size} />;
  return <SheetIcon sheet={itemsSheet} cell={ITEM_CELL[id] ?? 0} size={size} />;
}
function ElementIcon({ el, size = 20 }: { el: string; size?: number }) {
  return <SheetIcon sheet={elementStatusSheet} cell={ELEMENT_CELL[el] ?? 9} size={size} round={999} />;
}
function ProfIcon({ prof, size = 20 }: { prof: string; size?: number }) {
  return <SheetIcon sheet={npcProfSheet} cell={PROF_CELL[prof] ?? 10} size={size} round={999} />;
}
function StatusIcon({ kind, size = 20 }: { kind: string; size?: number }) {
  if (kind in STATUS_CELL) return <SheetIcon sheet={npcProfSheet} cell={STATUS_CELL[kind]!} size={size} round={999} />;
  return <SheetIcon sheet={elementStatusSheet} cell={STATUS2_CELL[kind] ?? 10} size={size} round={999} />;
}
function NpcPortrait({ index, size = 52 }: { index: number; size?: number }) {
  return <SheetIcon sheet={npcProfSheet} cell={Math.max(0, Math.min(9, index))} size={size} round={14} />;
}

/** 精致线面结合图标集（统一描边/圆角，替代 emoji 图标，避免卡通廉价感）。 */
type IconName = "home"|"map"|"swords"|"paw"|"star"|"castle"|"shop"|"arena"|"tower"|"temple"|"warehouse"|"heart"|"gift"|"book"|"backpack"|"sound"|"soundOff"|"help"|"target"|"crown"|"lock"|"unlock"|"compass"|"check"|"sparkles"|"medal"|"user"|"flask"|"egg"|"dna"|"planet"|"scroll"|"shield";
const ICON_PATHS: Record<IconName, React.ReactNode> = {
  home: <><path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 9.5V20h11V9.5"/><path d="M10 20v-5h4v5"/></>,
  map: <><path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Z"/><path d="M9 4v14M15 6v14"/></>,
  swords: <><path d="M4.5 19.5 15 9"/><path d="m13 4 7 7-3.2.8L12 7l1-3Z"/><path d="M19.5 19.5 9 9"/><path d="m11 4-7 7 3.2.8L12 7l-1-3Z"/></>,
  paw: <><ellipse cx="12"cy="15.5"rx="4.6"ry="3.8"/><circle cx="5.6"cy="11"r="1.9"/><circle cx="9.2"cy="7.6"r="2"/><circle cx="14.8"cy="7.6"r="2"/><circle cx="18.4"cy="11"r="1.9"/></>,
  star: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z"/>,
  castle: <><path d="M4.5 20.5v-11h3V6h3.5v3.5h2V6h3.5v3.5h3v11Z"/><path d="M10 20.5v-3.8a2 2 0 0 1 4 0v3.8"/><path d="M3 20.5h18"/></>,
  shop: <><path d="M4.5 9.5 6 4.5h12l1.5 5"/><path d="M4.5 9.5a2.6 2.6 0 0 0 5.2 0 2.6 2.6 0 0 0 5.1 0 2.6 2.6 0 0 0 5.2 0"/><path d="M5.5 12.5V20h13v-7.5"/><path d="M9.5 20v-4.5h5V20"/></>,
  arena: <><path d="M4 20.5h16"/><path d="M5 20.5V10a7 5.5 0 0 1 14 0v10.5"/><path d="M9.5 20.5v-5a2.5 2.5 0 0 1 5 0v5"/><path d="M5 13.5h14"/></>,
  tower: <><path d="M9.5 20.5 10.6 9H8.8L10.5 4h3L15.2 9h-1.8l1.1 11.5Z"/><circle cx="12"cy="13"r="1.6"/><path d="M6 20.5h12"/></>,
  temple: <><path d="m3.5 8.5 8.5-5 8.5 5Z"/><path d="M5.5 11v7M9.8 11v7M14.2 11v7M18.5 11v7"/><path d="M3.5 20.5h17M3.5 18h17"/></>,
  warehouse: <><path d="M4 10.5 12 4l8 6.5"/><path d="M6 9v11.5h12V9"/><path d="M9.5 20.5v-6h5v6"/><path d="M9.5 17.5h5"/></>,
  heart: <path d="M12 20s-7.5-4.6-9.3-9A5.2 5.2 0 0 1 12 6.4 5.2 5.2 0 0 1 21.3 11C19.5 15.4 12 20 12 20Z"/>,
  gift: <><path d="M4.5 10.5h15V20h-15Z"/><path d="M3.5 6.5h17v4h-17Z"/><path d="M12 6.5V20"/><path d="M12 6.5c-4 0-4.8-3.8-2.4-4.2C11.8 2 12 6.5 12 6.5Zm0 0c4 0 4.8-3.8 2.4-4.2C12.2 2 12 6.5 12 6.5Z"/></>,
  book: <><path d="M6 3.5h13v17H6.5A1.5 1.5 0 0 1 5 19V5A1.5 1.5 0 0 1 6 3.5Z"/><path d="M5 19a1.5 1.5 0 0 1 1.5-1.5H19"/><path d="M9 8h6"/></>,
  backpack: <><path d="M7 20.5h10a2 2 0 0 0 2-2V10a7 7 0 0 0-14 0v8.5a2 2 0 0 0 2 2Z"/><path d="M9 20.5v-5h6v5"/><path d="M10 6.5V5a2 2 0 0 1 4 0v1.5"/></>,
  sound: <><path d="M4 10v4h3.5L12 18V6L7.5 10H4Z"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10"/></>,
  soundOff: <><path d="M4 10v4h3.5L12 18V6L7.5 10H4Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/></>,
  help: <><circle cx="12"cy="12"r="9"/><path d="M9.6 9.4A2.6 2.6 0 1 1 12 12.6v1.2"/><circle cx="12"cy="17.2"r=".4"fill="currentColor"/></>,
  target: <><circle cx="12"cy="12"r="8.5"/><circle cx="12"cy="12"r="4.8"/><circle cx="12"cy="12"r="1.2"fill="currentColor"/></>,
  crown: <><path d="m3.5 17.5-1-8.5 5.5 3.6L12 5l4 7.6L21.5 9l-1 8.5Z"/><path d="M4.5 20.5h15"/></>,
  lock: <><rect x="5.5"y="10.5"width="13"height="9.5"rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12"cy="15.2"r="1.3"/></>,
  unlock: <><rect x="5.5"y="10.5"width="13"height="9.5"rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 6.8-1.2"/><circle cx="12"cy="15.2"r="1.3"/></>,
  compass: <><circle cx="12"cy="12"r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/></>,
  check: <path d="m4.5 12.5 5 5L19.5 7"/>,
  sparkles: <><path d="M11 4l1.4 4.6L17 10l-4.6 1.4L11 16l-1.4-4.6L5 10l4.6-1.4L11 4Z"/><path d="M18.5 15.5l.8 2.7 2.7.8-2.7.8-.8 2.7-.8-2.7-2.7-.8 2.7-.8.8-2.7Z"/></>,
  medal: <><circle cx="12"cy="14.5"r="5"/><path d="m8.8 10.2-2.3-6h4l1.5 3.4 1.5-3.4h4l-2.3 6"/><path d="m12 11.8 1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5L11 13.8l1-2Z"/></>,
  user: <><circle cx="12"cy="8"r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/></>,
  flask: <><path d="M10 3.5h4M11 3.5v5L5.8 18a2 2 0 0 0 1.8 3h8.8a2 2 0 0 0 1.8-3L13 8.5v-5"/><path d="M8 14.5h8"/></>,
  egg: <path d="M12 3.5c3.2 0 6.5 5.4 6.5 10.5a6.5 6.5 0 1 1-13 0C5.5 8.9 8.8 3.5 12 3.5Z"/>,
  dna: <><path d="M8 3.5c0 6 8 5 8 10.5 0 2.6-1.8 4-3.5 6.5M16 3.5c0 6-8 5-8 10.5 0 2.6 1.8 4 3.5 6.5"/><path d="M8.6 7h6.8M8.6 17h6.8M10 12h4"/></>,
  planet: <><circle cx="12"cy="12"r="5.5"/><path d="M3.5 15.5c4.5 2.6 12.5 2.6 17-1.2-1 3-5.4 5.2-10 4.8-3.6-.3-6.4-1.8-7-3.6Z"/></>,
  scroll: <><path d="M7 4h11a2 2 0 0 1 2 2v12.5H9.5A2.5 2.5 0 0 1 7 16V4Z"/><path d="M7 16a2.5 2.5 0 0 0 2.5 2.5H20"/><path d="M11 8.5h5M11 12h5"/></>,
  shield: <path d="M12 3.5 5 6v6c0 4.4 3 7.4 7 8.5 4-1.1 7-4.1 7-8.5V6l-7-2.5Z"/>,
};
function GameIcon({ name, size = 22, className = "" }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24"width={size} height={size} className={className} fill="none"
      stroke="currentColor"strokeWidth={1.7} strokeLinecap="round"strokeLinejoin="round">
      {ICON_PATHS[name]}
    </svg>
  );
}
/** 区块标题：金色图标徽 + 衬线标题 + 细金线，统一全站层级。 */
function SectionTitle({ icon, children, sub }: { icon: IconName; children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <h3 className="flex items-center gap-2.5 text-[15px] font-bold tracking-wide text-[#f3e7c8]">
      <span className="ui-icon-chip"><GameIcon name={icon} size={17} /></span>
      <span className="min-w-0">{children}{sub ? <span className="ml-2 text-xs font-medium text-[#a9a3c4]">{sub}</span> : null}</span>
      <span className="h-px min-w-4 flex-1" style={{ background: "linear-gradient(90deg,rgba(216,178,106,.55),transparent)" }} aria-hidden />
    </h3>
  );
}
/** 分页签：一窗口一功能，禁止长堆叠（v1.5.3 全游戏规矩）。 */
function SegTabs<K extends string>({ opts, val, set, label }: { opts: readonly (readonly [K, string])[]; val: K; set: (v: K) => void; label: string }) {
  return (
    <nav className="mt-3 grid gap-1 rounded-2xl p-1" style={{ gridTemplateColumns: `repeat(${opts.length},1fr)`, background: "rgba(14,17,42,.85)", border: "1px solid rgba(216,178,106,.4)" }} role="tablist"aria-label={label}>
      {opts.map(([k, l]) => (
        <button key={k} type="button"role="tab"aria-selected={val === k} aria-label={l} onClick={() => set(k)}
          className="rounded-xl px-1 py-2 text-[12px] font-black transition active:scale-95"
          style={{ background: val === k ? "linear-gradient(180deg,#f6e7c1,#dcc08a)" : "transparent", color: val === k ? "#3d2f10" : "#b9c6ee" }}>{l}</button>
      ))}
    </nav>
  );
}
/** 星球秘境（借鉴奥拉星系）：大陆外 3 颗星球，异星精灵池+Boss，与 18 地区徽章衔接解锁。 */
const PLANETS = [
  { id: "planet-ember", name: "熔核星", icon: "", els: ["fire", "rock"] as ElementId[], badges: 6, level: 26, desc: "熔岩海洋与晶簇山脉，火/岩系异星精灵栖息。" },
  { id: "planet-tide", name: "潮汐星", icon: "", els: ["water", "ice", "wind"] as ElementId[], badges: 12, level: 38, desc: "整颗星球被浅海覆盖，水/冰/风系异星精灵成群。" },
  { id: "planet-void", name: "虚空星", icon: "", els: ["dark", "light", "electric"] as ElementId[], badges: 18, level: 48, desc: "光暗交界的终局秘境，暗/光/电系强者盘踞。" },
];
const planetPool = (els: ElementId[]) => SPECIES.filter((x) => x.stage === 0 && x.rarity >= 3 && x.rarity < 5 && !STAR_CHAIN_IDS.has(x.chainId) && els.includes(x.el)).map((x) => x.id);
/** 系别之王（借鉴赛尔号精灵王）：每系一位终极挑战，战胜收服其幼年形态。 */
const elementKing = (el: ElementId) => {
  const cs = SPECIES.filter((x) => x.stage === 0 && x.el === el && x.rarity >= 4 && !STAR_CHAIN_IDS.has(x.chainId));
  return cs[cs.length - 1]!;
};
/** 稀有任务链：阶段目标达成后领取稀有精灵（幼年形态入仓库）。 */
const QUEST_CHAINS = [
  { id: "q-catch30", name: "收藏家之路", goal: "累计捕捉 30 只精灵", metric: (g: GameState) => g.totalCaptures, need: 30, el: "grass"as ElementId },
  { id: "q-win60", name: "百战训练师", goal: "累计赢得 60 场战斗", metric: (g: GameState) => g.totalBattles, need: 60, el: "fire"as ElementId },
  { id: "q-dex120", name: "图鉴学者", goal: "图鉴收集达到 120 只", metric: (g: GameState) => g.dexCaught.length, need: 120, el: "water"as ElementId },
  { id: "q-badge9", name: "徽章猎手", goal: "集齐 9 枚道馆徽章", metric: (g: GameState) => badgesOf(g), need: 9, el: "electric"as ElementId },
  { id: "q-evo15", name: "进化大师", goal: "累计完成 15 次进化", metric: (g: GameState) => g.totalEvolves, need: 15, el: "light"as ElementId },
  { id: "q-star5", name: "明星伙伴", goal: "收集 5 只明星精灵", metric: (g: GameState) => STAR_CHAINS.filter((c) => g.dexCaught.some((id) => speciesById(id).chainId === c)).length, need: 5, el: "dark"as ElementId },
];
const questReward = (el: ElementId) => SPECIES.filter((x) => x.stage === 0 && x.el === el && x.rarity === 4 && !STAR_CHAIN_IDS.has(x.chainId))[0]!;
/** 精灵交换站：与 NPC 训练师交换，付出仓库精灵换地区限定（每日每条一次）。 */
const TRADES = [
  { id: "trade-1", npc: "渔夫阿澜", giveEl: "grass"as ElementId, getEl: "water"as ElementId, line: "我钓到一只水系的，想换只草系陪我种菜。" },
  { id: "trade-2", npc: "矿工老岩", giveEl: "fire"as ElementId, getEl: "rock"as ElementId, line: "矿洞里挖到的岩系精灵，换只火系给我照明。" },
  { id: "trade-3", npc: "雪原猎手", giveEl: "electric"as ElementId, getEl: "ice"as ElementId, line: "冰原的孩子怕黑，换只电系的陪它。" },
  { id: "trade-4", npc: "云海信使", giveEl: "dark"as ElementId, getEl: "wind"as ElementId, line: "风系送信太快总迷路，换只暗系的稳重些。" },
  { id: "trade-5", npc: "圣殿祭司", giveEl: "rock"as ElementId, getEl: "light"as ElementId, line: "圣光精灵想看看外面的山，换只岩系的守殿。" },
  { id: "trade-6", npc: "夜市商人", giveEl: "light"as ElementId, getEl: "dark"as ElementId, line: "夜市需要暗系招牌，拿光系来换，童叟无欺。" },
];
const tradeGet = (el: ElementId, seed: number) => {
  const cs = SPECIES.filter((x) => x.stage === 0 && x.el === el && x.rarity === 3 && !STAR_CHAIN_IDS.has(x.chainId));
  return cs[seed % cs.length]!;
};


function newGame(trainer: string, starterId: number): GameState {
  const starter: Owned = { uid: uid(), speciesId: starterId, level: 5, exp: 0, star: 0, affection: 10, talent: null, rune: 0 };
  return {
    trainer, playerLevel: 1, playerExp: 0, gold: 300, gems: 30, energy: ENERGY_MAX, lastEnergyAt: Date.now(),
    owned: [starter], team: [starter.uid, null, null, null, null, null, null, null, null],
    cleared: [], dexCaught: [starterId], dexSeen: [starterId],
    bag: { ball: 5, superBall: 1, legendBall: 0, candy: 5, stone: 1, potion: 1, shards: 0, gift: 2, saintStone: 0 },
    daily: { date: todayStr(), battles: 0, wins: 0, captures: 0, claimed: [], signed: false },
    achievementsClaimed: [], totalBattles: 0, totalCaptures: 0, totalEvolves: 0,
    clearedStars: {}, followUid: starter.uid, towerFloor: 1, arenaPoints: 1000,
    dispatch: null, houseGiftDate: "", exploreDate: "", themeClaimDate: "", capturePity: 0, exploreChain: 0, chestClaims: {},
    backpack: [starter.uid], backpackCap: 10, locked: [], presets: [], legendShards: {}, dexMilestones: [], shinyDex: [], egg: null, lang: getLang(),
    typeBalls: {}, starTokens: {}, starShards: {}, starTrial: [], eliteCleared: 0,
    questClaimed: [], tradeDate: {}, evoTrial: [], vipPoints: 0, vipGiftDate: "",
    settings: { speed: 1, reduceFx: false, perfMode: "auto" }, guideSeen: false,
    training: [], furniture: [], homeBg: "meadow", ownedBgs: ["meadow"], homeSettleAt: Date.now(), titleTier: 0, interact: { date: "", count: 0, mood: 50 }, outfit: { gender: "asia-boy", skin: "natural", hat: "", eyes: "", top: "", bottom: "", shoes: "", board: "" }, ownedOutfit: [], arena: defaultArena(), furniturePos: {}, story: { chapter: 0, claimed: [], seen: [] }, towerBest: 0, towerSweepDate: "",
  };
}

function normalize(raw: GameState): GameState {
  // 旧存档兼容：任何字段缺失/损坏都补默认值，绝不白屏；无效精灵与失效站位直接剔除。
  const base = newGame(typeof raw?.trainer === "string" && raw.trainer ? raw.trainer : "小枫", STARTER_IDS[0]!);
  const ownedRaw = Array.isArray(raw?.owned) ? raw.owned : [];
  const validSpecies = new Set(SPECIES.map((sp) => sp.id));
  // v1.1.0 进化阶段重构迁移：2 阶段链被合并的中间形态映射到成熟形态，等级/星级/好感不丢
  const mapId = (id: number) => LEGACY_ID_MAP[id] ?? id;
  const owned: Owned[] = ownedRaw
    .filter((o) => o && typeof o.uid === "string" && validSpecies.has(mapId(o.speciesId)))
    .map((o) => ({
      uid: o.uid, speciesId: mapId(o.speciesId),
      level: Math.min(o.saint ? 150 : 100, Math.max(1, Math.floor(o.level) || 1)),
      exp: Math.max(0, Math.floor(o.exp) || 0),
      star: Math.min(5, Math.max(0, Math.floor(o.star) || 0)),
      affection: Math.min(100, Math.max(0, Math.floor(o.affection) || 0)),
      talent: o.talent === "atk" || o.talent === "def" || o.talent === "spd" ? o.talent : null,
      rune: Math.min(5, Math.max(0, Math.floor(o.rune) || 0)),
      nature: typeof o.nature === "string" && NATURES.some((n) => n.name === o.nature) ? o.nature : NATURES[hashStr(o.uid) % NATURES.length]!.name,
      iv: typeof o.iv === "number" ? Math.min(31, Math.max(0, Math.floor(o.iv))) : hashStr(o.uid + "iv") % 32,
      branch: o.branch === "A" || o.branch === "B" ? o.branch : undefined,
      saint: !!o.saint,
      fusion: typeof o.fusion === "number" ? o.fusion : undefined,
      shiny: !!o.shiny,
    }));
  const finalOwned = owned.length ? owned : base.owned;
  const ownedUids = new Set(finalOwned.map((o) => o.uid));
  const seenTeam = new Set<string>();
  const team9: (string | null)[] = Array.from({ length: 9 }, (_, i) => {
    const u = Array.isArray(raw?.team) ? raw.team[i] ?? null : null;
    if (!u || !ownedUids.has(u) || seenTeam.has(u) || seenTeam.size >= 5) return null;
    seenTeam.add(u); return u;
  });
  if (!team9.some(Boolean)) team9[0] = finalOwned[0]!.uid;
  const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
  const bagRaw = (raw?.bag ?? {}) as GameState["bag"];
  const g: GameState = {
    ...base, ...raw,
    trainer: typeof raw?.trainer === "string" && raw.trainer ? raw.trainer : base.trainer,
    playerLevel: Math.max(1, Math.floor(num(raw?.playerLevel, 1))),
    playerExp: Math.max(0, num(raw?.playerExp, 0)),
    gold: Math.max(0, num(raw?.gold, base.gold)), gems: Math.max(0, num(raw?.gems, base.gems)),
    energy: Math.min(ENERGY_MAX, Math.max(0, num(raw?.energy, ENERGY_MAX))), lastEnergyAt: num(raw?.lastEnergyAt, Date.now()),
    energyInfinite: !!(raw as GameState)?.energyInfinite,
    owned: finalOwned, team: team9,
    cleared: Array.isArray(raw?.cleared) ? [...new Set(raw.cleared.filter((x) => typeof x === "string").map((x: string) =>
      x.replace(/^lake-/, "sea-").replace(/^plateau-/, "thunder-").replace(/^snow-/, "ice-").replace(/^ruins-/, "dark-")))] : [],
    dexCaught: Array.isArray(raw?.dexCaught) ? [...new Set(raw.dexCaught.map(mapId).filter((id) => validSpecies.has(id)))] : [],
    dexSeen: Array.isArray(raw?.dexSeen) ? [...new Set(raw.dexSeen.map(mapId).filter((id) => validSpecies.has(id)))] : [],
    bag: {
      ball: Math.max(0, num(bagRaw.ball, 5)), superBall: Math.max(0, num(bagRaw.superBall, 1)), legendBall: Math.max(0, num(bagRaw.legendBall, 0)),
      candy: Math.max(0, num(bagRaw.candy, 5)), stone: Math.max(0, num(bagRaw.stone, 1)),
      potion: Math.max(0, num(bagRaw.potion, 1)), shards: Math.max(0, num(bagRaw.shards, 0)),
      gift: Math.max(0, num(bagRaw.gift, 0)), saintStone: Math.max(0, num(bagRaw.saintStone, 0)),
    },
    daily: raw?.daily && typeof raw.daily.date === "string" ? {
      date: raw.daily.date, battles: num(raw.daily.battles, 0), wins: num(raw.daily.wins, 0),
      captures: num(raw.daily.captures, 0),
      claimed: Array.isArray(raw.daily.claimed) ? raw.daily.claimed : [], signed: !!raw.daily.signed,
    } : base.daily,
    achievementsClaimed: Array.isArray(raw?.achievementsClaimed) ? raw.achievementsClaimed : [],
    totalBattles: num(raw?.totalBattles, 0), totalCaptures: num(raw?.totalCaptures, 0), totalEvolves: num(raw?.totalEvolves, 0),
    clearedStars: raw?.clearedStars && typeof raw.clearedStars === "object" ? raw.clearedStars : {},
    followUid: raw?.followUid && ownedUids.has(raw.followUid) ? raw.followUid : (team9.find(Boolean) ?? finalOwned[0]!.uid),
    towerFloor: Math.max(1, Math.floor(num(raw?.towerFloor, 1))), arenaPoints: num(raw?.arenaPoints, 1000),
    dispatch: raw?.dispatch && ownedUids.has(raw.dispatch.uid) ? raw.dispatch : null,
    houseGiftDate: typeof raw?.houseGiftDate === "string" ? raw.houseGiftDate : "",
    exploreDate: typeof raw?.exploreDate === "string" ? raw.exploreDate : "",
    themeClaimDate: typeof raw?.themeClaimDate === "string" ? raw.themeClaimDate : "",
    capturePity: Math.max(0, Math.floor(num(raw?.capturePity, 0))),
    exploreChain: Math.max(0, Math.floor(num(raw?.exploreChain, 0))),
    chestClaims: raw?.chestClaims && typeof raw.chestClaims === "object" ? raw.chestClaims : {},
    legendShards: raw?.legendShards && typeof raw.legendShards === "object" ? Object.fromEntries(Object.entries(raw.legendShards).filter(([, v]) => typeof v === "number" && v > 0)) : {},
    dexMilestones: Array.isArray(raw?.dexMilestones) ? raw.dexMilestones : [],
    shinyDex: Array.isArray(raw?.shinyDex) ? [...new Set(raw.shinyDex.map(mapId).filter((id) => validSpecies.has(id)))] : [],
    egg: raw?.egg && validSpecies.has(mapId(raw.egg!.speciesId)) ? { ...raw.egg, speciesId: mapId(raw.egg.speciesId) } : null,
    lang: raw?.lang === "zh" || raw?.lang === "en" ? raw.lang : undefined,
    typeBalls: raw?.typeBalls && typeof raw.typeBalls === "object" ? raw.typeBalls : {},
    starTokens: raw?.starTokens && typeof raw.starTokens === "object" ? raw.starTokens : {},
    starShards: raw?.starShards && typeof raw.starShards === "object" ? raw.starShards : {},
    starTrial: Array.isArray(raw?.starTrial) ? raw.starTrial.filter((x) => typeof x === "number") : [],
    eliteCleared: Math.min(5, Math.max(0, Math.floor(num(raw?.eliteCleared, 0)))),
    questClaimed: Array.isArray(raw?.questClaimed) ? raw.questClaimed : [],
    tradeDate: raw?.tradeDate && typeof raw.tradeDate === "object" ? raw.tradeDate : {},
    // 明星旧试炼（成年→超级）对应新阶段成熟→超级（stage 2），已通过的不重打
    evoTrial: Array.isArray(raw?.evoTrial) ? [...new Set(raw.evoTrial.filter((x) => typeof x === "string")
      .flatMap((x) => { const [c, st] = x.split("-"); return st === "1" && STAR_CHAINS.includes(Number(c)) ? [x, `${c}-2`] : [x]; }))] : [],
    vipPoints: Math.max(0, Math.floor(num(raw?.vipPoints, 0))),
    vipGiftDate: typeof raw?.vipGiftDate === "string" ? raw.vipGiftDate : "",
    settings: { speed: [1, 2, 4].includes(raw?.settings?.speed ?? 1) ? raw!.settings!.speed : 1, reduceFx: !!raw?.settings?.reduceFx, perfMode: raw?.settings?.perfMode === "smooth" || raw?.settings?.perfMode === "quality" ? raw.settings.perfMode : "auto" },
    guideSeen: !!raw?.guideSeen,
    training: Array.isArray(raw?.training) ? [...new Set(raw.training.filter((u) => ownedUids.has(u)))].slice(0, 5) : [],
    furniture: Array.isArray(raw?.furniture) ? raw.furniture.filter((id) => FURNITURE.some((f) => f.id === id)) : [],
    homeBg: HOME_BGS.some((b) => b.id === raw?.homeBg) ? raw!.homeBg : "meadow",
    ownedBgs: Array.from(new Set(["meadow", ...(Array.isArray(raw?.ownedBgs) ? raw.ownedBgs.filter((id) => HOME_BGS.some((b) => b.id === id)) : [])])),
    homeSettleAt: typeof raw?.homeSettleAt === "number" ? raw.homeSettleAt : Date.now(),
    titleTier: typeof raw?.titleTier === "number" ? Math.min(10, Math.max(0, Math.floor(raw.titleTier))) : Math.min(10, Math.floor(Math.max(1, Math.floor(num(raw?.playerLevel, 1))) / 10)),
    interact: raw?.interact && typeof raw.interact.date === "string" ? { date: raw.interact.date, count: Math.max(0, Math.floor(num(raw.interact.count, 0))), mood: Math.min(100, Math.max(0, num(raw.interact.mood, 50))) } : { date: "", count: 0, mood: 50 },
    outfit: (() => { const o = raw?.outfit && typeof raw.outfit === "object" ? { gender: "asia-boy", skin: "natural", hat: "", eyes: "", top: "", bottom: "", shoes: "", board: "", ...raw.outfit } : { gender: "asia-boy", skin: "natural", hat: "", eyes: "", top: "", bottom: "", shoes: "", board: "" };
      const gMap: Record<string, string> = { "\u{1F9D1}": "asia-boy", "\u{1F469}": "asia-girl", "\u{1F9D2}": "asia-boy", "\u{1F475}": "asia-girl", man: "asia-boy", woman: "asia-girl", boy: "asia-boy", elder: "asia-girl" };
      if (gMap[o.gender]) o.gender = gMap[o.gender]!;
      if (!["asia-boy", "asia-girl", "euro-boy", "euro-girl"].includes(o.gender)) o.gender = "asia-boy";
      if (!["fair", "natural", "wheat", "deep"].includes(o.skin)) o.skin = "natural";
      const slotMap: Record<string, string> = { "\u{1F9E2}": "hat-cap", "\u{1F451}": "hat-crown", "\u{1F9B0}": "hat-wig", "\u{1F3A9}": "hat-wizard", "\u{1F576}\uFE0F": "eyes-sun", "\u{1F60E}": "eyes-sun", "\u{1F929}": "eyes-star", "\u{1F9E5}": "top-hoodie", "\u{1F94B}": "top-armor", "\u{1F457}": "top-dress", "\u{1F456}": "bottom-jeans", "\u{1FA70}": "bottom-skirt", "\u{1F45F}": "shoes-run", "\u{1F97E}": "shoes-boots", "\u{1F6F9}": "board-skate", "\u{1F3C4}": "board-surf", "\u{1FABD}": "board-wings", "\u{1F455}": "" };
      for (const k of ["hat", "eyes", "top", "bottom", "shoes", "board"]) { const v = (o as Record<string, string>)[k] ?? ""; if (v && !(v in WEAR_IMG)) (o as Record<string, string>)[k] = slotMap[v] ?? ""; }
      return o; })(),
    ownedOutfit: Array.isArray(raw?.ownedOutfit) ? raw.ownedOutfit.filter((x) => typeof x === "string") : [],
    arena: normalizeArena((raw as GameState)?.arena),
    furniturePos: (() => { const fp = (raw as GameState)?.furniturePos; const out: Record<string, { x: number; y: number }> = {};
      if (fp && typeof fp === "object") for (const f of FURNITURE) { const v = fp[f.id]; if (v && typeof v.x === "number" && typeof v.y === "number") out[f.id] = { x: Math.min(95, Math.max(5, v.x)), y: Math.min(94, Math.max(14, v.y)) }; }
      return out; })(),
    story: (() => { const st = (raw as GameState)?.story;
      return { chapter: Math.min(18, Math.max(0, Math.floor(num(st?.chapter, 0)))),
        claimed: Array.isArray(st?.claimed) ? st.claimed.filter((x) => typeof x === "string") : [],
        seen: Array.isArray(st?.seen) ? st.seen.filter((x) => typeof x === "string") : [] }; })(),
    towerBest: Math.max(0, Math.floor(num((raw as GameState)?.towerBest, 0))),
    towerSweepDate: typeof (raw as GameState)?.towerSweepDate === "string" ? (raw as GameState).towerSweepDate : "",
  };
  // 18 地区迁移：旧存档已通关到的最远关卡之前全部视为已通关，进度不倒退
  {
    const clearedSet = new Set(g.cleared);
    let maxGlobal = -1;
    for (const st of STAGES) if (clearedSet.has(st.id)) maxGlobal = Math.max(maxGlobal, st.globalIndex);
    if (maxGlobal >= 0) for (const st of STAGES) if (st.globalIndex <= maxGlobal) clearedSet.add(st.id);
    g.cleared = [...clearedSet];
  }
  // 家园仓库/背包迁移：旧存档精灵全进仓库，当前阵容自动进背包并保持阵型
  {
    const capRaw = Math.floor(num((raw as GameState)?.backpackCap, 10));
    g.backpackCap = [10, 12, 15].includes(capRaw) ? capRaw : 10;
    const rawPack = Array.isArray((raw as GameState)?.backpack) ? (raw as GameState).backpack : [];
    const pack: string[] = [];
    for (const u of [...g.team.filter((x): x is string => !!x), ...rawPack]) {
      if (ownedUids.has(u) && !pack.includes(u) && pack.length < g.backpackCap) pack.push(u);
    }
    if (pack.length === 0) {
      const strongest = [...finalOwned].sort((a, b) =>
        powerOf(speciesById(b.speciesId), b.level, b.star, b.talent, b.rune) - powerOf(speciesById(a.speciesId), a.level, a.star, a.talent, a.rune));
      for (const o of strongest) { if (pack.length >= Math.min(g.backpackCap, 7)) break; pack.push(o.uid); }
    }
    g.backpack = pack;
    // 阵型只能用背包精灵（迁移后阵容已在背包内，这里兜底剔除异常站位）
    g.team = g.team.map((u) => (u && pack.includes(u) ? u : null));
    if (!g.team.some(Boolean) && pack[0]) g.team[0] = pack[0];
    const rawLocked = Array.isArray((raw as GameState)?.locked) ? (raw as GameState).locked : [];
    g.locked = rawLocked.filter((u) => ownedUids.has(u));
    const rawPresets = Array.isArray((raw as GameState)?.presets) ? (raw as GameState).presets : [];
    g.presets = rawPresets.slice(0, 3).map((pr) => ({
      name: typeof pr?.name === "string" && pr.name ? pr.name.slice(0, 8) : "预设队伍",
      team: Array.from({ length: 9 }, (_, i) => { const u = Array.isArray(pr?.team) ? pr.team[i] ?? null : null; return u && ownedUids.has(u) ? u : null; }),
      backpack: (Array.isArray(pr?.backpack) ? pr.backpack : []).filter((u) => ownedUids.has(u)).slice(0, 15),
    }));
  }
  // 阶段重构图鉴补登：已收集高阶段形态的链，新增的中间阶段视为已登记，不让老玩家重刷
  {
    const caught = new Set(g.dexCaught);
    for (const id of [...caught]) {
      const sp = speciesById(id);
      if (sp.stageCount !== 3) for (const c of chainOf(sp)) if (c.stage < sp.stage) caught.add(c.id);
    }
    g.dexCaught = [...caught];
    g.dexSeen = [...new Set([...g.dexSeen, ...g.dexCaught])];
  }
  if (g.daily.date !== todayStr()) {
    g.daily = { date: todayStr(), battles: 0, wins: 0, captures: 0, claimed: [], signed: false };
  }
  // VIP 点数追溯：旧存档按已有徽章/成就/图鉴一次性折算，不让老玩家从零开始
  if (typeof (raw as GameState)?.vipPoints !== "number") {
    const badges = REGIONS.filter((_r, ri) => g.cleared.includes(STAGES[ri * 3 + 2]!.id)).length;
    g.vipPoints = badges * 30 + g.achievementsClaimed.length * 10 + Math.floor(g.dexCaught.length / 5) + STAR_CHAINS.filter((c) => g.dexCaught.some((id) => speciesById(id).chainId === c)).length * 20;
  }
  return regenEnergy(g);
}

function gainExp(o: Owned, amount: number): { owned: Owned; leveled: number } {
  let { level, exp } = o; exp += amount; let leveled = 0;
  while (exp >= expNeedFor(o, level) && level < levelCapOf(o)) { exp -= expNeedFor(o, level); level += 1; leveled += 1; }
  return { owned: { ...o, level, exp }, leveled };
}

/* ---------------- 小组件 ---------------- */
function ElBadge({ el, small }: { el: ElementId; small?: boolean }) {
  const m = ELEMENTS[el];
  return (
    <span className="inline-flex items-center gap-1 rounded-md font-bold"
      style={{ background: `${m.color}2e`, color: "#f3e7c8", border: `1px solid ${m.color}8c`, padding: small ? "1px 7px" : "2px 9px", fontSize: small ? 11 : 12 }}>
      <ElementIcon el={el} size={small ? 15 : 17} />{m.label}系
    </span>
  );
}
function ProfBadge({ chainId, small }: { chainId: number; small?: boolean }) {
  const profId = professionOf(chainId);
  const prof = PROFESSION_INFO[profId];
  return (
    <span className="inline-flex items-center gap-0.5 rounded-md font-bold"
      style={{ background: "rgba(139,124,196,.22)", color: "#ddd3f5", border: "1px solid rgba(139,124,196,.55)", padding: small ? "1px 7px" : "2px 9px", fontSize: small ? 11 : 12 }}>
      <ProfIcon prof={profId} size={small ? 15 : 17} />{prof.name}
    </span>
  );
}
function Stars({ n }: { n: number }) {
  return <span aria-label={`${n}星稀有度`} className="text-[11px] tracking-tight" style={{ color: "#f5a301" }}>{"★".repeat(n)}<span style={{ color: "#ddd3bd" }}>{"★".repeat(5 - n)}</span></span>;
}
function HpBar({ hp, max, h = 8 }: { hp: number; max: number; h?: number }) {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  const color = pct > 50 ? "#3dbb4f" : pct > 25 ? "#f5b301" : "#ef4444";
  return (
    <div className="relative w-full overflow-hidden rounded-full" style={{ height: h, background: "rgba(43,36,64,.35)" }} role="progressbar"aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={`生命${Math.round(pct)}%`}>
      {/* 白色残影条：扣血后延迟平滑追赶，看清掉了多少 */}
      <div className="absolute inset-y-0 left-0 rounded-full bg-white/75 transition-all duration-1000" style={{ width: `${pct}%`, transitionDelay: "380ms" }} />
      <div className={`relative h-full rounded-full transition-all duration-300 ${pct <= 25 && pct > 0 ? "low-hp" : ""}`} style={{ width: `${pct}%`, background: `linear-gradient(180deg, ${color}cc, ${color})` }} />
    </div>
  );
}
function CoinIcon({ kind }: { kind: "gold" | "gem" | "energy" }) {
  if (kind === "gold") return <ItemIcon id="gold" size={20} />;
  if (kind === "gem") return <ItemIcon id="gem" size={20} />;
  return <ItemIcon id="energy" size={20} />;
}
const panel = "ui-panel";
const panelStyle = { background: "linear-gradient(165deg,rgba(30,34,72,.88),rgba(14,17,42,.92))", border: "1px solid rgba(216,178,106,.34)", boxShadow: "0 18px 44px rgba(3,5,20,.5), inset 0 1px 0 rgba(255,243,207,.14)", backdropFilter: "blur(14px) saturate(1.25)", color: "#f3e7c8" } as const;
const MUTED_BTN: Record<string, string> = { "#ff7a2f": "#b9822e", "#ff8a3d": "#b9822e", "#f5a301": "#b9822e", "#e91e63": "#9c4a68", "#ef4444": "#a83e3e", "#2fb9e8": "#3f7d9e", "#58c96b": "#3f7d55", "#2e9e5b": "#3f7d55", "#8e44ad": "#6d4a86", "#5b4a8a": "#55497d", "#9aa3b8": "#5d6378", "#b07908": "#a67c2e" };
function BigButton({ children, onClick, disabled, color = "#b9822e", ariaLabel }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; color?: string; ariaLabel?: string }) {
  const c = MUTED_BTN[color] ?? color;
  return (
    <button type="button"aria-label={ariaLabel} onClick={onClick} disabled={disabled}
      className="ui-btn-big px-5 py-3 text-[15px] disabled:opacity-45"
      style={{ background: `linear-gradient(180deg, ${c}e6, ${c}b8)`, border: "1px solid rgba(255,240,205,.55)", boxShadow: `inset 0 1px 0 rgba(255,255,255,.35), inset 0 0 0 1px rgba(0,0,0,.12), 0 10px 24px rgba(3,5,20,.45)` }}>
      {children}
    </button>
  );
}

/* ---------------- 战斗类型 ---------------- */
interface Combatant {
  key: string; side: "player" | "enemy"; slot: number; uid?: string;
  speciesId: number; level: number; hp: number; maxHp: number;
  atk: number; def: number; spd: number; charge: number; shield: number; statuses: StatusInst[]; summon?: boolean; summonTurns?: number; skillCd?: number; reviveSeed?: boolean; shiny?: boolean; el?: ElementId; saint?: boolean;
}
type ActionKind = "attack" | "skill" | "ult" | "heal" | "shield" | "buff" | "debuff" | "control" | "summon" | "dot" | "skip";
interface BattleAction {
  id: number; actorKey: string; actorSide: "player" | "enemy"; skill: string; ult: boolean;
  actorSpeciesId: number; comboWith?: number; comboMembers?: number[]; comboSize?: number; kind: ActionKind;
  hits: HitFx[];
}
interface Battle {
  id: string;
  stage: Stage;
  players: Combatant[]; enemies: Combatant[];
  queue: string[]; phase: "fighting" | "capture" | "settled" | "defeat";
  last: BattleAction | null; log: string[]; speed: 1 | 2 | 4; auto: boolean;
  rewards: { gold: number; spiritExp: number; playerExp: number; item: string | null; leveledNames: string[] } | null;
  capturable: { speciesId: number; level: number; statusKinds?: string[]; shiny?: boolean }[]; bossEnraged?: boolean;
  heroBanners?: { speciesId: number; name: string; desc: string; side: "player" | "enemy" }[];
  heroFx?: { player: { crit: number; regen: number; chargePerRound: number }; enemy: { crit: number; regen: number; chargePerRound: number } };
  leaders?: { key: string; side: "player" | "enemy"; name: string; leaderPct: number; isStar: boolean; baseActive: boolean; resolved?: boolean }[];
  captureMsg: string | null; capturedName: string | null; grantSpeciesId?: number; rounds: number; ultUsed: boolean; conditions?: { label: string; done: boolean }[];
  /** 明星团战：已倒下成员数（团怒层数）/ CP 援军是否已加入。 */
  teamDeaths?: number; cpJoined?: boolean;
  /** 合体技冷却：comboId -> 上次释放回合。 */
  comboUsed?: Record<string, number>;
}


/* ---------------- 状态效果体系（规则与显示共用同一份定义） ---------------- */
type StatusKind = "poison" | "burn" | "freeze" | "stun" | "slow" | "silence" | "break" | "atkUp" | "regen";
interface StatusInst { kind: StatusKind; turns: number; stacks: number; power: number }
interface HitFx { key: string; dmg: number; crit: boolean; mult: number; absorbed?: number; killed?: boolean; effects?: { label: string; color: string }[] }
const STATUS_INFO: Record<StatusKind, { label: string; icon: string; color: string; desc: string }> = {
  poison: { label: "中毒", icon: "", color: "#b6f09c", desc: "每回合行动前受到持续伤害，可叠加3层" },
  burn: { label: "灼烧", icon: "", color: "#ffb74d", desc: "每回合行动前受到持续伤害，可叠加3层" },
  freeze: { label: "冰冻", icon: "", color: "#a8ecff", desc: "无法行动1回合，冰块碎裂后解除" },
  stun: { label: "眩晕", icon: "", color: "#ffe082", desc: "无法行动1回合" },
  slow: { label: "减速", icon: "", color: "#b39ddb", desc: "速度-40%、气势获取减半，持续2回合" },
  silence: { label: "沉默", icon: "", color: "#ce93d8", desc: "不能释放主动技能与超杀，只能普攻，持续2回合" },
  break: { label: "破防", icon: "", color: "#ffab91", desc: "防御-20%/层，可叠加3层，持续2回合" },
  atkUp: { label: "攻击提升", icon: "", color: "#ffe082", desc: "攻击+20%/层，持续3回合" },
  regen: { label: "再生", icon: "", color: "#a5d6a7", desc: "每回合回复生命，持续2回合" },
};
const DEBUFF_KINDS: StatusKind[] = ["poison", "burn", "freeze", "stun", "slow", "silence", "break"];
const hasStatus = (c: Combatant, k: StatusKind) => c.statuses.some((x) => x.kind === k);
const atkUpOf = (c: Combatant) => Math.min(0.8, c.statuses.filter((x) => x.kind === "atkUp").reduce((a, x) => a + x.power * x.stacks, 0));
const defDownOf = (c: Combatant) => Math.min(0.6, c.statuses.filter((x) => x.kind === "break").reduce((a, x) => a + 0.2 * x.stacks, 0));
const spdOf = (c: Combatant) => c.spd * (hasStatus(c, "slow") ? 0.6 : 1);
function addStatus(list: StatusInst[], inst: StatusInst): StatusInst[] {
  const cap = inst.kind === "poison" || inst.kind === "burn" || inst.kind === "break" ? 3 : inst.kind === "atkUp" ? 4 : 1;
  const ex = list.find((x) => x.kind === inst.kind);
  if (!ex) return [...list, { ...inst, stacks: Math.min(cap, inst.stacks) }];
  return list.map((x) => x.kind === inst.kind
    ? { ...x, turns: Math.max(x.turns, inst.turns), stacks: Math.min(cap, x.stacks + inst.stacks), power: Math.max(x.power, inst.power) }
    : x);
}
const statusSummary = (c: Combatant) => c.statuses.map((x) => `${STATUS_INFO[x.kind].label}${x.stacks > 1 ? `×${x.stacks}` : ""}(${x.turns}回合)`).join(" ");

/* 捕捉博弈（借鉴宝可梦系）：打残血+上状态+选对球。传说基础率仅6%，高级球+15%、传说球+35%，
   保底每败+2%（上限+20%）且永不保底必中；史诗25%、稀有55%、普通85%，非传说8连败必中。 */
function captureChance(rarity: number, ball: "ball" | "super" | "legend" | "type", pity: number, weakenBonus = 0): number {
  if (rarity >= 5) {
    const ballBonus = ball === "legend" ? 0.35 : ball === "type" ? 0.3 : ball === "super" ? 0.15 : 0;
    return Math.min(0.85, 0.06 + ballBonus + Math.min(0.2, pity * 0.02) + weakenBonus);
  }
  if (pity >= 8) return 1;
  const base = [0, 0.92, 0.85, 0.55, 0.25][rarity] ?? 0.5;
  return Math.min(0.97, base + (ball === "type" ? 0.3 : ball === "super" ? 0.25 : ball === "legend" ? 0.1 : 0) + Math.min(0.4, pity * 0.05) + weakenBonus);
}
/** 削弱加成：击败残血 +10%，每种负面状态（中毒/灼烧/眩晕/冰冻/沉默/破防）+6%，上限 +28% */
function weakenBonusOf(statusKinds: string[]): number {
  const debuffs = statusKinds.filter((k) => ["poison", "burn", "stun", "freeze", "silence", "break", "slow"].includes(k)).length;
  return Math.min(0.28, 0.1 + debuffs * 0.06);
}

/* ---------------- 合成音效（无外部音频文件） ---------------- */
let sfxOn = true;
let audioCtx: AudioContext | null = null;
function tone(freq: number, dur: number, type: OscillatorType, vol: number, when = 0) {
  if (!sfxOn || typeof window === "undefined") return;
  try {
    audioCtx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (audioCtx.state === "suspended") void audioCtx.resume();
    const o = audioCtx.createOscillator(); const g = audioCtx.createGain();
    const t = audioCtx.currentTime + when;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + dur);
  } catch { /* 音频不可用时静默 */ }
}
function playSfx(kind: "click" | "hit" | "crit" | "heal" | "ult" | "win" | "lose" | "capture") {
  if (kind === "click") tone(660, 0.07, "triangle", 0.05);
  else if (kind === "hit") { tone(180, 0.14, "sawtooth", 0.07); tone(90, 0.18, "square", 0.05, 0.02); }
  else if (kind === "crit") { tone(880, 0.12, "square", 0.07); tone(1320, 0.2, "square", 0.06, 0.07); }
  else if (kind === "heal") { tone(523, 0.16, "sine", 0.06); tone(784, 0.22, "sine", 0.06, 0.1); }
  else if (kind === "ult") { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, "triangle", 0.08, i * 0.09)); }
  else if (kind === "win") { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, "triangle", 0.08, i * 0.13)); }
  else if (kind === "lose") { [392, 330, 262].forEach((f, i) => tone(f, 0.34, "sine", 0.07, i * 0.16)); }
  else if (kind === "capture") { tone(988, 0.14, "sine", 0.07); tone(1318, 0.26, "sine", 0.07, 0.12); }
}

/** 中英语言切换（封面与设置共用）：一键即时生效，记住选择。 */
function LangToggle({ lang, onChange }: { lang: Lang; onChange: (l: Lang) => void }) {
  return (
    <div data-no-translate className="inline-flex items-center gap-1 rounded-full p-1 shadow-lg" style={{ background: "rgba(20,38,92,.88)", border: "1px solid rgba(232,197,120,.6)" }} role="group"aria-label="Language / 语言">
      {([["zh", "中文"], ["en", "English"]] as const).map(([id, label]) => (
        <button key={id} type="button"aria-pressed={lang === id} onClick={() => onChange(id)}
          className="rounded-full px-3 py-1.5 text-sm font-black transition active:scale-95"
          style={lang === id ? { background: "linear-gradient(180deg,#f6e7c1,#dcc08a)", color: "#3d2f10" } : { color: "#b9c6ee" }}>
          {label}
        </button>
      ))}
    </div>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const saveQuery = useQuery({ queryKey: ["save"], queryFn: () => offlineApi.getSave() });
  const [game, setGame] = useState<GameState | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [introDone, setIntroDone] = useState(false);
  const demoRef = useRef(false);
  const pendingDemoRef = useRef(false);
  const [toast, setToast] = useState<string | null>(null);
  const [battle, setBattle] = useState<Battle | null>(null);
  const [stageSheet, setStageSheet] = useState<Stage | null>(null);
  const [detailUid, setDetailUid] = useState<string | null>(null);
  const [dexSpecies, setDexSpecies] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(() => { try { return localStorage.getItem("spirit-sound") !== "off"; } catch { return true; } });
  const [lang, setLangState] = useState<Lang>(() => initialLang());
  const changeLang = useCallback((l: Lang) => {
    setGlobalLang(l);
    setLangState(l);
    setGame((prev) => (prev ? { ...prev, lang: l } : prev));
  }, []);
  useEffect(() => {
    setGlobalLang(lang);
    if (lang !== "en") return;
    return installTranslator();
  }, [lang]);
  useEffect(() => {
    sfxOn = soundOn;
    try { localStorage.setItem("spirit-sound", soundOn ? "on" : "off"); } catch { /* ignore */ }
    if (!soundOn) return;
    const notes = [523, 659, 784, 659, 587, 784, 880, 784];
    let i = 0;
    const t = window.setInterval(() => { tone(notes[i % notes.length]!, 0.9, "sine", 0.018); i += 1; }, 1600);
    return () => window.clearInterval(t);
  }, [soundOn]);
  const toastTimer = useRef<number | undefined>(undefined);
  const battleRef = useRef<Battle | null>(null);
  battleRef.current = battle;
  const pendingUlt = useRef<string | null>(null);
  const autoPref = useRef(true);
  const pendingCombo = useRef<string | null>(null);
  const defeatHandled = useRef<string>("");
  const rewardsApplied = useRef(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    if (saveQuery.data && !loaded) {
      if (saveQuery.data.state) {
        try {
          const parsed = JSON.parse(saveQuery.data.state) as GameState;
          if (parsed.lang === "zh" || parsed.lang === "en") { setGlobalLang(parsed.lang); setLangState(parsed.lang); }
          const settled = settleHome(normalize(parsed));
          setGame(settled.game);
          if (settled.notes.length) window.setTimeout(() => showToast(settled.notes.slice(0, 2).join(" · ")), 600);
        } catch { setGame(null); }
      }
      setLoaded(true);
    }
  }, [saveQuery.data, loaded]);

  const saveMut = useMutation({ mutationFn: (state: string) => offlineApi.saveGame(state), onError: () => {} });
  useEffect(() => {
    const t = window.setInterval(() => {
      setGame((g) => {
        if (!g) return g;
        const r = settleHome(g);
        if (r.notes.length) showToast(r.notes.slice(0, 2).join(" · "));
        return r.game;
      });
    }, 60000);
    return () => window.clearInterval(t);
  }, [showToast]);
  const saveTimer = useRef<number | undefined>(undefined);
  const gameRef = useRef<GameState | null>(null);
  gameRef.current = game;
  const saveInFlight = useRef(false);
  const saveDirty = useRef(false);
  const flushSave = useCallback(() => {
    if (demoRef.current || !gameRef.current) return;
    if (saveInFlight.current) { saveDirty.current = true; return; }
    saveInFlight.current = true;
    saveDirty.current = false;
    saveMut.mutate(JSON.stringify(gameRef.current), {
      onSettled: () => { saveInFlight.current = false; if (saveDirty.current) flushSave(); },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!loaded || !game || demoRef.current) return;
    /* v1.4.0 存档节流：1.2s 防抖、只序列化最新一份、串行发送防旧档覆盖新档；
       切后台/关页面时立即落盘（localStorage 同步写），不丢进度。 */
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(flushSave, 1200);
  }, [game, loaded, flushSave]);
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === "hidden") flushSave(); };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", flushSave);
    return () => { document.removeEventListener("visibilitychange", onHide); window.removeEventListener("pagehide", flushSave); };
  }, [flushSave]);


  const update = useCallback((fn: (g: GameState) => GameState) => {
    setGame((prev) => (prev ? fn(prev) : prev));
  }, []);

  const ownedByUid = useCallback((u: string | null) => game?.owned.find((o) => o.uid === u) ?? null, [game]);
  const teamOwned = useMemo(() => (game ? game.team.map((u) => game.owned.find((o) => o.uid === u) ?? null) : []), [game]);
  const nextStage = useMemo(() => (game ? STAGES.find((s) => !game.cleared.includes(s.id)) ?? STAGES[STAGES.length - 1]! : STAGES[0]!), [game]);
  const stageUnlocked = useCallback((s: Stage) => !game || s.globalIndex === 0 || game.cleared.includes(STAGES[s.globalIndex - 1]!.id), [game]);

  /* ---------- 战斗 ---------- */

  const startDemo = () => {
    const teamOwned: Owned[] = STAR_GROUPS[0]!.chains.map((c) => ({
      uid: uid(), speciesId: SPECIES.find((x) => x.chainId === c && x.isFinal)!.id,
      level: 40, exp: 0, star: 2, affection: 50, talent: null, rune: 2,
    }));
    const temp = newGame("见习训练师", teamOwned[0]!.speciesId);
    temp.owned = teamOwned;
    temp.team = [teamOwned[0]!.uid, teamOwned[1]!.uid, teamOwned[2]!.uid, null, teamOwned[3]!.uid, null, null, teamOwned[4]!.uid, null];
    temp.backpack = teamOwned.map((o) => o.uid);
    temp.energy = ENERGY_MAX; temp.energyInfinite = true;
    demoRef.current = true;
    pendingDemoRef.current = true;
    setGame(temp);
  };

  const startBattle = useCallback((stage: Stage & { poolIds?: number[] }, grantSpeciesIdRaw?: number) => {
    if (!game) return;
    const grantSpeciesId = grantSpeciesIdRaw && grantSpeciesIdRaw > 0 ? grantSpeciesIdRaw : undefined;
    const team = game.team.map((u) => game.owned.find((o) => o.uid === u)).filter((o): o is Owned => !!o);
    if (team.length === 0) { showToast("阵容是空的，先去布阵放上精灵！"); setTab("team"); return; }
    const fresh = regenEnergy(game);
    const cost = energyCostOf(stage);
    if (!fresh.energyInfinite && cost > 0 && fresh.energy < cost) {
      showToast(`体力不足：${stage.name}需 ${cost} 体力（现有 ${fresh.energy}/${ENERGY_MAX}，每5分钟恢复1点）`);
      update(() => fresh);
      return;
    }
    if (cost > 0 && !fresh.energyInfinite) update(() => ({ ...fresh, energy: fresh.energy - cost }));
    const teamChains = team.map((o) => speciesById(o.speciesId).chainId);
    const bondMult = (chainId: number) => {
      let m = 1;
      for (const b of BONDS) {
        const count = b.chains.filter((c) => teamChains.includes(c)).length;
        if (b.chains.includes(chainId) && count >= 2) m += count >= b.chains.length ? 0.18 : 0.08;
      }
      for (const cp of CP_PAIRS) {
        if ((cp.a === chainId && teamChains.includes(cp.b)) || (cp.b === chainId && teamChains.includes(cp.a))) m += 0.12;
      }
      return m;
    };
    const teamProfs = team.map((o) => professionOf(speciesById(o.speciesId).chainId));
    const doubleGuardian = teamProfs.filter((x) => x === "guardian").length >= 2;
    const healSupport = teamProfs.includes("healer") && teamProfs.includes("support");
    const players: Combatant[] = team.map((o) => {
      const sp = speciesById(o.speciesId); const st = ownedStats(o);
      const slot = game.team.indexOf(o.uid);
      const profRow = PROFESSION_INFO[professionOf(sp.chainId)].row;
      const gridRow = Math.floor(slot / 3);
      const posOk = profRow === "any" ? gridRow === 1 : profRow === "front" ? gridRow === 0 : gridRow === 2;
      const dexBonus = 1 + Math.min(0.12, Math.floor(game.dexCaught.length / 27) * 0.02 + BONDS.filter((b) => b.chains.every((c) => game.dexCaught.some((id) => speciesById(id).chainId === c))).length * 0.02);
      const tb = trainerBuffOf(game.playerLevel, game.titleTier);
      const m = bondMult(sp.chainId) * (posOk ? 1.06 : 1) * (healSupport ? 1.08 : 1) * dexBonus;
      const maxHp = Math.round(st.maxHp * m * (1 + tb.hpPct / 100));
      return { key: `p-${o.uid}`, side: "player", slot: game.team.indexOf(o.uid), uid: o.uid, speciesId: o.speciesId, el: branchElOf(o), shiny: o.shiny, saint: !!o.saint, level: o.level, hp: maxHp, maxHp, atk: Math.round(st.atk * m * (1 + tb.atkPct / 100)), def: Math.round(st.def * m * (doubleGuardian ? 1.1 : 1)), spd: Math.round(st.spd * (1 + tb.spdPct / 100)), charge: 0, shield: (mechanicOf(sp.chainId) === "shield" || professionOf(sp.chainId) === "guardian") ? Math.round(maxHp * 0.15) : 0, statuses: [] };
    });
    const isSpecialStage = /^(tower-|arena-|res-|star-|demo-|legend-|elite-|king-|starfinal-|startry-|starteam-|starcontract-|title-|evotrial-)/.test(stage.id);
    const pool = isSpecialStage
      ? SPECIES.filter((x) => x.stage === 0 && x.rarity < 5 && !STAR_CHAIN_IDS.has(x.chainId))
      : regionPool(stage.regionIndex);
    const rarePool = isSpecialStage
      ? SPECIES.filter((x) => x.stage === 1 && !x.isFinal && x.rarity < 5 && !STAR_CHAIN_IDS.has(x.chainId))
      : regionRarePool(stage.regionIndex);
    const pickWeighted = (list: typeof pool) => {
      const weights = list.map((x) => [0, 12, 10, 6, 3, 1][x.rarity] ?? 4);
      let roll = Math.random() * weights.reduce((a, b) => a + b, 0);
      for (let i = 0; i < list.length; i++) { roll -= weights[i]!; if (roll <= 0) return list[i]!; }
      return list[list.length - 1]!;
    };
    const rareChance = stage.id.startsWith("wild-") ? Math.min(0.55, 0.22 + game.exploreChain * 0.03) : 0.16;
    const enemySpecies: number[] = [];
    /* 传说深处偶遇：连锁探索≥15 后，野外每场 0.5% 概率本地区传说现身（专属提示），普通池永不刷传说 */
    const legendsHere = regionLegends(stage.regionIndex);
    const legendAppears = stage.id.startsWith("wild-") && game.exploreChain >= 15 && legendsHere.length > 0 && Math.random() < 0.005;
    const legendSpecies = legendAppears ? legendsHere[Math.floor(Math.random() * legendsHere.length)]! : null;
    for (let i = 0; i < Math.min(5, stage.teamSize); i++) {
      if (legendSpecies && i === 0) { enemySpecies.push(legendSpecies.id); continue; }
      if (stage.poolIds?.length) enemySpecies.push(stage.poolIds[i % stage.poolIds.length]!);
      else if (grantSpeciesId && i === 0) enemySpecies.push(grantSpeciesId + 1);
      else if (stage.isBoss && i === 0) enemySpecies.push(stage.region.bossChain * 3 + 3);
      else if (rarePool.length && Math.random() < rareChance) enemySpecies.push(pickWeighted(rarePool).id);
      else enemySpecies.push(pickWeighted(pool).id);
    }
    const shinyChance = (stage.id.startsWith("wild-") ? Math.min(0.08, 0.01 + game.exploreChain * 0.002) : 0.005) + vipPerks(vipLevelOf(game.vipPoints)).shinyPct / 100;
    /* 明星团战/本体战敌阵强化：团羁绊与 CP 羁绊对敌方同样生效（整团+18%、CP同场+12%），
       团战按职业合理站位（守护/强攻前排、突袭中排、治疗/辅助/法术/控制后排），开场带气势。 */
    const teamTier = starTeamTierOf(stage.id);
    const isStarFight = teamTier >= 0 || stage.id.startsWith("starfinal-");
    /* v1.5.6 竞技场难度：段位属性倍率/开场气势/圣阶名额/职业布阵/羁绊，轮次越深越强 */
    const arenaM = /^arena-t(\d)-r\d+-a(\d+)(-revive)?$/.exec(stage.id);
    const arenaTier = arenaM ? Number(arenaM[1]) : -1;
    const arenaAlive = arenaM ? Number(arenaM[2]) : 50;
    const arenaCfg = arenaTier >= 0 ? ARENA_TIERS[arenaTier]! : null;
    const arenaBonus = arenaRoundBonus(arenaAlive);
    const arenaMult = arenaCfg ? arenaCfg.statMult * (1 + arenaBonus * 0.012) * (arenaM?.[3] ? 1.05 : 1) : 1;
    const arenaSaints = arenaCfg ? Math.min(5, arenaCfg.saint + (arenaCfg.saint > 0 && arenaAlive <= 4 ? 1 : 0)) : 0;
    const enemyChains = enemySpecies.map((sid) => speciesById(sid).chainId);
    const enemyBondMult = (chainId: number) => {
      if (!isStarFight && arenaTier < 3) return 1;
      let m = 1;
      for (const b of BONDS) {
        const count = b.chains.filter((c) => enemyChains.includes(c)).length;
        if (b.chains.includes(chainId) && count >= 2) m += count >= b.chains.length ? 0.18 : 0.08;
      }
      for (const cp of CP_PAIRS) {
        if ((cp.a === chainId && enemyChains.includes(cp.b)) || (cp.b === chainId && enemyChains.includes(cp.a))) m += 0.12;
      }
      return m;
    };
    const slotPools: Record<string, number[]> = { front: [1, 0, 2], any: [4, 3, 5], back: [7, 6, 8] };
    const usedSlots = new Set<number>();
    const enemySlot = (sid: number, i: number) => {
      if (teamTier < 0 && arenaTier < 1) return i;
      const row = PROFESSION_INFO[professionOf(speciesById(sid).chainId)].row;
      const pool = [...(slotPools[row] ?? [4]), 1, 4, 7, 0, 3, 6, 2, 5, 8];
      const slot = pool.find((x) => !usedSlots.has(x)) ?? i;
      usedSlots.add(slot);
      return slot;
    };
    const enemies: Combatant[] = enemySpecies.map((sid, i) => {
      const sp = speciesById(sid);
      const lv = teamTier >= 0 || arenaTier >= 0 ? stage.level + (i === 0 ? 2 : 0)
        : Math.max(1, stage.level + (stage.isBoss && i === 0 ? 2 : Math.floor(Math.random() * 3) - 1));
      const st = statsAt(sp, lv);
      const hpScale = stage.isBoss && i === 0 && arenaTier < 0 ? 1.5 : 1;
      const saint = teamTier === 2 || ((stage.id.startsWith("starfinal-") || stage.id.startsWith("starcontract-")) && lv >= 100) || i < arenaSaints;
      const m = enemyBondMult(sp.chainId) * (teamTier >= 0 ? STAR_TEAM[teamTier]!.statMult : arenaMult) * (saint && arenaTier >= 0 ? 1.18 : 1);
      const eMax = Math.round(st.maxHp * hpScale * m);
      return { key: `e-${i}`, side: "enemy", slot: enemySlot(sid, i), speciesId: sid, level: lv, hp: eMax, maxHp: eMax,
        atk: Math.round(st.atk * m), def: Math.round(st.def * m), spd: Math.round(st.spd * (saint && arenaTier >= 0 ? 1.1 : 1)),
        charge: teamTier >= 0 ? STAR_TEAM[teamTier]!.charge : arenaCfg ? Math.min(100, arenaCfg.charge + arenaBonus * 2 + (arenaM?.[3] ? 10 : 0)) : stage.id.startsWith("starfinal-") || stage.id.startsWith("starcontract-") ? 45 : 0,
        saint,
        shield: (mechanicOf(sp.chainId) === "shield" || ((teamTier >= 0 || arenaTier >= 2) && professionOf(sp.chainId) === "guardian")) ? Math.round(eMax * 0.15) : 0,
        statuses: [], shiny: teamTier >= 0 || arenaTier >= 0 ? false : Math.random() < shinyChance };
    });
    /* 英雄技：超级进化且稀有度≥史诗（明星全有）的上阵精灵，满足条件激活基础效果，存活提供领袖效果 */
    const heroBanners: NonNullable<Battle["heroBanners"]> = [];
    const leaders: NonNullable<Battle["leaders"]> = [];
    const heroFx: NonNullable<Battle["heroFx"]> = { player: { crit: 0, regen: 0, chargePerRound: 0 }, enemy: { crit: 0, regen: 0, chargePerRound: 0 } };
    const applyHeroes = (list: Combatant[], side: "player" | "enemy") => {
      const chains = list.filter((c) => !c.summon).map((c) => speciesById(c.speciesId).chainId);
      let hpPct = 0, atkPct = 0, defPct = 0;
      const specials: string[] = [];
      for (const c of list) {
        const csp = speciesById(c.speciesId);
        if (!csp.superForm) continue;
        const hero = heroSkillOf(csp.chainId);
        if (!hero) continue;
        const active = heroCondCount(hero, chains) >= hero.condNeed;
        leaders.push({ key: c.key, side, name: hero.name, leaderPct: hero.leaderPct, isStar: hero.isStar, baseActive: active });
        atkPct += hero.leaderPct; defPct += hero.leaderPct; hpPct += hero.leaderPct;
        if (active) {
          hpPct += hero.hpPct; atkPct += hero.atkPct; defPct += hero.defPct;
          specials.push(hero.special);
          heroBanners.push({ speciesId: c.speciesId, name: hero.name, desc: hero.baseDesc, side });
          if (hero.special === "crit") heroFx[side].crit = Math.min(0.24, heroFx[side].crit + 0.12);
          if (hero.special === "regen") heroFx[side].regen = Math.min(0.06, heroFx[side].regen + 0.03);
          if (hero.special === "charge") heroFx[side].chargePerRound = Math.min(16, heroFx[side].chargePerRound + 8);
        }
      }
      hpPct = Math.min(35, hpPct); atkPct = Math.min(40, atkPct); defPct = Math.min(35, defPct);
      return list.map((c) => {
        const maxHp = Math.round(c.maxHp * (1 + hpPct / 100));
        return { ...c, maxHp, hp: maxHp, atk: Math.round(c.atk * (1 + atkPct / 100)), def: Math.round(c.def * (1 + defPct / 100)),
          shield: c.shield + (specials.includes("shield") ? Math.round(maxHp * 0.15) : 0),
          charge: Math.min(100, c.charge + (specials.includes("charge") ? 25 : 0)),
          reviveSeed: specials.includes("revive") || c.reviveSeed };
      });
    };
    const hasSlowHero = (list: Combatant[]) => {
      const chains = list.map((c) => speciesById(c.speciesId).chainId);
      return list.some((c) => { const h = speciesById(c.speciesId).superForm ? heroSkillOf(speciesById(c.speciesId).chainId) : null; return h?.special === "slowEnemy" && heroCondCount(h, chains) >= h.condNeed; });
    };
    const playersHero = applyHeroes(players, "player");
    const enemiesHero = applyHeroes(enemies, "enemy");
    const playersFinal = hasSlowHero(enemies) ? playersHero.map((c) => ({ ...c, spd: Math.round(c.spd * 0.85) })) : playersHero;
    const enemiesFinal = hasSlowHero(players) ? enemiesHero.map((c) => ({ ...c, spd: Math.round(c.spd * 0.85) })) : enemiesHero;
    rewardsApplied.current = false;
    pendingUlt.current = null;
    update((g) => ({
      ...g, exploreChain: stage.id.startsWith("wild-") ? g.exploreChain + 1 : g.exploreChain,
      dexSeen: Array.from(new Set([...g.dexSeen, ...enemySpecies])),
      daily: { ...g.daily, battles: g.daily.battles + 1 }, totalBattles: g.totalBattles + 1,
    }));
    setStageSheet(null);
    setBattle({
      id: uid(), stage, players: playersFinal, enemies: enemiesFinal, queue: [], phase: "fighting", last: null, speed: (game.settings.speed === 2 ? 2 : game.settings.speed === 4 ? 4 : 1) as 1 | 2 | 4, auto: autoPref.current,
      heroBanners, heroFx, leaders,
      log: [
        ...(heroBanners.length ? [`英雄技激活：${heroBanners.map((h) => `【${h.name}】`).join("、")}`] : []),
        ...(legendSpecies ? [`传说现身！${legendSpecies.name} 从${stage.region.name}深处走出——千载难逢，先上状态再扔传说球！`] : []),
        ...(enemies.some((e) => e.shiny) ? ["异色精灵出现了！捕捉后直接升1星！"] : []),
        ...(teamTier >= 0 ? [`明星团整队战！${stage.name}：整团羁绊与英雄技全激活，团长半血将召 CP 搭档援军合击，成员倒下触发团怒——${STAR_TEAM[teamTier]!.roundLimit} 回合内必须破阵！`] : []),
        ...(arenaCfg ? [`${arenaCfg.name}段位赛对手登场：${arenaDiffTags(arenaTier, arenaAlive).join(" · ")}。先处理治疗/辅助与气势将满的关键位！`] : []),
        teamTier >= 0 || arenaTier >= 0 ? `${enemies.map((e) => `${e.saint ? "圣阶" : ""}${speciesById(e.speciesId).name}`).join("、")} 整队登场！` : `野生的${enemies.map((e) => speciesById(e.speciesId).name).join("、")}出现了！`,
      ],
      rewards: null,
      capturable: stage.id.startsWith("starcontract-") && grantSpeciesId
        ? [{ speciesId: grantSpeciesId, level: Math.max(10, stage.level - 20), shiny: false }]
        : isSpecialStage && !grantSpeciesId ? [] : Array.from(new Map(enemies.map((e) => [e.speciesId, { speciesId: e.speciesId, level: e.level, shiny: e.shiny }])).values()),
      captureMsg: null, capturedName: null, grantSpeciesId, rounds: 1, ultUsed: false,
    });
  }, [game, showToast, update]);

  useEffect(() => {
    if (pendingDemoRef.current && game) {
      pendingDemoRef.current = false;
      const poolIds = STAR_GROUPS[1]!.chains.map((c) => SPECIES.find((x) => x.chainId === c && x.isFinal)!.id);
      startBattle({ id: "demo-star", region: REGIONS[16]!, regionIndex: 16, index: 0, globalIndex: 99, name: "明星大战 · 渊月五极", isBoss: true, level: 40, teamSize: 5, energy: 0, recommendPower: 0, poolIds });
      setBattle((prev) => prev ? { ...prev, players: prev.players.map((c) => ({ ...c, charge: 100 })) } : prev);
    }
  }, [game, startBattle]);

  const finishVictory = useCallback((b: Battle) => {
    b = { ...b, capturable: b.capturable.map((c) => ({ ...c, statusKinds: b.enemies.find((e) => e.speciesId === c.speciesId)?.statuses.map((x) => x.kind) ?? [] })) };
    if (battleRef.current?.id !== b.id) return; // 已撤退/关闭的战斗不再结算复活
    if (rewardsApplied.current) return;
    rewardsApplied.current = true;
    const r = stageRewards(b.stage);
    const deaths = b.players.filter((c) => !c.summon && c.hp <= 0).length;
    const conditions = [
      { label: `10回合内破阵（用了${b.rounds}回合）`, done: b.rounds <= 10 },
      { label: `阵亡不超过1只（阵亡${deaths}只）`, done: deaths <= 1 },
      { label: "释放过超杀技或CP合击", done: b.ultUsed },
      { label: "全员存活破阵", done: deaths === 0 },
      { label: "5回合内速攻破阵", done: b.rounds <= 5 },
    ];
    const stars = 1 + (deaths === 0 ? 1 : 0) + (b.rounds <= 10 ? 1 : 0);
    const condBonus = conditions.filter((c) => c.done).length * 60;
    const itemRoll = Math.random();
    const item = b.stage.isBoss ? "进化石 ×1" : itemRoll < 0.35 ? "经验糖果 ×1" : itemRoll < 0.55 ? "精灵球 ×1" : null;
    const leveledNames: string[] = [];
    let outfitDrop = "";
    update((g) => {
      const vipMult = 1 + vipPerks(vipLevelOf(g.vipPoints)).expGoldPct / 100;
      const teamUids = new Set(g.team.filter(Boolean));
      const trainSet = new Set(g.training);
      const owned = g.owned.map((o) => {
        if (teamUids.has(o.uid)) {
          const res = gainExp(o, Math.round(r.spiritExp * vipMult * (1 + trainerBuffOf(g.playerLevel, g.titleTier).expPct / 100)));
          if (res.leveled > 0) leveledNames.push(`${speciesById(o.speciesId).name} 升到 Lv.${res.owned.level}`);
          return res.owned;
        }
        if (trainSet.has(o.uid)) {
          const res = gainExp(o, Math.round(r.spiritExp * 0.4 * (1 + comfortOf(g) / 200)));
          if (res.leveled > 0) leveledNames.push(`训练中的${speciesById(o.speciesId).name} 升到 Lv.${res.owned.level}`);
          return res.owned;
        }
        return o;
      });
      let pLevel = g.playerLevel; let pExp = g.playerExp + r.playerExp;
      while (pLevel < 100 && pExp >= playerExpNeed(pLevel)) { pExp -= playerExpNeed(pLevel); pLevel += 1; }
      if (pLevel > g.playerLevel) {
        const tb = trainerBuffOf(pLevel, g.titleTier);
        const canChallenge = g.titleTier < 10 && pLevel >= (g.titleTier + 1) * 10;
        leveledNames.push(`训练师升到 Lv.${pLevel}「${TRAINER_TITLES[g.titleTier]}」全队增益提升（攻击+${tb.atkPct}% 生命+${tb.hpPct}% 经验+${tb.expPct}%）${canChallenge ? `；已可挑战称号副本晋升「${TRAINER_TITLES[g.titleTier + 1]}」（地图·称号试炼）` : ""}`);
      }
      const bag = { ...g.bag };
      if (item?.includes("进化石")) bag.stone += 1;
      /* 传说碎片保底：地区Boss胜 +1（轮换本地区未拥有传说）；连锁≥10 野外胜 25% +1 */
      const legendShards = { ...g.legendShards };
      const shardTargets = regionLegends(b.stage.regionIndex).filter((x) => !g.owned.some((o) => speciesById(o.speciesId).chainId === x.chainId));
      const shardTarget = shardTargets.length ? shardTargets[(g.daily.wins + b.stage.regionIndex) % shardTargets.length]! : null;
      if (shardTarget && !b.grantSpeciesId && (b.stage.isBoss || (b.stage.id.startsWith("wild-") && g.exploreChain >= 10 && Math.random() < 0.25))) {
        legendShards[String(shardTarget.chainId)] = Math.min(LEGEND_SHARDS_NEED, (legendShards[String(shardTarget.chainId)] ?? 0) + 1);
        leveledNames.push(`获得传说碎片【${shardTarget.name}】${legendShards[String(shardTarget.chainId)]}/${LEGEND_SHARDS_NEED}`);
      }
      if (item?.includes("糖果")) bag.candy += 1;
      if (item?.includes("精灵球")) bag.ball += 1;
      /* 王者之路爬塔奖励梯度：层数越高金币越多，每 5 层额外进化石、每 10 层传说球 */
      let towerGold = 0;
      if (b.stage.id.startsWith("tower-")) {
        const floor = Number(b.stage.id.split("-")[1]) || 1;
        towerGold = floor * 15;
        if (floor % 5 === 0) { bag.stone += 1; leveledNames.push(`王者之路第${floor}层奖励：进化石 +1`); }
        if (floor % 10 === 0) { bag.legendBall += 1; leveledNames.push(`试炼塔第${floor}层奖励：传说球 +1`); }
      }
      /* 明星信物掉落：地区 Boss / 连锁探索为未拥有的上古/至高明星掉专属信物 */
      const starTokens = { ...g.starTokens };
      if (!b.grantSpeciesId && (b.stage.isBoss || (b.stage.id.startsWith("wild-") && g.exploreChain >= 8))) {
        const targets = STAR_CHAINS.filter((c) => starTierOf(c) >= 1 && !g.owned.some((o) => speciesById(o.speciesId).chainId === c));
        if (targets.length && (b.stage.isBoss || Math.random() < 0.4)) {
          const tc = targets[(g.daily.wins + b.stage.regionIndex) % targets.length]!;
          starTokens[String(tc)] = (starTokens[String(tc)] ?? 0) + 1;
          leveledNames.push(`获得明星信物【${speciesById(tc * 3 + 1).name}】×${starTokens[String(tc)]}`);
        }
      }
      /* 明星团整队战奖励：首通专属称号+钻石+信物/碎片+稀有材料，重复挑战给养成材料 */
      const teamTierR = starTeamTierOf(b.stage.id);
      let teamGems = 0;
      const achievementsClaimed = [...g.achievementsClaimed];
      if (teamTierR >= 0) {
        const bondId = b.stage.id.split("-")[1]!;
        const firstClear = !g.cleared.includes(b.stage.id);
        const groupChains = STAR_GROUPS.find((x) => BONDS.find((bb) => bb.id === bondId)?.chains === x.chains)?.chains
          ?? BONDS.find((bb) => bb.id === bondId)?.chains ?? [];
        if (firstClear) {
          teamGems = 150 + teamTierR * 150;
          bag.stone += 2 + teamTierR * 2; bag.candy += 5 + teamTierR * 5; bag.shards += 30 + teamTierR * 30;
          if (teamTierR === 2) bag.legendBall += 1;
          for (const c of groupChains) {
            if (teamTierR >= 1) starTokens[String(c)] = (starTokens[String(c)] ?? 0) + 2;
          }
          const titleId = `starteam-title-${bondId}`;
          if (!achievementsClaimed.includes(titleId)) achievementsClaimed.push(titleId);
          leveledNames.push(`明星团战首通！称号【${b.stage.name.split("·")[0]?.trim()}征服者】+ 钻石 ${teamGems} + 进化石/糖果/碎片${teamTierR >= 1 ? " + 全团成员信物各2" : ""}${teamTierR === 2 ? " + 传说球1" : ""}`);
        } else {
          bag.shards += 12 + teamTierR * 10; bag.candy += 3 + teamTierR * 2;
          if (Math.random() < 0.5) bag.stone += 1;
          leveledNames.push(`明星团战重复挑战奖励：碎片/糖果养成材料${teamTierR === 2 ? "（至高档更丰厚）" : ""}`);
        }
      }
      /* v1.5.8 专属精灵碎片：试炼塔每10层 / 称号晋升（集齐5枚在结算后兑换提示） */
      {
        const exclGrant = (chain: number) => {
          if (g.owned.some((o) => speciesById(o.speciesId).chainId === chain)) return;
          const key = `excl-${chain}`;
          const have = (legendShards[key] ?? 0) + 1;
          if (have >= 5) {
            legendShards[key] = 0;
            owned.push({ uid: uid(), speciesId: chain * 3 + 1, level: Math.max(10, b.stage.level - 2), exp: 0, star: 0, affection: 30, talent: null, rune: 0, nature: "均衡", iv: 20 });
            leveledNames.push(`专属精灵【${speciesById(chain * 3 + 1).name}】碎片集齐5/5，已加入仓库！`);
          } else {
            legendShards[key] = have;
            leveledNames.push(`专属精灵碎片【${speciesById(chain * 3 + 1).name}】${have}/5（集齐兑换）`);
          }
        };
        if (b.stage.id.startsWith("tower-") && (Number(b.stage.id.split("-")[1]) || 0) % 10 === 0) exclGrant(620);
        if (b.stage.id.startsWith("title-") && Number(b.stage.id.split("-")[1]) > g.titleTier) exclGrant(740);
      }
      /* 终局/试炼进度与 VIP 点数 */
      const eliteCleared = b.stage.id.startsWith("elite-") ? Math.max(g.eliteCleared, Number(b.stage.id.split("-")[1]) + 1) : g.eliteCleared;
      const starTrial = b.stage.id.startsWith("startry-") ? Array.from(new Set([...g.starTrial, Number(b.stage.id.split("-")[1])])) : g.starTrial;
      /* 明星本体战胜利只掉碎片/印记，不直接得到；集齐后契约战胜利才进入捕捉环节 */
      const starShards = { ...g.starShards };
      if (b.stage.id.startsWith("starfinal-")) {
        const chain = Number(b.stage.id.split("-")[1]);
        const drop = starTierOf(chain) === 0 ? 2 : starTierOf(chain) === 1 ? 3 : 4;
        starShards[String(chain)] = (starShards[String(chain)] ?? 0) + drop;
        leveledNames.push(`明星碎片【${speciesById(chain * 3 + 1).name}】+${drop}（现有 ${starShards[String(chain)]}，集齐后打契约战捕捉）`);
      }
      /* 日常副本难度档奖励：res-*-t{0..3} 普通/困难/噩梦/圣阶 */
      const resTier = b.stage.id.startsWith("res-") ? Number(b.stage.id.split("-t")[1] ?? 0) : -1;
      let resGold = 0;
      if (resTier >= 0) {
        resGold = DUNGEON_TIERS[resTier]!.gold;
        bag.candy += DUNGEON_TIERS[resTier]!.candy;
        if (resTier >= 1) bag.shards += DUNGEON_TIERS[resTier]!.shards;
        if (resTier >= 2 && Math.random() < (resTier === 3 ? 0.65 : 0.3)) { bag.saintStone += 1; leveledNames.push("掉落通圣石 ×1（100级精灵晋升圣阶）"); }
        if (resTier === 3 && Math.random() < 0.4) bag.legendBall += 1;
        leveledNames.push(` ${DUNGEON_TIERS[resTier]!.diff}副本奖励：金币+${resGold} 糖果+${DUNGEON_TIERS[resTier]!.candy}`);
        /* v1.5.4 日常副本掉落可穿服装（未拥有优先，难度越高概率越高） */
        const dropPool = OUTFIT_ITEMS.filter((i) => i.src === "dungeon" && !g.ownedOutfit.includes(i.id));
        if (dropPool.length && Math.random() < 0.1 + resTier * 0.06) {
          const drop = dropPool[Math.floor(Math.random() * dropPool.length)]!;
          outfitDrop = drop.id;
          leveledNames.push(`副本掉落服装【${drop.name}】！去形象工坊穿上试试`);
        }
      }
      if (teamTierR === 2 && Math.random() < 0.8) { bag.saintStone += 1; leveledNames.push("至高团战掉落通圣石 ×1"); }
      /* 称号副本通关才得称号与增益；v1.5.8 首通另发试炼奖励（与预览同一常量） */
      let titleTier = g.titleTier;
      let titleGold = 0; let titleGems = 0;
      if (b.stage.id.startsWith("title-")) {
        const tier = Number(b.stage.id.split("-")[1]);
        if (tier > titleTier) {
          titleTier = tier;
          const tr = titleRewardOf(tier);
          titleGold = tr.gold; titleGems = tr.gems;
          bag.candy += tr.candy; bag.stone += tr.stone; bag.saintStone += tr.saintStone; bag.legendBall += tr.legendBall;
          leveledNames.push(`称号晋升「${TRAINER_TITLES[tier]}」！增益生效（攻击+${trainerBuffOf(g.playerLevel, tier).atkPct}% 生命+${trainerBuffOf(g.playerLevel, tier).hpPct}%）· 首通奖励 金币+${tr.gold} 钻石+${tr.gems} 糖果+${tr.candy}${tr.stone ? " 进化石+1" : ""}${tr.saintStone ? " 通圣石+1" : ""}${tr.legendBall ? " 传说球+1" : ""}`);
        }
      }
      /* 地图/副本独特奖励：地区Boss首通专属通圣石+明星碎片；副本档位首通大奖 */
      if (b.stage.isBoss && !b.stage.id.includes("-") === false && STAGES.some((x) => x.id === b.stage.id) && !g.cleared.includes(b.stage.id)) {
        bag.saintStone += 1;
        const uc = STAR_CHAINS[(b.stage.regionIndex * 7) % STAR_CHAINS.length]!;
        starShards[String(uc)] = (starShards[String(uc)] ?? 0) + 1;
        leveledNames.push(`地区首通独特奖励：通圣石 ×1 + 明星碎片【${speciesById(uc * 3 + 1).name}】×1（别处刷不到）`);
      }
      /* 副本/地图特别精灵奖励：专属碎片保底进度（5枚兑换专属精灵），每日首刷必掉，闪光/完美个体概率 */
      {
        const exclChain = b.stage.id.startsWith("res-")
          ? (b.stage.id.includes("exp") ? 120 : b.stage.id.includes("gold") ? 240 : 360) + Math.max(0, resTier) * 17
          : b.stage.isBoss && STAGES.some((x) => x.id === b.stage.id) ? b.stage.region.bossChain : -1;
        if (exclChain >= 0 && !g.owned.some((o) => speciesById(o.speciesId).chainId === exclChain)) {
          const dailyFirst = !g.cleared.includes(b.stage.id) || g.daily.wins === 0;
          if (dailyFirst || Math.random() < 0.35) {
            const key = `excl-${exclChain}`;
            const have = (legendShards[key] ?? 0) + 1;
            if (have >= 5) {
              legendShards[key] = 0;
              const shiny = Math.random() < 0.08;
              const perfect = Math.random() < 0.1;
              owned.push({ uid: uid(), speciesId: exclChain * 3 + 1, level: Math.max(5, b.stage.level - 2), exp: 0, star: shiny ? 1 : 0, affection: 30, talent: null, rune: 0, shiny, nature: "认真", iv: perfect ? 31 : 18 + Math.floor(Math.random() * 13) });
              leveledNames.push(`专属精灵【${speciesById(exclChain * 3 + 1).name}】碎片集齐5/5，已加入仓库！${shiny ? "闪光！" : ""}${perfect ? "完美个体！" : ""}（该精灵只在此${b.stage.id.startsWith("res-") ? "副本" : "地区"}掉落）`);
            } else {
              legendShards[key] = have;
              leveledNames.push(`专属精灵碎片【${speciesById(exclChain * 3 + 1).name}】${have}/5（集齐兑换，每日首刷必掉，闪光8%/完美个体10%）`);
            }
          }
        }
      }
      if (resTier >= 2 && !g.cleared.includes(b.stage.id)) {
        bag.saintStone += resTier === 3 ? 2 : 1;
        if (resTier === 3) bag.legendBall += 1;
        leveledNames.push(` ${resTier === 3 ? "圣阶" : "噩梦"}副本首通大奖：通圣石 ×${resTier === 3 ? 2 : 1}${resTier === 3 ? " + 传说球 ×1" : ""}`);
      }
      const evoTrial = b.stage.id.startsWith("evotrial-") ? Array.from(new Set([...g.evoTrial, b.stage.id.slice(9)])) : g.evoTrial;
      const vipGain = 0; /* VIP 只靠钻石充值涨，游玩不再给 VIP 点 */
      return {
        ...g, owned: owned.map((o) => teamUids.has(o.uid) ? { ...o, affection: Math.min(100, o.affection + 2) } : o),
        playerLevel: pLevel, playerExp: pExp, gold: g.gold + Math.round((r.gold + condBonus + towerGold + resGold) * vipMult) + titleGold, gems: g.gems + teamGems + titleGems, achievementsClaimed, bag,
        starTokens, starShards, titleTier, eliteCleared, starTrial, evoTrial, vipPoints: g.vipPoints + vipGain,
        cleared: Array.from(new Set([...g.cleared, b.stage.id])),
        clearedStars: { ...g.clearedStars, [b.stage.id]: Math.max(g.clearedStars[b.stage.id] ?? 0, stars) },
        towerFloor: b.stage.id.startsWith("tower-") ? Math.max(g.towerFloor, Number(b.stage.id.split("-")[1]) + 1) : g.towerFloor,
        towerBest: b.stage.id.startsWith("tower-") ? Math.max(g.towerBest, Number(b.stage.id.split("-")[1])) : g.towerBest,
        arenaPoints: g.arenaPoints,
        daily: { ...g.daily, wins: g.daily.wins + 1 }, legendShards,
        ownedOutfit: outfitDrop ? Array.from(new Set([...g.ownedOutfit, outfitDrop])) : g.ownedOutfit,
      };
    });
    if (b.stage.id.startsWith("arena-")) {
      update((g) => applyArenaResult(g, true)[0]);
      showToast("竞技场获胜！回地图竞技场查看对阵图与下一轮对手");
    }
    if (b.grantSpeciesId && b.stage.id.startsWith("starcontract-")) {
      playSfx("win");
      setBattle((prev) => prev ? { ...prev, last: null, phase: "capture", rewards: { gold: r.gold + condBonus, spiritExp: r.spiritExp, playerExp: r.playerExp, item, leveledNames }, conditions,
        captureMsg: `契约战胜利！${speciesById(b.grantSpeciesId!).name} 停下了脚步——这是唯一的捕捉机会，捕捉率很低，传说球/系别球/弱化状态/碎片加成更稳，失败它可能逃跑。` } : prev);
      return;
    }
    if (b.grantSpeciesId) {
      const grantId = b.grantSpeciesId;
      const grantSp = speciesById(grantId);
      update((g) => {
        if (g.owned.some((o) => speciesById(o.speciesId).chainId === grantSp.chainId)) return g;
        const member: Owned = { uid: uid(), speciesId: grantId, level: Math.max(5, b.stage.level - 2), exp: 0, star: 0, affection: 20, talent: null, rune: 0, ...randomNatureIv() };
        const legendShards = { ...g.legendShards };
        if (b.stage.id.startsWith("legend-")) legendShards[String(grantSp.chainId)] = Math.max(0, (legendShards[String(grantSp.chainId)] ?? 0) - LEGEND_SHARDS_NEED);
        return { ...g, owned: [...g.owned, member], legendShards, dexCaught: Array.from(new Set([...g.dexCaught, grantId])), dexSeen: Array.from(new Set([...g.dexSeen, grantId, grantId + 1])) };
      });
      playSfx("win"); setBattle((prev) => prev ? { ...prev, last: null, phase: "settled", capturedName: grantSp.name, rewards: { gold: r.gold + condBonus, spiritExp: r.spiritExp, playerExp: r.playerExp, item, leveledNames }, conditions } : prev);
      return;
    }
    playSfx("win"); setBattle((prev) => prev ? { ...prev, last: null, phase: "capture", rewards: { gold: r.gold + condBonus, spiritExp: r.spiritExp, playerExp: r.playerExp, item, leveledNames }, conditions } : prev);
  }, [update]);

  const stepBattle = useCallback(() => {
    const b = battleRef.current;
    if (!b || b.phase !== "fighting") return;
    /* 英雄技·复活种子：首次阵亡以35%生命复活 */
    const revivable = [...b.players, ...b.enemies].find((c) => c.hp <= 0 && c.reviveSeed && !c.summon);
    if (revivable) {
      const hp = Math.round(revivable.maxHp * 0.35);
      const upd = (list: Combatant[]) => list.map((c) => c.key === revivable.key ? { ...c, hp, reviveSeed: false, statuses: [] } : c);
      setBattle({ ...b, players: upd(b.players), enemies: upd(b.enemies),
        last: { id: Date.now() + Math.random(), actorKey: revivable.key, actorSide: revivable.side, skill: "英雄技·复活种子", ult: false, kind: "heal", actorSpeciesId: revivable.speciesId,
          hits: [{ key: revivable.key, dmg: -hp, crit: false, mult: 1, effects: [{ label: "英雄技·复活种子!", color: "#ffd54f" }] }] },
        log: [`英雄技·复活种子：${speciesById(revivable.speciesId).name} 以 ${fmtN(hp)} 生命复活！`, ...b.log].slice(0, 8) });
      return;
    }
    /* 英雄技·领袖阵亡：明星且基础已触发则保留，否则移除领袖增益 */
    const deadLeader = (b.leaders ?? []).find((l) => !l.resolved && ([...b.players, ...b.enemies].find((c) => c.key === l.key)?.hp ?? 1) <= 0);
    if (deadLeader) {
      const retained = deadLeader.isStar && deadLeader.baseActive;
      const strip = (list: Combatant[]) => retained ? list : list.map((c) => c.side === deadLeader.side && !c.summon
        ? { ...c, atk: Math.round(c.atk / (1 + deadLeader.leaderPct / 100)), def: Math.round(c.def / (1 + deadLeader.leaderPct / 100)) } : c);
      setBattle({ ...b, players: strip(b.players), enemies: strip(b.enemies),
        leaders: (b.leaders ?? []).map((l) => l.key === deadLeader.key ? { ...l, resolved: true } : l),
        log: [`英雄技【${deadLeader.name}】领袖阵亡，领袖效果${retained ? "保留（明星精灵）" : "消失"}`, ...b.log].slice(0, 8) });
      return;
    }
    const all = [...b.players, ...b.enemies];

    /* 合体技系统：双人/三人/五人共同上阵且存活、气势满足自动释放（手动可点放），
     * 威力按人数递增，同一合体技冷却 3 回合防刷；敌方明星队同样会用三人/五人合体技。 */
    const comboMembersOf = (list: Combatant[]): ComboMember[] => list.filter((c) => !c.summon).map((c) => {
      const sp = speciesById(c.speciesId);
      return { key: c.key, chainId: sp.chainId, el: sp.el, prof: professionOf(sp.chainId), charge: c.charge, hp: c.hp };
    });
    const comboReady = (def: ComboDef, side: "player" | "enemy"): Combatant[] | null => {
      if (b.rounds - (b.comboUsed?.[def.id] ?? -99) < COMBO_COOLDOWN_ROUNDS) return null;
      const list = side === "player" ? b.players : b.enemies;
      const matched = matchCombo(def, comboMembersOf(list));
      if (!matched) return null;
      const need = side === "enemy" ? Math.min(def.charge, 60) : def.charge;
      const members = matched.map((m) => list.find((c) => c.key === m.key)!);
      if (!members.every((c) => c.charge >= need && !hasStatus(c, "silence"))) return null;
      return members;
    };
    const fireCombo = (def: ComboDef, side: "player" | "enemy", members: Combatant[]): boolean => {
      const foes = (side === "player" ? b.enemies : b.players).filter((c) => c.hp > 0);
      if (foes.length === 0) return false;
      const atkSum = members.reduce((sum, c) => sum + c.atk * (1 + atkUpOf(c)), 0);
      const cost = side === "enemy" ? Math.min(def.charge, 60) : def.charge;
      const label = def.size === 5 ? "五人合体技!" : def.size === 3 ? "三人合体技!" : def.kind === "明星CP" ? "CP合击!" : "双人合体技!";
      const hits: HitFx[] = foes.map((t) => {
        const dmg = Math.max(1, Math.round(atkSum * def.mult * (10000 / (10000 + t.def * (1 - defDownOf(t)) * 2.2)) * (0.95 + Math.random() * 0.15)));
        return { key: t.key, dmg, crit: true, mult: def.mult, effects: [{ label, color: def.size >= 3 ? "#ffd54f" : "#ff9ecb" }] };
      });
      const memberKeys = new Set(members.map((c) => c.key));
      const hurt = (list: Combatant[]) => list.map((c) => {
        const hit = hits.find((h) => h.key === c.key);
        if (hit) { const absorbed = Math.min(c.shield, hit.dmg); hit.absorbed = absorbed; const hp = Math.max(0, c.hp - (hit.dmg - absorbed)); hit.killed = hp <= 0; return { ...c, shield: c.shield - absorbed, hp, charge: Math.min(100, c.charge + 22) }; }
        if (memberKeys.has(c.key)) return { ...c, charge: c.charge - cost };
        return c;
      });
      const players = hurt(b.players); const enemies = hurt(b.enemies);
      const sizeName = def.size === 5 ? "五人合体技" : def.size === 3 ? "三人合体技" : def.kind === "明星CP" ? "CP合击" : "双人合体技";
      const next: Battle = { ...b, players, enemies, ultUsed: true,
        comboUsed: { ...(b.comboUsed ?? {}), [def.id]: b.rounds },
        last: { id: Date.now() + Math.random(), actorKey: members[0]!.key, actorSide: side, skill: def.name, ult: true, kind: "ult",
          actorSpeciesId: members[0]!.speciesId, comboWith: members[1]?.speciesId,
          comboMembers: members.map((c) => c.speciesId), comboSize: def.size, hits },
        log: [`${label.replace("!", "")}【${def.name}】！${members.map((c) => speciesById(c.speciesId).name).join(" × ")} 共同释放${sizeName}，${side === "player" ? "全体敌人" : "你的全队"}受到 ${hits.reduce((x, h) => x + h.dmg, 0)} 点伤害！`, ...b.log].slice(0, 8) };
      if (side === "player" && enemies.every((c) => c.hp <= 0)) { setBattle({ ...next, log: ["战斗胜利！", ...next.log].slice(0, 4) }); window.setTimeout(() => finishVictory(next), 1100); }
      else if (side === "enemy" && players.filter((c) => !c.summon).every((c) => c.hp <= 0)) setBattle({ ...next, last: null, phase: "defeat" });
      else setBattle(next);
      return true;
    };
    const comboRank = (d: ComboDef) => d.size * 100 + (d.chains ? 10 : 0) + d.mult;
    /* 敌方合体技：明星队三人/五人优先；竞技场黄金起双人、铂金起三人、钻石起五人/CP */
    const arenaTierNow = /^arena-t(\d)-/.exec(b.stage.id) ? Number(/^arena-t(\d)-/.exec(b.stage.id)![1]) : -1;
    if (b.stage.id.startsWith("starteam-") || b.stage.id.startsWith("starfinal-") || arenaTierNow >= 2) {
      const maxSize = arenaTierNow >= 0 ? (arenaTierNow >= 4 ? 5 : arenaTierNow >= 3 ? 3 : 2) : 5;
      const def = [...COMBOS].filter((d) => d.chains && d.size <= maxSize).sort((x, y) => comboRank(y) - comboRank(x))
        .find((d) => comboReady(d, "enemy"));
      if (def && fireCombo(def, "enemy", comboReady(def, "enemy")!)) return;
    }
    /* 玩家合体技：手动点放优先；自动模式气势满足即释放（人数多者优先） */
    {
      let def: ComboDef | undefined;
      if (pendingCombo.current) { def = COMBOS.find((d) => d.id === pendingCombo.current); pendingCombo.current = null; }
      else if (b.auto && !Object.values(b.comboUsed ?? {}).includes(b.rounds)) {
        def = [...COMBOS].sort((x, y) => comboRank(y) - comboRank(x)).find((d) => comboReady(d, "player"));
      }
      if (def) {
        const members = comboReady(def, "player");
        if (members && fireCombo(def, "player", members)) return;
      }
    }

    let queue = b.queue.filter((k) => { const c = all.find((x) => x.key === k); return c && c.hp > 0; });
    let rounds = b.rounds;
    if (queue.length === 0) { queue = all.filter((c) => c.hp > 0).sort((x, y) => spdOf(y) - spdOf(x)).map((c) => c.key); rounds = b.rounds + (b.last ? 1 : 0);
      if (b.last && b.heroFx && (b.heroFx.player.regen > 0 || b.heroFx.player.chargePerRound > 0 || b.heroFx.enemy.regen > 0 || b.heroFx.enemy.chargePerRound > 0)) {
        const tick = (list: Combatant[], fx: { regen: number; chargePerRound: number }) => list.map((c) => c.hp > 0 && !c.summon
          ? { ...c, hp: Math.min(c.maxHp, c.hp + Math.round(c.maxHp * fx.regen)), charge: Math.min(100, c.charge + fx.chargePerRound) } : c);
        setBattle({ ...b, players: tick(b.players, b.heroFx.player), enemies: tick(b.enemies, b.heroFx.enemy), rounds, queue,
          log: ["英雄技：全阵再生/气势增长", ...b.log].slice(0, 8) });
        return;
      }
    }
    let actorKey = queue[0]!;
    let ult = false;
    if (!pendingUlt.current && b.auto) {
      const ready = b.players.filter((c) => c.hp > 0 && c.charge >= 100 && !hasStatus(c, "silence") && !hasStatus(c, "stun") && !hasStatus(c, "freeze"))
        .sort((x, y) => Number(speciesById(y.speciesId).superForm ?? false) - Number(speciesById(x.speciesId).superForm ?? false) || y.atk - x.atk)[0];
      if (ready) pendingUlt.current = ready.key;
    }
    if (pendingUlt.current) {
      const p = b.players.find((c) => c.key === pendingUlt.current && c.hp > 0 && c.charge >= 100);
      if (p) { actorKey = p.key; ult = true; }
      pendingUlt.current = null;
    }
    const actor = all.find((c) => c.key === actorKey)!;
    const sp = speciesById(actor.speciesId);
    const mech = mechanicOf(sp.chainId);
    const prof = professionOf(sp.chainId);

    /* 持续效果结算：中毒/灼烧扣血、再生回血，单独飘字演出 */
    const dotList = actor.statuses.filter((x) => x.kind === "poison" || x.kind === "burn" || x.kind === "regen");
    if (!ult && dotList.length > 0 && actor.hp > 0) {
      let hp = actor.hp; const fx: { label: string; color: string }[] = []; let total = 0;
      for (const d of dotList) {
        const amt = Math.max(1, Math.round(d.power * d.stacks));
        if (d.kind === "regen") { hp = Math.min(actor.maxHp, hp + amt); fx.push({ label: `再生 +${amt}`, color: "#a5d6a7" }); }
        else { hp = Math.max(0, hp - amt); total += amt; fx.push({ label: `${STATUS_INFO[d.kind].label} -${amt}${d.stacks > 1 ? ` ×${d.stacks}层` : ""}`, color: STATUS_INFO[d.kind].color }); }
      }
      const ticked = actor.statuses.map((x) => dotList.includes(x) ? { ...x, turns: x.turns - 1 } : x).filter((x) => x.turns > 0);
      const upd = (list: Combatant[]) => list.map((c) => c.key === actorKey ? { ...c, hp, statuses: ticked } : c);
      const players2 = upd(b.players); const enemies2 = upd(b.enemies);
      const dotNext: Battle = { ...b, players: players2, enemies: enemies2, rounds, queue: queue.filter((k) => k !== actorKey),
        last: { id: Date.now() + Math.random(), actorKey, actorSide: actor.side, skill: dotList.map((d) => STATUS_INFO[d.kind].label).join("·"), ult: false, kind: "dot", actorSpeciesId: actor.speciesId,
          hits: [{ key: actorKey, dmg: total > 0 ? total : -Math.max(1, Math.round(dotList[0]!.power)), crit: false, mult: 1, killed: hp <= 0, effects: fx }] },
        log: [`${fx.map((f) => f.label).join("，")} → ${sp.name} 剩余生命 ${fmtN(hp)}/${fmtN(actor.maxHp)}${hp <= 0 ? "，倒下了！" : ""}`, ...b.log].slice(0, 8) };
      if (enemies2.every((c) => c.hp <= 0)) { setBattle(dotNext); window.setTimeout(() => finishVictory(dotNext), 1000); }
      else if (players2.filter((c) => !c.summon).every((c) => c.hp <= 0)) setBattle({ ...dotNext, last: null, phase: "defeat" });
      else setBattle(dotNext);
      return;
    }
    /* 眩晕/冰冻：跳过行动并演出 */
    const controlKind: StatusKind | null = hasStatus(actor, "freeze") ? "freeze" : hasStatus(actor, "stun") ? "stun" : null;
    if (controlKind && !ult) {
      const dec = (list: Combatant[]) => list.map((c) => c.key === actorKey
        ? { ...c, statuses: c.statuses.map((x) => x.kind === "poison" || x.kind === "burn" || x.kind === "regen" ? x : { ...x, turns: x.turns - 1 }).filter((x) => x.turns > 0) } : c);
      setBattle({ ...b, players: dec(b.players), enemies: dec(b.enemies), rounds, queue: queue.filter((k) => k !== actorKey),
        last: { id: Date.now() + Math.random(), actorKey, actorSide: actor.side, skill: STATUS_INFO[controlKind].label, ult: false, kind: "skip", actorSpeciesId: actor.speciesId,
          hits: [{ key: actorKey, dmg: 0, crit: false, mult: 1, effects: [{ label: `${STATUS_INFO[controlKind].label}中，无法行动!`, color: STATUS_INFO[controlKind].color }] }] },
        log: [`${sp.name} ${STATUS_INFO[controlKind].label}中，无法行动，跳过本回合！`, ...b.log].slice(0, 8) });
      return;
    }
    if (hasStatus(actor, "silence")) ult = false;
    if (!ult && actor.side === "enemy" && actor.charge >= 100 && !hasStatus(actor, "silence")) {
      ult = true;
      /* 明星/高段位 AI 气势管理：治疗/守护/辅助超杀不浪费在满血时，留到队友残血再放 */
      if ((b.stage.id.startsWith("starteam-") || b.stage.id.startsWith("starfinal-") || /^arena-t[3-6]-/.test(b.stage.id))
        && (prof === "healer" || prof === "guardian" || prof === "support")) {
        const alliesAlive = b.enemies.filter((c) => c.hp > 0 && !c.summon);
        const avgHp = alliesAlive.reduce((x, c) => x + c.hp / c.maxHp, 0) / Math.max(1, alliesAlive.length);
        if (avgHp > 0.85 && alliesAlive.every((c) => c.hp / c.maxHp > 0.6)) ult = false;
      }
    }
    const foes = (actor.side === "player" ? b.enemies : b.players).filter((c) => c.hp > 0);
    const allies = (actor.side === "player" ? b.players : b.enemies).filter((c) => c.hp > 0);
    if (foes.length === 0) return;
    const silenced = hasStatus(actor, "silence");
    const skillIdx = ult ? 2 : !silenced && actor.level >= 10 && (actor.skillCd ?? 0) <= 0 ? 1 : 0;
    const skill = sp.skills[skillIdx]!;
    const useMech = skillIdx === 1;
    const minRow = Math.min(...foes.filter((c) => !c.summon).map((c) => Math.floor(c.slot / 3)), 0);
    const front = foes.filter((c) => Math.floor(c.slot / 3) === minRow && !c.summon);
    const pickFoe = () => {
      /* 明星/竞技场 AI 集火：优先残血与治疗/辅助，控制职业盯气势将满的关键位，突袭切后排；
         竞技场黄金起启用且段位越高越果断，并优先打自己克制的目标、避开圣阶硬骨头 */
      const arenaAiTier = /^arena-t(\d)-/.exec(b.stage.id) ? Number(/^arena-t(\d)-/.exec(b.stage.id)![1]) : -1;
      if (actor.side === "enemy" && (b.stage.id.startsWith("starteam-") || b.stage.id.startsWith("starfinal-") || arenaAiTier >= 2)) {
        const real = foes.filter((c) => !c.summon);
        if (prof === "control" && Math.random() < 0.75) return [...real].sort((x, y) => y.charge - x.charge)[0]!;
        if (Math.random() < (arenaAiTier >= 0 ? Math.min(0.95, 0.45 + arenaAiTier * 0.08) : 0.78)) {
          const score = (c: Combatant) => {
            const cp2 = professionOf(speciesById(c.speciesId).chainId);
            return (1 - c.hp / c.maxHp) * 2.2
              + (cp2 === "healer" ? 1.25 : cp2 === "support" ? 0.8 : cp2 === "mage" ? 0.45 : 0)
              + (c.charge >= 80 ? 0.7 : 0)
              + ((prof === "assassin" || prof === "archer") && c.slot >= 6 ? 0.6 : 0)
              + (arenaAiTier >= 0 ? (elementMult(actor.el ?? sp.el, c.el ?? speciesById(c.speciesId).el) - 1) * 1.2 : 0)
              - (!actor.saint && c.saint ? 0.3 : 0)
              - (cp2 === "guardian" ? 0.55 : 0);
          };
          return [...real].sort((x, y) => score(y) - score(x))[0]!;
        }
      }
      if (prof === "assassin") return [...foes].sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]!;
      if (prof === "archer") { const back = foes.filter((c) => c.slot >= 6 && c.slot < 9); return back.length ? back[Math.floor(Math.random() * back.length)]! : foes[Math.floor(Math.random() * foes.length)]!; }
      const guardians = front.filter((c) => professionOf(speciesById(c.speciesId).chainId) === "guardian");
      if (guardians.length && Math.random() < 0.65) return guardians[Math.floor(Math.random() * guardians.length)]!;
      const summons = foes.filter((c) => c.summon);
      if (summons.length && Math.random() < 0.4) return summons[0]!;
      return front.length ? front[Math.floor(Math.random() * front.length)]! : foes[Math.floor(Math.random() * foes.length)]!;
    };

    let targets: Combatant[] = [];
    let hits: BattleAction["hits"] = [];
    let extraLog = "";
    const dmgTo = (t: Combatant, multPow: number) => {
      const tsp = speciesById(t.speciesId);
      const mult = saintMult(actor, t, actor.el ?? sp.el, t.el ?? tsp.el);
      const critChance = mech === "crit" && useMech ? 1 : 0.15 + (mech === "crit" ? 0.15 : mech === "stun" ? 0.1 : 0) + (b.heroFx?.[actor.side].crit ?? 0);
      const crit = Math.random() < critChance;
      const atkEff = actor.atk * (1 + atkUpOf(actor)) * (mech === "burst" ? 1.1 : 1);
      const defEff = t.def * (1 - defDownOf(t));
      const base = atkEff * multPow * (10000 / (10000 + defEff * 2.2));
      return { key: t.key, dmg: Math.max(1, Math.round(base * mult * (crit ? 1.6 : 1) * (0.9 + Math.random() * 0.2))), crit, mult };
    };

    let summonToAdd: Combatant | null = null;
    const makeSummon = (giant: boolean): Combatant => {
      const baseSp = speciesById(sp.chainId * 3 + 1);
      const synergy = allies.some((c) => professionOf(speciesById(c.speciesId).chainId) === "medium") ? 1.3 : 1;
      const hp = Math.round(actor.maxHp * (giant ? 0.9 : sp.superForm ? 0.55 : 0.4) * synergy);
      return {
        key: `sum-${actor.key}-${Date.now()}`, side: actor.side, slot: 6 + Math.floor(Math.random() * 3),
        speciesId: baseSp.id, level: Math.max(1, actor.level - 2), hp, maxHp: hp,
        atk: Math.round(actor.atk * (giant ? 1.1 : 0.7) * synergy), def: Math.round(actor.def * 0.8), spd: actor.spd,
        charge: 0, shield: 0, statuses: [], summon: true, summonTurns: giant ? 4 : 3,
      };
    };
    if (ult && prof === "guardian") {
      targets = allies;
      hits = allies.map((t) => ({ key: t.key, dmg: -Math.round(t.maxHp * 0.3), crit: false, mult: 1 }));
      extraLog = "，全队获得大护盾";
    } else if (ult && prof === "healer") {
      targets = allies;
      hits = allies.map((t) => ({ key: t.key, dmg: -Math.round(t.maxHp * 0.35), crit: false, mult: 1 }));
      extraLog = "，全队大回血";
    } else if (ult && prof === "support") {
      targets = allies;
      hits = allies.map((t) => ({ key: t.key, dmg: 0, crit: false, mult: 1 }));
      extraLog = "，全队攻击大增、气势暴涨";
    } else if (ult && prof === "summoner") {
      summonToAdd = makeSummon(true);
      targets = [actor];
      hits = [{ key: actor.key, dmg: 0, crit: false, mult: 1 }];
      extraLog = "，召唤巨兽上场助战";
    } else if (ult && prof === "control") {
      targets = foes;
      hits = targets.map((t) => dmgTo(t, 1.2));
      extraLog = "，全体敌人被控制";
    } else if (ult) {
      targets = foes;
      hits = targets.map((t) => dmgTo(t, prof === "mage" || mech === "aoe" ? 2.3 : prof === "striker" ? 2.6 : 1.9));
      if (prof === "striker" && targets.length > 1) { targets = [pickFoe()]; hits = [dmgTo(targets[0]!, 3.2)]; }
    } else if (useMech && prof === "summoner" && !allies.some((c) => c.summon && c.hp > 0)) {
      summonToAdd = makeSummon(false);
      targets = [actor];
      hits = [{ key: actor.key, dmg: 0, crit: false, mult: 1 }];
      extraLog = `，召唤 ${speciesById(summonToAdd.speciesId).name} 上场助战`;
    } else if (useMech && prof === "medium") {
      const deadAlly = (actor.side === "player" ? b.players : b.enemies).find((c) => c.hp <= 0 && !c.summon);
      if (deadAlly) {
        targets = foes;
        hits = targets.map((t) => dmgTo(t, 1.4));
        extraLog = `，召回 ${speciesById(deadAlly.speciesId).name} 的灵魂助战一击`;
      } else {
        targets = allies;
        hits = allies.map((t) => ({ key: t.key, dmg: 0, crit: false, mult: 1 }));
        extraLog = "，元素灵体附体，全队增益、召唤物强化";
      }
    } else if (useMech && prof === "healer") {
      const t = [...allies].sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]!;
      targets = [t];
      hits = [{ key: t.key, dmg: -Math.round(t.maxHp * 0.24), crit: false, mult: 1 }];
      extraLog = `，${speciesById(t.speciesId).name} 回复 ${fmtN(Math.round(t.maxHp * 0.24))} 生命并净化`;
    } else if (useMech && prof === "guardian") {
      targets = [actor];
      hits = [{ key: actor.key, dmg: -Math.round(actor.maxHp * 0.28), crit: false, mult: 1 }];
      extraLog = `，获得护盾并嘲讽敌人`;
    } else if (useMech && prof === "support") {
      targets = allies;
      hits = allies.map((t) => ({ key: t.key, dmg: 0, crit: false, mult: 1 }));
      extraLog = "，全队攻击 +20%、气势加速";
    } else if (useMech && mech === "heal") {
      const t = [...allies].sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]!;
      targets = [t];
      hits = [{ key: t.key, dmg: -Math.round(t.maxHp * 0.22), crit: false, mult: 1 }];
      extraLog = `，${speciesById(t.speciesId).name} 回复 ${fmtN(Math.round(t.maxHp * 0.22))} 生命`;
    } else if (useMech && mech === "shield") {
      targets = [actor];
      hits = [{ key: actor.key, dmg: -Math.round(actor.maxHp * 0.25), crit: false, mult: 1 }];
      extraLog = `，获得 ${Math.round(actor.maxHp * 0.25)} 点护盾`;
    } else if (useMech && mech === "buff") {
      targets = allies;
      hits = allies.map((t) => ({ key: t.key, dmg: 0, crit: false, mult: 1 }));
      extraLog = "，全队攻击 +20%";
    } else if (useMech && mech === "debuff") {
      targets = foes;
      hits = foes.map((t) => ({ key: t.key, dmg: 0, crit: false, mult: 1 }));
      extraLog = "，全体敌人破防（防御-20%，2回合）";
    } else if (useMech && mech === "regen") {
      targets = [actor];
      hits = [{ key: actor.key, dmg: -Math.round(actor.maxHp * 0.28), crit: false, mult: 1 }];
      extraLog = `，回复 ${fmtN(Math.round(actor.maxHp * 0.28))} 生命`;
    } else if (useMech && mech === "aoe") {
      targets = foes;
      hits = targets.map((t) => dmgTo(t, 0.95));
    } else {
      const t = pickFoe();
      targets = [t];
      const pow = !useMech ? 1.15 : mech === "burst" ? 1.7 : mech === "multi" ? 1.65 : mech === "crit" ? 1.6 : mech === "lifesteal" ? 1.3 : mech === "thorns" ? 1.2 : 1.1;
      hits = [dmgTo(t, pow)];
    }

    const targetName = targets[0] ? speciesById(targets[0].speciesId).name : "";
    /* 状态附加规则：系别定状态、职业/特性强化概率，技能与超杀必中或高概率，普攻低概率 */
    const planned = new Map<string, StatusInst[]>();
    const plan = (key: string, inst: StatusInst) => planned.set(key, [...(planned.get(key) ?? []), inst]);
    const fxOf = (hit: HitFx, label: string, color: string) => { hit.effects = [...(hit.effects ?? []), { label, color }]; };
    const dotPower = Math.max(600, Math.round(actor.atk * (ult ? 0.42 : 0.3)));
    for (const hit of hits) {
      const t = all.find((c) => c.key === hit.key)!;
      const isFoe = t.side !== actor.side;
      if (hit.dmg > 0 && isFoe) {
        const pSkill = ult ? 1 : useMech ? 0.75 : 0.28;
        const roll = (p: number) => Math.random() < p;
        const applyDot = (kind: StatusKind, turns: number) => { plan(t.key, { kind, turns, stacks: 1, power: dotPower }); fxOf(hit, `${STATUS_INFO[kind].label}! ${turns}回合`, STATUS_INFO[kind].color); };
        if (sp.el === "fire" && roll(pSkill)) applyDot("burn", 2);
        if ((sp.el === "grass" || sp.el === "dark") && roll(pSkill)) applyDot("poison", 3);
        if (sp.el === "ice" && roll(ult ? 0.85 : useMech ? 0.5 : 0.18)) { plan(t.key, { kind: "freeze", turns: 1, stacks: 1, power: 0 }); fxOf(hit, "冰冻! 无法行动", STATUS_INFO.freeze.color); }
        else if (sp.el === "ice" && roll(pSkill)) { plan(t.key, { kind: "slow", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "减速! 2回合", STATUS_INFO.slow.color); }
        if (sp.el === "electric" && roll(ult ? 0.7 : useMech ? 0.4 : 0.15)) { plan(t.key, { kind: "stun", turns: 1, stacks: 1, power: 0 }); fxOf(hit, "眩晕! 无法行动", STATUS_INFO.stun.color); }
        if (sp.el === "wind" && roll(pSkill)) { plan(t.key, { kind: "slow", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "减速! 2回合", STATUS_INFO.slow.color); }
        if (sp.el === "rock" && roll(pSkill)) { plan(t.key, { kind: "break", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "破防! 防御-20%", STATUS_INFO.break.color); }
        if (sp.el === "water" && roll(pSkill * 0.7)) { plan(t.key, { kind: "slow", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "减速! 2回合", STATUS_INFO.slow.color); }
        if ((sp.el === "light" || sp.el === "dark") && roll(ult ? 0.8 : useMech ? 0.45 : 0.12)) { plan(t.key, { kind: "silence", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "沉默! 2回合", STATUS_INFO.silence.color); }
        if (prof === "control" && (ult || (useMech && roll(0.5)))) {
          const ck: StatusKind = sp.el === "ice" ? "freeze" : "stun";
          if (!planned.get(t.key)?.some((x) => x.kind === ck)) { plan(t.key, { kind: ck, turns: 1, stacks: 1, power: 0 }); fxOf(hit, `${STATUS_INFO[ck].label}! 无法行动`, STATUS_INFO[ck].color); }
          fxOf(hit, "气势-25", "#b39ddb");
        }
        if (mech === "stun" && useMech && roll(0.5) && !planned.get(t.key)?.some((x) => x.kind === "stun")) { plan(t.key, { kind: "stun", turns: 1, stacks: 1, power: 0 }); fxOf(hit, "眩晕! 无法行动", STATUS_INFO.stun.color); }
        if (prof === "mage" && (ult || useMech) && roll(0.45)) { plan(t.key, { kind: "break", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "破防! 防御-20%", STATUS_INFO.break.color); }
        if (prof === "archer" && (ult || useMech) && roll(0.5)) { plan(t.key, { kind: "break", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "穿透破防! 防御-20%", STATUS_INFO.break.color); }
        if (prof === "assassin" && (ult || useMech) && roll(0.55)) applyDot("poison", 3);
        if (prof === "support" && ult) { plan(t.key, { kind: "break", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "破防! 防御-20%", STATUS_INFO.break.color); }
      } else if (hit.dmg < 0 && !isFoe) {
        const shielded = (mech === "shield" && useMech) || prof === "guardian";
        if (shielded) fxOf(hit, `护盾 +${fmtN(-hit.dmg)}`, "#90caf9");
        else {
          fxOf(hit, `治疗 +${fmtN(-hit.dmg)}`, "#a5d6a7");
          if (prof === "healer" || mech === "heal") fxOf(hit, "净化负面状态", "#fff9c4");
          if (mech === "regen" || (ult && prof === "healer")) { plan(t.key, { kind: "regen", turns: 2, stacks: 1, power: Math.round(t.maxHp * 0.06) }); fxOf(hit, "再生! 2回合", STATUS_INFO.regen.color); }
        }
      } else if (hit.dmg === 0 && isFoe) {
        plan(t.key, { kind: "break", turns: 2, stacks: 1, power: 0 });
        fxOf(hit, "破防! 防御-20% · 2回合", STATUS_INFO.break.color);
        if (prof === "support" || mech === "debuff") { plan(t.key, { kind: "silence", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "沉默! 2回合", STATUS_INFO.silence.color); }
      } else if (hit.dmg === 0 && !isFoe) {
        if (summonToAdd) fxOf(hit, "召唤助战!", "#ce93d8");
        else { plan(t.key, { kind: "atkUp", turns: 3, stacks: 1, power: ult ? 0.35 : 0.2 }); fxOf(hit, `攻击提升 +${ult ? 35 : 20}%!`, STATUS_INFO.atkUp.color); fxOf(hit, `气势+${prof === "support" ? 18 : 10}`, "#ffe082"); }
      }
    }
    /* 吸血 / 反伤：单独飘字 */
    const dealtTotal = hits.filter((h) => h.dmg > 0).reduce((x, h) => x + h.dmg, 0);
    if (mech === "lifesteal" && (useMech || skillIdx === 0) && dealtTotal > 0) {
      const amt = Math.round(dealtTotal * (useMech ? 0.5 : 0.15));
      hits.push({ key: actorKey, dmg: -amt, crit: false, mult: 1, effects: [{ label: `吸血 +${amt}`, color: "#ff9ecb" }] });
    }
    for (const hit of [...hits]) {
      const t = all.find((c) => c.key === hit.key);
      if (t && hit.dmg > 0 && t.side !== actor.side && mechanicOf(speciesById(t.speciesId).chainId) === "thorns") {
        const amt = Math.max(1, Math.round(hit.dmg * 0.2));
        hits.push({ key: actorKey, dmg: amt, crit: false, mult: 1, effects: [{ label: `反伤 -${amt}`, color: "#ffab91" }] });
      }
    }
    const applyAll = (list: Combatant[]) => list.map((c) => {
      let next = { ...c, statuses: [...c.statuses] };
      for (const hit of hits.filter((h) => h.key === c.key)) {
        if (hit.dmg > 0) {
          const absorbed = Math.min(next.shield, hit.dmg);
          hit.absorbed = absorbed;
          const hp = Math.max(0, next.hp - (hit.dmg - absorbed));
          hit.killed = hp <= 0 && c.hp > 0;
          const gain = hasStatus(next, "slow") ? 11 : 22;
          next = { ...next, shield: next.shield - absorbed, hp, charge: Math.min(100, next.charge + gain) };
          if (absorbed > 0) fxOf(hit, `护盾抵挡 ${absorbed}`, "#90caf9");
          if (hit.killed) fxOf(hit, "击倒!", "#ff8a80");
          if (prof === "control" && (useMech || ult)) next = { ...next, charge: Math.max(0, next.charge - 25) };
        } else if (hit.dmg < 0) {
          const shielded = ((mech === "shield" && useMech) || prof === "guardian") && !hit.effects?.some((e) => e.label.includes("吸血"));
          if (shielded) next = { ...next, shield: next.shield + (-hit.dmg) };
          else {
            next = { ...next, hp: Math.min(next.maxHp, next.hp + (-hit.dmg)) };
            if (prof === "healer" || mech === "heal") next = { ...next, statuses: next.statuses.filter((x) => !DEBUFF_KINDS.includes(x.kind)) };
          }
        } else if (prof === "support" || prof === "medium" || mech === "buff") {
          next = { ...next, charge: Math.min(100, next.charge + (prof === "support" ? 18 : 10)) };
        }
      }
      for (const inst of planned.get(c.key) ?? []) {
        if (next.hp > 0) next = { ...next, statuses: addStatus(next.statuses, inst) };
      }
      if (c.key === actorKey) {
        const kills = hits.filter((h) => h.killed).length;
        const gain = ult ? 0 : hasStatus(next, "slow") ? 18 : 36;
        next = { ...next, charge: ult ? 0 : Math.min(100, next.charge + gain + kills * 15),
          skillCd: ult ? (next.skillCd ?? 0) : skillIdx === 1 ? 2 : Math.max(0, (next.skillCd ?? 0) - 1),
          statuses: next.statuses.map((x) => x.kind === "poison" || x.kind === "burn" || x.kind === "regen" ? x : { ...x, turns: x.turns - 1 }).filter((x) => x.turns > 0) };
        if (mech === "heal" || mech === "regen") next = { ...next, hp: Math.min(next.maxHp, next.hp + Math.round(next.maxHp * (mech === "regen" ? 0.06 : 0.04))) };
      }
      return next;
    });
    let players = applyAll(b.players);
    let enemies = applyAll(b.enemies);
    if (summonToAdd) {
      if (summonToAdd.side === "player") players = [...players, summonToAdd];
      else enemies = [...enemies, summonToAdd];
    }
    const expire = (list: Combatant[]) => list.map((c) =>
      c.key === actorKey && c.summon ? { ...c, summonTurns: (c.summonTurns ?? 1) - 1, hp: (c.summonTurns ?? 1) - 1 <= 0 ? 0 : c.hp } : c);
    players = expire(players); enemies = expire(enemies);
    /* Boss 阶段变化：半血狂怒；明星团战团长半血另召 CP 搭档援军（气势60，下一刻触发 CP 合击） */
    let bossEnraged = b.bossEnraged;
    let enrageLog = "";
    let cpJoined = b.cpJoined;
    const teamTier2 = starTeamTierOf(b.stage.id);
    if (b.stage.isBoss && !bossEnraged) {
      const boss = enemies[0];
      if (boss && boss.hp > 0 && boss.hp / boss.maxHp < 0.5) {
        bossEnraged = true;
        enemies = enemies.map((c, i) => i === 0 ? { ...c, atk: Math.round(c.atk * 1.3), charge: teamTier2 >= 0 ? Math.max(c.charge, 60) : c.charge, statuses: addStatus(c.statuses, { kind: "atkUp", turns: 99, stacks: 1, power: 0.3 }) } : c);
        enrageLog = teamTier2 >= 0
          ? `团长【${speciesById(boss.speciesId).name}】半血狂怒！攻击+30%！`
          : `Boss【${speciesById(boss.speciesId).name}】半血狂怒！攻击+30%，小心它的超杀！`;
        const bh = hits.find((h) => h.key === boss.key);
        if (bh) fxOf(bh, "狂怒! 攻击+30%", "#ff8a65");
        if (teamTier2 >= 0 && !cpJoined) {
          const leaderChain = speciesById(boss.speciesId).chainId;
          const cp = CP_PAIRS.find((x) => x.a === leaderChain || x.b === leaderChain);
          if (cp) {
            const partnerChain = cp.a === leaderChain ? cp.b : cp.a;
            const partnerSp = speciesById(partnerChain * 3 + 3);
            const pst = statsAt(partnerSp, boss.level);
            const pm = 1.18 * STAR_TEAM[teamTier2]!.statMult;
            const pMax = Math.round(pst.maxHp * pm);
            const used = new Set(enemies.map((c) => c.slot));
            const slot = [7, 6, 8, 4, 3, 5].find((x) => !used.has(x)) ?? 7;
            enemies = [...enemies, { key: `e-cp-${partnerChain}`, side: "enemy"as const, slot, speciesId: partnerSp.id, level: boss.level,
              hp: pMax, maxHp: pMax, atk: Math.round(pst.atk * pm), def: Math.round(pst.def * pm), spd: pst.spd,
              charge: 60, shield: Math.round(pMax * 0.15), statuses: [] }];
            cpJoined = true;
            enrageLog += `CP 搭档【${partnerSp.name}】援军加入战场——两人气势已满，CP 合击【${cp.combo}】即将释放，控制或击倒其一！`;
          }
        }
      }
    }
    /* 明星团怒：成员倒下后其余成员攻击+8%、气势+20（每倒一人叠一层，集火逐个击破有代价） */
    let teamDeaths = b.teamDeaths ?? 0;
    let rageLog = "";
    if (teamTier2 >= 0) {
      const deathsNow = enemies.filter((c) => !c.summon && c.hp <= 0).length;
      if (deathsNow > teamDeaths) {
        const layers = deathsNow - teamDeaths;
        teamDeaths = deathsNow;
        enemies = enemies.map((c) => c.hp > 0 && !c.summon
          ? { ...c, atk: Math.round(c.atk * Math.pow(1.08, layers)), charge: Math.min(100, c.charge + 20 * layers) } : c);
        rageLog = `团怒！成员倒下，其余明星攻击+${8 * layers}%、气势+${20 * layers}（已叠 ${teamDeaths} 层）！`;
      }
    }
    const hitSummary = hits.filter((h) => h.key !== actorKey || h.effects?.some((e) => e.label.includes("吸血") || e.label.includes("反伤")))
      .map((h) => {
        const t = all.find((c) => c.key === h.key);
        const nm = t ? speciesById(t.speciesId).name : "";
        const dmgTxt = h.dmg > 0 ? `-${fmtN(h.dmg)}${h.crit ? "暴击" : ""}${h.mult > 1 ? "克制" : h.mult < 1 ? "抵抗" : ""}` : h.dmg < 0 ? `+${fmtN(-h.dmg)}` : "";
        const fxTxt = (h.effects ?? []).map((e) => e.label).join(" ");
        return `${nm}${dmgTxt ? ` ${dmgTxt}` : ""}${fxTxt ? `（${fxTxt}）` : ""}`;
      }).join("；");
    const logLine = `${sp.name}【${skill}】${silenced && skillIdx === 0 ? "（沉默中只能普攻）" : ""} → ${hitSummary || targetName}${extraLog && !hitSummary ? extraLog : ""}`;
    const kind: ActionKind = ult ? "ult"
      : summonToAdd ? "summon"
      : hits.some((h) => h.dmg < 0) ? ((mech === "shield" && useMech) || prof === "guardian" ? "shield" : "heal")
      : hits.every((h) => h.dmg === 0) ? (mech === "debuff" && useMech ? "debuff" : "buff")
      : hits.some((h) => h.effects?.some((e) => e.label.includes("眩晕") || e.label.includes("冰冻"))) ? "control"
      : skillIdx === 1 ? "skill" : "attack";
    playSfx(ult ? "ult" : hits.some((h) => h.crit) ? "crit" : kind === "heal" || kind === "shield" || kind === "buff" ? "heal" : "hit");
    const next: Battle = {
      ...b, players, enemies, rounds, bossEnraged, teamDeaths, cpJoined, ultUsed: b.ultUsed || ult,
      queue: queue.filter((k) => k !== actorKey),
      last: { id: Date.now() + Math.random(), actorKey, actorSide: actor.side, skill, ult, kind, actorSpeciesId: actor.speciesId, hits },
      log: [logLine, ...(enrageLog ? [enrageLog] : []), ...(rageLog ? [rageLog] : []),
        ...(teamTier2 >= 0 && rounds === STAR_TEAM[teamTier2]!.roundLimit - 2 ? [`⏳ 还剩 2 回合！${STAR_TEAM[teamTier2]!.roundLimit} 回合内未破阵将判负——集火输出！`] : []),
        ...b.log].slice(0, 8),
    };
    if (enemies.every((c) => c.hp <= 0)) {
      setBattle({ ...next, log: ["战斗胜利！正在结算奖励…", ...next.log].slice(0, 8) });
      window.setTimeout(() => finishVictory(next), ult ? 1500 : 1000);
    } else if (players.filter((c) => !c.summon).every((c) => c.hp <= 0)) {
      playSfx("lose");
      setBattle({ ...next, last: null, phase: "defeat", log: ["全队倒下了…回城镇休整一下再来吧。", ...next.log].slice(0, 8) });
    } else {
      setBattle(next);
    }
  }, [finishVictory]);

  useEffect(() => {
    if (!battle || battle.phase !== "fighting") return;
    // 防卡死看门狗：胜负已分却没结算时立即收尾；超过 25 回合按剩余血量判胜负
    if (battle.enemies.every((c) => c.hp <= 0)) { const b = battle; const t = window.setTimeout(() => finishVictory(b), 700); return () => window.clearTimeout(t); }
    if (battle.players.filter((c) => !c.summon).every((c) => c.hp <= 0)) {
      setBattle((prev) => prev && prev.id === battle.id ? { ...prev, last: null, phase: "defeat", log: ["全队倒下了…回城镇休整一下再来吧。", ...prev.log].slice(0, 8) } : prev);
      return;
    }
    const tt = starTeamTierOf(battle.stage.id);
    if (tt >= 0 && battle.rounds > STAR_TEAM[tt]!.roundLimit) {
      setBattle((prev) => prev && prev.id === battle.id ? { ...prev, last: null, phase: "defeat", log: [`⏳ ${STAR_TEAM[tt]!.roundLimit} 回合未破阵，明星团守住了圣殿…提高输出/克制系别，速战速决再来！`, ...prev.log].slice(0, 8) } : prev);
      return;
    }
    if (battle.rounds > 25) {
      const pHp = battle.players.filter((c) => !c.summon).reduce((x, c) => x + Math.max(0, c.hp) / c.maxHp, 0);
      const eHp = battle.enemies.reduce((x, c) => x + Math.max(0, c.hp) / c.maxHp, 0);
      if (pHp >= eHp) { const b = { ...battle, enemies: battle.enemies.map((c) => ({ ...c, hp: 0 })) }; setBattle(b); const t = window.setTimeout(() => finishVictory(b), 700); return () => window.clearTimeout(t); }
      setBattle((prev) => prev && prev.id === battle.id ? { ...prev, phase: "defeat", log: ["鏖战 25 回合未分胜负，按剩余体力判负…变强了再来！", ...prev.log].slice(0, 8) } : prev);
      return;
    }
    // 一次只演一个动作：1倍速完整演出（蓄力→技能横幅→弹道→受击飘字），超杀停留更久
    const base = battle.last?.ult ? 2600 : battle.last ? 1850 : 900;
    const t = window.setTimeout(stepBattle, Math.round(base / battle.speed));
    return () => window.clearTimeout(t);
  }, [battle, stepBattle, finishVictory]);

  /* 明星本体战失败保底：+1 明星碎片（集齐 5 枚可召唤幼年形态），信物已消耗不退 */
  useEffect(() => {
    if (!battle || battle.phase !== "defeat" || defeatHandled.current === battle.id) return;
    defeatHandled.current = battle.id;
    if (battle.stage.id.startsWith("arena-")) {
      update((g) => applyArenaResult(g, false)[0]);
      showToast("竞技场惜败，回地图竞技场查看复活赛/对阵图");
    }
    if (battle.stage.id.startsWith("starfinal-")) {
      const chain = battle.stage.id.split("-")[1]!;
      update((g) => ({ ...g, starShards: { ...g.starShards, [chain]: (g.starShards[chain] ?? 0) + 1 } }));
      showToast(`本体战失败保底：明星碎片 +1（集齐 5 枚可在殿堂召唤幼年形态）`);
    }
  }, [battle, update, showToast]);

  /* 跳过战斗：按与自动战斗相同的技能/气势/超杀规则快速结算剩余战斗 */
  const skipBattle = useCallback(() => {
    const b = battleRef.current;
    if (!b || b.phase !== "fighting") return;
    const players = b.players.map((c) => ({ ...c }));
    const enemies = b.enemies.map((c) => ({ ...c }));
    let rounds = b.rounds;
    let ultUsed = b.ultUsed;
    const alive = (list: Combatant[]) => list.filter((c) => c.hp > 0);
    let skipCpJoined = !!b.cpJoined;
    for (let iter = 0; iter < 240 && alive(enemies).length > 0 && players.some((c) => !c.summon && c.hp > 0); iter++) {
      rounds += 1;
      const skipTier2 = starTeamTierOf(b.stage.id);
      if (skipTier2 >= 0 && rounds > STAR_TEAM[skipTier2]!.roundLimit + 1) break;
      if (skipTier2 >= 0 && !skipCpJoined && enemies[0] && enemies[0].hp > 0 && enemies[0].hp / enemies[0].maxHp < 0.5) {
        const leaderChain = speciesById(enemies[0].speciesId).chainId;
        const cp = CP_PAIRS.find((x) => x.a === leaderChain || x.b === leaderChain);
        if (cp) {
          const partnerSp = speciesById((cp.a === leaderChain ? cp.b : cp.a) * 3 + 3);
          const pst = statsAt(partnerSp, enemies[0].level);
          const pm = 1.18 * STAR_TEAM[skipTier2]!.statMult;
          const pMax = Math.round(pst.maxHp * pm);
          enemies.push({ key: `e-cp-skip`, side: "enemy", slot: 7, speciesId: partnerSp.id, level: enemies[0].level, hp: pMax, maxHp: pMax,
            atk: Math.round(pst.atk * pm), def: Math.round(pst.def * pm), spd: pst.spd, charge: 60, shield: Math.round(pMax * 0.15), statuses: [] });
          enemies[0].charge = Math.max(enemies[0].charge, 60);
          skipCpJoined = true;
        }
      }
      const order = [...alive(players), ...alive(enemies)].sort((x, y) => y.spd - x.spd);
      for (const ref of order) {
        const mine = ref.side === "player" ? players : enemies;
        const theirs = ref.side === "player" ? enemies : players;
        const actor = mine.find((c) => c.key === ref.key);
        if (!actor || actor.hp <= 0) continue;
        if (hasStatus(actor, "stun") || hasStatus(actor, "freeze")) { actor.statuses = actor.statuses.map((x) => ({ ...x, turns: x.turns - 1 })).filter((x) => x.turns > 0); continue; }
        for (const d of actor.statuses.filter((x) => x.kind === "poison" || x.kind === "burn")) actor.hp = Math.max(0, actor.hp - Math.round(d.power * d.stacks));
        actor.statuses = actor.statuses.map((x) => ({ ...x, turns: x.turns - 1 })).filter((x) => x.turns > 0);
        if (actor.hp <= 0) continue;
        const foes = alive(theirs);
        if (foes.length === 0) break;
        const sp = speciesById(actor.speciesId);
        const prof = professionOf(sp.chainId);
        const ult = actor.charge >= 100;
        if (ult) ultUsed = true;
        const skillIdx = ult ? 2 : actor.level >= 10 && (actor.skillCd ?? 0) <= 0 ? 1 : 0;
        actor.skillCd = ult ? (actor.skillCd ?? 0) : skillIdx === 1 ? 2 : Math.max(0, (actor.skillCd ?? 0) - 1);
        actor.charge = ult ? 0 : Math.min(100, actor.charge + 36);
        if (ult && (prof === "healer" || prof === "guardian" || prof === "support")) {
          for (const ally of alive(mine)) {
            if (prof === "support") { ally.statuses = addStatus(ally.statuses, { kind: "atkUp", turns: 3, stacks: 1, power: 0.35 }); ally.charge = Math.min(100, ally.charge + 18); }
            else if (prof === "guardian") ally.shield += Math.round(ally.maxHp * 0.3);
            else ally.hp = Math.min(ally.maxHp, ally.hp + Math.round(ally.maxHp * 0.35));
          }
          continue;
        }
        const pow = ult ? 2.2 : skillIdx === 1 ? 1.5 : 1.15;
        const targets = ult || skillIdx === 1 && mechanicOf(sp.chainId) === "aoe"
          ? foes
          : [[...foes].sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]!];
        for (const t of targets) {
          const mult = saintMult(actor, t, actor.el ?? sp.el, t.el ?? speciesById(t.speciesId).el);
          const crit = Math.random() < 0.15;
          const dmg = Math.max(1, Math.round(actor.atk * (1 + atkUpOf(actor)) * pow * (10000 / (10000 + t.def * (1 - defDownOf(t)) * 2.2)) * mult * (crit ? 1.6 : 1) * (0.9 + Math.random() * 0.2)));
          const absorbed = Math.min(t.shield, dmg);
          t.shield -= absorbed;
          t.hp = Math.max(0, t.hp - (dmg - absorbed));
          t.charge = Math.min(100, t.charge + 22);
          if (ult && prof === "control" && t.hp > 0) t.statuses = addStatus(t.statuses, { kind: "stun", turns: 1, stacks: 1, power: 0 });
        }
      }
    }
    const skipTier = starTeamTierOf(b.stage.id);
    const won = alive(enemies).length === 0 && (skipTier < 0 || rounds <= STAR_TEAM[skipTier]!.roundLimit + 1);
    const next: Battle = { ...b, players, enemies, rounds, ultUsed, queue: [], last: null,
      phase: won ? "fighting" : "defeat",
      log: [won ? "⏩ 跳过战斗 · 战斗胜利！" : "⏩ 跳过战斗 · 全队倒下了…回城镇休整一下再来吧。", ...b.log].slice(0, 4) };
    setBattle(next);
    if (won) window.setTimeout(() => finishVictory(next), 650);
  }, [finishVictory]);

  const attemptCapture = useCallback((speciesId: number, level: number, ball: "ball" | "super" | "legend" | "type") => {
    if (!game || !battle) return;
    if (battle.capturedName || battle.captureMsg?.includes("扔出")) return;
    const battleId = battle.id;
    const sp = speciesById(speciesId);
    const bagKey = ball === "legend" ? "legendBall" : ball === "super" ? "superBall" : "ball";
    const ballName = ball === "legend" ? "传说球" : ball === "super" ? "高级球" : ball === "type" ? `${ELEMENTS[sp.el].label}系球` : "精灵球";
    if (ball === "type") {
      if ((game.typeBalls[sp.el] ?? 0) <= 0) { showToast(`${ballName}用完了，去商店补货！`); return; }
      update((g) => ({ ...g, typeBalls: { ...g.typeBalls, [sp.el]: (g.typeBalls[sp.el] ?? 0) - 1 } }));
    } else {
      if (game.bag[bagKey] <= 0) { showToast(`${ballName}用完了，去商店补货！`); return; }
      update((g) => ({ ...g, bag: { ...g.bag, [bagKey]: g.bag[bagKey] - 1 } }));
    }
    setBattle((prev) => prev ? { ...prev, captureMsg: `扔出了${ballName}……球在地上摇晃……` } : prev);
    const isStarContract = battle.stage.id.startsWith("starcontract-");
    const starTierC = starTierOf(sp.chainId);
    const chance = isStarContract
      ? Math.min(0.8, [0.1, 0.06, 0.035][starTierC]!
        + (ball === "legend" ? 0.25 : ball === "type" ? 0.2 : ball === "super" ? 0.1 : 0)
        + weakenBonusOf(battle.capturable.find((c) => c.speciesId === speciesId)?.statusKinds ?? [])
        + Math.min(0.15, (game.starShards[String(sp.chainId)] ?? 0) * 0.008)
        + Math.min(0.2, game.capturePity * 0.02))
      : Math.min(0.97, captureChance(sp.rarity, ball, game.capturePity, weakenBonusOf(battle.capturable.find((c) => c.speciesId === speciesId)?.statusKinds ?? [])) + vipPerks(vipLevelOf(game.vipPoints)).capturePct / 100 + trainerBuffOf(game.playerLevel, game.titleTier).capturePct / 100);
    const success = Math.random() < chance;
    window.setTimeout(() => {
      if (battleRef.current?.id !== battleId) return;
      if (success) {
        const isShiny = battle.capturable.find((c) => c.speciesId === speciesId)?.shiny;
        const caught: Owned = { uid: uid(), speciesId, level: Math.max(1, level - 2), exp: 0, star: isShiny ? 1 : 0, affection: 5, talent: null, rune: 0, shiny: !!isShiny, ...randomNatureIv() };
        update((g) => ({
          ...g, owned: [...g.owned, caught],
          starShards: isStarContract ? { ...g.starShards, [String(sp.chainId)]: Math.max(0, (g.starShards[String(sp.chainId)] ?? 0) - [6, 12, 20][starTierC]!) } : g.starShards,
          dexCaught: Array.from(new Set([...g.dexCaught, speciesId])), capturePity: 0, exploreChain: 0,
          shinyDex: isShiny ? Array.from(new Set([...g.shinyDex, speciesId])) : g.shinyDex,
          daily: { ...g.daily, captures: g.daily.captures + 1 }, totalCaptures: g.totalCaptures + 1,
        }));
        playSfx("capture");
        setBattle((prev) => prev ? { ...prev, capturedName: sp.name, captureMsg: sp.rarity >= 5
          ? `传说收服！！${sp.name} 认你为主了！性格【${caught.nature}】个体${caught.iv}（${ivGrade(caught.iv ?? 0)}）——这份荣耀属于你，已送回家园仓库。`
          : `成功捕捉 ${sp.name}！性格【${caught.nature}】个体${caught.iv}（${ivGrade(caught.iv ?? 0)}），已送回家园仓库。` } : prev);
      } else if (isStarContract && Math.random() < 0.6) {
        update((g) => ({ ...g, capturePity: g.capturePity + 1, starShards: { ...g.starShards, [String(sp.chainId)]: (g.starShards[String(sp.chainId)] ?? 0) + 2 } }));
        setBattle((prev) => prev ? { ...prev, capturable: [], captureMsg: ` ${sp.name} 挣脱${ballName}化作流光逃走了……但留下了明星碎片 +2（现有 ${(game.starShards[String(sp.chainId)] ?? 0) + 2}），碎片不消耗，可再打契约战捕捉。` } : prev);
      } else if (sp.rarity >= 5 && Math.random() < 0.5) {
        /* 传说失败可能逃跑：留线索（+2碎片）可追踪再战，不是永久错过 */
        update((g) => ({ ...g, capturePity: g.capturePity + 1, legendShards: { ...g.legendShards, [String(sp.chainId)]: Math.min(LEGEND_SHARDS_NEED, (g.legendShards[String(sp.chainId)] ?? 0) + 2) } }));
        setBattle((prev) => prev ? { ...prev, capturable: prev.capturable.filter((c) => c.speciesId !== speciesId), captureMsg: ` ${sp.name} 挣脱传说球，化作流光逃走了……但它留下了线索：传说碎片 +2（集齐 ${LEGEND_SHARDS_NEED} 枚可在地区召唤传说试炼再战）。` } : prev);
      } else {
        update((g) => ({ ...g, capturePity: g.capturePity + 1 }));
        setBattle((prev) => prev ? { ...prev, captureMsg: sp.rarity >= 5
          ? `${sp.name} 挣脱了${ballName}，但还没逃走！保底+2%，再试一次（上状态/换传说球更稳）。`
          : `${sp.name} 挣脱了${ballName}…保底进度+1（下次+5%，8连败必中）` } : prev);
      }
    }, 1100);
  }, [game, battle, showToast, update]);

  /* ---------- 界面状态 ---------- */
  const [starterPick, setStarterPick] = useState<number>(STARTER_IDS[0]!);
  const [trainerName, setTrainerName] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(0);
  const [spiritsTab, setSpiritsTab] = useState<SpiritsTab>("backpack");
  const [mapRegion, setMapRegion] = useState(0);
  const [dexEl, setDexEl] = useState<ElementId | "all">("all");
  const [dexRarity, setDexRarity] = useState(0);
  const [dexProf, setDexProf] = useState<Profession | "all">("all");
  const [evoShow, setEvoShow] = useState<{ fromId: number; toId: number; before: number; after: number; isSuper: boolean } | null>(null);

  const teamPower = teamOwned.reduce((sum, o) => sum + (o ? ownedPower(o) : 0), 0);

  const evolveSpirit = useCallback((o: Owned, branch?: "A" | "B") => {
    const sp = speciesById(o.speciesId);
    if (!sp.evolvesTo || !sp.evoLevel) return;
    const target = speciesById(sp.evolvesTo);
    if (o.level < sp.evoLevel) { showToast(`${sp.name} 需要达到 Lv.${sp.evoLevel} 才能进化为${target.stageLabel}（当前 Lv.${o.level}）`); return; }
    if (target.superForm && (game?.bag.stone ?? 0) < 1) { showToast(`${target.stageLabel}需要 1 颗进化石：打 Boss 关卡掉落，或去商店购买。`); return; }
    /* 明星难养：每阶段进化需好感达标 + 专属试炼通关（详情页可挑战试炼） */
    if (STAR_CHAIN_IDS.has(sp.chainId)) {
      const needAff = [0, 40, 55, 70, 85][target.stage] ?? 85;
      if (o.affection < needAff) { showToast(`明星进化需要好感度 ≥${needAff}（当前 ${o.affection}）：送礼物、带它战斗提升好感。`); return; }
      if (!game?.evoTrial.includes(`${sp.chainId}-${sp.stage}`)) { showToast(`明星进化需要先通过【${sp.name}专属试炼】：在精灵详情页点「明星进化试炼」挑战。`); return; }
    }
    const to = speciesById(sp.evolvesTo);
    const before = powerOf(sp, o.level, o.star, o.talent, o.rune);
    const after = powerOf(to, o.level, o.star);
    update((g) => ({
      ...g,
      owned: g.owned.map((x) => x.uid === o.uid ? { ...x, speciesId: to.id, branch: to.isFinal && BRANCH_CHAINS.includes(sp.chainId) ? (branch ?? "A") : x.branch } : x),
      bag: { ...g.bag, stone: g.bag.stone - (to.superForm ? 1 : 0) },
      dexCaught: Array.from(new Set([...g.dexCaught, to.id])),
      dexSeen: Array.from(new Set([...g.dexSeen, to.id])),
      totalEvolves: g.totalEvolves + 1,
    }));
    setEvoShow({ fromId: sp.id, toId: to.id, before, after, isSuper: !!to.superForm });
  }, [game, showToast, update]);

  /* ---------- 加载 / 开局 ---------- */
  if (!loaded) {
    return (
      <div key={lang} className="flex min-h-[100dvh] flex-col items-center justify-center gap-4" style={{ background: "linear-gradient(180deg,#7ed6f2,#c9f2e4 55%,#8fd97a)" }}>
        <div className="anim-bob text-6xl" aria-hidden></div>
        <p className="text-lg font-black text-[#14532d]">正在打开星穹灵界…</p>
      </div>
    );
  }

  if (!game && !introDone) {
    return <IntroView key={lang} lang={lang} onLang={changeLang} onDemo={startDemo} onSkip={() => setIntroDone(true)} />;
  }
  if (!game) {
    return (
      <div key={lang} className="relative min-h-[100dvh] overflow-y-auto">
        <img src={continentImg} alt="艾瑟兰大陆" className="hero-img fixed" />
        <div className="fixed inset-0" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.35),rgba(13,18,48,.15) 35%,rgba(13,18,48,.72))" }} />
        <div className="relative mx-auto max-w-3xl px-4 pb-10 pt-safe">
          <div className="flex justify-end pt-3"><LangToggle lang={lang} onChange={changeLang} /></div>
          <div className="cloud-drift pointer-events-none absolute left-2 top-16 h-10 w-28 rounded-full bg-white/80 blur-[1px]" aria-hidden />
          <div className="cloud-drift pointer-events-none absolute right-4 top-28 h-8 w-24 rounded-full bg-white/70 blur-[1px]" aria-hidden />
          <header className="relative pt-8 text-center">
            <p className="text-sm font-black tracking-[.3em] text-white" style={{ textShadow: "0 2px 6px rgba(20,80,120,.45)" }}>艾 瑟 兰 大 陆</p>
            <h1 className="mt-1 text-4xl font-black text-white sm:text-5xl" style={{ textShadow: "0 3px 0 #2e7d9b, 0 8px 22px rgba(20,80,120,.5)" }}>星穹灵界</h1>
            <div className="mx-auto mt-4 grid w-full max-w-lg grid-cols-3 gap-2"aria-label="初始精灵的究极形态">
              {STARTER_IDS.map((sid) => { const sup = chainOf(speciesById(sid)).at(-1)!; return (
                <figure key={sid} className="m-0">
                  <SpiritArt sp={sup} fluid />
                  <figcaption className="mt-1 text-xs font-black text-[#ffd54f]" style={{ textShadow: "0 2px 8px rgba(0,0,0,.8)" }}>究极形态 · {sup.name}</figcaption>
                </figure> ); })}
            </div>
            <p className="mx-auto mt-3 max-w-md text-sm font-bold text-white" style={{ textShadow: "0 2px 8px rgba(0,0,0,.7)" }}>图鉴形态 {SPECIES.length} · {TOTAL_CHAINS} 条进化链 · 9 大系别 · 10 大职业 · 18 大地区<br />收集精灵，布阵对战，一路超级进化！</p>
          </header>

          <div className="relative mt-6">
            <label htmlFor="trainer-name" className="mb-1 block text-center text-sm font-black text-white" style={{ textShadow: "0 2px 8px rgba(0,0,0,.7)" }}>训练师的名字</label>
            <input id="trainer-name"value={trainerName} onChange={(e) => setTrainerName(e.target.value.slice(0, 10))}
              placeholder="比如：小枫"aria-label="训练师的名字"
              className="mx-auto block w-56 rounded-2xl border-2 border-white/80 bg-white/90 px-4 py-2.5 text-center text-base font-bold text-[#2b2440] shadow-lg outline-none focus:border-[#ff8a3d]" />
          </div>

          <h2 className="relative mt-7 text-center text-2xl font-black text-white" style={{ textShadow: "0 2px 10px rgba(0,0,0,.75)" }}>选择你的初始精灵</h2>
          <div className="relative mt-3 grid grid-cols-3 gap-2 sm:gap-4">
            {STARTER_IDS.map((sid) => {
              const sp = speciesById(sid);
              const picked = starterPick === sid;
              const chain = chainOf(sp);
              return (
                <button key={sid} type="button"aria-label={`选择初始精灵${sp.name}`} aria-pressed={picked}
                  onClick={() => setStarterPick(sid)}
                  className="anim-pop rounded-3xl p-2 text-center transition active:scale-95 sm:p-4"
                  style={{
                    background: picked ? "linear-gradient(180deg,rgba(58,48,20,.92),rgba(30,26,60,.94))" : "rgba(18,22,56,.78)",
                    border: picked ? `3px solid ${ELEMENTS[sp.el].color}` : "3px solid rgba(255,255,255,.9)",
                    boxShadow: picked ? `0 14px 30px ${ELEMENTS[sp.el].color}66` : "0 8px 20px rgba(20,80,120,.25)",
                    transform: picked ? "translateY(-6px) scale(1.03)" : undefined,
                  }}>
                  <div className={picked ? "anim-bob" : ""}>
                    <SpiritArt sp={sp} fluid />
                  </div>
                  <div className="mt-1 text-lg font-black text-[#2b2440]">{sp.name}</div>
                  <div className="mt-1 flex items-center justify-center gap-1.5"><ElBadge el={sp.el} small /><Stars n={sp.rarity} /></div>
                  <p className="mt-2 hidden text-xs leading-relaxed text-[#6f6a85] sm:block">{sp.desc}</p>
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-x-1 text-[10px] font-bold leading-snug text-[#8a7a55]">
                    {chain.map((c, i) => (
                      <span key={c.id} className="flex items-center gap-1">
                        {i > 0 && <span aria-hidden>→</span>}
                        <span style={c.isFinal ? { color: "#e8890c" } : undefined}>{c.name}</span>
                      </span>
                    ))}
                  </div>
                  <div className="mt-1 text-[11px] font-bold text-[#6f6a85]">4 阶段进化 · 16/32/44 级逐阶觉醒</div>
                </button>
              );
            })}
          </div>

          <div className="relative mt-7 text-center">
            <BigButton color="#ff7a2f"ariaLabel="带着初始精灵进入大陆"
              onClick={() => { setGame(newGame(trainerName.trim() || "小枫", starterPick)); showToast(`${speciesById(starterPick).name} 成为了你的伙伴！`); }}>
               带着{speciesById(starterPick).name}出发！
            </BigButton>
            <p className="mt-3 text-xs font-bold text-white/85">进度会自动存档，刷新后继续冒险</p>
          </div>
        </div>
        {toast && <Toast msg={toast} />}
      </div>
    );
  }

  /* v1.5.0 首页跟随精灵：优先显示自选跟随，没设才默认队伍首位 */
  const mainSpirit = game.owned.find((o) => o.uid === game.followUid) ?? teamOwned.find(Boolean) ?? game.owned[0]!;
  const mainSp = speciesById(mainSpirit.speciesId);

  return (
    <div key={lang} className={`relative flex h-[100dvh] flex-col ${game.settings.reduceFx ? "reduce-fx" : ""} ${isLowFx(game) ? "low-fx" : ""}`} onClickCapture={(e) => { if ((e.target as HTMLElement).closest("button")) playSfx("click"); }}>
      <img src={continentImg} alt="" aria-hidden className="hero-img fixed" />
      <div className="fixed inset-0" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.42),rgba(13,18,48,.55) 55%,rgba(13,18,48,.82))" }} />
      {/* HUD */}
      <header className="z-20 px-3 pt-safe">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-1.5 pt-2">
          <div className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 shadow-lg" style={{ background: "rgba(20,38,92,.82)", backdropFilter: "blur(6px)" }}>
            <span className="flex h-10 w-10 items-end justify-center overflow-hidden rounded-full" style={{ background: "radial-gradient(circle at 50% 30%, rgba(216,178,106,.45), rgba(20,26,68,.9) 80%)", border: "1px solid rgba(216,178,106,.65)" }} aria-hidden><TrainerAvatar outfit={game.outfit} size={34} /></span>
            <span className="leading-tight">
              <span data-no-translate className="block max-w-[58px] truncate text-sm font-black text-white">{game.trainer}</span>
              <span className="block whitespace-nowrap text-[11px] font-bold text-[#ffd166]">Lv.{game.playerLevel} {TRAINER_TITLES[game.titleTier]!} <span className="rounded-full px-1.5 py-px text-[10px] font-black text-[#3a2a08]" style={{ background: "linear-gradient(180deg,#ffe9a8,#e8c578)" }}>VIP{vipLevelOf(game.vipPoints)}</span></span>
            </span>
          </div>
          <div className="ml-auto flex min-w-0 items-center gap-1">
            <button type="button"aria-label="打开玩法说明" onClick={() => setRulesOpen(true)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#e8cf96] active:scale-95" style={{ background: "rgba(18,22,52,.82)", border: "1px solid rgba(216,178,106,.5)", backdropFilter: "blur(8px)" }}><GameIcon name="help" size={17} /></button>
            <button type="button"aria-label={soundOn ? "关闭音效与背景音乐" : "开启音效与背景音乐"} aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#e8cf96] active:scale-95" style={{ background: "rgba(18,22,52,.82)", border: "1px solid rgba(216,178,106,.5)", backdropFilter: "blur(8px)" }}><GameIcon name={soundOn ? "sound" : "soundOff"} size={17} /></button>
            {([["gold", game.gold], ["gem", game.gems], ["energy", game.energyInfinite ? "∞" : `${regenEnergy(game).energy}/${ENERGY_MAX}`]] as const).map(([kind, val]) => (
              <span key={kind} className="flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-1.5 text-[11px] font-black text-white shadow-lg" style={{ background: "rgba(20,38,92,.82)" }}>
                <CoinIcon kind={kind} />{val}
              </span>
            ))}
          </div>
        </div>
        <div className="mx-auto mt-1.5 max-w-3xl">
          <HpBar hp={game.playerExp} max={playerExpNeed(game.playerLevel)} h={5} />
        </div>
      </header>

      {!game.guideSeen && game.totalBattles < 3 && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 sm:items-center"role="dialog"aria-modal="true"aria-label="新手引导">
          <div className="anim-pop w-full max-w-md rounded-[28px] p-5" style={panelStyle}>
            <h2 className="text-center text-[22px] font-bold tracking-wide text-[#f3e7c8]">欢迎来到星穹灵界</h2>
            <div className="mt-3 space-y-2 text-sm font-bold leading-6 text-[#f7ecd2]">
              <p><b>第一步 · 探索捕捉</b>：去大地图点地区，野外探索打赢后扔球捕捉新精灵（打残血+上状态+系别球更稳）。</p>
              <p><b>第二步 · 布阵对战</b>：背包带 10 只，五人阵容上阵 5 只；左右对战，我方在左、敌方在右，前排靠中线守护扛伤、后排靠边输出，克制系别伤害 ×1.5。</p>
              <p><b>第三步 · 进化变强</b>：进化链 2~5 阶段不等（明星 5 阶段、传奇与初始 4 阶段、普通多为 2~3 阶段），每阶段独立名字与立绘；超级进化起需进化石并解锁超杀与英雄技。当代明星在明星殿堂入门挑战即可赢得，养大它需要双倍经验——长线伙伴！</p>
              <p className="text-[#c9c2e0]">目标路线：18 地区徽章 → 四天王冠军 → 星球秘境 → 传奇试炼 → 明星三档 → 图鉴全收集。体力无限，想玩多久玩多久。</p>
            </div>
            <button type="button" className="btn-primary mt-4 w-full !py-3 text-base"aria-label="开始冒险"
              onClick={() => update((g) => ({ ...g, guideSeen: true }))}>开始冒险</button>
          </div>
        </div>
      )}

      <main className="relative flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-3 pb-6">
          {tab === "home" && (
            <HomeView game={game} mainSpirit={mainSpirit} mainSp={mainSp} teamOwned={teamOwned} teamPower={teamPower}
              nextStage={nextStage} goTab={setTab} onChallenge={() => setStageSheet(nextStage)}
              onPickFollow={(uid) => { update((g) => ({ ...g, followUid: uid })); const o = game.owned.find((x) => x.uid === uid); if (o) showToast(` ${speciesById(o.speciesId).name}开始跟随你，首页展示已更换`); }}
              update={update} showToast={showToast} />
          )}
          {tab === "map" && (
            <MapView game={game} stageUnlocked={stageUnlocked} onStage={setStageSheet} teamPower={teamPower}
              selectedRegion={mapRegion} setSelectedRegion={setMapRegion} goTab={setTab}
              onBattle={(st) => startBattle(st)} onChallenge={(stage, grantId) => startBattle(stage, grantId)} update={update} showToast={showToast} onDex={setDexSpecies} />
          )}
          {tab === "team" && (
            <TeamView game={game} teamOwned={teamOwned} teamPower={teamPower} selectedSlot={selectedSlot} setSelectedSlot={setSelectedSlot}
              update={update} showToast={showToast} onDetail={setDetailUid} nextStage={nextStage} />
          )}
          {tab === "spirits" && (
            <SpiritsView game={game} sub={spiritsTab} setSub={setSpiritsTab} dexEl={dexEl} setDexEl={setDexEl}
              dexRarity={dexRarity} setDexRarity={setDexRarity} dexProf={dexProf} setDexProf={setDexProf} onDetail={setDetailUid} onDex={setDexSpecies}
              update={update} showToast={showToast} />
          )}
          {tab === "stars" && (
            <StarsView game={game} update={update} showToast={showToast}
              onChallenge={(stage, grantId) => startBattle(stage, grantId)} onDex={setDexSpecies} />
          )}
          {tab === "town" && (
            <TownView game={game} update={update} showToast={showToast} onReset={() => setConfirmReset(true)} onBattle={(st, grantId) => startBattle(st, grantId)} goTab={setTab} lang={lang} onLang={changeLang} />
          )}
        </div>
      </main>

      {/* 底部导航 */}
      <nav className="z-20 px-3 pb-safe"aria-label="主导航">
        <div className="ui-bottom-nav mx-auto mb-2 grid max-w-3xl grid-cols-4">
          {([["home", "home", "主页"], ["map", "map", "地图"], ["team", "swords", "布阵"], ["spirits", "paw", "精灵"]] as const).map(([id, icon, label]) => (
            <button key={id} type="button"aria-label={label} aria-pressed={tab === id} onClick={() => setTab(id)}
              className={`ui-nav-item ${tab === id ? "ui-nav-active" : ""}`}>
              <span className="relative" aria-hidden>
                <GameIcon name={icon} size={23} />
                {(id === "spirits" && game.owned.some((o) => { const sp2 = speciesById(o.speciesId); return sp2.evolvesTo && sp2.evoLevel && o.level >= sp2.evoLevel; })) &&
                  <span className="red-dot absolute -right-2 -top-1 h-2 w-2 rounded-full" style={{ background: "#e05555", boxShadow: "0 0 0 2px rgba(14,17,42,.9)" }} />}
              </span>
              <span className="ui-nav-label">{label}</span>
            </button>
          ))}
        </div>
      </nav>

      {stageSheet && (
        <StageSheet stage={stageSheet} game={game} teamPower={teamPower} unlocked={stageUnlocked(stageSheet)}
          onClose={() => setStageSheet(null)} onStart={() => startBattle(stageSheet)} />
      )}
      {detailUid && ownedByUid(detailUid) && (
        <SpiritDetail owned={ownedByUid(detailUid)!} game={game} update={update} showToast={showToast}
          onClose={() => setDetailUid(null)} onEvolve={(branch) => evolveSpirit(ownedByUid(detailUid)!, branch)} goTeam={() => { setDetailUid(null); setTab("team"); }} onBattle={(st) => { setDetailUid(null); startBattle(st); }} />
      )}
      {dexSpecies !== null && (
        <DexChain speciesId={dexSpecies} game={game} onClose={() => setDexSpecies(null)}
          onGoHabitat={(ri) => { setDexSpecies(null); if (ri === null) setTab("stars"); else { setMapRegion(ri); setTab("map"); } }} />
      )}
      {battle && (
        <BattleView battle={battle} game={game}
          onUlt={(key) => { pendingUlt.current = key; showToast("超杀技蓄势待发！"); }}
          onCombo={(id) => { pendingCombo.current = id; showToast("合体技蓄势待发！"); }}
          onSpeed={() => setBattle((b) => b ? { ...b, speed: b.speed === 1 ? 2 : b.speed === 2 ? 4 : 1 } : b)}
          onAutoToggle={() => setBattle((b) => { if (!b) return b; autoPref.current = !b.auto; return { ...b, auto: !b.auto }; })}
          onSkip={skipBattle}
          onFlee={() => { setBattle(null); if (demoRef.current) { demoRef.current = false; setGame(null); setIntroDone(true); showToast("明星大战体验结束，选你的初始精灵正式出发！"); } else showToast("撤退成功。"); }}
          onCapture={attemptCapture}
          onSettle={() => setBattle((b) => b ? { ...b, phase: "settled" } : b)}
          onClose={() => { setBattle(null); if (demoRef.current) { demoRef.current = false; setGame(null); setIntroDone(true); showToast("明星大战体验结束，选你的初始精灵正式出发！"); } }}
          onRetry={() => { const s = battle.stage; setBattle(null); window.setTimeout(() => startBattle(s), 60); }}
        />
      )}
      {evoShow && <EvoOverlay show={evoShow} onClose={() => setEvoShow(null)} />}
      {confirmReset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-5"role="dialog"aria-modal="true"aria-label="确认重置存档">
          <div className={`${panel} anim-pop w-full max-w-sm p-6 text-center`} style={panelStyle}>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-[#e8a0a0]" style={{ background: "rgba(168,62,62,.18)", border: "1px solid rgba(232,160,160,.5)" }} aria-hidden><GameIcon name="shield" size={28} /></div>
            <h2 className="mt-2 text-xl font-black text-[#2b2440]">重置存档？</h2>
            <p className="mt-2 text-sm font-bold text-[#6f6a85]">所有精灵、等级、金币和关卡进度都会消失，无法恢复。</p>
            <div className="mt-5 flex justify-center gap-3">
              <BigButton color="#9aa3b8"ariaLabel="取消重置" onClick={() => setConfirmReset(false)}>取消</BigButton>
              <BigButton color="#ef4444"ariaLabel="确认重置存档" onClick={async () => {
                window.clearTimeout(saveTimer.current);
                await offlineApi.resetSave().catch(() => {});
                queryClient.invalidateQueries({ queryKey: ["save"] });
                setConfirmReset(false); setBattle(null); setTab("home"); setGame(null);
              }}>确认重置</BigButton>
            </div>
          </div>
        </div>
      )}
      {rulesOpen && <RulesModal onClose={() => setRulesOpen(false)} />}
      {toast && <Toast msg={toast} />}
    </div>
  );
}


function RulesModal({ onClose }: { onClose: () => void }) {
  const section = "mt-3 rounded-3xl bg-white/10 p-4";
  const h = "text-base font-black text-[#ffd54f]";
  const t = "mt-1.5 text-sm font-bold leading-6 text-[#e8e2f5]";
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center"role="dialog"aria-modal="true"aria-label="玩法说明">
      <div className="anim-slide-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] p-5 pb-safe sm:rounded-[28px]" style={panelStyle}>
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-white">玩法说明</h2>
          <button type="button"aria-label="关闭玩法说明" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-lg font-black text-white active:scale-95">✕</button>
        </div>
        <section className={section} aria-label="系别克制">
          <h3 className={h}>系别克制（伤害 ×1.5 / 被克 ×0.67）</h3>
          <div className="mt-2 grid grid-cols-1 gap-1">
            {ELEMENT_IDS.map((el) => (
              <p key={el} className="flex items-center gap-2 text-sm font-black text-white">
                <span className="flex h-6 w-6 items-center justify-center rounded-full text-xs text-white" style={{ background: ELEMENTS[el].color }}>{ELEMENTS[el].label}</span>
                {ELEMENTS[el].label}系 克制 → {ELEMENTS[el].strong.map((x) => `${ELEMENTS[x].label}系`).join("、")}
              </p>
            ))}
          </div>
          <p className={t}>战斗飘字会标「克制!」或「抵抗」，布阵页会提前告诉你下一关敌人的系别。</p>
        </section>
        <section className={section} aria-label="五人阵容布阵与气势">
          <h3 className={h}>五人阵容布阵 · 气势 · 技能</h3>
          <p className={t}>左右对战：我方在左、敌方在右，9 格站位上阵 5 只（前2中1后2最稳）。前排靠中线先承伤（守护嘲讽更易被打），中排突袭切入，后排靠边受保护。职业站对推荐排全属性 +6%。出手顺序按速度（减速 -40%）。</p>
          <p className={t}>气势：行动 +36、受击 +22、击倒敌人 +15，上限 100。满气势自动释放超杀（消耗全部）；CP 合击双方各耗 60。主动技能 Lv.10 解锁，冷却 2 回合；沉默时只能普攻。控制系命中还会吸走目标 25 气势，辅助给全队 +18 气势。</p>
        </section>
        <section className={section} aria-label="状态效果">
          <h3 className={h}>状态效果（图标在血条上方，点精灵看详情）</h3>
          <div className="mt-2 space-y-1">
            {(Object.keys(STATUS_INFO) as StatusKind[]).map((k) => (
              <p key={k} className="text-sm font-bold leading-6 text-[#e8e2f5]">
                <span className="mr-1 rounded-full px-1.5 py-0.5 text-xs font-black text-[#1a1440]" style={{ background: STATUS_INFO[k].color }}><StatusIcon kind={k} size={16} /> {STATUS_INFO[k].label}</span>
                {STATUS_INFO[k].desc}
              </p>
            ))}
          </div>
          <p className={t}>火系附灼烧、草/暗附中毒、冰系冰冻减速、电系眩晕、风系减速、岩系破防、光/暗沉默。治疗技能净化全部负面状态；护盾先抵挡伤害。</p>
        </section>
        <section className={section} aria-label="职业与养成">
          <h3 className={h}>职业搭配 · 养成</h3>
          <p className={t}>{PROFESSION_IDS.map((id) => `${PROFESSION_INFO[id].name}`).join(" · ")}。缺守护前排脆、缺治疗续航差、双控制强但输出低——搭配要有取舍。双守护全队防御 +10%，治疗+辅助全队属性 +8%，羁绊/CP 同场 +8%~18%。</p>
          <p className={t}>升级吃经验糖果（+70 经验）或战斗经验；进化链 2~5 阶段不等（明星 5 阶段：幼年→成长→成熟→超级→究极；传奇/初始 4 阶段；普通 2~3 阶段），每阶段独立立绘与名字，超级进化起耗进化石；升星耗碎片（重复精灵转化：稀有度×3 + 阶段×4）；天赋三选一、灵纹 5 级；一键重置全额返还碎片与糖果。战力 = 生命×0.55 + 攻击×4.2 + 防御×3.1 + 速度×2。</p>
        </section>
        <section className={section} aria-label="大地图与英雄技">
          <h3 className={h}>十八大地区 ·  英雄技 ·  无限体力</h3>
          <p className={t}>大陆地图按路线线性推进 18 个地区（青芽森林→迷雾沼泽→精灵王庭→熔火山脉→灰烬荒原→澜沧海域→珊瑚浅滩→深海遗迹→雷鸣峡谷→风暴高原→极光冰原→雪山之巅→流风云海→磐岩荒漠→绿洲古城→圣光高原→幽冥深渊→亡者墓园），每地区 16-20 条专属进化链、节点路线（探索→训练师→宝箱→Boss），击败 Boss 解锁下一地区；已解锁地区可快速传送。副本（试炼塔/资源副本/竞技场/明星挑战）在城镇与地图入口保留，体力无限、不限次数。</p>
          <p className={t}>家园仓库与背包：新抓精灵自动进家园仓库；随身背包带 10 只（可扩到 12/15），只有背包里的精灵能上阵。仓库可搜索筛选、锁定收藏、批量转化重复；布阵页可保存推图/捕捉/竞技三套预设。</p>
          <p className={t}>英雄技：明星30链与史诗/传说精灵超级进化后解锁。基础效果需满足上阵条件（同系≥3 / 同职业≥2 / 同团明星≥3 / 类人形≥4），全阵增益+专属效果（护盾/气势/复活种子/再生/减速/暴击）；领袖效果存活时全阵全属性提升，明星领袖在基础触发后阵亡仍保留，普通传说/史诗阵亡消失。多个可叠加，同类有上限。布阵页实时显示激活进度。</p>
          <p className={t}>野外探索：稀有（二阶）出现率随连锁探索提升（22%起，每次+3%，上限55%），异色率1%起（每次+0.2%，上限8%），异色捕捉直接升1星且图鉴单独标记；捕捉成功重置连锁。传说精灵不在普通野外池：连锁≥15 后每场 0.5% 偶遇传说现身。</p>
          <p className={t}>传说获取：打地区 Boss / 连锁≥10 野外探索掉传说碎片，集齐 12 枚在地区页召唤传说试炼（Lv=地区+10，五人敌阵），打赢收服、失败不扣碎片；传说失败捕捉 50% 逃跑但留 +2 碎片线索。明星三档挑战最难。 每地区击败守护者得道馆徽章（徽章墙在地图页），图鉴 50/100/200/500/1000/2000/全收集里程碑发称号与传说球等奖励。</p>
          <p className={t}>性格与个体值：每只精灵有性格（勇敢/沉稳/疾风/健壮/均衡，±属性明示）与个体值 0~31（极品≥28），同种强弱不同。20 条史诗/传说链超级进化可分支：A 原生均衡 / B 异化转系攻速+8%。合体技：双人105组/三人47组/五人6组共同上阵触发（气势满足自动释放，布阵有凑齐提示）；城镇合体祭坛：双精灵合体66组+三精灵合体24组得到90只合体精灵（消耗材料精灵，二次确认）；培育屋两只仓库精灵产蛋，继承物种/性格/高个体，2 分钟孵化糖果加速。</p>
        </section>
        <section className={section} aria-label="捕捉与关卡">
          <h3 className={h}>捕捉 · 关卡 · 经济</h3>
          <p className={t}>捕捉博弈：基础率普通 85%、稀有 55%、史诗 25%、传说仅 6%；高级球 +25%（传说+15%）、传说球（商店 2000 金币）对传说 +35%；击败残血 +10%，每种负面状态（中毒/灼烧/眩晕/冰冻/沉默/破防）+6%（削弱上限 +28%）——打残血+上状态+选对球才稳。非传说每败保底+5%（上限+40%）8 连败必中；传说每败仅+2%（上限+20%）永不保底，失败 50% 逃跑留线索。捕捉界面逐项显示加成。</p>
          <p className={t}>关卡三星：通关 / 无阵亡 / 10 回合内；破阵条件每个 +60 金币。Boss 半血进入狂怒阶段（攻击 +30%）。体力无限，所有关卡/副本/探险/挑战都不消耗体力，想打多少场打多少场；每日签到、任务、派遣、小屋礼物不逼肝，材料不够就去资源副本与商店。</p>
        </section>
      </div>
    </div>
  );
}

function Toast({ msg }: { msg: string }) {
  return (
    <div role="status" className="anim-pop fixed left-1/2 top-20 z-[60] w-max max-w-[92vw] -translate-x-1/2 rounded-xl px-4 py-2.5 text-center text-sm font-bold text-[#f3e7c8]"
      style={{ background: "rgba(16,20,48,.92)", border: "1px solid rgba(216,178,106,.6)", boxShadow: "0 16px 40px rgba(3,5,20,.55), inset 0 1px 0 rgba(255,243,207,.18)", backdropFilter: "blur(12px)" }}>
      {msg}
    </div>
  );
}

/* ---------------- 主页 ---------------- */

function IntroView({ lang, onLang, onDemo, onSkip }: { lang: Lang; onLang: (l: Lang) => void; onDemo: () => void; onSkip: () => void }) {
  const left = STAR_GROUPS[0]!;
  const right = STAR_GROUPS[1]!;
  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#0d1230]">
      {/* 封面海报：五曜×五极完整全身站姿，沧海鲸皇巨鲸主体完整展示，不裁切 */}
      <img src={starPosterImg} alt="星穹五曜与渊月五极完整全身对峙海报，沧海鲸皇巨鲸横贯夜空" className="hero-img" style={{ objectPosition: "50% 38%" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.62),transparent 30%,transparent 52%,rgba(13,18,48,.92))" }} />
      <div className="pointer-events-none absolute inset-0 opacity-70" aria-hidden>
        {Array.from({ length: 36 }).map((_, i) => (
          <span key={i} className="star-twinkle" style={{ left: `${(i * 29) % 100}%`, top: `${(i * 17) % 70}%`, animationDelay: `${(i % 7) * 0.4}s` }} />
        ))}
      </div>
      <div className="absolute right-4 top-safe z-10 pt-3"><LangToggle lang={lang} onChange={onLang} /></div>
      <div className="relative mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-center px-4 pb-safe pt-14 text-center">
        <div className="flex items-center gap-3 text-sm font-bold tracking-[.35em] text-[#e8cf96]" style={{ textShadow: "0 2px 12px rgba(0,0,0,.9)" }}><span className="h-px w-8 bg-gradient-to-r from-transparent to-[#d8b26a]" aria-hidden />精灵收集 · 布阵对战<span className="h-px w-8 bg-gradient-to-l from-transparent to-[#d8b26a]" aria-hidden /></div>
        <h1 className="mt-1 text-4xl font-black text-white drop-shadow-lg" style={{ textShadow: "0 3px 18px rgba(0,0,0,.85)" }}>星穹灵界</h1>
        <div className="mt-2 flex items-center gap-2 text-sm font-black">
          <span className="rounded-full px-3 py-1 text-[#3a2a08]" style={{ background: "linear-gradient(180deg,#ffe9a8,#e8c578)" }}>{left.name}</span>
          <span className="text-white drop-shadow">VS</span>
          <span className="rounded-full px-3 py-1 text-white" style={{ background: "linear-gradient(180deg,#55497d,#342a5e)" }}>{right.name}</span>
        </div>
        <div className="flex-1" />
        <p className="max-w-md text-sm font-bold leading-6 text-white/90" style={{ textShadow: "0 2px 10px rgba(0,0,0,.9)" }}>先亲自指挥一场明星大战，体验超杀技与CP合击，再开启你的收集之旅！</p>
        <button className="btn-primary mt-3 w-full max-w-sm !py-3.5 text-xl" onClick={onDemo}>指挥明星大战（体验超杀+合击）</button>
        <button className="mt-3 rounded-full bg-white/15 px-5 py-2.5 font-bold text-white backdrop-blur" onClick={onSkip}>跳过，直接选初始精灵 →</button>
        <p className="mt-3 pb-2 text-xs font-bold text-white/70">图鉴形态 {SPECIES.length} · {TOTAL_CHAINS} 条进化链 · 六大明星团 · 15 对 CP · 全部靠挑战与捕捉免费收集</p>
      </div>
    </div>
  );
}

function HomeView({ game, mainSpirit, mainSp, teamOwned, teamPower, nextStage, goTab, onChallenge, onPickFollow, update, showToast }: {
  game: GameState; mainSpirit: Owned; mainSp: ReturnType<typeof speciesById>; teamOwned: (Owned | null)[];
  teamPower: number; nextStage: Stage; goTab: (t: Tab) => void; onChallenge: () => void;
  onPickFollow: (uid: string) => void;
  update: (fn: (g: GameState) => GameState) => void; showToast: (m: string) => void;
}) {
  const [bubble, setBubble] = useState<string | null>(null);
  const [hearts, setHearts] = useState(0);
  const interactToday = game.interact.date === todayStr() ? game.interact.count : 0;
  const doInteract = (kind: "pet" | "feed" | "play" | "talk") => {
    if (interactToday >= 10) { setBubble(` ${mainSp.name}打了个哈欠，今天互动次数用完啦（10/10），明天0点恢复再陪它玩。`); window.setTimeout(() => setBubble(null), 3200); return; }
    if (kind === "feed" && game.bag.candy < 1) { showToast("没有经验糖果了，去经验副本/商店补货再喂食。"); return; }
    const lines = mainSpirit.affection >= 60
      ? [`${mainSp.name}蹭了蹭你的手：「有你在，哪里都是家。」`, `${mainSp.name}开心地转圈：「今天也要一起变强！」`]
      : mainSpirit.affection >= 30
        ? [`${mainSp.name}眨眨眼：「你身上的味道，我记住了。」`, `${mainSp.name}小声说：「再陪我一会儿吧。」`]
        : [`${mainSp.name}好奇地看着你。`, `${mainSp.name}轻轻叫了一声，慢慢靠近。`];
    const line = kind === "pet" ? `摸摸${mainSp.name}，它舒服地眯起眼睛，亲密度+2`
      : kind === "feed" ? `喂食经验糖果，${mainSp.name}吃得津津有味，亲密度+3 经验+70`
      : kind === "play" ? `和${mainSp.name}玩耍追逐，心情大好，亲密度+2`
      : ` ${lines[Math.floor(Math.random() * lines.length)]}`;
    setBubble(line);
    setHearts((h) => h + 1);
    window.setTimeout(() => setBubble(null), 3200);
    update((g) => ({
      ...g,
      interact: { date: todayStr(), count: (g.interact.date === todayStr() ? g.interact.count : 0) + 1, mood: Math.min(100, g.interact.mood + (kind === "play" ? 12 : 6)) },
      bag: kind === "feed" ? { ...g.bag, candy: g.bag.candy - 1 } : g.bag,
      owned: g.owned.map((o) => o.uid === mainSpirit.uid
        ? { ...gainExp(o, kind === "feed" ? 70 : 0).owned, affection: Math.min(100, o.affection + (kind === "feed" ? 3 : 2)) }
        : o),
    }));
  };
  const dexPct = Math.round((game.dexCaught.length / SPECIES.length) * 100);
  const [followOpen, setFollowOpen] = useState(false);
  const [homeTab, setHomeTab] = useState<"goal" | "bag" | "poster">("goal");
  const [posterIdx, setPosterIdx] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setPosterIdx((i) => (i + 1) % 4), 4000);
    return () => window.clearInterval(t);
  }, []);
  const posters = [
    { img: starPosterImg, title: "明星对决 · 星穹五曜 × 渊月五极", sub: "挑战明星：试炼→刷碎片→契约捕捉", tab: "stars"as Tab },
    { img: arenaImg, title: "圣阶之战 · 星空竞技场", sub: "试炼塔/竞技场/日常副本四档", tab: "town"as Tab },
    { img: bgAbyss, title: "地区Boss · 幽冥深渊", sub: "地图推进18地区，首通独特奖励", tab: "map"as Tab },
    { img: bgLight, title: "合体精灵 · 圣光祭坛", sub: "双人/三人合体诞生90只合体精灵", tab: "town"as Tab },
  ];
  const followList = [...game.owned].sort((a, b) =>
    (game.backpack.includes(b.uid) ? 1 : 0) - (game.backpack.includes(a.uid) ? 1 : 0) || ownedPower(b) - ownedPower(a));
  // 首页背景：明星/传说/史诗/合体等特殊精灵有专属场景，普通精灵按属性+职业
  const starBg = STAR_BG[mainSp.chainId];
  const homeBg = STAR_CHAIN_IDS.has(mainSp.chainId) && starBg
    ? { img: starBg.img, place: `专属背景 · ${starBg.place}`, special: true }
    : mainSpirit.fusion !== undefined || mainSp.id >= 10000
      ? { img: bgLight, place: "合体专属 · 圣光祭坛", special: true }
      : mainSp.rarity >= 5
        ? { img: arenaImg, place: "传说专属 · 星空竞技场", special: true }
        : mainSp.rarity === 4
          ? { img: bgAltar, place: "史诗专属 · 星月祭坛", special: true }
          : { img: ELEMENT_HOME_BG[mainSp.el].img, place: ELEMENT_HOME_BG[mainSp.el].place, special: false };
  return (
    <div className="anim-slide-up">
      <section className="relative mt-2 overflow-hidden rounded-[20px]" style={{ border: "1px solid rgba(216,178,106,.5)", boxShadow: "0 24px 54px rgba(3,5,20,.55), inset 0 0 0 1px rgba(255,243,207,.12)" }} aria-label="艾瑟兰大陆主页场景">
        <img key={`${mainSp.id}-${homeBg.place}`} src={homeBg.img}
          alt={`${mainSp.name}的主页背景：${homeBg.place}`}
          className="anim-pop block h-[318px] w-full object-cover sm:h-[400px]" />
        <div className="absolute inset-0" style={{ background: `linear-gradient(180deg,${PROFESSION_TINT[professionOf(mainSp.chainId)]},transparent 45%,rgba(13,18,48,.55))` }} />
        {mainSpirit.shiny && <div className="pointer-events-none absolute inset-0" aria-hidden style={{ background: "linear-gradient(115deg,rgba(255,105,180,.16),rgba(255,213,79,.14) 35%,rgba(105,240,174,.14) 65%,rgba(100,181,246,.16))" }} />}
        <span className="absolute bottom-3 left-3 z-10 rounded-full px-2.5 py-1 text-[11px] font-black text-white shadow-lg" style={{ background: homeBg.special ? "linear-gradient(90deg,rgba(122,84,16,.92),rgba(58,42,8,.92))" : "rgba(16,20,52,.82)", border: "1px solid rgba(232,197,120,.75)" }}>
          {mainSpirit.shiny ? "闪光 · " : ""}{ELEMENTS[mainSp.el].label}系 · <ProfIcon prof={professionOf(mainSp.chainId)} size={16} /> {PROFESSION_INFO[professionOf(mainSp.chainId)].name} · {homeBg.place}
        </span>

        <button type="button"aria-label={`跟随精灵${mainSp.name}，Lv.${mainSpirit.level}，战力${fmtN(ownedPower(mainSpirit))}，点击更换跟随精灵`}
          onClick={() => setFollowOpen(true)}
          className="absolute inset-x-0 bottom-0 flex flex-col items-center pb-3 transition active:scale-[.98]">
          <span className="anim-bob block" style={{ filter: "drop-shadow(0 16px 22px rgba(0,0,0,.5))" }}>
            <SpiritArt sp={mainSp} size={188} variant="full" />
          </span>
          <span className="-mt-3 flex flex-wrap items-center justify-center gap-2 rounded-full px-4 py-1.5 shadow-xl" style={{ background: "rgba(20,38,92,.88)" }}>
            <span className="text-base font-black text-white"> {mainSpirit.saint ? "圣阶" : ""}{mainSp.name}</span>
            <span className="rounded-full bg-[#ffd166] px-2 py-0.5 text-xs font-black text-[#7a4d00]">Lv.{mainSpirit.level}</span>
            {mainSpirit.star > 0 && <span className="text-sm" style={{ color: "#ffd54f" }}>{"★".repeat(mainSpirit.star)}</span>}
            <span className="text-xs font-black text-[#ffd166]">战力 {fmtN(ownedPower(mainSpirit))}</span>
            <ElBadge el={mainSp.el} small />
            <span className="text-[11px] font-bold text-white/70">点我换跟随</span>
          </span>
        </button>

        <div className="absolute left-3 top-3 rounded-2xl px-3 py-2 shadow-lg" style={{ background: "rgba(18,22,56,.82)", border: "1px solid rgba(232,197,120,.55)", backdropFilter: "blur(8px)" }}>
          <div className="text-[11px] font-black text-[#e8c578]">队伍总战力</div>
          <div className="flex items-center gap-1.5 text-xl font-bold leading-none text-[#f3e7c8]"><GameIcon name="swords" size={17} className="text-[#d8b26a]" />{fmtN(teamPower)}</div>
        </div>
        <div className="absolute right-3 top-3 rounded-2xl px-3 py-2 text-right shadow-lg" style={{ background: "rgba(18,22,56,.82)", border: "1px solid rgba(232,197,120,.55)", backdropFilter: "blur(8px)" }}>
          <div className="text-[11px] font-black text-[#e8c578]">图鉴收集</div>
          <div className="text-xl font-bold leading-none text-[#f3e7c8]">{game.dexCaught.length}/{SPECIES.length} · {dexPct}%</div>
        </div>
      </section>
      <StoryPanel game={game} update={update} toast={showToast} goMap={() => goTab("map")} />
      {/* 阵型速览：九宫格站位与战斗一致（后·中·前→敌方），一屏看清上阵5只 */}
      <section className={`${panel} mt-2 p-2.5`} style={panelStyle} aria-label="我的阵型九宫格站位">
        <div className="flex items-center gap-2">
          <h2 className="flex items-center gap-1.5 text-[15px] font-bold text-[#f3e7c8]"><span className="ui-icon-chip !h-6 !w-6"><GameIcon name="swords" size={14} /></span>我的阵型</h2>
          <span className="rounded-full px-2 py-0.5 text-[11px] font-black text-[#ffd54f]" style={{ background: "rgba(216,178,106,.16)", border: "1px solid rgba(216,178,106,.45)" }}>上阵 {teamOwned.filter(Boolean).length}/5</span>
          <span className="text-[11px] font-black text-[#ffe9a8]">总战力  {fmtN(teamPower)}</span>
          <button type="button"aria-label="点击进入布阵调整阵型" onClick={() => goTab("team")} className="btn-soft ml-auto !px-3 !py-1 text-xs">调整布阵 →</button>
        </div>
        <div className="mt-1 flex items-center gap-1 text-center text-[10px] font-black" aria-hidden>
          <span className="flex-1 text-[#8fd0ff]">后排 · 输出治疗</span>
          <span className="flex-1 text-[#c9c2e0]">中排 · 切入</span>
          <span className="flex-1 text-[#ffb74d]">前排 · 承伤 → 敌方</span>
        </div>
        <div className="mt-1 grid grid-cols-3 gap-1.5"role="list"aria-label="九宫格站位图">
          {[6, 3, 0, 7, 4, 1, 8, 5, 2].map((slot) => {
            const o = teamOwned[slot];
            const rowLabel = slot < 3 ? "前排" : slot < 6 ? "中排" : "后排";
            if (!o) return (
              <button key={slot} type="button"role="listitem"aria-label={`${rowLabel}空位，点击去布阵上阵精灵`} onClick={() => goTab("team")}
                className="flex min-h-[58px] flex-col items-center justify-center rounded-xl transition active:scale-95"
                style={{ background: "rgba(255,255,255,.04)", border: "1.5px dashed rgba(216,178,106,.4)" }}>
                <span className="text-lg font-black leading-none text-[#8f97b8]" aria-hidden>＋</span>
                <span className="mt-0.5 text-[10px] font-black text-[#8f97b8]">{rowLabel}空位</span>
              </button>
            );
            const sp = speciesById(o.speciesId);
            const prof = PROFESSION_INFO[professionOf(sp.chainId)];
            return (
              <button key={slot} type="button"role="listitem"
                aria-label={`${rowLabel}站位：${sp.name}，Lv.${o.level}，战力${fmtN(ownedPower(o))}，点击进入布阵`}
                onClick={() => goTab("team")}
                className="relative flex min-h-[58px] items-center gap-1 overflow-hidden rounded-xl px-1 py-0.5 text-left transition active:scale-95"
                style={{ background: `linear-gradient(150deg, ${ELEMENTS[sp.el].color}30, rgba(16,20,52,.55))`, border: `1px solid ${ELEMENTS[sp.el].color}88`, boxShadow: `inset 0 1px 0 rgba(255,255,255,.14), 0 4px 12px rgba(3,5,20,.35)` }}>
                <span className="shrink-0" style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,.5))" }}><SpiritArt sp={sp} size={46} variant="full" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11px] font-black leading-tight text-white">{o.saint ? "" : ""}{sp.name}</span>
                  <span className="block truncate text-[9px] font-bold leading-tight text-[#c9c2e0]"><ElementIcon el={sp.el} size={14} /> {ELEMENTS[sp.el].label}系 · <ProfIcon prof={professionOf(sp.chainId)} size={14} /> {prof.name}</span>
                  <span className="block truncate text-[9px] font-black leading-tight text-[#ffd54f]">Lv.{o.level} · {fmtN(ownedPower(o))}</span>
                </span>
                <span aria-hidden className="absolute right-1 top-1 rounded px-1 text-[8px] font-black text-white" style={{ background: slot < 3 ? "rgba(214,110,40,.85)" : slot < 6 ? "rgba(90,100,170,.85)" : "rgba(40,120,170,.85)" }}>{rowLabel}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-1.5 text-center text-[10px] font-bold text-[#a9a3c4]">站位与战斗一致：前排靠敌方先承伤，后排靠边输出治疗 · 点任意格进布阵</p>
      </section>

      <section className="relative mt-2 rounded-[20px] p-2.5" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.9),rgba(18,22,56,.94))", border: "1px solid rgba(216,178,106,.4)" }} aria-label="跟随精灵互动">
        {bubble && <p className="anim-pop mb-2 rounded-2xl bg-black/40 px-3 py-2 text-center text-sm font-black text-[#ffe9a8]"role="status">{bubble}</p>}
        {hearts > 0 && <span key={hearts} className="dmg-float pointer-events-none absolute right-6 top-0 text-xl" aria-hidden><StatusIcon kind="bond" size={22} /></span>}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-black text-[#f3e7c8]"> {mainSp.name} 亲密度 {mainSpirit.affection}/100 · 心情 {game.interact.mood} · 今日互动 {interactToday}/10（剩余{Math.max(0, 10 - interactToday)}次，明天0点恢复，不能无限刷）</span>
          <span className="ml-auto flex gap-1.5">
            <button type="button" className="btn-soft !px-3 !py-2 text-xs"aria-label={`摸摸${mainSp.name}，亲密度加2`} onClick={() => doInteract("pet")}> 摸摸</button>
            <button type="button" className="btn-soft !px-3 !py-2 text-xs"aria-label={`喂食${mainSp.name}经验糖果，现有${game.bag.candy}个`} onClick={() => doInteract("feed")}> 喂食×{game.bag.candy}</button>
            <button type="button" className="btn-soft !px-3 !py-2 text-xs"aria-label={`和${mainSp.name}玩耍，心情亲密度提升`} onClick={() => doInteract("play")}> 玩耍</button>
            <button type="button" className="btn-soft !px-3 !py-2 text-xs"aria-label={`和${mainSp.name}对话`} onClick={() => doInteract("talk")}> 对话</button>
          </span>
        </div>
      </section>

      {homeTab === "poster" && (<>
      <button type="button"aria-label={`史诗海报：${posters[posterIdx]!.title}，点击进入对应玩法`}
        onClick={() => goTab(posters[posterIdx]!.tab)}
        className="relative mt-3 block w-full overflow-hidden rounded-[20px] text-left transition active:scale-[.99]"
        style={{ border: "1px solid rgba(216,178,106,.55)", boxShadow: "0 18px 42px rgba(3,5,20,.5)" }}>
        <img key={posterIdx} src={posters[posterIdx]!.img} alt={posters[posterIdx]!.title} className="anim-pop block h-36 w-full object-cover sm:h-44" style={{ objectPosition: "50% 32%" }} />
        <span className="absolute inset-0" style={{ background: "linear-gradient(90deg,rgba(10,13,34,.78),transparent 65%)" }} aria-hidden />
        <span className="absolute bottom-3 left-3 right-3">
          <span className="block text-lg font-black text-[#ffe9a8]" style={{ textShadow: "0 2px 10px rgba(0,0,0,.9)" }}>{posters[posterIdx]!.title}</span>
          <span className="block text-xs font-bold text-white/90">{posters[posterIdx]!.sub} · 点击进入 →</span>
          <span className="mt-1.5 flex gap-1" aria-hidden>
            {posters.map((_, i) => <span key={i} className="h-1.5 rounded-full" style={{ width: i === posterIdx ? 18 : 7, background: i === posterIdx ? "#ffd54f" : "rgba(255,255,255,.45)" }} />)}
          </span>
        </span>
      </button>

      </>)}
      <nav className="mt-3 grid grid-cols-5 gap-1.5"aria-label="主城建筑入口">
        {([["map", "map", "大陆地图"], ["team", "swords", "布阵场"], ["spirits", "warehouse", "家园仓库"], ["stars", "star", "明星殿堂"], ["town", "castle", "星辉小镇"]] as const).map(([t2, icon, label]) => (
          <button key={t2} type="button"aria-label={`进入${label}`} onClick={() => goTab(t2)} className="ui-entry-card">
            <span className="ui-entry-icon" aria-hidden><GameIcon name={icon} size={21} /></span>
            <span className="mt-1 block text-[11px] font-bold tracking-wide text-[#f3e7c8]">{label}</span>
          </button>
        ))}
      </nav>

            <SegTabs opts={[["goal", "当前目标"], ["bag", "背包与仓库"], ["poster", "活动海报"]] as const} val={homeTab} set={setHomeTab} label="主页窗口页签" />
{homeTab === "bag" && (<>
      <section className="mt-3 grid grid-cols-2 gap-2"aria-label="背包与仓库">
        <button type="button"aria-label={`查看随身背包，${game.backpack.length}只`} onClick={() => goTab("spirits")}
          className="ui-panel p-3.5 text-left transition active:scale-[.98]" style={panelStyle}>
          <span className="flex items-center gap-2 text-sm font-bold text-[#f3e7c8]"><span className="ui-icon-chip"><GameIcon name="backpack" size={16} /></span>随身背包 {game.backpack.length}/{effCap(game)}</span>
          <span className="mt-1.5 block truncate text-[11px] font-medium text-[#a9a3c4]">{game.backpack.map((u) => game.owned.find((o) => o.uid === u)).filter(Boolean).map((o) => speciesById(o!.speciesId).name).join("、") || "空空如也"}</span>
        </button>
        <button type="button"aria-label={`查看家园仓库，${game.owned.length - game.backpack.length}只`} onClick={() => goTab("spirits")}
          className="ui-panel p-3.5 text-left transition active:scale-[.98]" style={panelStyle}>
          <span className="flex items-center gap-2 text-sm font-bold text-[#f3e7c8]"><span className="ui-icon-chip"><GameIcon name="warehouse" size={16} /></span>家园仓库 {game.owned.length - game.backpack.length} 只</span>
          <span className="mt-1.5 block text-[11px] font-medium text-[#a9a3c4]">共收集 {game.owned.length} 只 · 点开整理/入包</span>
        </button>
      </section>

      {/* 当前目标 */}
      </>)}
      {homeTab === "goal" && (<>
      <section className={`${panel} mt-3 flex items-center gap-3 p-4`} style={panelStyle} aria-label="当前目标">
        <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl text-[#f3e7c8]" style={{ background: `linear-gradient(160deg, ${nextStage.region.sky[0]}cc, ${nextStage.region.sky[1]}cc)`, border: "1px solid rgba(216,178,106,.55)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.35), 0 8px 20px rgba(3,5,20,.4)" }} aria-hidden><GameIcon name="compass" size={27} /></span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold tracking-[.18em] text-[#d8b26a]">当前目标</div>
          <div className="truncate text-lg font-black text-[#2b2440]">挑战「{nextStage.name}」</div>
          <div className="text-xs font-bold text-[#6f6a85]">推荐战力 {fmtN(nextStage.recommendPower)} · 你的战力 {fmtN(teamPower)}</div>
        </div>
        <BigButton color="#ff7a2f"ariaLabel={`挑战${nextStage.name}`} onClick={onChallenge}>出发</BigButton>
      </section>

      <button type="button"aria-label={`进入明星殿堂，查看${STAR_GROUP_A_NAME}与${STAR_GROUP_B_NAME}`} onClick={() => goTab("stars")}
        className="relative mt-3 block w-full overflow-hidden rounded-[20px] p-4 text-left transition active:scale-[.98]"
        style={{ background: "linear-gradient(115deg,#141033 0%,#2c2158 55%,#4a3a14 130%)", border: "1px solid rgba(216,178,106,.6)", boxShadow: "0 24px 54px rgba(3,5,20,.55), inset 0 1px 0 rgba(255,243,207,.16)" }}>
        <span className="block text-xs font-black tracking-widest text-[#ffd54f]">明星殿堂 · 终极收集目标</span>
        <img src={starPosterImg} alt="明星团海报" className="mb-2 h-36 w-full rounded-2xl object-cover" style={{ objectPosition: "50% 30%" }} />
        <span className="mt-0.5 block text-xl font-black text-white">{STAR_GROUP_A_NAME} · {STAR_GROUP_B_NAME}</span>
        <span className="mt-1 flex flex-wrap items-center gap-1">
          {[...STAR_CHAINS_A, ...STAR_CHAINS_B].map((chain) => {
            const sp = speciesById(chain * 3 + 3);
            const got = game.dexCaught.some((id) => speciesById(id).chainId === chain);
            return <span key={chain} className="rounded-full bg-white/15 p-0.5" style={{ opacity: got ? 1 : 0.55, filter: got ? undefined : "grayscale(.8) brightness(.6)" }}><SpiritArt sp={sp} size={31} silhouette={!got} /></span>;
          })}
        </span>
        <span className="mt-1 block text-xs font-bold text-[#e1bee7]">明星收集 {STAR_CHAINS.filter((c) => game.dexCaught.some((id) => speciesById(id).chainId === c)).length}/30 · 三档六团：当代明星 / 上古传说 / 至高神话，CP合击等你解锁！</span>
      </button>

      <div className="mt-3 grid grid-cols-3 gap-2">
        {([["map", "compass", "去探索"], ["spirits", "book", "精灵图鉴"], ["town", "gift", "每日奖励"]] as const).map(([t, icon, label]) => (
          <button key={t} type="button"aria-label={label} onClick={() => goTab(t)} className="ui-entry-card !py-3.5">
            <span className="ui-entry-icon" aria-hidden><GameIcon name={icon} size={23} /></span>
            <span className="mt-1 block text-sm font-bold tracking-wide text-[#f3e7c8]">{label}</span>
          </button>
        ))}
      </div>

      </>)}
      {followOpen && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center"role="dialog"aria-modal="true"aria-label="选择跟随精灵">
          <div className="anim-slide-up max-h-[86dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] p-5 pb-safe sm:rounded-[28px]" style={panelStyle}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-[#f3e7c8]"> 选择跟随精灵</h2>
              <button type="button"aria-label="关闭跟随选择" onClick={() => setFollowOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-lg font-black text-white active:scale-95">✕</button>
            </div>
            <p className="mt-1 text-xs font-bold text-[#a9a3c4]">选中的精灵会站在首页陪伴你（背包优先，按战力排序）。</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {followList.map((o) => {
                const sp = speciesById(o.speciesId);
                const active = game.followUid === o.uid;
                return (
                  <button key={o.uid} type="button"aria-label={active ? `${sp.name}正在跟随` : `设${sp.name}为跟随精灵`}
                    aria-pressed={active}
                    onClick={() => { onPickFollow(o.uid); setFollowOpen(false); }}
                    className="flex items-center gap-2 rounded-2xl p-2 text-left transition active:scale-95"
                    style={{ background: active ? "linear-gradient(160deg,rgba(185,130,46,.55),rgba(20,24,58,.92))" : "rgba(255,255,255,.07)",
                      border: `1.5px solid ${active ? "#ffd54f" : "rgba(216,178,106,.35)"}` }}>
                    <SpiritArt sp={sp} size={44} variant="avatar" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-black text-white">{sp.name}</span>
                      <span className="block text-[11px] font-bold text-[#c9c2e0]">Lv.{o.level} · 战力 {fmtN(ownedPower(o))}{game.backpack.includes(o.uid) ? " · 背包" : " · 仓库"}</span>
                      <span className="block text-[11px] font-black" style={{ color: active ? "#ffd54f" : "#8fd0ff" }}>{active ? "跟随中" : "设为跟随"}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- 地图：18 地区线性路线 + 详情卡 + 节点路线（参考奥奇挑战地图） ---------------- */
/** 地图排布：中央主城居中，试炼塔/竞技场/副本/家园/明星圣殿环绕主城；
 *  18 地区按地理：北雪原雪山云海、西森林沼泽王庭、西南火山灰烬、南荒漠绿洲、
 *  东海岸海洋珊瑚深海、东北雷峡风暴、东南圣光幽冥墓园。 */
// 节点坐标与 worldmap-v150 背景地形逐一对齐（冰原在西北雪原、雪峰在中央雪山、
// 浮空岛在东北天空、雷峡在紫色峡谷、王庭在世界树、火山在西南火山口、
// 灰烬在熔岩焦土、荒漠在南部沙丘、绿洲在绿洲湖、圣光在金色神殿、墓园在东南碑林）
const REGION_NODE_POS: Record<string, [number, number]> = {
  // v1.5.1 逐节点对齐背景地形（图片 900×1600 原比例显示、无裁切，坐标即图片百分比）：
  // 冰原=西北雪原、雪峰=中央雪山主峰、云海=东北浮空岛、风暴/雷峡=东北紫色雷云峡谷、
  // 王庭=世界树冠、森林=西部绿林、沼泽=西岸雾林、海洋/珊瑚/深海=东部海域、
  // 火山=西南火山口、灰烬=火山东焦土、荒漠=南部沙丘、绿洲=绿洲湖、圣光=金色神殿、幽冥/墓园=东南暗域
  ice: [14, 16], peak: [42, 12], sky: [70, 8], storm: [88, 20], thunder: [76, 26],
  court: [23, 28], forest: [22, 40], mist: [11, 36], sea: [90, 40], coral: [86, 51],
  volcano: [18, 58], ash: [36, 66], desert: [28, 81], oasis: [49, 76], deepsea: [88, 66],
  light: [70, 58], dark: [84, 78], tomb: [76, 90],
};
function MapView({ game, stageUnlocked, onStage, teamPower, selectedRegion, setSelectedRegion, goTab, onBattle, onChallenge, update, showToast, onDex }: {
  game: GameState; stageUnlocked: (s: Stage) => boolean; onStage: (s: Stage) => void; teamPower: number;
  selectedRegion: number; setSelectedRegion: (n: number) => void; goTab: (t: Tab) => void;
  onBattle: (s: Stage & { poolIds?: number[] }) => void; onChallenge: (s: Stage, grantId: number) => void; update: (fn: (g: GameState) => GameState) => void;
  showToast: (m: string) => void; onDex: (id: number) => void;
}) {
  const [detailRegion, setDetailRegion] = useState<number | null>(null);
  const [mapTab, setMapTab] = useState<"map" | "list" | "region" | "dungeon">("map");
  const [mapPlace, setMapPlace] = useState<MapPlace | "title" | null>(null);
  const openPlace = (pl: MapPlace | "title") => { setMapPlace(pl); };
  const [poolExpanded, setPoolExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState<"route" | "completion" | "missing">("route");
  const regionInfo = (ri: number) => {
    const stages = STAGES.filter((s) => s.regionIndex === ri);
    const chains = regionChains(ri);
    const caught = chains.filter((c) => game.dexCaught.includes(c * 3 + 1)).length;
    const cleared = stages.filter((s) => game.cleared.includes(s.id)).length;
    const unlocked = stageUnlocked(stages[0]!);
    return { stages, chains, caught, cleared, unlocked, missing: chains.length - caught };
  };
  const nextStageGlobal = STAGES.find((s) => !game.cleared.includes(s.id));
  const nextRegion = nextStageGlobal ? nextStageGlobal.regionIndex : -1;
  const region = REGIONS[selectedRegion]!;
  const info = regionInfo(selectedRegion);
  const regionStages = info.stages;
  const regionUnlocked = info.unlocked;
  const pool = regionPool(selectedRegion);
  const chains = info.chains;
  const caughtChains = info.caught;
  const clearedCount = info.cleared;
  const bossSp = speciesById(region.bossChain * 3 + 3);
  const bossDefeated = game.cleared.includes(regionStages[2]!.id);
  const today = todayStr();
  const chestClaimed = game.chestClaims[region.id] === today;
  const rarePct = Math.round(Math.min(0.55, 0.22 + game.exploreChain * 0.03) * 100);
  const shinyPct = Math.round(Math.min(0.08, 0.01 + game.exploreChain * 0.002) * 1000) / 10;
  const dexRewardId = `region-dex-${region.id}`;
  const clearRewardId = `region-clear-${region.id}`;
  const scene = SCENES[region.id] ?? SCENES.forest!;
  const openDetail = (ri: number) => { setSelectedRegion(ri); setDetailRegion(ri); };
  const enterRegion = (ri: number) => {
    setSelectedRegion(ri); setDetailRegion(null); setMapTab("region");
    showToast(`已传送到「${REGIONS[ri]!.name}」，沿节点路线推进吧！`);
  };
  const goMissing = () => {
    const target = REGIONS.findIndex((_, ri) => { const i2 = regionInfo(ri); return i2.unlocked && i2.missing > 0; });
    if (target < 0) { showToast("已解锁地区的精灵全部集齐了！"); return; }
    openDetail(target);
    showToast(` 「${REGIONS[target]!.name}」还差 ${regionInfo(target).missing} 条进化链没集齐`);
  };
  const listRegions = REGIONS.map((r, ri) => ({ r, ri, ...regionInfo(ri) }))
    .filter(({ r }) => regionMatchesQuery(r.name, query))
    .sort((a, b) => sortMode === "route" ? a.ri - b.ri
      : sortMode === "completion" ? (b.cleared / 3 + b.caught / Math.max(1, b.chains.length)) - (a.cleared / 3 + a.caught / Math.max(1, a.chains.length))
      : b.missing - a.missing);
  const wildStage = (): Stage => ({
    id: `wild-${region.id}-${Date.now()}`, region, regionIndex: selectedRegion, index: 0, globalIndex: 99,
    name: `${region.name} · 野外探索`, isBoss: false, level: region.baseLevel + 2, teamSize: 3,
    energy: 0, recommendPower: Math.round(powerOf(pool[0] ?? bossSp, region.baseLevel + 2) * 1.6),
  });
  const claimChest = () => {
    const gold = 150 + selectedRegion * 40;
    update((g) => ({ ...g, gold: g.gold + gold, bag: { ...g.bag, candy: g.bag.candy + 2 }, chestClaims: { ...g.chestClaims, [region.id]: today } }));
    showToast(` ${region.name}宝箱：+${gold}金币 +2经验糖果`);
  };
  const detail = detailRegion !== null ? { ri: detailRegion, r: REGIONS[detailRegion]!, ...regionInfo(detailRegion) } : null;
  const detailScene = detail ? (SCENES[detail.r.id] ?? SCENES.forest!) : null;
  const detailBoss = detail ? speciesById(detail.r.bossChain * 3 + 3) : null;

  return (
    <div className="pt-2">
      <h2 className="pt-1 text-center text-[22px] font-bold tracking-[.12em] text-[#f3e7c8]" style={{ textShadow: "0 2px 14px rgba(0,0,0,.75)" }}>艾瑟兰大陆 · 十八大地区</h2>
      <p className="mt-1 text-center text-sm font-bold text-[#ffe9a8]" style={{ textShadow: "0 1px 6px rgba(0,0,0,.7)" }}>
        队伍战力  {fmtN(teamPower)} · 背包  {game.backpack.length}/{effCap(game)} · 体力 ∞
        {nextRegion >= 0 ? <> · 下一步：<span className="text-[#ffd54f]">{REGIONS[nextRegion]!.name}</span></> : " · 全大陆已通关"}
      </p>

            {!mapPlace && <SegTabs opts={[["map", "大地图"], ["list", "地区列表"], ["region", "当前地区"], ["dungeon", "副本挑战"]] as const} val={mapTab} set={setMapTab} label="地图窗口页签" />}
{mapTab === "map" && !mapPlace && (<>
      {/* 道馆徽章墙（借鉴宝可梦系）：击败地区守护者得徽章，集徽章推进大陆 */}
      <section className="mt-3 rounded-[26px] p-3 shadow-2xl gold-frame" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))" }} aria-label="道馆徽章墙">
        <h3 className="text-sm font-black text-[#ffd54f]">道馆徽章 {REGIONS.filter((_r, ri) => game.cleared.includes(STAGES[ri * 3 + 2]!.id)).length}/18 <span className="text-xs font-bold text-[#c9c2e0]">击败每地区守护者（Boss）获得徽章并解锁下一地区</span></h3>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {REGIONS.map((r, ri) => { const got = game.cleared.includes(STAGES[ri * 3 + 2]!.id); return (
            <span key={r.id} title={`${r.name}徽章${got ? "（已获得）" : "（未获得）"}`} className="flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-black"
              style={{ background: got ? "linear-gradient(180deg,#ffe9a8,#e8c578)" : "rgba(255,255,255,.12)", color: got ? "#3a2a08" : "#8f97b8", filter: got ? undefined : "grayscale(.8)" }}>
              <GameIcon name={got ? "medal" : "lock"} size={13} /> {r.name}
            </span> ); })}
        </div>
      </section>

      {/* 大陆全景：路线连线 + 当前目标呼吸高亮 */}
      <section className="relative mt-3 overflow-hidden rounded-[26px] shadow-2xl gold-frame"aria-label="世界大地图">
        <img src={worldMapImg} alt="艾瑟兰大陆世界地图：十八大地区与中央主城、明星圣殿" className="block h-auto w-full" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.12),transparent 30%,transparent 72%,rgba(13,18,48,.38))" }} aria-hidden />
        {REGIONS.map((r, ri) => {
          const [x, y] = REGION_NODE_POS[r.id] ?? [50, 50];
          const ri2 = regionInfo(ri);
          const selected = ri === selectedRegion;
          const isNext = ri === nextRegion;
          return (
            <button key={r.id} type="button"
              aria-label={`${r.name}地区${ri2.unlocked ? `，已解锁，精灵收集${ri2.caught}/${ri2.chains.length}，关卡${ri2.cleared}/3` : `，未解锁，击败${REGIONS[ri - 1]?.name ?? ""}Boss解锁`}${isNext ? "，当前目标" : ""}，点开详情卡`}
              aria-pressed={selected} onClick={() => openDetail(ri)}
              className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition active:scale-95"
              style={{ left: `${x}%`, top: `${y}%`, zIndex: selected || isNext ? 4 : 2, minHeight: 44, minWidth: 44 }}>
              {isNext && <span className="map-next-arrow pointer-events-none absolute -top-4 text-base font-black text-[#ffd54f]" style={{ textShadow: "0 2px 6px rgba(0,0,0,.9)" }} aria-hidden>▼下一步</span>}
              <span className={`flex items-center justify-center rounded-full text-base shadow-2xl ${isNext ? "map-next-pulse" : selected ? "anim-glow" : ""}`}
                style={{
                  width: selected || isNext ? 42 : 34, height: selected || isNext ? 42 : 34,
                  background: ri2.unlocked ? "linear-gradient(180deg,rgba(255,243,207,.96),rgba(232,197,120,.96))" : "rgba(30,34,70,.82)",
                  border: isNext ? "3px solid #ffd54f" : selected ? "3px solid #ff7a2f" : "2px solid rgba(255,243,207,.9)",
                  filter: ri2.unlocked ? undefined : "grayscale(.9) brightness(.75)",
                }} aria-hidden><GameIcon name={ri2.unlocked ? "compass" : "lock"} size={17} /></span>
              <span className="mt-0.5 whitespace-nowrap rounded-full px-1.5 py-px text-[9px] font-black text-white shadow-lg"
                style={{ background: isNext ? "rgba(230,140,10,.96)" : selected ? "rgba(230,90,20,.94)" : "rgba(16,20,52,.86)", border: "1px solid rgba(232,197,120,.65)" }}>
                {r.name}{ri2.unlocked ? ` ${ri2.caught}/${ri2.chains.length}` : ""}
              </span>
            </button>
          );
        })}
        <button type="button"aria-label="中央主城，去城镇（精灵中心/商店/竞技场/家园）" onClick={() => goTab("town")}
          className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition active:scale-95" style={{ left: "50%", top: "46%", zIndex: 6, minHeight: 44, minWidth: 44 }}>
          <span className="flex h-10 w-10 items-center justify-center rounded-full text-lg shadow-2xl" style={{ background: "linear-gradient(180deg,#fff3cf,#e8c578)", border: "1px solid rgba(255,243,207,.9)" }} aria-hidden></span>
          <span className="mt-0.5 whitespace-nowrap rounded-full px-1.5 py-px text-[9px] font-black text-white shadow-lg" style={{ background: "rgba(16,20,52,.88)", border: "1px solid rgba(232,197,120,.65)" }}>中央主城</span>
        </button>
        {([
          ["tower", "", "试炼塔", 40, 34, "rgba(70,90,180,.92)"],
          ["arena", "", "竞技场", 60, 34, "rgba(180,70,60,.92)"],
          ["dungeon", "", "日常副本", 61, 57, "rgba(60,140,90,.92)"],
          ["explore", "", "随机探险", 29, 45, "rgba(40,140,160,.92)"],
          ["title", "", "称号试炼", 50, 65, "rgba(150,110,30,.94)"],
          ["home", "", "家园小屋", 39, 57, "rgba(190,120,50,.94)"],
          ["saint", "", "圣阶祭坛", 71, 45, "rgba(150,110,30,.94)"],
        ] as const).map(([pl, icon, label, x, y, bg]) => (
          <button key={pl} type="button"aria-label={`地图地点：${label}，点击进入`} aria-pressed={mapPlace === pl}
            onClick={() => openPlace(pl)}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition active:scale-95"
            style={{ left: `${x}%`, top: `${y}%`, zIndex: 5, minHeight: 44, minWidth: 44 }}>
            <span className={`flex h-11 w-11 items-center justify-center rounded-full text-xl shadow-2xl ${mapPlace === pl ? "anim-glow" : ""}`}
              style={{ background: "linear-gradient(180deg,#fff8e1,#f0d9a0)", border: mapPlace === pl ? "3px solid #ffd54f" : "2px solid rgba(255,243,207,.95)" }} aria-hidden>{icon}</span>
            <span className="mt-0.5 whitespace-nowrap rounded-full px-1.5 py-px text-[9px] font-black text-white shadow-lg"
              style={{ background: bg, border: "1px solid rgba(255,213,79,.8)" }}>{label}</span>
          </button>
        ))}
        <button type="button"aria-label="明星圣殿，去明星殿堂挑战明星精灵" onClick={() => goTab("stars")}
          className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition active:scale-95" style={{ left: "50%", top: "24%", zIndex: 5, minHeight: 44, minWidth: 44 }}>
          <span className="anim-glow flex h-10 w-10 items-center justify-center rounded-full text-lg shadow-2xl" style={{ background: "linear-gradient(180deg,#fff8e1,#ffd54f)", border: "1px solid rgba(255,243,207,.9)" }} aria-hidden></span>
          <span className="mt-0.5 whitespace-nowrap rounded-full px-1.5 py-px text-[9px] font-black text-white shadow-lg" style={{ background: "rgba(90,40,140,.9)", border: "1px solid rgba(255,213,79,.8)" }}>明星圣殿</span>
        </button>
      </section>

      <details className="mt-3 rounded-[26px] p-3 shadow-2xl gold-frame" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))" }} aria-label="地区精灵集齐奖励">
        <summary className="cursor-pointer text-base font-black text-[#ffd54f]"> 地区精灵集齐奖励（点开看进度）</summary>
        <p className="mt-0.5 text-xs font-bold text-[#c9c2e0]">集齐一个地区全部精灵链，领取专属奖励：通圣石×1 + 钻石×80 + 精英蛋机会（随机史诗精灵）。</p>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {REGIONS.map((r, ri) => {
            const info = regionInfo(ri);
            const done = info.caught >= info.chains.length && info.chains.length > 0;
            const claimed = game.achievementsClaimed.includes(`region-dex-${ri}`);
            return (
              <button key={r.id} type="button"disabled={!done || claimed}
                aria-label={`${r.name}集齐进度${info.caught}/${info.chains.length}${claimed ? "，奖励已领取" : done ? "，点击领取集齐奖励" : ""}`}
                onClick={() => {
                  const pool = SPECIES.filter((x) => x.stage === 0 && x.rarity === 4 && info.chains.includes(x.chainId));
                  const sp = pool[Math.floor(Math.random() * pool.length)];
                  update((g) => ({ ...g, achievementsClaimed: [...g.achievementsClaimed, `region-dex-${ri}`], gems: g.gems + 80,
                    bag: { ...g.bag, saintStone: g.bag.saintStone + 1 },
                    owned: sp ? [...g.owned, { uid: uid(), speciesId: sp.id, level: 10, exp: 0, star: 0, affection: 20, talent: null, rune: 0, ...randomNatureIv() }] : g.owned }));
                  showToast(` ${r.name}集齐奖励：通圣石×1 钻石×80${sp ? `精英蛋孵出${sp.name}` : ""}`);
                }}
                className="rounded-2xl px-1.5 py-2 text-center text-[11px] font-black transition active:scale-95 disabled:opacity-70"
                style={{ background: claimed ? "rgba(63,125,85,.4)" : done ? "linear-gradient(160deg,rgba(255,213,79,.55),rgba(216,178,106,.3))" : "rgba(255,255,255,.09)", border: "1px solid rgba(216,178,106,.5)", color: "#f3e7c8" }}>
                {r.name}<br />{info.caught}/{info.chains.length}<br />
                <span className="text-[#ffd54f]">{claimed ? "已领取" : done ? "领取奖励" : "集齐有奖"}</span>
              </button>
            );
          })}
        </div>
      </details>

      </>)}
      {mapTab === "list" && !mapPlace && (<>
      {/* 地区列表：搜索 / 排序 / 一键前往未集齐 */}
      <section className="mt-3 rounded-[26px] p-3 shadow-2xl gold-frame" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))" }} aria-label="地区列表">
        <div className="flex gap-1.5">
          <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="搜索地区名字"placeholder="搜索地区…"
            className="min-w-0 flex-1 rounded-full px-3.5 py-2 text-sm font-bold text-white outline-none"
            style={{ background: "rgba(13,18,48,.85)", border: "1px solid rgba(232,197,120,.6)" }} />
          <button type="button"aria-label="一键前往未集齐精灵的地区" onClick={goMissing}
            className="shrink-0 rounded-full px-3 py-2 text-xs font-black text-[#3a2a08] shadow transition active:scale-95"
            style={{ background: "linear-gradient(180deg,#ffe9a8,#ffc93c)" }}>未集齐地区</button>
        </div>
        <div className="mt-2 flex gap-1.5"aria-label="地区排序">
          {([["route", "路线顺序"], ["completion", "完成度"], ["missing", "缺精灵最多"]] as const).map(([mode, label]) => (
            <button key={mode} type="button"aria-label={`按${label}排序`} aria-pressed={sortMode === mode} onClick={() => setSortMode(mode)}
              className="rounded-full px-3 py-1.5 text-xs font-black text-white shadow transition active:scale-95"
              style={{ background: sortMode === mode ? "linear-gradient(90deg,#c99b4a,#a67c2e)" : "rgba(13,18,48,.8)", border: "1px solid rgba(232,197,120,.6)" }}>
              {label}
            </button>
          ))}
        </div>
        <div className="mt-2 max-h-64 space-y-1 overflow-y-auto pr-1">
          {listRegions.map(({ r, ri, caught, chains: rc, cleared, unlocked, missing }) => (
            <button key={r.id} type="button" onClick={() => openDetail(ri)}
              aria-label={`查看${r.name}详情${unlocked ? `，收集${caught}/${rc.length}，关卡${cleared}/3` : "，未解锁"}`}
              className="flex w-full items-center gap-2 rounded-2xl px-2.5 py-1.5 text-left transition active:scale-[.98]"
              style={{ background: ri === selectedRegion ? "rgba(255,154,61,.28)" : "rgba(255,255,255,.07)", border: `1px solid ${ri === nextRegion ? "#ffd54f" : ri === selectedRegion ? "#ff9a3d" : "rgba(232,197,120,.3)"}`, opacity: unlocked ? 1 : 0.62 }}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg" style={{ background: `linear-gradient(180deg,${r.sky[0]},${r.sky[1]})` }} aria-hidden><GameIcon name={unlocked ? "compass" : "lock"} size={18} /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-black text-white">{r.name}
                  {ri === nextRegion && <span className="ml-1 rounded-full bg-[#ffd54f] px-1.5 py-px text-[10px] font-black text-[#7a4d00]">下一步</span>}
                  {cleared === 3 && <span className="ml-1 text-[#ffd54f]"></span>}
                </span>
                <span className="block text-[11px] font-bold text-[#c9c2e0]">
                  {unlocked ? `收集 ${caught}/${rc.length} 链${missing > 0 ? `（还差${missing}）` : " · 已集齐"} · 关卡 ${cleared}/3 · 精灵 Lv.${Math.max(1, r.baseLevel)}~${r.baseLevel + 32}（低级区~危险深处）` : `击败「${REGIONS[ri - 1]?.name}」Boss 解锁`}
                </span>
              </span>
              <span className="shrink-0 text-xs font-black text-[#ffd54f]" aria-hidden>{unlocked ? "详情 ›" : <GameIcon name="lock" size={14} />}</span>
            </button>
          ))}
          {listRegions.length === 0 && <p className="py-4 text-center text-sm font-black text-[#ffe9a8]">没有叫这个名字的地区。</p>}
        </div>
      </section>

      </>)}
      {mapTab === "region" && !mapPlace && (<>
      {/* 地区内：节点路线图 */}
      <section id="region-detail" className="mt-3 overflow-hidden rounded-[26px] shadow-2xl gold-frame"aria-label={`${region.name}详情`}>
        <div className="relative">
          <img src={scene.img} alt={`${region.name} · ${scene.place}`} className="block h-56 w-full object-cover sm:h-64" />
          {subAreasOf(selectedRegion).map((sa, si) => {
            const poolIds = subAreaPool(selectedRegion, si).map((x) => x.id);
            const pos = [[16, 26], [40, 14], [64, 24], [86, 12]][si]!;
            return (
              <button key={sa.name} type="button"disabled={!regionUnlocked || poolIds.length === 0}
                aria-label={`子地域${sa.name}，${sa.tier}，${sa.danger}，推荐等级${Math.max(1, region.baseLevel + 2 + sa.levelBonus)}，分布${poolIds.length}条进化链，${sa.reward}，点击进入探索捕捉`}
                onClick={() => onBattle({ id: `wild-sub-${region.id}-${si}-${Date.now()}`, region, regionIndex: selectedRegion, index: 0, globalIndex: 99,
                  name: `${region.name} · ${sa.name}`, isBoss: false, level: Math.max(1, region.baseLevel + 2 + sa.levelBonus), teamSize: 3,
                  energy: 0, recommendPower: Math.round(powerOf(subAreaPool(selectedRegion, si)[0] ?? bossSp, Math.max(1, region.baseLevel + 2 + sa.levelBonus)) * 1.6), poolIds })}
                className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition active:scale-95 disabled:opacity-50"
                style={{ left: `${pos[0]}%`, top: `${pos[1]}%`, zIndex: 6, minHeight: 44, minWidth: 44 }}>
                <span className="flex h-10 w-10 items-center justify-center rounded-full text-lg shadow-2xl"
                  style={{ background: "linear-gradient(180deg,#fff8e1,#f0d9a0)", border: si >= 2 ? "2px solid #ff8a65" : "2px solid rgba(255,243,207,.95)" }} aria-hidden><GameIcon name="compass" size={19} /></span>
                <span className="mt-0.5 whitespace-nowrap rounded-full px-1.5 py-px text-[9px] font-black text-white shadow-lg"
                  style={{ background: ["rgba(46,125,80,.94)", "rgba(70,110,160,.94)", "rgba(180,90,40,.94)", "rgba(150,40,60,.96)"][si], border: "1px solid rgba(255,213,79,.8)" }}>
                  {sa.name} · {sa.tier} Lv.{Math.max(1, region.baseLevel + 2 + sa.levelBonus)}+
                </span>
              </button>
            );
          })}
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.18),transparent 45%,rgba(13,18,48,.78))" }} aria-hidden />
          <div className="absolute inset-x-0 bottom-0 p-4">
            <h3 className="text-2xl font-black text-white" style={{ textShadow: "0 2px 12px rgba(0,0,0,.8)" }}>{selectedRegion + 1}. {region.name} · {scene.place}</h3>
            <p className="mt-0.5 text-sm font-bold text-[#ffe9a8]" style={{ textShadow: "0 1px 8px rgba(0,0,0,.85)" }}>{region.desc}</p>
            <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-black">
              <span className="rounded-full bg-black/55 px-2.5 py-1 text-white">精灵收集 {caughtChains}/{chains.length} 链</span>
              <span className="rounded-full bg-black/55 px-2.5 py-1 text-[#ffd54f]">完成度 {Math.round(((clearedCount / 3) * 0.5 + (caughtChains / Math.max(1, chains.length)) * 0.5) * 100)}% · 关卡 {clearedCount}/3</span>
              <span className="rounded-full bg-black/55 px-2.5 py-1 text-white"> Boss {bossSp.name}{bossDefeated ? "已击败" : ""}</span>
              <span className="rounded-full bg-black/55 px-2.5 py-1 text-white">精灵等级 Lv.{Math.max(1, region.baseLevel)}~{region.baseLevel + 32} · 低级区~危险深处</span>
            </div>
          </div>
          {!regionUnlocked && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 p-4 text-center">
              <div className="flex justify-center text-[#a9a3c4]" aria-hidden><GameIcon name="lock" size={44} /></div>
              <p className="mt-2 text-base font-black text-white">尚未解锁</p>
              <p className="text-sm font-bold text-[#ffe9a8]">沿路线击败「{REGIONS[selectedRegion - 1]?.name}」的地区 Boss 后开启</p>
              {nextRegion >= 0 && nextRegion !== selectedRegion && (
                <button type="button"aria-label={`前往当前目标地区${REGIONS[nextRegion]!.name}`} onClick={() => enterRegion(nextRegion)} className="btn-primary mt-3">
                  ▼ 前往当前目标：{REGIONS[nextRegion]!.name}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="p-3" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))" }}>
          {/* 节点路线：探索 → 训练师 → 宝箱 → 训练师 → Boss */}
          <div className="relative"aria-label={`${region.name}节点路线`}>
            <div className="absolute left-[10%] right-[10%] top-7 border-t-4 border-dashed" style={{ borderColor: "rgba(255,213,79,.55)" }} aria-hidden />
            <div className="relative grid grid-cols-5 gap-1">
              {([
                { key: "wild", icon: "", label: "野外探索", sub: `稀有${rarePct}%`, state: regionUnlocked ? "open" : "locked", aria: `在${region.name}野外探索遇敌捕捉，稀有出现率${rarePct}%，闪光率${shinyPct}%`, act: () => onBattle(wildStage()) },
                { key: "s0", icon: "", label: "训练师一", sub: `Lv.${regionStages[0]!.level}`, state: !stageUnlocked(regionStages[0]!) ? "locked" : game.cleared.includes(regionStages[0]!.id) ? "done" : "current", aria: `${regionStages[0]!.name}，推荐战力${fmtN(regionStages[0]!.recommendPower)}`, act: () => onStage(regionStages[0]!) },
                { key: "chest", icon: "", label: "探索宝箱", sub: chestClaimed ? "今日已开" : `金币+${150 + selectedRegion * 40}`, state: !regionUnlocked ? "locked" : chestClaimed ? "done" : "open", aria: chestClaimed ? `${region.name}宝箱今日已领取` : `开启${region.name}探索宝箱`, act: claimChest },
                { key: "s1", icon: "", label: "训练师二", sub: `Lv.${regionStages[1]!.level}`, state: !stageUnlocked(regionStages[1]!) ? "locked" : game.cleared.includes(regionStages[1]!.id) ? "done" : "current", aria: `${regionStages[1]!.name}，推荐战力${fmtN(regionStages[1]!.recommendPower)}`, act: () => onStage(regionStages[1]!) },
                { key: "boss", icon: "", label: `Boss`, sub: bossSp.name, state: !stageUnlocked(regionStages[2]!) ? "locked" : bossDefeated ? "done" : "current", aria: `${regionStages[2]!.name}，Boss${bossSp.name}，推荐战力${fmtN(regionStages[2]!.recommendPower)}，击败解锁下一地区`, act: () => onStage(regionStages[2]!) },
              ] as const).map((node) => (
                <button key={node.key} type="button"disabled={node.state === "locked" || (node.key === "chest" && chestClaimed)}
                  aria-label={node.aria} onClick={node.act}
                  className="flex flex-col items-center transition active:scale-95 disabled:opacity-55" style={{ minHeight: 44 }}>
                  <span className={`flex h-14 w-14 items-center justify-center rounded-full text-2xl shadow-2xl ${node.state === "current" ? "map-next-pulse" : ""}`}
                    style={{
                      background: node.state === "done" ? "linear-gradient(180deg,#a5dd8f,#58c96b)" : node.key === "boss" ? "linear-gradient(180deg,#ffab91,#e64a19)" : "linear-gradient(180deg,#fff3cf,#e8c578)",
                      border: node.state === "current" ? "3px solid #ffd54f" : "2.5px solid rgba(255,243,207,.9)",
                      filter: node.state === "locked" ? "grayscale(.9) brightness(.7)" : undefined,
                    }} aria-hidden>{node.state === "locked" ? <GameIcon name="lock" size={20} /> : node.state === "done" && node.key !== "chest" ? <GameIcon name="check" size={20} /> : <GameIcon name={node.key === "chest" ? "gift" : node.key === "boss" ? "crown" : node.key === "wild" ? "compass" : node.key === "s1" ? "shield" : "swords"} size={20} />}</span>
                  <span className="mt-1 text-center text-[11px] font-black leading-tight text-white">{node.label}</span>
                  <span className="max-w-full truncate text-center text-[10px] font-bold text-[#ffd54f]">{node.sub}</span>
                  <span className="text-[9px] font-black text-[#c9c2e0]">{node.state === "done" ? "已完成" : node.state === "current" ? "▶ 当前" : node.state === "open" ? "可探索" : "未解锁"}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 text-center text-[11px] font-bold text-[#c9c2e0]">
             野外探索连锁 {game.exploreChain} 次（稀有 {rarePct}% · 闪光 {shinyPct}%，捕捉成功重置）· 剩余奖励：宝箱{chestClaimed ? "已开" : "未开"} · 集齐{caughtChains >= chains.length ? "可领" : `还差${chains.length - caughtChains}链`} · 全通关{clearedCount >= 3 ? "可领" : `还差${3 - clearedCount}关`}
          </p>
          {/* 场景互动（借鉴宝可梦钓鱼/摇树）：水域垂钓遇水系，林间摇树遇草系 */}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button"disabled={!regionUnlocked} aria-label={`在${region.name}水域垂钓遇水系精灵`}
              onClick={() => { const ids = SPECIES.filter((x) => x.stage === 0 && x.el === "water" && x.rarity < 5 && !STAR_CHAIN_IDS.has(x.chainId)).map((x) => x.id);
                onBattle({ id: `wild-fish-${Date.now()}`, region, regionIndex: selectedRegion, index: 0, globalIndex: 99, name: `${region.name} · 水域垂钓`, isBoss: false, level: region.baseLevel + 2, teamSize: 3, energy: 0, recommendPower: region.baseLevel * 40, poolIds: [0, 1, 2].map(() => ids[Math.floor(Math.random() * ids.length)]!) }); }}
              className="btn-soft !py-2.5 text-sm disabled:opacity-45">水域垂钓 · 遇水系</button>
            <button type="button"disabled={!regionUnlocked} aria-label={`在${region.name}林间摇树遇草系精灵`}
              onClick={() => { const ids = SPECIES.filter((x) => x.stage === 0 && x.el === "grass" && x.rarity < 5 && !STAR_CHAIN_IDS.has(x.chainId)).map((x) => x.id);
                onBattle({ id: `wild-tree-${Date.now()}`, region, regionIndex: selectedRegion, index: 0, globalIndex: 99, name: `${region.name} · 林间摇树`, isBoss: false, level: region.baseLevel + 2, teamSize: 3, energy: 0, recommendPower: region.baseLevel * 40, poolIds: [0, 1, 2].map(() => ids[Math.floor(Math.random() * ids.length)]!) }); }}
              className="btn-soft !py-2.5 text-sm disabled:opacity-45">林间摇树 · 遇草系</button>
          </div>

          <div className="mt-3 grid grid-cols-4 gap-1.5"aria-label={`${region.name}子地域分布`}>
            {subAreasOf(selectedRegion).map((sa, si) => (
              <div key={sa.name} className="rounded-2xl px-1.5 py-1.5 text-center text-[10px] font-black text-white"
                style={{ background: ["rgba(46,125,80,.5)", "rgba(70,110,160,.5)", "rgba(180,90,40,.55)", "rgba(150,40,60,.6)"][si], border: "1px solid rgba(216,178,106,.45)" }}>
                {sa.name}<br />{sa.tier} · {sa.danger}<br />
                <span className="font-bold text-[#ffe9a8]">推荐 Lv.{Math.max(1, region.baseLevel + 2 + sa.levelBonus)}+ · {subAreaPool(selectedRegion, si).length} 链</span>
              </div>
            ))}
          </div>
          <p className="mt-1 text-[11px] font-bold text-[#c9c2e0]">每个地区内部都有低/中/高/深处四个子域：低级区是低等级精灵、危险深处是高等级精灵，同一地区高低等级并存；地区整体仍有梯度（青芽森林整体低于精灵王庭）。各系精灵不被等级绑死，深处也有各系高等级个体。</p>
          <h4 className="mt-3 text-sm font-black text-[#ffd54f]"> {region.name}出没精灵（{caughtChains}/{chains.length} 链已收集 · 点看图鉴，栖息地会在地图定位）</h4>
          <div className="mt-1.5 flex max-h-36 flex-wrap gap-1 overflow-y-auto pr-1">
            {(poolExpanded ? pool : pool.slice(0, 24)).map((sp) => {
              const got = game.dexCaught.includes(sp.id);
              return (
                <button key={sp.id} type="button"aria-label={`图鉴${sp.name}${got ? "，已收集" : "，未收集"}，${RARITY_LABEL[sp.rarity]}`}
                  onClick={() => onDex(sp.id)}
                  className="flex items-center gap-1 rounded-full py-0.5 pl-0.5 pr-2 text-[11px] font-black shadow-sm transition active:scale-95"
                  style={{ background: got ? "#c8f2c8" : "rgba(255,255,255,.88)", color: "#2b2440", border: `1px solid ${ELEMENTS[sp.el].color}` }}>
                  <SpiritArt sp={sp} size={22} silhouette={!got} />
                  {got ? "✓ " : ""}{sp.name}{sp.humanoid ? " ·类人" : ""} {"★".repeat(sp.rarity)}
                </button>
              );
            })}
            {!poolExpanded && pool.length > 24 && (
              <button type="button"aria-label={`展开${region.name}全部出没精灵`} onClick={() => setPoolExpanded(true)}
                className="rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-black text-white transition active:scale-95">
                …还有 {pool.length - 24} 只，展开全部
              </button>
            )}
          </div>
          {/* 传说试炼（借鉴赛尔号BOSS专属挑战+任务链收服）：传说不在野外池，集碎片召唤对决 */}
          {regionLegends(selectedRegion).length > 0 && (
            <div className="mt-3 rounded-2xl p-3" style={{ background: "linear-gradient(150deg,rgba(106,74,8,.55),rgba(24,20,52,.9))", border: "1px solid rgba(255,213,79,.65)" }}>
              <h4 className="text-sm font-black text-[#ffd54f]">本地区传说 · 传说试炼</h4>
              <p className="mt-0.5 text-[11px] font-bold leading-4 text-[#ffe9a8]">传说精灵不在普通野外出现。打本地区 Boss / 连锁探索刷传说碎片，集齐 {LEGEND_SHARDS_NEED} 枚召唤试炼，打赢收服（失败不扣碎片）。连锁≥15 时野外还有 0.5% 偶遇传说现身。</p>
              <div className="mt-2 space-y-1.5">
                {regionLegends(selectedRegion).map((lg) => {
                  const shards = game.legendShards[String(lg.chainId)] ?? 0;
                  const ownedIt = game.owned.some((o) => speciesById(o.speciesId).chainId === lg.chainId);
                  const trialLevel = region.baseLevel + 10;
                  const rec = Math.round(powerOf(speciesById(lg.chainId * 3 + 2), trialLevel) * 2.2);
                  return (
                    <div key={lg.id} className="flex items-center gap-2 rounded-xl bg-black/30 px-2 py-1.5">
                      <SpiritArt sp={lg} size={40} silhouette={!ownedIt && shards === 0} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] font-black text-white">{ownedIt || shards > 0 ? lg.name : "？？？传说"} <span className="text-[#ffd54f]">★★★★★</span></div>
                        <div className="text-[11px] font-bold text-[#c9c2e0]">{ownedIt ? "✓ 已收服" : `碎片 ${shards}/${LEGEND_SHARDS_NEED} · 试炼 Lv.${trialLevel} · 推荐战力 ${fmtN(rec)}`}</div>
                        <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-black/50"><div className="h-full rounded-full" style={{ width: `${Math.min(100, shards / LEGEND_SHARDS_NEED * 100)}%`, background: "linear-gradient(90deg,#e8c578,#ffd54f)" }} /></div>
                      </div>
                      <button type="button"disabled={ownedIt || shards < LEGEND_SHARDS_NEED || !bossDefeated}
                        aria-label={`召唤传说试炼挑战${lg.name}`}
                        onClick={() => onChallenge({ id: `legend-${lg.chainId}`, region, regionIndex: selectedRegion, index: 2, globalIndex: 99, name: `传说试炼 · ${lg.name}`, isBoss: true, level: trialLevel, teamSize: 5, energy: 0, recommendPower: rec }, lg.id)}
                        className="btn-primary shrink-0 !px-3 !py-2 text-xs disabled:opacity-45">
                        {ownedIt ? "已收服" : !bossDefeated ? "先胜Boss" : shards < LEGEND_SHARDS_NEED ? `还差${LEGEND_SHARDS_NEED - shards}碎片` : "召唤试炼"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button"disabled={caughtChains < chains.length || game.achievementsClaimed.includes(dexRewardId)}
              aria-label={`领取${region.name}集齐奖励`}
              onClick={() => {
                const gems = 60 + selectedRegion * 15;
                update((g) => ({ ...g, gems: g.gems + gems, achievementsClaimed: [...g.achievementsClaimed, dexRewardId] }));
                showToast(` 「${region.name}收藏家」称号达成！钻石 +${gems}`);
              }}
              className="btn-soft !py-2.5 text-sm disabled:opacity-50">
               集齐本地区精灵{game.achievementsClaimed.includes(dexRewardId) ? " · 已领取" : ` ${caughtChains}/${chains.length}`}
            </button>
            <button type="button"disabled={clearedCount < 3 || game.achievementsClaimed.includes(clearRewardId)}
              aria-label={`领取${region.name}全通关奖励`}
              onClick={() => {
                const gold = 500 + selectedRegion * 150;
                update((g) => ({ ...g, gold: g.gold + gold, bag: { ...g.bag, stone: g.bag.stone + 1 }, achievementsClaimed: [...g.achievementsClaimed, clearRewardId] }));
                showToast(` 「${region.name}征服者」称号达成！金币 +${gold} 进化石 ×1`);
              }}
              className="btn-soft !py-2.5 text-sm disabled:opacity-50">
               通关全部节点{game.achievementsClaimed.includes(clearRewardId) ? " · 已领取" : ` ${clearedCount}/3`}
            </button>
          </div>
        </div>
      </section>

      </>)}
      {mapTab === "dungeon" && !mapPlace && (<>
      {/* 副本挑战入口（与大地图并存） */}
      <section className="mt-3 rounded-[26px] p-4 shadow-2xl gold-frame" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))" }} aria-label="副本挑战入口">
        <h3 className="text-base font-black text-[#ffd54f]">副本挑战 · 无限体力不限次数</h3>
        <p className="mt-0.5 text-xs font-bold text-[#c9c2e0]">大地图跑图抓精灵推进地区，副本刷材料/挑战强敌/得明星精灵，两边都能玩。</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button"aria-label="去城镇挑战试炼塔和资源副本" onClick={() => goTab("town")} className="btn-soft !py-3 text-left">
             试炼塔 · 资源副本<br /><span className="text-xs opacity-75">经验/金币/进化石副本 · 竞技场</span>
          </button>
          <button type="button"aria-label="去明星殿堂挑战明星精灵" onClick={() => goTab("stars")} className="btn-soft !py-3 text-left">
             明星挑战<br /><span className="text-xs opacity-75">六大明星团 · 专属挑战赢明星</span>
          </button>
        </div>
      </section>

      </>)}
      {/* 地区详情卡：先看清再进入 */}
      {detail && detailScene && detailBoss && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 sm:items-center"role="dialog"aria-modal="true"aria-label={`${detail.r.name}详情卡`}>
          <div className="anim-slide-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] pb-safe sm:rounded-[28px]" style={panelStyle}>
            <div className="relative">
              <img src={detailScene.img} alt={`${detail.r.name}地貌 · ${detailScene.place}`} className="block h-40 w-full object-cover" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.15),transparent 40%,rgba(13,18,48,.8))" }} aria-hidden />
              <button type="button"aria-label="关闭地区详情卡" onClick={() => setDetailRegion(null)}
                className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-lg font-black text-white active:scale-95">✕</button>
              <div className="absolute inset-x-0 bottom-0 p-4">
                <h3 className="text-2xl font-black text-white" style={{ textShadow: "0 2px 12px rgba(0,0,0,.85)" }}>
                  {detail.r.name}
                  {detail.ri === nextRegion && <span className="ml-2 rounded-full bg-[#ffd54f] px-2 py-0.5 align-middle text-xs font-black text-[#7a4d00]">▼ 当前目标</span>}
                </h3>
                <p className="text-sm font-bold text-[#ffe9a8]" style={{ textShadow: "0 1px 8px rgba(0,0,0,.85)" }}>{detail.r.desc}</p>
              </div>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-4 gap-1.5 text-center">
                {[
                  [`Lv.${detail.r.baseLevel}+`, "推荐等级"],
                  [fmtN(detail.stages[2]!.recommendPower), "Boss推荐战力"],
                  [`${detail.caught}/${detail.chains.length}`, "精灵收集"],
                  [`${detail.cleared}/3 ${"".repeat(detail.cleared)}`, "关卡星级"],
                ].map(([v, l]) => (
                  <div key={l} className="rounded-2xl bg-white/10 px-1 py-2">
                    <div className="truncate text-sm font-black text-[#ffd54f]">{v}</div>
                    <div className="text-[10px] font-bold text-[#c9c2e0]">{l}</div>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-center text-xs font-black" style={{ color: teamPower >= detail.stages[2]!.recommendPower ? "#8be89b" : "#ffb74d" }}>
                你的战力 {fmtN(teamPower)}{teamPower >= detail.stages[2]!.recommendPower ? "，打 Boss 胜券在握！" : "，建议先练级/换背包强力精灵再打 Boss"}
              </p>
              <div className="mt-3 flex items-center gap-3 rounded-3xl bg-white/10 p-3">
                <SpiritArt sp={detailBoss} size={72} variant="full"silhouette={!detail.unlocked} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-black text-white">地区 Boss：{detailBoss.name}</div>
                  <div className="text-xs font-bold leading-5 text-[#c9c2e0]">
                    {ELEMENTS[detailBoss.el].label}系 · {RARITY_LABEL[detailBoss.rarity]} · 击败掉进化石
                    {detail.ri < REGIONS.length - 1 ? `并解锁下一地区「${REGIONS[detail.ri + 1]!.name}」` : "，通关全大陆！"}
                    <br />奖励：关卡金币/经验 · 每日宝箱 · 集齐称号钻石 · 全通关金币+进化石
                  </div>
                </div>
              </div>
              <h4 className="mt-3 text-sm font-black text-[#ffd54f]">本地区精灵预览（{detail.chains.length} 条进化链）</h4>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {regionPool(detail.ri).slice(0, 14).map((sp) => {
                  const got = game.dexCaught.includes(sp.id);
                  return (
                    <button key={sp.id} type="button"aria-label={`图鉴${sp.name}${got ? "，已收集" : "，未收集"}`} onClick={() => { setDetailRegion(null); onDex(sp.id); }}
                      className="flex items-center gap-1 rounded-full py-0.5 pl-0.5 pr-2 text-[11px] font-black transition active:scale-95"
                      style={{ background: got ? "#c8f2c8" : "rgba(255,255,255,.88)", color: "#2b2440", border: `1px solid ${ELEMENTS[sp.el].color}` }}>
                      <SpiritArt sp={sp} size={22} silhouette={!got} />{got ? "✓ " : ""}{sp.name}
                    </button>
                  );
                })}
                {detail.chains.length > 14 && <span className="rounded-full bg-white/15 px-2.5 py-1.5 text-[11px] font-black text-white">…等 {detail.chains.length} 链</span>}
              </div>
              {detail.unlocked ? (
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button type="button"aria-label={`快速传送进入${detail.r.name}`} onClick={() => enterRegion(detail.ri)} className="btn-primary !py-3.5 text-base">
                     快速传送 · 进入地区
                  </button>
                  <button type="button"aria-label={`直接在${detail.r.name}野外探索`} onClick={() => { setSelectedRegion(detail.ri); setDetailRegion(null); onBattle({ id: `wild-${detail.r.id}-${Date.now()}`, region: detail.r, regionIndex: detail.ri, index: 0, globalIndex: 99, name: `${detail.r.name} · 野外探索`, isBoss: false, level: detail.r.baseLevel + 2, teamSize: 3, energy: 0, recommendPower: detail.stages[0]!.recommendPower }); }}
                    className="btn-soft !py-3.5 text-base">
                     直接野外探索
                  </button>
                </div>
              ) : (
                <div className="mt-4 rounded-3xl bg-black/35 p-3 text-center">
                  <p className="text-sm font-black text-[#ffe9a8]">尚未解锁：沿路线击败「{REGIONS[detail.ri - 1]?.name}」Boss 后开启</p>
                  {nextRegion >= 0 && (
                    <button type="button"aria-label={`前往当前目标地区${REGIONS[nextRegion]!.name}`} onClick={() => enterRegion(nextRegion)} className="btn-primary mt-2">
                      ▼ 前往当前目标：{REGIONS[nextRegion]!.name}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {mapPlace && (
        <section id="map-place-panel" className="mt-3 scroll-mt-3 rounded-[26px] p-3 shadow-2xl gold-frame" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))" }} aria-label="地图地点面板">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-black text-[#ffe9a8]"> 地图地点 · {mapPlace === "title" ? "称号试炼" : PLACE_TITLE[mapPlace]}</p>
            <button type="button"aria-label="关闭地点面板，回到地图" onClick={() => setMapPlace(null)} className="btn-soft !px-3 !py-1.5 text-xs">✕ 回地图</button>
          </div>
          {mapPlace === "title" ? (
            <TitleTrialPanel game={game} onBattle={onBattle} />
          ) : (
            <LongTerm game={game} place={mapPlace} onGoTown={() => goTab("town")}
              setGame={(fn) => update((g) => (fn as (p: GameState) => GameState)(g))} toast={showToast} onBattle={onBattle} />
          )}
        </section>
      )}
    </div>
  );
}

function StageSheet({ stage, teamPower, unlocked, onClose, onStart }: {
  stage: Stage; game: GameState; teamPower: number; unlocked: boolean; onClose: () => void; onStart: () => void;
}) {
  const r = stageRewards(stage);
  const pool = regionPool(stage.regionIndex);
  const bossSp = speciesById(stage.region.bossChain * 3 + 3);
  const weakTo = pool[0] ? ELEMENT_IDS.filter((el) => ELEMENTS[el].strong.includes(pool[0]!.el)) : [];
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center"role="dialog"aria-modal="true"aria-label={stage.name}>
      <div className="anim-slide-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] p-5 pb-safe sm:rounded-[28px]" style={panelStyle}>
        <div className="flex items-start gap-3">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-[#f3e7c8]" style={{ background: `linear-gradient(160deg, ${stage.region.sky[0]}cc, ${stage.region.sky[1]}cc)`, border: "1px solid rgba(216,178,106,.55)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.3)" }} aria-hidden><GameIcon name={stage.isBoss ? "crown" : "compass"} size={30} /></span>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-black text-[#2b2440]">{stage.name}{stage.isBoss ? " · 守护者" : ""}</h2>
            <p className="text-sm font-bold text-[#6f6a85]">{stage.region.desc}</p>
          </div>
          <button type="button"aria-label="关闭关卡详情" onClick={onClose} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f3ecdc] text-lg font-black text-[#8a7a55] active:scale-95">✕</button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[[`Lv.${stage.level}`, "敌方等级"], [`${stage.teamSize} 只`, "敌方数量"], [" ∞", "无限体力"]].map(([v, l]) => (
            <div key={l} className="rounded-2xl bg-white/70 py-2.5 shadow-inner">
              <div className="text-base font-black text-[#2b2440]">{v}</div>
              <div className="text-[11px] font-bold text-[#8a7a55]">{l}</div>
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-2xl px-4 py-3" style={{ background: teamPower >= stage.recommendPower ? "#e6f9e0" : "#fff0d2", border: `1px solid ${teamPower >= stage.recommendPower ? "#a5dd8f" : "#ffd166"}` }}>
          <span className="text-sm font-black text-[#2b2440]">推荐战力 {fmtN(stage.recommendPower)}</span>
          <span className="ml-2 text-sm font-bold" style={{ color: teamPower >= stage.recommendPower ? "#2b7a4b" : "#d35400" }}>
            你的战力 {fmtN(teamPower)}{teamPower >= stage.recommendPower ? "，胜券在握！" : "，建议先练级/升星再来"}
          </span>
        </div>

        <h3 className="mt-4 text-sm font-black text-[#2b2440]">可能遇到的精灵（胜利后可捕捉）</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {pool.slice(0, 14).map((sp) => (
            <span key={sp.id} className="flex items-center gap-1.5 rounded-2xl py-1 pl-1 pr-2.5 shadow-sm" style={{ background: "rgba(30,36,82,.85)", border: `1px solid ${ELEMENTS[sp.el].color}` }}>
              <SpiritArt sp={sp} size={34} eager />
              <span className="text-xs font-black text-[#2b2440]">{sp.name}</span>
              <ElBadge el={sp.el} small />
            </span>
          ))}
          {pool.length > 14 && <span className="rounded-2xl px-2.5 py-1.5 text-xs font-black text-white" style={{ background: "rgba(30,36,82,.85)" }}>…等 {pool.length} 只本地区精灵</span>}
          {stage.isBoss && (
            <span className="flex items-center gap-1.5 rounded-2xl py-1 pl-1 pr-2.5 shadow-sm" style={{ background: "#ffe3da", border: "1px solid #ff8a5c" }}>
              <SpiritArt sp={bossSp} size={38} />
              <span className="text-xs font-black text-[#b03a12]">守护者 {bossSp.name}</span>
            </span>
          )}
        </div>
        {weakTo.length > 0 && (
          <p className="mt-2 text-xs font-bold text-[#6f6a85]">克制提示：这里的精灵多为{ELEMENTS[pool[0]!.el].label}系，带上{weakTo.map((el) => `${ELEMENTS[el].label}系`).join("、")}精灵伤害 ×1.5！</p>
        )}

        <div className="mt-3 flex flex-wrap gap-2 text-sm font-black text-[#2b2440]">
          <span className="rounded-full bg-[#fff3cf] px-3 py-1.5">金币 +{r.gold}</span>
          <span className="rounded-full bg-[#dcf6df] px-3 py-1.5">精灵经验 +{r.spiritExp}</span>
          <span className="rounded-full bg-[#d9f1fd] px-3 py-1.5"> {stage.isBoss ? "进化石掉落" : "道具随机掉落"}</span>
        </div>

        {(() => { const hero = stage.isBoss ? heroSkillOf(stage.region.bossChain) : null; if (!hero) return null;
          return <p className="mt-3 rounded-2xl px-3 py-2 text-xs font-black leading-5 text-white" style={{ background: "linear-gradient(150deg,#6a4a08,#3a2a08)", border: "1px solid #ffd54f" }}>
             敌方 Boss 英雄技【{hero.name}】：{hero.condLabel}时激活 · {hero.baseDesc}；{hero.leaderDesc}
          </p>; })()}
        <p className="mt-2 text-xs font-bold text-[#6f6a85]">战斗场景：{sceneForStage(stage).title}（不同地区背景不同）</p>
        <div className="mt-5 flex gap-3">
          <BigButton color="#9aa3b8"ariaLabel="返回" onClick={onClose}>返回</BigButton>
          <div className="flex-1">
            <BigButton color="#ff7a2f"ariaLabel={`开始挑战${stage.name}`} disabled={!unlocked} onClick={onStart}>
               开始战斗（体力 ∞）
            </BigButton>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 布阵 ---------------- */
/* ---------------- 布阵：九宫大格 + 背包选将 + 预设 ---------------- */
function TeamView({ game, teamOwned, teamPower, selectedSlot, setSelectedSlot, update, showToast, onDetail, nextStage }: {
  game: GameState; teamOwned: (Owned | null)[]; teamPower: number; selectedSlot: number;
  setSelectedSlot: (n: number) => void; update: (fn: (g: GameState) => GameState) => void;
  showToast: (m: string) => void; onDetail: (uid: string) => void; nextStage: Stage;
}) {
  const [dragSlot, setDragSlot] = useState<number | null>(null);
  const [teamTab, setTeamTab] = useState<"form" | "combo">("form");
  const [autoMode, setAutoMode] = useState<"power" | "counter" | "balanced">("balanced");
  const power = ownedPower;
  const backpackOwned = game.backpack.map((u) => game.owned.find((o) => o.uid === u)).filter((o): o is Owned => !!o)
    .sort((a, b) => power(b) - power(a));
  const poolEl = regionPool(nextStage.regionIndex)[0]?.el;
  const enemyPool = regionPool(nextStage.regionIndex).slice(0, 7);
  const assign = (o: Owned) => {
    if (!game.backpack.includes(o.uid)) { showToast("只有背包里的精灵能上阵，先去精灵页从仓库放入背包。"); return; }
    if (!game.team.includes(o.uid) && !game.team[selectedSlot] && game.team.filter(Boolean).length >= 5) {
      showToast("阵容最多上阵5只，先下阵一只或换到已占的格子"); return;
    }
    update((g) => {
      const team = [...g.team];
      const existing = team.indexOf(o.uid);
      if (existing === selectedSlot) return g;
      if (existing >= 0) team[existing] = team[selectedSlot] ?? null;
      team[selectedSlot] = o.uid;
      return { ...g, team };
    });
    showToast(`${speciesById(o.speciesId).name} 已上阵到${selectedSlot < 3 ? "前排" : selectedSlot < 6 ? "中排" : "后排"}！`);
  };
  const swapSlots = (a: number, b: number) => {
    if (a === b) return;
    update((g) => { const team = [...g.team]; const tmp = team[a] ?? null; team[a] = team[b] ?? null; team[b] = tmp; return { ...g, team }; });
    setSelectedSlot(b);
    showToast("站位已互换！");
  };
  const autoTeam = () => {
    const candidates = [...backpackOwned];
    const score = (o: Owned) => {
      const sp = speciesById(o.speciesId);
      let v = power(o);
      if (autoMode === "counter" && poolEl) {
        if (ELEMENTS[sp.el].strong.includes(poolEl)) v *= 1.45;
        if (ELEMENTS[poolEl].strong.includes(sp.el)) v *= 0.7;
      }
      if (autoMode === "balanced") {
        const prof = professionOf(sp.chainId);
        if (prof === "guardian" || prof === "healer") v *= 1.18;
        if (prof === "support" || prof === "control") v *= 1.08;
      }
      return v;
    };
    let picked: Owned[] = [];
    if (autoMode === "balanced") {
      const want: Profession[] = ["guardian", "healer", "support", "control"];
      for (const prof of want) {
        const best = candidates.filter((o) => professionOf(speciesById(o.speciesId).chainId) === prof && !picked.includes(o))
          .sort((a, b) => score(b) - score(a))[0];
        if (best) picked.push(best);
      }
    }
    for (const o of [...candidates].sort((a, b) => score(b) - score(a))) {
      if (picked.length >= 5) break;
      if (!picked.includes(o)) picked.push(o);
    }
    picked = picked.slice(0, 5);
    const rowOf = (o: Owned) => PROFESSION_INFO[professionOf(speciesById(o.speciesId).chainId)].row;
    const fronts = picked.filter((o) => rowOf(o) === "front");
    const mids = picked.filter((o) => rowOf(o) === "any");
    const backs = picked.filter((o) => rowOf(o) === "back");
    const ordered = [...fronts, ...mids, ...backs];
    const slots = [1, 0, 2, 4, 3, 5, 7, 6, 8];
    const team: (string | null)[] = Array(9).fill(null);
    // 前排优先中间格承伤，其余按职业推荐排落位
    const frontSlots = [1, 0, 2]; const midSlots = [4, 3, 5]; const backSlots = [7, 6, 8];
    const place = (list: Owned[], slotList: number[]) => {
      for (const o of list) {
        const slot = slotList.find((x) => !team[x]) ?? slots.find((x) => !team[x]);
        if (slot !== undefined) team[slot] = o.uid;
      }
    };
    place(fronts, frontSlots); place(mids, midSlots); place(backs, backSlots);
    for (const o of ordered) if (!team.includes(o.uid)) { const slot = slots.find((x) => !team[x]); if (slot !== undefined) team[slot] = o.uid; }
    update((g) => ({ ...g, team }));
    showToast(autoMode === "power" ? "已按战力一键布阵（仅背包精灵）！"
      : autoMode === "counter" ? `已按克制「${nextStage.name}」敌阵一键布阵！`
      : "已按职业搭配一键布阵：守护/治疗优先，站位对齐！");
  };
  // 预设阵法模板（九宫格 5 只站位）：只排站位，精灵由玩家自己选/换，默认手动排布
  const FORMATIONS: { name: string; icon: string; slots: number[]; desc: string }[] = [
    { name: "锋矢阵", icon: "", slots: [1, 3, 4, 5, 7], desc: "尖锋突进：守护顶前中，两翼输出，中军压阵，治疗殿后。适合强攻速推。" },
    { name: "雁行阵", icon: "", slots: [0, 2, 4, 6, 8], desc: "两翼包抄：前后四角分散站位，中心指挥。承伤分散，不怕群攻集中。" },
    { name: "鹤翼阵", icon: "", slots: [0, 1, 2, 6, 8], desc: "前排三翼展开承伤，后排两角输出治疗。适合硬碰硬的守关战。" },
    { name: "方圆阵", icon: "", slots: [0, 2, 3, 5, 7], desc: "四面呼应：前角+中翼+后中，攻守均衡，新手最稳的万金油阵。" },
    { name: "衡轭阵", icon: "", slots: [1, 3, 5, 6, 8], desc: "双轭并进：前中单点突破，中翼策应，后排双核输出。适合双C阵容。" },
  ];
  const applyFormation = (f: (typeof FORMATIONS)[number]) => {
    const rowRank = (o: Owned) => { const r = PROFESSION_INFO[professionOf(speciesById(o.speciesId).chainId)].row; return r === "front" ? 0 : r === "any" ? 1 : 2; };
    let members = teamOwned.filter((o): o is Owned => !!o);
    if (members.length < 5) {
      const extra = [...backpackOwned].filter((o) => !members.includes(o)).sort((a, b) => power(b) - power(a));
      members = [...members, ...extra].slice(0, 5);
    }
    members = members.slice(0, 5).sort((a, b) => rowRank(a) - rowRank(b) || power(b) - power(a));
    const slotsSorted = [...f.slots].sort((a, b) => Math.floor(a / 3) - Math.floor(b / 3));
    const team: (string | null)[] = Array(9).fill(null);
    members.forEach((o, i) => { const s = slotsSorted[i]; if (s !== undefined) team[s] = o.uid; });
    update((g) => ({ ...g, team }));
    showToast(`已套用「${f.name}」站位（${members.length} 只）— 精灵可自己点换，站位可手动微调。`);
  };
  const PRESET_NAMES = ["推图队", "捕捉队", "竞技队"];
  const savePreset = (idx: number) => {
    update((g) => {
      const presets = [...g.presets];
      presets[idx] = { name: PRESET_NAMES[idx]!, team: [...g.team], backpack: [...g.backpack] };
      return { ...g, presets };
    });
    showToast(`已保存「${PRESET_NAMES[idx]}」预设（阵型+背包）`);
  };
  const loadPreset = (idx: number) => {
    const pr = game.presets[idx];
    if (!pr) { showToast(`「${PRESET_NAMES[idx]}」还没保存，先布好阵点保存。`); return; }
    update((g) => {
      const valid = (u: string | null) => !!u && g.owned.some((o) => o.uid === u);
      const backpack: string[] = [];
      for (const u of [...pr.team.filter((x): x is string => valid(x)), ...pr.backpack]) {
        if (valid(u) && !backpack.includes(u) && backpack.length < effCap(g)) backpack.push(u);
      }
      const team = pr.team.map((u) => (valid(u) && backpack.includes(u!) ? u : null));
      return { ...g, backpack, team };
    });
    showToast(`已切换到「${PRESET_NAMES[idx]}」预设！`);
  };
  const teamChains = teamOwned.filter(Boolean).map((o) => speciesById(o!.speciesId).chainId);
  const profs = teamOwned.filter(Boolean).map((o) => professionOf(speciesById(o!.speciesId).chainId));
  const hints: string[] = [];
  if (!profs.includes("guardian")) hints.push("缺守护（肉盾），后排容易被切");
  if (!profs.includes("healer")) hints.push("缺治疗，续航不足");
  if (profs.filter((x) => x === "guardian").length >= 2) hints.push("双守护：全队防御 +10%");
  if (profs.includes("healer") && profs.includes("support")) hints.push("治疗+辅助：全队生命 +8%");
  if (profs.includes("summoner")) hints.push("召唤师在场：召唤物助战承伤");
  const heroes = teamOwned.filter(Boolean).flatMap((o) => {
    const sp = speciesById(o!.speciesId);
    const hero = sp.superForm ? heroSkillOf(sp.chainId) : null;
    return hero ? [{ sp, hero, count: heroCondCount(hero, teamChains) }] : [];
  });
  const activeBonds = BONDS.map((b) => ({ b, count: b.chains.filter((c) => teamChains.includes(c)).length })).filter((x) => x.count >= 2);
  const cps = CP_PAIRS.filter((cp) => teamChains.includes(cp.a) && teamChains.includes(cp.b));

  return (
    <div className="anim-slide-up pt-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="pt-1 text-[22px] font-bold tracking-[.1em] text-[#f3e7c8]" style={{ textShadow: "0 2px 14px rgba(0,0,0,.75)" }}>五人阵容 · 上阵 {game.team.filter(Boolean).length}/5</h2>
        <span className="rounded-full px-3 py-1.5 text-sm font-black text-white shadow" style={{ background: "rgba(20,38,92,.88)" }}>总战力  {fmtN(teamPower)} ·  {game.backpack.length}/{effCap(game)}</span>
      </div>
      <p className="mt-1 text-sm font-bold text-[#2b6a4b]">最多上阵 5 只：前排靠中线承伤、中排切入、后排输出治疗。只有背包精灵能上阵。</p>
      <section className="mt-2 rounded-[20px] p-2.5 shadow-2xl gold-frame" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))" }} aria-label="当前阵容一览">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-[#ffd54f]"> 当前阵容 {teamOwned.filter(Boolean).length}/5</h3>
          <span className="text-xs font-black text-[#ffe9a8]">总战力 {fmtN(teamPower)}</span>
        </div>
        <div className="mt-1.5 grid grid-cols-5 gap-1.5">
          {Array.from({ length: 5 }).map((_, i) => {
            const o = teamOwned.filter(Boolean)[i];
            if (!o) return (
              <div key={i} className="flex min-h-[104px] flex-col items-center justify-center rounded-2xl text-[11px] font-black text-[#8f97b8]"
                style={{ background: "rgba(255,255,255,.06)", border: "1px dashed rgba(216,178,106,.45)" }}>空位<br />待上阵</div>
            );
            const sp = speciesById(o.speciesId);
            const prof = PROFESSION_INFO[professionOf(sp.chainId)];
            return (
              <div key={o.uid} className="rounded-2xl px-1 py-1.5 text-center" style={{ background: "rgba(255,255,255,.08)", border: "1px solid rgba(216,178,106,.45)" }}>
                <SpiritArt sp={sp} size={54} variant="full" />
                <div className="truncate text-[11px] font-black text-white">{o.saint ? "" : ""}{sp.name}</div>
                <div className="text-[10px] font-bold text-[#c9c2e0]"><ElementIcon el={sp.el} size={14} /> {ELEMENTS[sp.el].label}系 · <ProfIcon prof={professionOf(sp.chainId)} size={14} /> {prof.name}</div>
                <div className="text-[10px] font-black text-[#ffd54f]">Lv.{o.level} · {fmtN(power(o))}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 布阵舞台：立绘站在战场地面光圈上预览站位，敌方在右对峙，与战斗画面一致 */}
      <section className="formation-stage mt-3"aria-label="左右布阵预览">
        <img src={arenaImg} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" aria-hidden style={{ background: "linear-gradient(180deg,rgba(13,18,48,.42),rgba(13,18,48,.08) 36%,rgba(10,12,38,.5) 82%,rgba(8,10,32,.72))" }} />
        <div className="arena-floor" aria-hidden />
        <div className="relative" style={{ height: "clamp(470px, 60dvh, 550px)" }}>
          <span className="absolute left-2 top-2 z-[45] rounded-full px-2.5 py-1 text-[11px] font-black text-[#bcd6ff] shadow-lg"
            style={{ background: "linear-gradient(90deg,rgba(24,52,130,.85),rgba(16,22,56,.55))", border: "1px solid rgba(130,180,255,.55)", backdropFilter: "blur(6px)" }}>我方 · 左阵（后·中·前→）</span>
          <span className="absolute right-2 top-2 z-[45] max-w-[46%] truncate rounded-full px-2.5 py-1 text-[11px] font-black text-[#ffc4b8] shadow-lg"
            style={{ background: "linear-gradient(270deg,rgba(130,30,58,.85),rgba(16,22,56,.55))", border: "1px solid rgba(255,150,140,.55)", backdropFilter: "blur(6px)" }}
            title={nextStage.name}>敌方 · {nextStage.name} 推荐{fmtN(nextStage.recommendPower)}</span>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((slot) => {
            const depth = Math.floor(slot / 3); const lane = slot % 3;
            const o = teamOwned[slot]; const sp = o ? speciesById(o.speciesId) : null;
            const selected = selectedSlot === slot;
            const rowLabel = depth === 0 ? "前排" : depth === 1 ? "中排" : "后排";
            const widthPct = [16.5, 15.5, 14.5][depth]!;
            const leftPct = [32.5, 16.5, 1][depth]!;
            const topPct = [7, 38.5, 70][lane]!;
            const rowOk = sp ? (() => { const r2 = PROFESSION_INFO[professionOf(sp.chainId)].row; return r2 === "any" ? slot >= 3 && slot < 6 : r2 === "front" ? slot < 3 : slot >= 6; })() : true;
            return (
              <div key={slot} draggable={!!o}
                onDragStart={() => setDragSlot(slot)} onDragEnd={() => setDragSlot(null)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); if (dragSlot !== null) swapSlots(dragSlot, slot); setDragSlot(null); }}
                className="absolute min-w-0"
                style={{ left: `${leftPct}%`, top: `${topPct}%`, width: `min(${widthPct}%, ${[112, 105, 98][depth]}px)`,
                  zIndex: selected ? 40 : lane * 10 + (2 - depth) + 2, opacity: dragSlot === slot ? 0.6 : 1 }}>
                {selected && <span aria-hidden className="slot-selected-beam" />}
                <button type="button"aria-label={o && sp ? `${rowLabel}站位${slot + 1}：${sp.name}，点选后换精灵，可拖拽互换` : `${rowLabel}空站位${slot + 1}，点选后从背包放精灵`}
                  aria-pressed={selected} onClick={() => setSelectedSlot(slot)} className="relative block w-full active:scale-95" style={{ minHeight: 0 }}>
                  {o && sp ? (<>
                    <span aria-hidden className="slot-ring" style={{ border: `2px solid ${selected ? "#ffd54f" : ELEMENTS[sp.el].color + "aa"}`, boxShadow: `0 0 ${selected ? 20 : 10}px ${selected ? "rgba(255,213,79,.85)" : ELEMENTS[sp.el].color + "66"}`, background: "radial-gradient(ellipse at center, rgba(5,8,30,.45), transparent 72%)" }} />
                    <span className="idle-float block" style={{ animationDelay: `${lane * 0.45 + depth * 0.22}s`, filter: "drop-shadow(0 8px 10px rgba(0,0,0,.5))" }}>
                      <SpiritArt sp={sp} size={120} fluid variant="full"eager />
                    </span>
                    <span className={`nameplate -mt-2 block ${selected ? "nameplate-actor" : ""}`}>
                      <span className="block truncate text-center font-black leading-3.5 text-white" style={{ fontSize: "clamp(9.5px,2.7vw,12.5px)", textShadow: "0 1px 3px rgba(0,0,0,.9)" }}>{sp.name}</span>
                      <span className="mt-0.5 flex items-center justify-center gap-1 whitespace-nowrap leading-3" style={{ fontSize: "clamp(7.5px,2vw,9.5px)" }}>
                        <span className="shrink-0 rounded px-1 font-black text-white" style={{ background: ELEMENTS[sp.el].color }}>{ELEMENTS[sp.el].label}系</span>
                        <span className="shrink-0 font-black text-[#ffd166]">Lv{o.level}</span><span className={rowOk ? "shrink-0 font-black text-[#8be26a]" : "shrink-0 font-black text-[#ffb74d]"}>{rowOk ? "✓" : ""}</span>
                      </span>
                    </span>
                  </>) : (<>
                    <span className="relative block w-full" style={{ height: 0, paddingTop: "120%" }}>
                      <span aria-hidden className="slot-ring" style={{ border: `1.5px dashed ${selected ? "#ffd54f" : "rgba(130,180,255,.45)"}`, boxShadow: selected ? "0 0 18px rgba(255,213,79,.8)" : undefined, background: "radial-gradient(ellipse at center, rgba(8,10,34,.35), transparent 72%)" }} />
                      <span aria-hidden className="absolute inset-x-0 bottom-[6%] text-center text-2xl font-black" style={{ color: selected ? "#ffd54f" : "rgba(188,214,255,.75)", textShadow: "0 2px 8px rgba(0,0,0,.8)" }}>＋</span>
                    </span>
                    <span className={`nameplate -mt-2 block ${selected ? "nameplate-actor" : ""}`}>
                      <span className="block font-black text-[#bcd6ff]" style={{ fontSize: "clamp(9px,2.6vw,12px)" }}>{rowLabel}空位</span>
                    </span>
                  </>)}
                </button>
              </div>
            );
          })}
          {/* 敌方预览立绘：镜像朝左站在右阵地面上 */}
          {enemyPool.slice(0, 9).map((sp, i) => {
            const depth = Math.floor(i / 3); const lane = i % 3;
            const widthPct = [16.5, 15.5, 14.5][depth] ?? 14.5;
            const leftPct = [51, 68, 84.5][depth] ?? 84.5;
            const topPct = [7, 38.5, 70][lane]!;
            return (
              <div key={sp.id} className="pointer-events-none absolute min-w-0" aria-hidden
                style={{ left: `${leftPct}%`, top: `${topPct}%`, width: `min(${widthPct}%, 112px)`, zIndex: lane * 10 + (1 - depth) + 2, opacity: 0.96 }}>
                <span aria-hidden className="slot-ring" style={{ border: `1.5px solid ${ELEMENTS[sp.el].color}88`, background: "radial-gradient(ellipse at center, rgba(40,8,24,.45), transparent 72%)" }} />
                <span className="idle-float block" style={{ animationDelay: `${lane * 0.5 + 0.3}s`, transform: "scaleX(-1)", filter: "drop-shadow(0 8px 10px rgba(0,0,0,.55)) saturate(.92)" }}>
                  <SpiritArt sp={sp} size={110} fluid variant="full" />
                </span>
                <span className="nameplate -mt-2 block" style={{ borderColor: "rgba(255,150,140,.4)" }}>
                  <span className="block truncate font-black text-white" style={{ fontSize: "clamp(8.5px,2.4vw,11.5px)", textShadow: "0 1px 3px rgba(0,0,0,.9)" }}>{sp.name}</span>
                </span>
              </div>
            );
          })}
          {poolEl && (
            <p className="absolute bottom-1.5 left-1/2 z-[45] w-max max-w-[96%] -translate-x-1/2 truncate rounded-full px-3 py-1 text-center text-[10px] font-black text-[#ffe9a8] shadow-lg sm:text-[11px]"
              style={{ background: "rgba(13,18,48,.78)", border: "1px solid rgba(232,197,120,.5)", backdropFilter: "blur(6px)" }}>
              敌阵多为{ELEMENTS[poolEl].label}系 · 带{ELEMENT_IDS.filter((el) => ELEMENTS[el].strong.includes(poolEl)).map((el) => `${ELEMENTS[el].label}系`).join("、")}克制×1.5 · 克制 {teamOwned.filter(Boolean).filter((o) => ELEMENTS[speciesById(o!.speciesId).el].strong.includes(poolEl)).length} 只
              {teamOwned.filter(Boolean).some((o) => ELEMENTS[poolEl].strong.includes(speciesById(o!.speciesId).el)) ? ` · 被克 ${teamOwned.filter(Boolean).filter((o) => ELEMENTS[poolEl].strong.includes(speciesById(o!.speciesId).el)).length} 只` : ""}
            </p>
          )}
        </div>
      </section>
      {(() => { const o = teamOwned[selectedSlot]; const sp = o ? speciesById(o.speciesId) : null; const rowLabel = selectedSlot < 3 ? "前排" : selectedSlot < 6 ? "中排" : "后排";
        return (
          <div className="mt-2 flex items-center gap-2 rounded-2xl px-3 py-2 shadow-lg" style={{ background: "linear-gradient(90deg,rgba(24,32,80,.88),rgba(16,20,52,.78))", border: "1px solid rgba(216,178,106,.5)", backdropFilter: "blur(8px)" }} aria-label="选中站位操作">
            <span className="min-w-0 flex-1 truncate text-sm font-black text-[#f3e7c8]">{rowLabel}站位{selectedSlot + 1}{sp && o ? ` · ${sp.name} Lv.${o.level} · ${PROFESSION_INFO[professionOf(sp.chainId)].name} · ${power(o)}` : " · 空位，点下方背包精灵上阵"}</span>
            {o && sp && (<>
              <button type="button"aria-label={`查看${sp.name}详情`} onClick={() => onDetail(o.uid)} className="btn-soft shrink-0 !px-3.5 !py-1.5 text-xs">养成</button>
              <button type="button"aria-label={`将${sp.name}下阵`} onClick={() => update((g) => { const team = [...g.team]; team[selectedSlot] = null; return { ...g, team }; })}
                className="shrink-0 rounded-full px-3.5 py-1.5 text-xs font-black text-[#ffc4b8] shadow active:scale-95" style={{ background: "rgba(90,28,48,.85)", border: "1px solid rgba(255,150,140,.6)" }}>下阵</button>
            </>)}
          </div> ); })()}
      <p className="mt-2 text-center text-[11px] font-bold text-[#c9c2e0]" style={{ textShadow: "0 1px 6px rgba(0,0,0,.8)" }}>前排靠中线先承伤，中排突袭切入，后排靠边输出治疗。拖拽精灵互换站位，或点选站位再点下方背包精灵上阵。</p>

            <SegTabs opts={[["form", "布阵与选将"], ["combo", "合体技与英雄技"]] as const} val={teamTab} set={setTeamTab} label="布阵窗口页签" />
{teamTab === "combo" && (<>
      {(() => {
        const { ready, nearMiss } = comboStatus(teamChains);
        if (ready.length === 0 && nearMiss.length === 0) return null;
        return (
          <section className="mt-2 rounded-3xl p-3 shadow-lg" style={{ background: "linear-gradient(150deg,rgba(74,26,74,.94),rgba(30,24,60,.94))", border: "1px solid rgba(255,158,203,.7)" }} aria-label="合体技凑齐提示">
            <h3 className="text-sm font-black text-[#ffb3d9]"> 合体技（双人{COMBO_DUO.length}组 · 三人{COMBO_TRIO.length}组 · 五人{COMBO_FIVE.length}组，共同上阵触发）</h3>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {ready.slice(0, 6).map((def) => (
                <span key={def.id} className="anim-glow rounded-full px-2.5 py-1 text-[11px] font-black text-white shadow" style={{ background: "linear-gradient(90deg,#a83272,#5d3a72)" }}>
                  {def.size === 5 ? "" : def.size === 3 ? "" : ""} 已凑齐【{def.name}】
                </span>
              ))}
              {nearMiss.slice(0, 4).map(({ def, missingChain }) => (
                <span key={def.id} className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-black text-[#ffd3e4]">
                  差一只：再上{SPECIES.find((x) => x.chainId === missingChain && x.isFinal)?.name}触发【{def.name}】
                </span>
              ))}
            </div>
          </section>
        );
      })()}
      {hints.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5"aria-label="职业搭配提示">
          {hints.map((h) => <span key={h} className="rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-black text-[#5b4a8a] shadow-inner">{h}</span>)}
          {activeBonds.map(({ b, count }) => (
            <span key={b.id} className="rounded-full px-2.5 py-1 text-[11px] font-black text-white shadow" style={{ background: "linear-gradient(90deg,#c99b4a,#a67c2e)" }}><StatusIcon kind="bond" size={15} /> {b.name} {count}/{b.chains.length} +{count >= b.chains.length ? 18 : 8}%</span>
          ))}
          {cps.map((cp) => (
            <span key={cp.combo} className="rounded-full px-2.5 py-1 text-[11px] font-black text-white shadow" style={{ background: "linear-gradient(90deg,#7d3a56,#5d3a72)" }}> CP「{cp.title}」合击【{cp.combo}】</span>
          ))}
        </div>
      )}
      <section className="mt-2 rounded-3xl p-3 shadow-lg" style={{ background: "linear-gradient(150deg,rgba(74,52,10,.94),rgba(30,24,60,.94))", border: "1px solid rgba(255,213,79,.7)" }} aria-label="英雄技激活状态">
        <h3 className="text-sm font-black text-[#ffd54f]">英雄技激活进度（超级进化 + 史诗/传说/明星）</h3>
        {heroes.length === 0
          ? <p className="mt-1 text-xs font-bold leading-5 text-[#ffe9a8]">当前阵容没有已解锁英雄技的精灵。把史诗/传说/明星精灵超级进化后上阵，围绕「同系≥3 / 同职业≥2 / 同团≥3 / 类人形≥4」组队激活！</p>
          : <div className="mt-1.5 space-y-1.5">{heroes.map(({ sp, hero, count }) => {
              const active = count >= hero.condNeed;
              return (
                <div key={sp.chainId} className="flex items-center gap-2 rounded-2xl px-2.5 py-1.5" style={{ background: active ? "rgba(255,213,79,.22)" : "rgba(255,255,255,.08)", border: `1px solid ${active ? "#ffd54f" : "rgba(255,255,255,.2)"}` }}>
                  <SpiritArt sp={sp} size={34} variant="full" />
                  <span className="min-w-0 flex-1 text-xs font-black leading-4 text-white">
                    【{hero.name}】{active ? <span className="text-[#ffd54f]">已激活</span> : <span className="text-[#ffb74d]">{count}/{hero.condNeed}，还差 {hero.condNeed - count} 只</span>}<br />
                    <span className="font-bold text-[#e8e2f5]">{hero.condLabel} · {hero.baseDesc}</span>
                  </span>
                </div> );
            })}</div>}
      </section>

      </>)}
      {teamTab === "form" && (<>
      {/* 预设阵法 + 一键布阵辅助 + 预设队伍 */}
      <section className="mt-4 rounded-3xl p-3 shadow-lg" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))", border: "1px solid rgba(232,197,120,.6)" }} aria-label="预设阵法与一键布阵">
        <div className="text-sm font-black text-[#ffd54f]"> 预设阵法（九宫格手动排布）</div>
        <p className="mt-0.5 text-[11px] font-bold leading-snug text-[#c9c2e0]">默认手动：点站位再点背包精灵上阵。阵法模板只排站位形状，套用后再自己换精灵微调；站位规则真实生效（前排承伤、后排气势更快）。</p>
        <div className="mt-2 grid grid-cols-5 gap-1.5"aria-label="预设阵法模板">
          {FORMATIONS.map((f) => (
            <button key={f.name} type="button"aria-label={`套用${f.name}：${f.desc}`} title={f.desc} onClick={() => applyFormation(f)}
              className="rounded-2xl p-1.5 text-center transition active:scale-95" style={{ background: "rgba(13,18,48,.8)", border: "1px solid rgba(232,197,120,.55)" }}>
              <span className="mx-auto grid w-9 grid-cols-3 gap-[2px]" aria-hidden="true">
                {Array.from({ length: 9 }, (_, i) => (
                  <span key={i} className="block h-[9px] w-[9px] rounded-[3px]" style={{ background: f.slots.includes(i) ? "linear-gradient(180deg,#ffe9a8,#e8c578)" : "rgba(255,255,255,.14)" }} />
                ))}
              </span>
              <span className="mt-1 block text-[11px] font-black text-white">{f.name}</span>
            </button>
          ))}
        </div>
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-black text-[#ffd54f]">一键布阵（辅助推荐）</span>
          {([["power", "按战力"], ["counter", "克制敌阵"], ["balanced", "职业搭配"]] as const).map(([mode, label]) => (
            <button key={mode} type="button"aria-label={`一键布阵模式${label}`} aria-pressed={autoMode === mode} onClick={() => setAutoMode(mode)}
              className="rounded-full px-3 py-1.5 text-xs font-black text-white shadow transition active:scale-95"
              style={{ background: autoMode === mode ? "linear-gradient(90deg,#c99b4a,#a67c2e)" : "rgba(13,18,48,.8)", border: "1px solid rgba(232,197,120,.6)" }}>{label}</button>
          ))}
          <button type="button"aria-label="执行一键布阵" onClick={autoTeam} className="btn-primary !px-4 !py-2 text-sm">一键布阵</button>
          <button type="button"aria-label="一键清空阵型" onClick={() => { update((g) => ({ ...g, team: Array(9).fill(null) })); showToast("阵型已清空，从背包重新选将吧。"); }}
            className="btn-soft !px-3 !py-2 text-xs">清空</button>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5"aria-label="阵型预设">
          {PRESET_NAMES.map((name, idx) => (
            <div key={name} className="rounded-2xl bg-white/10 p-2 text-center">
              <div className="text-xs font-black text-white">{["", "", ""][idx]} {name}</div>
              <div className="text-[10px] font-bold text-[#c9c2e0]">{game.presets[idx] ? `已存 ${game.presets[idx]!.team.filter(Boolean).length} 只上阵` : "未保存"}</div>
              <div className="mt-1 flex gap-1">
                <button type="button"aria-label={`保存当前阵型为${name}预设`} onClick={() => savePreset(idx)} className="flex-1 rounded-full bg-[#ffe9bd] py-1.5 text-[11px] font-black text-[#b07908] transition active:scale-95">保存</button>
                <button type="button"aria-label={`切换到${name}预设`} onClick={() => loadPreset(idx)} className="flex-1 rounded-full py-1.5 text-[11px] font-black text-white transition active:scale-95" style={{ background: "linear-gradient(90deg,#2f5d43,#3f7d55)" }}>切换</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <h3 className="mt-5 text-base font-black text-[#14506e]">背包精灵（{backpackOwned.length}/{effCap(game)}）— 点一只放到选中站位（仓库 {game.owned.length - backpackOwned.length} 只需先入包）</h3>
      <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
        {backpackOwned.map((o) => {
          const sp = speciesById(o.speciesId);
          const inTeam = game.team.includes(o.uid);
          return (
            <button key={o.uid} type="button"aria-label={`${sp.name}，Lv.${o.level}，战力${fmtN(power(o))}${inTeam ? "，已上阵" : "，点此上阵"}`}
              onClick={() => assign(o)}
              className="relative rounded-2xl p-2 text-center shadow-lg transition active:scale-95"
              style={{ background: `linear-gradient(170deg,rgba(34,40,88,.9),rgba(14,17,44,.94))`, border: inTeam ? "1.5px solid #58c96b" : `1px solid ${ELEMENTS[sp.el].color}88`, boxShadow: inTeam ? "0 0 16px rgba(88,201,107,.5)" : `0 10px 24px rgba(3,5,20,.45), 0 0 12px ${ELEMENTS[sp.el].color}33` }}>
              {inTeam && <span className="absolute right-1.5 top-1.5 rounded-full bg-[#58c96b] px-1.5 py-0.5 text-[10px] font-black text-white">上阵中</span>}
              <div className="flex justify-center"><SpiritArt sp={sp} size={66} variant="full" /></div>
              <div className="truncate text-[13px] font-black text-[#f3e7c8]">{sp.name}</div>
              <div className="text-[11px] font-bold text-[#c9c2e0]">Lv.{o.level} · {ELEMENTS[sp.el].label}系 · {PROFESSION_INFO[professionOf(sp.chainId)].name}</div>
              <div className="text-[11px] font-black text-[#e8590c]"> {power(o)}</div>
            </button>
          );
        })}
      </div>
      {backpackOwned.length === 0 && <p className="py-6 text-center font-black text-[#ffe9a8]">背包是空的，去精灵页从家园仓库放入精灵。</p>}
      </>)}

    </div>
  );
}

/* ---------------- 精灵：随身背包 / 家园仓库 / 图鉴 ---------------- */
type SpiritsTab = "backpack" | "warehouse" | "dex";
function SpiritsView({ game, sub, setSub, dexEl, setDexEl, dexRarity, setDexRarity, dexProf, setDexProf, onDetail, onDex, update, showToast }: {
  game: GameState; sub: SpiritsTab; setSub: (s: SpiritsTab) => void;
  dexEl: ElementId | "all"; setDexEl: (e: ElementId | "all") => void;
  dexRarity: number; setDexRarity: (n: number) => void;
  dexProf: Profession | "all"; setDexProf: (p: Profession | "all") => void;
  onDetail: (uid: string) => void; onDex: (id: number) => void;
  update: (fn: (g: GameState) => GameState) => void; showToast: (m: string) => void;
}) {
  const [dexQuery, setDexQuery] = useState("");
  const [dexRegion, setDexRegion] = useState(-1);
  const [dexHumanoid, setDexHumanoid] = useState(false);
  const [dexLimit, setDexLimit] = useState(60);
  const [whLimit, setWhLimit] = useState(60);
  const [whQuery, setWhQuery] = useState("");
  const [whEl, setWhEl] = useState<ElementId | "all">("all");
  const [whProf, setWhProf] = useState<Profession | "all">("all");
  const [whRarity, setWhRarity] = useState(0);
  const [whRegion, setWhRegion] = useState(-1);
  const [whHumanoid, setWhHumanoid] = useState(false);
  const [whSort, setWhSort] = useState<"power" | "level" | "rarity">("power");
  const [whList, setWhList] = useState(false);
  const [whTab, setWhTab] = useState<"warehouse" | "training">("warehouse");
  const [batchMode, setBatchMode] = useState(false);
  const [batchSel, setBatchSel] = useState<string[]>([]);
  const power = ownedPower;
  /* v1.4.0 长列表性能：筛选结果 memo、收集状态 Set 查询（原 includes 线性扫）、
     图鉴/仓库分批渲染 60 只+滚动到底自动续载，卡片 content-visibility 离屏跳过。 */
  const ownedByUidMap = useMemo(() => new Map(game.owned.map((o) => [o.uid, o])), [game.owned]);
  const backpackSet = useMemo(() => new Set(game.backpack), [game.backpack]);
  const caughtSet = useMemo(() => new Set(game.dexCaught), [game.dexCaught]);
  const seenSet = useMemo(() => new Set(game.dexSeen), [game.dexSeen]);
  const shinySet = useMemo(() => new Set(game.shinyDex), [game.shinyDex]);
  const backpackOwned = game.backpack.map((u) => ownedByUidMap.get(u)).filter((o): o is Owned => !!o);
  const warehouseOwned = useMemo(() => game.owned.filter((o) => !backpackSet.has(o.uid)), [game.owned, backpackSet]);
  const dexList = useMemo(() => SPECIES.filter((sp) => (dexEl === "all" || sp.el === dexEl) && (dexRarity === 0 || sp.rarity === dexRarity)
    && (dexProf === "all" || professionOf(sp.chainId) === dexProf)
    && (!dexHumanoid || sp.humanoid)
    && (dexRegion === -1 || (dexRegion === 99 ? STAR_CHAIN_IDS.has(sp.chainId) : dexRegion === 98 ? sp.id >= 10000 : sp.habitat === dexRegion && !STAR_CHAIN_IDS.has(sp.chainId) && sp.id < 10000))
    && speciesMatchesQuery(sp, dexQuery)),
  [dexEl, dexRarity, dexProf, dexHumanoid, dexRegion, dexQuery]);
  const whListFiltered = useMemo(() => warehouseOwned.filter((o) => {
    const sp = speciesById(o.speciesId);
    return (whEl === "all" || sp.el === whEl) && (whProf === "all" || professionOf(sp.chainId) === whProf)
      && (whRarity === 0 || sp.rarity === whRarity) && (!whHumanoid || sp.humanoid)
      && (whRegion === -1 || sp.habitat === whRegion)
      && speciesMatchesQuery(sp, whQuery);
  }).sort((a, b) => whSort === "power" ? power(b) - power(a) : whSort === "level" ? b.level - a.level || power(b) - power(a) : speciesById(b.speciesId).rarity - speciesById(a.speciesId).rarity || power(b) - power(a)),
  [warehouseOwned, whEl, whProf, whRarity, whHumanoid, whRegion, whQuery, whSort]);
  const dexSentinelRef = useRef<HTMLDivElement | null>(null);
  const whSentinelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const targets: [HTMLElement | null, () => void][] = [
      [dexSentinelRef.current, () => setDexLimit((n) => n + 60)],
      [whSentinelRef.current, () => setWhLimit((n) => n + 60)],
    ];
    const observers = targets.filter(([el]) => el).map(([el, load]) => {
      const ob = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) load(); }, { rootMargin: "600px" });
      ob.observe(el!);
      return ob;
    });
    return () => observers.forEach((ob) => ob.disconnect());
  }, [sub, dexLimit, whLimit, dexList.length, whListFiltered.length]);

  const toBackpack = (uids: string[]) => {
    const room = effCap(game) - game.backpack.length;
    if (room <= 0) { showToast(`背包已满（${game.backpack.length}/${effCap(game)}），先移回仓库几只或扩容背包。`); return; }
    const take = uids.filter((u) => !game.backpack.includes(u)).slice(0, room);
    if (!take.length) return;
    update((g) => ({ ...g, backpack: [...g.backpack, ...take.filter((u) => !g.backpack.includes(u))].slice(0, effCap(g)) }));
    showToast(` ${take.length} 只精灵放入背包（${game.backpack.length + take.length}/${effCap(game)}）${uids.length > take.length ? `，背包满了，${uids.length - take.length} 只留在仓库` : ""}`);
    setBatchSel([]);
  };
  const toWarehouse = (o: Owned) => {
    if (game.team.includes(o.uid)) { showToast(`${speciesById(o.speciesId).name} 上阵中，先去布阵下阵再移回仓库。`); return; }
    update((g) => ({ ...g, backpack: g.backpack.filter((u) => u !== o.uid) }));
    showToast(` ${speciesById(o.speciesId).name} 已移回家园仓库`);
  };
  const toggleLock = (o: Owned) => {
    const locked = game.locked.includes(o.uid);
    update((g) => ({ ...g, locked: locked ? g.locked.filter((u) => u !== o.uid) : [...g.locked, o.uid] }));
    showToast(locked ? ` ${speciesById(o.speciesId).name} 已取消收藏锁定` : ` ${speciesById(o.speciesId).name} 已锁定收藏，不会被批量转化`);
  };
  const convertMany = (uids: string[], label: string) => {
    const targets = game.owned.filter((o) => uids.includes(o.uid) && !game.locked.includes(o.uid) && !game.team.includes(o.uid) && !game.backpack.includes(o.uid));
    if (!targets.length) { showToast("没有可转化的精灵（锁定/上阵/背包中的不会被转化）。"); return; }
    const gain = targets.reduce((a, o) => { const sp = speciesById(o.speciesId); return a + sp.rarity * 3 + sp.stage * 4; }, 0);
    const ids = new Set(targets.map((o) => o.uid));
    update((g) => ({ ...g, owned: g.owned.filter((o) => !ids.has(o.uid)), bag: { ...g.bag, shards: g.bag.shards + gain } }));
    showToast(` ${label}：转化 ${targets.length} 只，获得 ${gain} 个升星碎片`);
    setBatchSel([]);
  };
  const convertDuplicates = () => {
    const bySpecies = new Map<number, Owned[]>();
    for (const o of warehouseOwned) bySpecies.set(o.speciesId, [...(bySpecies.get(o.speciesId) ?? []), o]);
    const dupUids: string[] = [];
    for (const list of bySpecies.values()) {
      if (list.length < 2) continue;
      const sortedList = [...list].sort((a, b) => power(b) - power(a));
      dupUids.push(...sortedList.slice(1).map((o) => o.uid));
    }
    convertMany(dupUids, "一键转化仓库重复精灵（每种保留最强一只）");
  };
  const expandBackpack = () => {
    const next = game.backpackCap === 10 ? 12 : game.backpackCap === 12 ? 15 : 0;
    if (!next) { showToast("背包已扩到最大 15 只。"); return; }
    const cost = next === 12 ? 2000 : 5000;
    if (game.gold < cost) { showToast(`扩容到 ${next} 只需要 ${cost} 金币（现有 ${game.gold}），去关卡/副本刷金币吧。`); return; }
    update((g) => ({ ...g, gold: g.gold - cost, backpackCap: next }));
    showToast(`背包扩容成功：可携带 ${next} 只精灵！`);
  };

  const spiritCard = (o: Owned, where: "backpack" | "warehouse") => {
    const sp = speciesById(o.speciesId);
    const canEvo = sp.evolvesTo && sp.evoLevel && o.level >= sp.evoLevel;
    const locked = game.locked.includes(o.uid);
    const inTeam = game.team.includes(o.uid);
    const selected = batchSel.includes(o.uid);
    return (
      <div key={o.uid} className="relative rounded-3xl p-2 text-center shadow transition"
        style={{ background: "linear-gradient(165deg,rgba(38,44,102,.96),rgba(16,20,52,.96))", border: `1px solid ${selected ? "#ffd54f" : `${ELEMENTS[sp.el].color}99`}`, boxShadow: `0 10px 24px rgba(0,0,0,.45), 0 0 14px ${ELEMENTS[sp.el].color}44` }}>
        {canEvo && <span className="anim-glow absolute right-1.5 top-1.5 rounded-full bg-[#ff7a2f] px-1.5 py-0.5 text-[10px] font-black text-white">可进化!</span>}
        {inTeam && <span className="absolute left-1.5 top-1.5 rounded-full bg-[#58c96b] px-1.5 py-0.5 text-[10px] font-black text-white">上阵中</span>}
        <button type="button"aria-label={`${sp.name}详情，Lv.${o.level}，战力${fmtN(power(o))}${locked ? "，已锁定收藏" : ""}`}
          onClick={() => batchMode && where === "warehouse"
            ? setBatchSel(selected ? batchSel.filter((u) => u !== o.uid) : [...batchSel, o.uid])
            : onDetail(o.uid)}
          className="block w-full active:scale-95">
          <span className="flex justify-center"><SpiritArt sp={sp} size={70} /></span>
          <span className="block truncate text-[13px] font-black text-[#2b2440]">{o.saint ? "圣阶" : ""}{locked ? "已锁定 · " : ""}{sp.name}</span>
          <span className="flex flex-wrap items-center justify-center gap-1"><ElBadge el={sp.el} small /><ProfBadge chainId={sp.chainId} small /></span>
          <span className="mt-0.5 block text-[11px] font-bold text-[#8a7a55]">Lv.{o.level}{o.star > 0 ? ` · ${"★".repeat(o.star)}` : ""} · {habitatName(sp)}</span>
          <span className="block text-[11px] font-black text-[#e8590c]"> {fmtN(power(o))}</span>
          {batchMode && where === "warehouse" && <span className="mt-0.5 block text-[11px] font-black text-[#ffd54f]">{selected ? "已选" : "点选"}</span>}
        </button>
        <div className="mt-1.5 flex gap-1">
          {where === "backpack" ? (
            <button type="button"aria-label={`将${sp.name}移回家园仓库`} disabled={inTeam} onClick={() => toWarehouse(o)}
              className="flex-1 rounded-full bg-[#ffe9bd] py-1.5 text-[11px] font-black text-[#b07908] transition active:scale-95 disabled:opacity-45">
              {inTeam ? "上阵中" : "移回仓库"}
            </button>
          ) : (
            <button type="button"aria-label={`将${sp.name}放入随身背包`} onClick={() => toBackpack([o.uid])}
              className="flex-1 rounded-full py-1.5 text-[11px] font-black text-white transition active:scale-95"
              style={{ background: "linear-gradient(90deg,#2f5d43,#3f7d55)" }}>放入背包</button>
          )}
          <button type="button"aria-label={game.followUid === o.uid ? `${sp.name}正在跟随` : `设${sp.name}为跟随精灵`} aria-pressed={game.followUid === o.uid}
            onClick={() => { update((g) => ({ ...g, followUid: o.uid })); showToast(` ${sp.name}开始跟随你，首页展示已更换`); }}
            className="rounded-full px-2 py-1.5 text-[11px] font-black transition active:scale-95"
            style={game.followUid === o.uid
              ? { background: "linear-gradient(90deg,#b9822e,#e8c578)", color: "#3a2a08" }
              : { background: "rgba(255,255,255,.15)", color: "#fff" }}>{game.followUid === o.uid ? "跟随中" : "跟随"}</button>
          {where === "warehouse" && (
            <button type="button"aria-label={game.training.includes(o.uid) ? `将${sp.name}移出训练场` : `将${sp.name}加入训练场`} aria-pressed={game.training.includes(o.uid)}
              onClick={() => {
                if (game.training.includes(o.uid)) { update((g) => ({ ...g, training: g.training.filter((u) => u !== o.uid) })); showToast(` ${sp.name}已移出训练场`); }
                else if (game.training.length >= 5) showToast("训练位已满（最多5只），先移出一只再加入。");
                else { update((g) => ({ ...g, training: [...g.training, o.uid], homeSettleAt: Date.now() })); showToast(` ${sp.name}加入训练场，不上阵也会涨经验（战斗胜利+挂机，舒适度越高越快）`); }
              }}
              className="rounded-full px-2 py-1.5 text-[11px] font-black transition active:scale-95"
              style={game.training.includes(o.uid)
                ? { background: "linear-gradient(90deg,#2f5d43,#58c96b)", color: "#fff" }
                : { background: "rgba(255,255,255,.15)", color: "#fff" }}>{game.training.includes(o.uid) ? "训练中" : "训练"}</button>
          )}
          <button type="button"aria-label={`${locked ? "取消锁定" : "锁定收藏"}${sp.name}`} aria-pressed={locked} onClick={() => toggleLock(o)}
            className="rounded-full bg-white/15 px-2.5 py-1.5 text-[11px] font-black text-white transition active:scale-95"><GameIcon name={locked ? "lock" : "unlock"} size={15} /></button>
        </div>
      </div>
    );
  };

  return (
    <div className="anim-slide-up pt-2">
      <div className="grid grid-cols-3 gap-1 rounded-3xl p-1.5 shadow-xl" style={{ background: "rgba(20,38,92,.88)" }} role="tablist"aria-label="精灵页签">
        {([["backpack", `背包 ${game.backpack.length}/${effCap(game)}`], ["warehouse", `仓库 ${warehouseOwned.length}`], ["dex", `图鉴 ${game.dexCaught.length}/${SPECIES.length}`]] as const).map(([id, label]) => (
          <button key={id} type="button"role="tab"aria-selected={sub === id} aria-label={label} onClick={() => setSub(id)}
            className="rounded-2xl py-2.5 text-[13px] font-black transition active:scale-95"
            style={{ background: sub === id ? "linear-gradient(180deg,#f6e7c1,#dcc08a)" : "transparent", color: sub === id ? "#3d2f10" : "#b9c6ee" }}>
            {label}
          </button>
        ))}
      </div>

      {sub === "backpack" && (
        <>
          <section className="mt-3 rounded-[26px] p-4 shadow-2xl gold-frame" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))" }} aria-label="随身背包">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-black text-[#ffd54f]">随身背包 {game.backpack.length}/{effCap(game)}</h2>
              <span className="text-xs font-bold text-[#c9c2e0]">只有背包里的精灵能上阵参战 · 仓库还有 {warehouseOwned.length} 只</span>
              {game.backpackCap < 15 && (
                <button type="button"aria-label={`扩容背包到${game.backpackCap === 10 ? 12 : 15}只`} onClick={expandBackpack}
                  className="ml-auto rounded-full px-3 py-1.5 text-xs font-black text-[#3a2a08] shadow transition active:scale-95"
                  style={{ background: "linear-gradient(180deg,#ffe9a8,#ffc93c)" }}>
                   扩容到 {game.backpackCap === 10 ? 12 : 15}（{game.backpackCap === 10 ? 2000 : 5000}）
                </button>
              )}
            </div>
            <div className="mt-2"><HpBar hp={game.backpack.length} max={game.backpackCap} h={8} /></div>
            {game.backpack.length >= game.backpackCap && <p className="mt-1.5 text-xs font-black text-[#ffb74d]">背包已满：新抓精灵会进家园仓库，想带新精灵先移回仓库几只或扩容。</p>}
          </section>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {backpackOwned.map((o) => spiritCard(o, "backpack"))}
            {Array.from({ length: Math.max(0, game.backpackCap - backpackOwned.length) }).map((_, i) => (
              <button key={`empty-${i}`} type="button"aria-label="背包空位，去家园仓库选精灵放入" onClick={() => setSub("warehouse")}
                className="flex min-h-[150px] flex-col items-center justify-center rounded-3xl border-2 border-dashed p-2 text-center transition active:scale-95"
                style={{ borderColor: "rgba(232,197,120,.55)", background: "rgba(20,38,92,.55)" }}>
                <span className="text-3xl text-[#c9b98d]" aria-hidden>＋</span>
                <span className="text-xs font-black text-[#ffe9a8]">空位</span>
                <span className="text-[10px] font-bold text-[#c9c2e0]">去仓库选精灵</span>
              </button>
            ))}
          </div>
        </>
      )}

      {sub === "warehouse" && (
        <>
          <SegTabs opts={[["warehouse", "家园仓库"], ["training", "训练场"]] as const} val={whTab} set={setWhTab} label="仓库窗口页签" />
          {whTab === "training" && (<>
          <section className="mt-3 rounded-[26px] p-3 shadow-2xl gold-frame" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))" }} aria-label="训练场与家园舒适度">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-black text-[#ffd54f]"> 训练场 {game.training.length}/5</h2>
              <span className="rounded-full px-2.5 py-1 text-xs font-black text-[#3a2a08]" style={{ background: "linear-gradient(90deg,#e8c578,#ffd54f)" }}> 舒适度 {comfortOf(game)}</span>
              <span className="text-xs font-bold text-[#c9c2e0]">训练位不上阵涨经验 · 仓库亲密度随舒适度上涨 · 城镇买家具/背景提升舒适度</span>
            </div>
            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {Array.from({ length: 5 }, (_, i) => {
                const o = game.owned.find((x) => x.uid === game.training[i]);
                return o ? (
                  <button key={o.uid} type="button"aria-label={`训练中${speciesById(o.speciesId).name} Lv.${o.level}，点击查看详情`} onClick={() => onDetail(o.uid)}
                    className="rounded-2xl bg-black/30 p-1.5 text-center transition active:scale-95">
                    <span className="flex justify-center"><SpiritArt sp={speciesById(o.speciesId)} size={44} variant="avatar" /></span>
                    <span className="block truncate text-[10px] font-black text-white">{speciesById(o.speciesId).name}</span>
                    <span className="block text-[10px] font-bold text-[#ffd54f]">Lv.{o.level}{o.level >= levelCapOf(o) ? "满级" : ` · ${o.exp}/${expNeedFor(o, o.level)}`}</span>
                  </button>
                ) : (
                  <div key={i} className="flex min-h-[86px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/25 bg-black/20 text-center">
                    <span className="text-lg" aria-hidden></span><span className="text-[10px] font-bold text-[#c9c2e0]">空训练位</span>
                  </div>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] font-bold text-[#c9c2e0]">在下方仓库卡片点「训练」加入（最多5只）；战斗胜利得主力40%经验，挂机/离线按舒适度涨经验（上限12小时），满级自动停。</p>
          </section>
          </>)}
          {whTab === "warehouse" && (<>
          <section className="mt-3 rounded-[26px] p-3 shadow-2xl gold-frame" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))" }} aria-label="家园仓库">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-black text-[#ffd54f]">家园仓库 {warehouseOwned.length} 只</h2>
              <span className="text-xs font-bold text-[#c9c2e0]">新抓精灵自动来这里 · 背包 {game.backpack.length}/{game.backpackCap}</span>
            </div>
            <div className="mt-2 flex gap-1.5">
              <input value={whQuery} onChange={(e) => setWhQuery(e.target.value)} aria-label="搜索仓库精灵名字"placeholder="搜索精灵名字…"
                className="min-w-0 flex-1 rounded-full px-3.5 py-2 text-sm font-bold text-white outline-none"
                style={{ background: "rgba(13,18,48,.85)", border: "1px solid rgba(232,197,120,.6)" }} />
              <button type="button"aria-label={whList ? "切换到网格视图" : "切换到列表视图"} aria-pressed={whList} onClick={() => setWhList(!whList)}
                className="shrink-0 rounded-full bg-white/15 px-3 py-2 text-xs font-black text-white transition active:scale-95">{whList ? "▦ 网格" : "列表"}</button>
              <button type="button"aria-label={batchMode ? "退出批量操作" : "进入批量操作"} aria-pressed={batchMode}
                onClick={() => { setBatchMode(!batchMode); setBatchSel([]); }}
                className="shrink-0 rounded-full px-3 py-2 text-xs font-black text-white shadow transition active:scale-95"
                style={{ background: batchMode ? "linear-gradient(90deg,#7d3a56,#5d3a72)" : "rgba(13,18,48,.8)", border: "1px solid rgba(232,197,120,.6)" }}>
                {batchMode ? `批量中(${batchSel.length})` : "批量"}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5"aria-label="仓库筛选">
              <FilterChip label="全部系"active={whEl === "all"} onClick={() => setWhEl("all")} />
              {ELEMENT_IDS.map((el) => <FilterChip key={el} label={`${ELEMENTS[el].label}系`} active={whEl === el} color={ELEMENTS[el].color} onClick={() => setWhEl(el)} />)}
              <FilterChip label="类人形"active={whHumanoid} onClick={() => setWhHumanoid(!whHumanoid)} />
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5"aria-label="仓库职业稀有度筛选">
              <FilterChip label="全部职业"active={whProf === "all"} onClick={() => setWhProf("all")} />
              {PROFESSION_IDS.map((prof) => <FilterChip key={prof} label={`${PROFESSION_INFO[prof].name}`} active={whProf === prof} color="#5b4a8a" onClick={() => setWhProf(prof)} />)}
              <FilterChip label="全部稀有度"active={whRarity === 0} onClick={() => setWhRarity(0)} />
              {[2, 3, 4, 5].map((r) => <FilterChip key={r} label={`${RARITY_LABEL[r]}${"★".repeat(r)}`} active={whRarity === r} onClick={() => setWhRarity(r)} />)}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5"aria-label="仓库地区与排序">
              <select value={whRegion} onChange={(e) => setWhRegion(Number(e.target.value))} aria-label="按栖息地区筛选仓库"
                className="rounded-full px-3 py-1.5 text-xs font-black text-white outline-none" style={{ background: "rgba(13,18,48,.85)", border: "1px solid rgba(232,197,120,.6)" }}>
                <option value={-1}>全部地区</option>
                {REGIONS.map((r, ri) => <option key={r.id} value={ri}>{r.name}</option>)}
              </select>
              {([["power", "战力"], ["level", "Lv.等级"], ["rarity", "★ 稀有度"]] as const).map(([mode, label]) => (
                <button key={mode} type="button"aria-label={`仓库按${label}排序`} aria-pressed={whSort === mode} onClick={() => setWhSort(mode)}
                  className="rounded-full px-3 py-1.5 text-xs font-black text-white shadow transition active:scale-95"
                  style={{ background: whSort === mode ? "linear-gradient(90deg,#c99b4a,#a67c2e)" : "rgba(13,18,48,.8)", border: "1px solid rgba(232,197,120,.6)" }}>{label}</button>
              ))}
              <button type="button"aria-label="一键转化仓库重复精灵为升星碎片" onClick={convertDuplicates}
                className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-black text-white transition active:scale-95">转化重复</button>
            </div>
            {batchMode && (
              <div className="mt-2 flex flex-wrap gap-1.5 rounded-2xl bg-black/30 p-2"aria-label="批量操作">
                <span className="w-full text-xs font-black text-[#ffe9a8]">点精灵卡勾选（已选 {batchSel.length} 只），锁定精灵不会被转化：</span>
                <button type="button"aria-label="批量放入背包"disabled={!batchSel.length} onClick={() => toBackpack(batchSel)} className="btn-soft !py-2 text-xs disabled:opacity-45">批量入背包</button>
                <button type="button"aria-label="批量转化选中精灵为碎片"disabled={!batchSel.length} onClick={() => convertMany(batchSel, "批量转化")} className="btn-soft !py-2 text-xs disabled:opacity-45">批量转化碎片</button>
                <button type="button"aria-label="全选当前筛选的仓库精灵" onClick={() => setBatchSel(whListFiltered.map((o) => o.uid))} className="btn-soft !py-2 text-xs">全选筛选结果</button>
                <button type="button"aria-label="清空批量选择" onClick={() => setBatchSel([])} className="btn-soft !py-2 text-xs">清空选择</button>
              </div>
            )}
            <p className="mt-2 text-center text-xs font-bold text-[#c9c2e0]">显示 {Math.min(whLimit, whListFiltered.length)}/{whListFiltered.length} 只（仓库共 {warehouseOwned.length} 只）</p>
          </section>
          {whListFiltered.length === 0 ? (
            <p className="py-10 text-center font-black text-[#ffe9a8]" style={{ textShadow: "0 1px 6px rgba(0,0,0,.7)" }}>
              {warehouseOwned.length === 0 ? "仓库是空的，精灵都在背包里。去地图抓新精灵吧！" : "这个筛选下仓库里没有精灵，换个条件看看。"}
            </p>
          ) : whList ? (
            <div className="mt-2 space-y-1.5">
              {whListFiltered.slice(0, whLimit).map((o) => {
                const sp = speciesById(o.speciesId);
                const locked = game.locked.includes(o.uid);
                return (
                  <div key={o.uid} className="flex items-center gap-2 rounded-3xl p-2 shadow" style={{ background: "linear-gradient(165deg,rgba(38,44,102,.96),rgba(16,20,52,.96))", border: `1px solid ${ELEMENTS[sp.el].color}88` }}>
                    <button type="button"aria-label={`${sp.name}详情`} onClick={() => onDetail(o.uid)} className="flex min-w-0 flex-1 items-center gap-2 text-left active:scale-[.98]">
                      <SpiritArt sp={sp} size={48} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-black text-white">{locked ? "已锁定 · " : ""}{sp.name} <span className="text-[#ffd166]">Lv.{o.level}</span></span>
                        <span className="block text-[11px] font-bold text-[#c9c2e0]">{ELEMENTS[sp.el].label}系 · {PROFESSION_INFO[professionOf(sp.chainId)].name} · {RARITY_LABEL[sp.rarity]} · {habitatName(sp)}</span>
                      </span>
                      <span className="shrink-0 text-sm font-black text-[#e8590c]"> {power(o)}</span>
                    </button>
                    <button type="button"aria-label={`将${sp.name}放入背包`} onClick={() => toBackpack([o.uid])}
                      className="shrink-0 rounded-full px-3 py-2 text-xs font-black text-white transition active:scale-95" style={{ background: "linear-gradient(90deg,#2f5d43,#3f7d55)" }}>入包</button>
                    <button type="button"aria-label={`${locked ? "取消锁定" : "锁定收藏"}${sp.name}`} onClick={() => toggleLock(o)}
                      className="shrink-0 rounded-full bg-white/15 px-2.5 py-2 text-xs transition active:scale-95"><GameIcon name={locked ? "lock" : "unlock"} size={15} /></button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {whListFiltered.slice(0, whLimit).map((o) => spiritCard(o, "warehouse"))}
            </div>
          )}
        </>
      )}

      {sub === "warehouse" && whListFiltered.length > whLimit && (<>
        <div ref={whSentinelRef} aria-hidden className="h-2" />
        <button type="button"aria-label="显示更多仓库精灵" onClick={() => setWhLimit(whLimit + 60)}
          className="btn-primary mx-auto mt-3 block">显示更多（还剩 {whListFiltered.length - whLimit} 只）</button>
      </>)}
                </>)}
      {sub === "dex" && (
        <>
          <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="图鉴收集进度">
            <div className="flex items-baseline justify-between">
              <h2 className="text-base font-black text-[#2b2440]">图鉴形态 {SPECIES.length} · {TOTAL_CHAINS} 条进化链 · 明星链 30 条 · 合体精灵 {FUSION_RECIPES.length} 只</h2>
              <span className="text-lg font-black text-[#2b7a4b]">{game.dexCaught.length}/{SPECIES.length}</span>
            </div>
            <div className="mt-2"><HpBar hp={game.dexCaught.length} max={SPECIES.length} h={10} /></div>
            <p className="mt-1.5 text-[11px] font-bold text-[#8a7a55]">进化链 2~5 阶段不等 · 已有 {STAGE_ART_CHAINS.size}/{TOTAL_CHAINS} 条链每阶段独立立绘（明星/传奇/初始全齐），其余链分批补图中</p>
            <div className="mt-3 grid grid-cols-3 gap-x-3 gap-y-1.5">
              {ELEMENT_IDS.map((el) => {
                const total = SPECIES.filter((s) => s.el === el).length;
                const got = SPECIES.filter((s) => s.el === el && game.dexCaught.includes(s.id)).length;
                return (
                  <div key={el} className="flex items-center gap-1.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black text-white" style={{ background: ELEMENTS[el].color }}>{ELEMENTS[el].label}</span>
                    <div className="flex-1"><HpBar hp={got} max={total} h={6} /></div>
                    <span className="text-[11px] font-black text-[#6f6a85]">{got}/{total}</span>
                  </div>
                );
              })}
            </div>
          </section>
          {/* 图鉴里程碑（借鉴宝可梦系）：收集奖励称号与稀有道具 */}
          <section className={`${panel} mt-3 p-3`} style={panelStyle} aria-label="图鉴里程碑奖励">
            <h3 className="text-sm font-black text-[#2b2440]">图鉴里程碑 · 已收集 {game.dexCaught.length} 只</h3>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {([[50, "初露锋芒", "金币+1000"], [100, "小有名气", "传说球×1"], [200, "大陆行者", "钻石+300"], [500, "万灵之友", "传说球×2+进化石×2"], [1000, "千灵行者", "传说球×2+钻石+300"], [2000, "万灵之主", "钻石+600+进化石×3"], [SPECIES.length, "星穹之主", "钻石+2000"]] as const).map(([goal, title, reward]) => {
                const id = `dex-ms-${goal}`; const claimed = game.dexMilestones.includes(id); const reached = game.dexCaught.length >= goal;
                return (
                  <button key={goal} type="button"disabled={!reached || claimed} aria-label={`图鉴里程碑${goal}只称号${title}${claimed ? "已领取" : reached ? "可领取" : "未达成"}`}
                    onClick={() => { update((g) => ({ ...g, dexMilestones: [...g.dexMilestones, id],
                      gold: g.gold + (goal === 50 ? 1000 : 0), gems: g.gems + (goal === 200 ? 300 : goal === 1000 ? 300 : goal === 2000 ? 600 : goal === SPECIES.length ? 2000 : 0),
                      bag: { ...g.bag, legendBall: g.bag.legendBall + (goal === 100 ? 1 : goal === 500 ? 2 : goal === 1000 ? 2 : 0), stone: g.bag.stone + (goal === 500 ? 2 : goal === 2000 ? 3 : 0) } }));
                      showToast(`称号「${title}」达成！${reward}`); }}
                    className="btn-soft !px-2.5 !py-1.5 text-xs disabled:opacity-50">
                    {claimed ? "✓" : reached ? "可领取" : "未达成"} {goal}只 · {title}（{reward}）
                  </button>
                );
              })}
            </div>
          </section>
          <div className="mt-3 flex flex-wrap gap-1.5"aria-label="按系别筛选">
            <FilterChip label="全部系"active={dexEl === "all"} onClick={() => setDexEl("all")} />
            {ELEMENT_IDS.map((el) => <FilterChip key={el} label={`${ELEMENTS[el].label}系`} active={dexEl === el} color={ELEMENTS[el].color} onClick={() => setDexEl(el)} />)}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5"aria-label="按稀有度筛选">
            <FilterChip label="全部稀有度"active={dexRarity === 0} onClick={() => setDexRarity(0)} />
            {[2, 3, 4, 5].map((r) => <FilterChip key={r} label={`${RARITY_LABEL[r]} ${"★".repeat(r)}`} active={dexRarity === r} onClick={() => setDexRarity(r)} />)}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5"aria-label="按职业筛选">
            <FilterChip label="全部职业"active={dexProf === "all"} onClick={() => setDexProf("all")} />
            {PROFESSION_IDS.map((prof) => <FilterChip key={prof} label={`${PROFESSION_INFO[prof].name}`} active={dexProf === prof} color="#5b4a8a" onClick={() => setDexProf(prof)} />)}
          </div>
          <div className="mt-2 flex gap-1.5">
            <input value={dexQuery} onChange={(e) => { setDexQuery(e.target.value); setDexLimit(60); }} aria-label="搜索精灵名字"
              placeholder="搜索精灵名字…" className="min-w-0 flex-1 rounded-full px-4 py-2 text-sm font-bold text-white outline-none"
              style={{ background: "rgba(20,38,92,.9)", border: "1px solid rgba(232,197,120,.6)" }} />
            <button type="button"aria-label="只看类人形精灵"aria-pressed={dexHumanoid} onClick={() => { setDexHumanoid(!dexHumanoid); setDexLimit(60); }}
              className="shrink-0 rounded-full px-3 py-2 text-xs font-black text-white shadow transition active:scale-95"
              style={{ background: dexHumanoid ? "linear-gradient(90deg,#7d3a56,#5d3a72)" : "rgba(20,38,92,.88)", border: "1px solid rgba(232,197,120,.6)" }}>
               类人形
            </button>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5"aria-label="按地区筛选">
            <FilterChip label="全部地区"active={dexRegion === -1} onClick={() => { setDexRegion(-1); setDexLimit(60); }} />
            {REGIONS.map((r, ri) => <FilterChip key={r.id} label={r.name} active={dexRegion === ri} onClick={() => { setDexRegion(ri); setDexLimit(60); }} />)}
            <FilterChip label="明星圣殿"active={dexRegion === 99} onClick={() => { setDexRegion(99); setDexLimit(60); }} />
            <FilterChip label={`合体精灵 ${FUSION_RECIPES.length}`} active={dexRegion === 98} onClick={() => { setDexRegion(98); setDexLimit(60); }} />
          </div>
          <p className="mt-2 text-center text-xs font-bold text-[#ffe9a8]" style={{ textShadow: "0 1px 6px rgba(0,0,0,.7)" }}>显示 {Math.min(dexLimit, dexList.length)}/{dexList.length} 只 · 点任意精灵看进化链/故事/栖息地，栖息地可在地图定位</p>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {dexList.slice(0, dexLimit).map((sp) => {
              const caught = caughtSet.has(sp.id);
              const seen = seenSet.has(sp.id);
              return (
                <button key={sp.id} type="button"aria-label={`图鉴${sp.name}${caught ? "，已收集" : seen ? "，已遇见未捕捉" : "，未遇见"}`}
                  onClick={() => onDex(sp.id)}
                  className="cv-auto relative rounded-3xl p-2 text-center shadow transition active:scale-95"
                  style={{ background: "linear-gradient(165deg,rgba(38,44,102,.96),rgba(16,20,52,.96))", border: `1px solid ${caught ? ELEMENTS[sp.el].color : "rgba(232,197,120,.4)"}`, boxShadow: caught ? `0 10px 24px rgba(0,0,0,.45), 0 0 14px ${ELEMENTS[sp.el].color}55` : "0 8px 20px rgba(0,0,0,.4)" }}>
                  <span className="absolute left-1.5 top-1.5 text-[10px] font-black text-[#b8a888]">#{String(sp.id).padStart(3, "0")}</span>
                  {sp.superForm && <span className="absolute right-1.5 top-1.5 rounded-full bg-gradient-to-r from-[#ff8a65] to-[#ba68c8] px-1.5 py-0.5 text-[10px] font-black text-white">{sp.id >= 10000 ? "合体" : sp.stageLabel === "究极形态" ? "究极" : "超级"}</span>}
                  {shinySet.has(sp.id) && <span className="absolute bottom-1.5 right-1.5 text-[11px]"title="已收集异色">异色</span>}
                  <div className="flex justify-center" style={{ opacity: caught ? 1 : seen ? 0.75 : 1, filter: caught ? undefined : seen ? "grayscale(.45)" : undefined }}>
                    <SpiritArt sp={sp} size={66} silhouette={!caught && !seen} />
                  </div>
                  <div className="truncate text-[13px] font-black text-[#2b2440]">{caught || seen ? sp.name : "？？？"}</div>
                  <div className="flex flex-wrap items-center justify-center gap-1"><ElBadge el={sp.el} small /><ProfBadge chainId={sp.chainId} small /></div>
                  <div className="mt-0.5 text-[10px] font-bold text-[#8a7a55]">{caught ? "✓ 已收集" : seen ? "遇见过" : `出没：${habitatName(sp)}`}</div>
                </button>
              );
            })}
          </div>
          {dexList.length > dexLimit && (<>
            <div ref={dexSentinelRef} aria-hidden className="h-2" />
            <button type="button"aria-label="显示更多图鉴精灵" onClick={() => setDexLimit(dexLimit + 60)}
              className="btn-primary mx-auto mt-3 block">显示更多（还剩 {dexList.length - dexLimit} 只）</button>
          </>)}
          {dexList.length === 0 && <p className="py-10 text-center font-black text-[#ffe9a8]">这个筛选下没有精灵，换个条件看看。</p>}
        </>
      )}
    </div>
  );
}

function FilterChip({ label, active, color, onClick }: { label: string; active: boolean; color?: string; onClick: () => void }) {
  return (
    <button type="button"aria-label={`筛选${label}`} aria-pressed={active} onClick={onClick}
      className="rounded-lg px-3 py-1.5 text-xs font-bold transition active:scale-95"
      style={{ background: active ? `linear-gradient(180deg,${color ?? "#d8b26a"},${color ?? "#b9822e"})` : "rgba(24,28,64,.72)", color: active ? "#2e2308" : "#c9c2e0", border: `1px solid ${active ? "rgba(255,240,205,.7)" : "rgba(216,178,106,.35)"}` }}>
      {label}
    </button>
  );
}

function DexChain({ speciesId, game, onClose, onGoHabitat }: { speciesId: number; game: GameState; onClose: () => void; onGoHabitat: (regionIndex: number | null) => void }) {
  const sp = speciesById(speciesId);
  const chain = chainOf(sp);
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center"role="dialog"aria-modal="true"aria-label={`${sp.name}进化链`}>
      <div className="anim-slide-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] p-5 pb-safe sm:rounded-[28px]" style={panelStyle}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-[#2b2440]">{sp.id >= 10000 ? `合体精灵 · ${sp.name}` : `${ELEMENTS[sp.el].label}系进化链 · ${PROFESSION_INFO[professionOf(sp.chainId)].name}`}</h2>
          <button type="button"aria-label="关闭进化链" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3ecdc] text-lg font-black text-[#8a7a55] active:scale-95">✕</button>
        </div>
        <p className="mt-1 text-xs font-bold text-[#8a7a55]">{sp.id >= 10000 ? `${fusionRecipeOfSpecies(sp.id)?.size === 3 ? "三" : "双"}精灵合体诞生 · 独立立绘 · 合体祭坛配方可查` : `本链共 ${chain.length} 阶段${STAGE_ART_CHAINS.has(sp.chainId) ? " · 每阶段独立立绘" : " · 阶段立绘分批补图中（暂共用一图）"}`}</p>
        {STAR_BG[sp.chainId] && (
          <div className="relative mt-2 overflow-hidden rounded-3xl" style={{ border: "1px solid rgba(216,178,106,.55)" }}>
            <img src={STAR_BG[sp.chainId]!.img} alt={`${sp.name}的专属背景：${STAR_BG[sp.chainId]!.place}`} className="block h-36 w-full object-cover" />
            <span className="absolute bottom-2 left-2 rounded-full px-2.5 py-1 text-[11px] font-black text-white shadow-lg" style={{ background: "linear-gradient(90deg,rgba(122,84,16,.92),rgba(58,42,8,.92))", border: "1px solid rgba(232,197,120,.75)" }}> 专属背景 · {STAR_BG[sp.chainId]!.place}</span>
          </div>
        )}
        <div className={`mt-2 grid gap-1.5 ${chain.length <= 2 ? "grid-cols-2" : chain.length === 3 ? "grid-cols-3" : chain.length === 4 ? "grid-cols-2" : "grid-cols-3"}`}>
          {chain.map((c) => {
            const caught = game.dexCaught.includes(c.id);
            const seen = game.dexSeen.includes(c.id);
            const st = statsAt(c, 50);
            const stageIcon = c.stageLabel === "幼年期" ? "" : c.stageLabel === "成长期" ? "" : c.stageLabel === "超级进化" ? "" : c.stageLabel === "究极形态" ? "" : "";
            return (
              <div key={c.id} className="relative rounded-3xl p-2 text-center shadow-inner" style={{ background: "linear-gradient(165deg,rgba(44,50,112,.95),rgba(18,22,56,.95))", border: c.id === speciesId ? `3px solid ${ELEMENTS[c.el].color}` : "3px solid rgba(232,197,120,.35)" }}>
                <div className="flex justify-center" style={{ opacity: caught ? 1 : seen ? 0.8 : 1, filter: caught ? undefined : seen ? "grayscale(.45)" : undefined }}>
                  <SpiritArt sp={c} size={chain.length <= 3 ? (c.isFinal ? 92 : 78) : 72} variant="full"silhouette={!caught && !seen} />
                </div>
                <div className="text-[13px] font-black leading-tight text-[#2b2440]">{caught || seen ? (c.superForm ? titledName(c) : c.name) : "？？？"}</div>
                <div className="text-[10px] font-black" style={{ color: c.superForm ? "#c2185b" : "#8a7a55" }}>{stageIcon} {c.stageLabel}</div>
                <Stars n={c.rarity} />
                <div className="mt-1 text-[10px] font-bold leading-relaxed text-[#6f6a85]">
                  Lv.100战力 {fmtN(powerOf(c, 100))}<br />生命 {fmtN(st.maxHp)} · 攻击 {fmtN(st.atk)}<br />防御 {fmtN(st.def)} · 速度 {fmtN(st.spd)}
                </div>
                {c.evolvesTo && c.evoLevel && (
                  <div className="mt-1 text-[10px] font-black text-[#b07908]">→ Lv.{c.evoLevel}{speciesById(c.evolvesTo).superForm ? " + 进化石" : ""} 进化</div>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-3 rounded-3xl bg-white/75 p-4 shadow-inner">
          <h3 className="text-sm font-black text-[#2b2440]">{sp.name}的故事 <span className="ml-1 text-xs font-bold text-[#b07908]">{PERSONALITY[sp.chainId] ?? `${ELEMENTS[sp.el].label}系${sp.humanoid ? "类人形" : ""}精灵`}</span></h3>
          {game.dexCaught.includes(sp.id)
            ? <p className="mt-1.5 text-sm font-bold leading-relaxed text-[#5b5570]">{storyOf(sp.id)}</p>
            : <p className="mt-1.5 text-sm font-bold leading-relaxed text-[#8a7a55]">收集到{sp.name}后解锁它的故事。{sp.superForm ? `${sp.stageLabel}的故事，藏在觉醒的那一刻。` : `它出没于「${habitatName(sp)}」，去遇见它吧。`}</p>}
          {(() => { const b = bondOfChain(sp.chainId); if (!b) return null;
            const got = b.chains.filter((c) => game.dexCaught.some((id) => speciesById(id).chainId === c)).length;
            return <p className="mt-2 text-xs font-black text-[#8e44ad]"><StatusIcon kind="bond" size={16} /> 羁绊组「{b.name}」成员 {got}/{b.chains.length} 已收集 · 同组上阵属性加成</p>; })()}
        </div>
        <div className="mt-3 space-y-1.5">
          {sp.skills.map((skill, i) => (
            <div key={skill} className="flex items-center gap-2 rounded-2xl bg-white/70 px-3 py-2 shadow-inner">
              <span className="text-lg" aria-hidden>{["", "", ""][i]}</span>
              <span className="flex-1 text-sm font-black text-[#2b2440]">【{skill}】<span className="ml-1 text-xs font-bold text-[#6f6a85]">{i === 0 ? "普通攻击" : i === 1 ? MECHANIC_INFO[mechanicOf(sp.chainId)].active : sp.superForm ? "超级专属超杀技 · 全体大伤害" : "大招 · 蓄满气势释放"}</span></span>
              <span className="shrink-0 text-xs font-bold text-[#8a7a55]">{["初始解锁", "Lv.10 解锁", sp.superForm ? "超杀技" : "蓄能释放"][i]}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 rounded-2xl bg-[#f3e5f5] px-4 py-2.5 text-sm font-bold text-[#6a1b9a]">
           专属特性【{MECHANIC_INFO[mechanicOf(sp.chainId)].name}】：{MECHANIC_INFO[mechanicOf(sp.chainId)].passive}
        </div>
        {(() => { const hero = heroSkillOf(sp.chainId); if (!hero) return (
          <div className="mt-2 rounded-2xl bg-[#f3ecdc] px-4 py-2.5 text-sm font-bold text-[#8a7a55]">英雄技：史诗/传说稀有度与明星精灵超级进化后解锁，本精灵暂无。</div> );
          return (
          <div className="mt-2 rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-lg" style={{ background: "linear-gradient(150deg,#6a4a08,#3a2a08)", border: "1px solid #ffd54f" }}>
             英雄技【{hero.name}】{hero.isStar ? " · 明星专属" : ""}（超级进化解锁）<br />
            <span className="text-[#ffe9a8]">触发条件：{hero.condLabel}</span><br />
            基础效果：{hero.baseDesc}<br />
            领袖效果：{hero.leaderDesc}
          </div> ); })()}
        {(() => { const recipe = fusionRecipeOfSpecies(sp.id); if (!recipe) return null;
          const members = recipe.members.map((c) => SPECIES.find((x) => x.chainId === c && x.isFinal)!);
          return (
            <div className="mt-3 rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-lg" style={{ background: "linear-gradient(150deg,#4a1a6e,#241040)", border: "1px solid #ba68c8" }}>
               合体配方（{recipe.size === 3 ? "三精灵合体" : "双精灵合体"}）：{members.map((m) => m.name).join(" ＋ ")} → {sp.name}<br />
              <span className="text-[#e1bee7]">材料需终局形态 + Lv.{recipe.levelNeed} + 进化石×{recipe.stoneCost}，在城镇「合体祭坛」合体（消耗材料精灵）。</span>
            </div> ); })()}
        {combosOfChain(sp.chainId).length > 0 && (
          <div className="mt-3 rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-lg" style={{ background: "linear-gradient(150deg,#6e1a4a,#2c1030)", border: "1px solid #ff9ecb" }}>
             参与合体技（共同上阵触发）：
            <div className="mt-1.5 space-y-1">
              {combosOfChain(sp.chainId).slice(0, 8).map((def) => (
                <div key={def.id} className="text-[13px] text-[#ffd3e4]">
                  {def.size === 5 ? "五人" : def.size === 3 ? "三人" : "双人"}【{def.name}】搭档：{def.chains!.filter((c) => c !== sp.chainId).map((c) => SPECIES.find((x) => x.chainId === c && x.isFinal)?.name).join("、")}（气势各满{def.charge}）
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="mt-3 rounded-2xl bg-[#e6f9e0] px-4 py-3 text-sm font-bold text-[#2b5a3b]">
           获得方式（难度{"★".repeat(sp.rarity >= 5 ? (STAR_CHAINS.includes(sp.chainId) ? 5 : 5) : sp.rarity)}）：{sp.id >= 10000 ? `合体精灵：集齐配方材料（终局形态+Lv.${fusionRecipeOfSpecies(sp.id)?.levelNeed}+进化石×${fusionRecipeOfSpecies(sp.id)?.stoneCost}），在城镇「合体祭坛」合体诞生（野外遇不到）` : sp.stage > 0 && (sp.superForm || sp.isFinal) ? `由${chain[sp.stage - 1]!.name}在 Lv.${chain[sp.stage - 1]!.evoLevel} ${sp.superForm ? "使用进化石" : ""}进化为${sp.stageLabel}（野外遇不到）` + (sp.isFinal && BRANCH_CHAINS.includes(sp.chainId) ? "；本链可分支进化（A原系 / B异化转系）" : "") : STAR_CHAINS.includes(sp.chainId) ? "明星殿堂专属挑战（三档逐级，明星最难），战胜守护者赢得幼年形态，再逐阶进化（野外遇不到）" : sp.rarity >= 5 ? `传说：不在普通野外出现。在「${habitatName(sp)}」打Boss/连锁探索集齐${LEGEND_SHARDS_NEED}枚传说碎片召唤传说试炼，打赢收服幼年形态后逐阶进化；连锁≥15时野外0.5%偶遇（捕捉率极低，失败可能逃跑留线索）` : sp.rarity === 4 ? `史诗：主要靠「${habitatName(sp)}」Boss/副本与低概率野外遇敌，捕捉基础率25%，打残血+上状态+高级球` : sp.stage === 1 ? `在「${habitatName(sp)}」稀有出现可捕捉，或由${chain[0]!.name} Lv.${chain[0]!.evoLevel} 进化` : `在「${habitatName(sp)}」野外战斗胜利后捕捉`}
          <br />稀有度：{RARITY_LABEL[sp.rarity]} {"★".repeat(sp.rarity)} · {sp.humanoid ? "类人形 · " : ""}{game.dexCaught.includes(sp.id) ? "✓ 已收集" : "尚未收集"}
          {exclusiveOf(sp.chainId) && <><br />专属获取：{exclusiveOf(sp.chainId)!.source}——{exclusiveOf(sp.chainId)!.how}（碎片 {game.legendShards[`excl-${sp.chainId}`] ?? 0}/5）</>}
          <br />栖息地：{exclusiveOf(sp.chainId) ? exclusiveOf(sp.chainId)!.source : habitatName(sp)}
          {sp.id < 10000 && <button type="button"aria-label={STAR_CHAINS.includes(sp.chainId) ? "前往明星圣殿挑战" : `前往栖息地${habitatName(sp)}`}
            onClick={() => onGoHabitat(STAR_CHAINS.includes(sp.chainId) ? null : sp.habitat)}
            className="mt-2 block w-full rounded-full py-2 text-sm font-black text-white transition active:scale-95"
            style={{ background: "linear-gradient(90deg,#2f5d43,#3f7d55)", boxShadow: "0 8px 20px rgba(3,5,20,.4)" }}>
             前往{STAR_CHAINS.includes(sp.chainId) ? "明星圣殿" : `栖息地「${habitatName(sp)}」`} →
          </button>}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 精灵养成详情 ---------------- */
function SpiritDetail({ owned, game, update, showToast, onClose, onEvolve, goTeam, onBattle }: {
  owned: Owned; game: GameState; update: (fn: (g: GameState) => GameState) => void;
  showToast: (m: string) => void; onClose: () => void; onEvolve: (branch?: "A" | "B") => void; goTeam: () => void;
  onBattle: (stage: Stage & { poolIds?: number[] }) => void;
}) {
  const sp = speciesById(owned.speciesId);
  const st = ownedStats(owned);
  const power = ownedPower(owned);
  const inTeam = game.team.includes(owned.uid);
  const isStar = STAR_CHAIN_IDS.has(sp.chainId);
  const starCost = 5 * (owned.star + 1) * (isStar ? 2 : 1);
  const feed = () => {
    if (game.bag.candy <= 0) { showToast("经验糖果用完了，去城镇商店买，或打关卡掉落。"); return; }
    if (owned.level >= levelCapOf(owned)) { showToast(`${sp.name} 已经满级 Lv.${levelCapOf(owned)} 了！${owned.saint ? "" : "100级后去地图「圣阶祭坛」用通圣石晋升圣阶到150级。"}`); return; }
    const res = gainExp(owned, 70);
    update((g) => ({ ...g, bag: { ...g.bag, candy: g.bag.candy - 1 }, owned: g.owned.map((o) => o.uid === owned.uid ? res.owned : o) }));
    showToast(res.leveled > 0 ? ` ${sp.name} 升到 Lv.${res.owned.level}！战力 ${fmtN(powerOf(sp, res.owned.level, owned.star))}` : `${sp.name} 获得 70 经验（${res.owned.exp}/${expNeedFor(owned, res.owned.level)}）`);
  };
  const starUp = () => {
    if (owned.star >= 5) { showToast(`${sp.name} 已经 5 星满星了！`); return; }
    if (game.bag.shards < starCost) { showToast(`升星需要 ${starCost} 个碎片（现有 ${game.bag.shards}）。把重复精灵转化成碎片吧！`); return; }
    update((g) => ({ ...g, bag: { ...g.bag, shards: g.bag.shards - starCost }, owned: g.owned.map((o) => o.uid === owned.uid ? { ...o, star: o.star + 1 } : o) }));
    showToast(` ${sp.name} 升到 ${owned.star + 1} 星！战力 ${fmtN(power)} → ${fmtN(powerOf(sp, owned.level, owned.star + 1))}`);
  };
  const inBackpack = game.backpack.includes(owned.uid);
  const isLocked = game.locked.includes(owned.uid);
  const convert = () => {
    if (inTeam) { showToast("上阵中的精灵不能转化，先去布阵下阵。"); return; }
    if (isLocked) { showToast("已锁定收藏的精灵不能转化，先取消锁定。"); return; }
    if (inBackpack) { showToast("背包中的精灵不能转化，先移回家园仓库。"); return; }
    const gain = sp.rarity * 3 + sp.stage * 4;
    update((g) => ({ ...g, owned: g.owned.filter((o) => o.uid !== owned.uid), bag: { ...g.bag, shards: g.bag.shards + gain } }));
    showToast(`${sp.name} 转化成了 ${gain} 个升星碎片`);
    onClose();
  };
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center"role="dialog"aria-modal="true"aria-label={`${sp.name}养成`}>
      <div className="anim-slide-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] p-5 pb-safe sm:rounded-[28px]" style={panelStyle}>
        <div className="flex items-start gap-3">
          <div className="anim-bob shrink-0 rounded-3xl p-1" style={{ background: `radial-gradient(circle at 50% 40%, ${ELEMENTS[sp.el].color}66, rgba(16,20,52,.9))` }}>
            <SpiritArt sp={sp} size={154} variant="full" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="text-2xl font-black text-[#2b2440]">{displayName(owned)}</h2>
              {sp.superForm && <span className="rounded-full bg-gradient-to-r from-[#ff8a65] to-[#ba68c8] px-2 py-0.5 text-[11px] font-black text-white">超级进化</span>}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <ElBadge el={sp.el} /><Stars n={sp.rarity} />
              <ProfBadge chainId={sp.chainId} /><span className="text-xs font-black text-[#8a7a55]">{RARITY_LABEL[sp.rarity]} · {sp.role} · {PROFESSION_INFO[professionOf(sp.chainId)].desc}</span>
            </div>
            <div className="mt-2 text-sm font-black text-[#2b2440]">Lv.{owned.level} <span className="text-[#8a7a55]">/ 50</span>{owned.star > 0 && <span style={{ color: "#f5a301" }}> {"★".repeat(owned.star)}</span>}</div>
            <div className="mt-1 flex items-center gap-2">
              <div className="flex-1"><HpBar hp={owned.exp} max={expNeedFor(owned, owned.level)} h={8} /></div>
              <span className="text-[11px] font-bold text-[#8a7a55]">{owned.level >= levelCapOf(owned) ? "MAX" : `${owned.exp}/${expNeedFor(owned, owned.level)}`}</span>
            </div>
            <div className="mt-1.5 text-lg font-black text-[#e8590c]">战力 {fmtN(power)}</div>
            {isStar && <div className="mt-0.5 text-xs font-black text-[#b07908]"> {STAR_TIER_NAME[starTierOf(sp.chainId)]}明星 · 成长难度：极难（升级经验×2、升星/灵纹消耗×2、进化需好感+专属试炼；养满对标传奇上位）</div>}
            <div className="mt-0.5 text-xs font-black text-[#6a1b9a]">性格【{natureOf(owned).name}】{natureOf(owned).desc} · 个体值 {owned.iv ?? 15}/31（{ivGrade(owned.iv ?? 15)}）{owned.branch === "B" ? ` · 异化分支·${ELEMENTS[branchElOf(owned)].label}系` : owned.branch === "A" ? " · 原生分支" : ""}{owned.fusion !== undefined ? " · 融合体+25%" : ""}{owned.shiny ? " · 异色" : ""}</div>
          </div>
          <button type="button"aria-label="关闭精灵详情" onClick={onClose} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f3ecdc] text-lg font-black text-[#8a7a55] active:scale-95">✕</button>
        </div>


        <div className="mt-3 rounded-3xl bg-white/70 p-3 shadow-inner">
          <div className="flex items-center justify-between text-sm font-black">
            <span>好感度 {owned.affection}/100{owned.affection >= 60 ? " · 称号「形影不离」" : owned.affection >= 30 ? " · 故事后续已解锁" : ""}</span>
            <span className="text-[#e8c578]">礼物×{game.bag.gift}</span>
          </div>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-black/40"><div className="h-full rounded-full" style={{ width: `${owned.affection}%`, background: "linear-gradient(90deg,#b06a84,#8c4a63)" }} /></div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn-soft"disabled={game.bag.gift <= 0} onClick={() => { update((g) => ({ ...g, bag: { ...g.bag, gift: g.bag.gift - 1 }, owned: g.owned.map((o) => o.uid === owned.uid ? { ...o, affection: Math.min(100, o.affection + 10) } : o) })); showToast(` ${sp.name}开心地收下了礼物，好感+10`); }}>送礼物（好感+10）</button>
            <button type="button" className="btn-soft" onClick={() => { update((g) => ({ ...g, followUid: owned.uid })); showToast(` ${sp.name}开始跟随你，在主页陪伴展示`); }}>{game.followUid === owned.uid ? "跟随中" : "设为跟随"}</button>
            {owned.saint ? (
              <span className="btn-soft"aria-label="已晋升圣阶"> 圣阶 · 上限150 · 克制所有非圣阶</span>
            ) : owned.level >= 100 ? (
<button type="button" className="btn-primary"aria-label={`${sp.name}已满100级，晋升圣阶需前往地图圣阶祭坛举行仪式，现有通圣石${game.bag.saintStone}枚`}
                onClick={() => showToast("晋升圣阶必须去地图上的「圣阶祭坛」举行仪式，背包里不能直接使用通圣石。打开大地图，点圣阶祭坛节点。")}>
                 晋升圣阶：去地图·圣阶祭坛（通圣石×1 · 现有{game.bag.saintStone}）</button>
            ) : (
              <span className="btn-soft"aria-label="圣阶晋升条件"> Lv.100 + 通圣石晋升圣阶（上限150）</span>
            )}
          </div>
          {owned.affection >= 30 && <p className="mt-2 rounded-2xl bg-[#fff0f6] px-3 py-2 text-sm leading-6">故事后续：成为伙伴后，{sp.name}把最信任的位置留给了你。夜里它靠在你身边，讲起故乡的风和月亮——那些没写进图鉴的话，只说给你一个人听。</p>}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {([["atk", "力量天赋", "攻击+12%"], ["def", "坚韧天赋", "防御+14%"], ["spd", "疾风天赋", "速度+15%"]] as const).map(([t, label, desc]) => (
              <button key={t} type="button" className={owned.talent === t ? "btn-primary !px-2 text-sm" : "btn-soft !px-2 text-sm"}
                onClick={() => { update((g) => ({ ...g, owned: g.owned.map((o) => o.uid === owned.uid ? { ...o, talent: t } : o) })); showToast(` ${sp.name}觉醒${label}（${desc}）`); }}>
                {label}<br /><span className="text-xs opacity-80">{desc}</span>
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="font-black">灵纹 Lv.{owned.rune}/5 · 全属性+{owned.rune * 4}%</span>
            <button type="button" className="btn-soft"disabled={owned.rune >= 5 || game.bag.shards < (isStar ? 6 : 3)}
              onClick={() => { const cost = isStar ? 6 : 3; update((g) => ({ ...g, bag: { ...g.bag, shards: g.bag.shards - cost }, owned: g.owned.map((o) => o.uid === owned.uid ? { ...o, rune: o.rune + 1 } : o) })); showToast("灵纹强化成功，战力提升！"); }}>强化（{isStar ? 6 : 3}碎片）</button>
            <button type="button" className="btn-soft" onClick={() => {
              const refundShards = owned.star * 5 + owned.rune * 3;
              const refundCandy = Math.max(0, Math.floor((owned.level - 5) / 2));
              update((g) => ({ ...g, bag: { ...g.bag, shards: g.bag.shards + refundShards, candy: g.bag.candy + refundCandy }, owned: g.owned.map((o) => o.uid === owned.uid ? { ...o, level: 5, exp: 0, star: 0, talent: null, rune: 0 } : o) }));
              showToast(`已重置${sp.name}：回收${refundShards}碎片、${refundCandy}糖果`);
            }}>一键重置回收</button>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 text-center">
          {[[` ${fmtN(st.maxHp)}`, "生命"], [` ${fmtN(st.atk)}`, "攻击"], [` ${fmtN(st.def)}`, "防御"], [` ${fmtN(st.spd)}`, "速度"]].map(([v, l]) => (
            <div key={l} className="rounded-2xl bg-white/70 py-2 shadow-inner">
              <div className="text-sm font-black text-[#2b2440]">{v}</div>
              <div className="text-[11px] font-bold text-[#8a7a55]">{l}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 rounded-3xl bg-white/75 p-4 shadow-inner">
          <h3 className="text-sm font-black text-[#2b2440]">{sp.name}的故事 <span className="ml-1 text-xs font-bold text-[#b07908]">{PERSONALITY[sp.chainId]}</span></h3>
          {game.dexCaught.includes(sp.id)
            ? <p className="mt-1.5 text-sm font-bold leading-relaxed text-[#5b5570]">{storyOf(sp.id)}</p>
            : <p className="mt-1.5 text-sm font-bold leading-relaxed text-[#8a7a55]">收集到{sp.name}后解锁它的故事。{sp.superForm ? `${sp.stageLabel}的故事，藏在觉醒的那一刻。` : `它出没于「${habitatName(sp)}」，去遇见它吧。`}</p>}
          {(() => { const b = bondOfChain(sp.chainId); if (!b) return null;
            const got = b.chains.filter((c) => game.dexCaught.some((id) => speciesById(id).chainId === c)).length;
            return <p className="mt-2 text-xs font-black text-[#8e44ad]"><StatusIcon kind="bond" size={16} /> 羁绊组「{b.name}」成员 {got}/{b.chains.length} 已收集 · 同组上阵属性加成</p>; })()}
        </div>

        <p className="mt-3 rounded-2xl bg-[#ede7f6] px-3 py-2 text-xs font-black leading-5 text-[#4527a0]">
           特性【{MECHANIC_INFO[mechanicOf(sp.chainId)].name}】：{MECHANIC_INFO[mechanicOf(sp.chainId)].passive}（战斗中真实生效）
        </p>
        <div className="mt-3 space-y-1.5">
          {sp.skills.map((skill, i) => {
            const unlocked = i === 0 || (i === 1 && owned.level >= 10) || i === 2;
            return (
              <div key={skill} className="flex items-center gap-2 rounded-2xl px-3 py-2 shadow-inner" style={{ background: unlocked ? "#fff" : "#f3ecdc", opacity: unlocked ? 1 : 0.65 }}>
                <span className="text-lg" aria-hidden>{["", "", ""][i]}</span>
                <span className="flex-1 text-sm font-black text-[#2b2440]">【{skill}】<span className="ml-1 text-xs font-bold text-[#6f6a85]">{i === 0 ? "普通攻击" : i === 1 ? MECHANIC_INFO[mechanicOf(sp.chainId)].active : sp.superForm ? "超杀技 · 全屏演出" : "大招"}</span></span>
                <span className="text-xs font-bold text-[#8a7a55]">{i === 1 && owned.level < 10 ? "Lv.10 解锁" : i === 2 ? "蓄满能量释放" : "已解锁"}</span>
              </div>
            );
          })}
        </div>

        {sp.evolvesTo && sp.evoLevel && (
          <div className="mt-3 rounded-2xl px-4 py-3" style={{ background: owned.level >= sp.evoLevel ? "#fff0d2" : "#f3ecdc", border: `1px solid ${owned.level >= sp.evoLevel ? "#ffd166" : "#e8ddc8"}` }}>
            <div className="flex items-center gap-2">
              <SpiritArt sp={speciesById(sp.evolvesTo)} size={52} />
              <div className="flex-1">
                <div className="text-sm font-black text-[#2b2440]">{speciesById(sp.evolvesTo).superForm ? "" : ""} 进化为{speciesById(sp.evolvesTo).stageLabel} → {speciesById(sp.evolvesTo).name}</div>
                <div className="text-xs font-bold text-[#6f6a85]">
                  条件：Lv.{sp.evoLevel}{speciesById(sp.evolvesTo).superForm ? ` + 进化石 ×1（现有 ${game.bag.stone}）` : ""}{isStar ? ` + 好感 ≥${[0, 40, 55, 70, 85][speciesById(sp.evolvesTo).stage]}（当前 ${owned.affection}）+ 专属试炼${game.evoTrial.includes(`${sp.chainId}-${sp.stage}`) ? " ✓已通过" : "（未通过）"}` : ""} · 战力 {fmtN(power)} → {fmtN(powerOf(speciesById(sp.evolvesTo), owned.level, owned.star))}
                </div>
              </div>
            </div>
            {isStar && !game.evoTrial.includes(`${sp.chainId}-${sp.stage}`) && (
              <button type="button"aria-label={`挑战${sp.name}明星进化试炼`}
                onClick={() => onBattle({ id: `evotrial-${sp.chainId}-${sp.stage}`, region: REGIONS[16]!, regionIndex: 16, index: 2, globalIndex: 99, name: `明星进化试炼 · ${sp.name}`, isBoss: true, level: (sp.evoLevel ?? 16) + 4, teamSize: 4, energy: 0, recommendPower: ((sp.evoLevel ?? 16) + 4) * 4 * 22,
                  poolIds: [sp.chainId * 3 + 3, ...SPECIES.filter((x) => x.stage === 1 && x.el === sp.el && x.rarity >= 3 && !STAR_CHAIN_IDS.has(x.chainId)).slice(0, 3).map((x) => x.id)] })}
                className="mt-2 w-full rounded-2xl py-2.5 text-sm font-black text-white transition active:scale-95"
                style={{ background: "linear-gradient(90deg,#5e35b1,#00838f)", boxShadow: "0 4px 0 rgba(60,30,120,.5)" }}>
                 明星进化试炼（Lv.{sp.evoLevel + 4} · 打赢解锁进化）
              </button>
            )}
            {speciesById(sp.evolvesTo).isFinal && BRANCH_CHAINS.includes(sp.chainId) && owned.level >= sp.evoLevel ? (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button type="button"aria-label={`分支A原生超级进化${sp.name}`} onClick={() => onEvolve("A")} className="rounded-2xl py-3 text-sm font-black text-white transition active:scale-95" style={{ background: "linear-gradient(90deg,#9c6a4a,#6d4a86)" }}>
                   分支A · 原生<br /><span className="text-xs opacity-85">{ELEMENTS[sp.el].label}系 · 均衡成长</span>
                </button>
                <button type="button"aria-label={`分支B异化超级进化${sp.name}`} onClick={() => onEvolve("B")} className="rounded-2xl py-3 text-sm font-black text-white transition active:scale-95" style={{ background: "linear-gradient(90deg,#55497d,#9c4a68)" }}>
                   分支B · 异化<br /><span className="text-xs opacity-85">转{ELEMENTS[ELEMENT_IDS[(ELEMENT_IDS.indexOf(sp.el) + 1) % ELEMENT_IDS.length]!].label}系 · 攻速+8% 防-5%</span>
                </button>
              </div>
            ) : (
            <button type="button"aria-label={`进化${sp.name}为${speciesById(sp.evolvesTo).stageLabel}`}
              onClick={() => onEvolve()} disabled={owned.level < sp.evoLevel}
              className="anim-glow mt-2 w-full rounded-2xl py-3 text-base font-black text-white transition active:scale-95 disabled:opacity-45"
              style={{ background: "linear-gradient(90deg,#9c6a4a,#6d4a86)", boxShadow: "0 8px 20px rgba(3,5,20,.4)" }}>
              {owned.level >= sp.evoLevel ? `${speciesById(sp.evolvesTo).superForm ? "" : ""} 进化为${speciesById(sp.evolvesTo).stageLabel}！` : `还差 ${sp.evoLevel - owned.level} 级`}
            </button>
            )}
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          <BigButton color="#58c96b"ariaLabel={`喂${sp.name}经验糖果`} onClick={feed}>喂糖果 (×{game.bag.candy})</BigButton>
          <BigButton color="#f5a301"ariaLabel={`给${sp.name}升星`} onClick={starUp}>升星 ({game.bag.shards}/{starCost}碎片)</BigButton>
          {inTeam
            ? <BigButton color="#2fb9e8"ariaLabel="去布阵调整" onClick={goTeam}>已上阵 · 去布阵</BigButton>
            : inBackpack
            ? <BigButton color="#2fb9e8"ariaLabel={`将${sp.name}加入阵容`} onClick={() => {
                if (game.team.filter(Boolean).length >= 5 || !game.team.includes(null)) { showToast("阵容已上阵 5 只，去布阵页替换吧！"); goTeam(); return; }
                update((g) => { const team = [...g.team]; team[team.indexOf(null)] = owned.uid; return { ...g, team }; });
                showToast(`${sp.name} 加入阵容！`);
              }}>加入阵容</BigButton>
            : <BigButton color="#2e9e5b"ariaLabel={`将${sp.name}从仓库放入背包`} onClick={() => {
                if (game.backpack.length >= game.backpackCap) { showToast(`背包已满（${game.backpack.length}/${effCap(game)}），先移回仓库几只或扩容。`); return; }
                update((g) => ({ ...g, backpack: [...g.backpack, owned.uid] }));
                showToast(` ${sp.name} 已放入背包，可以上阵了！`);
              }}>放入背包（{game.backpack.length}/{game.backpackCap}）</BigButton>}
          <BigButton color="#9aa3b8"ariaLabel={`将${sp.name}转化成碎片`} onClick={convert}>转化碎片</BigButton>
          <BigButton color="#5b4a8a"ariaLabel={`${isLocked ? "取消锁定" : "锁定收藏"}${sp.name}`} onClick={() => {
            update((g) => ({ ...g, locked: isLocked ? g.locked.filter((u) => u !== owned.uid) : [...g.locked, owned.uid] }));
            showToast(isLocked ? ` ${sp.name} 已取消锁定` : ` ${sp.name} 已锁定收藏`);
          }}>{isLocked ? "已锁定收藏" : "锁定收藏"}</BigButton>
          {inBackpack && !inTeam && (
            <BigButton color="#b07908"ariaLabel={`将${sp.name}移回家园仓库`} onClick={() => {
              update((g) => ({ ...g, backpack: g.backpack.filter((u) => u !== owned.uid) }));
              showToast(` ${sp.name} 已移回家园仓库`);
            }}>移回仓库</BigButton>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 城镇：任务/商店/背包 ---------------- */


/* ---------------- 竞技场 v1.5.8：七段位 · 初始人数青铜1000递减至王者100 · 两两淘汰轮空 · 对阵分页+观战摘要 · 冠军进阶 · 赛季累加奖励 ---------------- */
interface ArenaEntrant { name: string; level: number; power: number; me?: boolean; bye?: boolean }
interface ArenaMatch { a: string; b: string; w: string }
/** 已赛轮次只存观战摘要（总场次/我的对阵/晋级强者/轮空者），千人对阵不全量存档、不全量渲染。 */
interface ArenaRoundSummary {
  round: number; label: string; total: number;
  my: ArenaMatch | null; top: string[]; bye: string | null;
}
interface ArenaBracket {
  tier: number; round: number; alive: ArenaEntrant[]; total?: number;
  history: ArenaRoundSummary[];
  done?: "champion" | "out"; reviveUsed?: boolean; reviveOpp?: ArenaEntrant | null;
}
interface ArenaState {
  tier: number; coins: number; streak: number; bestStreak: number; wins: number; champs: number;
  season: string; seasonTier: number; pending: { season: string; tier: number } | null;
  bracket: ArenaBracket | null; reports: string[]; attempts: number;
}
/* v1.5.6 竞技场难度整体提高：各段位对手等级/全属性倍率/开场气势/稀有度/AI 递增，
   黄金起克制阵容+职业布阵+英雄技+合体技，钻石起圣阶对手（星耀2只/王者全队圣阶），
   星耀/王者整团明星上阵。对手等级随玩家阵容动态上浮（封顶段位基准+14，练级仍可突破），
   轮次越深对手越强（决赛 +7级/+8.4%属性/+14气势）。数值经离线模拟校准：
   50级无脑明星团黄金决赛胜率≈56%、铂金决赛≈21%、钻石≈0%，整团羁绊/克制配队明显提升。 */
const ARENA_TIERS = [
  { name: "青铜", entrants: 1000, level: 14, dynOff: -14, statMult: 1.0, charge: 0, saint: 0, rarity: 2, color: "#c47b4a" },
  { name: "白银", entrants: 800, level: 25, dynOff: -9, statMult: 1.04, charge: 10, saint: 0, rarity: 3, color: "#c9d4e8" },
  { name: "黄金", entrants: 600, level: 38, dynOff: -4, statMult: 1.09, charge: 25, saint: 0, rarity: 3, color: "#ffd54f" },
  { name: "铂金", entrants: 450, level: 50, dynOff: 0, statMult: 1.14, charge: 40, saint: 0, rarity: 4, color: "#9fd8f7" },
  { name: "钻石", entrants: 300, level: 62, dynOff: 6, statMult: 1.19, charge: 55, saint: 1, rarity: 4, color: "#6ee7ff" },
  { name: "星耀", entrants: 200, level: 76, dynOff: 8, statMult: 1.08, charge: 65, saint: 2, rarity: 5, color: "#ffb74d" },
  { name: "王者", entrants: 100, level: 92, dynOff: 13, statMult: 1.12, charge: 80, saint: 5, rarity: 5, color: "#ce93d8" },
] as const;
const teamAvgLevelOf = (g: GameState) => {
  const team = g.team.map((u) => g.owned.find((o) => o.uid === u)).filter((o): o is Owned => !!o);
  return team.length ? Math.round(team.reduce((s, o) => s + o.level, 0) / team.length) : 5;
};
/** 对手段位基准等级：不低于段位下限，随玩家阵容上浮但封顶基准+14。 */
const arenaBaseLevel = (tier: number, teamAvg: number) =>
  Math.min(Math.max(ARENA_TIERS[tier]!.level, teamAvg + ARENA_TIERS[tier]!.dynOff), ARENA_TIERS[tier]!.level + 14);
/** 轮次加成等级：50强及以上0 → 决赛+7，属性同步 +1.2%/级、气势 +2/级（人数越少的高段位起步加成越高）。 */
const arenaRoundBonus = (alive: number) =>
  alive >= 50 ? 0 : alive >= 25 ? 1 : alive >= 13 ? 2 : alive >= 7 ? 3 : alive >= 4 ? 5 : 7;
const arenaDiffTags = (tier: number, alive: number): string[] => {
  const t = ARENA_TIERS[tier]!;
  const tags = [`全属性×${(t.statMult * (1 + arenaRoundBonus(alive) * 0.012)).toFixed(2)}`];
  if (t.charge > 0) tags.push(`开场气势${Math.min(100, t.charge + arenaRoundBonus(alive) * 2)}`);
  if (tier >= 2) tags.push("克制阵容", "职业布阵", "AI集火残血/治疗", "英雄技", tier >= 4 ? "五人合体技" : tier >= 3 ? "三人合体技" : "双人合体技");
  else if (tier >= 1) tags.push("职业布阵");
  if (t.saint > 0) tags.push(t.saint >= 5 ? "全队圣阶" : `圣阶对手×${t.saint + (alive <= 4 ? 1 : 0)}`);
  if (tier >= 5) tags.push("整团明星上阵");
  return tags;
};
/** 竞技场对手阵容：按玩家阵容系别克制选将 + 职业齐全 + 同系凑英雄技；
    钻石带明星 CP 对，星耀/王者整团明星（选克制玩家的那一团）。 */
function arenaTeamIds(g: GameState, tier: number, seed: number): number[] {
  const playerEls = g.team.map((u) => g.owned.find((o) => o.uid === u))
    .filter((o): o is Owned => !!o).map((o) => branchElOf(o));
  const counterScore = (el: ElementId) => playerEls.reduce((s, e) => s + elementMult(el, e), 0);
  const finalId = (chainId: number) => SPECIES.find((x) => x.chainId === chainId && x.isFinal)!.id;
  if (tier >= 5) {
    const groups = STAR_GROUPS.map((grp, gi) => ({
      gi, score: grp.chains.reduce((s, c) => s + counterScore(speciesById(finalId(c)).el), 0),
    })).sort((a, b) => b.score - a.score);
    const pick = groups[seed % 2 === 0 ? 0 : Math.min(1, groups.length - 1)]!;
    return STAR_GROUPS[pick.gi]!.chains.map(finalId);
  }
  const anchor = ELEMENT_IDS.map((el) => ({ el, s: counterScore(el) })).sort((a, b) => b.s - a.s)[0]!.el;
  const pool = SPECIES.filter((x) => x.isFinal && x.rarity >= ARENA_TIERS[tier]!.rarity && !STAR_CHAIN_IDS.has(x.chainId));
  const scored = pool.map((sp) => ({
    sp,
    score: counterScore(sp.el) * 1.6 + sp.rarity * 0.7
      + (tier >= 2 && sp.el === anchor ? 1.4 : 0)
      + ((hashStr(`${seed}:${sp.id}`) % 100) / 100) * 0.9,
  })).sort((a, b) => b.score - a.score);
  const picked: typeof pool = [];
  const take = (sp: (typeof pool)[number] | undefined) => {
    if (sp && !picked.some((p) => p.chainId === sp.chainId) && picked.length < 5) picked.push(sp);
  };
  if (tier >= 4) {
    const cp = CP_PAIRS.map((p) => ({ p, s: counterScore(speciesById(finalId(p.a)).el) + counterScore(speciesById(finalId(p.b)).el) }))
      .sort((a, b) => b.s - a.s)[seed % 3]!;
    take(speciesById(finalId(cp.p.a))); take(speciesById(finalId(cp.p.b)));
  }
  if (tier >= 2) {
    for (const want of ["guardian", "healer", "support"] as const) {
      take(scored.find((x) => professionOf(x.sp.chainId) === want && !picked.some((p) => p.chainId === x.sp.chainId))?.sp);
    }
  }
  for (const x of scored) { if (picked.length >= 5) break; take(x.sp); }
  const profOrder: Record<string, number> = { guardian: 0, striker: 1, mage: 2, assassin: 3, archer: 4, summoner: 5, control: 6, medium: 7, support: 8, healer: 9 };
  return picked.sort((a, b) => (profOrder[professionOf(a.chainId)] ?? 5) - (profOrder[professionOf(b.chainId)] ?? 5)).map((sp) => sp.id);
}
const ARENA_ROUND_LABEL = (alive: number) =>
  alive <= 2 ? "决赛" : alive === 3 ? "三强战" : alive === 4 ? "半决赛" : `${alive}强战`;
/** 某段位完整晋级路线，如青铜 1000强 → 500强 → 250强 → 125强 → 63强 → 32强 → 16强 → 8强 → 半决赛 → 决赛。 */
const arenaPathLabel = (total: number) => {
  const parts: string[] = [];
  let n = total;
  while (n > 2) { parts.push(n === 4 ? "半决赛" : n === 3 ? "三强战" : `${n}强`); n = Math.ceil(n / 2); }
  parts.push("决赛");
  return parts.join(" → ");
};
/** 本轮轮空者下标（-1=无人轮空）：人数为奇数时，尚未轮空过的最强者轮空；
    若剩余者全轮空过（如70人档三强），重复轮空优先给NPC，玩家最多轮空一次。 */
const arenaByeIndex = (alive: ArenaEntrant[]): number => {
  if (alive.length % 2 === 0 || alive.length < 3) return -1;
  let best = -1;
  alive.forEach((e, i) => { if (!e.bye && (best < 0 || e.power > alive[best]!.power)) best = i; });
  if (best >= 0) return best;
  alive.forEach((e, i) => { if (!e.me && (best < 0 || e.power > alive[best]!.power)) best = i; });
  return best >= 0 ? best : 0;
};
/** 本轮全部对阵（不含轮空者），与 myOpponent / simulateRound 共用同一配对规则。 */
const arenaPairs = (alive: ArenaEntrant[]): [ArenaEntrant, ArenaEntrant][] => {
  const byeIdx = arenaByeIndex(alive);
  const rest = alive.filter((_, i) => i !== byeIdx);
  const pairs: [ArenaEntrant, ArenaEntrant][] = [];
  for (let i = 0; i + 1 < rest.length; i += 2) pairs.push([rest[i]!, rest[i + 1]!]);
  return pairs;
};
const ARENA_NAMES = ["阿凯", "小葵", "雷恩", "雪乃", "大壮", "铃音", "夜枭", "桃子", "铁柱", "星野", "洛洛", "寒锋", "米娅", "石头", "樱子", "疾风", "阿梨", "玄武", "小满", "苍蓝", "红叶", "阿哲", "月见", "烈阳", "小七", "霜降", "阿布", "云朵", "黑曜", "小雪", "阿翔", "琉璃", "大海", "枫铃", "阿岩", "紫苑", "小虎", "冰河", "阿岚", "金盏", "夜阑", "小鹿", "沧海", "阿葵", "霜月", "雷霆", "小桃", "玄冰", "阿澈", "星尘", "洛神", "阿蛮", "清风", "小焰", "寒星", "阿萝", "青岚", "白泽", "赤霄", "紫电", "金乌", "玉兔", "银河", "流萤", "听雪", "望舒", "扶苏", "长安", "临渊", "归尘", "栖凤", "逐日", "揽月", "听风", "观澜", "枕星", "踏浪", "凌霄", "破晓", "未央", "南栀", "北辰", "西楼", "东篱", "清晏", "昭昭", "晏晏", "栖迟", "云舒", "雾隐", "枫眠", "雪霁", "月白", "星沉", "海晏", "山青", "水遥", "花朝", "叶落", "秋实", "春晖", "夏蝉", "冬藏", "晨曦", "暮云", "夜航"];
/** 千人赛唯一训练师名：精选名 + 姓氏×名字组合（36×36），去重且避开玩家名，足够青铜999名NPC。 */
const ARENA_SURNAMES = ["林", "沈", "顾", "陆", "苏", "江", "秦", "楚", "萧", "叶", "白", "韩", "唐", "宋", "许", "何", "吕", "张", "孔", "曹", "严", "华", "金", "魏", "陶", "姜", "谢", "邹", "柏", "章", "云", "潘", "葛", "范", "彭", "郎"];
const ARENA_GIVEN = ["星野", "子昂", "清晏", "望舒", "扶苏", "长安", "临渊", "归尘", "栖凤", "逐日", "揽月", "听风", "观澜", "枕星", "踏浪", "凌霄", "破晓", "未央", "南栀", "北辰", "西楼", "东篱", "昭昭", "晏晏", "栖迟", "云舒", "雾隐", "枫眠", "雪霁", "月白", "星沉", "海晏", "山青", "水遥", "花朝", "叶落"];
const arenaNames = (count: number, exclude: string): string[] => {
  const pool = new Set<string>(ARENA_NAMES);
  for (const sn of ARENA_SURNAMES) for (const gv of ARENA_GIVEN) pool.add(sn + gv);
  pool.delete(exclude);
  return [...pool].sort(() => Math.random() - 0.5).slice(0, count);
};
const seasonIdOf = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}`;
const seasonThemeIdx = (season: string) => {
  const [y = 2027, m = 1] = season.split("-").map(Number);
  return ((y * 12 + m) % 4 + 4) % 4;
};
const SEASON_THEMES = [
  { name: "冰雪赛季", outfit: ["hat-icecrown", "eyes-monocle", "top-icegown", "bottom-iceskirt", "shoes-snow", "board-ice"], furniture: "onsen", el: "ice" as ElementId },
  { name: "熔火赛季", outfit: ["hat-flamehelm", "eyes-goggles", "top-lava", "bottom-plaidpants", "shoes-flameboots", "board-flame"], furniture: "gym", el: "fire" as ElementId },
  { name: "樱花赛季", outfit: ["hat-sakura", "eyes-heart", "top-kimono", "bottom-plaidskirt", "shoes-crystal", "board-butterfly"], furniture: "garden", el: "grass" as ElementId },
  { name: "骑士赛季", outfit: ["hat-knight", "eyes-round", "top-knight", "bottom-black", "shoes-canvas", "board-dragon"], furniture: "observatory", el: "dark" as ElementId },
];
const outfitNameOf = (id: string) => OUTFIT_ITEMS.find((i) => i.id === id)?.name ?? id;
/** 赛季段位奖励清单（累加：高段位包含全部低段位奖励）。 */
function seasonRewardLines(tier: number, themeIdx: number): string[] {
  const th = SEASON_THEMES[themeIdx]!;
  const per: string[][] = [
    ["金币 +2,000", "经验糖果 ×10", `主题头饰【${outfitNameOf(th.outfit[0]!)}】`],
    ["金币 +4,000", "进化石 ×5", `主题眼镜【${outfitNameOf(th.outfit[1]!)}】`, `主题家具【${FURNITURE.find((f) => f.id === th.furniture)?.name ?? ""}】`],
    ["金币 +8,000", "钻石 +60", `主题上装【${outfitNameOf(th.outfit[2]!)}】`, "稀有精灵蛋 ×1"],
    ["金币 +15,000", "超级球 ×5", `主题下装【${outfitNameOf(th.outfit[3]!)}】`, "家园背景【雪山温泉】"],
    ["金币 +25,000", "钻石 +150", `主题鞋履【${outfitNameOf(th.outfit[4]!)}】`, "史诗精灵蛋 ×1"],
    ["金币 +40,000", "通圣石 ×2", `主题坐骑/背饰【${outfitNameOf(th.outfit[5]!)}】`, `${ELEMENTS[th.el].label}系史诗精灵 ×1`],
    ["金币 +80,000", "钻石 +400", "传说球 ×2", `${ELEMENTS[th.el].label}系传说精灵 ×1`, "家具【圣阶行宫】"],
  ];
  return per.slice(0, tier + 1).flat();
}
function grantSeasonRewards(g: GameState, tier: number, season: string): { state: GameState; lines: string[] } {
  const th = SEASON_THEMES[seasonThemeIdx(season)]!;
  const lines: string[] = [];
  let { gold, gems } = g;
  const bag = { ...g.bag };
  let ownedOutfit = [...g.ownedOutfit];
  let furniture = [...g.furniture];
  let ownedBgs = [...g.ownedBgs];
  let owned = [...g.owned];
  let egg = g.egg;
  const golds = [2000, 4000, 8000, 15000, 25000, 40000, 80000];
  for (let t = 0; t <= tier; t++) {
    gold += golds[t]!;
    if (t === 0) bag.candy += 10;
    if (t === 1) bag.stone += 5;
    if (t === 2) gems += 60;
    if (t === 3) bag.superBall += 5;
    if (t === 4) gems += 150;
    if (t === 5) bag.saintStone += 2;
    if (t === 6) { gems += 400; bag.legendBall += 2; }
    if (t <= 5) {
      const oid = th.outfit[t]!;
      if (ownedOutfit.includes(oid)) { gold += 800; lines.push(`【${outfitNameOf(oid)}】已拥有，折金币 +800`); }
      else { ownedOutfit.push(oid); lines.push(`获得主题装扮【${outfitNameOf(oid)}】，去形象工坊穿上`); }
    }
    if (t === 1) {
      if (furniture.includes(th.furniture)) { gold += 1000; lines.push("主题家具已拥有，折金币 +1,000"); }
      else { furniture.push(th.furniture); lines.push(`获得主题家具【${FURNITURE.find((f) => f.id === th.furniture)?.name}】`); }
    }
    if (t === 2 || t === 4) {
      const rarity = t === 2 ? 3 : 4;
      if (egg) { gold += 1500; lines.push("已有精灵蛋在孵，蛋折金币 +1,500"); }
      else {
        const pool = SPECIES.filter((x) => x.stage === 0 && x.rarity === rarity && !STAR_CHAIN_IDS.has(x.chainId));
        const sp = pool[Math.floor(Math.random() * pool.length)]!;
        egg = { speciesId: sp.id, nature: NATURES[Math.floor(Math.random() * NATURES.length)]!.name, iv: 15 + Math.floor(Math.random() * 17), hatchAt: Date.now() + 60000 };
        lines.push(`${rarity === 3 ? "稀有" : "史诗"}精灵蛋已放入孵化器（1分钟后孵化）`);
      }
    }
    if (t === 3) {
      if (ownedBgs.includes("snow")) { gems += 30; lines.push("家园背景【雪山温泉】已拥有，折钻石 +30"); }
      else { ownedBgs.push("snow"); lines.push("解锁家园背景【雪山温泉】"); }
    }
    if (t === 5 || t === 6) {
      const rarity = t === 5 ? 4 : 5;
      const pool = SPECIES.filter((x) => x.isFinal && x.rarity === rarity && x.el === th.el && !owned.some((o) => speciesById(o.speciesId).chainId === x.chainId));
      const sp = pool[Math.floor(Math.random() * pool.length)];
      if (sp) {
        owned.push({ uid: uid(), speciesId: sp.id, level: t === 5 ? 40 : 55, exp: 0, star: 0, affection: 40, talent: null, rune: 0, nature: "认真", iv: 24 + Math.floor(Math.random() * 8) });
        lines.push(`${rarity === 4 ? "史诗" : "传说"}精灵【${sp.name}】Lv.${t === 5 ? 40 : 55} 已加入仓库`);
      } else { gems += 200; lines.push("专属精灵已集齐，折钻石 +200"); }
    }
    if (t === 6) {
      if (furniture.includes("palace")) { gold += 5000; lines.push("【圣阶行宫】已拥有，折金币 +5,000"); }
      else { furniture.push("palace"); lines.push("获得家具【圣阶行宫】"); }
    }
  }
  lines.unshift(`金币 +${fmtN(golds.slice(0, tier + 1).reduce((a, b) => a + b, 0))} 等累加奖励到账`);
  return { state: { ...g, gold, gems, bag, ownedOutfit, furniture, ownedBgs, owned, egg }, lines };
}
const defaultArena = (): ArenaState => ({
  tier: 0, coins: 0, streak: 0, bestStreak: 0, wins: 0, champs: 0,
  season: seasonIdOf(), seasonTier: 0, pending: null, bracket: null, reports: [], attempts: 0,
});
function normalizeArena(raw: unknown): ArenaState {
  const base = defaultArena();
  const r = (raw && typeof raw === "object" ? raw : {}) as Partial<ArenaState>;
  const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);
  const a: ArenaState = {
    tier: Math.min(6, Math.max(0, Math.floor(num(r.tier, 0)))),
    coins: Math.max(0, Math.floor(num(r.coins, 0))),
    streak: Math.max(0, Math.floor(num(r.streak, 0))),
    bestStreak: Math.max(0, Math.floor(num(r.bestStreak, 0))),
    wins: Math.max(0, Math.floor(num(r.wins, 0))),
    champs: Math.max(0, Math.floor(num(r.champs, 0))),
    season: typeof r.season === "string" ? r.season : base.season,
    seasonTier: Math.min(6, Math.max(0, Math.floor(num(r.seasonTier, 0)))),
    pending: r.pending && typeof r.pending.season === "string" ? { season: r.pending.season, tier: Math.min(6, Math.max(0, Math.floor(num(r.pending.tier, 0)))) } : null,
    bracket: r.bracket && Array.isArray(r.bracket.alive) && r.bracket.alive.length > 0 ? {
      ...r.bracket,
      history: (Array.isArray(r.bracket.history) ? r.bracket.history : []).map((h) => {
        const hh = h as ArenaRoundSummary & { matches?: ArenaMatch[] };
        if (Array.isArray(hh.matches)) {
          const byeM = hh.matches.find((m) => m.b === "轮空");
          return {
            round: hh.round, label: hh.label, total: hh.matches.length - (byeM ? 1 : 0),
            my: hh.matches.find((m) => m.a.includes("（我）") || m.b.includes("（我）")) ?? null,
            top: hh.matches.filter((m) => m.b !== "轮空").slice(0, 8).map((m) => m.w),
            bye: byeM ? byeM.a : null,
          };
        }
        return { round: hh.round, label: hh.label, total: hh.total ?? 0, my: hh.my ?? null, top: Array.isArray(hh.top) ? hh.top.slice(0, 8) : [], bye: hh.bye ?? null };
      }),
    } : null,
    reports: Array.isArray(r.reports) ? r.reports.filter((x) => typeof x === "string").slice(0, 30) : [],
    attempts: Math.max(0, Math.floor(num(r.attempts, 0))),
  };
  /* 赛季结算：上赛季最高段位奖励进待领取；段位保护——新赛季最多掉一段，王者不掉 */
  if (a.season !== base.season) {
    if (!a.pending) a.pending = { season: a.season, tier: a.seasonTier };
    a.tier = a.tier >= 6 ? 6 : Math.max(0, a.tier - 1);
    a.season = base.season;
    a.seasonTier = a.tier;
    a.bracket = null;
    a.streak = 0;
    a.reports = [`新赛季开始：段位保护生效，当前${ARENA_TIERS[a.tier]!.name}段位，上赛季奖励待领取`, ...a.reports].slice(0, 30);
  }
  a.seasonTier = Math.max(a.seasonTier, a.tier);
  return a;
}
function makeBracket(g: GameState): ArenaBracket {
  const tier = g.arena.tier;
  const total = ARENA_TIERS[tier]!.entrants;
  const npcCount = total - 1;
  const teamLv = teamAvgLevelOf(g);
  const baseLv = arenaBaseLevel(tier, teamLv);
  const names = arenaNames(npcCount, g.trainer);
  const npcs: ArenaEntrant[] = names.map((name, i) => {
    const level = Math.max(3, Math.round(baseLv + (npcCount > 1 ? i / (npcCount - 1) : 0.5) * 12 - 3.84 + (Math.random() * 4 - 2)));
    return { name, level, power: Math.round(powerOf(SPECIES[10]!, level) * 5 * ARENA_TIERS[tier]!.statMult * (1 + tier * 0.06) * (0.85 + Math.random() * 0.4)) };
  }).sort((a, b) => b.power - a.power);
  const teamPower = g.team.map((u) => g.owned.find((o) => o.uid === u))
    .filter((o): o is Owned => !!o).reduce((s, o) => s + ownedPower(o), 0);
  const me: ArenaEntrant = { name: g.trainer, level: teamLv, power: teamPower, me: true };
  /* 种子排位：强弱对阵，玩家首轮对中位种子，越往后对手越强 */
  const midIdx = Math.floor(npcCount / 2);
  const myFoe = npcs[midIdx]!;
  const rest = npcs.filter((_, i) => i !== midIdx);
  const pairs: ArenaEntrant[][] = [];
  for (let i = 0; i < rest.length / 2; i++) pairs.push([rest[i]!, rest[rest.length - 1 - i]!]);
  pairs.sort(() => Math.random() - 0.5);
  const alive = [...pairs.flat(), myFoe, me];
  return { tier, round: 1, alive, total, history: [] };
}
/** 当前轮玩家对阵（null=轮空）。 */
function myOpponent(b: ArenaBracket): ArenaEntrant | null {
  const byeIdx = arenaByeIndex(b.alive);
  if (byeIdx >= 0 && b.alive[byeIdx]!.me) return null;
  for (const [x, y] of arenaPairs(b.alive)) {
    if (x.me) return y;
    if (y.me) return x;
  }
  return null;
}
function simulateRound(b: ArenaBracket, iWon: boolean): ArenaBracket {
  const matches: ArenaMatch[] = [];
  const winners: ArenaEntrant[] = [];
  for (const [a, c] of arenaPairs(b.alive)) {
    let w: ArenaEntrant;
    if (a.me || c.me) w = iWon ? (a.me ? a : c) : (a.me ? c : a);
    else w = a.power * (0.8 + Math.random() * 0.45) >= c.power * (0.8 + Math.random() * 0.45) ? a : c;
    matches.push({ a: a.me ? `${a.name}（我）` : a.name, b: c.me ? `${c.name}（我）` : c.name, w: w.me ? `${w.name}（我）` : w.name });
    winners.push(w);
  }
  const byeIdx = arenaByeIndex(b.alive);
  const bye = byeIdx >= 0 ? { ...b.alive[byeIdx]!, bye: true } : null;
  const byeMatch: ArenaMatch | null = bye ? { a: bye.me ? `${bye.name}（我）` : bye.name, b: "轮空", w: bye.me ? `${bye.name}（我）` : bye.name } : null;
  const advanced = bye ? [...winners, bye] : winners;
  /* 下一轮重新种子排位：强弱对阵，强者越往后才相遇 */
  const seeded = [...advanced].sort((x, y) => y.power - x.power);
  const alive: ArenaEntrant[] = [];
  if (seeded.length % 2 === 1) {
    /* 奇数时先把轮空候选（未轮空最强者）放队尾，其余强弱配对；实际轮空由 arenaByeIndex 判定 */
    const candIdx = arenaByeIndex(seeded);
    const cand = seeded[candIdx]!;
    const rest = seeded.filter((_, i) => i !== candIdx);
    for (let i = 0; i < rest.length / 2; i++) alive.push(rest[i]!, rest[rest.length - 1 - i]!);
    alive.push(cand);
  } else {
    for (let i = 0; i < seeded.length / 2; i++) alive.push(seeded[i]!, seeded[seeded.length - 1 - i]!);
  }
  const summary: ArenaRoundSummary = {
    round: b.round, label: ARENA_ROUND_LABEL(b.alive.length), total: matches.length,
    my: matches.find((m) => m.a.includes("（我）") || m.b.includes("（我）")) ?? (byeMatch?.a.includes("（我）") ? byeMatch : null),
    top: [...winners].sort((x, y) => y.power - x.power).slice(0, 8).map((w) => w.me ? `${w.name}（我）` : w.name),
    bye: bye ? (bye.me ? `${bye.name}（我）` : bye.name) : null,
  };
  return { ...b, round: b.round + 1, alive, reviveOpp: null,
    history: [...b.history, summary] };
}
/** 竞技场战斗结算：胜=晋级/夺冠进阶，负=复活赛或出局。返回新状态与播报。 */
function applyArenaResult(g: GameState, won: boolean): [GameState, string] {
  const a = g.arena; const b = a.bracket;
  if (!b || b.done) return [g, ""];
  const tierName = ARENA_TIERS[b.tier]!.name;
  const label = ARENA_ROUND_LABEL(b.alive.length);
  const report = (msg: string) => [msg, ...a.reports].slice(0, 30);
  if (!won) {
    if (!b.reviveUsed && !b.reviveOpp) {
      const opp: ArenaEntrant = { name: ARENA_NAMES[Math.floor(Math.random() * ARENA_NAMES.length)]!, level: arenaBaseLevel(b.tier, teamAvgLevelOf(g)), power: 0 };
      const msg = `${tierName}段位赛${label}惜败，连胜中断。复活赛机会：击败${opp.name}即可重回对阵图`;
      return [{ ...g, arenaPoints: Math.max(0, g.arenaPoints - 10),
        arena: { ...a, streak: 0, bracket: { ...b, reviveUsed: true, reviveOpp: opp }, reports: report(msg) } }, msg];
    }
    const msg = `${tierName}段位赛止步${label}，段位保护生效不掉段，调整阵容再战`;
    return [{ ...g, arenaPoints: Math.max(0, g.arenaPoints - 10),
      arena: { ...a, streak: 0, bracket: { ...b, done: "out", reviveOpp: null }, reports: report(msg) } }, msg];
  }
  const wasRevive = !!b.reviveOpp;
  const next = simulateRound(b, true);
  const streak = a.streak + 1;
  const coinsGain = 25 + b.tier * 20 + b.round * 12;
  const goldGain = 150 * (b.tier + 1) * b.round;
  if (next.alive.length === 1 && next.alive[0]!.me) {
    const promoted = Math.min(6, b.tier + 1);
    const totalN = b.total ?? ARENA_TIERS[b.tier]!.entrants;
    const msg = promoted > b.tier
      ? `${tierName}段位赛${totalN}人淘汰赛夺冠！进阶${ARENA_TIERS[promoted]!.name}段位，冠军奖励到账`
      : `王者段位赛${totalN}人淘汰赛夺冠！卫冕王者，冠军奖励到账`;
    const [gEx, exMsg] = grantExclusiveShard(g, 500, 30 + b.tier * 8);
    return [{ ...gEx, gold: gEx.gold + goldGain + 3000 * (b.tier + 1), gems: gEx.gems + 30 + b.tier * 20,
      arenaPoints: gEx.arenaPoints + 100 + b.tier * 25,
      arena: { ...a, tier: promoted, seasonTier: Math.max(a.seasonTier, promoted), coins: a.coins + coinsGain + 400 + b.tier * 250,
        streak, bestStreak: Math.max(a.bestStreak, streak), wins: a.wins + 1, champs: a.champs + 1,
        bracket: { ...next, done: "champion" }, reports: report(exMsg ? `${msg} ${exMsg}` : msg) } }, exMsg ? `${msg} ${exMsg}` : msg];
  }
  const msg = wasRevive
    ? `复活赛获胜，重回${tierName}段位赛对阵图，晋级${ARENA_ROUND_LABEL(next.alive.length)}（剩${next.alive.length}人）`
    : `${tierName}段位赛${label}获胜，晋级${ARENA_ROUND_LABEL(next.alive.length)}（剩${next.alive.length}人），${streak}连胜`;
  return [{ ...g, gold: g.gold + goldGain, arenaPoints: g.arenaPoints + 25 + b.tier * 5,
    arena: { ...a, coins: a.coins + coinsGain, streak, bestStreak: Math.max(a.bestStreak, streak),
      wins: a.wins + 1, bracket: next, reports: report(msg) } }, msg];
}

type MapPlace = "tower" | "arena" | "dungeon" | "explore" | "home" | "shop" | "saint";
const PLACE_TITLE: Record<MapPlace, string> = {
  tower: "试炼塔", arena: "竞技场", dungeon: "日常副本",
  explore: "随机探险 · 精灵派遣", home: "家园小屋", shop: "家园商店", saint: "圣阶祭坛",
};

/* 竞技场面板：段位徽章/对阵图（青铜1000人递减至王者100人，对阵分页每页20场+我的路径+观战摘要）/复活赛/赛季累加奖励/商店/战报，分页签不堆叠 */
function ArenaPanel({ game, setGame, toast, onBattle }: {
  game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState | null>>;
  toast: (m: string) => void; onBattle: (stage: Stage) => void;
}) {
  const [tab, setTab] = useState<"bracket" | "rewards" | "shop" | "reports">("bracket");
  const [pairPage, setPairPage] = useState(0);
  const a = game.arena;
  const tier = ARENA_TIERS[a.tier]!;
  const theme = SEASON_THEMES[seasonThemeIdx(a.season)]!;
  const now = new Date();
  const seasonEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const daysLeft = Math.max(1, Math.ceil((seasonEnd.getTime() - now.getTime()) / 86400000));
  const b = a.bracket;
  const opp = b && !b.done ? (b.reviveOpp ?? myOpponent(b)) : null;
  /* 千人对阵分页：每页20场，只渲染当前页，低端机不卡 */
  const pairs = b && !b.done ? arenaPairs(b.alive) : [];
  const byeIdx = b && !b.done ? arenaByeIndex(b.alive) : -1;
  const PAIR_PAGE_SIZE = 20;
  const pairPageCount = Math.max(1, Math.ceil(pairs.length / PAIR_PAGE_SIZE));
  const pairPageSafe = Math.min(pairPage, pairPageCount - 1);
  const pagePairs = pairs.slice(pairPageSafe * PAIR_PAGE_SIZE, pairPageSafe * PAIR_PAGE_SIZE + PAIR_PAGE_SIZE);
  const myPairIdx = pairs.findIndex(([x, y]) => x.me || y.me);
  useEffect(() => { setPairPage(0); }, [b?.round, b?.tier, b?.total]);
  const fight = (o: ArenaEntrant) => {
    const tierIdx = b?.tier ?? a.tier;
    const alive = b?.alive.length ?? tier.entrants;
    const level = o.level + arenaRoundBonus(alive) + (b?.reviveOpp ? 3 : 0);
    const poolIds = arenaTeamIds(game, tierIdx, hashStr(`${o.name}:${a.attempts}:${b?.round ?? 1}`));
    onBattle({
      id: `arena-t${tierIdx}-r${b?.round ?? 1}-a${alive}${b?.reviveOpp ? "-revive" : ""}`,
      region: REGIONS[16]!, regionIndex: 16, index: 0, globalIndex: 99,
      name: `${tier.name}段位赛·${b?.reviveOpp ? "复活赛" : ARENA_ROUND_LABEL(alive)} vs ${o.name}`,
      isBoss: alive <= 4 || tierIdx >= 5, level, teamSize: 5, energy: 0,
      recommendPower: Math.round(powerOf(SPECIES[10]!, level) * 5 * ARENA_TIERS[tierIdx]!.statMult * (1 + tierIdx * 0.07)), poolIds,
    } as Stage & { poolIds: number[] });
  };
  const seg = (opts: readonly (readonly [typeof tab, string])[]) => (
    <nav className="mt-3 grid grid-cols-4 gap-1 rounded-2xl p-1" style={{ background: "rgba(14,17,42,.85)", border: "1px solid rgba(216,178,106,.4)" }} role="tablist" aria-label="竞技场分页">
      {opts.map(([k, l]) => (
        <button key={k} type="button" role="tab" aria-selected={tab === k} aria-label={l} onClick={() => setTab(k)}
          className="rounded-xl px-1 py-2 text-[12px] font-black transition active:scale-95"
          style={{ background: tab === k ? "linear-gradient(180deg,#f6e7c1,#dcc08a)" : "transparent", color: tab === k ? "#3d2f10" : "#b9c6ee" }}>{l}</button>
      ))}
    </nav>
  );
  return (
    <section className="rounded-3xl bg-white/85 p-4 shadow" aria-label="竞技场段位淘汰赛">
      <div className="flex items-center gap-3">
        <img src={ARENA_BADGES[a.tier]} alt={`${tier.name}段位徽章`} className="h-16 w-16 shrink-0 rounded-2xl object-cover" style={{ border: `2px solid ${tier.color}`, boxShadow: `0 0 18px ${tier.color}66` }} />
        <div className="min-w-0 flex-1">
          <div className="text-lg font-black" style={{ color: tier.color }}>{tier.name}段位</div>
          <div className="text-xs font-bold leading-5 text-[#d8d2ea]">
            段位分 {fmtN(game.arenaPoints)} · {a.streak}连胜（最佳{a.bestStreak}）· 竞技币 {fmtN(a.coins)}<br />
            {theme.name} · 赛季还剩{daysLeft}天 · 本赛季最高{ARENA_TIERS[a.seasonTier]!.name} · 夺冠{a.champs}次
          </div>
        </div>
        <TrainerAvatar outfit={game.outfit} size={46} />
      </div>
      <div className="mt-2 flex items-center justify-between gap-1" aria-label="段位阶梯：青铜到王者">
        {ARENA_TIERS.map((t, i) => (
          <span key={t.name} className="flex flex-col items-center gap-0.5" style={{ opacity: i <= a.tier ? 1 : 0.42 }}>
            <img src={ARENA_BADGES[i]} alt="" aria-hidden className="h-9 w-9 rounded-lg object-cover" style={{ border: i === a.tier ? `2px solid ${t.color}` : "1px solid rgba(216,178,106,.4)" }} />
            <span className="text-[9px] font-black" style={{ color: i === a.tier ? t.color : "#a9a3c4" }}>{t.name}·{t.entrants}人</span>
          </span>
        ))}
      </div>
      {a.pending && (
        <button type="button" className="btn-primary mt-3 w-full !py-3" aria-label={`领取上赛季${ARENA_TIERS[a.pending!.tier]!.name}段位累加奖励`}
          onClick={() => {
            const pending = a.pending!;
            setGame((g) => {
              if (!g || !g.arena.pending) return g;
              const { state, lines } = grantSeasonRewards(g, pending.tier, pending.season);
              return { ...state, arena: { ...state.arena, pending: null, reports: [`上赛季${ARENA_TIERS[pending.tier]!.name}段位奖励已领取：${lines.join("；")}`, ...state.arena.reports].slice(0, 30) } };
            });
            toast(`上赛季${ARENA_TIERS[a.pending!.tier]!.name}段位累加奖励已到账，去战报看明细`);
          }}>
          领取上赛季{ARENA_TIERS[a.pending!.tier]!.name}段位奖励（累加全部低段位）
        </button>
      )}
      {seg([["bracket", "对阵图"], ["rewards", "赛季奖励"], ["shop", "竞技商店"], ["reports", "战报"]] as const)}

      {tab === "bracket" && (
        <div className="mt-3">
          {!b && (
            <div className="text-center">
              <p className="text-sm font-bold leading-6 text-[#d8d2ea]">
                {tier.name}段位赛：{tier.entrants}名训练师两两对战淘汰晋级（段位越高参赛人数越少：青铜1000人 → 白银800 → 黄金600 → 铂金450 → 钻石300 → 星耀200 → 王者100人）<br />
                {arenaPathLabel(tier.entrants)}，奇数轮最强者轮空（你最多轮空一次），越往后对手越强<br />
                最后夺冠者进阶{a.tier < 6 ? `下一段位【${ARENA_TIERS[a.tier + 1]!.name}】` : "（王者卫冕）"}，输了有一次复活赛，段位保护不掉段。
              </p>
              <div className="mx-auto mt-2 max-w-md rounded-2xl px-3 py-2 text-left" style={{ background: "rgba(14,17,42,.66)", border: "1px solid rgba(255,120,90,.55)" }} role="note" aria-label={`${tier.name}段位难度`}>
                <div className="text-xs font-black text-[#ffb74d]">本段难度：对手基准 Lv.{arenaBaseLevel(a.tier, teamAvgLevelOf(game))}（随你的阵容上浮，决赛再+7级）</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {arenaDiffTags(a.tier, tier.entrants).map((t) => (
                    <span key={t} className="rounded-full px-2 py-0.5 text-[10px] font-black text-[#ffd9a8]" style={{ background: "rgba(255,122,47,.22)", border: "1px solid rgba(255,150,90,.5)" }}>{t}</span>
                  ))}
                </div>
                <div className="mt-1 text-[11px] font-bold leading-4 text-[#c9c2e0]">开战前先看克制与布阵：整团羁绊、英雄技、合体技凑齐再上，无脑碾压在黄金以上行不通。</div>
              </div>
              <button type="button" className="btn-primary mt-3 !px-8 !py-3 text-base" aria-label={`报名${tier.name}段位赛，${tier.entrants}人淘汰赛`}
                onClick={() => { setGame((g) => g ? { ...g, arena: { ...g.arena, attempts: g.arena.attempts + 1, bracket: makeBracket(g) } } : g); toast(`${tier.name}段位赛开赛！${tier.entrants}人对阵图已生成`); }}>
                报名{tier.name}段位赛
              </button>
            </div>
          )}
          {b?.done === "champion" && (
            <div className="anim-pop relative overflow-hidden rounded-3xl p-4 text-center" style={{ background: "linear-gradient(170deg,rgba(255,213,79,.32),rgba(216,178,106,.1))", border: "1px solid #ffd54f" }} role="status" aria-label="冠军演出">
              <div className="star-twinkle pointer-events-none absolute left-4 top-3 text-[#ffd54f]" aria-hidden><GameIcon name="sparkles" size={22} /></div>
              <div className="star-twinkle pointer-events-none absolute right-4 top-6 text-[#ffd54f]" style={{ animationDelay: ".6s" }} aria-hidden><GameIcon name="star" size={20} /></div>
              <img src={ARENA_BADGES[7]} alt="冠军奖杯" className="mx-auto h-28 w-28 rounded-3xl object-cover" style={{ border: "2px solid #ffd54f", boxShadow: "0 0 34px rgba(255,213,79,.65)" }} />
              <div className="anim-ult-name mt-2 text-2xl font-black text-[#ffd54f]">{ARENA_TIERS[b.tier]!.name}段位赛 · 冠军！</div>
              <p className="mt-1 text-sm font-bold text-[#f7ecd2]">{b.total ?? ARENA_TIERS[b.tier]!.entrants}人淘汰赛一路杀到最后，{b.tier < 6 ? `已进阶【${ARENA_TIERS[a.tier]!.name}段位】` : "王者卫冕成功"}。赛季奖励按本赛季最高段位累加结算。</p>
              <div className="mt-2 flex items-end justify-center gap-2"><TrainerAvatar outfit={game.outfit} size={64} /></div>
              <button type="button" className="btn-primary mt-3 !px-8" aria-label="收下冠军荣誉，开启新一届段位赛"
                onClick={() => setGame((g) => g ? { ...g, arena: { ...g.arena, bracket: null } } : g)}>收下荣誉</button>
            </div>
          )}
          {b?.done === "out" && (
            <div className="text-center">
              <p className="text-sm font-bold leading-6 text-[#d8d2ea]">本届止步{ARENA_ROUND_LABEL(b.alive.length)}。段位保护生效，仍是{tier.name}段位。</p>
              <button type="button" className="btn-primary mt-3 !px-8 !py-3" aria-label="重新报名段位赛"
                onClick={() => { setGame((g) => g ? { ...g, arena: { ...g.arena, attempts: g.arena.attempts + 1, bracket: makeBracket(g) } } : g); toast("新一届段位赛开赛！"); }}>
                重新报名
              </button>
            </div>
          )}
          {b && !b.done && (
            <>
              <div className="flex items-center justify-between text-sm font-black text-[#ffd54f]">
                <span>{ARENA_TIERS[b.tier]!.name}段位赛 · {b.reviveOpp ? "复活赛" : ARENA_ROUND_LABEL(b.alive.length)}</span>
                <span>剩{b.alive.length}/{b.total ?? ARENA_TIERS[b.tier]!.entrants}人 · 第{b.round}轮</span>
              </div>
              {opp ? (
                <div className="mt-2 rounded-2xl p-3" style={{ background: "rgba(14,17,42,.66)", border: "1px solid rgba(255,213,79,.55)" }}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-black text-[#f7ecd2]"><TrainerAvatar outfit={game.outfit} size={36} />{game.trainer}（我）</span>
                    <span className="vs-badge rounded-full px-2 py-0.5 text-[11px] font-black text-[#3a2a08]" style={{ background: "linear-gradient(180deg,#ffe9a8,#e8c578)" }}>VS</span>
                    <span className="text-right text-sm font-black text-[#f7ecd2]">{opp.name}<br /><span className="text-[11px] text-[#a9a3c4]">阵容 Lv.{opp.level + arenaRoundBonus(b.alive.length) + (b.reviveOpp ? 3 : 0)}</span></span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap justify-center gap-1" aria-label="本场对手强化">
                    {arenaDiffTags(b.tier, b.alive.length).map((t) => (
                      <span key={t} className="rounded-full px-2 py-0.5 text-[10px] font-black text-[#ffd9a8]" style={{ background: "rgba(255,122,47,.22)", border: "1px solid rgba(255,150,90,.5)" }}>{t}</span>
                    ))}
                  </div>
                  <button type="button" className="btn-primary mt-2.5 w-full !py-3 text-base" aria-label={`${b.reviveOpp ? "复活赛" : ARENA_ROUND_LABEL(b.alive.length)}，挑战${opp.name}`}
                    onClick={() => fight(opp)}>
                    {b.reviveOpp ? `复活赛 · 击败${opp.name}重回对阵图` : `开战 · ${ARENA_ROUND_LABEL(b.alive.length)}`}
                  </button>
                  {b.reviveOpp && <p className="mt-1.5 text-center text-[11px] font-bold text-[#ffb74d]">复活赛只有一次机会，再输本届出局（不掉段）</p>}
                </div>
              ) : (
                <div className="mt-2 rounded-2xl p-3 text-center" style={{ background: "rgba(14,17,42,.66)", border: "1px solid rgba(255,213,79,.55)" }}>
                  <p className="text-sm font-black text-[#f7ecd2]">本轮轮空，直接晋级下一轮</p>
                  <button type="button" className="btn-primary mt-2 !px-8" aria-label="轮空晋级，查看下一轮对阵"
                    onClick={() => { setGame((g) => g ? applyArenaResult(g, true)[0] : g); toast("轮空晋级！其他对阵结果已更新"); }}>
                    轮空晋级
                  </button>
                </div>
              )}
              <div className="mt-3 rounded-2xl px-3 py-2" style={{ background: "rgba(255,213,79,.12)", border: "1px solid rgba(255,213,79,.5)" }} aria-label="我的晋级路径">
                <div className="text-xs font-black text-[#ffd54f]">我的路径：{arenaPathLabel(b.alive.length)}</div>
                <div className="mt-0.5 text-[11px] font-bold text-[#e8dfc8]">还需连胜 {Math.max(1, Math.ceil(Math.log2(Math.max(2, b.alive.length))))} 场夺冠进阶 · 已赛 {b.history.length} 轮 · 本轮 {pairs.length} 场两两淘汰{byeIdx >= 0 ? " + 1人轮空" : ""}</div>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-xs font-black text-[#a9a3c4]">本轮对阵图（共{pairs.length}场）</span>
                {myPairIdx >= 0 && (
                  <button type="button" className="btn-soft !px-3 !py-1 text-[11px]" aria-label="定位我的对阵"
                    onClick={() => setPairPage(Math.floor(myPairIdx / PAIR_PAGE_SIZE))}>定位我的对阵</button>
                )}
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {pagePairs.map(([x, y], i) => {
                  const mine = x.me || y.me;
                  return (
                    <div key={pairPageSafe * PAIR_PAGE_SIZE + i} className="rounded-xl px-2 py-1.5 text-[11px] font-bold leading-4"
                      style={{ background: mine ? "rgba(255,213,79,.22)" : "rgba(14,17,42,.55)", border: `1px solid ${mine ? "#ffd54f" : "rgba(216,178,106,.3)"}`, color: "#e8dfc8" }}>
                      <span className="text-[#8f97b8]">第{pairPageSafe * PAIR_PAGE_SIZE + i + 1}场</span><br />
                      {x.me ? `${x.name}（我）` : x.name} <span className="text-[#8f97b8]">Lv.{x.level}</span>
                      <br />{y.me ? `${y.name}（我）` : y.name} <span className="text-[#8f97b8]">Lv.{y.level}</span>
                    </div>
                  );
                })}
                {byeIdx >= 0 && pairPageSafe === 0 && (() => {
                  const byeE = b.alive[byeIdx]!;
                  return (
                    <div className="rounded-xl px-2 py-1.5 text-[11px] font-bold leading-4"
                      style={{ background: byeE.me ? "rgba(255,213,79,.22)" : "rgba(14,17,42,.55)", border: `1px dashed ${byeE.me ? "#ffd54f" : "rgba(216,178,106,.45)"}`, color: "#e8dfc8" }}>
                      {byeE.me ? `${byeE.name}（我）` : byeE.name} <span className="text-[#8f97b8]">Lv.{byeE.level}</span>
                      <br /><span className="text-[#ffd54f]">轮空晋级</span>
                    </div>
                  );
                })()}
              </div>
              {pairPageCount > 1 && (
                <div className="mt-2 flex items-center justify-between gap-2" aria-label="对阵图分页">
                  <button type="button" className="btn-soft !px-4 !py-1.5 text-xs" disabled={pairPageSafe <= 0}
                    aria-label="对阵图上一页" onClick={() => setPairPage(pairPageSafe - 1)}>上一页</button>
                  <span className="text-xs font-black text-[#e8cf96]">第 {pairPageSafe + 1} / {pairPageCount} 页</span>
                  <button type="button" className="btn-soft !px-4 !py-1.5 text-xs" disabled={pairPageSafe >= pairPageCount - 1}
                    aria-label="对阵图下一页" onClick={() => setPairPage(pairPageSafe + 1)}>下一页</button>
                </div>
              )}
            </>
          )}
          {b && b.history.length > 0 && (
            <details className="mt-3 rounded-2xl p-3" style={{ background: "rgba(14,17,42,.55)", border: "1px solid rgba(216,178,106,.35)" }}>
              <summary className="cursor-pointer text-sm font-black text-[#e8cf96]">观战摘要与我的战绩（已赛{b.history.length}轮）</summary>
              {b.history.map((h) => (
                <div key={h.round} className="mt-2 rounded-xl px-2.5 py-2" style={{ background: "rgba(255,255,255,.05)" }}>
                  <div className="text-xs font-black text-[#ffd54f]">{h.label} · 共{h.total}场{h.bye ? ` · ${h.bye}轮空` : ""}</div>
                  {h.my && (
                    <div className="mt-0.5 text-[11px] font-bold leading-4 text-[#f7ecd2]">
                      我的对阵：{h.my.a} vs {h.my.b} · <span className="text-[#8be26a]">胜：{h.my.w}</span>
                    </div>
                  )}
                  {h.top.length > 0 && (
                    <div className="mt-0.5 text-[11px] font-bold leading-4 text-[#c9c2e0]">晋级强者：{h.top.join("、")}{h.total > h.top.length ? " 等" : ""}</div>
                  )}
                </div>
              ))}
            </details>
          )}
        </div>
      )}

      {tab === "rewards" && (
        <div className="mt-3">
          <p className="text-sm font-bold leading-6 text-[#d8d2ea]">
            {theme.name} · 还剩{daysLeft}天结算。本赛季最高段位【{ARENA_TIERS[a.seasonTier]!.name}】，结算时按最高段位发奖，
            <span className="text-[#ffd54f]">高段位包含全部低段位奖励累加</span>。低段位送道具与主题装扮/家具，高段位送专属精灵。
          </p>
          <div className="mt-2 rounded-2xl p-3" style={{ background: "rgba(255,213,79,.14)", border: "1px solid rgba(255,213,79,.55)" }}>
            <div className="text-sm font-black text-[#ffd54f]">按当前最高段位【{ARENA_TIERS[a.seasonTier]!.name}】预计可领（累加）</div>
            <ul className="mt-1 list-inside list-disc text-xs font-bold leading-5 text-[#f7ecd2]">
              {seasonRewardLines(a.seasonTier, seasonThemeIdx(a.season)).map((l) => <li key={l}>{l}</li>)}
            </ul>
          </div>
          {ARENA_TIERS.map((t, i) => (
            <details key={t.name} className="mt-2 rounded-2xl p-3" style={{ background: "rgba(14,17,42,.55)", border: `1px solid ${i === a.seasonTier ? t.color : "rgba(216,178,106,.35)"}` }}>
              <summary className="flex cursor-pointer items-center gap-2 text-sm font-black" style={{ color: t.color }}>
                <img src={ARENA_BADGES[i]} alt="" aria-hidden className="h-8 w-8 rounded-lg object-cover" />
                {t.name}段位赛季奖励{i === a.seasonTier ? "（当前最高）" : ""} · 累加{seasonRewardLines(i, seasonThemeIdx(a.season)).length}项
              </summary>
              <ul className="mt-1.5 list-inside list-disc text-xs font-bold leading-5 text-[#d8d2ea]">
                {seasonRewardLines(i, seasonThemeIdx(a.season)).map((l) => <li key={l}>{l}</li>)}
              </ul>
            </details>
          ))}
        </div>
      )}

      {tab === "shop" && (
        <div className="mt-3">
          <p className="text-sm font-bold text-[#d8d2ea]">竞技币 {fmtN(a.coins)} · 每赢一场得竞技币，夺冠大额奖励。</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {([
              { id: "candy", name: "经验糖果 ×5", cost: 60 }, { id: "stone", name: "进化石 ×1", cost: 120 },
              { id: "superBall", name: "超级球 ×1", cost: 200 }, { id: "gems", name: "钻石 +10", cost: 300 },
              { id: "saintStone", name: "通圣石 ×1", cost: 800 }, { id: "legendBall", name: "传说球 ×1", cost: 1500 },
            ] as const).map((it) => (
              <button key={it.id} type="button" disabled={a.coins < it.cost} aria-label={`用${it.cost}竞技币兑换${it.name}`}
                className="rounded-2xl px-2 py-2.5 text-left transition active:scale-95 disabled:opacity-45"
                style={{ background: "rgba(14,17,42,.6)", border: "1px solid rgba(216,178,106,.45)", color: "#f3e7c8" }}
                onClick={() => {
                  setGame((g) => {
                    if (!g || g.arena.coins < it.cost) return g;
                    const bag = { ...g.bag };
                    if (it.id === "candy") bag.candy += 5;
                    else if (it.id === "stone") bag.stone += 1;
                    else if (it.id === "superBall") bag.superBall += 1;
                    else if (it.id === "saintStone") bag.saintStone += 1;
                    else if (it.id === "legendBall") bag.legendBall += 1;
                    return { ...g, bag, gems: g.gems + (it.id === "gems" ? 10 : 0), arena: { ...g.arena, coins: g.arena.coins - it.cost } };
                  });
                  toast(`兑换成功：${it.name}`);
                }}>
                <span className="block text-sm font-black">{it.name}</span>
                <span className="text-xs font-bold text-[#ffd54f]">{it.cost} 竞技币</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {tab === "reports" && (
        <div className="mt-3 space-y-1.5">
          {a.reports.length === 0 && <p className="text-sm font-bold text-[#a9a3c4]">还没有战报，报名段位赛打一场吧。</p>}
          {a.reports.map((r, i) => (
            <p key={i} className="rounded-xl px-3 py-2 text-xs font-bold leading-5 text-[#e8dfc8]" style={{ background: "rgba(14,17,42,.55)", border: "1px solid rgba(216,178,106,.3)" }}>{r}</p>
          ))}
        </div>
      )}
    </section>
  );
}


/* ---------------- v1.5.8 各玩法专属稀有精灵 ----------------
   竞技场/试炼塔/称号试炼/日常副本/随机探险/家园/主线故事各有专属精灵，
   碎片集齐 5 枚兑换（进度存 legendShards 的 excl-{chain} 键），图鉴标明获取方式。 */
const EXCLUSIVE_SPIRITS: { chain: number; source: string; how: string }[] = [
  { chain: 500, source: "竞技场专属", how: "竞技场段位赛夺冠得专属碎片，集齐5枚兑换" },
  { chain: 620, source: "试炼塔专属", how: "试炼塔每通关10层得专属碎片，集齐5枚兑换" },
  { chain: 740, source: "称号试炼专属", how: "称号试炼晋升得专属碎片，集齐5枚兑换" },
  { chain: 860, source: "随机探险专属", how: "随机探险事件中获得专属碎片，集齐5枚兑换" },
  { chain: 980, source: "家园专属", how: "家园舒适度达标后在小屋领取专属碎片，集齐5枚兑换" },
  { chain: 1100, source: "主线故事专属", how: "主线章节通关得专属碎片，集齐5枚兑换" },
];
const exclusiveOf = (chain: number) => EXCLUSIVE_SPIRITS.find((x) => x.chain === chain);
/** 发放一枚专属碎片；集齐5枚直接兑换精灵进仓库。返回新状态与提示文案。 */
function grantExclusiveShard(g: GameState, chain: number, level = 20): [GameState, string] {
  const name = speciesById(chain * 3 + 1).name;
  if (g.owned.some((o) => speciesById(o.speciesId).chainId === chain)) return [g, ""];
  const key = `excl-${chain}`;
  const have = (g.legendShards[key] ?? 0) + 1;
  if (have >= 5) {
    const shiny = Math.random() < 0.08;
    const member: Owned = { uid: uid(), speciesId: chain * 3 + 1, level: Math.max(5, level), exp: 0, star: shiny ? 1 : 0, affection: 30, talent: null, rune: 0, shiny, nature: "均衡", iv: 18 + Math.floor(Math.random() * 13) };
    return [{ ...g, owned: [...g.owned, member], legendShards: { ...g.legendShards, [key]: 0 },
      dexCaught: Array.from(new Set([...g.dexCaught, chain * 3 + 1])), dexSeen: Array.from(new Set([...g.dexSeen, chain * 3 + 1])) },
      `专属精灵【${name}】碎片集齐5/5，已加入仓库！${shiny ? "闪光！" : ""}`];
  }
  return [{ ...g, legendShards: { ...g.legendShards, [key]: have } }, `专属精灵碎片【${name}】${have}/5（集齐兑换）`];
}
function ExclusiveCard({ game, chain }: { game: GameState; chain: number }) {
  const ex = exclusiveOf(chain);
  if (!ex) return null;
  const sp = speciesById(chain * 3 + 1);
  const got = game.owned.some((o) => speciesById(o.speciesId).chainId === chain);
  const have = game.legendShards[`excl-${chain}`] ?? 0;
  return (
    <div className="mt-2 flex items-center gap-2.5 rounded-2xl p-2.5" style={{ background: "linear-gradient(150deg,rgba(255,213,79,.18),rgba(216,178,106,.06))", border: "1px solid rgba(255,213,79,.55)" }}>
      <SpiritArt sp={sp} size={52} silhouette={!got} />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-black text-[#ffe9a8]">{ex.source} · {got ? sp.name : `？${sp.name}`}</p>
        <p className="text-[11px] font-bold leading-4 text-[#c9c2e0]">{ex.how}</p>
        <p className="text-[11px] font-black text-[#ffd54f]">{got ? "✓ 已收集" : `专属碎片 ${have}/5`}</p>
      </div>
    </div>
  );
}

/* ---------------- v1.5.8 称号试炼面板 ---------------- */
const TITLE_BADGE_COLORS = ["#8d9bb5", "#58c96b", "#3fa7d6", "#7c5cd6", "#e08a3c", "#d6455b", "#e8c578", "#ffd54f", "#ff9ecb", "#9be7ff", "#fff3cf"];
function TitleBadge({ tier, size = 54 }: { tier: number; size?: number }) {
  const c = TITLE_BADGE_COLORS[Math.min(10, Math.max(0, tier))]!;
  return (
    <span aria-hidden className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" width={size} height={size}>
        <path d="M50 4 L88 16 V48 C88 72 70 88 50 97 C30 88 12 72 12 48 V16 Z" fill="rgba(16,20,52,.92)" stroke={c} strokeWidth="4" />
        <path d="M50 13 L79 22 V47 C79 66 65 79 50 87 C35 79 21 66 21 47 V22 Z" fill="none" stroke={c} strokeWidth="1.6" opacity=".65" />
        <path d="M50 26 L56.5 42 L73 43 L60 53.5 L64.5 70 L50 60.5 L35.5 70 L40 53.5 L27 43 L43.5 42 Z" fill={c} />
      </svg>
      <span className="absolute font-black" style={{ bottom: size * 0.1, fontSize: Math.max(9, size * 0.2), color: c }}>{tier}</span>
    </span>
  );
}
function TitleTrialPanel({ game, onBattle }: { game: GameState; onBattle: (stage: Stage & { poolIds?: number[] }) => void }) {
  const tier = game.titleTier;
  const buff = trainerBuffOf(game.playerLevel, tier);
  const teamPower = game.team.map((u) => game.owned.find((o) => o.uid === u)).filter((o): o is Owned => !!o)
    .reduce((x, o) => x + ownedPower(o), 0);
  const next = tier < 10 ? titleStageOf(tier + 1) : null;
  const nextBuff = tier < 10 ? trainerBuffOf(game.playerLevel, tier + 1) : null;
  const reward = tier < 10 ? titleRewardOf(tier + 1) : null;
  const canFight = !!next && game.playerLevel >= (tier + 1) * 10;
  return (
    <div className="mt-2 space-y-2.5">
      <div className="flex items-center gap-3 rounded-3xl p-3.5" style={{ background: "linear-gradient(150deg,rgba(216,178,106,.24),rgba(20,24,58,.9))", border: "1px solid rgba(216,178,106,.6)" }}>
        <TitleBadge tier={tier} size={64} />
        <div className="min-w-0 flex-1">
          <p className="text-lg font-black text-[#ffe9a8]">{TRAINER_TITLES[tier]}</p>
          <p className="text-xs font-bold text-[#c9c2e0]">训练师 Lv.{game.playerLevel} · 称号进度 {tier}/10 · 经验 {game.playerExp}/{playerExpNeed(game.playerLevel)}</p>
          <div className="mt-1"><HpBar hp={game.playerExp} max={playerExpNeed(game.playerLevel)} h={7} /></div>
          <p className="mt-1 text-[11px] font-bold leading-4 text-[#e8dfc8]">全队增益：攻击+{buff.atkPct}% · 生命+{buff.hpPct}% · 速度+{buff.spdPct}% · 经验+{buff.expPct}% · 捕捉率+{buff.capturePct}%</p>
        </div>
        <TrainerAvatar outfit={game.outfit} size={52} />
      </div>
      {next && reward && nextBuff ? (
        <div className="rounded-3xl bg-white/85 p-3.5 shadow">
          <div className="flex items-center gap-3">
            <TitleBadge tier={tier + 1} size={52} />
            <div className="min-w-0 flex-1">
              <p className="font-black text-[#243b6b]">下一试炼 · {TRAINER_TITLES[tier + 1]}</p>
              <p className="text-xs font-bold leading-5 text-[#6b7ba8]">
                需训练师 Lv.{(tier + 1) * 10}（现 Lv.{game.playerLevel}）· 守关敌 Lv.{next.level} · {next.teamSize}只阵容<br />
                推荐战力 {fmtN(next.recommendPower)} · 你的阵容 {fmtN(teamPower)}{teamPower >= next.recommendPower ? " ✓" : "（偏低，建议先养成）"}
              </p>
            </div>
          </div>
          <p className="mt-2 text-[11px] font-black text-[#8a6d1f]">守关精灵预览</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {next.poolIds.map((id) => { const sp = speciesById(id); return (
              <span key={id} className="flex flex-col items-center rounded-xl px-1 py-0.5" style={{ background: "rgba(20,24,58,.08)", border: "1px solid rgba(216,178,106,.4)" }}>
                <SpiritArt sp={sp} size={40} />
                <span className="max-w-[52px] truncate text-[9px] font-black text-[#243b6b]">{sp.name}</span>
                <span className="text-[9px] font-bold text-[#6b7ba8]">{ELEMENTS[sp.el].label}系 · {PROFESSION_INFO[professionOf(sp.chainId)].name}</span>
              </span>); })}
          </div>
          <p className="mt-2 rounded-2xl px-3 py-2 text-xs font-bold leading-5 text-[#2b5a3b]" style={{ background: "rgba(46,125,80,.16)", border: "1px solid rgba(46,125,80,.4)" }}>
            首通奖励：金币+{fmtN(reward.gold)} · 钻石+{reward.gems} · 糖果+{reward.candy}
            {reward.stone ? " · 进化石+1" : ""}{reward.saintStone ? " · 通圣石+1" : ""}{reward.legendBall ? " · 传说球+1" : ""}
            <br />称号增益提升：攻击 {buff.atkPct}%→{nextBuff.atkPct}% · 生命 {buff.hpPct}%→{nextBuff.hpPct}% · 经验 {buff.expPct}%→{nextBuff.expPct}%
          </p>
          <button type="button" className="btn-primary mt-2.5 w-full !py-3" disabled={!canFight}
            aria-label={`挑战称号试炼${TRAINER_TITLES[tier + 1]}${canFight ? "" : `，需训练师等级${(tier + 1) * 10}，当前${game.playerLevel}`}`}
            onClick={() => onBattle(next)}>
            {canFight ? `挑战「${TRAINER_TITLES[tier + 1]}」试炼` : `训练师 Lv.${(tier + 1) * 10} 解锁（还差 ${(tier + 1) * 10 - game.playerLevel} 级）`}
          </button>
        </div>
      ) : (
        <p className="rounded-3xl bg-white/85 p-4 font-black text-[#243b6b] shadow">已是最高称号「{TRAINER_TITLES[10]}」，称号试炼全部通关。</p>
      )}
      <div className="rounded-3xl bg-white/85 p-3 shadow" aria-label="称号阶梯">
        <p className="text-sm font-black text-[#243b6b]">称号阶梯</p>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {TRAINER_TITLES.map((name, t) => {
            const b = trainerBuffOf(game.playerLevel, t);
            const state = t < tier ? "已获得" : t === tier ? "当前称号" : t === tier + 1 ? (canFight ? "可挑战" : `Lv.${t * 10}解锁`) : `Lv.${t * 10}解锁`;
            return (
              <div key={name} className="flex items-center gap-2 rounded-2xl px-2 py-1.5"
                style={{ background: t === tier ? "rgba(216,178,106,.3)" : "rgba(20,24,58,.06)", border: `1px solid ${t === tier ? "rgba(216,178,106,.85)" : "rgba(216,178,106,.3)"}`, opacity: t > tier + 1 ? 0.62 : 1 }}>
                <TitleBadge tier={t} size={34} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-black text-[#243b6b]">{name}</span>
                  <span className="block text-[10px] font-bold text-[#6b7ba8]">攻+{b.atkPct}% · {state}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <ExclusiveCard game={game} chain={740} />
    </div>
  );
}

/* ---------------- v1.5.8 试炼塔面板 ---------------- */
const TOWER_PANEL_SCENES = [bgCavern, bgForest, bgVolcano, bgLake, bgThunder, bgSnow, bgSky, bgAbyss, bgLight, bgAltar];
const TOWER_PHANTOMS = ["塔灵·守望者", "幻影·疾风客", "幻影·岩拳", "幻影·月下客", "幻影·星尘", "幻影·雾行者", "幻影·焰心", "幻影·沧澜"];
function TowerPanel({ game, setGame, toast, onBattle }: {
  game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState | null>>;
  toast: (m: string) => void; onBattle: (stage: Stage & { poolIds?: number[] }) => void;
}) {
  const floor = game.towerFloor;
  const stage = towerStageOf(floor);
  const scene = TOWER_PANEL_SCENES[Math.floor((floor - 1) / 10) % TOWER_PANEL_SCENES.length]!;
  const today = todayStr();
  const swept = game.towerSweepDate === today;
  const sweepGold = Math.min(3000, Math.max(0, (floor - 1) * 12));
  const milestones = [10, 20, 30, 50, 75, 100];
  const nextMile = milestones.find((m) => m >= floor) ?? floor + 10;
  const phantoms = TOWER_PHANTOMS.map((name, i) => ({ name, floor: Math.max(1, 96 - i * 11 + ((i * 7) % 5)) }));
  const ladder = [...phantoms, { name: `${game.trainer}（你）`, floor: Math.max(game.towerBest, floor - 1), me: true }]
    .sort((a, b) => b.floor - a.floor).slice(0, 8);
  return (
    <div className="space-y-2.5">
      <div className="relative overflow-hidden rounded-3xl shadow" style={{ border: "1px solid rgba(216,178,106,.55)" }}>
        <img src={scene} alt={`试炼塔第${floor}层场景`} className="h-36 w-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(10,13,36,.25),rgba(10,13,36,.78))" }} />
        <div className="absolute bottom-2.5 left-3 right-3 flex flex-wrap items-end gap-2">
          <span className="text-xl font-black text-white" style={{ textShadow: "0 2px 10px rgba(0,0,0,.85)" }}>试炼塔 · 第{floor}层</span>
          <span className="rounded-full px-2.5 py-1 text-xs font-black text-[#3a2a08]" style={{ background: "linear-gradient(90deg,#e8c578,#ffd54f)" }}>本地最高纪录 {game.towerBest} 层</span>
          <span className="text-xs font-bold text-white/90">下一里程碑 {nextMile} 层 · 守关 Lv.{stage.level} · {stage.teamSize}只</span>
        </div>
        <div className="absolute right-2 top-2 flex gap-1">
          {stage.poolIds.slice(0, 3).map((id) => <SpiritArt key={id} sp={speciesById(id)} size={44} variant="full" />)}
        </div>
      </div>
      <div className="rounded-3xl bg-white/85 p-3.5 shadow">
        <p className="text-sm font-black text-[#243b6b]">本层守关阵容</p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {stage.poolIds.map((id) => { const sp = speciesById(id); return (
            <span key={id} className="flex flex-col items-center rounded-xl px-1 py-0.5" style={{ background: "rgba(20,24,58,.08)", border: "1px solid rgba(216,178,106,.4)" }}>
              <SpiritArt sp={sp} size={42} />
              <span className="max-w-[54px] truncate text-[9px] font-black text-[#243b6b]">{sp.name}</span>
              <span className="text-[9px] font-bold text-[#6b7ba8]">Lv.{stage.level} · {ELEMENTS[sp.el].label}系</span>
            </span>); })}
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center text-[11px] font-bold text-[#6b7ba8]">
          <span className="rounded-xl px-1 py-1.5" style={{ background: "rgba(216,178,106,.16)" }}>本层奖励<br /><b className="text-[#243b6b]">金币+{floor * 15}</b></span>
          <span className="rounded-xl px-1 py-1.5" style={{ background: "rgba(216,178,106,.16)" }}>每5层<br /><b className="text-[#243b6b]">进化石+1</b></span>
          <span className="rounded-xl px-1 py-1.5" style={{ background: "rgba(216,178,106,.16)" }}>每10层<br /><b className="text-[#243b6b]">传说球+1 · 专属碎片</b></span>
        </div>
        <div className="mt-2 flex items-center gap-1" aria-label={`塔层进度，当前第${floor}层`}>
          {milestones.map((m) => (
            <span key={m} className="flex-1 rounded-full py-1 text-center text-[10px] font-black"
              style={{ background: game.towerBest >= m ? "linear-gradient(90deg,#e8c578,#ffd54f)" : "rgba(20,24,58,.1)", color: game.towerBest >= m ? "#3a2a08" : "#6b7ba8" }}>
              {m}层{game.towerBest >= m ? " ✓" : ""}
            </span>
          ))}
        </div>
        <div className="mt-2.5 flex gap-2">
          <button type="button" className="btn-primary flex-1 !py-3" aria-label={`挑战试炼塔第${floor}层，守关等级${stage.level}，推荐战力${fmtN(stage.recommendPower)}`}
            onClick={() => onBattle(stage)}>挑战第{floor}层（推荐 {fmtN(stage.recommendPower)}）</button>
          <button type="button" className="btn-soft !py-3" disabled={swept || floor <= 1}
            aria-label={floor <= 1 ? "扫荡需先通关至少1层" : swept ? "今日已扫荡" : `扫荡已通关层数，获得金币${sweepGold}和糖果`}
            onClick={() => {
              setGame((g) => g ? { ...g, towerSweepDate: today, gold: g.gold + sweepGold, bag: { ...g.bag, candy: g.bag.candy + Math.min(10, Math.floor(floor / 5) + 1) } } : g);
              toast(`扫荡完成：金币+${sweepGold} 糖果+${Math.min(10, Math.floor(floor / 5) + 1)}（每日一次，只扫已通关层）`);
            }}>{swept ? "今日已扫荡" : floor <= 1 ? "扫荡（先通1层）" : `扫荡 +${fmtN(sweepGold)}金币`}</button>
        </div>
      </div>
      <div className="rounded-3xl bg-white/85 p-3.5 shadow" aria-label="试炼塔幻影榜">
        <p className="text-sm font-black text-[#243b6b]">幻影榜 <span className="text-[11px] font-bold text-[#6b7ba8]">塔灵模拟的历代挑战者影子，与你的本地纪录同榜</span></p>
        <div className="mt-1.5 space-y-1">
          {ladder.map((r, i) => (
            <div key={r.name} className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs font-bold"
              style={{ background: "me" in r && r.me ? "rgba(216,178,106,.35)" : "rgba(20,24,58,.06)", color: "#243b6b" }}>
              <span className="w-6 font-black">{i + 1}</span>
              <span className="flex-1 truncate">{r.name}</span>
              <span className="font-black">第{r.floor}层</span>
            </div>
          ))}
        </div>
      </div>
      <ExclusiveCard game={game} chain={620} />
    </div>
  );
}

/* ---------------- v1.5.8 日常副本面板 ---------------- */
const DUNGEON_KINDS = [
  { kind: "exp", label: "经验副本", img: bgLight, desc: "经验糖果与精灵经验的主产地", chain: 120 },
  { kind: "gold", label: "金币副本", img: bgCanyon, desc: "金币与升星碎片，家园建设靠它", chain: 240 },
  { kind: "stone", label: "进化石副本", img: bgCavern, desc: "进化石与稀有材料，超级进化必备", chain: 360 },
] as const;
function DungeonPanel({ game, onBattle }: { game: GameState; onBattle: (stage: Stage) => void }) {
  const teamPower = game.team.map((u) => game.owned.find((o) => o.uid === u)).filter((o): o is Owned => !!o)
    .reduce((x, o) => x + ownedPower(o), 0);
  return (
    <div className="space-y-2.5">
      {DUNGEON_KINDS.map((d) => {
        const guard = speciesById(d.chain * 3 + 3);
        const exclHave = game.legendShards[`excl-${d.chain}`] ?? 0;
        const exclGot = game.owned.some((o) => speciesById(o.speciesId).chainId === d.chain);
        return (
          <div key={d.kind} className="overflow-hidden rounded-3xl bg-white/85 shadow">
            <div className="relative">
              <img src={d.img} alt={`${d.label}场景`} className="h-24 w-full object-cover" loading="lazy" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(90deg,rgba(10,13,36,.72),transparent 65%)" }} />
              <div className="absolute bottom-2 left-3">
                <p className="text-lg font-black text-white" style={{ textShadow: "0 2px 8px rgba(0,0,0,.8)" }}>{d.label}</p>
                <p className="text-[11px] font-bold text-white/90">{d.desc}</p>
              </div>
              <div className="absolute bottom-1 right-2 flex items-end gap-1">
                <span className="pb-1 text-[10px] font-black text-white/90">守关 · {guard.name}</span>
                <SpiritArt sp={guard} size={56} variant="full" />
              </div>
            </div>
            <div className="p-3">
              <div className="grid grid-cols-4 gap-1.5">
                {DUNGEON_TIERS.map((t, tier) => {
                  const rec = Math.round(powerOf(SPECIES[10]!, t.lv) * t.size * 0.62);
                  const cleared = game.cleared.includes(`res-${d.kind}-t${tier}`);
                  return (
                    <button key={t.diff} type="button"
                      aria-label={`${d.label}${t.diff}难度 Lv.${t.lv} 推荐战力${fmtN(rec)} 奖励金币${t.gold}糖果${t.candy}${cleared ? " 已首通" : ""}`}
                      onClick={() => onBattle({ id: `res-${d.kind}-t${tier}`, region: REGIONS[16]!, regionIndex: 16, index: 0, globalIndex: 99,
                        name: `${d.label.slice(2)}·${t.diff}`, isBoss: tier >= 2, level: t.lv, teamSize: t.size, energy: 10, recommendPower: rec })}
                      className="rounded-2xl px-1 py-2 text-center text-white transition active:scale-95"
                      style={{ background: ["linear-gradient(160deg,#2f5d43,#3f7d55)", "linear-gradient(160deg,#8a6d1f,#c99b4a)", "linear-gradient(160deg,#7d3a56,#a63d63)", "linear-gradient(160deg,#5d3a72,#8a5fc0)"][tier] }}>
                      <span className="block text-[12px] font-black">{t.diff} Lv.{t.lv}{cleared ? " ✓" : ""}</span>
                      <span className="block text-[9px] font-bold opacity-90">推荐 {fmtN(rec)}{teamPower >= rec ? " ✓" : ""}</span>
                      <span className="block text-[9px] font-bold opacity-90">金币{t.gold} · 糖果{t.candy}{t.shards ? ` · 碎片${t.shards}` : ""}</span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 text-[10px] font-bold leading-4 text-[#6b7ba8]">
                噩梦起掉通圣石，圣阶档敌方圣阶克制全属性；首通大奖：噩梦通圣石×1、圣阶通圣石×2+传说球。
                专属精灵【{speciesById(d.chain * 3 + 1).name}】碎片 {exclGot ? "已收集 ✓" : `${exclHave}/5（每日首刷必掉，闪光/完美个体概率）`}。
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- v1.5.8 随机探险面板 ---------------- */
const EXPLORE_ROUTES = [
  { title: "雾林小径", img: bgForest, desc: "雾气里传来精灵的歌声，草丛中闪着微光。", choices: [
    { label: "循着歌声深入雾林", text: "歌声引你到一棵挂满星果的古树下，树洞里还有前人留下的补给。", gold: 160, candy: 3, shard: false },
    { label: "在雾边采集星光草", text: "你采满一筐星光草，路过的商人高价收走，还附赠了糖果。", gold: 240, candy: 1, shard: false },
  ] },
  { title: "旧塔遗迹", img: bgCavern, desc: "倒塌的石塔下埋着古代训练师的宝箱。", choices: [
    { label: "撬开石塔下的宝箱", text: "宝箱里是古代训练师的积蓄与一枚发光的碎片。", gold: 300, candy: 0, shard: true },
    { label: "爬上塔顶眺望星河", text: "塔顶的风把烦恼吹散，你在石缝里发现一小袋糖果。", gold: 90, candy: 4, shard: false },
  ] },
  { title: "星落湖边", img: bgLake, desc: "湖面倒映星河，一只精灵送来谢礼。", choices: [
    { label: "帮湖边精灵找回星贝", text: "精灵叼来一串星贝作为谢礼，湖面泛起七彩涟漪。", gold: 120, candy: 4, shard: false },
    { label: "夜钓星落湖", text: "钓起一只抱着金币袋的贪吃鱼，鱼跑了，袋子留下了。", gold: 220, candy: 2, shard: true },
  ] },
] as const;
function ExplorePanel({ game, setGame, toast }: {
  game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState | null>>; toast: (m: string) => void;
}) {
  const [route, setRoute] = useState<number | null>(null);
  const [result, setResult] = useState<{ title: string; text: string; reward: string } | null>(null);
  const today = todayStr();
  const done = game.exploreDate === today;
  const choose = (ri: number, ci: number) => {
    const r = EXPLORE_ROUTES[ri]!;
    const c = r.choices[ci]!;
    let shardMsg = "";
    setGame((g) => {
      if (!g) return g;
      let next: GameState = { ...g, exploreDate: today, gold: g.gold + c.gold, bag: { ...g.bag, candy: g.bag.candy + c.candy } };
      if (c.shard) { const [n2, msg] = grantExclusiveShard(next, 860, 25); next = n2; shardMsg = msg; }
      return next;
    });
    setResult({ title: r.title, text: c.text, reward: `金币+${c.gold}${c.candy ? ` · 糖果+${c.candy}` : ""}` });
    window.setTimeout(() => { if (shardMsg) toast(shardMsg); }, 350);
  };
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-3 gap-1.5">
        {EXPLORE_ROUTES.map((r, i) => (
          <button key={r.title} type="button" disabled={done && !result}
            aria-label={`探险路线${r.title}${done ? "，今日已探险" : ""}`}
            onClick={() => { setRoute(i); setResult(null); }}
            className="relative overflow-hidden rounded-2xl text-left transition active:scale-95 disabled:opacity-60"
            style={{ border: route === i ? "2px solid #ffd54f" : "1px solid rgba(216,178,106,.5)" }}>
            <img src={r.img} alt={`${r.title}场景`} className="h-20 w-full object-cover" loading="lazy" />
            <span className="absolute inset-x-0 bottom-0 px-2 py-1 text-[12px] font-black text-white" style={{ background: "linear-gradient(180deg,transparent,rgba(10,13,36,.85))" }}>{r.title}</span>
          </button>
        ))}
      </div>
      {done && !result && <p className="rounded-2xl bg-white/85 px-3 py-2 text-sm font-black text-[#243b6b] shadow">今日已探险，明天再来。派遣与家园照常运转。</p>}
      {route !== null && !result && !done && (
        <div className="anim-pop rounded-3xl bg-white/85 p-3.5 shadow" role="dialog" aria-label={`探险事件${EXPLORE_ROUTES[route]!.title}`}>
          <p className="font-black text-[#243b6b]">{EXPLORE_ROUTES[route]!.title}</p>
          <p className="mt-0.5 text-sm font-bold text-[#6b7ba8]">{EXPLORE_ROUTES[route]!.desc}你决定——</p>
          <div className="mt-2 space-y-1.5">
            {EXPLORE_ROUTES[route]!.choices.map((c, ci) => (
              <button key={c.label} type="button" className="btn-soft w-full !py-2.5 text-left" aria-label={`探险选择：${c.label}`}
                onClick={() => choose(route, ci)}>{c.label}</button>
            ))}
          </div>
        </div>
      )}
      {result && (
        <div className="anim-pop rounded-3xl p-4 shadow" role="dialog" aria-label="探险结果"
          style={{ background: "linear-gradient(150deg,rgba(46,125,80,.35),rgba(20,24,58,.92))", border: "1px solid rgba(120,220,160,.6)" }}>
          <p className="text-lg font-black text-[#b8f0c8]">{result.title} · 探险归来</p>
          <p className="mt-1 text-sm font-bold leading-6 text-[#f3e7c8]">{result.text}</p>
          <p className="reward-pop mt-2 inline-block rounded-full px-3 py-1.5 text-sm font-black text-[#3a2a08]" style={{ background: "linear-gradient(90deg,#e8c578,#ffd54f)" }}>奖励：{result.reward}</p>
          <button type="button" className="btn-primary mt-3 w-full" onClick={() => { setResult(null); setRoute(null); }}>满载而归</button>
        </div>
      )}
      <ExclusiveCard game={game} chain={860} />
    </div>
  );
}

/* ---------------- v1.5.8 家园真房间 ---------------- */
const FURN_DEFAULT_POS: Record<string, { x: number; y: number }> = {
  bed: { x: 18, y: 62 }, rug: { x: 50, y: 80 }, lamp: { x: 84, y: 58 }, garden: { x: 14, y: 84 },
  gym: { x: 82, y: 82 }, onsen: { x: 68, y: 66 }, fountain: { x: 50, y: 58 }, treehouse: { x: 24, y: 44 },
  observatory: { x: 78, y: 42 }, palace: { x: 50, y: 40 },
};
const FURN_SIZE: Record<string, number> = { bed: 30, rug: 38, lamp: 16, garden: 26, gym: 24, onsen: 30, fountain: 26, treehouse: 34, observatory: 30, palace: 40 };
function HomeRoom({ game, setGame, toast }: {
  game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState | null>>; toast: (m: string) => void;
}) {
  const roomRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<string | null>(null);
  const [dragPos, setDragPos] = useState<Record<string, { x: number; y: number }>>({});
  const [wander, setWander] = useState<{ uid: string; x: number; y: number }[]>([]);
  const residents = useMemo(() => {
    const list: Owned[] = [];
    const follow = game.owned.find((o) => o.uid === game.followUid);
    if (follow) list.push(follow);
    for (const u of game.training) { const o = game.owned.find((x) => x.uid === u); if (o && list.length < 3 && !list.includes(o)) list.push(o); }
    return list;
  }, [game.owned, game.followUid, game.training]);
  useEffect(() => {
    const place = () => setWander(residents.map((o) => ({ uid: o.uid, x: 14 + Math.random() * 72, y: 60 + Math.random() * 30 })));
    place();
    const t = window.setInterval(place, 3600);
    return () => window.clearInterval(t);
  }, [residents.map((o) => o.uid).join(",")]);
  const posOf = (id: string) => dragPos[id] ?? game.furniturePos[id] ?? FURN_DEFAULT_POS[id] ?? { x: 50, y: 70 };
  const moveTo = (clientX: number, clientY: number) => {
    const id = dragRef.current; const el = roomRef.current;
    if (!id || !el) return;
    const r = el.getBoundingClientRect();
    const x = Math.min(95, Math.max(5, ((clientX - r.left) / r.width) * 100));
    const y = Math.min(94, Math.max(14, ((clientY - r.top) / r.height) * 100));
    setDragPos((p) => ({ ...p, [id]: { x, y } }));
  };
  const endDrag = () => {
    const id = dragRef.current;
    if (id && dragPos[id]) {
      const pos = dragPos[id]!;
      setGame((g) => g ? { ...g, furniturePos: { ...g.furniturePos, [id]: pos } } : g);
      toast(`${FURNITURE.find((f) => f.id === id)?.name}已摆到新位置`);
    }
    dragRef.current = null;
  };
  const comfort = comfortOf(game);
  const exclGot = game.owned.some((o) => speciesById(o.speciesId).chainId === 980);
  const exclHave = game.legendShards["excl-980"] ?? 0;
  return (
    <div>
      <div ref={roomRef} className="relative overflow-hidden rounded-3xl shadow" aria-label="家园房间：拖拽家具自由摆放"
        style={{ height: 320, border: "1px solid rgba(216,178,106,.6)", background: "linear-gradient(180deg,#3a3266 0%,#4a3f78 46%,#6b543a 47%,#8a6a44 100%)", touchAction: "none" }}
        onPointerMove={(e) => moveTo(e.clientX, e.clientY)}
        onPointerUp={endDrag} onPointerLeave={endDrag}>
        {/* 后墙与侧墙透视 */}
        <div aria-hidden className="absolute inset-x-[9%] top-0" style={{ height: "47%", background: "linear-gradient(180deg,#57498c,#463a74)", borderLeft: "2px solid rgba(255,243,207,.25)", borderRight: "2px solid rgba(255,243,207,.25)" }} />
        <div aria-hidden className="absolute left-0 top-0" style={{ width: "9%", height: "47%", background: "linear-gradient(90deg,#2e2752,#463a74)", clipPath: "polygon(0 0,100% 0,100% 100%,0 118%)" }} />
        <div aria-hidden className="absolute right-0 top-0" style={{ width: "9%", height: "47%", background: "linear-gradient(270deg,#2e2752,#463a74)", clipPath: "polygon(0 0,100% 0,100% 118%,0 100%)" }} />
        {/* 窗户：窗外是当前家园背景 */}
        <div aria-hidden className="absolute overflow-hidden" style={{ left: "37%", top: "5%", width: "26%", height: "34%", borderRadius: "46% 46% 8px 8px", border: "3px solid #8a6a44", boxShadow: "inset 0 0 0 2px rgba(255,243,207,.5), 0 4px 14px rgba(0,0,0,.4)" }}>
          <img src={homeBgImg(game)} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2" style={{ background: "#8a6a44" }} />
          <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2" style={{ background: "#8a6a44" }} />
        </div>
        {/* 木地板透视纹 + 踢脚线 */}
        <div aria-hidden className="absolute inset-x-0 bottom-0" style={{ height: "53%",
          background: "repeating-linear-gradient(90deg,rgba(0,0,0,.16) 0 2px,transparent 2px 52px),repeating-linear-gradient(0deg,rgba(0,0,0,.13) 0 2px,transparent 2px 30px),linear-gradient(180deg,#9a7648,#6e5130)",
          transform: "perspective(320px) rotateX(38deg)", transformOrigin: "top center" }} />
        <div aria-hidden className="absolute inset-x-0" style={{ top: "46.2%", height: 7, background: "linear-gradient(180deg,#c9a86a,#8a6a44)", boxShadow: "0 2px 6px rgba(0,0,0,.35)" }} />
        {/* 家具：拖拽自由摆放，纵深缩放 */}
        {FURNITURE.filter((f) => game.furniture.includes(f.id)).map((f) => {
          const pos = posOf(f.id);
          const scale = 0.62 + (pos.y / 100) * 0.62;
          const w = (FURN_SIZE[f.id] ?? 24) * scale;
          return (
            <button key={f.id} type="button" aria-label={`家具${f.name}，拖拽摆放位置`}
              className="absolute select-none"
              style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${w}%`, transform: "translate(-50%,-82%)", zIndex: Math.round(pos.y), touchAction: "none", cursor: "grab", background: "none", border: "none", padding: 0 }}
              onPointerDown={(e) => { dragRef.current = f.id; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }}>
              <img src={FURN_IMG[f.id]} alt={f.name} draggable={false} className="pointer-events-none w-full select-none"
                style={{ filter: "drop-shadow(0 8px 10px rgba(0,0,0,.45))", transform: f.id === "rug" ? "scaleY(.55)" : undefined }} />
              <span className="pointer-events-none absolute inset-x-0 -bottom-1 text-center text-[9px] font-black text-white" style={{ textShadow: "0 1px 4px rgba(0,0,0,.9)" }}>{f.name}</span>
            </button>
          );
        })}
        {game.furniture.length === 0 && (
          <p className="absolute inset-x-4 top-[56%] text-center text-sm font-black text-white/90" style={{ textShadow: "0 2px 8px rgba(0,0,0,.8)" }}>
            房间空空的——去家园商店买家具，买了就会出现在这里，还能拖拽摆放位置
          </p>
        )}
        {/* 精灵在房间活动 */}
        {residents.map((o) => {
          const w = wander.find((x) => x.uid === o.uid) ?? { x: 50, y: 78 };
          const sp = speciesById(o.speciesId);
          return (
            <button key={o.uid} type="button" aria-label={`房间里的${sp.name}，点击互动`}
              className="absolute select-none"
              style={{ left: `${w.x}%`, top: `${w.y}%`, transform: "translate(-50%,-92%)", zIndex: Math.round(w.y) + 40, transition: "left 3.4s ease-in-out, top 3.4s ease-in-out", background: "none", border: "none", padding: 0 }}
              onClick={() => toast(`${sp.name}在房间里开心地转了个圈，亲密度+1`)}>
              <span className="anim-bob block"><SpiritArt sp={sp} size={54} variant="full" /></span>
              <span className="pointer-events-none block text-center text-[9px] font-black text-white" style={{ textShadow: "0 1px 4px rgba(0,0,0,.9)" }}>{sp.name}</span>
            </button>
          );
        })}
        <span className="absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[11px] font-black text-white" style={{ background: "rgba(16,20,52,.78)", border: "1px solid rgba(216,178,106,.6)" }}>
          {HOME_BGS.find((b) => b.id === game.homeBg)?.name} · 舒适度 {comfort}
        </span>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-bold text-[#c9c2e0]">拖拽家具自由摆放，位置自动保存；精灵会在房间里活动。</span>
        <button type="button" className="btn-soft ml-auto !px-2.5 !py-1.5 text-xs" aria-label="重置家具布局"
          onClick={() => { setDragPos({}); setGame((g) => g ? { ...g, furniturePos: {} } : g); toast("家具布局已重置"); }}>重置布局</button>
        {!exclGot && comfort >= 60 && (
          <button type="button" className="btn-primary !px-3 !py-1.5 text-xs" aria-label={`领取家园专属精灵碎片，当前${exclHave}/5`}
            onClick={() => {
              let msg = "";
              setGame((g) => { if (!g) return g; const [n, m] = grantExclusiveShard(g, 980, 20); msg = m; return n; });
              window.setTimeout(() => toast(msg || "家园专属碎片已领取"), 60);
            }}>舒适度达标 · 领专属碎片 {exclHave}/5</button>
        )}
      </div>
      <ExclusiveCard game={game} chain={980} />
    </div>
  );
}

/* ---------------- v1.5.8 主线故事面板 ---------------- */
function storyQuestDone(game: GameState, chapter: number, quest: number): boolean {
  const region = REGIONS[chapter];
  if (!region) return false;
  if (quest === 0) return game.cleared.includes(`${region.id}-1`) || game.dexCaught.some((id) => speciesById(id).habitat === chapter);
  if (quest === 1) return game.cleared.includes(`${region.id}-2`);
  return game.cleared.includes(`${region.id}-3`);
}
function StoryPanel({ game, update, toast, goMap }: {
  game: GameState; update: (fn: (g: GameState) => GameState) => void; toast: (m: string) => void; goMap: () => void;
}) {
  const [dialog, setDialog] = useState<number | null>(null);
  const chapter = Math.min(18, game.story.chapter);
  const done = chapter >= 18;
  const region = done ? null : REGIONS[chapter]!;
  const lines = done ? null : STORY_LINES[chapter]!;
  const dialogLines = lines && region ? [
    { who: STORY_NPCS[chapter]!, npc: chapter % 10, text: lines.intro },
    { who: "雾蚀教团·黑袍使者", npc: 9, text: lines.villain },
    { who: "星穹的低语", npc: 4, text: lines.star },
    { who: game.trainer, npc: -1, text: `走吧，先探查${region.name}，把教团的阴谋一层层揭开。` },
  ] : [];
  const claim = (quest: number) => {
    const id = `story-${chapter}-${quest}`;
    if (game.story.claimed.includes(id) || !storyQuestDone(game, chapter, quest)) return;
    const r = storyRewardOf(chapter, quest);
    let shardMsg = "";
    update((g) => {
      let next: GameState = { ...g, gold: g.gold + r.gold, gems: g.gems + r.gems,
        bag: { ...g.bag, candy: g.bag.candy + r.candy, stone: g.bag.stone + r.stone, saintStone: g.bag.saintStone + r.saintStone, legendBall: g.bag.legendBall + r.legendBall },
        story: { ...g.story, claimed: [...g.story.claimed, id], chapter: quest === 2 ? Math.min(18, g.story.chapter + 1) : g.story.chapter } };
      if (quest === 2 && (chapter % 3 === 2 || chapter === 17)) {
        const [n2, msg] = grantExclusiveShard(next, 1100, 20 + chapter * 2); next = n2; shardMsg = msg;
      }
      return next;
    });
    toast(quest === 2
      ? `第${chapter + 1}章完成！金币+${r.gold} 钻石+${r.gems}${chapter < 17 ? `，第${chapter + 2}章「${REGIONS[chapter + 1]!.name}」开启` : "，主线完结！"}`
      : `主线任务完成：金币+${r.gold}${r.gems ? ` 钻石+${r.gems}` : ""} 糖果+${r.candy}`);
    window.setTimeout(() => { if (shardMsg) toast(shardMsg); }, 400);
  };
  const questLabels = region ? [
    `探查${region.name}（通关关卡一或捕捉本地区精灵）`,
    `深入${region.name}（通关关卡二）`,
    `守护者决战（击败${region.name}Boss）`,
  ] : [];
  return (
    <section className={`${panel} mt-2 p-3.5`} style={panelStyle} aria-label="主线故事">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="flex items-center gap-1.5 text-[15px] font-bold text-[#f3e7c8]">
          <span className="ui-icon-chip !h-6 !w-6"><GameIcon name="scroll" size={14} /></span>主线故事 · 星核之蚀
        </h2>
        <span className="rounded-full px-2 py-0.5 text-[11px] font-black text-[#ffd54f]" style={{ background: "rgba(216,178,106,.16)", border: "1px solid rgba(216,178,106,.45)" }}>
          {done ? "主线完结" : `第${chapter + 1}/18章 · ${region!.name}`}
        </span>
        <span className="ml-auto text-[11px] font-bold text-[#c9c2e0]">章节进度 {Math.min(18, chapter)}/18</span>
      </div>
      <div className="mt-1.5"><HpBar hp={Math.min(18, chapter)} max={18} h={6} /></div>
      {done ? (
        <p className="mt-2 text-sm font-bold leading-6 text-[#f3e7c8]">
          蚀月魔神的封印重新稳固，六大明星团在星穹之下向你致意。星核之蚀的故事完结了——但收集与挑战永远不会结束，去明星殿堂和竞技场继续你的传说吧。
        </p>
      ) : (
        <>
          <p className="mt-2 text-[13px] font-bold leading-6 text-[#e8dfc8]">
            雾蚀教团正在各地抽取「星核」，妄图唤醒沉睡的蚀月魔神。本章目的地：<b className="text-[#ffe9a8]">{region!.name}</b>——{lines!.intro}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" className="btn-primary !px-3.5 !py-2 text-sm" aria-label={`观看第${chapter + 1}章剧情对话`}
              onClick={() => setDialog(0)}>▶ 剧情对话</button>
            <button type="button" className="btn-soft !px-3.5 !py-2 text-sm" aria-label={`前往地图${region!.name}推进主线`}
              onClick={goMap}>前往{region!.name} →</button>
          </div>
          <div className="mt-2.5 space-y-1.5" aria-label="本章任务">
            {questLabels.map((label, q) => {
              const id = `story-${chapter}-${q}`;
              const claimed = game.story.claimed.includes(id);
              const finished = storyQuestDone(game, chapter, q);
              const r = storyRewardOf(chapter, q);
              const prevClaimed = q === 0 || game.story.claimed.includes(`story-${chapter}-${q - 1}`);
              return (
                <div key={id} className="flex items-center gap-2 rounded-2xl px-2.5 py-2"
                  style={{ background: claimed ? "rgba(46,125,80,.22)" : "rgba(255,255,255,.05)", border: `1px solid ${claimed ? "rgba(120,220,160,.55)" : "rgba(216,178,106,.35)"}` }}>
                  <span aria-hidden className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black"
                    style={{ background: claimed ? "#2b7a4b" : finished ? "#e8c578" : "rgba(255,255,255,.14)", color: claimed || finished ? "#fff" : "#c9c2e0" }}>
                    {claimed ? "✓" : q + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-black text-[#f3e7c8]">{label}</span>
                    <span className="block text-[11px] font-bold text-[#c9c2e0]">奖励 金币+{r.gold}{r.gems ? ` · 钻石+${r.gems}` : ""} · 糖果+{r.candy}{r.stone ? " · 进化石+1" : ""}{r.saintStone ? ` · 通圣石+${r.saintStone}` : ""}{r.legendBall ? " · 传说球+1" : ""}{q === 2 && (chapter % 3 === 2 || chapter === 17) ? " · 主线专属碎片" : ""}</span>
                  </span>
                  <button type="button" disabled={claimed || !finished || !prevClaimed}
                    aria-label={claimed ? `主线任务${q + 1}已领取` : finished ? `领取主线任务${q + 1}奖励` : `主线任务${q + 1}未完成`}
                    onClick={() => claim(q)}
                    className="btn-primary shrink-0 !px-3 !py-1.5 text-xs disabled:opacity-45">
                    {claimed ? "已完成" : finished ? (prevClaimed ? "领取奖励" : "先领上一任务") : "进行中"}
                  </button>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] font-bold leading-4 text-[#c9c2e0]">明星伏笔：{lines!.star}</p>
        </>
      )}
      <ExclusiveCard game={game} chain={1100} />
      {dialog !== null && dialogLines[dialog] && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label={`第${chapter + 1}章剧情对话`}>
          <div className="anim-pop w-full max-w-md rounded-[24px] p-4" style={panelStyle}>
            <div className="flex items-start gap-3">
              {dialogLines[dialog]!.npc >= 0
                ? <NpcPortrait index={dialogLines[dialog]!.npc} size={56} />
                : <TrainerAvatar outfit={game.outfit} size={46} />}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-black text-[#ffd54f]">{dialogLines[dialog]!.who}</p>
                <p className="mt-1 text-[15px] font-bold leading-7 text-[#f7ecd2]">{dialogLines[dialog]!.text}</p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <button type="button" className="btn-soft flex-1" aria-label="跳过剧情对话" onClick={() => setDialog(null)}>跳过</button>
              <button type="button" className="btn-primary flex-1" aria-label={dialog + 1 < dialogLines.length ? "下一句对话" : "结束剧情对话"}
                onClick={() => {
                  if (dialog + 1 < dialogLines.length) setDialog(dialog + 1);
                  else { setDialog(null); update((g) => ({ ...g, story: { ...g.story, seen: Array.from(new Set([...g.story.seen, `story-${chapter}-dialog`])) } })); }
                }}>
                {dialog + 1 < dialogLines.length ? `下一句（${dialog + 1}/${dialogLines.length}）` : "出发！"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}


/* ---------------- v1.5.8 圣阶祭坛：晋升圣阶只能在此举行仪式 ---------------- */
function SaintAltarPanel({ game, setGame, toast }: {
  game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState | null>>; toast: (m: string) => void;
}) {
  const [ritual, setRitual] = useState<string | null>(null);
  const candidates = game.owned.filter((o) => o.level >= 100 && !o.saint)
    .sort((a, b) => ownedPower(b) - ownedPower(a));
  const saints = game.owned.filter((o) => o.saint);
  const ascend = (o: Owned) => {
    if (game.bag.saintStone < 1) { toast("通圣石不足：噩梦/圣阶日常副本、至高团战掉落，或商店 8000 金币购买。"); return; }
    setRitual(o.uid);
    window.setTimeout(() => {
      setGame((g) => g ? { ...g, bag: { ...g.bag, saintStone: g.bag.saintStone - 1 },
        owned: g.owned.map((x) => x.uid === o.uid ? { ...x, saint: true, affection: 100 } : x) } : g);
      setRitual(null);
      toast(`圣光降临！${speciesById(o.speciesId).name}在圣阶祭坛晋升圣阶：上限150、全属性+18%、克制所有非圣阶且不受克制（圣阶对圣阶恢复正常克制）。`);
    }, 1600);
  };
  return (
    <div className="space-y-2.5">
      <div className="relative overflow-hidden rounded-3xl shadow" style={{ border: "1px solid rgba(255,213,79,.65)" }}>
        <img src={bgAltar} alt="圣阶祭坛场景" className="h-36 w-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(10,13,36,.2),rgba(10,13,36,.8))" }} />
        <div className="absolute bottom-2.5 left-3 right-3">
          <p className="text-xl font-black text-[#ffe9a8]" style={{ textShadow: "0 2px 10px rgba(0,0,0,.85)" }}>圣阶祭坛</p>
          <p className="text-xs font-bold text-white/92">晋升圣阶只能在此举行仪式 · 通圣石 ×{game.bag.saintStone} · 已晋升圣阶 {saints.length} 只</p>
        </div>
        {ritual && (
          <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ background: "radial-gradient(circle at 50% 45%,rgba(255,236,160,.5),rgba(10,13,36,.55) 72%)" }} aria-live="polite">
            <span className="anim-evo-pillar block h-24 w-14" style={{ background: "linear-gradient(180deg,rgba(255,248,220,.95),rgba(255,213,79,.25))", clipPath: "polygon(38% 100%,62% 100%,88% 0,12% 0)" }} aria-hidden />
            <p className="anim-glow mt-1 text-base font-black text-[#fff3cf]">圣阶仪式进行中…</p>
          </div>
        )}
      </div>
      <div className="rounded-3xl bg-white/85 p-3.5 shadow">
        <p className="text-sm font-black text-[#243b6b]">可晋升的精灵（Lv.100 · 未圣阶）</p>
        {candidates.length === 0 ? (
          <p className="mt-1.5 text-sm font-bold leading-6 text-[#6b7ba8]">
            还没有满100级的精灵。把主力练到 Lv.100，带上通圣石（现有 {game.bag.saintStone} 枚）来祭坛举行仪式，
            晋升后上限150、全属性+18%、克制所有非圣阶。背包里不能直接使用通圣石。
          </p>
        ) : (
          <div className="mt-2 space-y-1.5">
            {candidates.map((o) => { const sp = speciesById(o.speciesId); return (
              <div key={o.uid} className="flex items-center gap-2.5 rounded-2xl px-2.5 py-2" style={{ background: "rgba(216,178,106,.16)", border: "1px solid rgba(216,178,106,.5)" }}>
                <SpiritArt sp={sp} size={48} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-black text-[#243b6b]">{sp.name} Lv.{o.level}</span>
                  <span className="block text-[11px] font-bold text-[#6b7ba8]">战力 {fmtN(ownedPower(o))} · 晋升后上限150 · 全属性+18%</span>
                </span>
                <button type="button" className="btn-primary shrink-0 !px-3 !py-2 text-xs" disabled={!!ritual || game.bag.saintStone < 1}
                  aria-label={`在圣阶祭坛为${sp.name}举行晋升仪式，消耗通圣石1枚，现有${game.bag.saintStone}枚`}
                  onClick={() => ascend(o)}>
                  {game.bag.saintStone < 1 ? "缺通圣石" : "举行仪式"}
                </button>
              </div>); })}
          </div>
        )}
        {saints.length > 0 && (
          <p className="mt-2 text-[11px] font-bold text-[#6b7ba8]">已晋升圣阶：{saints.map((o) => speciesById(o.speciesId).name).join(" · ")}</p>
        )}
      </div>
    </div>
  );
}

function LongTerm({ game, setGame, toast, onBattle, place, onGoTown }: {
  game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState | null>>;
  toast: (m: string) => void; onBattle: (stage: Stage) => void;
  place: MapPlace; onGoTown?: () => void;
}) {
  const today = todayStr();
  const themeEl = ELEMENT_IDS[Math.floor(Date.now() / 86400000) % ELEMENT_IDS.length]!;
  const themeElement = ELEMENTS[themeEl].label;
  const themeOk = game.team.filter(Boolean).some((u) => { const o = game.owned.find((x) => x.uid === u); return !!o && speciesById(o.speciesId).el === themeEl; });
  const dispatchOwned = game.dispatch ? game.owned.find((o) => o.uid === game.dispatch!.uid) : null;
  const dispatchReady = game.dispatch ? Date.now() - game.dispatch.at >= 60000 : false;
  const follow = game.owned.find((o) => o.uid === game.followUid);
  return (
    <div className="mt-5 space-y-3">
      <h3 className="text-xl font-black text-[#ffd54f]" style={{ textShadow: "0 2px 10px rgba(0,0,0,.7)" }}>{PLACE_TITLE[place]}</h3>
      {place === "arena" && (<div className="rounded-3xl bg-white/85 p-4 shadow">
        <div className="font-black text-[#243b6b]">本周主题挑战 · {themeElement}系之周</div>
        <p className="text-sm text-[#6b7ba8]">阵容带{themeElement}系精灵即可领取主题奖励（每日一次）。{themeOk ? "阵容已满足" : "阵容暂无该系精灵"}</p>
        <button className="btn-soft mt-2"disabled={!themeOk || game.themeClaimDate === today}
          onClick={() => { setGame((g) => g ? { ...g, themeClaimDate: today, gold: g.gold + 150, bag: { ...g.bag, candy: g.bag.candy + 2 } } : g); toast("主题奖励到账：+150金币 +2糖果"); }}>
          {game.themeClaimDate === today ? "今日已领取" : "领取主题奖励"}
        </button>
      </div>)}
      {place === "arena" && <ArenaPanel game={game} setGame={setGame} toast={toast} onBattle={onBattle} />}
      {place === "saint" && <SaintAltarPanel game={game} setGame={setGame} toast={toast} />}
      {place === "tower" && <TowerPanel game={game} setGame={setGame} toast={toast} onBattle={onBattle} />}
      {place === "dungeon" && <DungeonPanel game={game} onBattle={onBattle} />}
      {place === "explore" && <ExplorePanel game={game} setGame={setGame} toast={toast} />}
      {place === "explore" && (<div className="rounded-3xl bg-white/85 p-4 shadow">
        <div className="font-black text-[#243b6b]">精灵派遣</div>
        {dispatchOwned ? (
          <div className="mt-1 flex items-center gap-3">
            <SpiritArt sp={speciesById(dispatchOwned.speciesId)} size={52} />
            <div className="flex-1 text-sm text-[#6b7ba8]">{speciesById(dispatchOwned.speciesId).name}正在外面工作…{dispatchReady ? "已经回来啦！" : "约1分钟后回来"}</div>
            <button className="btn-primary"disabled={!dispatchReady} onClick={() => {
              setGame((g) => g ? { ...g, dispatch: null, gold: g.gold + 180, bag: { ...g.bag, candy: g.bag.candy + 2 }, owned: g.owned.map((o) => o.uid === dispatchOwned.uid ? { ...o, affection: Math.min(100, o.affection + 3) } : o) } : g);
              toast("派遣收益：+180金币 +2糖果，好感+3");
            }}>领取收益</button>
          </div>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {game.owned.filter((o) => !game.backpack.includes(o.uid)).slice(0, 6).map((o) => (
              <button key={o.uid} className="btn-soft !px-2 text-sm" onClick={() => { setGame((g) => g ? { ...g, dispatch: { uid: o.uid, at: Date.now() } } : g); toast(` ${speciesById(o.speciesId).name}出发工作啦，约1分钟后回来`); }}>
                派{speciesById(o.speciesId).name}
              </button>
            ))}
            {game.owned.every((o) => game.backpack.includes(o.uid)) && <p className="text-sm text-[#6b7ba8]">仓库里没有精灵，先捕捉或把背包精灵移回仓库，就能派它出去工作。</p>}
          </div>
        )}
      </div>)}
      {place === "home" && (<div className="rounded-3xl bg-gradient-to-br from-[#fff3d6] to-[#ffe0ec] p-4 shadow">
        <div className="font-black text-[#243b6b]">精灵小屋</div>
        <div className="mt-2 flex items-center gap-3">
          {follow && <SpiritArt sp={speciesById(follow.speciesId)} size={78} variant="full" />}
          <div className="flex-1 text-sm leading-6 text-[#6b4a2b]">
            跟随精灵：{follow ? speciesById(follow.speciesId).name : "未设置"}<br />
             收集奖杯：图鉴 {game.dexCaught.length}/{SPECIES.length} · 明星 {STAR_CHAIN_IDS.size ? [...STAR_CHAIN_IDS].filter((c) => game.owned.some((o) => speciesById(o.speciesId).chainId === c)).length : 0}/30
          </div>
        </div>
        <button className="btn-primary mt-2"disabled={game.houseGiftDate === today}
          onClick={() => { setGame((g) => g ? { ...g, houseGiftDate: today, bag: { ...g.bag, gift: g.bag.gift + 1, candy: g.bag.candy + 2 } } : g); toast("小屋每日礼物：+1星光礼物 +2糖果"); }}>
          {game.houseGiftDate === today ? "今日礼物已领" : "领小屋每日礼物"}
        </button>
      </div>)}
      {place === "home" && <HomeRoom game={game} setGame={setGame} toast={toast} />}
      {(place === "home" || place === "shop") && (<div className="overflow-hidden rounded-3xl shadow"aria-label={place === "shop" ? "家园商店：购买家具与背景" : "家园小屋"}>
        <div className="relative">
          <img src={homeBgImg(game)} alt="" className="h-28 w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <div className="absolute bottom-2 left-3 right-3 flex flex-wrap items-end gap-2">
            <span className="text-lg font-black text-white" style={{ textShadow: "0 2px 8px rgba(0,0,0,.8)" }}> 家园 · {HOME_BGS.find((b) => b.id === game.homeBg)?.name}</span>
            <span className="rounded-full px-2.5 py-1 text-xs font-black text-[#3a2a08]" style={{ background: "linear-gradient(90deg,#e8c578,#ffd54f)" }}>舒适度 {comfortOf(game)}</span>
            <span className="text-xs font-bold text-white/90">家具 {game.furniture.length}/{FURNITURE.length} · 训练 {game.training.length}/5</span>
          </div>
          <div className="absolute right-2 top-2 flex gap-1 text-lg" aria-hidden>
            {FURNITURE.filter((f) => game.furniture.includes(f.id)).slice(-6).map((f) => <ItemIcon key={f.id} id={f.id} size={30} />)}
          </div>
        </div>
        <div className="bg-white/85 p-3">
          <p className="text-xs font-bold text-[#6b7ba8]">{place === "shop"
            ? "在主城家园商店购买家具与背景，买了自动布置到地图上的家园小屋，舒适度越高仓库亲密度与训练速率越快。"
            : "这是地图上的家园小屋，默认就是一间小屋。家具和背景要去中央主城的家园商店购买，买了才会布置到这里变样。"}</p>
          {place === "home" && (
            <div className="mt-2">
              <p className="text-xs font-black text-[#243b6b]">已布置家具：{game.furniture.length ? FURNITURE.filter((f) => game.furniture.includes(f.id)).map((f) => `${f.name}`).join(" · ") : "还没有家具，小屋空空的"}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5"aria-label="切换已购买的家园背景">
                {HOME_BGS.filter((b) => game.ownedBgs.includes(b.id)).map((b) => (
                  <button key={b.id} type="button"disabled={game.homeBg === b.id} aria-label={`切换家园背景为${b.name}`}
                    onClick={() => { setGame((g) => g ? { ...g, homeBg: b.id } : g); toast(`家园背景换成「${b.name}」`); }}
                    className="btn-soft !px-2.5 !py-1.5 text-xs">{game.homeBg === b.id ? " " : ""}{b.name}</button>
                ))}
              </div>
              {onGoTown && <button type="button" className="btn-primary mt-2"aria-label="去中央主城家园商店购买家具和背景" onClick={onGoTown}> 去主城家园商店买家具/背景</button>}
            </div>
          )}
          {place === "shop" && (<div className="mt-2 grid grid-cols-2 gap-1.5">
            {FURNITURE.map((f) => {
              const ownedF = game.furniture.includes(f.id);
              return (
                <button key={f.id} type="button"disabled={ownedF} aria-label={ownedF ? `${f.name}已布置，舒适度+${f.comfort}` : `用${f.price}金币购买${f.name}，舒适度+${f.comfort}`}
                  onClick={() => {
                    if (game.gold < f.price) { toast(` ${f.name}需要 ${fmtN(f.price)} 金币（现有 ${fmtN(game.gold)}），去金币副本/关卡刷吧。`); return; }
                    setGame((g) => g ? { ...g, gold: g.gold - f.price, furniture: [...g.furniture, f.id] } : g);
                    toast(`${f.name}已放入房间！去家园小屋拖拽摆放位置，舒适度 +${f.comfort}（现 ${comfortOf(game) + f.comfort}）`);
                  }}
                  className="flex items-center gap-2.5 rounded-2xl p-2 text-left transition active:scale-95 disabled:opacity-75"
                  style={{ background: ownedF ? "rgba(63,125,85,.32)" : "linear-gradient(160deg,rgba(216,178,106,.22),rgba(216,178,106,.07))", border: `1px solid ${ownedF ? "rgba(120,220,160,.6)" : "rgba(216,178,106,.55)"}`, color: "#f3e7c8" }}>
                  <ItemIcon id={f.id} size={62} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-black">{f.name}</span>
                    <span className="block text-[10px] font-bold leading-4 text-[#c9c2e0]">{f.desc} · 舒适度 +{f.comfort}</span>
                    <span className="mt-0.5 flex items-center gap-1 text-[11px] font-black text-[#ffd54f]">{ownedF ? "已布置" : <><ItemIcon id="gold" size={14} />{fmtN(f.price)}</>}</span>
                  </span>
                </button>
              );
            })}
          </div>)}
          {place === "shop" && (<div className="mt-2 grid grid-cols-3 gap-1.5"aria-label="家园背景商店">
            {HOME_BGS.map((b) => {
              const ownedB = game.ownedBgs.includes(b.id);
              const active = game.homeBg === b.id;
              return (
                <button key={b.id} type="button"aria-label={active ? `当前家园背景${b.name}` : ownedB ? `切换家园背景为${b.name}，舒适度+${b.comfort}` : `预览并购买家园背景${b.name}，${b.gold ? `${b.gold}金币` : ""}${b.gems ? `${b.gems}钻石` : ""}，舒适度+${b.comfort}`}
                  onClick={() => {
                    if (active) return;
                    if (!ownedB && (game.gold < b.gold || game.gems < b.gems)) { toast(` ${b.name}需要 ${b.gold ? `${fmtN(b.gold)}金币` : ""}${b.gems ? `${b.gems}钻石` : ""}（现有金币 ${fmtN(game.gold)} · 钻石 ${game.gems}）。`); return; }
                    setGame((g) => g ? { ...g, gold: g.gold - (ownedB ? 0 : b.gold), gems: g.gems - (ownedB ? 0 : b.gems), ownedBgs: Array.from(new Set([...g.ownedBgs, b.id])), homeBg: b.id } : g);
                    toast(`家园背景换成「${b.name}」，首页背景同步切换，舒适度现 ${comfortOf({ ...game, homeBg: b.id })}`);
                  }}
                  className="overflow-hidden rounded-2xl text-left transition active:scale-95" style={{ border: active ? "2px solid #ffd54f" : "1px solid rgba(216,178,106,.5)" }}>
                  <img src={b.img} alt={`${b.name}背景预览`} className="h-20 w-full object-cover"loading="lazy" />
                  <span className="block bg-black/55 px-1.5 py-1 text-[10px] font-black text-white">{b.name} · 舒适+{b.comfort}<br />{active ? "使用中" : ownedB ? "点击切换" : `${b.gold ? `${fmtN(b.gold)} ` : ""}${b.gems ? `${b.gems}` : ""}`}</span>
                </button>
              );
            })}
          </div>)}
        </div>
      </div>)}
    </div>
  );
}


/* ---------------- 合体祭坛：双精灵/三精灵合体得到合体精灵 ---------------- */
function FusionAltar({ game, update, showToast }: {
  game: GameState; update: (fn: (g: GameState) => GameState) => void; showToast: (m: string) => void;
}) {
  const [sizeTab, setSizeTab] = useState<2 | 3>(2);
  const [recipeLimit, setRecipeLimit] = useState(15);
  const [confirm, setConfirm] = useState<FusionRecipe | null>(null);
  const [ceremony, setCeremony] = useState<FusionRecipe | null>(null);
  const materialOf = (chainId: number, levelNeed: number): Owned | undefined =>
    game.owned
      .filter((o) => speciesById(o.speciesId).chainId === chainId && speciesById(o.speciesId).isFinal && o.speciesId < 10000
        && !game.team.includes(o.uid) && !game.locked.includes(o.uid))
      .sort((x, y) => (y.level >= levelNeed ? 1 : 0) - (x.level >= levelNeed ? 1 : 0) || y.level - x.level)[0];
  const statusOf = (recipe: FusionRecipe) => {
    const mats = recipe.members.map((c) => materialOf(c, recipe.levelNeed));
    const missing = recipe.members.filter((_c, i) => !mats[i]);
    const lowLevel = recipe.members.filter((_c, i) => mats[i] && mats[i]!.level < recipe.levelNeed);
    const stoneOk = game.bag.stone >= recipe.stoneCost;
    return { mats, missing, lowLevel, stoneOk, ready: missing.length === 0 && lowLevel.length === 0 && stoneOk };
  };
  const doFusion = (recipe: FusionRecipe) => {
    const { mats, ready } = statusOf(recipe);
    if (!ready) return;
    const fusedSpecies = speciesById(recipe.speciesId);
    const fused: Owned = {
      uid: uid(), speciesId: recipe.speciesId,
      level: Math.max(...mats.map((m) => m!.level)), exp: 0,
      star: Math.max(...mats.map((m) => m!.star)), affection: 40,
      talent: mats[0]!.talent, rune: Math.max(...mats.map((m) => m!.rune)),
      nature: mats[0]!.nature, iv: Math.max(...mats.map((m) => m!.iv ?? 0)),
      fusion: 10000 + recipe.id, shiny: mats.some((m) => m!.shiny),
    };
    const matUids = new Set(mats.map((m) => m!.uid));
    update((g) => ({
      ...g,
      owned: [...g.owned.filter((o) => !matUids.has(o.uid)), fused],
      backpack: g.backpack.filter((u) => !matUids.has(u)),
      team: g.team.map((u) => (u && matUids.has(u) ? null : u)),
      followUid: g.followUid && matUids.has(g.followUid) ? fused.uid : g.followUid,
      bag: { ...g.bag, stone: g.bag.stone - recipe.stoneCost },
      dexCaught: Array.from(new Set([...g.dexCaught, recipe.speciesId])),
      dexSeen: Array.from(new Set([...g.dexSeen, recipe.speciesId])),
    }));
    setConfirm(null);
    setCeremony(recipe);
    showToast(`合体成功！【${fusedSpecies.name}】诞生，已送回家园仓库！`);
  };
  const recipes = FUSION_RECIPES.filter((r) => r.size === sizeTab);
  const gotCount = FUSION_RECIPES.filter((r) => game.dexCaught.includes(r.speciesId)).length;
  return (
    <>
      <SectionTitle icon="dna">合体祭坛 · 双合体 {FUSION_DUO_COUNT} 组 / 三合一 {FUSION_TRIO_COUNT} 组</SectionTitle>
      <p className="mt-0.5 text-xs font-bold text-[#6f6a85]">
        指定精灵合体得到全新合体精灵（独立立绘/名字/超杀，图鉴「合体精灵」分类，进度 {gotCount}/{FUSION_RECIPES.length}）。
        材料需终局形态：双合体 Lv.30+进化石×2，三合一 Lv.40+进化石×3。合体消耗材料精灵（不保留），上阵/锁定中的不能作材料，合体前二次确认。
      </p>
      <div className="mt-2 flex gap-1.5"role="tablist"aria-label="合体配方分类">
        {([2, 3] as const).map((sz) => (
          <button key={sz} type="button"role="tab"aria-selected={sizeTab === sz} aria-label={sz === 2 ? "双精灵合体配方" : "三精灵合体配方"}
            onClick={() => { setSizeTab(sz); setRecipeLimit(15); }}
            className={`flex-1 rounded-full py-2 text-sm font-black transition active:scale-95 ${sizeTab === sz ? "btn-primary" : "btn-soft"}`}>
            {sz === 2 ? `双精灵合体（${FUSION_DUO_COUNT}）` : `三精灵合体（${FUSION_TRIO_COUNT}）`}
          </button>
        ))}
      </div>
      <div className="mt-2 max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
        {recipes.slice(0, recipeLimit).map((recipe) => {
          const fusedSpecies = speciesById(recipe.speciesId);
          const members = recipe.members.map((c) => chainFinalOf(c));
          const st = statusOf(recipe);
          const got = game.dexCaught.includes(recipe.speciesId);
          return (
            <div key={recipe.id} className="flex items-center gap-1.5 rounded-2xl bg-white/60 px-2 py-1.5">
              <div className="flex shrink-0 items-center">
                {members.map((m, i) => (
                  <span key={m.id} className="flex items-center">
                    {i > 0 && <span aria-hidden className="text-xs font-black text-[#8a7a55]">＋</span>}
                    <SpiritArt sp={m} size={30} silhouette={!st.mats[i]} />
                  </span>
                ))}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-black leading-tight text-[#2b2440]">{members.map((m) => m.name).join("＋")}</div>
                <div className="text-[11px] font-bold leading-tight text-[#6a1b9a]">→ {fusedSpecies.name}{got ? " ✓已收集" : ""} · Lv.{recipe.levelNeed}+进化石×{recipe.stoneCost}</div>
              </div>
              <SpiritArt sp={fusedSpecies} size={34} silhouette={!got && !st.ready} />
              <button type="button"disabled={!st.ready} aria-label={`合体得到${fusedSpecies.name}${st.ready ? "" : "，材料未齐"}`}
                onClick={() => setConfirm(recipe)}
                className="btn-primary shrink-0 !px-3 !py-1.5 text-xs disabled:opacity-45">
                {st.ready ? "合体" : st.missing.length > 0 ? `缺${members[recipe.members.indexOf(st.missing[0]!)]!.name}` : st.lowLevel.length > 0 ? `需Lv.${recipe.levelNeed}` : `缺进化石`}
              </button>
            </div>
          );
        })}
        {recipes.length > recipeLimit && (
          <button type="button"aria-label="显示更多合体配方" onClick={() => setRecipeLimit(recipeLimit + 30)}
            className="btn-soft mx-auto block !py-2 text-xs">显示更多配方（还剩 {recipes.length - recipeLimit} 组）</button>
        )}
      </div>
      {confirm && (() => {
        const fusedSpecies = speciesById(confirm.speciesId);
        const { mats } = statusOf(confirm);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"role="dialog"aria-modal="true"aria-label="确认合体">
            <div className="anim-pop w-full max-w-sm rounded-3xl p-5 text-center" style={panelStyle}>
              <h3 className="text-lg font-black text-[#f3e7c8]"> 确认合体？</h3>
              <div className="mt-3 flex items-end justify-center">
                {mats.map((m, i) => (
                  <span key={m!.uid} className={i > 0 ? "-ml-4" : ""}><SpiritArt sp={speciesById(m!.speciesId)} size={76} variant="full" /></span>
                ))}
              </div>
              <p className="mt-2 text-sm font-bold leading-relaxed text-[#e8dfc8]">
                {mats.map((m) => `${speciesById(m!.speciesId).name} Lv.${m!.level}`).join(" ＋ ")}<br />
                将合体为【{fusedSpecies.name}】，消耗进化石×{confirm.stoneCost}。<br />
                <span className="text-[#ffb3d9]">材料精灵将被消耗、不保留，此操作不可撤销。</span>
              </p>
              <div className="mt-4 flex gap-2">
                <button type="button"aria-label="取消合体" onClick={() => setConfirm(null)} className="btn-soft flex-1">再想想</button>
                <button type="button"aria-label={`确认合体为${fusedSpecies.name}`} onClick={() => doFusion(confirm)} className="btn-primary flex-1">确认合体</button>
              </div>
            </div>
          </div>
        );
      })()}
      {ceremony && (() => {
        const fusedSpecies = speciesById(ceremony.speciesId);
        const members = ceremony.members.map((c) => SPECIES.find((x) => x.chainId === c && x.isFinal)!);
        return (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden p-4"role="dialog"aria-modal="true"aria-label="合体演出"
            style={{ background: `radial-gradient(circle at 50% 42%, ${ELEMENTS[fusedSpecies.el].color}55, rgba(8,6,36,.92) 74%)` }}>
            <div className="anim-evo-pillar pointer-events-none absolute bottom-0 left-1/2 h-[86%] w-28 -translate-x-1/2 rounded-full"
              style={{ background: `linear-gradient(180deg, transparent, ${ELEMENTS[fusedSpecies.el].color}aa, #ffffffcc)`, filter: "blur(6px)" }} aria-hidden />
            <div className="relative flex items-end justify-center opacity-80">
              {members.map((m, i) => (
                <span key={m.id} className={i > 0 ? "-ml-8" : ""}><SpiritArt sp={m} size={92} variant="full" /></span>
              ))}
            </div>
            <div className="anim-ult-cutin relative -mt-6" style={{ filter: `drop-shadow(0 0 36px ${ELEMENTS[fusedSpecies.el].color})` }}>
              <SpiritArt sp={fusedSpecies} size={210} variant="full" />
            </div>
            <div className="relative mt-1 text-sm font-black tracking-[.45em] text-[#ffd54f]"> {ceremony.size === 3 ? "三 精 灵 合 体" : "双 精 灵 合 体"} </div>
            <div className="anim-ult-name relative text-center text-4xl font-black text-white" style={{ fontFamily: '"Songti SC","STSong","SimSun",serif', textShadow: `0 3px 0 rgba(0,0,0,.5), 0 0 38px ${ELEMENTS[fusedSpecies.el].color}` }}>
              {fusedSpecies.name}！
            </div>
            <p className="relative mt-2 max-w-sm text-center text-sm font-bold text-white/90">{fusedSpecies.desc}</p>
            <button type="button"aria-label="收下合体精灵" onClick={() => setCeremony(null)} className="btn-primary relative mt-4 !px-8">收下它</button>
          </div>
        );
      })()}
    </>
  );
}

type OutfitSrc = "shop" | "arena" | "dungeon";
const OUTFIT_ITEMS: { id: string; slot: string; icon: string; name: string; gold: number; gems: number; src: OutfitSrc }[] = [
  { id: "hat-cap", slot: "hat", icon: "", name: "训练师鸭舌帽", gold: 500, gems: 0, src: "shop" },
  { id: "hat-crown", slot: "hat", icon: "", name: "冠军皇冠", gold: 0, gems: 120, src: "shop" },
  { id: "hat-wig", slot: "hat", icon: "", name: "火焰假发", gold: 1500, gems: 0, src: "shop" },
  { id: "hat-wizard", slot: "hat", icon: "", name: "魔术礼帽", gold: 2000, gems: 0, src: "shop" },
  { id: "hat-cat", slot: "hat", icon: "", name: "黑猫耳发箍", gold: 0, gems: 0, src: "dungeon" },
  { id: "hat-witch", slot: "hat", icon: "", name: "星月巫师帽", gold: 0, gems: 0, src: "dungeon" },
  { id: "hat-silverwig", slot: "hat", icon: "", name: "银月长假发", gold: 0, gems: 0, src: "dungeon" },
  { id: "hat-pirate", slot: "hat", icon: "", name: "海盗船长帽", gold: 2600, gems: 0, src: "shop" },
  { id: "hat-knight", slot: "hat", icon: "", name: "骑士羽盔", gold: 0, gems: 0, src: "arena" },
  { id: "hat-icecrown", slot: "hat", icon: "", name: "冰雪女王冠", gold: 0, gems: 0, src: "arena" },
  { id: "hat-flamehelm", slot: "hat", icon: "", name: "熔火魔盔", gold: 0, gems: 0, src: "arena" },
  { id: "hat-sakura", slot: "hat", icon: "", name: "樱花流苏簪", gold: 0, gems: 0, src: "arena" },
  { id: "eyes-sun", slot: "eyes", icon: "", name: "酷炫墨镜", gold: 800, gems: 0, src: "shop" },
  { id: "eyes-star", slot: "eyes", icon: "", name: "星星眼镜", gold: 1200, gems: 0, src: "shop" },
  { id: "eyes-round", slot: "eyes", icon: "", name: "学者圆框镜", gold: 0, gems: 0, src: "arena" },
  { id: "eyes-goggles", slot: "eyes", icon: "", name: "飞空护目镜", gold: 0, gems: 0, src: "arena" },
  { id: "eyes-heart", slot: "eyes", icon: "", name: "心动粉镜", gold: 0, gems: 0, src: "arena" },
  { id: "eyes-monocle", slot: "eyes", icon: "", name: "贵族单片镜", gold: 0, gems: 0, src: "arena" },
  { id: "top-hoodie", slot: "top", icon: "", name: "星穹卫衣", gold: 1000, gems: 0, src: "shop" },
  { id: "top-armor", slot: "top", icon: "", name: "道馆武道服", gold: 2500, gems: 0, src: "shop" },
  { id: "top-dress", slot: "top", icon: "", name: "星光连衣裙", gold: 0, gems: 80, src: "shop" },
  { id: "top-mage", slot: "top", icon: "", name: "紫夜魔法袍", gold: 0, gems: 0, src: "dungeon" },
  { id: "top-sailor", slot: "top", icon: "", name: "海军学院服", gold: 0, gems: 0, src: "dungeon" },
  { id: "top-panda", slot: "top", icon: "", name: "熊猫连帽衫", gold: 0, gems: 0, src: "dungeon" },
  { id: "top-pirate", slot: "top", icon: "", name: "船长礼服外套", gold: 4200, gems: 0, src: "shop" },
  { id: "top-knight", slot: "top", icon: "", name: "圣骑士铠甲", gold: 0, gems: 0, src: "arena" },
  { id: "top-icegown", slot: "top", icon: "", name: "冰雪女王礼服", gold: 0, gems: 0, src: "arena" },
  { id: "top-lava", slot: "top", icon: "", name: "熔火战甲", gold: 0, gems: 0, src: "arena" },
  { id: "top-kimono", slot: "top", icon: "", name: "樱花和服", gold: 0, gems: 0, src: "arena" },
  { id: "bottom-jeans", slot: "bottom", icon: "", name: "冒险牛仔裤", gold: 600, gems: 0, src: "shop" },
  { id: "bottom-skirt", slot: "bottom", icon: "", name: "舞者裙装", gold: 1400, gems: 0, src: "shop" },
  { id: "bottom-black", slot: "bottom", icon: "", name: "骑士黑长裤", gold: 0, gems: 0, src: "arena" },
  { id: "bottom-plaidskirt", slot: "bottom", icon: "", name: "樱格百褶裙", gold: 0, gems: 0, src: "arena" },
  { id: "bottom-iceskirt", slot: "bottom", icon: "", name: "冰晶长裙", gold: 0, gems: 0, src: "arena" },
  { id: "bottom-plaidpants", slot: "bottom", icon: "", name: "熔格战裤", gold: 0, gems: 0, src: "arena" },
  { id: "shoes-run", slot: "shoes", icon: "", name: "疾风跑鞋", gold: 700, gems: 0, src: "shop" },
  { id: "shoes-boots", slot: "shoes", icon: "", name: "探险长靴", gold: 1600, gems: 0, src: "shop" },
  { id: "shoes-canvas", slot: "shoes", icon: "", name: "骑士帆布鞋", gold: 0, gems: 0, src: "arena" },
  { id: "shoes-crystal", slot: "shoes", icon: "", name: "水晶高跟鞋", gold: 0, gems: 0, src: "arena" },
  { id: "shoes-snow", slot: "shoes", icon: "", name: "雪绒长靴", gold: 0, gems: 0, src: "arena" },
  { id: "shoes-flameboots", slot: "shoes", icon: "", name: "熔火战靴", gold: 0, gems: 0, src: "arena" },
  { id: "board-skate", slot: "board", icon: "", name: "星纹滑板", gold: 3000, gems: 0, src: "shop" },
  { id: "board-surf", slot: "board", icon: "", name: "海浪冲浪板", gold: 0, gems: 100, src: "shop" },
  { id: "board-wings", slot: "board", icon: "", name: "圣阶羽翼", gold: 0, gems: 200, src: "shop" },
  { id: "board-flame", slot: "board", icon: "", name: "烈焰滑板", gold: 0, gems: 0, src: "arena" },
  { id: "board-dragon", slot: "board", icon: "", name: "黑龙之翼", gold: 0, gems: 0, src: "arena" },
  { id: "board-ice", slot: "board", icon: "", name: "冰晶滑板", gold: 0, gems: 0, src: "arena" },
  { id: "board-butterfly", slot: "board", icon: "", name: "幻蝶之翼", gold: 0, gems: 0, src: "arena" },
];
const OUTFIT_SRC_LABEL: Record<OutfitSrc, string> = { shop: "商店购买", arena: "竞技场赛季奖励", dungeon: "日常副本掉落" };
const TRAINER_BASES = [
  { id: "asia-boy", name: "晨星少年" }, { id: "asia-girl", name: "月华少女" },
  { id: "euro-boy", name: "烈阳少年" }, { id: "euro-girl", name: "星辉少女" },
] as const;
/* v1.5.7 真穿戴：素体 + 按穿戴形状重绘的服装图层（背饰在身后、滑板在脚下、帽子眼镜盖最上，宽度按素体体型缩放）。
   主城行走、首页头像、战斗训练师位、试穿间共用同一组件，穿什么 everywhere 都看得见。 */
function TrainerAvatar({ outfit, size = 44 }: { outfit: Record<string, string>; size?: number }) {
  const gender = ["asia-boy", "asia-girl", "euro-boy", "euro-girl"].includes(outfit.gender ?? "") ? outfit.gender! : "asia-boy";
  const skin = ["fair", "natural", "wheat", "deep"].includes(outfit.skin ?? "") ? outfit.skin! : "natural";
  const base = TRAINER_BASE_IMG[skin === "natural" ? gender : `${gender}-${skin}`] ?? trainerAsiaBoy;
  const fit = TRAINER_FIT[gender] ?? 1;
  const worn = (k: string) => outfit[k] ?? "";
  const layer = (id: string) => {
    const img = WEAR_FIT_IMG[id];
    if (!id || !img) return null;
    return <img key={id} src={img} alt="" aria-hidden draggable={false}
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
      style={{ transform: `scaleX(${fit})`, transformOrigin: "50% 50%" }} />;
  };
  const hat = worn("hat");
  return (
    <span aria-hidden className={`relative shrink-0 ${size >= 900 ? "block w-full" : "inline-block"}`}
      style={size >= 900 ? { width: "100%", aspectRatio: "512 / 640" } : { width: size, height: Math.round(size * 1.25) }}>
      {/* 背饰/滑板在身后脚下 → 素体 → 下装 → 上装 → 鞋 → 前发 → 手 → 帽子/假发 → 眼镜 */}
      {layer(worn("board"))}
      <img src={base} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full select-none" />
      {layer(worn("bottom"))}
      {layer(worn("top"))}
      {layer(worn("shoes"))}
      {!HAIR_HIDE_HAT.has(hat) && HAIR_FRONT_IMG[gender] && (
        <img src={HAIR_FRONT_IMG[gender]} alt="" aria-hidden draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full select-none" />)}
      {HANDS_IMG[`${gender}-${skin}`] && (
        <img src={HANDS_IMG[`${gender}-${skin}`]} alt="" aria-hidden draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full select-none" />)}
      {layer(hat)}
      {layer(worn("eyes"))}
    </span>
  );
}
function TownView({ game, update, showToast, onReset, onBattle, goTab, lang, onLang }: {
  game: GameState; update: (fn: (g: GameState) => GameState) => void; showToast: (m: string) => void; onReset: () => void;
  onBattle: (stage: Stage & { poolIds?: number[] }, grantId?: number) => void; goTab: (t: Tab) => void; lang: Lang; onLang: (l: Lang) => void;
}) {
  const [itemQuery, setItemQuery] = useState("");
  /* v1.5.3 主城分页：广场一屏场景 + 每栋建筑单独窗口，禁止长堆叠 */
  type TownPage = "plaza" | "center" | "shop" | "treasure" | "outfit" | "homeShop" | "npc" | "altar" | "challenge" | "vip" | "settings";
  const [townPage, setTownPage] = useState<TownPage>("plaza");
  const [centerTab, setCenterTab] = useState<"daily" | "ach">("daily");
  const [shopTab, setShopTab] = useState<"goods" | "eggs" | "dex">("goods");
  const [chalTab, setChalTab] = useState<"title" | "elite" | "planet" | "king" | "quest">("title");
  const [altarTab, setAltarTab] = useState<"fusion" | "breed">("fusion");
  const [outfitSlot, setOutfitSlot] = useState("all");
  const [previewOutfit, setPreviewOutfit] = useState<string | null>(null);
  const segTabs = <K extends string>(opts: readonly (readonly [K, string])[], val: K, set: (v: K) => void, label: string) => (
    <nav className="mt-3 grid gap-1 rounded-2xl p-1" style={{ gridTemplateColumns: `repeat(${opts.length},1fr)`, background: "rgba(14,17,42,.85)", border: "1px solid rgba(216,178,106,.4)" }} role="tablist"aria-label={label}>
      {opts.map(([k, l]) => (
        <button key={k} type="button"role="tab"aria-selected={val === k} aria-label={l} onClick={() => set(k)}
          className="rounded-xl px-1 py-2 text-[12px] font-black transition active:scale-95"
          style={{ background: val === k ? "linear-gradient(180deg,#f6e7c1,#dcc08a)" : "transparent", color: val === k ? "#3d2f10" : "#b9c6ee" }}>{l}</button>
      ))}
    </nav>
  );
  const [itemCat, setItemCat] = useState("全部");
  const vipLv = vipLevelOf(game.vipPoints);
  const perks = vipPerks(vipLv);
  const badges = badgesOf(game);
  const dailyTasks = [
    { id: "battle1", icon: "swords"as IconName, label: "完成 1 场战斗", progress: game.daily.battles, goal: 1, reward: "金币 +100", apply: (g: GameState) => ({ ...g, gold: g.gold + 100 }) },
    { id: "win2", icon: "medal"as IconName, label: "赢得 2 场胜利", progress: game.daily.wins, goal: 2, reward: "经验糖果 ×2", apply: (g: GameState) => ({ ...g, bag: { ...g.bag, candy: g.bag.candy + 2 } }) },
    { id: "capture1", icon: "target"as IconName, label: "捕捉 1 只精灵", progress: game.daily.captures, goal: 1, reward: "高级球 ×1", apply: (g: GameState) => ({ ...g, bag: { ...g.bag, superBall: g.bag.superBall + 1 } }) },
  ];
  const achievements = [
    { id: "dex10", icon: "book"as IconName, label: "图鉴收集 10 只", progress: game.dexCaught.length, goal: 10, reward: "金币 +300", apply: (g: GameState) => ({ ...g, gold: g.gold + 300 }) },
    { id: "dex30", icon: "book"as IconName, label: "图鉴收集 30 只", progress: game.dexCaught.length, goal: 30, reward: "钻石 +50", apply: (g: GameState) => ({ ...g, gems: g.gems + 50 }) },
    { id: "dex60", icon: "crown"as IconName, label: "图鉴收集 60 只", progress: game.dexCaught.length, goal: 60, reward: "钻石 +120", apply: (g: GameState) => ({ ...g, gems: g.gems + 120 }) },
    { id: "clear6", icon: "map"as IconName, label: "通关 6 个关卡", progress: game.cleared.length, goal: 6, reward: "进化石 ×1", apply: (g: GameState) => ({ ...g, bag: { ...g.bag, stone: g.bag.stone + 1 } }) },
    { id: "clear18", icon: "castle"as IconName, label: "通关 18 个关卡", progress: game.cleared.length, goal: 18, reward: "钻石 +200", apply: (g: GameState) => ({ ...g, gems: g.gems + 200 }) },
    { id: "evo1", icon: "sparkles"as IconName, label: "让精灵进化 1 次", progress: game.totalEvolves, goal: 1, reward: "经验糖果 ×3", apply: (g: GameState) => ({ ...g, bag: { ...g.bag, candy: g.bag.candy + 3 } }) },
  ];
  const shop = [
    { id: "ball", icon: "", name: "精灵球", desc: "捕捉野外精灵", price: 50, apply: (g: GameState) => ({ ...g, bag: { ...g.bag, ball: g.bag.ball + 1 } }) },
    { id: "superBall", icon: "", name: "高级球", desc: "捕捉成功率 +25%（传说+15%）", price: 150, apply: (g: GameState) => ({ ...g, bag: { ...g.bag, superBall: g.bag.superBall + 1 } }) },
    { id: "legendBall", icon: "", name: "传说球", desc: "传说捕捉率 +35%，专为传说打造", price: 2000, apply: (g: GameState) => ({ ...g, bag: { ...g.bag, legendBall: g.bag.legendBall + 1 } }) },
    { id: "saintStone", icon: "", name: "通圣石", desc: "在地图圣阶祭坛为100级精灵晋升圣阶（上限150，克制所有非圣阶），背包内不能直接使用", price: 8000, apply: (g: GameState) => ({ ...g, bag: { ...g.bag, saintStone: g.bag.saintStone + 1 } }) },
    { id: "candy", icon: "", name: "经验糖果", desc: "精灵经验 +70", price: 80, apply: (g: GameState) => ({ ...g, bag: { ...g.bag, candy: g.bag.candy + 1 } }) },
    { id: "stone", icon: "", name: "进化石", desc: "超级进化必需", price: 400, apply: (g: GameState) => ({ ...g, bag: { ...g.bag, stone: g.bag.stone + 1 } }) },
    { id: "shards", icon: "", name: "升星碎片", desc: "精灵升星材料（体力已无限）", price: 120, apply: (g: GameState) => ({ ...g, bag: { ...g.bag, shards: g.bag.shards + 1 } }) },
    ...ELEMENT_IDS.map((el) => ({
      id: `type-${el}`, icon: ELEMENTS[el].label, name: `${ELEMENTS[el].label}系球`,
      desc: `捕捉${ELEMENTS[el].label}系精灵成功率 +30%（传说+30%）`, price: 250,
      apply: (g: GameState) => ({ ...g, typeBalls: { ...g.typeBalls, [el]: (g.typeBalls[el] ?? 0) + 1 } }),
    })),
  ];
  const bagItems = [
    { id: "ball", cat: "捕捉", name: "精灵球", count: game.bag.ball, desc: "捕捉野外精灵的基础球。", source: "商店 50 金币 · 战斗掉落" },
    { id: "superBall", cat: "捕捉", name: "高级球", count: game.bag.superBall, desc: "捕捉成功率 +25%（传说 +15%）。", source: "商店 150 金币 · 每日任务" },
    { id: "legendBall", cat: "捕捉", name: "传说球", count: game.bag.legendBall, desc: "传说捕捉率 +35%，专为传说打造。", source: "商店 2000 金币 · 图鉴里程碑" },
    { id: "saintStone", cat: "养成", name: "通圣石", count: game.bag.saintStone, desc: "去地图「圣阶祭坛」举行仪式，为100级精灵晋升圣阶：上限150、全属性+18%、克制所有非圣阶且不受克制。背包内不能直接使用。", source: "商店 8000 金币 · 噩梦/圣阶日常副本 · 至高团战" },
    ...ELEMENT_IDS.map((el) => ({ id: `type-${el}`, cat: "捕捉", name: `${ELEMENTS[el].label}系球`, count: game.typeBalls[el] ?? 0, desc: `捕捉${ELEMENTS[el].label}系精灵成功率 +30%。`, source: "商店 250 金币" })),
    { id: "candy", cat: "养成", name: "经验糖果", count: game.bag.candy, desc: "喂给精灵 +70 经验（明星升级需双倍经验）。", source: "商店 80 金币 · 经验副本" },
    { id: "stone", cat: "养成", name: "进化石", desc: "超级进化必需材料。", count: game.bag.stone, source: "Boss 掉落 · 商店 400 金币" },
    { id: "shards", cat: "养成", name: "升星碎片", count: game.bag.shards, desc: "精灵升星材料，重复精灵也可转化。", source: "商店 120 金币 · 重复转化" },
    { id: "rune", cat: "养成", name: "灵纹", count: game.owned.reduce((a, o) => a + o.rune, 0), desc: "已刻印在精灵身上的灵纹总等级（最高 5 级）。", source: "精灵详情页刻印" },
    { id: "egg", cat: "特殊", name: "精灵蛋", count: game.egg ? 1 : 0, desc: "培育屋产出，孵化继承性格与个体值。", source: "培育屋" },
    { id: "gift", cat: "特殊", name: "星光礼物", count: game.bag.gift, desc: "送给跟随精灵提升好感。", source: "小屋每日礼物" },
    { id: "potion", cat: "特殊", name: "体力药水", count: game.bag.potion, desc: "体力已无限，可在下方换金币。", source: "旧存档保留" },
    { id: "token", cat: "特殊", name: "明星信物", count: Object.values(game.starTokens).reduce((a, b) => a + b, 0), desc: "挑战上古/至高明星的入场信物（按明星分别计数，见明星殿堂）。", source: "地区 Boss · 连锁探索" },
    { id: "legendShard", cat: "特殊", name: "传说碎片", count: Object.values(game.legendShards).reduce((a, b) => a + b, 0), desc: "集齐 12 枚召唤对应传说试炼（按传说分别计数）。", source: "地区 Boss · 连锁探索" },
    { id: "badge", cat: "特殊", name: "道馆徽章", count: badges, desc: "击败地区守护者获得，集齐 18 枚挑战四天王。", source: "18 地区 Boss" },
  ];
  const claimDaily = (t: typeof dailyTasks[number]) => {
    if (game.daily.claimed.includes(t.id) || t.progress < t.goal) return;
    update((g) => ({ ...t.apply(g), daily: { ...g.daily, claimed: [...g.daily.claimed, t.id] } }));
    showToast(`领取成功：${t.reward}`);
  };
  const claimAll = () => {
    let g = game; let n = 0;
    if (!g.daily.signed) { g = { ...g, gold: g.gold + 200, bag: { ...g.bag, ball: g.bag.ball + 2, candy: g.bag.candy + 1 }, daily: { ...g.daily, signed: true } }; n += 1; }
    for (const t of dailyTasks) if (t.progress >= t.goal && !g.daily.claimed.includes(t.id)) { g = { ...t.apply(g), daily: { ...g.daily, claimed: [...g.daily.claimed, t.id] } }; n += 1; }
    for (const a of achievements) if (a.progress >= a.goal && !g.achievementsClaimed.includes(a.id)) { g = { ...a.apply(g), achievementsClaimed: [...g.achievementsClaimed, a.id] }; n += 1; }
    if (n === 0) { showToast("暂时没有可领取的奖励，完成任务后再来。"); return; }
    const final = g;
    update(() => final);
    showToast(`一键领取完成，共领取 ${n} 份奖励！`);
  };
  const claimAch = (a: typeof achievements[number]) => {
    if (game.achievementsClaimed.includes(a.id) || a.progress < a.goal) return;
    update((g) => ({ ...a.apply(g), achievementsClaimed: [...g.achievementsClaimed, a.id] }));
    showToast(`成就达成：${a.reward}`);
  };
  const TOWN_TITLES: Record<TownPage, string> = { plaza: "中央主城 · 星辉小镇", center: "精灵中心", shop: "商店街", treasure: "星辉珍宝阁", outfit: "星辉形象工坊", homeShop: "家园工坊", npc: "NPC 大厅", altar: "合体祭坛 · 培育屋", challenge: "挑战殿堂", vip: "VIP 会员", settings: "设置" };
  return (
    <div className="pt-2">
      {townPage === "plaza" ? (
        <section className="relative overflow-hidden rounded-[26px] shadow-2xl gold-frame" style={{ height: "min(74dvh, 640px)", minHeight: 540 }} aria-label="中央主城广场">
          <img src={continentImg} alt="中央主城全景：星辉小镇广场与各栋建筑" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(10,13,34,.55),transparent 30%,transparent 62%,rgba(10,13,34,.78))" }} aria-hidden />
          <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-3.5">
            <div>
              <h2 className="text-[21px] font-bold tracking-[.14em] text-[#f7ecd2]" style={{ textShadow: "0 2px 14px rgba(0,0,0,.85)" }}>中央主城 · 星辉小镇</h2>
              <p className="mt-0.5 text-[11px] font-bold text-[#e8dfc8]" style={{ textShadow: "0 1px 8px rgba(0,0,0,.85)" }}>点建筑进入单独窗口</p>
            </div>
            <div className="flex shrink-0 gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-black text-[#ffe9a8]" style={{ background: "rgba(10,13,34,.72)", border: "1px solid rgba(216,178,106,.55)", backdropFilter: "blur(6px)" }}><ItemIcon id="gold" size={16} />{fmtN(game.gold)}</span>
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-black text-[#bfe3ff]" style={{ background: "rgba(10,13,34,.72)", border: "1px solid rgba(216,178,106,.55)", backdropFilter: "blur(6px)" }}><ItemIcon id="gem" size={16} />{fmtN(game.gems)}</span>
            </div>
          </div>
          {([
            { page: "center"as TownPage, img: bgLight, label: "精灵中心", sub: "签到 · 任务", dot: !game.daily.signed, style: { left: "3%", top: "21%" } },
            { page: "shop"as TownPage, img: bgDesert, label: "商店街", sub: "补给 · 精灵蛋", dot: false, style: { left: "37%", top: "15%" } },
            { page: "treasure"as TownPage, img: bgAltar, label: "星辉珍宝阁", sub: "珍宝道具", dot: false, style: { right: "3%", top: "21%" } },
            { page: "challenge"as TownPage, img: arenaImg, label: "挑战殿堂", sub: "称号 · 四天王", dot: false, style: { left: "37%", top: "40%" } },
            { page: "outfit"as TownPage, img: bgSky, label: "形象工坊", sub: "训练师装扮", dot: false, style: { left: "3%", top: "50%" } },
            { page: "homeShop"as TownPage, img: bgForest, label: "家园工坊", sub: "家具 · 背景", dot: false, style: { right: "3%", top: "50%" } },
          ]).map((b) => (
            <button key={b.page} type="button"aria-label={`进入${b.label}：${b.sub}`} onClick={() => setTownPage(b.page)}
              className="absolute z-10 w-[27%] max-w-[128px] overflow-hidden rounded-2xl text-left transition active:scale-95"
              style={{ ...b.style, border: "1px solid rgba(232,197,120,.75)", boxShadow: "0 14px 32px rgba(3,5,20,.55), inset 0 0 0 1px rgba(255,243,207,.15)" }}>
              <img src={b.img} alt="" aria-hidden className="block h-14 w-full object-cover sm:h-16" />
              {b.dot && <span className="red-dot absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full" style={{ background: "#e05555", boxShadow: "0 0 0 2px rgba(14,17,42,.85)" }} aria-hidden />}
              <span className="block px-2 py-1.5" style={{ background: "linear-gradient(180deg,rgba(24,28,64,.92),rgba(12,15,40,.96))" }}>
                <span className="block truncate text-[12px] font-black tracking-wide text-[#f7ecd2]">{b.label}</span>
                <span className="block truncate text-[10px] font-bold text-[#b9c6ee]">{b.sub}</span>
              </span>
            </button>
          ))}
          <div className="absolute bottom-[76px] left-1/2 z-10 flex -translate-x-1/2 flex-col items-center" aria-hidden>
            <span className="anim-bob"><TrainerAvatar outfit={game.outfit} size={64} /></span>
            <span className="mt-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-black text-[#ffe9a8]" style={{ background: "rgba(10,13,34,.82)", border: "1px solid rgba(216,178,106,.6)" }}>{game.trainer} · Lv.{game.playerLevel} {TRAINER_TITLES[game.titleTier]}</span>
          </div>
          <nav className="absolute inset-x-2.5 bottom-2.5 z-20 grid grid-cols-5 gap-1.5"aria-label="主城快捷入口">
            <button type="button"aria-label="进入NPC大厅" onClick={() => setTownPage("npc")} className="flex flex-col items-center gap-1 rounded-2xl px-1 py-2 transition active:scale-95" style={{ background: "rgba(14,17,42,.78)", border: "1px solid rgba(216,178,106,.5)", backdropFilter: "blur(8px)" }}>
              <NpcPortrait index={0} size={30} /><span className="text-[10px] font-black text-[#f3e7c8]">NPC大厅</span>
            </button>
            <button type="button"aria-label="进入合体祭坛与培育屋" onClick={() => setTownPage("altar")} className="flex flex-col items-center gap-1 rounded-2xl px-1 py-2 transition active:scale-95" style={{ background: "rgba(14,17,42,.78)", border: "1px solid rgba(216,178,106,.5)", backdropFilter: "blur(8px)" }}>
              <StatusIcon kind="fusion" size={30} /><span className="text-[10px] font-black text-[#f3e7c8]">合体祭坛</span>
            </button>
            <button type="button"aria-label="一键领取全部可领奖励" onClick={claimAll} className="flex flex-col items-center gap-1 rounded-2xl px-1 py-2 transition active:scale-95" style={{ background: "linear-gradient(180deg,rgba(122,90,30,.9),rgba(74,54,16,.92))", border: "1px solid rgba(255,233,168,.8)", backdropFilter: "blur(8px)" }}>
              <ItemIcon id="gift" size={30} /><span className="text-[10px] font-black text-[#fff3cf]">一键领奖</span>
            </button>
            <button type="button"aria-label="进入VIP会员" onClick={() => setTownPage("vip")} className="flex flex-col items-center gap-1 rounded-2xl px-1 py-2 transition active:scale-95" style={{ background: "rgba(14,17,42,.78)", border: "1px solid rgba(216,178,106,.5)", backdropFilter: "blur(8px)" }}>
              <ItemIcon id="vip" size={30} /><span className="text-[10px] font-black text-[#f3e7c8]">VIP</span>
            </button>
            <button type="button"aria-label="进入设置" onClick={() => setTownPage("settings")} className="flex flex-col items-center gap-1 rounded-2xl px-1 py-2 transition active:scale-95" style={{ background: "rgba(14,17,42,.78)", border: "1px solid rgba(216,178,106,.5)", backdropFilter: "blur(8px)" }}>
              <span className="flex h-[30px] w-[30px] items-center justify-center rounded-full text-[#e8cf96]" style={{ border: "1px solid rgba(216,178,106,.6)", background: "rgba(216,178,106,.14)" }}><GameIcon name="help" size={17} /></span>
              <span className="text-[10px] font-black text-[#f3e7c8]">设置</span>
            </button>
          </nav>
        </section>
      ) : (
        <header className="flex items-center gap-2.5 pt-1">
          <button type="button"aria-label="返回主城广场" onClick={() => setTownPage("plaza")} className="btn-soft shrink-0 !px-3.5 !py-2 text-sm">‹ 主城广场</button>
          <h2 className="min-w-0 flex-1 truncate text-[19px] font-bold tracking-[.1em] text-[#f3e7c8]" style={{ textShadow: "0 2px 12px rgba(0,0,0,.7)" }}>{TOWN_TITLES[townPage]}</h2>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-black text-[#ffe9a8]" style={{ background: "rgba(14,17,42,.8)", border: "1px solid rgba(216,178,106,.5)" }}><ItemIcon id="gold" size={16} />{fmtN(game.gold)}</span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-black text-[#bfe3ff]" style={{ background: "rgba(14,17,42,.8)", border: "1px solid rgba(216,178,106,.5)" }}><ItemIcon id="gem" size={16} />{fmtN(game.gems)}</span>
        </header>
      )}
      {townPage === "center" && segTabs([["daily", "签到与每日任务"], ["ach", "成就"]] as const, centerTab, setCenterTab, "精灵中心页签")}
      {townPage === "shop" && segTabs([["goods", "补给商店"], ["eggs", "精灵蛋"], ["dex", "道具图鉴"]] as const, shopTab, setShopTab, "商店街页签")}
      {townPage === "altar" && segTabs([["fusion", "合体祭坛"], ["breed", "培育屋"]] as const, altarTab, setAltarTab, "祭坛页签")}
      {townPage === "challenge" && segTabs([["title", "训练师称号"], ["elite", "四天王"], ["planet", "星球秘境"], ["king", "系别之王"], ["quest", "任务与交换"]] as const, chalTab, setChalTab, "挑战殿堂页签")}

      {townPage === "center" && centerTab === "daily" && (<>
      <section id="town-center" className={`${panel} mt-3 flex items-center gap-3.5 p-4`} style={panelStyle} aria-label="每日签到">
        <ItemIcon id="gift" size={54} />
        <div className="flex-1">
          <div className="text-base font-black text-[#2b2440]">每日签到</div>
          <div className="text-xs font-bold text-[#6f6a85]">金币 +200 · 精灵球 ×2 · 经验糖果 ×1</div>
        </div>
        <BigButton color={game.daily.signed ? "#9aa3b8" : "#f5a301"} ariaLabel="领取每日签到奖励"disabled={game.daily.signed}
          onClick={() => {
            update((g) => ({ ...g, gold: g.gold + 200, bag: { ...g.bag, ball: g.bag.ball + 2, candy: g.bag.candy + 1 }, daily: { ...g.daily, signed: true } }));
            showToast("签到成功：金币 +200、精灵球 ×2、糖果 ×1");
          }}>
          {game.daily.signed ? "已签到" : "签到领取"}
        </BigButton>
      </section>

      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="每日任务">
        <SectionTitle icon="scroll">每日任务</SectionTitle>
        <div className="mt-2 space-y-2">
          {dailyTasks.map((t) => {
            const claimed = game.daily.claimed.includes(t.id);
            const done = t.progress >= t.goal;
            return (
              <div key={t.id} className="flex items-center gap-3 rounded-2xl bg-white/70 px-3 py-2.5 shadow-inner">
                <span className="ui-icon-chip !h-10 !w-10" aria-hidden><GameIcon name={t.icon} size={20} /></span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-black text-[#2b2440]">{t.label}</div>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="w-24"><HpBar hp={Math.min(t.progress, t.goal)} max={t.goal} h={6} /></div>
                    <span className="text-[11px] font-bold text-[#8a7a55]">{Math.min(t.progress, t.goal)}/{t.goal} · {t.reward}</span>
                  </div>
                </div>
                <button type="button"aria-label={`领取任务奖励：${t.label}`} disabled={!done || claimed} onClick={() => claimDaily(t)}
                  className={`${claimed ? "btn-soft" : "btn-primary"} shrink-0 !px-4 !py-2 text-sm disabled:opacity-45`}>
                  {claimed ? "已领取" : done ? "领取" : "进行中"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      </>)}
      {townPage === "center" && centerTab === "ach" && (<>
      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="成就">
        <SectionTitle icon="medal">成就</SectionTitle>
        <div className="mt-2 space-y-2">
          {achievements.map((a) => {
            const claimed = game.achievementsClaimed.includes(a.id);
            const done = a.progress >= a.goal;
            return (
              <div key={a.id} className="flex items-center gap-3 rounded-2xl bg-white/70 px-3 py-2.5 shadow-inner">
                <span className="ui-icon-chip !h-10 !w-10" aria-hidden><GameIcon name={a.icon} size={20} /></span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-black text-[#2b2440]">{a.label}</div>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="w-24"><HpBar hp={Math.min(a.progress, a.goal)} max={a.goal} h={6} /></div>
                    <span className="text-[11px] font-bold text-[#8a7a55]">{Math.min(a.progress, a.goal)}/{a.goal} · {a.reward}</span>
                  </div>
                </div>
                <button type="button"aria-label={`领取成就奖励：${a.label}`} disabled={!done || claimed} onClick={() => claimAch(a)}
                  className={`${claimed ? "btn-soft" : "btn-primary"} shrink-0 !px-4 !py-2 text-sm disabled:opacity-45`}>
                  {claimed ? "已领取" : done ? "领取" : "未达成"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      </>)}
      {townPage === "altar" && (<>
      {/* 合体祭坛 + 培育屋 */}
      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="合体祭坛与培育屋">
        {altarTab === "fusion" && <FusionAltar game={game} update={update} showToast={showToast} />}
        {altarTab === "breed" && (<><div className="mt-1"><SectionTitle icon="egg">培育屋 · 孵蛋</SectionTitle></div>
        {game.egg ? (
          <div className="mt-1.5 flex flex-wrap items-center gap-2 rounded-2xl bg-white/60 px-3 py-2">
            <span className="text-3xl anim-bob" aria-hidden></span>
            <span className="flex-1 text-sm font-bold text-[#2b2440]">{speciesById(game.egg.speciesId).name}的蛋 · 继承性格【{game.egg.nature}】个体{game.egg.iv} · {Date.now() >= game.egg.hatchAt ? "可以孵化了！" : `约${Math.max(1, Math.ceil((game.egg.hatchAt - Date.now()) / 1000))}秒后孵化`}</span>
            <button type="button" className="btn-soft"aria-label="用经验糖果加速孵化"disabled={Date.now() >= game.egg.hatchAt || game.bag.candy <= 0}
              onClick={() => { update((g) => g.egg ? { ...g, bag: { ...g.bag, candy: g.bag.candy - 1 }, egg: { ...g.egg, hatchAt: Date.now() } } : g); showToast("糖果加速，蛋马上孵化！"); }}>糖果加速</button>
            <button type="button" className="btn-primary"aria-label="孵化精灵蛋"disabled={Date.now() < game.egg.hatchAt}
              onClick={() => { const egg = game.egg!; const baby: Owned = { uid: uid(), speciesId: egg.speciesId, level: 5, exp: 0, star: 0, affection: 20, talent: null, rune: 0, nature: egg.nature, iv: egg.iv };
                update((g) => ({ ...g, egg: null, owned: [...g.owned, baby], dexCaught: Array.from(new Set([...g.dexCaught, egg.speciesId])) }));
                showToast(`孵化成功！${speciesById(egg.speciesId).name}（性格【${egg.nature}】个体${egg.iv}）加入家园仓库！`); }}>孵化</button>
          </div>
        ) : (
          <>
            <p className="mt-0.5 text-xs font-bold text-[#6f6a85]">选两只仓库精灵培育：蛋继承第一只的物种与性格、双亲较高个体值，2 分钟孵化（糖果可加速）。点选两只开始：</p>
            <div className="mt-1.5 flex max-h-28 flex-wrap gap-1 overflow-y-auto pr-1">
              {game.owned.filter((o) => !game.backpack.includes(o.uid)).slice(0, 40).map((o) => {
                const sp = speciesById(o.speciesId);
                return (
                  <button key={o.uid} type="button"aria-label={`选择${sp.name}培育`}
                    onClick={() => {
                      const others = game.owned.filter((x) => x.uid !== o.uid && !game.backpack.includes(x.uid));
                      const partner = others[0];
                      if (!partner) { showToast("仓库里至少要有 2 只精灵才能培育，先抓几只或把背包精灵移回仓库。"); return; }
                      const babySpecies = sp.chainId * 3 + 1;
                      update((g) => ({ ...g, egg: { speciesId: babySpecies, nature: o.nature ?? "均衡", iv: Math.min(31, Math.max(o.iv ?? 0, partner.iv ?? 0) + 2), hatchAt: Date.now() + 120000 } }));
                      showToast(` ${sp.name} 与 ${speciesById(partner.speciesId).name} 培育出一颗蛋，2 分钟后孵化！`);
                    }}
                    className="flex items-center gap-1 rounded-full bg-white/70 py-0.5 pl-0.5 pr-2 text-[11px] font-black text-[#2b2440] shadow-sm transition active:scale-95">
                    <SpiritArt sp={sp} size={22} />{sp.name} Lv.{o.level}
                  </button>
                );
              })}
              {game.owned.filter((o) => !game.backpack.includes(o.uid)).length === 0 && <span className="text-xs font-bold text-[#6f6a85]">仓库暂无精灵，先捕捉或把背包精灵移回仓库。</span>}
            </div>
          </>
        )}
      </>)}
      </section>
      </>)}
      {townPage === "npc" && (<>
      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="NPC大厅">
        <SectionTitle icon="user">NPC 大厅 · 点他们聊聊</SectionTitle>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {([
            { name: "露娜姐姐", role: "精灵中心治疗师", line: "精灵们恢复精神啦，全队亲密度+1", act: () => update((g) => ({ ...g, owned: g.owned.map((o) => g.team.includes(o.uid) ? { ...o, affection: Math.min(100, o.affection + 1) } : o) })) },
            { name: "星辉镇长", role: "小镇镇长", line: "镇长补助金币+150，去精灵中心签到领取", act: () => setTownPage("center") },
            { name: "商人巴图", role: "商店街老板", line: "新到精灵蛋和星辉珍宝，去看看", act: () => setTownPage("treasure") },
            { name: "星图博士", role: "图鉴研究员", line: "图鉴收集越多，全队增益越强", act: () => goTab("spirits") },
            { name: "培育家小葵", role: "精灵蛋培育", line: "送你经验糖果×2，喂跟随精灵吧", act: () => update((g) => ({ ...g, bag: { ...g.bag, candy: g.bag.candy + 2 } })) },
            { name: "占卜师薇拉", role: "命运占卜", line: "今日幸运加持，捕捉保底+1", act: () => update((g) => ({ ...g, capturePity: g.capturePity + 1 })) },
            { name: "灵纹铁匠铁山", role: "灵纹锻造", line: "送你升星碎片×3", act: () => update((g) => ({ ...g, bag: { ...g.bag, shards: g.bag.shards + 3 } })) },
            { name: "对手阿凯", role: "训练师对手", line: "去地图竞技场和我一决高下！", act: () => goTab("map") },
            { name: "渔夫老海", role: "海边渔夫", line: "送你高级球×1，水系精灵等你", act: () => update((g) => ({ ...g, bag: { ...g.bag, superBall: g.bag.superBall + 1 } })) },
            { name: "园艺师花音", role: "家园园艺", line: "家园舒适度越高，亲密度涨越快", act: () => setTownPage("homeShop") },
          ]).map((npc, ni) => (
            <button key={npc.name} type="button"aria-label={`和${npc.name}对话，${npc.role}：${npc.line}`}
              onClick={() => { npc.act(); showToast(`${npc.name}：「${npc.line}」`); }}
              className="flex items-center gap-2.5 rounded-2xl p-2 text-left transition active:scale-95"
              style={{ background: "linear-gradient(160deg,rgba(216,178,106,.16),rgba(255,255,255,.05))", border: "1px solid rgba(216,178,106,.45)" }}>
              <NpcPortrait index={ni} size={54} />
              <span className="min-w-0">
                <span className="block truncate text-sm font-black text-[#f3e7c8]">{npc.name}</span>
                <span className="block truncate text-[11px] font-bold text-[#c9c2e0]">{npc.role}</span>
                <span className="block text-[10px] font-bold text-[#e8cf96]">点我对话</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      </>)}
      {townPage === "outfit" && (<>
      <section className={`${panel} mt-3 overflow-hidden p-0`} style={panelStyle} id="shop-deco"aria-label="星辉形象工坊·训练师装扮">
        <div className="relative">
          <img src={bgSky} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-55" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(12,15,40,.35),rgba(12,15,40,.88))" }} aria-hidden />
          <div className="relative flex gap-3 p-4">
            <div className="relative w-[46%] shrink-0 overflow-hidden rounded-3xl" style={{ border: "1px solid rgba(232,197,120,.8)", boxShadow: "0 18px 40px rgba(3,5,20,.6)" }}>
              <TrainerAvatar outfit={previewOutfit ? { ...game.outfit, [OUTFIT_ITEMS.find((i) => i.id === previewOutfit)?.slot ?? "hat"]: previewOutfit } : game.outfit} size={999} />
              <span className="absolute inset-x-0 bottom-0 px-2 py-1.5 text-center text-[11px] font-black text-[#ffe9a8]" style={{ background: "linear-gradient(180deg,transparent,rgba(8,10,30,.92) 45%)" }}>
                {game.trainer} · {TRAINER_BASES.find((b) => b.id === game.outfit.gender)?.name ?? "训练师"}
              </span>
              {previewOutfit && (
                <span className="anim-pop absolute right-2 top-2 rounded-full px-2.5 py-1 text-[10px] font-black text-[#ffe9a8]" style={{ background: "rgba(10,13,34,.82)", border: "1px solid rgba(255,213,79,.85)", backdropFilter: "blur(6px)" }}>
                  试穿中 · {OUTFIT_ITEMS.find((i) => i.id === previewOutfit)?.name}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-[16px] font-bold tracking-wide text-[#f7ecd2]">试穿间</h3>
              <p className="mt-0.5 text-[11px] font-bold leading-4 text-[#d8d2ea]">已拥有 {game.ownedOutfit.length}/{OUTFIT_ITEMS.length} 件 · 点单品直接穿到身上试看，确认后购买穿戴；主城、首页、战斗里同步显示。</p>
              <div className="mt-2 grid grid-cols-4 gap-1.5"role="tablist"aria-label="选择训练师形象">
                {TRAINER_BASES.map((b) => (
                  <button key={b.id} type="button"role="tab"aria-selected={game.outfit.gender === b.id} aria-label={`选择${b.name}`}
                    onClick={() => update((x) => ({ ...x, outfit: { ...x.outfit, gender: b.id } }))}
                    className="overflow-hidden rounded-xl px-2 pt-1 transition active:scale-95"
                    style={{ border: game.outfit.gender === b.id ? "2px solid #ffd54f" : "1px solid rgba(216,178,106,.5)", boxShadow: game.outfit.gender === b.id ? "0 0 16px rgba(255,213,79,.45)" : undefined }}>
                    <TrainerAvatar outfit={{ gender: b.id, skin: game.outfit.skin ?? "natural" }} size={999} />
                    <span className="block pb-1 text-[10px] font-black text-[#ffe9a8]">{b.name}</span>
                  </button>
                ))}
              </div>
              <div className="mt-2 flex items-center gap-1.5" role="tablist" aria-label="选择肤色">
                <span className="text-[11px] font-black text-[#ffe9a8]">肤色</span>
                {TRAINER_SKINS.map((sk) => (
                  <button key={sk.id} type="button" role="tab" aria-selected={(game.outfit.skin ?? "natural") === sk.id} aria-label={`肤色${sk.name}`}
                    onClick={() => update((x) => ({ ...x, outfit: { ...x.outfit, skin: sk.id } }))}
                    className="flex items-center gap-1 rounded-full py-1 pl-1 pr-2 text-[10px] font-black transition active:scale-95"
                    style={{ background: (game.outfit.skin ?? "natural") === sk.id ? "rgba(255,213,79,.35)" : "rgba(14,17,42,.66)", border: `1px solid ${(game.outfit.skin ?? "natural") === sk.id ? "#ffd54f" : "rgba(216,178,106,.45)"}`, color: "#f3e7c8" }}>
                    <span aria-hidden className="inline-block h-3.5 w-3.5 rounded-full" style={{ background: sk.color, border: "1px solid rgba(0,0,0,.35)" }} />{sk.name}
                  </button>
                ))}
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5"aria-label="已穿戴装备槽">
                {([["hat", "头饰"], ["eyes", "眼镜"], ["top", "上装"], ["bottom", "下装"], ["shoes", "鞋履"], ["board", "坐骑·背饰"]] as const).map(([slot, label]) => {
                  const wornId = game.outfit[slot];
                  return (
                    <button key={slot} type="button"aria-label={wornId ? `${label}槽：${OUTFIT_ITEMS.find((i) => i.id === wornId)?.name ?? ""}，点击卸下` : `${label}槽为空，点击查看${label}货架`}
                      onClick={() => { if (wornId) update((x) => ({ ...x, outfit: { ...x.outfit, [slot]: "" } })); else setOutfitSlot(slot); }}
                      className="flex flex-col items-center gap-0.5 rounded-xl px-1 py-1.5 transition active:scale-95"
                      style={{ background: wornId ? "rgba(255,213,79,.2)" : "rgba(14,17,42,.66)", border: `1px solid ${wornId ? "#ffd54f" : "rgba(216,178,106,.45)"}` }}>
                      {wornId ? <ItemIcon id={wornId} size={34} /> : <span className="flex h-[34px] w-[34px] items-center justify-center rounded-lg text-[#8f97b8]" style={{ border: "1px dashed rgba(216,178,106,.5)" }}><GameIcon name="user" size={16} /></span>}
                      <span className="text-[10px] font-black text-[#e8dfc8]">{label}{wornId ? " · 卸下" : ""}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        <div className="p-4 pt-3">
          {segTabs([["all", "全部"], ["hat", "头饰"], ["eyes", "眼镜"], ["top", "上装"], ["bottom", "下装"], ["shoes", "鞋履"], ["board", "坐骑·背饰"]] as const, outfitSlot, setOutfitSlot, "装扮货架分类")}
          <div className="mt-3 grid grid-cols-4 gap-2">
            {OUTFIT_ITEMS.filter((it) => outfitSlot === "all" || it.slot === outfitSlot).map((it) => {
              const ownedI = game.ownedOutfit.includes(it.id);
              const worn = game.outfit[it.slot] === it.id;
              const previewing = previewOutfit === it.id;
              return (
                <button key={it.id} type="button"aria-label={`预览试穿${it.name}${worn ? "，穿戴中" : ownedI ? "，已拥有" : `，${it.gold ? `${it.gold}金币` : `${it.gems}钻石`}`}`}
                  onClick={() => setPreviewOutfit(it.id)}
                  className="rounded-2xl px-1 pb-2 pt-1.5 text-center transition active:scale-95"
                  style={{ background: previewing ? "linear-gradient(170deg,rgba(255,213,79,.42),rgba(216,178,106,.18))" : "linear-gradient(170deg,rgba(255,255,255,.1),rgba(255,255,255,.04))", border: `1px solid ${previewing || worn ? "#ffd54f" : "rgba(216,178,106,.45)"}`, color: "#f3e7c8" }}>
                  <span className="flex justify-center"><ItemIcon id={it.id} size={56} /></span>
                  <span className="mt-1 block truncate text-[11px] font-black">{it.name}</span>
                  <span className="mt-0.5 flex items-center justify-center gap-1 text-[10px] font-black text-[#ffd54f]">
                    {worn ? "穿戴中" : ownedI ? "已拥有" : it.src === "arena" ? "赛季奖励" : it.src === "dungeon" ? "副本掉落" : <><ItemIcon id={it.gold ? "gold" : "gem"} size={13} />{it.gold ? fmtN(it.gold) : it.gems}</>}
                  </span>
                </button>
              );
            })}
          </div>
          {(() => {
            const it = OUTFIT_ITEMS.find((i) => i.id === previewOutfit);
            if (!it) return <p className="mt-3 text-center text-xs font-bold text-[#a9a3c4]">点任意单品，在上方试穿间预览。</p>;
            const ownedI = game.ownedOutfit.includes(it.id);
            const worn = game.outfit[it.slot] === it.id;
            return (
              <div className="anim-pop mt-3 flex items-center gap-3 rounded-2xl p-3" style={{ background: "linear-gradient(160deg,rgba(216,178,106,.24),rgba(216,178,106,.08))", border: "1px solid rgba(255,213,79,.65)" }}>
                <ItemIcon id={it.id} size={58} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-black text-[#f7ecd2]">{it.name}</div>
                  <div className="flex items-center gap-1 text-xs font-bold text-[#ffd54f]">{worn ? "穿戴中" : ownedI ? "已拥有，可直接穿戴" : it.src !== "shop" ? `${OUTFIT_SRC_LABEL[it.src]} · 不出售` : <><ItemIcon id={it.gold ? "gold" : "gem"} size={15} />{it.gold ? `${fmtN(it.gold)} 金币` : `${it.gems} 钻石`}</>}</div>
                </div>
                <button type="button" className="btn-primary shrink-0 !px-4 !py-2.5 text-sm" disabled={!ownedI && it.src !== "shop"}
                  aria-label={worn ? `卸下${it.name}` : ownedI ? `穿戴${it.name}` : it.src !== "shop" ? `${it.name}来自${OUTFIT_SRC_LABEL[it.src]}` : `购买并穿戴${it.name}`}
                  onClick={() => {
                    if (worn) { update((x) => ({ ...x, outfit: { ...x.outfit, [it.slot]: "" } })); return; }
                    if (!ownedI && (game.gold < it.gold || game.gems < it.gems)) { showToast(`${it.name}需要 ${it.gold ? `${fmtN(it.gold)}金币` : `${it.gems}钻石`}（现有金币 ${fmtN(game.gold)} · 钻石 ${game.gems}）。`); return; }
                    update((x) => ({ ...x, gold: x.gold - (ownedI ? 0 : it.gold), gems: x.gems - (ownedI ? 0 : it.gems),
                      ownedOutfit: Array.from(new Set([...x.ownedOutfit, it.id])), outfit: { ...x.outfit, [it.slot]: it.id } }));
                    showToast(`${it.name}${ownedI ? "已穿戴" : "购买并穿戴成功"}！`);
                  }}>{worn ? "卸下" : ownedI ? "穿戴" : it.src === "arena" ? "去竞技场" : it.src === "dungeon" ? "刷副本得" : "购买穿戴"}</button>
              </div>
            );
          })()}
        </div>
      </section>

      </>)}
      {townPage === "shop" && shopTab === "eggs" && (<>
      <section className={`${panel} mt-3 p-4`} style={panelStyle} id="shop-spirit"aria-label="精灵商店·精灵蛋">
        <SectionTitle icon="egg">精灵蛋 · 即买即孵</SectionTitle>
        <p className="mt-1 text-xs font-bold text-[#6f6a85]">随机蛋：普通60%/稀有30%/史诗10%；精英蛋：稀有55%/史诗35%/传说10%；元素蛋：指定系别稀有60%/史诗30%/传说10%。孵出幼年形态进仓库，闪光概率2%。</p>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {([
            { id: "random", name: "随机精灵蛋", price: 600, el: null as ElementId | null, elite: false },
            { id: "elite", name: "精英精灵蛋", price: 2500, el: null as ElementId | null, elite: true },
            ...ELEMENT_IDS.map((el) => ({ id: `egg-${el}`, name: `${ELEMENTS[el].label}系精灵蛋`, price: 1200, el: el as ElementId | null, elite: false })),
          ]).map((egg) => (
            <button key={egg.id} type="button"aria-label={`购买并孵化${egg.name}，${egg.price}金币`}
              onClick={() => {
                if (game.gold < egg.price) { showToast(` ${egg.name}需要 ${fmtN(egg.price)} 金币（现有 ${fmtN(game.gold)}）。`); return; }
                const roll = Math.random();
                const rarity = egg.elite ? (roll < 0.1 ? 5 : roll < 0.45 ? 4 : 3)
                  : egg.el ? (roll < 0.1 ? 5 : roll < 0.4 ? 4 : 3)
                  : (roll < 0.1 ? 4 : roll < 0.4 ? 3 : 2);
                const pool = SPECIES.filter((x) => x.stage === 0 && x.rarity === rarity && (!egg.el || x.el === egg.el) && !STAR_CHAINS.includes(x.chainId));
                const sp = pool[Math.floor(Math.random() * pool.length)] ?? SPECIES[0]!;
                const shiny = Math.random() < 0.02;
                update((g) => ({ ...g, gold: g.gold - egg.price,
                  owned: [...g.owned, { uid: uid(), speciesId: sp.id, level: 5, exp: 0, star: shiny ? 1 : 0, affection: 10, talent: null, rune: 0, shiny, ...randomNatureIv() }],
                  dexCaught: Array.from(new Set([...g.dexCaught, sp.id])) }));
                showToast(` ${egg.name}孵化成功：${shiny ? "闪光" : ""}${sp.name}（${RARITY_LABEL[sp.rarity]}·${ELEMENTS[sp.el].label}系）已进仓库！`);
              }}
              className="rounded-2xl px-1.5 pb-2.5 pt-2 text-center transition active:scale-95"
              style={{ background: "linear-gradient(170deg,rgba(216,178,106,.3),rgba(216,178,106,.1))", border: "1px solid rgba(216,178,106,.6)", color: "#f3e7c8" }}>
              <span className="relative flex justify-center">
                <ItemIcon id={egg.id === "random" ? "egg-random" : egg.id === "elite" ? "egg-elite" : "egg"} size={58} />
                {egg.el && <span className="absolute -right-1 -top-1"><ElementIcon el={egg.el} size={22} /></span>}
              </span>
              <span className="mt-1 block text-[11px] font-black">{egg.name.replace(/^\S+\s/, "")}</span>
              <span className="mt-0.5 flex items-center justify-center gap-1 text-[11px] font-black text-[#ffd54f]"><ItemIcon id="gold" size={14} />{fmtN(egg.price)}</span>
            </button>
          ))}
        </div>
      </section>

      </>)}
      {townPage === "treasure" && (<>
      <section className={`${panel} mt-3 p-4`} style={panelStyle} id="shop-battle-fun"aria-label="星辉珍宝阁">
        <SectionTitle icon="sparkles">星辉珍宝阁 · 即买即用</SectionTitle>
        <p className="mt-1 text-xs font-bold text-[#c9c2e0]">分类货架：养成珍宝提升亲密度与经验，捕捉珍宝助你收服传说，家园珍宝开出家具与背景。</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {([
            { id: "shiny", name: "闪光喷雾", price: 3000, desc: "跟随精灵变闪光+1星" },
            { id: "cake", name: "亲密度蛋糕", price: 400, desc: "跟随亲密度+20" },
            { id: "toy", name: "心情玩具", price: 300, desc: "心情满格亲密度+5" },
            { id: "exp2", name: "经验双倍卡", price: 800, desc: "全队经验+200" },
            { id: "master", name: "捕捉大师包", price: 5000, desc: "传说球×2高级球×5" },
            { id: "clover", name: "幸运四叶草", price: 1000, desc: "捕捉保底+4" },
            { id: "saintfrag", name: "圣阶碎片", price: 2000, desc: "3枚合成通圣石" },
            { id: "furnbox", name: "家具盲盒", price: 1500, desc: "随机未拥有家具" },
            { id: "bgfrag", name: "背景碎片", price: 1000, desc: "随机解锁家园背景" },
          ]).map((it) => (
            <button key={it.id} type="button"aria-label={`购买${it.name}，${it.price}金币，${it.desc}`}
              onClick={() => {
                if (game.gold < it.price) { showToast(` ${it.name}需要 ${fmtN(it.price)} 金币（现有 ${fmtN(game.gold)}）。`); return; }
                const follow = game.owned.find((o) => o.uid === game.followUid) ?? game.owned[0]!;
                let msg = "";
                update((g) => {
                  let next: GameState = { ...g, gold: g.gold - it.price };
                  if (it.id === "shiny") { next = { ...next, owned: next.owned.map((o) => o.uid === follow.uid ? { ...o, shiny: true, star: Math.min(5, o.star + 1) } : o) }; msg = ` ${speciesById(follow.speciesId).name}闪闪发光，升1星！`; }
                  else if (it.id === "cake") { next = { ...next, owned: next.owned.map((o) => o.uid === follow.uid ? { ...o, affection: Math.min(100, o.affection + 20) } : o) }; msg = ` ${speciesById(follow.speciesId).name}亲密度+20`; }
                  else if (it.id === "toy") { next = { ...next, interact: { ...next.interact, mood: 100 }, owned: next.owned.map((o) => o.uid === follow.uid ? { ...o, affection: Math.min(100, o.affection + 5) } : o) }; msg = "心情满格！"; }
                  else if (it.id === "exp2") { const team = new Set(next.team.filter(Boolean)); next = { ...next, owned: next.owned.map((o) => team.has(o.uid) ? gainExp(o, 200).owned : o) }; msg = "全队经验+200"; }
                  else if (it.id === "master") { next = { ...next, bag: { ...next.bag, legendBall: next.bag.legendBall + 2, superBall: next.bag.superBall + 5 } }; msg = "传说球×2 高级球×5到账"; }
                  else if (it.id === "clover") { next = { ...next, capturePity: next.capturePity + 4 }; msg = `捕捉保底+4（现 ${next.capturePity}）`; }
                  else if (it.id === "saintfrag") {
                    const have = (next.legendShards["saint-frag"] ?? 0) + 1;
                    if (have >= 3) { next = { ...next, legendShards: { ...next.legendShards, "saint-frag": 0 }, bag: { ...next.bag, saintStone: next.bag.saintStone + 1 } }; msg = "圣阶碎片集齐3枚，合成通圣石×1！"; }
                    else { next = { ...next, legendShards: { ...next.legendShards, "saint-frag": have } }; msg = `圣阶碎片 ${have}/3`; }
                  } else if (it.id === "furnbox") {
                    const pool = FURNITURE.filter((f) => !next.furniture.includes(f.id));
                    if (!pool.length) { next = { ...next, gold: next.gold + it.price }; msg = "家具已集齐，盲盒退款"; }
                    else { const f = pool[Math.floor(Math.random() * pool.length)]!; next = { ...next, furniture: [...next.furniture, f.id] }; msg = `开出${f.name}，舒适度+${f.comfort}！`; }
                  } else {
                    const pool = HOME_BGS.filter((b) => !next.ownedBgs.includes(b.id));
                    if (!pool.length) { next = { ...next, gold: next.gold + it.price }; msg = "背景已集齐，碎片退款"; }
                    else { const b = pool[Math.floor(Math.random() * pool.length)]!; next = { ...next, ownedBgs: [...next.ownedBgs, b.id], homeBg: b.id }; msg = `解锁背景「${b.name}」并切换！`; }
                  }
                  return next;
                });
                showToast(msg || `${it.name}使用成功`);
              }}
              className="rounded-2xl px-1.5 pb-2.5 pt-2 text-center transition active:scale-95"
              style={{ background: "linear-gradient(170deg,rgba(150,90,200,.34),rgba(216,178,106,.12))", border: "1px solid rgba(216,178,106,.6)", color: "#f3e7c8", boxShadow: "inset 0 1px 0 rgba(255,243,207,.2), 0 10px 24px rgba(3,5,20,.4)" }}>
              <span className="flex justify-center"><ItemIcon id={it.id} size={64} /></span>
              <span className="mt-1.5 block text-[12px] font-black">{it.name.replace(/^\S+\s/, "")}</span>
              <span className="block text-[10px] font-bold leading-4 opacity-85">{it.desc}</span>
              <span className="mt-1 flex items-center justify-center gap-1 text-[11px] font-black text-[#ffd54f]"><ItemIcon id="gold" size={15} />{fmtN(it.price)}</span>
            </button>
          ))}
        </div>
      </section>

      </>)}
      {townPage === "homeShop" && (<>
      <section className={`${panel} mt-3 p-4`} style={panelStyle} id="shop-home"aria-label="家园工坊·家具与背景">
        <h3 className="flex items-center gap-2 text-base font-black text-[#ffd54f]"><StatusIcon kind="home" size={30} />家园工坊</h3>
        <p className="mt-0.5 text-xs font-bold text-[#c9c2e0]">家具和背景在这里购买，买了自动布置到地图上的家园小屋；小屋默认只是一间空屋，布置后才变样、舒适度才上涨。</p>
        <LongTerm game={game} place="shop"
          setGame={(fn) => update((g) => (fn as (p: GameState) => GameState)(g))} toast={showToast} onBattle={onBattle} />
      </section>
      </>)}
      {townPage === "shop" && shopTab === "goods" && (<>
      <section id="town-shop" className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="商店">
        <SectionTitle icon="shop"sub={<span className="inline-flex items-center gap-1.5 align-middle"><ItemIcon id="gold" size={16} />{game.gold}{perks.shopDiscountPct > 0 && <span className="rounded-md px-1.5 py-0.5 text-[10px] font-bold text-[#e8cf96]" style={{ background: "rgba(216,178,106,.18)", border: "1px solid rgba(216,178,106,.45)" }}>VIP{vipLv} 折扣 -{perks.shopDiscountPct}%</span>}</span>}>精灵商店</SectionTitle>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {shop.map((item) => {
            const price = Math.round(item.price * (1 - perks.shopDiscountPct / 100));
            return (
            <div key={item.id} className="rounded-3xl bg-white/75 p-3 text-center shadow-inner">
              <div className="flex justify-center"><ItemIcon id={item.id} size={52} /></div>
              <div className="mt-1 text-sm font-black text-[#2b2440]">{item.name}</div>
              <div className="text-[11px] font-bold text-[#8a7a55]">{item.desc}</div>
              <button type="button"aria-label={`购买${item.name}，${price}金币`} disabled={game.gold < price}
                onClick={() => { update((g) => ({ ...item.apply(g), gold: g.gold - price })); showToast(`买到了 ${item.name}！金币 -${price}`); }}
                className="btn-primary mt-2 w-full !py-2 text-sm disabled:opacity-45">
                <ItemIcon id="gold" size={17} />{price}{price < item.price ? `（原价${item.price}）` : ""}
              </button>
            </div> );
          })}
        </div>
      </section>

      </>)}
      {townPage === "shop" && shopTab === "dex" && (<>
      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="道具图鉴">
        <SectionTitle icon="backpack"sub={`共 ${bagItems.length} 种道具 · 点分类筛选`}>道具图鉴</SectionTitle>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {["全部", "捕捉", "养成", "特殊"].map((c) => (
            <button key={c} type="button"aria-label={`道具分类${c}`} onClick={() => setItemCat(c)}
              className="rounded-lg px-3 py-1.5 text-xs font-bold transition active:scale-95"
              style={{ background: itemCat === c ? "linear-gradient(180deg,#f6e7c1,#dcc08a)" : "rgba(24,28,64,.8)", color: itemCat === c ? "#3d2f10" : "#c9c2e0", border: "1px solid rgba(216,178,106,.4)" }}>{c}</button>
          ))}
          <input value={itemQuery} onChange={(e) => setItemQuery(e.target.value)} placeholder="搜索道具"aria-label="搜索道具"
            className="min-w-0 flex-1 rounded-full border border-[#e8c578]/60 bg-white/85 px-3 py-1.5 text-sm font-bold text-[#2b2440] outline-none" />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {bagItems.filter((i) => (itemCat === "全部" || i.cat === itemCat) && i.name.includes(itemQuery)).map((item) => (
            <div key={item.id} className="rounded-3xl bg-white/75 p-3 text-center shadow-inner">
              <div className="flex justify-center"><ItemIcon id={item.id} size={52} /></div>
              <div className="mt-0.5 text-xs font-black text-[#2b2440]">{item.name} <span className="text-[#e8590c]">× {item.count}</span></div>
              <div className="text-[11px] font-bold leading-4 text-[#6f6a85]">{item.desc}</div>
              <div className="text-[10px] font-black text-[#b07908]">获得：{item.source}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 text-center">
          <BigButton color="#2fb9e8"ariaLabel="体力药水换金币，体力无限无需喝药"disabled={game.bag.potion <= 0}
            onClick={() => {
              update((g) => ({ ...g, gold: g.gold + 80, bag: { ...g.bag, potion: g.bag.potion - 1 } }));
              showToast("体力已无限，药水换成 +80 金币！");
            }}>
             体力药水换金币（∞ 无需喝药）
          </BigButton>
        </div>
      </section>


      </>)}
      {townPage === "challenge" && chalTab === "title" && (<>
      <TitleTrialPanel game={game} onBattle={onBattle} />
      </>)}
      {townPage === "vip" && (<>
      {/* VIP：只靠钻石充值涨，游玩不给点 */}
      <section className={`${panel} mt-3 p-4`} style={{ background: "linear-gradient(150deg,#3a2a08,#6b4a10 55%,#2b1f08)", border: "1px solid #ffd54f" }} aria-label="VIP会员">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full px-3 py-1 text-base font-black text-[#3a2a08]" style={{ background: "linear-gradient(180deg,#ffe9a8,#e8c578)" }}>VIP{vipLv}</span>
          <span className="text-sm font-black text-[#ffe9a8]">{VIP_TITLES[vipLv - 1]}</span>
          <span className="text-xs font-bold text-[#e8dfc8]">VIP 点数 {game.vipPoints}{vipLv < 10 ? ` · 距 VIP${vipLv + 1} 还差 ${VIP_THRESHOLDS[vipLv]! - game.vipPoints} 点` : " · 已满级"}</span>
        </div>
        <div className="mt-2"><HpBar hp={vipLv >= 10 ? 1 : game.vipPoints - VIP_THRESHOLDS[vipLv - 1]!} max={vipLv >= 10 ? 1 : VIP_THRESHOLDS[vipLv]! - VIP_THRESHOLDS[vipLv - 1]!} h={10} /></div>
        <p className="mt-2 text-xs font-bold leading-5 text-[#e8dfc8]">
          当前特权：经验/金币 +{perks.expGoldPct}% · 捕捉率 +{perks.capturePct}% · 异色率 +{perks.shinyPct.toFixed(1)}% · 商店折扣 -{perks.shopDiscountPct}% · 背包上限 +{perks.backpackBonus}（VIP3 起 +2、VIP7 起再 +3）· 每日 VIP 礼包<br />
          VIP 只靠付费涨：日常任务/成就/战斗不再给 VIP 点，只能用钻石充值购买（单机模拟付费，明码标价）；已涨的 VIP 点不回收。
        </p>
        <div className="mt-2 grid grid-cols-5 gap-1 text-center">
          {VIP_THRESHOLDS.map((t, i) => (
            <div key={t} className="rounded-xl px-1 py-1.5" style={{ background: vipLv >= i + 1 ? "rgba(255,213,79,.28)" : "rgba(255,255,255,.08)", border: "1px solid rgba(255,213,79,.4)" }}>
              <div className="text-[11px] font-black text-[#ffe9a8]">VIP{i + 1}</div>
              <div className="text-[10px] font-bold text-[#e8dfc8]">{t} 点</div>
            </div>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5"aria-label="VIP钻石充值">
          {([[30, 100], [98, 350], [198, 800], [648, 3000]] as const).map(([gems, pts]) => (
            <button key={gems} type="button"aria-label={`用${gems}钻石充值VIP点数${pts}点，现有钻石${game.gems}`}
              onClick={() => {
                if (game.gems < gems) { showToast(`钻石不足：充值 ${pts} VIP 点需 ${gems} 钻石（现有 ${game.gems}），钻石靠成就/明星团战/图鉴获得。`); return; }
                update((g) => ({ ...g, gems: g.gems - gems, vipPoints: g.vipPoints + pts }));
                showToast(`充值成功：VIP 点数 +${pts}（现 ${game.vipPoints + pts}，VIP${vipLevelOf(game.vipPoints + pts)}）`);
              }}
              className="rounded-2xl px-1 py-2 text-center text-xs font-black text-[#3a2a08] transition active:scale-95"
              style={{ background: "linear-gradient(180deg,#ffe9a8,#e8c578)", border: "1px solid #fff3cf" }}>
              {gems}<br /><span className="text-[10px]">VIP点 +{pts}</span>
            </button>
          ))}
        </div>
        <button type="button" className="btn-primary mt-3"disabled={game.vipGiftDate === todayStr()} aria-label="领取每日VIP礼包"
          onClick={() => { update((g) => ({ ...g, vipGiftDate: todayStr(), gold: g.gold + 100 + vipLv * 50, bag: { ...g.bag, candy: g.bag.candy + vipLv, superBall: g.bag.superBall + 1 } }));
            showToast(`VIP${vipLv} 每日礼包：金币 +${100 + vipLv * 50}、糖果 ×${vipLv}、高级球 ×1`); }}>
          {game.vipGiftDate === todayStr() ? "今日 VIP 礼包已领" : `领每日 VIP 礼包（金币+${100 + vipLv * 50} 糖果×${vipLv}）`}
        </button>
      </section>

      </>)}
      {townPage === "challenge" && chalTab === "elite" && (<>
      {/* 四天王 + 冠军（借鉴宝可梦系终局） */}
      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="四天王挑战">
        <SectionTitle icon="crown">四天王 · 冠军之路 <span className="text-xs font-bold text-[#6f6a85]">徽章 {badges}/18 · 进度 {game.eliteCleared}/5</span></SectionTitle>
        <p className="mt-0.5 text-xs font-bold text-[#6f6a85]">集齐 18 枚道馆徽章后开启：依次击败四天王与冠军，解锁至高神话明星挑战。{badges < 18 ? `还差 ${18 - badges} 枚徽章，先去大地图推进地区。` : game.eliteCleared >= 5 ? "你已是冠军！至高神话明星挑战已开放。" : "可以挑战了，带上最强阵容！"}</p>
        <div className="mt-2 grid grid-cols-5 gap-1.5">
          {["焰天王", "澜天王", "森天王", "雷天王", "冠军"].map((name, i) => {
            const chains = [STAR_CHAINS_A[i]!, STAR_CHAINS_B[i]!, STAR_CHAINS_C[i]!, STAR_CHAINS_D[i]!, STAR_CHAINS_E[0]!];
            const poolIds = [chains[i]!, STAR_CHAINS_F[i % 5]!, STAR_CHAINS_A[(i + 1) % 5]!, STAR_CHAINS_C[(i + 2) % 5]!, STAR_CHAINS_E[(i + 1) % 5]!].map((c) => c * 3 + 3);
            const level = 44 + i * 3;
            const unlocked = badges >= 18 && game.eliteCleared >= i;
            return (
              <button key={name} type="button"disabled={!unlocked} aria-label={`挑战${name}，等级${level}`}
                onClick={() => onBattle({ id: `elite-${i}`, region: REGIONS[15]!, regionIndex: 15, index: 2, globalIndex: 99, name: `四天王 · ${name}`, isBoss: true, level, teamSize: 5, energy: 0, recommendPower: level * 5 * 26, poolIds })}
                className="rounded-3xl py-2.5 text-center shadow transition active:scale-95 disabled:opacity-45"
                style={{ background: game.eliteCleared > i ? "linear-gradient(180deg,rgba(63,125,85,.55),rgba(47,93,67,.55))" : "linear-gradient(180deg,#3d2c63,#241a47)", color: game.eliteCleared > i ? "#2b5a3b" : "#ffe9a8" }}>
                <span className="flex justify-center" aria-hidden><GameIcon name={i === 4 ? "crown" : "swords"} size={20} /></span>
                <span className="block text-xs font-black">{name}</span>
                <span className="block text-[10px] font-bold opacity-85">{game.eliteCleared > i ? "✓ 已击败" : `Lv.${level} 五人阵`}</span>
              </button>
            );
          })}
        </div>
      </section>

      </>)}
      {townPage === "challenge" && chalTab === "planet" && (<>
      {/* 星球秘境（借鉴奥拉星系） */}
      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="星球秘境">
        <SectionTitle icon="planet">星球秘境 <span className="text-xs font-bold text-[#6f6a85]">大陆之外的异星世界，徽章达标解锁</span></SectionTitle>
        <div className="mt-2 space-y-2">
          {PLANETS.map((pl) => {
            const pool = planetPool(pl.els);
            const unlocked = badges >= pl.badges;
            const bossId = pool[pool.length - 1]!;
            return (
              <div key={pl.id} className="flex flex-wrap items-center gap-2 rounded-3xl bg-white/70 px-3 py-2.5 shadow-inner">
                <span className="ui-icon-chip !h-11 !w-11" aria-hidden><GameIcon name="planet" size={22} /></span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-black text-[#2b2440]">{pl.name} <span className="text-[11px] text-[#b07908]">Lv.{pl.level} · 异星池 {pool.length} 链</span></div>
                  <div className="text-[11px] font-bold text-[#6f6a85]">{pl.desc}{unlocked ? "" : `（需 ${pl.badges} 枚徽章，当前 ${badges}）`}</div>
                </div>
                <button type="button" className="btn-soft !px-3 text-xs"disabled={!unlocked} aria-label={`探索${pl.name}`}
                  onClick={() => onBattle({ id: `${pl.id}-wild`, region: REGIONS[16]!, regionIndex: 16, index: 0, globalIndex: 99, name: `${pl.name} · 异星探索`, isBoss: false, level: pl.level, teamSize: 4, energy: 0, recommendPower: pl.level * 4 * 20, poolIds: [...pool].sort(() => Math.random() - 0.5).slice(0, 4).map((id) => id) })}>
                  探索捕捉
                </button>
                <button type="button" className="btn-primary !px-3 text-xs"disabled={!unlocked} aria-label={`挑战${pl.name}守卫`}
                  onClick={() => onBattle({ id: `${pl.id}-boss`, region: REGIONS[16]!, regionIndex: 16, index: 2, globalIndex: 99, name: `${pl.name} · 星球守卫`, isBoss: true, level: pl.level + 3, teamSize: 5, energy: 0, recommendPower: pl.level * 5 * 24, poolIds: [bossId + 2, ...pool.slice(0, 4).map((id) => id + 1)] })}>
                  守卫 Boss
                </button>
              </div>
            );
          })}
        </div>
      </section>

      </>)}
      {townPage === "challenge" && chalTab === "king" && (<>
      {/* 系别之王（借鉴赛尔号精灵王） */}
      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="系别之王">
        <SectionTitle icon="crown">系别之王 <span className="text-xs font-bold text-[#6f6a85]">每系一位终极挑战，战胜收服（需 6 枚徽章）</span></SectionTitle>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {ELEMENT_IDS.map((el) => {
            const king = elementKing(el);
            const got = game.owned.some((o) => speciesById(o.speciesId).chainId === king.chainId);
            return (
              <button key={el} type="button"disabled={badges < 6 || got} aria-label={`挑战${ELEMENTS[el].label}系之王${king.name}`}
                onClick={() => onBattle({ id: `king-${el}`, region: REGIONS[15]!, regionIndex: 15, index: 2, globalIndex: 99, name: `${ELEMENTS[el].label}系之王 · ${king.name}`, isBoss: true, level: 40, teamSize: 5, energy: 0, recommendPower: 40 * 5 * 24,
                  poolIds: [king.chainId * 3 + 3, ...SPECIES.filter((x) => x.stage === 1 && x.el === el && x.rarity >= 3 && !STAR_CHAIN_IDS.has(x.chainId)).slice(0, 4).map((x) => x.id)] }, king.id)}
                className="rounded-3xl px-1 py-2 text-center shadow transition active:scale-95 disabled:opacity-45"
                style={{ background: `linear-gradient(180deg,${ELEMENTS[el].color}33,rgba(18,22,56,.92))`, border: `1px solid ${ELEMENTS[el].color}` }}>
                <span className="flex justify-center"><SpiritArt sp={speciesById(king.chainId * 3 + 3)} size={44} variant="full"silhouette={!got} /></span>
                <span className="block truncate text-[11px] font-black text-[#f7ecd2]">{ELEMENTS[el].label}系之王</span>
                <span className="block truncate text-[10px] font-bold text-[#ffd54f]">{got ? "✓ 已收服" : king.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      </>)}
      {townPage === "challenge" && chalTab === "quest" && (<>
      {/* 稀有任务链 + 精灵交换站 */}
      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="稀有任务链">
        <h3 className="text-base font-black text-[#2b2440]">稀有任务链 <span className="text-xs font-bold text-[#6f6a85]">完成目标领取史诗精灵</span></h3>
        <div className="mt-2 space-y-1.5">
          {QUEST_CHAINS.map((q) => {
            const reward = questReward(q.el);
            const progress = Math.min(q.metric(game), q.need);
            const claimed = game.questClaimed.includes(q.id);
            const done = progress >= q.need;
            return (
              <div key={q.id} className="flex items-center gap-2 rounded-2xl bg-white/70 px-2.5 py-2 shadow-inner">
                <SpiritArt sp={reward} size={40} variant="full"silhouette={!done && !claimed} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black text-[#2b2440]">{q.name} · {q.goal}</div>
                  <div className="mt-0.5 flex items-center gap-2"><div className="w-24"><HpBar hp={progress} max={q.need} h={6} /></div>
                  <span className="text-[11px] font-bold text-[#8a7a55]">{progress}/{q.need} · 奖励 {reward.name}</span></div>
                </div>
                <button type="button"disabled={!done || claimed} aria-label={`领取任务链奖励${reward.name}`}
                  onClick={() => { const member: Owned = { uid: uid(), speciesId: reward.id, level: 10, exp: 0, star: 0, affection: 20, talent: null, rune: 0, ...randomNatureIv() };
                    update((g) => ({ ...g, questClaimed: [...g.questClaimed, q.id], owned: [...g.owned, member], dexCaught: Array.from(new Set([...g.dexCaught, reward.id])) }));
                    showToast(`任务链【${q.name}】完成！${reward.name} 加入家园仓库，VIP 点数 +20`); }}
                  className="rounded-full px-3 py-1.5 text-xs font-black text-white transition active:scale-95 disabled:opacity-45"
                  style={{ background: claimed ? "rgba(93,99,120,.85)" : "linear-gradient(180deg,#e3c07c,#b9822e)" }}>
                  {claimed ? "已领取" : done ? "领取" : "进行中"}
                </button>
              </div>
            );
          })}
        </div>
        <h3 className="mt-4 text-base font-black text-[#2b2440]">精灵交换站 <span className="text-xs font-bold text-[#6f6a85]">用仓库精灵与 NPC 交换地区限定（每日每条一次）</span></h3>
        <div className="mt-2 space-y-1.5">
          {TRADES.map((t, ti) => {
            const get = tradeGet(t.getEl, Math.floor(Date.now() / 86400000) + ti * 7);
            const give = game.owned.find((o) => !game.backpack.includes(o.uid) && !game.locked.includes(o.uid) && speciesById(o.speciesId).el === t.giveEl && !STAR_CHAIN_IDS.has(speciesById(o.speciesId).chainId));
            const doneToday = game.tradeDate[t.id] === todayStr();
            return (
              <div key={t.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-white/70 px-2.5 py-2 shadow-inner">
                <SpiritArt sp={get} size={40} variant="full" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black text-[#2b2440]">{t.npc}：用 1 只{ELEMENTS[t.giveEl].label}系换 {get.name}（{ELEMENTS[t.getEl].label}系）</div>
                  <div className="text-[11px] font-bold text-[#6f6a85]">「{t.line}」{give ? `将付出仓库的 ${speciesById(give.speciesId).name} Lv.${give.level}` : `仓库暂无可交换的${ELEMENTS[t.giveEl].label}系精灵`}</div>
                </div>
                <button type="button"disabled={!give || doneToday} aria-label={`与${t.npc}交换精灵`}
                  onClick={() => { if (!give) return; const member: Owned = { uid: uid(), speciesId: get.id, level: Math.max(5, give.level - 2), exp: 0, star: 0, affection: 15, talent: null, rune: 0, ...randomNatureIv() };
                    update((g) => ({ ...g, tradeDate: { ...g.tradeDate, [t.id]: todayStr() }, owned: [...g.owned.filter((o) => o.uid !== give.uid), member], dexCaught: Array.from(new Set([...g.dexCaught, get.id])) }));
                    showToast(`交换成功！${speciesById(give.speciesId).name} 换得 ${get.name}，已入家园仓库。`); }}
                  className="rounded-full px-3 py-1.5 text-xs font-black text-white transition active:scale-95 disabled:opacity-45"
                  style={{ background: doneToday ? "#9aa3b8" : "linear-gradient(180deg,#4a7d9e,#2f5d7d)" }}>
                  {doneToday ? "今日已换" : "交换"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      </>)}
      {townPage === "settings" && (<>
      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="设置">
        <summary className="cursor-pointer text-sm font-black text-[#8a7a55]"> 设置（语言/倍速/流畅模式/版本）</summary>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-black text-[#2b2440]">语言 / Language</span>
          <LangToggle lang={lang} onChange={onLang} />
        </div>
        <p className="mt-1.5 text-xs font-bold text-[#6f6a85]">切换语言只改变显示，不影响进度、精灵与阵容；选择会被记住。</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-black text-[#2b2440]">⏩ 战斗默认倍速</span>
          <span className="flex gap-1">
            {[1, 2, 4].map((sp) => (
              <button key={sp} type="button"aria-label={`战斗倍速${sp}倍`} onClick={() => update((g) => ({ ...g, settings: { ...g.settings, speed: sp } }))}
                className="rounded-full px-3.5 py-1.5 text-sm font-black text-white transition active:scale-95"
                style={{ background: game.settings.speed === sp ? "linear-gradient(90deg,#c99b4a,#9c5a2e)" : "rgba(44,50,112,.85)" }}>{sp}×</button>
            ))}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-black text-[#2b2440]">星穹灵界 · 版本 v1.5.8</span>
          <details className="text-xs font-bold text-[#6f6a85]">
            <summary className="cursor-pointer rounded-full bg-white/15 px-3 py-1.5 text-xs font-black text-[#f3e7c8]">更新日志</summary>
            <div className="mt-2 max-w-xs leading-relaxed">
              v1.5.8：竞技场人数大扩——青铜1000人、白银800、黄金600、铂金450、钻石300、星耀200、王者100人，两两淘汰，对阵图分页（每页20场）+我的路径+观战摘要，千人赛不卡。换装彻底重做真穿戴——48件服装全部变形为与素体同姿势的穿戴图层：袖子沿手臂、裤腿沿双腿、腰头贴胯、鞋包双脚，贴身阴影+前发层+手部层真实遮挡，手从袖口露出、长发垂在衣前，不再是图片悬浮在角色身上；肤色四档平滑重着色修复斑驳，晨星少年重绘帅气少年感。家园真房间——透视地板墙面+窗户，买家具进房间、拖拽自由摆放保存，精灵在房间活动。称号试炼/试炼塔/日常副本/随机探险界面内容重做：称号徽章+阶梯+守关预览+首通奖励，试炼塔场景+守关阵容+奖励梯度+每日扫荡+幻影榜，副本场景卡+四档奖励预览，探险路线事件二选一+结果演出。地图等级分布重做——每地区低/中/高/深处子域等级跨度拉大，高低等级精灵并存，地区整体梯度保留。主线故事模式「星核之蚀」——18章剧情对话、地区任务链、NPC与雾蚀教团、明星团伏笔、任务追踪与奖励。明星立绘点名重绘：炎帝古龙（东方金龙）与熔心魔帝（西方黑魔龙）造型彻底区分，噬月天狼/七彩神麒麟/御风神驹重绘帅气版，冥界鬼王全五阶段统一男性鬼王造型；当代明星/上古传说/至高神话各有专属精致海报殿堂。各玩法专属稀有精灵：竞技场/试炼塔/称号试炼/日常副本/随机探险/家园/主线故事各有专属，碎片集齐兑换，图鉴标明获取。体力恢复正常：上限120、每5分钟恢复1点、战斗消耗体力（竞技场/称号/明星挑战不耗）。
              v1.5.7：训练师形象与服装真穿戴重做——四素体面孔、发型、瞳色、体型、气质真正不同（晨星少年/月华少女/烈阳少年/星辉少女，界面不写地域字样），肤色四档可切换；全部48件服装按穿在身上的形状重绘：上装袖子顺手臂包住手臂、裤子两条裤腿分开包住双腿、裙子腰头贴胯、鞋子正面一双包住双脚、帽子贴头、假发框脸、头盔镂空露脸、翅膀在身后、滑板在脚下，服装宽度按素体体型收放贴合，不再是贴图摆在角色上面。竞技场每场初始人数改为低段位多、高段位少——青铜100人、白银90人、黄金80人、铂金70人、钻石60人、星耀50人、王者40人，两两淘汰晋级（青铜100强→50强→25强→13强→7强→半决赛→决赛），奇数轮由尚未轮空过的最强者轮空、玩家最多轮空一次，对阵图明示全部对阵与轮空者，每轮重新种子排位强弱对阵。v1.5.6：竞技场难度整体提高——七段位对手基准等级全面上调（青铜14→王者92）并随你的阵容动态上浮（封顶基准+14，练级仍可突破），全属性倍率、开场气势、稀有度逐段递增，轮次越深越强（决赛+7级）；黄金起对手按你的阵容系别克制选将、职业齐全布阵（守护前排治疗辅助后排）、同系凑英雄技、AI集火残血与治疗并优先打克制目标、会放合体技（黄金双人/铂金三人/钻石五人CP），铂金起治疗守护超杀留招不浪费；钻石起带明星CP对+圣阶对手（半决赛起2只），星耀整团明星+2只圣阶，王者整团明星全队圣阶。50级明星团无脑打黄金决赛胜率约五成、铂金决赛约两成、钻石以上必须整团羁绊/克制配队+继续养成。难度标签在报名与对阵卡明示，竞技币奖励同步提高。v1.5.5：训练师形象改少年/少女四素体（去掉成年与老年形象），肤色白皙/自然/小麦/深棕可切换；全部48件服装重绘为正面穿戴模板并逐件校准位置大小，四素体整套合成检查贴合身体不再突兀漂浮；副本挑战不捕捉提示只首次出现一次。v1.5.4：服装真正穿上身——48件服装全部做成透明图层叠穿到训练师素体（帽子/假发/墨镜/上装/裤裙/鞋履/滑板/背饰翅膀），试穿即时上身，主城行走、首页头像、战斗训练师位同步显示；装扮扩充骑士/魔法/樱花/冰雪/熔火等主题套装，商店购买、日常副本掉落、竞技场赛季奖励三种获取。竞技场大改：青铜→白银→黄金→铂金→钻石→星耀→王者七段位，每段50名训练师两两对战淘汰晋级（50强→25强→13强→7强→半决赛→决赛），冠军进阶下一段位，段位徽章专属图，对阵图全程显示+观战其他对阵结果，输了有复活赛、段位保护不掉段，连胜/竞技币/商店/战报齐全。赛季制：每月一季主题轮换（冰雪/熔火/樱花/骑士），赛季倒计时，结算按本赛季最高段位发奖且高段位累加全部低段位奖励——低段位送金币道具主题装扮家具，高段位送史诗/传说专属精灵，奖励预览逐段明示。v1.5.3：主城减负与全游戏窗口拆分——中央主城改一屏广场场景（六栋建筑疏朗分布+底部快捷入口），精灵中心/商店街/星辉珍宝阁/形象工坊/家园工坊/挑战殿堂/NPC大厅/合体祭坛/VIP/设置各进单独窗口，窗口内再分页签，一窗口一功能不再向下堆叠；主页/地图/布阵/仓库/明星殿堂同样拆分页签。「有趣道具」改名星辉珍宝阁，分类货架陈列；家园工坊家具专属插画货架+背景大图预览；形象工坊试穿间大图预览+装备槽+分类货架，四种训练师全身立绘。全游戏清零 emoji 图标：新增四张专属插画图集（珍宝道具/家具、装扮/训练师、NPC/职业、元素/状态共100格），道具/按钮/状态/职业/元素全部对应专属图。v1.5.2：明星专属背景一人一景——30只明星每只一张独立专属场景图（按各自称号/属性/职业设计：星穹帝座虹桥云宫、涅槃梧桐焰花海、雷霆天坛、广寒冰宫、噬月荒原血月、紫电夜市、沧海鲸湾、天河星海、世界树冠、熔心地宫、枯荣双生林、太阳神殿、极光冰原、光暗双生界、永夜猫巷、冥月凰台等30景互不相同，不再共用一张海报），设为跟随精灵时首页背景随之切换，图鉴详情同步显示该明星专属背景。v1.5.1：主页阵型直观化——主页首屏直接显示九宫格站位图（后排/中排/前排与战斗方向一致），上阵5只全身立绘按真实站位排列，空位虚线标记，每格显示名字/系别/职业/等级/战力，顶部显示上阵数与总战力，点任意格进布阵；地图背景对齐修复——地图改原比例完整显示不再裁切（裁切曾把冰原/雪山节点挤到绿树上），18地区节点逐一对准雪原/雪山/火山/海洋/森林/沙漠等地形。v1.5.0：技能特写头像彻底修复——立绘不再依赖老安卓 WebView 不支持的 aspect-ratio（头像塌陷/不显示元凶），普通技能横幅改头部特写头像放大居中，超杀/合体技特写完整居中；全游戏数值×100——血量、攻击、防御、速度、伤害、治疗护盾、战力与推荐战力全部放大100倍并加千分位分隔，平衡不变、老存档直接兼容；首页跟随精灵可自选——点首页精灵或在背包/仓库/详情点「设为跟随」即可更换，不再只显示队伍首位；训练场——仓库精灵最多5只加入训练，不上阵涨经验（战斗胜利/挂机离线，舒适度加成）；家园舒适度——金币买家具、买家园背景主题，舒适度提升仓库亲密度与训练速率；等级上限100，100级用通圣石晋升圣阶上限150，圣阶克制所有非圣阶；明星挑战难度再提高且获取改最高难度流程（试炼→本体战刷碎片→契约战胜利只有捕捉机会，失败逃跑留碎片）；升级经验需求提高，日常副本分普通/困难/噩梦/圣阶四档；城镇重排——试炼塔/竞技场/副本/探险升为城镇主建筑大入口，设置折叠到角落；VIP 只靠钻石充值涨（游玩不再给点，已涨不回收）；训练师等级上限100、每10级一档称号（见习→圣阶训练师），称号增益攻击/生命/速度/经验/捕捉率全队真实生效。地图地点按钮化——试炼塔/竞技场/日常副本/随机探险/称号试炼/家园小屋都是地图画面上的地点节点，点哪个只开哪个面板，界面不再越堆越长；家园是地图上的小屋地点（默认空屋），家具背景去主城家园商店购买布置；每地区4个子地域（低级/中级/高级聚集地/危险深处），精灵按稀有度分布、图鉴栖息地精确到子域；首页背景按跟随精灵属性+职业自动变化；普通精灵进化不再提示XX帝/XX君称号，只有明星/传说究极形态有专属称号。五人阵容——上阵最多5只（九宫格手动排布，敌方同步5只），布阵页顶部阵容条直观显示全队立绘/战力，新增锋矢/雁行/鹤翼/方圆/衡轭五种预设阵法模板；地图重设计——主城居中、试炼塔竞技场等环绕主城、18地区按地形合理分布，地域之间无线条、无序号标记，只留地形与地点名，地图背景重绘匹配新排布；明星/传说/史诗/合体精灵在主页有专属背景场景，闪光精灵带彩虹光效。
              <br />v1.4.0：Bug 修复+性能优化+战斗清晰化——技能释放特写头像修复（普通技能横幅带头像、超杀/合体技特写头像正常显示）；全图集头像安全裁切，边缘不再露出邻格内容（初级进化重点修复）；伤害数字加大加粗描边、暴击克制金红大字、群攻汇总总伤害、顶部双方存活/总血量/回合/气势局势条；字体升级（数字游戏粗体、标题书法感）；流畅模式（自动识别低端机降粒子关毛玻璃，设置可手动切换）；图鉴/仓库长列表分批渲染、存档节流、英文模式去常驻扫描，启动与滚动更跟手。
              <br />v1.3.1：战斗画面秩序修复——左右两阵改隐形网格站位（列行对齐、间距均匀、前排大后排小但互不遮挡），名牌血条气势统一脚下对齐，行动/锁定/状态/飘字标记收进各自站位，移除开场大标题、场景地点改顶部小药丸不再压横幅，合体技按钮只显示最优先两组，地面光圈降噪。布阵页同步同款网格。
              <br />v1.3.0：战场舞台——战斗与布阵去掉卡牌格子，精灵全身立绘直接站在场景地面光圈上，前排大、后排小错落透视站位，血条与气势改为头顶悬浮小条，行动者脚下光柱光晕、目标锁定标记，背景全屏沉浸加氛围粒子。布阵同步去格子感，拖拽换位保留。
              <br />v1.2.1：战斗改左右对战——我方在左、敌方在右，前排靠中线、后排靠边，精灵相对朝向；前冲、弹道、受击击退、超杀与合体技特写全部横向适配。布阵页同步左右预览（我方左阵 + 敌方右阵预览），站位规则不变。竖屏窄屏与横屏均适配。
              <br />v1.2.0：合体技与合体精灵——双人合体技 105 组、三人合体技 47 组、明星五人合体技 6 组（CP/羁绊/同系同职业/克制环/明星三人/御三家/系别三角/职业铁三角+规则组合），共同上阵气势满足自动释放、三立绘特写演出、冷却防刷，布阵实时提示凑齐/差一只，图鉴详情与羁绊页合体技图鉴可查，敌方明星队也会三人/五人合体。合体精灵 90 只：双精灵合体 66 组+三精灵合体 24 组，独立立绘/名字/技能/超杀/故事，图鉴单独分类，城镇合体祭坛配方明示、消耗材料二次确认、合体演出。图鉴形态增至 3739。
              <br />v1.1.0：进化阶段重构——进化链 2~5 阶段不等：明星 30 链 5 阶段（幼年→成长→成熟→超级→究极）、传奇 36 链与初始 3 链 4 阶段、普通 50 链改 2 阶段，其余 3 阶段；每阶段独立名字、属性与进化条件（超级起耗进化石，明星逐阶好感+试炼）。新增 321 格分阶段立绘：明星/传奇/初始每阶段独立图全齐，另 50 条史诗链补幼年/成年图、50 条普通链补幼年图；目前 190/1200 条链每阶段独立立绘，其余链仍共用一图、后续批次继续补。图鉴形态增至 3649，旧存档自动迁移（等级星级不丢）。
              <br />v1.0.1：明星精灵名图对应专项修复——七彩神麒麟三阶段重绘为真麒麟（龙头鹿角狮身七彩鳞甲，原图是独角兽），太阳神鸟、极光冰凰、裂天魔熊、永夜猫神、枯荣魔君、天火神凰、圣光天帝等物种错位一并重绘，封面海报换真麒麟+冰龙；740链立绘全部补齐，图鉴零占位（1200链/3600形态全有立绘）。
              <br />v1.0.0 正式版：精灵扩至 1200 条进化链 / 3600 形态；全量名图对应审计修复（藤花蝶后等物种错位清零）；UI 质感换代（深玻璃+细金边+统一图标）；中英双语；单机离线存档。
            </div>
          </details>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-black text-[#2b2440]"> 流畅模式（低端机优化）</span>
          <span className="flex gap-1">
            {([["auto", "自动"], ["smooth", "流畅"], ["quality", "画质"]] as const).map(([mode, label]) => (
              <button key={mode} type="button"aria-label={`流畅模式${label}`} aria-pressed={(game.settings.perfMode ?? "auto") === mode}
                onClick={() => update((g) => ({ ...g, settings: { ...g.settings, perfMode: mode } }))}
                className="rounded-full px-3.5 py-1.5 text-sm font-black text-white transition active:scale-95"
                style={{ background: (game.settings.perfMode ?? "auto") === mode ? "linear-gradient(90deg,#2f5d43,#3f7d55)" : "rgba(44,50,112,.85)" }}>{label}</button>
            ))}
          </span>
        </div>
        <p className="mt-1.5 text-xs font-bold text-[#6f6a85]">自动：低端设备自动减少粒子与毛玻璃特效保流畅；流畅：强制省电流畅；画质：特效全开。当前{isLowFx(game) ? "已开启流畅优化" : "画质全开"}。</p>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-black text-[#2b2440]">减少动画（画质/省电）</span>
          <button type="button"aria-label="切换减少动画" onClick={() => update((g) => ({ ...g, settings: { ...g.settings, reduceFx: !g.settings.reduceFx } }))}
            className="rounded-full px-3.5 py-1.5 text-sm font-black text-white transition active:scale-95"
            style={{ background: game.settings.reduceFx ? "linear-gradient(90deg,#3f7d55,#2f5d43)" : "rgba(44,50,112,.85)" }}>
            {game.settings.reduceFx ? "已开启" : "已关闭"}
          </button>
        </div>
        <div className="mt-3 text-right">
          <button type="button"aria-label="重置存档" onClick={onReset}
            className="rounded-full bg-white/70 px-4 py-2 text-xs font-black text-[#c0392b] shadow active:scale-95">
             重置存档（重新开始）
          </button>
        </div>
      </section>
      </>)}
    </div>
  );
}

/* ---------------- 战斗 ---------------- */

function CombatantCard({ c, battle, onUlt, onInspect, dupIndex = 0, hitIndex = 0 }: { c: Combatant; battle: Battle; onUlt: (key: string) => void; onInspect: (c: Combatant) => void; dupIndex?: number; hitIndex?: number }) {
  const sp = speciesById(c.speciesId);
  const dead = c.hp <= 0;
  const last = battle.last;
  const isActor = last?.actorKey === c.key && last.kind !== "dot" && last.kind !== "skip";
  const hit = last?.hits.find((h) => h.key === c.key);
  const isTarget = !!hit && !isActor;
  const dimmed = !!last && !isActor && !isTarget && !dead;
  const ultReady = c.side === "player" && c.charge >= 100 && !dead && battle.phase === "fighting" && !hasStatus(c, "silence");
  const actorEl = last ? speciesById(last.actorSpeciesId).el : sp.el;
  const fxColor = ELEMENTS[actorEl].color;
  const elColor = ELEMENTS[sp.el].color;
  const floats: { text: string; color: string; big?: boolean }[] = [];
  if (hit && hit.dmg !== 0) {
    floats.push({
      text: hit.dmg < 0 ? `+${fmtN(-hit.dmg)}` : `-${fmtN(hit.dmg)}${hit.crit ? "暴击!" : ""}${hit.mult > 1 && hit.dmg > 0 ? "克制!" : ""}${hit.mult < 1 && hit.dmg > 0 ? "抵抗" : ""}`,
      color: hit.dmg < 0 ? "#4ade80" : hit.crit ? "#ffd54f" : hit.mult > 1 ? "#ff7043" : hit.mult < 1 ? "#b0bec5" : "#ffffff",
      big: hit.crit,
    });
  }
  for (const e of hit?.effects ?? []) floats.push({ text: e.label, color: e.color });
  return (
    <div className="relative flex w-full min-w-0 flex-col items-center transition-all duration-300"
      style={{ opacity: dead ? 0.5 : dimmed ? 0.84 : 1, filter: dead ? "grayscale(1)" : dimmed ? "saturate(.78) brightness(.92)" : undefined,
        zIndex: isActor ? 6 : isTarget ? 5 : 2 + dupIndex,
        transform: dupIndex ? `translate(${dupIndex * 9}px, ${dupIndex * 7}px) scale(.88)` : undefined }}>
      {/* 飘字队列：伤害大字先弹，效果字依次排队弹出，不重叠 */}
      {floats.map((f, i) => (
        <span key={`${last!.id}-${i}`}
          className={`float-label pointer-events-none absolute left-1/2 whitespace-nowrap ${i === 0 && hit && hit.dmg !== 0 ? (f.big ? "dmg-num dmg-num-crit" : "dmg-num") : "font-black"}`}
          style={{ top: -30 - i * 24, zIndex: 60, animationDelay: `${hitIndex * 0.16 + i * 0.32}s`,
            fontSize: f.big ? "clamp(30px,9vw,44px)" : i === 0 && hit && hit.dmg !== 0 ? "clamp(23px,7vw,34px)" : "clamp(13px,3.8vw,16px)",
            color: f.color,
            ...(i > 0 || !hit || hit.dmg === 0 ? { textShadow: "0 2px 0 rgba(20,16,48,.95), 0 0 12px rgba(0,0,0,.85)" } : {}) }}>
          {f.text}
        </span>
      ))}
      {isActor && !dead && (
        <span className="pointer-events-none absolute left-1/2 top-0.5 z-30 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black text-[#3a2a08] shadow-lg"
          style={{ background: "linear-gradient(180deg,#ffe9a8,#ffc93c)" }}>{c.side === "player" ? "行动中 ▶" : "◀ 行动中"}</span>
      )}
      {isTarget && !dead && hit!.dmg > 0 && (
        <span aria-hidden className="lock-diamond pointer-events-none absolute left-1/2 top-1 z-30 block h-3.5 w-3.5"
          style={{ border: "2px solid #ff5252", boxShadow: "0 0 12px rgba(255,60,60,.95), inset 0 0 6px rgba(255,60,60,.8)" }} />
      )}
      {hit && hit.dmg !== 0 && (
        <span key={`fx${last!.id}`} aria-hidden className="pointer-events-none absolute left-1/2 top-2 z-20 w-[80%] max-w-[72px] -translate-x-1/2" style={{ height: 72 }}>
          <span className="burst-ring absolute inset-0 rounded-full" style={{ border: `4px solid ${fxColor}`, boxShadow: `0 0 22px ${fxColor}` }} />
          {Array.from({ length: 8 }).map((_, i) => {
            const ang = (i / 8) * Math.PI * 2;
            return (
              <span key={i} className="anim-particle absolute left-1/2 top-1/2 text-[13px]"
                style={{ ["--px"as string]: `${Math.cos(ang) * 46}px`, ["--py"as string]: `${Math.sin(ang) * 46}px`, animationDelay: `${i * 0.03}s`, filter: `drop-shadow(0 0 5px ${fxColor})` }}>
                {hit.dmg < 0 ? <StatusIcon kind="heal" size={22} /> : <ElementIcon el={actorEl} size={22} />}
              </span>
            );
          })}
        </span>
      )}
      <button type="button"aria-label={`查看${sp.name}状态详情${c.statuses.length ? `，当前${statusSummary(c)}` : ""}`} onClick={() => onInspect(c)}
        className="relative block w-full active:scale-95" style={{ minHeight: 0 }}>
        {isActor && !dead && (<>
          <span aria-hidden className="actor-beam" style={{ background: `linear-gradient(180deg, transparent, ${fxColor}55)` }} />
          <span aria-hidden className="actor-aura" style={{ background: `radial-gradient(ellipse at 50% 72%, ${fxColor}88, transparent 68%)` }} />
          <span aria-hidden className="ground-ring ground-ring-actor"
            style={{ border: `2px solid ${fxColor}`, boxShadow: `0 0 18px ${fxColor}, inset 0 0 14px ${fxColor}66`, background: `radial-gradient(ellipse at center, ${fxColor}33, transparent 70%)` }} />
        </>)}
        {!isActor && !dead && (
          <span aria-hidden className="ground-ring"
            style={{ border: `1.5px solid ${elColor}99`, boxShadow: `0 0 10px ${elColor}55`, background: "radial-gradient(ellipse at center, rgba(5,8,30,.42), transparent 72%)" }} />
        )}
        <span aria-hidden className="pointer-events-none absolute left-0 top-0 z-20 rounded-full px-1 text-[8px] font-black leading-[14px] text-[#ffd166]" style={{ background: "rgba(10,13,40,.72)", border: "1px solid rgba(255,209,102,.45)" }}>Lv{c.level}</span>
        {/* 状态身上视觉：中毒绿泡 / 灼烧火苗 / 冰冻结冰 / 眩晕星星转圈 / 护盾光罩 / 破防裂盾 */}
        {hasStatus(c, "poison") && !dead && [22, 48, 72].map((x, i) => (
          <span key={x} aria-hidden className="poison-bubble pointer-events-none absolute bottom-8 z-20 text-sm" style={{ left: `${x}%`, animationDelay: `${i * 0.45}s` }}></span>
        ))}
        {hasStatus(c, "burn") && !dead && [18, 46, 74].map((x, i) => (
          <span key={x} aria-hidden className="burn-flame pointer-events-none absolute bottom-6 z-20 text-base" style={{ left: `${x}%`, animationDelay: `${i * 0.18}s` }}></span>
        ))}
        {hasStatus(c, "freeze") && !dead && (
          <span aria-hidden className="pointer-events-none absolute inset-x-1 bottom-2 top-3 z-20 rounded-[40%] text-center text-2xl"
            style={{ background: "linear-gradient(180deg,rgba(168,236,255,.34),rgba(80,180,255,.42))", border: "1px solid rgba(200,245,255,.85)", boxShadow: "inset 0 0 22px rgba(255,255,255,.65)" }}></span>
        )}
        {(hasStatus(c, "stun")) && !dead && (
          <span aria-hidden className="pointer-events-none absolute left-1/2 top-1 z-20">
            {[0, 1, 2].map((i) => <span key={i} className="stun-star absolute text-sm" style={{ animationDelay: `${i * 0.38}s` }}></span>)}
          </span>
        )}
        {c.shield > 0 && !dead && (
          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-1 top-2 z-10 rounded-[46%]"
            style={{ border: "1px solid rgba(144,202,249,.45)", background: "radial-gradient(ellipse at 50% 45%, transparent 66%, rgba(100,181,246,.16) 100%)", boxShadow: "0 0 10px rgba(100,181,246,.35)" }} />
        )}
        {hasStatus(c, "break") && !dead && <span aria-hidden className="pointer-events-none absolute right-0 top-8 z-20 text-lg" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,.7))" }}></span>}
        {(c.statuses.length > 0 || c.shield > 0) && !dead && (
          <span className="pointer-events-none absolute right-0 top-0 z-20 flex flex-col items-end gap-0.5" aria-hidden>
            {c.shield > 0 && <span className="rounded-full px-1 text-[8px] font-black leading-[14px] text-[#0d2b45]" style={{ background: "#90caf9" }}>{c.shield}</span>}
            {c.statuses.slice(0, 3).map((x) => (
              <span key={x.kind} className="whitespace-nowrap rounded-full px-1 text-[8px] font-black leading-[14px] text-[#1a1440]" style={{ background: STATUS_INFO[x.kind].color }}>
                <StatusIcon kind={x.kind} size={15} />{x.stacks > 1 ? `×${x.stacks}` : ""}·{x.turns > 90 ? "∞" : x.turns}
              </span>
            ))}
          </span>
        )}
        {battle.bossEnraged && c.side === "enemy" && c.slot === 0 && !dead && (
          <span className="pointer-events-none absolute left-1/2 top-1 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#c62828] px-2 py-0.5 text-[10px] font-black text-white shadow">狂怒阶段</span>
        )}
        <div key={isActor || hit ? last!.id : "idle"}
          className={`${dead ? "anim-fall" : isActor ? (c.side === "player" ? "anim-actor-r" : "anim-actor-l") : hit && hit.dmg > 0 ? (c.side === "player" ? "anim-hit-l" : "anim-hit-r") : c.summon ? "anim-summon-in" : "idle-float"}`}
          style={{ animationDelay: !isActor && !hit && !dead ? `${(c.slot % 3) * 0.45 + Math.floor(c.slot / 3) * 0.22}s` : undefined,
            filter: ultReady ? "drop-shadow(0 0 14px rgba(255,201,60,1))" : isActor ? `drop-shadow(0 10px 18px ${fxColor}cc)` : "drop-shadow(0 8px 10px rgba(0,0,0,.45))" }}>
          {/* 我方向右、敌方镜像向左，隔中线对峙；立绘直接站在地面光圈上 */}
          <div style={{ width: "100%", transform: c.side === "enemy" ? "scaleX(-1)" : undefined }}>
            <SpiritArt sp={sp} size={120} fluid variant="full" />
          </div>
        </div>
      </button>
      <div className={`nameplate -mt-2 ${isActor ? "nameplate-actor" : ""}`} aria-label={`${sp.name} 生命${c.hp}/${c.maxHp} 气势${c.charge}/100`}>
        <div className="truncate text-center font-black leading-3.5 text-white" style={{ fontSize: "clamp(9.5px,2.7vw,12.5px)", textShadow: "0 1px 3px rgba(0,0,0,.9)" }}>{c.saint ? "圣阶" : ""}{sp.name}</div>
        <div className="hp-track mt-0.5"role="progressbar"aria-valuenow={Math.max(0, c.hp)} aria-valuemax={c.maxHp} aria-label={`${sp.name}生命`}>
          <div className={`hp-fill ${c.hp / c.maxHp <= 0.25 && !dead ? "low-hp" : ""}`}
            style={{ width: `${Math.max(0, Math.min(100, (c.hp / c.maxHp) * 100))}%`, transition: "width .7s cubic-bezier(.2,.9,.3,1)",
              background: c.hp / c.maxHp <= 0.25 ? "linear-gradient(90deg,#ff5252,#ff8a65)" : c.hp / c.maxHp <= 0.55 ? "linear-gradient(90deg,#ffb300,#ffd54f)" : "linear-gradient(90deg,#43d17c,#8be26a)",
              boxShadow: "0 0 8px rgba(120,255,160,.55)" }} />
        </div>
        <div className="mt-0.5 flex items-center justify-between gap-0.5 whitespace-nowrap leading-3" style={{ fontSize: "clamp(6.6px,1.85vw,8.8px)", letterSpacing: "-0.03em" }}>
          <span className="font-black" style={{ color: c.hp / c.maxHp <= 0.25 && !dead ? "#ff8a80" : "#dbe4ff" }}>{fmtN(c.hp)}/{fmtN(c.maxHp)}</span>
          <span className="font-black" style={{ color: c.charge >= 100 && !dead ? "#ffd54f" : "#9fd8f7" }}>势{c.charge}{c.charge >= 100 && !dead ? "" : ""}</span>
        </div>
        <div className={`charge-track ${c.charge >= 100 && !dead ? "charge-ready" : ""}`}>
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${c.charge}%`, background: c.charge >= 100 ? "linear-gradient(90deg,#ffe9a8,#e8a33d)" : "linear-gradient(90deg,#29b6f6,#7ee0ff)", boxShadow: c.charge >= 100 ? "0 0 10px rgba(255,201,60,.9)" : undefined }} />
        </div>
      </div>
      {ultReady && (
        <button type="button"aria-label={`释放${sp.name}的大招${sp.skills[2]}`} onClick={() => onUlt(c.key)}
          className="anim-glow absolute left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-black text-white transition active:scale-90 sm:text-[11px]"
          style={{ bottom: -13, minHeight: 24, background: "linear-gradient(90deg,#b9822e,#9c4a68)", boxShadow: "0 4px 0 rgba(160,30,70,.55)" }}>
           {battle.auto ? "提前释放" : sp.superForm ? "超杀技!" : "大招!"}
        </button>
      )}
      {c.summon && !dead && <span className="absolute left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#5b4a8a] px-1.5 py-0.5 text-[9px] font-black text-white" style={{ bottom: -11 }}>召唤物·{c.summonTurns ?? 0}回合</span>}
      {dead && <span className="absolute left-1/2 top-[34%] z-20 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black text-white" style={{ background: "rgba(10,13,40,.72)", textShadow: "0 1px 3px rgba(0,0,0,.7)" }}>倒下了</span>}
    </div>
  );
}


/* ---------------- 战斗场景：不同地区/玩法不同背景 + 环境动态 ---------------- */
interface SceneDef { img: string; place: string; particle: "fall" | "rise" | "drift" | "rain" | "twinkle"; color: string; count: number; dur: [number, number]; size: [number, number]; glow?: string; lightning?: boolean; aurora?: boolean }
const SCENES: Record<string, SceneDef> = {
  forest: { img: bgForest, place: "林间空地", particle: "fall", color: "#b9f6ca", count: 26, dur: [7, 13], size: [4, 9], glow: "radial-gradient(circle at 30% 0%, rgba(255,241,160,.35), transparent 55%)" },
  volcano: { img: bgVolcano, place: "熔岩战场", particle: "rise", color: "#ffab40", count: 34, dur: [4, 9], size: [3, 7], glow: "radial-gradient(circle at 50% 108%, rgba(255,87,34,.5), transparent 60%)" },
  sea: { img: bgLake, place: "水上平台", particle: "rise", color: "#b3e5fc", count: 28, dur: [6, 12], size: [4, 10], glow: "radial-gradient(circle at 50% 0%, rgba(179,229,252,.3), transparent 55%)" },
  thunder: { img: bgThunder, place: "雷云峡谷", particle: "rain", color: "#bbdefb", count: 46, dur: [0.7, 1.4], size: [2, 3], lightning: true },
  ice: { img: bgSnow, place: "极光冰原", particle: "fall", color: "#ffffff", count: 40, dur: [6, 12], size: [3, 7], aurora: true },
  sky: { img: bgSky, place: "浮空岛云海", particle: "drift", color: "#ffffff", count: 22, dur: [10, 18], size: [5, 12], glow: "radial-gradient(circle at 78% 8%, rgba(255,241,160,.4), transparent 50%)" },
  desert: { img: bgDesert, place: "黄沙遗迹", particle: "drift", color: "#ffe0b2", count: 34, dur: [5, 10], size: [2, 5], glow: "radial-gradient(circle at 50% 108%, rgba(255,167,38,.35), transparent 60%)" },
  light: { img: bgLight, place: "圣光祭坛", particle: "rise", color: "#fff9c4", count: 30, dur: [7, 13], size: [3, 8], glow: "radial-gradient(circle at 50% 0%, rgba(255,236,160,.5), transparent 58%)" },
  dark: { img: bgAbyss, place: "暗黑深渊", particle: "rise", color: "#b39ddb", count: 30, dur: [6, 12], size: [3, 8], glow: "radial-gradient(circle at 50% 108%, rgba(124,77,255,.5), transparent 62%)" },
  canyon: { img: bgCanyon, place: "峡谷石台", particle: "drift", color: "#ffccbc", count: 24, dur: [7, 13], size: [2, 5] },
  colosseum: { img: bgColosseum, place: "荣耀擂台", particle: "rise", color: "#ffe082", count: 26, dur: [7, 13], size: [3, 7], glow: "radial-gradient(circle at 50% 0%, rgba(255,213,79,.35), transparent 55%)" },
  altar: { img: bgAltar, place: "星月祭坛", particle: "twinkle", color: "#fff9c4", count: 42, dur: [1.6, 3.4], size: [2, 5] },
  cavern: { img: bgCavern, place: "幽光晶窟", particle: "twinkle", color: "#a7ffeb", count: 38, dur: [2, 4], size: [2, 6], glow: "radial-gradient(circle at 50% 108%, rgba(38,198,218,.4), transparent 60%)" },
  star: { img: arenaImg, place: "星空竞技场", particle: "twinkle", color: "#ffe9a8", count: 44, dur: [1.6, 3.4], size: [2, 5], glow: "radial-gradient(circle at 50% 0%, rgba(255,213,79,.32), transparent 55%)" },
  mist: { img: bgForest, place: "迷雾沼泽", particle: "drift", color: "#d7f5e3", count: 30, dur: [9, 16], size: [8, 18], glow: "radial-gradient(circle at 50% 108%, rgba(120,200,160,.35), transparent 62%)" },
  court: { img: bgLight, place: "世界树王庭", particle: "fall", color: "#ffe9f3", count: 34, dur: [7, 13], size: [4, 9], glow: "radial-gradient(circle at 50% 0%, rgba(255,236,160,.45), transparent 58%)" },
  ash: { img: bgCanyon, place: "灰烬焦土", particle: "rise", color: "#ffb74d", count: 36, dur: [5, 10], size: [2, 6], glow: "radial-gradient(circle at 50% 108%, rgba(255,87,34,.42), transparent 60%)" },
  coral: { img: bgLake, place: "珊瑚浅滩", particle: "rise", color: "#a7ffeb", count: 32, dur: [6, 12], size: [3, 9], glow: "radial-gradient(circle at 30% 0%, rgba(167,255,235,.35), transparent 55%)" },
  deepsea: { img: bgAbyss, place: "沉没古城", particle: "rise", color: "#90caf9", count: 30, dur: [7, 14], size: [3, 8], glow: "radial-gradient(circle at 50% 108%, rgba(30,100,200,.5), transparent 62%)" },
  storm: { img: bgThunder, place: "风暴高原", particle: "drift", color: "#ffe082", count: 38, dur: [4, 8], size: [2, 6], lightning: true },
  peak: { img: bgSnow, place: "雪山之巅", particle: "drift", color: "#ffffff", count: 42, dur: [5, 10], size: [3, 7], aurora: true },
  oasis: { img: bgDesert, place: "绿洲古城", particle: "drift", color: "#c8f2c8", count: 24, dur: [7, 13], size: [3, 7], glow: "radial-gradient(circle at 50% 108%, rgba(88,201,107,.35), transparent 60%)" },
  tomb: { img: bgAltar, place: "碑林墓园", particle: "twinkle", color: "#b39ddb", count: 40, dur: [2, 4], size: [2, 6], glow: "radial-gradient(circle at 50% 108%, rgba(124,77,255,.45), transparent 62%)" },
};
const TOWER_SCENES = ["forest", "sea", "thunder", "volcano", "ice", "desert", "sky", "canyon", "cavern", "dark", "altar", "colosseum", "light"];
function sceneForStage(stage: Stage): { scene: SceneDef; title: string } {
  const id = stage.id;
  if (id.startsWith("demo-") || id.startsWith("star-")) return { scene: SCENES.star!, title: `明星圣殿 · ${SCENES.star!.place}` };
  if (id.startsWith("arena-")) return { scene: SCENES.colosseum!, title: `竞技场 · ${SCENES.colosseum!.place}` };
  if (id.startsWith("tower-")) {
    const floor = Number(id.split("-")[1]) || 1;
    const key = TOWER_SCENES[(floor - 1) % TOWER_SCENES.length]!;
    return { scene: SCENES[key]!, title: `试炼塔第${floor}层 · ${SCENES[key]!.place}` };
  }
  if (id.startsWith("res-exp")) return { scene: SCENES.sky!, title: `经验副本 · ${SCENES.sky!.place}` };
  if (id.startsWith("res-gold")) return { scene: SCENES.desert!, title: `金币副本 · ${SCENES.desert!.place}` };
  if (id.startsWith("res-stone")) return { scene: SCENES.canyon!, title: `进化石副本 · ${SCENES.canyon!.place}` };
  const scene = SCENES[stage.region.id] ?? SCENES.forest!;
  const suffix = id.startsWith("wild-") ? "野外探索" : stage.isBoss ? `${scene.place} · 守护者` : scene.place;
  return { scene, title: `${stage.region.name} · ${suffix}` };
}
function SceneBackdrop({ stage, particleScale = 1 }: { stage: Stage; particleScale?: number }) {
  const { scene } = sceneForStage(stage);
  const particles = Array.from({ length: Math.max(0, Math.round(scene.count * particleScale)) }, (_, i) => {
    const r = (n: number) => { const x = Math.sin((i + 1) * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
    const size = scene.size[0] + r(3) * (scene.size[1] - scene.size[0]);
    return {
      left: `${r(1) * 100}%`, top: scene.particle === "twinkle" ? `${r(2) * 70}%` : undefined,
      width: scene.particle === "rain" ? 2 : size, height: scene.particle === "rain" ? 14 + r(4) * 16 : size,
      background: scene.color, opacity: 0.85,
      boxShadow: particleScale < 1 ? undefined : `0 0 ${Math.round(size * 1.6)}px ${scene.color}`,
      animationDuration: `${scene.dur[0] + r(5) * (scene.dur[1] - scene.dur[0])}s`,
      animationDelay: `${-r(6) * scene.dur[1]}s`,
      ["--px"as string]: `${(r(7) - 0.5) * 90}px`, ["--py"as string]: `${(r(8) - 0.5) * 60}px`,
      ["--po"as string]: `${0.45 + r(9) * 0.5}`,
    } as React.CSSProperties;
  });
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      <img src={scene.img} alt="" className="hero-img" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.34),rgba(13,18,48,.05) 34%,rgba(13,18,48,.18) 58%,rgba(10,12,38,.58) 84%,rgba(8,10,32,.78))" }} />
      <div className="absolute inset-x-0 bottom-0 h-[42%]" style={{ background: "radial-gradient(ellipse 90% 100% at 50% 112%, rgba(20,24,60,.12), rgba(8,10,32,.55) 78%)" }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 54%, rgba(5,7,24,.5) 100%)" }} />
      {scene.glow && <div className="absolute inset-0" style={{ background: scene.glow }} />}
      {scene.aurora && particleScale >= 1 && <>
        <div className="aurora-band absolute -top-6 left-0 h-36 w-[120%]" style={{ background: "linear-gradient(100deg,transparent,rgba(105,255,190,.34),rgba(160,120,255,.3),transparent)", filter: "blur(14px)" }} />
        <div className="aurora-band absolute -top-2 left-0 h-24 w-[120%]" style={{ background: "linear-gradient(100deg,transparent,rgba(120,220,255,.3),transparent)", filter: "blur(16px)", animationDelay: "-3s" }} />
      </>}
      {scene.lightning && particleScale >= 1 && <div className="scene-lightning absolute inset-0" style={{ background: "radial-gradient(circle at 70% 0%, rgba(200,220,255,.95), rgba(160,180,255,.25) 55%, transparent 75%)" }} />}
      {particles.map((style, i) => <span key={i} className={`scene-p scene-p-${scene.particle}`} style={style} />)}
      {stage.isBoss && <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 52%, rgba(60,0,30,.55) 100%)" }} />}
    </div>
  );
}

/* 合体技可用扫描 memo：158 组逐组匹配只在成员气势/存活变化时重算（v1.4.0） */
let comboMemoKey = "";
let comboMemoVal: { def: ComboDef; matched: ComboMember[] }[] = [];
function availableCombos(members: ComboMember[]): { def: ComboDef; matched: ComboMember[] }[] {
  const key = members.map((m) => `${m.key}:${m.chainId}:${m.charge}:${m.hp > 0 ? 1 : 0}`).join("|");
  if (key === comboMemoKey) return comboMemoVal;
  comboMemoKey = key;
  comboMemoVal = COMBOS
    .map((def) => ({ def, matched: matchCombo(def, members) }))
    .filter((x): x is { def: ComboDef; matched: ComboMember[] } => !!x.matched)
    .sort((x, y) => (y.def.size * 100 + (y.def.chains ? 10 : 0) + y.def.mult) - (x.def.size * 100 + (x.def.chains ? 10 : 0) + x.def.mult))
    .sort((x, y) => Number(Math.min(...y.matched.map((m) => m.charge)) >= y.def.charge) - Number(Math.min(...x.matched.map((m) => m.charge)) >= x.def.charge))
    .slice(0, 2);
  return comboMemoVal;
}
function BattleView({ battle, game, onUlt, onCombo, onSpeed, onAutoToggle, onSkip, onFlee, onCapture, onSettle, onClose, onRetry }: {
  battle: Battle; game: GameState;
  onUlt: (key: string) => void; onCombo: (id: string) => void; onSpeed: () => void; onAutoToggle: () => void; onSkip: () => void; onFlee: () => void;
  onCapture: (speciesId: number, level: number, ball: "ball" | "super" | "legend" | "type") => void;
  onSettle: () => void; onClose: () => void; onRetry: () => void;
}) {
  const { stage } = battle;
  const [inspectKey, setInspectKey] = useState<string | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  const inspect = [...battle.players, ...battle.enemies].find((c) => c.key === inspectKey) ?? null;
  const [showIntro, setShowIntro] = useState(true);
  useEffect(() => { setShowIntro(true); const t = window.setTimeout(() => setShowIntro(false), 2000); return () => window.clearTimeout(t); }, [battle.id]);
  /* v1.4.0 帧率自适应：战斗开始测 90 帧，平均帧时 >26ms（<38fps）自动降粒子/关氛围保流畅 */
  const [adaptiveLow, setAdaptiveLow] = useState(false);
  useEffect(() => {
    if (isLowFx(game)) return;
    let frames = 0; let start = 0; let raf = 0; let cancelled = false;
    const tick = (t: number) => {
      if (cancelled) return;
      if (!start) start = t;
      frames += 1;
      if (frames >= 90) {
        if ((t - start) / frames > 26) setAdaptiveLow(true);
        return;
      }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => { cancelled = true; window.cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [battle.id]);
  const battleLowFx = isLowFx(game) || adaptiveLow;
  /* 战场站位：立绘直接站在地面上，绝对定位错落排布。
     纵深 depth 0 前排靠中线（最大、最靠下）/ 1 中排 / 2 后排靠边（最小、最靠上），
     lane 上中下三路纵向错开；前后排横向重叠形成透视纵深，不再是卡牌格子。 */
  const slotPos = (side: "player" | "enemy", slot: number) => {
    const depth = Math.min(2, Math.floor(slot / 3));
    const lane = slot % 3;
    /* 隐形网格：每阵占半幅，三列互不重叠（前排最大靠中线、后排最小靠边），
       三行顶边严格对齐；列宽+名牌宽 < 列距，卡高 < 行距，320~桌面均不压脸不压名牌。 */
    const widthPct = [16.5, 15.5, 14.5][depth]!;
    const leftPct = side === "player" ? [32.5, 16.5, 1][depth]! : [51, 68, 84.5][depth]!;
    const topPct = [4, 36.5, 69][lane]!;
    return { depth, lane, width: `min(${widthPct}%, ${[112, 105, 98][depth]}px)`, left: `${leftPct}%`, top: `${topPct}%`,
      z: lane * 10 + (2 - depth) + 2 };
  };
  const renderSide = (side: "player" | "enemy", list: Combatant[]) => {
    const seen = new Map<number, number>();
    return (<>
      {list.map((c) => {
        const pos = slotPos(side, c.slot);
        const dup = seen.get(c.slot) ?? 0;
        seen.set(c.slot, dup + 1);
        const isActor = battle.last?.actorKey === c.key;
        return (
          <div key={c.key} className="absolute min-w-0"
            style={{ left: pos.left, top: pos.top, width: pos.width,
              zIndex: isActor ? 40 : pos.z + dup,
              transform: dup ? `translate(${c.side === "player" ? 10 : -10}px, ${dup * 10}px) scale(.8)` : undefined }}>
            <CombatantCard c={c} battle={battle} dupIndex={0} hitIndex={Math.max(0, battle.last?.hits.findIndex((h) => h.key === c.key) ?? 0)} onUlt={onUlt} onInspect={(cc) => setInspectKey(cc.key)} />
          </div>
        );
      })}
    </>);
  };
  return (
    <div className={`fixed inset-0 z-40 flex flex-col overflow-y-auto ${battleLowFx ? "low-fx" : ""}`} role="dialog"aria-modal="true"aria-label={`战斗：${stage.name}`}>
      <SceneBackdrop stage={stage} particleScale={battleLowFx ? 0.25 : 1} />
      {showIntro && battle.phase === "fighting" && (battle.heroBanners?.length ?? 0) > 0 && (
        <div className="pointer-events-none fixed inset-x-0 top-[15%] z-30 flex flex-col items-center px-4" aria-hidden>
          {(battle.heroBanners ?? []).slice(0, 3).map((h, i) => (
            <div key={i} className={`${h.side === "enemy" ? "hero-banner-r rounded-l-2xl pl-4 pr-2" : "hero-banner rounded-r-2xl pl-2 pr-4"} mt-2.5 flex max-w-[94vw] items-center gap-2 py-1.5 shadow-2xl`}
              style={{ background: h.side === "player" ? "linear-gradient(90deg,rgba(180,120,10,.95),rgba(16,20,52,.92) 80%)" : "linear-gradient(270deg,rgba(150,30,60,.95),rgba(16,20,52,.92) 80%)", border: "1px solid #ffd54f", animationDelay: `${0.35 + i * 0.3}s` }}>
              <SpiritArt sp={speciesById(h.speciesId)} size={40} variant="full" />
              <span className="text-left text-xs font-black leading-4 text-white" style={{ textShadow: "0 2px 6px rgba(0,0,0,.7)" }}>
                 {h.side === "enemy" ? "敌方" : ""}英雄技【{h.name}】激活<br /><span className="text-[#ffe9a8]">{h.desc}</span>
              </span>
            </div>
          ))}
        </div>
      )}
      <div className="relative mx-auto flex w-full max-w-4xl flex-1 flex-col px-2 pb-safe pt-safe sm:px-4">
        <header className="flex flex-wrap items-center gap-1.5 pt-2">
          <span className="max-w-[46vw] truncate rounded-full px-3 py-1.5 text-sm font-black text-white shadow-lg" style={{ background: "rgba(20,38,92,.88)" }}>
            {stage.name}
          </span>
          <span className="rounded-full px-2.5 py-1.5 text-xs font-black text-white shadow" style={{ background: "rgba(20,38,92,.7)" }}>
            回合数 {battle.rounds} · 我方 {battle.players.filter((c) => !c.summon && c.hp > 0).length}/{battle.players.filter((c) => !c.summon).length} · 敌方 {battle.enemies.filter((c) => c.hp > 0).length}/{battle.enemies.length}
          </span>
          <span className="hidden rounded-full px-2.5 py-1.5 text-xs font-black text-[#ffd166] shadow sm:inline" style={{ background: "rgba(20,38,92,.7)" }}>
             {battle.players.filter((c) => !c.summon).reduce((x, c) => x + powerOf(speciesById(c.speciesId), c.level), 0)} vs {battle.enemies.reduce((x, c) => x + powerOf(speciesById(c.speciesId), c.level), 0)}
          </span>
          <div className="ml-auto flex shrink-0 flex-wrap justify-end gap-1.5">
            {battle.phase === "fighting" && (
              <button type="button"aria-label={`自动释放技能${battle.auto ? "已开启，点击关闭" : "已关闭，点击开启"}`} aria-pressed={battle.auto} onClick={onAutoToggle}
                className="rounded-full px-3 py-1.5 text-sm font-black text-white shadow active:scale-95"
                style={{ background: battle.auto ? "linear-gradient(90deg,#2f5d43,#3f7d55)" : "rgba(20,38,92,.88)", border: battle.auto ? "1px solid #b8f0c8" : "1px solid rgba(255,255,255,.35)" }}>
                {battle.auto ? "自动开" : "自动关"}
              </button>
            )}
            <button type="button"aria-label={`切换战斗速度，当前${battle.speed}倍速`} onClick={onSpeed}
              className="rounded-full px-3 py-1.5 text-sm font-black text-white shadow active:scale-95" style={{ background: "rgba(20,38,92,.88)" }}>
              ⏩ {battle.speed}x
            </button>
            {battle.phase === "fighting" && (
              <button type="button"aria-label="跳过战斗，直接结算" onClick={onSkip}
                className="rounded-full px-3 py-1.5 text-sm font-black text-white shadow active:scale-95" style={{ background: "rgba(90,60,160,.92)" }}>
                ⏭ 跳过
              </button>
            )}
            {battle.phase === "fighting" && (
              <button type="button"aria-label="撤退逃跑" onClick={onFlee}
                className="rounded-full px-3 py-1.5 text-sm font-black text-white shadow active:scale-95" style={{ background: "rgba(160,50,50,.9)" }}>
                 撤退
              </button>
            )}
          </div>
        </header>

        {battle.last?.ult && battle.phase === "fighting" && (
          <div key={battle.last.id} className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center overflow-hidden"
            style={{ background: `radial-gradient(circle at 50% 46%, ${ELEMENTS[speciesById(battle.last.actorSpeciesId).el].color}66, rgba(8,6,36,.82) 74%)` }} aria-hidden>
            <div className="absolute inset-0" style={{ background: `repeating-conic-gradient(from 0deg at 50% 46%, rgba(255,255,255,.07) 0deg 4deg, transparent 4deg 14deg)` }} />
            {/* v1.4.0 特写头像修复：改用带框卡面立绘（无蒙版、无 drop-shadow 滤镜），
                老安卓 WebView 上蒙版+滤镜组合会让整张头像消失；辉光改径向渐变层。 */}
            <div className={`${battle.last.actorSide === "enemy" ? "anim-ult-cutin-r" : "anim-ult-cutin"} relative flex items-end justify-center`}>
              <div aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{ width: 340, height: 340, background: `radial-gradient(circle, ${ELEMENTS[speciesById(battle.last.actorSpeciesId).el].color}aa 0%, ${ELEMENTS[speciesById(battle.last.actorSpeciesId).el].color}44 45%, transparent 72%)` }} />
              {(battle.last.comboMembers && battle.last.comboMembers.length > 1
                ? battle.last.comboMembers
                : [battle.last.actorSpeciesId]
              ).map((sid, i, arr) => (
                <div key={`${sid}-${i}`} className={`relative ${i > 0 ? "-ml-8" : ""}`} style={{ zIndex: arr.length - i }}>
                  <SpiritArt sp={speciesById(sid)} size={arr.length >= 5 ? 104 : arr.length === 3 ? 132 : arr.length === 2 ? 156 : 196} eager />
                </div>
              ))}
            </div>
            <div className="relative mt-2 text-sm font-black tracking-[.45em] text-[#ffd54f]" style={{ textShadow: "0 2px 10px rgba(0,0,0,.8)" }}>
              <ElementIcon el={speciesById(battle.last.actorSpeciesId).el} size={26} /> {battle.last.comboSize === 5 ? "五 人 合 体 技" : battle.last.comboSize === 3 ? "三 人 合 体 技" : battle.last.comboSize === 2 ? "双 人 合 体 技" : speciesById(battle.last.actorSpeciesId).superForm ? "超 杀 技" : "大 招"}
            </div>
            <div className="anim-ult-name skill-name-font relative whitespace-nowrap px-2 text-center text-4xl text-white sm:text-5xl"
              style={{ textShadow: `0 3px 0 rgba(0,0,0,.5), 0 0 38px ${ELEMENTS[speciesById(battle.last.actorSpeciesId).el].color}, 0 0 70px rgba(255,180,60,.8)` }}>
              {battle.last.skill}！
            </div>
            <div className="relative mt-1 text-sm font-black text-white/90" style={{ textShadow: "0 2px 8px rgba(0,0,0,.85)" }}>
              {(battle.last.comboMembers && battle.last.comboMembers.length > 1
                ? battle.last.comboMembers.map((sid) => titledName(speciesById(sid))).join(" × ")
                : titledName(speciesById(battle.last.actorSpeciesId)))}
            </div>
            <div className="relative mt-2 flex max-w-[92vw] flex-wrap justify-center gap-1.5">
              {battle.last.hits.filter((h) => h.dmg !== 0).map((h, i) => {
                const t = [...battle.players, ...battle.enemies].find((c) => c.key === h.key);
                return <span key={i} className="rounded-full px-2.5 py-1 text-xs font-black text-white shadow" style={{ background: "rgba(13,18,48,.85)", border: "1px solid rgba(255,213,79,.6)" }}>
                  {t ? speciesById(t.speciesId).name : ""} {h.dmg > 0 ? `-${fmtN(h.dmg)}${h.crit ? "暴击!" : ""}${h.mult > 1 ? "克制!" : ""}` : `+${fmtN(-h.dmg)}`}
                  {(h.effects ?? []).map((e) => ` ${e.label}`).join("")}
                </span>;
              })}
            </div>
            {(() => {
              const dmgHits = battle.last.hits.filter((h) => h.dmg > 0);
              const healHits = battle.last.hits.filter((h) => h.dmg < 0);
              if (!dmgHits.length && !healHits.length) return null;
              return (
                <div className="dmg-num relative mt-2.5 rounded-full px-5 py-1.5 text-center text-xl text-[#ffd54f] sm:text-2xl"
                  style={{ background: "rgba(10,8,36,.78)", border: "2px solid rgba(255,213,79,.75)" }}>
                  {dmgHits.length ? `共打 ${dmgHits.length} 个目标 · 总伤害 ${fmtN(dmgHits.reduce((x, h) => x + h.dmg, 0))}` : `治疗 ${healHits.length} 个目标 · 总回复 ${fmtN(healHits.reduce((x, h) => x - h.dmg, 0))}`}
                </div>
              );
            })()}
          </div>
        )}

        {/* 普通技能/普攻：技能名横幅 + 元素弹道，谁打谁一眼看清 */}
        {battle.last && !battle.last.ult && battle.phase === "fighting" && showIntro && <div className="mt-2 h-[34px]" aria-hidden />}
        {battle.last && !battle.last.ult && battle.phase === "fighting" && !showIntro && (() => {
          const actorSp = speciesById(battle.last.actorSpeciesId);
          const col = ELEMENTS[actorSp.el].color;
          const fromEnemy = battle.last.actorSide === "enemy";
          return (
            <div key={battle.last.id} className={`pointer-events-none relative z-20 mt-2 flex w-full ${fromEnemy ? "justify-end" : "justify-start"}`} aria-hidden>
              <div className={`${fromEnemy ? "anim-banner-r rounded-l-2xl pl-5 pr-3" : "anim-banner rounded-r-2xl pl-3 pr-5"} flex max-w-[96vw] items-center gap-2 py-1.5 shadow-2xl`}
                style={{ background: `linear-gradient(${fromEnemy ? "270deg" : "90deg"}, ${col}, rgba(16,20,52,.94) 78%)`, border: `1.5px solid ${col}`, boxShadow: `0 8px 26px ${col}88` }}>
                {/* v1.4.0：普通技能横幅带出手者头像（此前只有文字，玩家看不到是谁放的技能） */}
                <span className="shrink-0 overflow-hidden rounded-xl" style={{ border: `2px solid ${col}` }}>
                  <SpiritArt sp={actorSp} size={54} variant="avatar"eager />
                </span>
                <ElementIcon el={actorSp.el} size={26} />
                <span className="min-w-0 truncate whitespace-nowrap text-[15px] font-black text-white" style={{ textShadow: "0 2px 6px rgba(0,0,0,.7)" }}>
                  {actorSp.name} <span className="text-[#ffd54f]">【{battle.last.skill}】</span>
                  {(() => { const names = [...new Set(battle.last.hits.map((h) => { const t = [...battle.players, ...battle.enemies].find((c) => c.key === h.key); return t ? speciesById(t.speciesId).name : ""; }).filter(Boolean))];
                    return names.length ? <span className="text-white/90"> {fromEnemy ? "←" : "→"} {names.slice(0, 2).join("、")}{names.length > 2 ? `等${names.length}只` : ""}</span> : null; })()}
                  <span className="ml-1 text-[11px] text-white/85">{battle.last.kind === "heal" ? "治疗" : battle.last.kind === "shield" ? "护盾" : battle.last.kind === "buff" ? "增益" : battle.last.kind === "debuff" ? "减益" : battle.last.kind === "control" ? "控制" : battle.last.kind === "summon" ? "召唤" : battle.last.kind === "skill" ? "技能" : "普攻"}</span>
                </span>
              </div>
            </div>
          );
        })()}
        {battle.last && !battle.last.ult && battle.phase === "fighting" && !showIntro && (() => {
          const dmgHits = battle.last.hits.filter((h) => h.dmg > 0);
          const healHits = battle.last.hits.filter((h) => h.dmg < 0);
          if (dmgHits.length < 2 && healHits.length < 2) return null;
          return (
            <div key={`sum-${battle.last.id}`} className="pointer-events-none relative z-20 mt-1.5 flex justify-center" aria-hidden>
              <span className="dmg-num rounded-full px-4 py-1 text-center text-lg text-[#ffd54f]"
                style={{ background: "rgba(10,8,36,.82)", border: "1.5px solid rgba(255,213,79,.7)" }}>
                {dmgHits.length >= 2 ? `共打 ${dmgHits.length} 个目标 · 总伤害 ${fmtN(dmgHits.reduce((x, h) => x + h.dmg, 0))}` : `治疗 ${healHits.length} 个目标 · 总回复 ${fmtN(healHits.reduce((x, h) => x - h.dmg, 0))}`}
              </span>
            </div>
          );
        })()}

        {battle.phase === "fighting" && (() => {
          const members: ComboMember[] = battle.players.filter((c) => !c.summon).map((c) => {
            const sp = speciesById(c.speciesId);
            return { key: c.key, chainId: sp.chainId, el: sp.el, prof: professionOf(sp.chainId), charge: c.charge, hp: c.hp };
          });
          const available = availableCombos(members);
          if (available.length === 0) return null;
          return (
            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
              {available.map(({ def, matched }) => {
            const minCharge = Math.min(...matched!.map((m) => m.charge));
            const cdLeft = COMBO_COOLDOWN_ROUNDS - (battle.rounds - (battle.comboUsed?.[def.id] ?? -99));
            const ready = minCharge >= def.charge && cdLeft <= 0;
            const icon = def.size === 5 ? "" : def.size === 3 ? "" : def.kind === "明星CP" ? "" : "";
            const sizeName = def.size === 5 ? "五人合体技" : def.size === 3 ? "三人合体技" : def.kind === "明星CP" ? "CP合击" : "双人合体技";
            return (
              <button key={def.id} type="button"disabled={!ready} aria-label={`释放${sizeName}${def.name}${ready ? "" : cdLeft > 0 ? "，冷却中" : "，气势不足"}`}
                onClick={() => onCombo(def.id)}
                className={`${ready ? "anim-glow" : ""} max-w-[92vw] truncate rounded-full px-2.5 py-1 text-[11px] font-black text-white transition active:scale-95 disabled:opacity-55 sm:text-xs`}
                style={{ minHeight: 28, background: def.size >= 3 ? "linear-gradient(90deg,#8e6a1f,#5d3a72)" : "linear-gradient(90deg,#7d3a56,#5d3a72)", boxShadow: "0 4px 0 rgba(120,30,110,.55)" }}>
                {icon}【{def.name.split("·").pop()}】{ready ? (battle.auto ? "自动释放…" : "释放!") : cdLeft > 0 ? `冷却${cdLeft}回合` : `气势${minCharge}/${def.charge}`}
              </button>
              );
              })}
            </div>
          );
        })()}

        <div className={battle.last?.ult ? "anim-shake-big" : battle.last?.hits.some((h) => h.crit) ? "anim-shake-screen" : ""}>
        {/* 战场舞台：全屏场景地面，两阵立绘错落对峙，无卡牌格子 */}
        {/* v1.4.0 局势条：双方存活/总血量/回合/气势就绪大字常驻，一眼看清局势 */}
        {(() => {
          const sideStat = (list: Combatant[]) => {
            const main = list.filter((c) => !c.summon);
            return {
              alive: main.filter((c) => c.hp > 0).length, total: main.length,
              hp: main.reduce((x, c) => x + Math.max(0, c.hp), 0), maxHp: main.reduce((x, c) => x + c.maxHp, 0),
              ultReady: main.filter((c) => c.hp > 0 && c.charge >= 100).length,
            };
          };
          const mine = sideStat(battle.players);
          const theirs = sideStat(battle.enemies);
          const bar = (st: ReturnType<typeof sideStat>, color: string, flip: boolean) => (
            <div className="h-3 flex-1 overflow-hidden rounded-full" style={{ background: "rgba(255,255,255,.16)", boxShadow: "inset 0 1px 3px rgba(0,0,0,.6)" }}>
              <div className="h-full rounded-full" style={{ width: `${st.maxHp ? Math.round((st.hp / st.maxHp) * 100) : 0}%`, marginLeft: flip ? "auto" : undefined, background: color, transition: "width .7s cubic-bezier(.2,.9,.3,1)" }} />
            </div>
          );
          return (
            <div className="mt-1.5 rounded-2xl px-3 py-2 shadow-lg" style={{ background: "rgba(10,13,40,.78)", border: "1px solid rgba(232,197,120,.45)" }} aria-label={`局势：我方存活${mine.alive}/${mine.total}，敌方存活${theirs.alive}/${theirs.total}，第${battle.rounds}回合`}>
              <div className="flex items-center gap-2">
                <span className="font-num shrink-0 text-base text-[#8fd0ff]" style={{ textShadow: "0 2px 6px rgba(0,0,0,.8)" }}>我方 {mine.alive}/{mine.total}</span>
                {bar(mine, "linear-gradient(90deg,#43d17c,#8be26a)", false)}
                <span className="font-num shrink-0 rounded-full px-2.5 py-0.5 text-sm text-[#3a2a08]" style={{ background: "linear-gradient(180deg,#ffe9a8,#e8c578)" }}>回合 {battle.rounds}</span>
                {bar(theirs, "linear-gradient(90deg,#ff8a65,#ff5252)", true)}
                <span className="font-num shrink-0 text-base text-[#ffb09a]" style={{ textShadow: "0 2px 6px rgba(0,0,0,.8)" }}>敌方 {theirs.alive}/{theirs.total}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[12px] font-black">
                <span className="text-[#bcd6ff]">总血量 <span className="font-num text-sm text-white">{fmtN(mine.hp)}</span>/{fmtN(mine.maxHp)}{mine.ultReady ? <span className="ml-1.5 text-[#ffd54f]"> {mine.ultReady} 只大招就绪</span> : null}</span>
                <span className="hidden truncate px-2 text-[#ffe9a8] sm:inline">{sceneForStage(stage).scene.place}</span>
                <span className="text-[#ffc4b8]">{theirs.ultReady ? <span className="mr-1.5 text-[#ff9ecb]"> 敌方 {theirs.ultReady} 只大招就绪</span> : null}总血量 <span className="font-num text-sm text-white">{fmtN(theirs.hp)}</span>/{fmtN(theirs.maxHp)}</span>
              </div>
            </div>
          );
        })()}
        <div className="arena-stage relative w-full" style={{ height: "clamp(460px, 58dvh, 600px)" }} role="group"aria-label="左右对战场地，我方在左敌方在右">
          <div className="arena-floor" aria-hidden />
          <div className="pointer-events-none absolute bottom-1 left-1 z-30 flex flex-col items-center" aria-label={`训练师${game.trainer}在场边指挥`}>
            <TrainerAvatar outfit={game.outfit} size={54} />
            <span className="-mt-1 whitespace-nowrap rounded-full px-2 py-px text-[9px] font-black text-[#ffe9a8]" style={{ background: "rgba(10,13,34,.85)", border: "1px solid rgba(216,178,106,.6)" }}>{game.trainer}</span>
          </div>
          <section aria-label="我方阵容">{renderSide("player", battle.players)}</section>
          <section aria-label="敌方阵容">{renderSide("enemy", battle.enemies)}</section>
          {/* 横向弹道：元素光球自行动方飞向对面 */}
          {battle.last && !battle.last.ult && battle.phase === "fighting" && battle.last.hits.some((h) => h.dmg > 0) && (() => {
            const actorSp = speciesById(battle.last.actorSpeciesId);
            const col = ELEMENTS[actorSp.el].color;
            const fromEnemy = battle.last.actorSide === "enemy";
            return (
              <div key={`orb-${battle.last.id}`} className="pointer-events-none absolute inset-x-2 top-1/2 z-20 h-10 -translate-y-1/2" aria-hidden>
                <div className="anim-beam absolute left-[8%] right-[8%] top-1/2 h-[4px] -translate-y-1/2 rounded-full"
                  style={{ background: `linear-gradient(90deg, transparent, ${col}, #ffffff, ${col}, transparent)`, boxShadow: `0 0 18px ${col}, 0 0 34px ${col}` }} />
                <span className={`${fromEnemy ? "anim-orb-left" : "anim-orb-right"} absolute left-1/2 top-1/2 text-2xl`}
                  style={{ filter: `drop-shadow(0 0 12px ${col})` }}><ElementIcon el={actorSp.el} size={30} /></span>
              </div>
            );
          })()}
        </div>

        <div className="mx-auto my-2 w-full max-w-xl rounded-2xl px-4 py-2 shadow-lg" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.72),rgba(13,18,48,.88))", border: "1px solid rgba(232,197,120,.38)", backdropFilter: "blur(8px)" }} aria-live="polite"aria-label="战斗日志">
          {battle.log.slice(0, logOpen ? 8 : 3).map((line, i) => (
            <p key={`${line}-${i}`} className={i === 0 ? "text-center text-base font-black leading-6 text-white" : "text-center text-xs font-bold leading-5 text-[#aebadd]"}>{line}</p>
          ))}
          {battle.log.length > 3 && (
            <button type="button"aria-label={logOpen ? "收起战斗日志" : "展开全部战斗日志"} aria-expanded={logOpen} onClick={() => setLogOpen(!logOpen)}
              className="mx-auto mt-1 block rounded-full bg-white/15 px-3 py-1 text-[11px] font-black text-white active:scale-95">
              {logOpen ? "收起日志 ▲" : `查看全部日志（${battle.log.length}条）▼`}
            </button>
          )}
          {battle.phase === "fighting" && <p className="mt-0.5 text-center text-[11px] font-bold text-[#ffd166]">{battle.auto ? "自动战斗中 · 普攻/技能/超杀/合体技自动释放，也可手动提前点放" : "手动模式 · 普攻与技能自动，气势满时点「大招!」释放绝招"}</p>}
        </div>
        </div>

        <div className="mt-auto pt-3">
          {battle.phase !== "fighting" && (<div className="fixed inset-0 z-40 overflow-y-auto bg-black/55 p-3 pb-safe pt-safe"><div className="mx-auto flex min-h-full w-full max-w-xl flex-col justify-center">
          {battle.phase === "capture" && (
            <section className={`${panel} anim-pop p-4`} style={panelStyle} aria-label="捕捉精灵">
              <h2 className="text-center text-xl font-black text-[#2b2440]">{battle.capturable.length ? "战斗胜利！要捕捉哪只精灵？" : "战斗胜利！"}</h2>
              {battle.captureMsg && <p className="mt-1 text-center text-sm font-black text-[#b07908]"aria-live="polite">{battle.captureMsg}</p>}
              {!battle.capturable.length && (() => { try { if (localStorage.getItem("xq-dungeon-nocapture-hint")) return null; localStorage.setItem("xq-dungeon-nocapture-hint", "1"); } catch { return null; } return <p className="mt-1 text-center text-xs font-bold text-[#c9c2e0]">小提示：副本/挑战类战斗不捕捉精灵，野外战斗胜利后才可捕捉（此提示只出现一次）。</p>; })()}
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {battle.capturable.map(({ speciesId, level, statusKinds, shiny }) => {
                  const sp = speciesById(speciesId);
                  const ownedAlready = game.dexCaught.includes(speciesId);
                  return (
                    <div key={speciesId} className="w-[150px] rounded-3xl p-2 text-center shadow-inner" style={{ background: "linear-gradient(165deg,rgba(38,44,102,.97),rgba(16,20,52,.97))", border: `1px solid ${ELEMENTS[sp.el].color}` }}>
                      <div className={battle.captureMsg?.includes("扔出") ? "anim-ball flex justify-center" : "anim-bob flex justify-center"}>
                        <SpiritArt sp={sp} size={84} variant="full" />
                      </div>
                      <div className="text-sm font-black text-[#f7ecd2]">{sp.name} <span className="text-[#ffd54f]">Lv.{level}</span></div>
                      <div className="flex items-center justify-center gap-1"><ElBadge el={sp.el} small /><Stars n={sp.rarity} /></div>
                      <div className="text-[11px] font-bold text-[#6f6a85]">{shiny ? "闪光精灵 · 捕捉直接升1星！" : ownedAlready ? "已收集 · 重复可转碎片" : "新精灵！"}</div>
                      <div className="text-[10px] font-bold text-[#6f6a85]">栖息地 {habitatName(sp)} · 本地区收集 {regionChains(sp.habitat).filter((c) => game.dexCaught.includes(c * 3 + 1)).length}/{regionChains(sp.habitat).length} 链</div>
                      <div className="text-[11px] font-black text-[#2b7a4b]">捕捉率 球{Math.round(captureChance(sp.rarity, "ball", game.capturePity, weakenBonusOf(statusKinds ?? [])) * 100)}% · 高级{Math.round(captureChance(sp.rarity, "super", game.capturePity, weakenBonusOf(statusKinds ?? [])) * 100)}% · {ELEMENTS[sp.el].label}系球{Math.round(captureChance(sp.rarity, "type", game.capturePity, weakenBonusOf(statusKinds ?? [])) * 100)}%{sp.rarity >= 4 ? ` · 传说球${Math.round(captureChance(sp.rarity, "legend", game.capturePity, weakenBonusOf(statusKinds ?? [])) * 100)}%` : ""}</div>
                      <div className="text-[10px] font-bold text-[#6f6a85]">击败残血+10%{(statusKinds?.length ?? 0) > 0 ? ` · 状态削弱+${Math.round((weakenBonusOf(statusKinds ?? []) - 0.1) * 100)}%` : ""}{game.capturePity > 0 ? ` · 保底+${sp.rarity >= 5 ? Math.min(20, game.capturePity * 2) : Math.min(40, game.capturePity * 5)}%` : ""}</div>
                      <div className="mt-1.5 flex gap-1">
                        <button type="button"aria-label={`用精灵球捕捉${sp.name}`} disabled={game.bag.ball <= 0 || !!battle.capturedName || !!battle.captureMsg?.includes("扔出")}
                          onClick={() => onCapture(speciesId, level, "ball")}
                          className="flex-1 rounded-full py-1.5 text-xs font-black text-white transition active:scale-95 disabled:opacity-45"
                          style={{ background: "linear-gradient(180deg,#ff6b6b,#e53935)", boxShadow: "0 8px 20px rgba(3,5,20,.4)" }}>
                           球 ×{game.bag.ball}
                        </button>
                        <button type="button"aria-label={`用高级球捕捉${sp.name}`} disabled={game.bag.superBall <= 0 || !!battle.capturedName || !!battle.captureMsg?.includes("扔出")}
                          onClick={() => onCapture(speciesId, level, "super")}
                          className="flex-1 rounded-full py-1.5 text-xs font-black text-white transition active:scale-95 disabled:opacity-45"
                          style={{ background: "linear-gradient(180deg,#4a7d9e,#2f5d7d)", boxShadow: "0 8px 20px rgba(3,5,20,.4)" }}>
                           高级 ×{game.bag.superBall}
                        </button>
                        <button type="button"aria-label={`用${ELEMENTS[sp.el].label}系球捕捉${sp.name}`} disabled={(game.typeBalls[sp.el] ?? 0) <= 0 || !!battle.capturedName || !!battle.captureMsg?.includes("扔出")}
                          onClick={() => onCapture(speciesId, level, "type")}
                          className="flex-1 rounded-full py-1.5 text-xs font-black text-white transition active:scale-95 disabled:opacity-45"
                          style={{ background: `linear-gradient(180deg,${ELEMENTS[sp.el].color},${ELEMENTS[sp.el].color}bb)`, boxShadow: "0 8px 20px rgba(3,5,20,.4)" }}>
                          {ELEMENTS[sp.el].label}系 ×{game.typeBalls[sp.el] ?? 0}
                        </button>
                        {sp.rarity >= 4 && (
                          <button type="button"aria-label={`用传说球捕捉${sp.name}`} disabled={game.bag.legendBall <= 0 || !!battle.capturedName || !!battle.captureMsg?.includes("扔出")}
                            onClick={() => onCapture(speciesId, level, "legend")}
                            className="flex-1 rounded-full py-1.5 text-xs font-black text-[#3a2a08] transition active:scale-95 disabled:opacity-45"
                            style={{ background: "linear-gradient(180deg,#ffe9a8,#e8c578)", boxShadow: "0 8px 20px rgba(3,5,20,.4)" }}>
                             传说 ×{game.bag.legendBall}
                          </button>
                        )}
                      </div>
                      {sp.rarity >= 5 && <div className="mt-1 text-[10px] font-black text-[#ffd54f]">传说精灵：失败有 50% 逃跑（留 +2 碎片线索），上状态+传说球最稳</div>}
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 text-center">
                <BigButton color="#58c96b"ariaLabel="完成捕捉，查看结算" onClick={onSettle}>
                  {battle.capturedName ? `✓ 已捕捉${battle.capturedName}，查看结算` : "不捕捉了，查看结算"}
                </BigButton>
              </div>
            </section>
          )}

          {battle.phase === "settled" && battle.rewards && (
            <section className={`${panel} anim-pop p-5 text-center`} style={panelStyle} aria-label="战斗结算">
              <div className="text-5xl" aria-hidden></div>
              <h2 className="mt-1 text-2xl font-black text-[#2b2440]">胜利结算</h2>
              <div className="mx-auto mt-3 grid max-w-md grid-cols-2 gap-2 text-left">
                <div className="reward-pop rounded-2xl bg-[#fff3cf] px-3 py-2.5 font-black text-[#7a4d00]" style={{ animationDelay: "0.0s" }}>金币 +{battle.rewards.gold}</div>
                <div className="reward-pop rounded-2xl bg-[#dcf6df] px-3 py-2.5 font-black text-[#2b5a3b]" style={{ animationDelay: "0.16s" }}>全队经验 +{battle.rewards.spiritExp}</div>
                <div className="reward-pop rounded-2xl bg-[#d9f1fd] px-3 py-2.5 font-black text-[#14506e]" style={{ animationDelay: "0.32s" }}>训练师经验 +{battle.rewards.playerExp}</div>
                <div className="reward-pop rounded-2xl bg-[#f3e5f5] px-3 py-2.5 font-black text-[#6a1b9a]" style={{ animationDelay: "0.48s" }}> {battle.rewards.item ?? "无道具掉落"}</div>
              </div>
              {battle.conditions && (
                <div className="mx-auto mt-3 max-w-md space-y-1 text-left">
                  <div className="text-center text-sm font-black text-[#b07908]">破阵条件（每个达成 +60 金币）</div>
                  {battle.conditions.map((c) => (
                    <div key={c.label} className="rounded-xl px-3 py-1.5 text-sm font-bold" style={{ background: c.done ? "#e6f9e0" : "#f3ecdc", color: c.done ? "#2b5a3b" : "#8a7a55" }}>
                      {c.done ? "" : ""} {c.label}
                    </div>
                  ))}
                </div>
              )}
              {battle.capturedName && <p className="mt-3 text-base font-black text-[#2b7a4b]">成功捕捉 {battle.capturedName}！图鉴 {game.dexCaught.length}/{SPECIES.length}</p>}
              {battle.rewards.leveledNames.length > 0 && (
                <p className="mt-2 text-sm font-black text-[#e8590c]"> {battle.rewards.leveledNames.join("；")}</p>
              )}
              <div className="mt-4 flex justify-center gap-3">
                <BigButton color="#2fb9e8"ariaLabel="再打一次本关" onClick={onRetry}>再来一局</BigButton>
                <BigButton color="#58c96b"ariaLabel="返回大陆" onClick={onClose}>返回大陆</BigButton>
              </div>
            </section>
          )}

          {battle.phase === "defeat" && (
            <section className={`${panel} anim-pop p-5 text-center`} style={panelStyle} aria-label="战斗失败">
              <div className="text-5xl" aria-hidden></div>
              <h2 className="mt-1 text-2xl font-black text-[#2b2440]">全队倒下了…</h2>
              <p className="mt-2 text-sm font-bold text-[#6f6a85]">别灰心！喂糖果升级、升星强化、换上克制系别的精灵，或者先去打前面的关卡练级，变强了再回来！</p>
              {(battle.stage.id.startsWith("starteam-") || battle.stage.id.startsWith("starfinal-")) && (() => {
                const profs = battle.players.filter((c) => !c.summon).map((c) => professionOf(speciesById(c.speciesId).chainId));
                const tips: string[] = [];
                if (!profs.includes("healer")) tips.push("阵容缺治疗：明星 AI 会集火残血，带一只治疗职业续航");
                if (!profs.includes("guardian")) tips.push("阵容缺守护：前排放守护承伤，保护后排输出");
                if (!profs.includes("control")) tips.push("阵容缺控制：控制职业可打断团长/CP 合击与超杀");
                const enemyEls = [...new Set(battle.enemies.map((c) => speciesById(c.speciesId).el))];
                const countered = battle.players.filter((c) => !c.summon && enemyEls.some((el) => ELEMENTS[el].strong.includes(speciesById(c.speciesId).el))).length;
                if (countered >= 3) tips.push(`有 ${countered} 只被敌方系别克制：换克制敌方的系别上阵（伤害×1.5）`);
                const aliveEnemies = battle.enemies.filter((c) => c.hp > 0).length;
                tips.push(`本场还剩 ${aliveEnemies} 名明星未倒下 · 用了 ${battle.rounds} 回合${battle.stage.id.startsWith("starteam-") ? `（限 ${STAR_TEAM[starTeamTierOf(battle.stage.id)]!.roundLimit} 回合）` : ""}：推荐战力见殿堂，差得远先练级升星`);
                tips.push("团长半血会召 CP 援军合击：留控制/超杀在半血阶段打断，或先集火治疗再压团长");
                return (
                  <div className="mx-auto mt-3 max-w-md rounded-2xl bg-[#fff3e0] px-4 py-3 text-left">
                    <div className="text-sm font-black text-[#e65100]">针对性建议</div>
                    {tips.map((t, i) => <p key={i} className="mt-1 text-xs font-bold leading-5 text-[#6d4c41]">• {t}</p>)}
                  </div>
                );
              })()}
              <div className="mt-4 flex justify-center gap-3">
                <BigButton color="#ff7a2f"ariaLabel="重新挑战本关" onClick={onRetry}>重新挑战</BigButton>
                <BigButton color="#58c96b"ariaLabel="返回大陆休整" onClick={onClose}>回去休整</BigButton>
              </div>
            </section>
          )}
          </div></div>)}
        </div>
      </div>
      {inspect && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 sm:items-center"role="dialog"aria-modal="true"aria-label={`${speciesById(inspect.speciesId).name}状态详情`}>
          <div className="anim-pop w-full max-w-sm rounded-[26px] p-4" style={panelStyle}>
            <div className="flex items-start gap-3">
              <SpiritArt sp={speciesById(inspect.speciesId)} size={92} variant="full" />
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-black text-white">{speciesById(inspect.speciesId).name} <span className="text-sm text-[#ffd166]">Lv.{inspect.level}</span></h3>
                <p className="text-xs font-bold text-[#c9c2e0]"> {fmtN(inspect.hp)}/{fmtN(inspect.maxHp)} · 护盾 {fmtN(inspect.shield)} · 气势 {inspect.charge}/100</p>
                <p className="text-xs font-bold text-[#c9c2e0]">攻击 {fmtN(Math.round(inspect.atk * (1 + atkUpOf(inspect))))} · 防御 {fmtN(Math.round(inspect.def * (1 - defDownOf(inspect))))} · 速度 {fmtN(Math.round(spdOf(inspect)))}</p>
              </div>
              <button type="button"aria-label="关闭状态详情" onClick={() => setInspectKey(null)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 font-black text-white active:scale-95">✕</button>
            </div>
            <div className="mt-2 space-y-1.5">
              {inspect.statuses.length === 0 && inspect.shield <= 0 && <p className="rounded-2xl bg-white/10 px-3 py-2 text-sm font-bold text-[#c9c2e0]">当前没有状态效果，状态健康。</p>}
              {inspect.shield > 0 && <p className="rounded-2xl bg-white/10 px-3 py-2 text-sm font-bold text-white">护盾 {inspect.shield} 点：先抵挡伤害，打破后消失。</p>}
              {inspect.statuses.map((x) => (
                <p key={x.kind} className="rounded-2xl bg-white/10 px-3 py-2 text-sm font-bold text-white">
                  <StatusIcon kind={x.kind} size={16} /> {STATUS_INFO[x.kind].label}{x.stacks > 1 ? ` ×${x.stacks}层` : ""} · 剩余 {x.turns > 90 ? "整场" : `${x.turns}回合`}
                  {(x.kind === "poison" || x.kind === "burn") && ` · 每回合 -${Math.round(x.power * x.stacks)} 生命`}
                  {x.kind === "regen" && ` · 每回合 +${Math.round(x.power * x.stacks)} 生命`}
                  <span className="block text-xs font-bold text-[#c9c2e0]">{STATUS_INFO[x.kind].desc}。治疗系技能可净化负面状态。</span>
                </p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- 进化演出 ---------------- */
function EvoOverlay({ show, onClose }: { show: { fromId: number; toId: number; before: number; after: number; isSuper: boolean }; onClose: () => void }) {
  const from = speciesById(show.fromId);
  const to = speciesById(show.toId);
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase(1), 1100);
    const t2 = window.setTimeout(() => setPhase(2), 1900);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, []);
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden p-6 text-center"role="dialog"aria-modal="true"aria-label={`${from.name}进化为${to.name}`}
      style={{ background: show.isSuper ? "radial-gradient(circle at 50% 42%, #5e35b1, #1a1040 72%)" : "radial-gradient(circle at 50% 42%, #2fb9e8, #14265c 75%)" }}>
      {Array.from({ length: 26 }).map((_, i) => (
        <span key={i} className="star-twinkle pointer-events-none absolute text-yellow-200" aria-hidden
          style={{ left: `${(i * 37) % 100}%`, top: `${(i * 23) % 88}%`, fontSize: 10 + (i % 4) * 6, animationDelay: `${(i % 7) * 0.3}s` }}></span>
      ))}
      <h2 className="relative text-3xl font-black text-white" style={{ textShadow: "0 3px 0 rgba(0,0,0,.35), 0 0 26px rgba(255,213,79,.8)" }}>
        {phase < 2 ? `${from.name} 正在进化为${to.stageLabel}…` : show.isSuper ? ` ${to.stageLabel}成功！` : "进化成功！"}
      </h2>
      <div className="relative mt-6 flex items-center justify-center">
        <span className="anim-evo-pillar absolute bottom-0 h-80 w-36 rounded-t-full" aria-hidden
          style={{ background: `linear-gradient(180deg, transparent, ${ELEMENTS[to.el].color}66 45%, rgba(255,233,168,.85))`, filter: "blur(6px)" }} />
        <span className="absolute h-64 w-64 rounded-full" style={{ background: `radial-gradient(circle, ${ELEMENTS[to.el].color}88, transparent 68%)`, animation: "spinSlow 9s linear infinite" }} aria-hidden />
        {phase >= 1 && Array.from({ length: 14 }).map((_, i) => (
          <span key={i} className="anim-particle pointer-events-none absolute left-1/2 top-1/2 text-lg" aria-hidden
            style={{ ["--px"as string]: `${Math.cos(i / 14 * Math.PI * 2) * 150}px`, ["--py"as string]: `${Math.sin(i / 14 * Math.PI * 2) * 150}px`, animationDelay: `${i * 0.05}s` }}></span>
        ))}
        {phase === 0 && <div className="anim-bob relative"><SpiritArt sp={from} size={196} variant="full" /></div>}
        {phase === 1 && <div className="anim-glow relative" style={{ filter: "brightness(2.6) saturate(.4)" }}><SpiritArt sp={from} size={206} variant="full" /></div>}
        {phase === 2 && <div className="anim-pop relative"><div className="anim-bob"><SpiritArt sp={to} size={228} variant="full" /></div></div>}
      </div>
      {phase === 2 && (
        <div className="anim-slide-up relative mt-4">
          <div className="text-2xl font-black text-white">{from.name} → <span style={{ color: "#ffd54f", textShadow: "0 0 22px rgba(255,213,79,.9)" }}>{titledName(to)}</span></div>
          <div className="mt-1 text-xs font-black tracking-[.3em] text-white/85">{to.stageLabel === "究极形态" ? "究 极 形 态 · 神 装 降 临" : to.stageLabel === "超级进化" ? "超 级 进 化 · 神 装 形 态" : `${to.stageLabel.split("").join(" ")} 登 场`}</div>
          <div className="mt-2 flex items-center justify-center gap-3 text-lg font-black">
            <span className="rounded-full bg-white/15 px-3 py-1 text-white">战力 {fmtN(show.before)}</span>
            <span className="text-2xl text-[#ffd54f]" aria-hidden></span>
            <span className="rounded-full bg-[#ffd54f] px-3 py-1 text-[#7a4d00]">战力 {fmtN(show.after)}（+{fmtN(show.after - show.before)}）</span>
          </div>
          {show.isSuper && <p className="mt-2 text-sm font-black text-[#e1bee7]">解锁专属大招【{to.skills[2]}】！</p>}
          <div className="mt-5">
            <BigButton color="#ff7a2f"ariaLabel="太棒了，关闭进化演出" onClick={onClose}>太棒了！</BigButton>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- 明星殿堂 ---------------- */
function StarsView({ game, update, showToast, onChallenge, onDex }: {
  game: GameState; update: (fn: (g: GameState) => GameState) => void; showToast: (m: string) => void;
  onChallenge: (stage: Stage & { poolIds?: number[] }, grantId: number) => void; onDex: (id: number) => void;
}) {
  const [storyBond, setStoryBond] = useState<BondGroup | null>(null);
  const [starTab, setStarTab] = useState<"hall" | "cp" | "combo" | "bond">("hall");
  const [starTier, setStarTier] = useState(0);
  const chainGot = (chain: number) => game.dexCaught.some((id) => speciesById(id).chainId === chain);
  const totalStar = STAR_CHAINS.filter(chainGot).length;

  const badges = badgesOf(game);
  /* 明星三档获取：当代好得难养（单场入门挑战）；上古/至高多阶段（信物→试炼→本体战，CP助阵） */
  const starLevel = (tier: number, idx: number) => tier === 0 ? 30 + idx * 3 : tier === 1 ? 65 + idx * 3 : 105 + idx * 3;
  const shardNeed = (tier: number) => tier === 0 ? 6 : tier === 1 ? 12 : 20;
  const tokenNeed = (tier: number) => tier === 1 ? 3 : 5;
  const cpPartner = (chain: number) => { const cp = CP_PAIRS.find((x) => x.a === chain || x.b === chain); return cp ? (cp.a === chain ? cp.b : cp.a) : chain; };
  const minions = (el: ElementId, n: number) => SPECIES.filter((x) => x.stage === 1 && x.el === el && x.rarity >= 3 && !STAR_CHAIN_IDS.has(x.chainId)).slice(0, n).map((x) => x.id);
  const challenge = (chain: number, idx: number, groupName: string, tier = 0) => {
    const base = speciesById(chain * 3 + 1);
    const level = starLevel(tier, idx);
    if (tier === 2 && (badges < 18 || game.eliteCleared < 5)) {
      showToast(`至高神话需集齐 18 徽章并击败冠军后开放（徽章 ${badges}/18 · 四天王进度 ${game.eliteCleared}/5）。`);
      return;
    }
    /* 明星获取最高难度流程：①试炼关卡 → ②本体战掉碎片 → ③集齐碎片契约战，胜利只得捕捉机会 */
    if (!game.starTrial.includes(chain)) {
      onChallenge({
        id: `startry-${chain}`, region: REGIONS[16]!, regionIndex: 16, index: 2, globalIndex: 99,
        name: `${groupName}试炼① · ${base.name}`, isBoss: true, level: level - 6, teamSize: 5, energy: 0,
        recommendPower: Math.round(powerOf(speciesById(chain * 3 + 3), level - 4) * 3.6),
        poolIds: [cpPartner(chain) * 3 + 3, ...minions(base.el, 4)],
      }, -1);
      return;
    }
    const shards = game.starShards[String(chain)] ?? 0;
    if (shards >= shardNeed(tier)) {
      onChallenge({
        id: `starcontract-${chain}`, region: REGIONS[16]!, regionIndex: 16, index: 2, globalIndex: 99,
        name: `${groupName}契约战③ · ${base.name}`, isBoss: true, level: level + 4, teamSize: 5, energy: 0,
        recommendPower: Math.round(powerOf(speciesById(chain * 3 + 3), level + 6) * 4.6),
        poolIds: [chain * 3 + 3, cpPartner(chain) * 3 + 3, ...minions(base.el, 3)],
      }, base.id);
      showToast(`契约战开始！胜利后只有捕捉机会：捕捉率很低，传说球/上状态/碎片加成更稳，失败它会逃跑留碎片可再挑战。`);
      return;
    }
    const tokens = game.starTokens[String(chain)] ?? 0;
    if (tier > 0 && tokens < tokenNeed(tier)) {
      showToast(`本体战需 ${tokenNeed(tier)} 枚【${base.name}信物】（现有 ${tokens}）：打地区 Boss / 连锁探索掉落。`);
      return;
    }
    if (tier > 0) update((g) => ({ ...g, starTokens: { ...g.starTokens, [String(chain)]: (g.starTokens[String(chain)] ?? 0) - tokenNeed(tier) } }));
    showToast(`本体战②开始！胜利掉明星碎片（${shards}/${shardNeed(tier)}），集齐后契约战捕捉，挑战成功不会直接得到。`);
    onChallenge({
      id: `starfinal-${chain}`, region: REGIONS[16]!, regionIndex: 16, index: 2, globalIndex: 99,
      name: `${groupName}本体战② · ${base.name}`, isBoss: true, level, teamSize: 5, energy: 0,
      recommendPower: Math.round(powerOf(speciesById(chain * 3 + 3), level + 2) * 4.4),
      poolIds: [chain * 3 + 3, cpPartner(chain) * 3 + 3, ...minions(base.el, 3)],
    }, -1);
  };
  const teamPowerNow = game.team.map((u) => game.owned.find((o) => o.uid === u)).filter((o): o is Owned => !!o)
    .reduce((x, o) => x + ownedPower(o), 0);
  const teamRecommend = (chains: number[], tier: number) =>
    Math.round(chains.reduce((x, c) => x + powerOf(speciesById(c * 3 + 3), STAR_TEAM[tier]!.level), 0) * STAR_TEAM[tier]!.statMult * 1.9);
  const teamChallenge = (bondId: string, chains: number[], groupName: string, tier: number) => {
    if (tier === 2 && (badges < 18 || game.eliteCleared < 5)) {
      showToast(`至高神话团战需集齐 18 徽章并击败冠军后开放（徽章 ${badges}/18 · 四天王进度 ${game.eliteCleared}/5）。`);
      return;
    }
    const rec = teamRecommend(chains, tier);
    if (teamPowerNow < rec * 0.75) showToast(`阵容战力 ${fmtN(teamPowerNow)} 远低于推荐 ${fmtN(rec)}，明星团会集火治疗与残血——先侦查敌阵、换克制系别再战！`);
    onChallenge({
      id: `starteam-${bondId}-${tier}`, region: REGIONS[16]!, regionIndex: 16, index: 2, globalIndex: 99,
      name: `${groupName} · 整队战`, isBoss: true, level: STAR_TEAM[tier]!.level, teamSize: 5, energy: 0,
      recommendPower: rec,
      poolIds: chains.map((c) => c * 3 + 3),
    }, -1);
  };

  const groupSection = (bondId: string, chains: number[], roles: string[], claimId: string, tier: number) => {
    const got = chains.filter(chainGot).length;
    const claimLabel = `${BONDS.find((b) => b.id === bondId)!.name}集齐奖励`;
    const reward = (g: GameState) => ({ ...g, gems: g.gems + 100 + tier * 100, gold: g.gold + 1000 + tier * 1000 });
    const bond = BONDS.find((b) => b.id === bondId)!;
    const claimed = game.achievementsClaimed.includes(claimId);
    return (
      <section key={bondId} className="mt-4 overflow-hidden rounded-[26px] shadow-2xl" style={{ border: "1px solid #ffd54f", background: bondId === "yaotian" ? "linear-gradient(160deg,#fff8e1,#ffe0b2 55%,#ffccbc)" : "linear-gradient(160deg,#1a1040,#311b92 60%,#4a148c)" }} aria-label={bond.name}>
        <div className="px-4 pt-4 text-center">
          <div aria-hidden><StatusIcon kind="bond" size={52} /></div>
          <h3 className="text-2xl font-black" style={{ color: bondId === "yaotian" ? "#7a4d00" : "#ffd54f", textShadow: bondId === "yaotian" ? "0 1px 0 #fff" : "0 2px 10px rgba(0,0,0,.6)" }}>{bond.name}</h3>
          <p className="mx-auto mt-1 max-w-md text-xs font-bold leading-relaxed" style={{ color: bondId === "yaotian" ? "#8a6a2a" : "#d1c4e9" }}>{bond.intro}</p>
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="rounded-full px-3 py-1 text-sm font-black text-white shadow" style={{ background: "rgba(20,38,92,.88)" }}>收集进度 {got}/5</span>
            <button type="button"aria-label={`阅读${bond.name}共同故事`} onClick={() => setStoryBond(bond)}
              className="rounded-full px-3 py-1.5 text-sm font-black text-white shadow transition active:scale-95" style={{ background: "linear-gradient(90deg,#5d3a72,#3d2c63)" }}>
               共同故事
            </button>
            {got >= 5 && (
              <button type="button"aria-label={`领取${claimLabel}`} disabled={claimed}
                onClick={() => { update((g) => ({ ...reward(g), achievementsClaimed: [...g.achievementsClaimed, claimId] })); showToast(` ${claimLabel}领取成功！`); }}
                className="anim-glow rounded-full px-3 py-1.5 text-sm font-black text-[#7a4d00] shadow transition active:scale-95 disabled:opacity-50" style={{ background: "linear-gradient(180deg,#ffe082,#ffc93c)" }}>
                {claimed ? "奖励已领取" : ` ${claimLabel}`}
              </button>
            )}
          </div>
        </div>
        {(() => {
          const rec = teamRecommend(chains, tier);
          const clearedTeam = game.cleared.includes(`starteam-${bondId}-${tier}`);
          const locked = tier === 2 && (badges < 18 || game.eliteCleared < 5);
          return (
            <div className="mx-3 mt-3 rounded-3xl px-3.5 py-3 text-left shadow-lg" style={{ background: "rgba(13,18,48,.88)", border: "1px solid rgba(255,213,79,.75)" }}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-black text-[#ffd54f]"> {bond.name}整队战 {clearedTeam ? "✓已首通" : ""}</span>
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-black text-white">Lv.{STAR_TEAM[tier]!.level}{tier === 2 ? " · 全属性×1.22" : tier === 1 ? " · 全属性×1.04" : ""} · {STAR_TEAM[tier]!.roundLimit}回合限时</span>
                <span className="rounded-full px-2 py-0.5 text-[11px] font-black" style={{ background: teamPowerNow >= rec ? "#2b7a4b" : "#b3541e", color: "#fff" }}>
                  推荐战力 {fmtN(rec)} · 你 {fmtN(teamPowerNow)}{teamPowerNow >= rec ? " ✓" : "（不足）"}
                </span>
              </div>
              <p className="mt-1 text-[11px] font-bold leading-4 text-[#e6e2ff]">
                {STAR_TEAM[tier]!.label}。整团超级进化整队上阵：团羁绊+18%、英雄技全激活、开场气势{STAR_TEAM[tier]!.charge}，AI集火残血/治疗、控制盯关键位；团长半血狂怒并召CP援军合击，成员倒下触发团怒。
              </p>
              <p className="mt-1 text-[11px] font-black leading-4 text-[#ffe9a8]">
                 战前侦查：{chains.map((c) => { const sp2 = speciesById(c * 3 + 3); const hero = heroSkillOf(c); return `${sp2.name}（${ELEMENTS[sp2.el].label}·${PROFESSION_INFO[professionOf(c)].name}${hero ? `·${hero.specialDesc}` : ""}）`; }).join(" / ")}
              </p>
              <p className="mt-1 text-[11px] font-bold leading-4 text-[#b8f0c8]">
                 首通：称号「{bond.name}征服者」+ 钻石{150 + tier * 150} + 进化石/糖果/碎片{tier >= 1 ? " + 全团信物各2" : ""}{tier === 2 ? " + 传说球" : ""}；重复挑战给碎片/糖果养成材料。
              </p>
              <button type="button"aria-label={`挑战${bond.name}整队战`} onClick={() => teamChallenge(bondId, chains, bond.name, tier)}
                className="mt-2 w-full rounded-full py-2.5 text-sm font-black text-white transition active:scale-95"
                style={{ background: locked ? "linear-gradient(180deg,#757575,#424242)" : "linear-gradient(180deg,#ff8a5c,#c62828)", boxShadow: "0 4px 0 rgba(120,20,20,.55)" }}>
                {locked ? `需18徽章+冠军（${badges}/18·${game.eliteCleared}/5）` : `整队战开打（推荐 ${fmtN(rec)}）`}
              </button>
            </div>
          );
        })()}
        <div className="grid grid-cols-5 gap-1.5 px-3 pb-4 pt-3">
          {chains.map((chain, idx) => {
            const base = speciesById(chain * 3 + 1);
            const superSp = speciesById(chain * 3 + 3);
            const gotIt = chainGot(chain);
            const level = starLevel(tier, idx);
            const tokens = game.starTokens[String(chain)] ?? 0;
            const shards = game.starShards[String(chain)] ?? 0;
            const trialDone = game.starTrial.includes(chain);
            return (
              <div key={chain} className="flex flex-col items-center rounded-3xl p-1.5 text-center shadow-lg"
                style={{ background: gotIt ? "linear-gradient(180deg,#fffdf4,#fff0d2)" : "linear-gradient(180deg,#4a4480,#2b2658)", border: `2.5px solid ${gotIt ? "#ffd54f" : "rgba(255,213,79,.45)"}` }}>
                <button type="button"aria-label={`查看${superSp.name}图鉴与故事`} onClick={() => onDex(superSp.id)} className="active:scale-95">
                  <span className={gotIt ? "anim-bob block" : "block"} style={{ filter: gotIt ? "drop-shadow(0 0 10px rgba(255,201,60,.8))" : "grayscale(.85) brightness(.55)" }}>
                    <SpiritArt sp={superSp} size={76} variant="full"silhouette={!gotIt} />
                  </span>
                  <span className="block truncate text-[12px] font-black" style={{ color: gotIt ? "#2b2440" : "#e6e2ff" }}>{gotIt ? superSp.name : `？${base.name}`}</span>
                </button>
                <span className="text-[10px] font-black" style={{ color: gotIt ? "#e8590c" : "#ffd54f" }}>{roles[idx]} · {ELEMENTS[base.el].label}系</span>
                <Stars n={5} />
                {gotIt ? (
                  <span className="mt-1 rounded-full bg-[#c8f2c8] px-2 py-1 text-[11px] font-black text-[#2b7a4b]">已收集</span>
                ) : (
                  <>
                    <span className="mt-0.5 text-[9px] font-black leading-3" style={{ color: "#ffd54f" }}>
                      {tier === 2 && (badges < 18 || game.eliteCleared < 5)
                        ? `需18徽章+冠军（${badges}/18·${game.eliteCleared}/5）`
                        : `①试炼${trialDone ? "✓" : "未过"} ②碎片 ${shards}/${shardNeed(tier)} ③契约捕捉${tier > 0 ? ` · 信物 ${tokens}/${tokenNeed(tier)}` : ""}`}
                    </span>
                    <button type="button"aria-label={`挑战赢得${base.name}`}
                      onClick={() => challenge(chain, idx, bond.name, tier)}
                      className="mt-1 w-full rounded-full py-1.5 text-[11px] font-black text-white transition active:scale-95"
                      style={{ background: "linear-gradient(180deg,#ff8a5c,#e64a19)", boxShadow: "0 8px 20px rgba(3,5,20,.4)" }}>
                      {!trialDone ? " ①试炼关卡" : shards >= shardNeed(tier) ? " ③契约战·捕捉" : " ②本体战刷碎片"}<br />Lv.{!trialDone ? level - 6 : shards >= shardNeed(tier) ? level + 4 : level} 推荐 {fmtN(Math.round(powerOf(speciesById(chain * 3 + 3), level + 2) * 4.4))}
                    </button>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <>
    <div className="anim-slide-up pt-2">
      <h2 className="pt-1 text-center text-[22px] font-bold tracking-[.2em] text-[#f3e7c8]" style={{ textShadow: "0 2px 14px rgba(0,0,0,.8)" }}>明星殿堂</h2>
      <p className="mt-1 text-center text-sm font-bold text-[#5b4a8a]">三档六团 · 30 名传说成员 · 总进度 {totalStar}/30<br />明星获取难度最高：挑战胜利不直接得到——①试炼关卡 → ②本体战掉明星碎片 → ③集齐碎片契约战，胜利只有捕捉机会（捕捉率低，失败逃跑留碎片可再挑战）；第一组相对可达，后两组极难，至高需 18 徽章+冠军且本体圣阶。每团另有整队战：整团上阵+CP援军合击+团怒+限时破阵，首通给称号与稀有材料！</p>

            <SegTabs opts={[["hall", "明星殿堂"], ["cp", "CP配对"], ["combo", "合体技图鉴"], ["bond", "羁绊团体"]] as const} val={starTab} set={setStarTab} label="明星殿堂窗口页签" />
      {starTab === "hall" && <SegTabs opts={[["0", "当代明星"], ["1", "上古传说"], ["2", "至高神话"]] as const} val={String(starTier) as "0" | "1" | "2"} set={(v) => setStarTier(Number(v))} label="明星档位页签" />}
      {starTab === "hall" && (
        <div className="anim-pop relative mt-2 overflow-hidden rounded-[22px]" style={{ border: `1px solid ${STAR_TIER_ART[starTier]!.frame}`, boxShadow: `0 18px 44px rgba(3,5,20,.55), 0 0 26px ${STAR_TIER_ART[starTier]!.frame}55` }}>
          <img key={starTier} src={STAR_TIER_ART[starTier]!.img} alt={`${STAR_TIER_ART[starTier]!.name}专属海报：${STAR_TIER_ART[starTier]!.desc}`} className="block h-32 w-full object-cover sm:h-40" />
          <div className="absolute inset-x-0 bottom-0 px-3.5 pb-2.5 pt-8" style={{ background: "linear-gradient(180deg,transparent,rgba(8,10,32,.88))" }}>
            <p className="text-lg font-black" style={{ color: STAR_TIER_ART[starTier]!.frame, textShadow: "0 2px 10px rgba(0,0,0,.8)" }}>{STAR_TIER_ART[starTier]!.name} · 专属殿堂</p>
            <p className="text-[11px] font-bold text-white/90">{STAR_TIER_ART[starTier]!.desc}</p>
          </div>
        </div>
      )}
{starTab === "hall" && starTier === 0 && (<>
      <h3 className="mt-4 text-center text-lg font-black text-[#7a4d00]">第一档 · 当代明星</h3>
      {groupSection("yaotian", STAR_CHAINS_A, STAR_TITLES_A, "starA", 0)}
      {groupSection("yuanyue", STAR_CHAINS_B, STAR_TITLES_B, "starB", 0)}
      </>)}
      {starTab === "hall" && starTier === 1 && (<>
      <h3 className="mt-5 text-center text-lg font-black text-[#7a4d00]">第二档 · 上古传说（难度更高）</h3>
      {groupSection("tianming", STAR_CHAINS_C, STAR_TITLES_C, "starC", 1)}
      {groupSection("niming", STAR_CHAINS_D, STAR_TITLES_D, "starD", 1)}
      </>)}
      {starTab === "hall" && starTier === 2 && (<>
      <h3 className="mt-5 text-center text-lg font-black text-[#7a4d00]">第三档 · 至高神话（终极目标）</h3>
      {groupSection("cangqiong", STAR_CHAINS_E, STAR_TITLES_E, "starE", 2)}
      {groupSection("youming", STAR_CHAINS_F, STAR_TITLES_F, "starF", 2)}

      </>)}
      {totalStar >= 30 && (
        <div className="mt-3 text-center">
          <BigButton color="#8e44ad"ariaLabel="领取双团集齐大奖与称号"disabled={game.achievementsClaimed.includes("starAll")}
            onClick={() => { update((g) => ({ ...g, gems: g.gems + 300, achievementsClaimed: [...g.achievementsClaimed, "starAll"] })); showToast("获得称号「昼夜双辉」+ 钻石 300！"); }}>
            {game.achievementsClaimed.includes("starAll") ? "称号「昼夜双辉」已获得" : "六团全集齐！领取称号「昼夜双辉」"}
          </BigButton>
        </div>
      )}

      {starTab === "cp" && (<>
      <section className={`${panel} mt-4 p-4`} style={panelStyle} aria-label="明星CP配对">
        <h3 className="text-base font-black text-[#2b2440]">明星 CP / 宿敌配对（15 对）</h3>
        <p className="mt-0.5 text-xs font-bold text-[#6f6a85]">CP 两只同时上阵：属性 +12%，气势各满 60 可释放 CP 合击技！</p>
        <div className="mt-2 space-y-2">
          {CP_PAIRS.map((cp) => {
            const a = speciesById(cp.a * 3 + 3); const b = speciesById(cp.b * 3 + 3);
            const both = chainGot(cp.a) && chainGot(cp.b);
            return (
              <div key={cp.combo} className="rounded-3xl bg-white/75 p-3 shadow-inner">
                <div className="flex items-center gap-2">
                  <span style={{ filter: chainGot(cp.a) ? undefined : "grayscale(.85) brightness(.6)" }}><SpiritArt sp={a} size={56} silhouette={!chainGot(cp.a)} /></span>
                  <span className="text-xl" aria-hidden></span>
                  <span style={{ filter: chainGot(cp.b) ? undefined : "grayscale(.85) brightness(.6)" }}><SpiritArt sp={b} size={56} silhouette={!chainGot(cp.b)} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-black text-[#2b2440]">「{cp.title}」{a.name} × {b.name}</div>
                    <div className="text-xs font-black text-[#c2185b]">合击技【{cp.combo}】{both ? "· 已解锁!" : "· 集齐两只解锁"}</div>
                  </div>
                </div>
                <p className="mt-1.5 text-xs font-bold leading-relaxed text-[#5b5570]">{cp.story}</p>
              </div>
            );
          })}
        </div>
      </section>

      </>)}
      {starTab === "combo" && (<>
      {(() => {
        const specific = COMBOS.filter((c) => c.chains);
        const unlocked = specific.filter((c) => c.chains!.every((chain) => chainGot(chain)));
        return (
          <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="合体技图鉴">
            <h3 className="text-base font-black text-[#2b2440]"> 合体技图鉴（双人{COMBO_DUO.length}组 · 三人{COMBO_TRIO.length}组 · 五人{COMBO_FIVE.length}组）</h3>
            <p className="mt-0.5 text-xs font-bold text-[#6f6a85]">
              成员共同上阵且存活、气势满足自动释放（也可手动点放），威力双人＜三人＜五人，同一合体技冷却{COMBO_COOLDOWN_ROUNDS}回合。
              指定组合已集齐成员 {unlocked.length}/{specific.length} 组；规则组合（同系共鸣/同职连携/克制连携/职业铁三角/系别三角）任意成员满足条件即可触发。
              敌方明星队伍也会释放三人/五人合体技，小心！
            </p>
            <div className="mt-2"><HpBar hp={unlocked.length} max={specific.length} h={8} /></div>
            <div className="mt-2 max-h-72 space-y-1.5 overflow-y-auto pr-1">
              {[...COMBOS].sort((x, y) => y.size - x.size || x.name.localeCompare(y.name)).map((def) => {
                const got = def.chains ? def.chains.every((chain) => chainGot(chain)) : true;
                return (
                  <div key={def.id} className="flex items-center gap-2 rounded-2xl bg-white/60 px-2.5 py-1.5">
                    <span className="text-lg" aria-hidden>{def.size === 5 ? "" : def.size === 3 ? "" : def.kind === "明星CP" ? "" : ""}</span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-black text-[#2b2440]">【{def.name}】<span className="ml-1 text-[11px] text-[#8a7a55]">{def.size}人 · {def.kind} · 气势各满{def.charge}</span></div>
                      <div className="truncate text-[11px] font-bold text-[#6f6a85]">{def.desc}</div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-black ${got ? "bg-[#e6f9e0] text-[#2b7a4b]" : "bg-[#f3ecdc] text-[#8a7a55]"}`}>{def.chains ? (got ? "✓ 已集齐" : "未集齐") : "规则型"}</span>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })()}

      </>)}
      {starTab === "bond" && (<>
      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="普通羁绊组">
        <h3 className="text-base font-black text-[#2b2440]">羁绊团体（{BONDS.length} 组）</h3>
        <p className="mt-0.5 text-xs font-bold text-[#6f6a85]">同组精灵一起上阵属性 +8%，集齐整组 +18%。收集组员逐步解锁共同故事章节。</p>
        <div className="mt-2 space-y-2">
          {BONDS.filter((b) => !b.star).map((b) => {
            const got = b.chains.filter(chainGot).length;
            return (
              <div key={b.id} className="flex items-center gap-2 rounded-3xl bg-white/75 p-3 shadow-inner">
                <StatusIcon kind="bond" size={40} />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-black text-[#2b2440]">{b.name} <span className="text-[#2b7a4b]">{got}/{b.chains.length}</span></div>
                  <div className="flex -space-x-2">
                    {b.chains.map((chain) => {
                      const sp = speciesById(chain * 3 + 1);
                      return <span key={chain} className="rounded-full bg-white p-0.5 shadow" style={{ filter: chainGot(chain) ? undefined : "grayscale(.85) brightness(.65)" }}><SpiritArt sp={sp} size={38} silhouette={!chainGot(chain)} /></span>;
                    })}
                  </div>
                  <div className="truncate text-[11px] font-bold text-[#6f6a85]">{b.chains.map((c) => speciesById(c * 3 + 1).name).join(" · ")}</div>
                </div>
                <button type="button"aria-label={`阅读${b.name}共同故事`} onClick={() => setStoryBond(b)}
                  className="shrink-0 rounded-full px-3 py-2 text-xs font-black text-white shadow transition active:scale-95" style={{ background: "linear-gradient(90deg,#5d3a72,#3d2c63)" }}>
                   故事
                </button>
              </div>
            );
          })}
        </div>
      </section>

      </>)}

    </div>
    {storyBond && <BondStory bond={storyBond} game={game} onClose={() => setStoryBond(null)} />}
    </>
  );
}

function BondStory({ bond, game, onClose }: { bond: BondGroup; game: GameState; onClose: () => void }) {
  const got = bond.chains.filter((c) => game.dexCaught.some((id) => speciesById(id).chainId === c)).length;
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 sm:items-center"role="dialog"aria-modal="true"aria-label={`${bond.name}共同故事`}>
      <div className="anim-slide-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] p-5 pb-safe sm:rounded-[28px]" style={panelStyle}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-[#2b2440]">{bond.name} · 共同故事</h2>
          <button type="button"aria-label="关闭共同故事" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3ecdc] text-lg font-black text-[#8a7a55] active:scale-95">✕</button>
        </div>
        <p className="mt-1 text-sm font-bold text-[#6f6a85]">{bond.intro}</p>
        <p className="mt-1 text-xs font-black text-[#2b7a4b]">已收集组员 {got}/{bond.chains.length} · 收集更多组员解锁后续章节</p>
        {bond.chapters.map((ch, i) => {
          const unlocked = got >= i + 1;
          return (
            <section key={ch.title} className="mt-4"aria-label={ch.title}>
              <h3 className="text-base font-black text-[#2b2440]">{unlocked ? ch.title : ` ${ch.title}（收集 ${i + 1} 名组员解锁）`}</h3>
              {unlocked && (
                <div className="mt-2 space-y-2.5">
                  {ch.lines.map((line, li) => {
                    const sp = speciesById(line.chain * 3 + 3);
                    const base = speciesById(line.chain * 3 + 1);
                    return (
                      <div key={li} className="flex items-start gap-2">
                        <span className="shrink-0 rounded-full bg-white p-0.5 shadow"><SpiritArt sp={sp} size={46} /></span>
                        <div className="rounded-3xl rounded-tl-md bg-white px-3.5 py-2.5 shadow-inner">
                          <div className="text-xs font-black" style={{ color: ELEMENTS[base.el].color }}>{base.name}</div>
                          <p className="text-sm font-bold leading-relaxed text-[#3d3757]">{line.text}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
