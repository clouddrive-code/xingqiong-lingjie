import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { offlineApi } from "./api";
import { ELEMENTS, ELEMENT_IDS, FUSION_DUO_COUNT, FUSION_RECIPES, FUSION_TRIO_COUNT, LEGACY_ID_MAP, REGIONS, RARITY_LABEL, SPECIES, STAGE_ART_CHAINS, STARTER_IDS, STAGES, TOTAL_CHAINS, chainOf, elementMult, fusionRecipeOfSpecies, habitatName, powerOf, regionChains, regionLegends, regionPool, regionRarePool, speciesById, stageRewards, statsAt, type ElementId, type FusionRecipe, type Stage } from "./game/data";
import { COMBOS, COMBO_COOLDOWN_ROUNDS, COMBO_DUO, COMBO_FIVE, COMBO_TRIO, comboStatus, combosOfChain, matchCombo, type ComboDef, type ComboMember } from "./game/combos";
import { SpiritArt, titledName } from "./game/SpiritArt";
import continentImg from "./assets/continent.webp";
import starPosterImg from "./assets/starposter.webp";
import arenaImg from "./assets/arena.webp";
import worldMapImg from "./assets/worldmap.webp";
import itemsSheet from "./assets/items.webp";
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
interface Owned { uid: string; speciesId: number; level: number; exp: number; star: number; affection: number; talent: "atk" | "def" | "spd" | null; rune: number; nature?: string; iv?: number; branch?: "A" | "B"; fusion?: number; shiny?: boolean; }
interface GameState {
  trainer: string;
  playerLevel: number; playerExp: number;
  gold: number; gems: number; energy: number; lastEnergyAt: number;
  owned: Owned[]; team: (string | null)[];
  cleared: string[]; dexCaught: number[]; dexSeen: number[];
  bag: { ball: number; superBall: number; legendBall: number; candy: number; stone: number; potion: number; shards: number; gift: number };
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
  settings: { speed: number; reduceFx: boolean };
  guideSeen: boolean;
}
type Tab = "home" | "map" | "team" | "spirits" | "stars" | "town";

const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const uid = () => Math.random().toString(36).slice(2, 10);
const expNeed = (level: number) => 24 + level * 16;
const playerExpNeed = (level: number) => 40 + level * 30;
const hashStr = (t: string) => { let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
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
const displayName = (o: Owned) => `${o.fusion !== undefined && o.speciesId < 10000 ? "融合·" : ""}${speciesById(o.speciesId).name}${o.branch === "B" ? "·异化" : ""}${o.shiny ? " ✨" : ""}`;
function ownedStats(o: Owned) {
  const sp = speciesById(o.speciesId); const st = statsAt(sp, o.level, o.star, o.talent, o.rune);
  const n = natureOf(o); const ivM = 1 + ((o.iv ?? 15) / 31) * 0.06;
  const br = o.branch === "B" ? { atk: 1.08, def: 0.95, spd: 1.08, hp: 1 } : { atk: 1, def: 1, spd: 1, hp: 1 };
  const fu = o.fusion !== undefined && o.speciesId < 10000 ? 1.25 : 1;
  return { maxHp: Math.round(st.maxHp * n.hp * ivM * br.hp * fu), atk: Math.round(st.atk * n.atk * ivM * br.atk * fu), def: Math.round(st.def * n.def * ivM * br.def * fu), spd: Math.round(st.spd * n.spd * br.spd * (o.fusion !== undefined && o.speciesId < 10000 ? 1.1 : 1)) };
}
const ownedPower = (o: Owned) => { const st = ownedStats(o); return Math.round(st.maxHp * 0.55 + st.atk * 4.2 + st.def * 3.1 + st.spd * 2 + o.star * 60); };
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
  { level: 22, statMult: 0.85, charge: 20, roundLimit: 18, label: "中期认真配队 + 系别克制才能过" },
  { level: 40, statMult: 1.04, charge: 40, roundLimit: 16, label: "后期强敌：需传说 / 养成明星主力" },
  { level: 50, statMult: 1.22, charge: 55, roundLimit: 15, label: "终局级：满配队伍 + 英雄技阵容 + 针对性布阵" },
];
const starTeamTierOf = (stageId: string) => stageId.startsWith("starteam-") ? Number(stageId.split("-")[2] ?? 0) : -1;
/** 明星升级经验约为普通 2 倍：早早拿到爽，养满是长线工程。已有等级不回退。 */
const expNeedFor = (o: Owned, level: number) =>
  Math.round(expNeed(level) * (STAR_CHAIN_IDS.has(speciesById(o.speciesId).chainId) ? 2 : 1));
const effCap = (g: GameState) => g.backpackCap + vipPerks(vipLevelOf(g.vipPoints)).backpackBonus;
const badgesOf = (g: GameState) => REGIONS.filter((_r, ri) => g.cleared.includes(STAGES[ri * 3 + 2]!.id)).length;
/** VIP（单机版）：点数靠游玩获得，不接支付、不锁精灵不锁玩法，只给便利加速。 */
const VIP_THRESHOLDS = [0, 50, 120, 220, 350, 520, 750, 1050, 1450, 2000];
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
function ItemIcon({ id, size = 34 }: { id: string; size?: number }) {
  const i = ITEM_CELL[id] ?? 0;
  return (
    <span aria-hidden className="relative inline-block shrink-0 overflow-hidden rounded-xl"
      style={{ width: size, height: size, border: "1px solid rgba(232,197,120,.65)", background: "#141a44", boxShadow: "0 3px 10px rgba(0,0,0,.45)" }}>
      <img src={itemsSheet} alt="" draggable={false} className="pointer-events-none absolute max-w-none select-none"
        style={{ width: "500%", height: "500%", left: `${-(i % 5) * 100}%`, top: `${-Math.floor(i / 5) * 100}%` }} />
    </span>
  );
}

/** 精致线面结合图标集（统一描边/圆角，替代 emoji 图标，避免卡通廉价感）。 */
type IconName = "home"|"map"|"swords"|"paw"|"star"|"castle"|"shop"|"arena"|"tower"|"temple"|"warehouse"|"heart"|"gift"|"book"|"backpack"|"sound"|"soundOff"|"help"|"target"|"crown"|"lock"|"unlock"|"compass"|"check"|"sparkles"|"medal"|"user"|"flask"|"egg"|"dna"|"planet"|"scroll"|"shield";
const ICON_PATHS: Record<IconName, React.ReactNode> = {
  home: <><path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 9.5V20h11V9.5"/><path d="M10 20v-5h4v5"/></>,
  map: <><path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6 9 4Z"/><path d="M9 4v14M15 6v14"/></>,
  swords: <><path d="M4.5 19.5 15 9"/><path d="m13 4 7 7-3.2.8L12 7l1-3Z"/><path d="M19.5 19.5 9 9"/><path d="m11 4-7 7 3.2.8L12 7l-1-3Z"/></>,
  paw: <><ellipse cx="12" cy="15.5" rx="4.6" ry="3.8"/><circle cx="5.6" cy="11" r="1.9"/><circle cx="9.2" cy="7.6" r="2"/><circle cx="14.8" cy="7.6" r="2"/><circle cx="18.4" cy="11" r="1.9"/></>,
  star: <path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z"/>,
  castle: <><path d="M4.5 20.5v-11h3V6h3.5v3.5h2V6h3.5v3.5h3v11Z"/><path d="M10 20.5v-3.8a2 2 0 0 1 4 0v3.8"/><path d="M3 20.5h18"/></>,
  shop: <><path d="M4.5 9.5 6 4.5h12l1.5 5"/><path d="M4.5 9.5a2.6 2.6 0 0 0 5.2 0 2.6 2.6 0 0 0 5.1 0 2.6 2.6 0 0 0 5.2 0"/><path d="M5.5 12.5V20h13v-7.5"/><path d="M9.5 20v-4.5h5V20"/></>,
  arena: <><path d="M4 20.5h16"/><path d="M5 20.5V10a7 5.5 0 0 1 14 0v10.5"/><path d="M9.5 20.5v-5a2.5 2.5 0 0 1 5 0v5"/><path d="M5 13.5h14"/></>,
  tower: <><path d="M9.5 20.5 10.6 9H8.8L10.5 4h3L15.2 9h-1.8l1.1 11.5Z"/><circle cx="12" cy="13" r="1.6"/><path d="M6 20.5h12"/></>,
  temple: <><path d="m3.5 8.5 8.5-5 8.5 5Z"/><path d="M5.5 11v7M9.8 11v7M14.2 11v7M18.5 11v7"/><path d="M3.5 20.5h17M3.5 18h17"/></>,
  warehouse: <><path d="M4 10.5 12 4l8 6.5"/><path d="M6 9v11.5h12V9"/><path d="M9.5 20.5v-6h5v6"/><path d="M9.5 17.5h5"/></>,
  heart: <path d="M12 20s-7.5-4.6-9.3-9A5.2 5.2 0 0 1 12 6.4 5.2 5.2 0 0 1 21.3 11C19.5 15.4 12 20 12 20Z"/>,
  gift: <><path d="M4.5 10.5h15V20h-15Z"/><path d="M3.5 6.5h17v4h-17Z"/><path d="M12 6.5V20"/><path d="M12 6.5c-4 0-4.8-3.8-2.4-4.2C11.8 2 12 6.5 12 6.5Zm0 0c4 0 4.8-3.8 2.4-4.2C12.2 2 12 6.5 12 6.5Z"/></>,
  book: <><path d="M6 3.5h13v17H6.5A1.5 1.5 0 0 1 5 19V5A1.5 1.5 0 0 1 6 3.5Z"/><path d="M5 19a1.5 1.5 0 0 1 1.5-1.5H19"/><path d="M9 8h6"/></>,
  backpack: <><path d="M7 20.5h10a2 2 0 0 0 2-2V10a7 7 0 0 0-14 0v8.5a2 2 0 0 0 2 2Z"/><path d="M9 20.5v-5h6v5"/><path d="M10 6.5V5a2 2 0 0 1 4 0v1.5"/></>,
  sound: <><path d="M4 10v4h3.5L12 18V6L7.5 10H4Z"/><path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a7.5 7.5 0 0 1 0 10"/></>,
  soundOff: <><path d="M4 10v4h3.5L12 18V6L7.5 10H4Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/></>,
  help: <><circle cx="12" cy="12" r="9"/><path d="M9.6 9.4A2.6 2.6 0 1 1 12 12.6v1.2"/><circle cx="12" cy="17.2" r=".4" fill="currentColor"/></>,
  target: <><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></>,
  crown: <><path d="m3.5 17.5-1-8.5 5.5 3.6L12 5l4 7.6L21.5 9l-1 8.5Z"/><path d="M4.5 20.5h15"/></>,
  lock: <><rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15.2" r="1.3"/></>,
  unlock: <><rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 6.8-1.2"/><circle cx="12" cy="15.2" r="1.3"/></>,
  compass: <><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/></>,
  check: <path d="m4.5 12.5 5 5L19.5 7"/>,
  sparkles: <><path d="M11 4l1.4 4.6L17 10l-4.6 1.4L11 16l-1.4-4.6L5 10l4.6-1.4L11 4Z"/><path d="M18.5 15.5l.8 2.7 2.7.8-2.7.8-.8 2.7-.8-2.7-2.7-.8 2.7-.8.8-2.7Z"/></>,
  medal: <><circle cx="12" cy="14.5" r="5"/><path d="m8.8 10.2-2.3-6h4l1.5 3.4 1.5-3.4h4l-2.3 6"/><path d="m12 11.8 1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5L11 13.8l1-2Z"/></>,
  user: <><circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/></>,
  flask: <><path d="M10 3.5h4M11 3.5v5L5.8 18a2 2 0 0 0 1.8 3h8.8a2 2 0 0 0 1.8-3L13 8.5v-5"/><path d="M8 14.5h8"/></>,
  egg: <path d="M12 3.5c3.2 0 6.5 5.4 6.5 10.5a6.5 6.5 0 1 1-13 0C5.5 8.9 8.8 3.5 12 3.5Z"/>,
  dna: <><path d="M8 3.5c0 6 8 5 8 10.5 0 2.6-1.8 4-3.5 6.5M16 3.5c0 6-8 5-8 10.5 0 2.6 1.8 4 3.5 6.5"/><path d="M8.6 7h6.8M8.6 17h6.8M10 12h4"/></>,
  planet: <><circle cx="12" cy="12" r="5.5"/><path d="M3.5 15.5c4.5 2.6 12.5 2.6 17-1.2-1 3-5.4 5.2-10 4.8-3.6-.3-6.4-1.8-7-3.6Z"/></>,
  scroll: <><path d="M7 4h11a2 2 0 0 1 2 2v12.5H9.5A2.5 2.5 0 0 1 7 16V4Z"/><path d="M7 16a2.5 2.5 0 0 0 2.5 2.5H20"/><path d="M11 8.5h5M11 12h5"/></>,
  shield: <path d="M12 3.5 5 6v6c0 4.4 3 7.4 7 8.5 4-1.1 7-4.1 7-8.5V6l-7-2.5Z"/>,
};
function GameIcon({ name, size = 22, className = "" }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" width={size} height={size} className={className} fill="none"
      stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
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
/** 星球秘境（借鉴奥拉星系）：大陆外 3 颗星球，异星精灵池+Boss，与 18 地区徽章衔接解锁。 */
const PLANETS = [
  { id: "planet-ember", name: "熔核星", icon: "🪐", els: ["fire", "rock"] as ElementId[], badges: 6, level: 26, desc: "熔岩海洋与晶簇山脉，火/岩系异星精灵栖息。" },
  { id: "planet-tide", name: "潮汐星", icon: "🌊", els: ["water", "ice", "wind"] as ElementId[], badges: 12, level: 38, desc: "整颗星球被浅海覆盖，水/冰/风系异星精灵成群。" },
  { id: "planet-void", name: "虚空星", icon: "🌌", els: ["dark", "light", "electric"] as ElementId[], badges: 18, level: 48, desc: "光暗交界的终局秘境，暗/光/电系强者盘踞。" },
];
const planetPool = (els: ElementId[]) => SPECIES.filter((x) => x.stage === 0 && x.rarity >= 3 && x.rarity < 5 && !STAR_CHAIN_IDS.has(x.chainId) && els.includes(x.el)).map((x) => x.id);
/** 系别之王（借鉴赛尔号精灵王）：每系一位终极挑战，战胜收服其幼年形态。 */
const elementKing = (el: ElementId) => {
  const cs = SPECIES.filter((x) => x.stage === 0 && x.el === el && x.rarity >= 4 && !STAR_CHAIN_IDS.has(x.chainId));
  return cs[cs.length - 1]!;
};
/** 稀有任务链：阶段目标达成后领取稀有精灵（幼年形态入仓库）。 */
const QUEST_CHAINS = [
  { id: "q-catch30", name: "收藏家之路", goal: "累计捕捉 30 只精灵", metric: (g: GameState) => g.totalCaptures, need: 30, el: "grass" as ElementId },
  { id: "q-win60", name: "百战训练师", goal: "累计赢得 60 场战斗", metric: (g: GameState) => g.totalBattles, need: 60, el: "fire" as ElementId },
  { id: "q-dex120", name: "图鉴学者", goal: "图鉴收集达到 120 只", metric: (g: GameState) => g.dexCaught.length, need: 120, el: "water" as ElementId },
  { id: "q-badge9", name: "徽章猎手", goal: "集齐 9 枚道馆徽章", metric: (g: GameState) => badgesOf(g), need: 9, el: "electric" as ElementId },
  { id: "q-evo15", name: "进化大师", goal: "累计完成 15 次进化", metric: (g: GameState) => g.totalEvolves, need: 15, el: "light" as ElementId },
  { id: "q-star5", name: "明星伙伴", goal: "收集 5 只明星精灵", metric: (g: GameState) => STAR_CHAINS.filter((c) => g.dexCaught.some((id) => speciesById(id).chainId === c)).length, need: 5, el: "dark" as ElementId },
];
const questReward = (el: ElementId) => SPECIES.filter((x) => x.stage === 0 && x.el === el && x.rarity === 4 && !STAR_CHAIN_IDS.has(x.chainId))[0]!;
/** 精灵交换站：与 NPC 训练师交换，付出仓库精灵换地区限定（每日每条一次）。 */
const TRADES = [
  { id: "trade-1", npc: "渔夫阿澜", giveEl: "grass" as ElementId, getEl: "water" as ElementId, line: "我钓到一只水系的，想换只草系陪我种菜。" },
  { id: "trade-2", npc: "矿工老岩", giveEl: "fire" as ElementId, getEl: "rock" as ElementId, line: "矿洞里挖到的岩系精灵，换只火系给我照明。" },
  { id: "trade-3", npc: "雪原猎手", giveEl: "electric" as ElementId, getEl: "ice" as ElementId, line: "冰原的孩子怕黑，换只电系的陪它。" },
  { id: "trade-4", npc: "云海信使", giveEl: "dark" as ElementId, getEl: "wind" as ElementId, line: "风系送信太快总迷路，换只暗系的稳重些。" },
  { id: "trade-5", npc: "圣殿祭司", giveEl: "rock" as ElementId, getEl: "light" as ElementId, line: "圣光精灵想看看外面的山，换只岩系的守殿。" },
  { id: "trade-6", npc: "夜市商人", giveEl: "light" as ElementId, getEl: "dark" as ElementId, line: "夜市需要暗系招牌，拿光系来换，童叟无欺。" },
];
const tradeGet = (el: ElementId, seed: number) => {
  const cs = SPECIES.filter((x) => x.stage === 0 && x.el === el && x.rarity === 3 && !STAR_CHAIN_IDS.has(x.chainId));
  return cs[seed % cs.length]!;
};


function newGame(trainer: string, starterId: number): GameState {
  const starter: Owned = { uid: uid(), speciesId: starterId, level: 5, exp: 0, star: 0, affection: 10, talent: null, rune: 0 };
  return {
    trainer, playerLevel: 1, playerExp: 0, gold: 300, gems: 30, energy: 30, lastEnergyAt: Date.now(),
    owned: [starter], team: [starter.uid, null, null, null, null, null, null, null, null],
    cleared: [], dexCaught: [starterId], dexSeen: [starterId],
    bag: { ball: 5, superBall: 1, legendBall: 0, candy: 5, stone: 1, potion: 1, shards: 0, gift: 2 },
    daily: { date: todayStr(), battles: 0, wins: 0, captures: 0, claimed: [], signed: false },
    achievementsClaimed: [], totalBattles: 0, totalCaptures: 0, totalEvolves: 0,
    clearedStars: {}, followUid: starter.uid, towerFloor: 1, arenaPoints: 1000,
    dispatch: null, houseGiftDate: "", exploreDate: "", themeClaimDate: "", capturePity: 0, exploreChain: 0, chestClaims: {},
    backpack: [starter.uid], backpackCap: 10, locked: [], presets: [], legendShards: {}, dexMilestones: [], shinyDex: [], egg: null, lang: getLang(),
    typeBalls: {}, starTokens: {}, starShards: {}, starTrial: [], eliteCleared: 0,
    questClaimed: [], tradeDate: {}, evoTrial: [], vipPoints: 0, vipGiftDate: "",
    settings: { speed: 1, reduceFx: false }, guideSeen: false,
  };
}

function normalize(raw: GameState): GameState {
  // 旧存档兼容：任何字段缺失/损坏都补默认值，绝不白屏；无效精灵与失效站位直接剔除。
  const base = newGame(typeof raw?.trainer === "string" && raw.trainer ? raw.trainer : "小枫", STARTER_IDS[0]!);
  const ownedRaw = Array.isArray(raw?.owned) ? raw.owned : [];
  // v1.1.0 进化阶段重构迁移：2 阶段链被合并的中间形态映射到成熟形态，等级/星级/好感不丢
  const mapId = (id: number) => LEGACY_ID_MAP[id] ?? id;
  const owned: Owned[] = ownedRaw
    .filter((o) => o && typeof o.uid === "string" && SPECIES.some((sp) => sp.id === mapId(o.speciesId)))
    .map((o) => ({
      uid: o.uid, speciesId: mapId(o.speciesId),
      level: Math.min(50, Math.max(1, Math.floor(o.level) || 1)),
      exp: Math.max(0, Math.floor(o.exp) || 0),
      star: Math.min(5, Math.max(0, Math.floor(o.star) || 0)),
      affection: Math.min(100, Math.max(0, Math.floor(o.affection) || 0)),
      talent: o.talent === "atk" || o.talent === "def" || o.talent === "spd" ? o.talent : null,
      rune: Math.min(5, Math.max(0, Math.floor(o.rune) || 0)),
      nature: typeof o.nature === "string" && NATURES.some((n) => n.name === o.nature) ? o.nature : NATURES[hashStr(o.uid) % NATURES.length]!.name,
      iv: typeof o.iv === "number" ? Math.min(31, Math.max(0, Math.floor(o.iv))) : hashStr(o.uid + "iv") % 32,
      branch: o.branch === "A" || o.branch === "B" ? o.branch : undefined,
      fusion: typeof o.fusion === "number" ? o.fusion : undefined,
      shiny: !!o.shiny,
    }));
  const finalOwned = owned.length ? owned : base.owned;
  const ownedUids = new Set(finalOwned.map((o) => o.uid));
  const seenTeam = new Set<string>();
  const team9: (string | null)[] = Array.from({ length: 9 }, (_, i) => {
    const u = Array.isArray(raw?.team) ? raw.team[i] ?? null : null;
    if (!u || !ownedUids.has(u) || seenTeam.has(u) || seenTeam.size >= 7) return null;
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
    energy: Math.min(30, Math.max(0, num(raw?.energy, 30))), lastEnergyAt: num(raw?.lastEnergyAt, Date.now()),
    owned: finalOwned, team: team9,
    cleared: Array.isArray(raw?.cleared) ? [...new Set(raw.cleared.filter((x) => typeof x === "string").map((x: string) =>
      x.replace(/^lake-/, "sea-").replace(/^plateau-/, "thunder-").replace(/^snow-/, "ice-").replace(/^ruins-/, "dark-")))] : [],
    dexCaught: Array.isArray(raw?.dexCaught) ? [...new Set(raw.dexCaught.map(mapId).filter((id) => SPECIES.some((sp) => sp.id === id)))] : [],
    dexSeen: Array.isArray(raw?.dexSeen) ? [...new Set(raw.dexSeen.map(mapId).filter((id) => SPECIES.some((sp) => sp.id === id)))] : [],
    bag: {
      ball: Math.max(0, num(bagRaw.ball, 5)), superBall: Math.max(0, num(bagRaw.superBall, 1)), legendBall: Math.max(0, num(bagRaw.legendBall, 0)),
      candy: Math.max(0, num(bagRaw.candy, 5)), stone: Math.max(0, num(bagRaw.stone, 1)),
      potion: Math.max(0, num(bagRaw.potion, 1)), shards: Math.max(0, num(bagRaw.shards, 0)),
      gift: Math.max(0, num(bagRaw.gift, 0)),
    },
    daily: raw?.daily && typeof raw.daily.date === "string" ? {
      date: raw.daily.date, battles: num(raw.daily.battles, 0), wins: num(raw.daily.wins, 0),
      captures: num(raw.daily.captures, 0),
      claimed: Array.isArray(raw.daily.claimed) ? raw.daily.claimed : [], signed: !!raw.daily.signed,
    } : base.daily,
    achievementsClaimed: Array.isArray(raw?.achievementsClaimed) ? raw.achievementsClaimed : [],
    totalBattles: num(raw?.totalBattles, 0), totalCaptures: num(raw?.totalCaptures, 0), totalEvolves: num(raw?.totalEvolves, 0),
    clearedStars: raw?.clearedStars && typeof raw.clearedStars === "object" ? raw.clearedStars : {},
    followUid: raw?.followUid && ownedUids.has(raw.followUid) ? raw.followUid : finalOwned[0]!.uid,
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
    shinyDex: Array.isArray(raw?.shinyDex) ? [...new Set(raw.shinyDex.map(mapId).filter((id) => SPECIES.some((sp) => sp.id === id)))] : [],
    egg: raw?.egg && SPECIES.some((sp) => sp.id === mapId(raw.egg!.speciesId)) ? { ...raw.egg, speciesId: mapId(raw.egg.speciesId) } : null,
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
    settings: { speed: [1, 2, 4].includes(raw?.settings?.speed ?? 1) ? raw!.settings!.speed : 1, reduceFx: !!raw?.settings?.reduceFx },
    guideSeen: !!raw?.guideSeen,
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
  // 无限体力：energy 字段保留兼容旧存档，不再扣减/恢复
  return g;
}

function gainExp(o: Owned, amount: number): { owned: Owned; leveled: number } {
  let { level, exp } = o; exp += amount; let leveled = 0;
  while (exp >= expNeedFor(o, level) && level < 50) { exp -= expNeedFor(o, level); level += 1; leveled += 1; }
  return { owned: { ...o, level, exp }, leveled };
}

/* ---------------- 小组件 ---------------- */
function ElBadge({ el, small }: { el: ElementId; small?: boolean }) {
  const m = ELEMENTS[el];
  return (
    <span className="inline-flex items-center gap-1 rounded-md font-bold"
      style={{ background: `${m.color}2e`, color: "#f3e7c8", border: `1px solid ${m.color}8c`, padding: small ? "1px 7px" : "2px 9px", fontSize: small ? 11 : 12 }}>
      {m.label}系
    </span>
  );
}
function ProfBadge({ chainId, small }: { chainId: number; small?: boolean }) {
  const prof = PROFESSION_INFO[professionOf(chainId)];
  return (
    <span className="inline-flex items-center gap-0.5 rounded-md font-bold"
      style={{ background: "rgba(139,124,196,.22)", color: "#ddd3f5", border: "1px solid rgba(139,124,196,.55)", padding: small ? "1px 7px" : "2px 9px", fontSize: small ? 11 : 12 }}>
      {prof.name}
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
    <div className="relative w-full overflow-hidden rounded-full" style={{ height: h, background: "rgba(43,36,64,.35)" }} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={`生命${Math.round(pct)}%`}>
      {/* 白色残影条：扣血后延迟平滑追赶，看清掉了多少 */}
      <div className="absolute inset-y-0 left-0 rounded-full bg-white/75 transition-all duration-1000" style={{ width: `${pct}%`, transitionDelay: "380ms" }} />
      <div className={`relative h-full rounded-full transition-all duration-300 ${pct <= 25 && pct > 0 ? "low-hp" : ""}`} style={{ width: `${pct}%`, background: `linear-gradient(180deg, ${color}cc, ${color})` }} />
    </div>
  );
}
function CoinIcon({ kind }: { kind: "gold" | "gem" | "energy" }) {
  if (kind === "gold") return <ItemIcon id="gold" size={20} />;
  if (kind === "gem") return <ItemIcon id="gem" size={20} />;
  return <span className="inline-flex h-5 w-5 items-center justify-center text-[13px]" style={{ color: "#ffd54f", filter: "drop-shadow(0 1px 1px rgba(0,0,0,.35))" }}>⚡</span>;
}
const panel = "ui-panel";
const panelStyle = { background: "linear-gradient(165deg,rgba(30,34,72,.88),rgba(14,17,42,.92))", border: "1px solid rgba(216,178,106,.34)", boxShadow: "0 18px 44px rgba(3,5,20,.5), inset 0 1px 0 rgba(255,243,207,.14)", backdropFilter: "blur(14px) saturate(1.25)", color: "#f3e7c8" } as const;
const MUTED_BTN: Record<string, string> = { "#ff7a2f": "#b9822e", "#ff8a3d": "#b9822e", "#f5a301": "#b9822e", "#e91e63": "#9c4a68", "#ef4444": "#a83e3e", "#2fb9e8": "#3f7d9e", "#58c96b": "#3f7d55", "#2e9e5b": "#3f7d55", "#8e44ad": "#6d4a86", "#5b4a8a": "#55497d", "#9aa3b8": "#5d6378", "#b07908": "#a67c2e" };
function BigButton({ children, onClick, disabled, color = "#b9822e", ariaLabel }: { children: React.ReactNode; onClick: () => void; disabled?: boolean; color?: string; ariaLabel?: string }) {
  const c = MUTED_BTN[color] ?? color;
  return (
    <button type="button" aria-label={ariaLabel} onClick={onClick} disabled={disabled}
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
  atk: number; def: number; spd: number; charge: number; shield: number; statuses: StatusInst[]; summon?: boolean; summonTurns?: number; skillCd?: number; reviveSeed?: boolean; shiny?: boolean; el?: ElementId;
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
  poison: { label: "中毒", icon: "☠️", color: "#b6f09c", desc: "每回合行动前受到持续伤害，可叠加3层" },
  burn: { label: "灼烧", icon: "🔥", color: "#ffb74d", desc: "每回合行动前受到持续伤害，可叠加3层" },
  freeze: { label: "冰冻", icon: "❄️", color: "#a8ecff", desc: "无法行动1回合，冰块碎裂后解除" },
  stun: { label: "眩晕", icon: "💫", color: "#ffe082", desc: "无法行动1回合" },
  slow: { label: "减速", icon: "🐌", color: "#b39ddb", desc: "速度-40%、气势获取减半，持续2回合" },
  silence: { label: "沉默", icon: "🔇", color: "#ce93d8", desc: "不能释放主动技能与超杀，只能普攻，持续2回合" },
  break: { label: "破防", icon: "💔", color: "#ffab91", desc: "防御-20%/层，可叠加3层，持续2回合" },
  atkUp: { label: "攻击提升", icon: "⬆️", color: "#ffe082", desc: "攻击+20%/层，持续3回合" },
  regen: { label: "再生", icon: "💚", color: "#a5d6a7", desc: "每回合回复生命，持续2回合" },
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
const statusSummary = (c: Combatant) => c.statuses.map((x) => `${STATUS_INFO[x.kind].icon}${STATUS_INFO[x.kind].label}${x.stacks > 1 ? `×${x.stacks}` : ""}(${x.turns}回合)`).join(" ");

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
    <div data-no-translate className="inline-flex items-center gap-1 rounded-full p-1 shadow-lg" style={{ background: "rgba(20,38,92,.88)", border: "1px solid rgba(232,197,120,.6)" }} role="group" aria-label="Language / 语言">
      {([["zh", "中文"], ["en", "English"]] as const).map(([id, label]) => (
        <button key={id} type="button" aria-pressed={lang === id} onClick={() => onChange(id)}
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
          setGame(normalize(parsed));
        } catch { setGame(null); }
      }
      setLoaded(true);
    }
  }, [saveQuery.data, loaded]);

  const saveMut = useMutation({ mutationFn: (state: string) => offlineApi.saveGame(state), onError: () => {} });
  const saveTimer = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (!loaded || !game || demoRef.current) return;
    window.clearTimeout(saveTimer.current);
    const snapshot = JSON.stringify(game);
    saveTimer.current = window.setTimeout(() => saveMut.mutate(snapshot), 350);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, loaded]);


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
    temp.energy = 30;
    demoRef.current = true;
    pendingDemoRef.current = true;
    setGame(temp);
  };

  const startBattle = useCallback((stage: Stage & { poolIds?: number[] }, grantSpeciesIdRaw?: number) => {
    if (!game) return;
    const grantSpeciesId = grantSpeciesIdRaw && grantSpeciesIdRaw > 0 ? grantSpeciesIdRaw : undefined;
    const team = game.team.map((u) => game.owned.find((o) => o.uid === u)).filter((o): o is Owned => !!o);
    if (team.length === 0) { showToast("阵容是空的，先去布阵放上精灵！"); setTab("team"); return; }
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
      const m = bondMult(sp.chainId) * (posOk ? 1.06 : 1) * (healSupport ? 1.08 : 1) * dexBonus;
      const maxHp = Math.round(st.maxHp * m);
      return { key: `p-${o.uid}`, side: "player", slot: game.team.indexOf(o.uid), uid: o.uid, speciesId: o.speciesId, el: branchElOf(o), shiny: o.shiny, level: o.level, hp: maxHp, maxHp, atk: Math.round(st.atk * m), def: Math.round(st.def * m * (doubleGuardian ? 1.1 : 1)), spd: st.spd, charge: 0, shield: (mechanicOf(sp.chainId) === "shield" || professionOf(sp.chainId) === "guardian") ? Math.round(maxHp * 0.15) : 0, statuses: [] };
    });
    const isSpecialStage = /^(tower-|arena-|res-|star-|demo-|legend-|elite-|king-|starfinal-|startry-|starteam-|evotrial-)/.test(stage.id);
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
    for (let i = 0; i < stage.teamSize; i++) {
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
    const enemyChains = enemySpecies.map((sid) => speciesById(sid).chainId);
    const enemyBondMult = (chainId: number) => {
      if (!isStarFight) return 1;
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
      if (teamTier < 0) return i;
      const row = PROFESSION_INFO[professionOf(speciesById(sid).chainId)].row;
      const pool = [...(slotPools[row] ?? [4]), 1, 4, 7, 0, 3, 6, 2, 5, 8];
      const slot = pool.find((x) => !usedSlots.has(x)) ?? i;
      usedSlots.add(slot);
      return slot;
    };
    const enemies: Combatant[] = enemySpecies.map((sid, i) => {
      const sp = speciesById(sid);
      const lv = teamTier >= 0 ? stage.level + (i === 0 ? 2 : 0)
        : Math.max(1, stage.level + (stage.isBoss && i === 0 ? 2 : Math.floor(Math.random() * 3) - 1));
      const st = statsAt(sp, lv);
      const hpScale = stage.isBoss && i === 0 ? 1.5 : 1;
      const m = enemyBondMult(sp.chainId) * (teamTier >= 0 ? STAR_TEAM[teamTier]!.statMult : 1);
      const eMax = Math.round(st.maxHp * hpScale * m);
      return { key: `e-${i}`, side: "enemy", slot: enemySlot(sid, i), speciesId: sid, level: lv, hp: eMax, maxHp: eMax,
        atk: Math.round(st.atk * m), def: Math.round(st.def * m), spd: st.spd,
        charge: teamTier >= 0 ? STAR_TEAM[teamTier]!.charge : stage.id.startsWith("starfinal-") ? 30 : 0,
        shield: (mechanicOf(sp.chainId) === "shield" || (teamTier >= 0 && professionOf(sp.chainId) === "guardian")) ? Math.round(eMax * 0.15) : 0,
        statuses: [], shiny: teamTier >= 0 ? false : Math.random() < shinyChance };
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
        ...(heroBanners.length ? [`👑 英雄技激活：${heroBanners.map((h) => `【${h.name}】`).join("、")}`] : []),
        ...(legendSpecies ? [`👑 传说现身！${legendSpecies.name} 从${stage.region.name}深处走出——千载难逢，先上状态再扔传说球！`] : []),
        ...(enemies.some((e) => e.shiny) ? ["✨ 异色精灵出现了！捕捉后直接升1星！"] : []),
        ...(teamTier >= 0 ? [`🌟 明星团整队战！${stage.name}：整团羁绊与英雄技全激活，团长半血将召 CP 搭档援军合击，成员倒下触发团怒——${STAR_TEAM[teamTier]!.roundLimit} 回合内必须破阵！`] : []),
        teamTier >= 0 ? `${enemies.map((e) => speciesById(e.speciesId).name).join("、")} 整队登场！` : `野生的${enemies.map((e) => speciesById(e.speciesId).name).join("、")}出现了！`,
      ],
      rewards: null,
      capturable: isSpecialStage && !grantSpeciesId ? [] : Array.from(new Map(enemies.map((e) => [e.speciesId, { speciesId: e.speciesId, level: e.level, shiny: e.shiny }])).values()),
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
    update((g) => {
      const vipMult = 1 + vipPerks(vipLevelOf(g.vipPoints)).expGoldPct / 100;
      const teamUids = new Set(g.team.filter(Boolean));
      const owned = g.owned.map((o) => {
        if (!teamUids.has(o.uid)) return o;
        const res = gainExp(o, Math.round(r.spiritExp * vipMult));
        if (res.leveled > 0) leveledNames.push(`${speciesById(o.speciesId).name} 升到 Lv.${res.owned.level}`);
        return res.owned;
      });
      let pLevel = g.playerLevel; let pExp = g.playerExp + r.playerExp;
      while (pExp >= playerExpNeed(pLevel)) { pExp -= playerExpNeed(pLevel); pLevel += 1; }
      const bag = { ...g.bag };
      if (item?.includes("进化石")) bag.stone += 1;
      /* 传说碎片保底：地区Boss胜 +1（轮换本地区未拥有传说）；连锁≥10 野外胜 25% +1 */
      const legendShards = { ...g.legendShards };
      const shardTargets = regionLegends(b.stage.regionIndex).filter((x) => !g.owned.some((o) => speciesById(o.speciesId).chainId === x.chainId));
      const shardTarget = shardTargets.length ? shardTargets[(g.daily.wins + b.stage.regionIndex) % shardTargets.length]! : null;
      if (shardTarget && !b.grantSpeciesId && (b.stage.isBoss || (b.stage.id.startsWith("wild-") && g.exploreChain >= 10 && Math.random() < 0.25))) {
        legendShards[String(shardTarget.chainId)] = Math.min(LEGEND_SHARDS_NEED, (legendShards[String(shardTarget.chainId)] ?? 0) + 1);
        leveledNames.push(`👑 获得传说碎片【${shardTarget.name}】${legendShards[String(shardTarget.chainId)]}/${LEGEND_SHARDS_NEED}`);
      }
      if (item?.includes("糖果")) bag.candy += 1;
      if (item?.includes("精灵球")) bag.ball += 1;
      /* 王者之路爬塔奖励梯度：层数越高金币越多，每 5 层额外进化石、每 10 层传说球 */
      let towerGold = 0;
      if (b.stage.id.startsWith("tower-")) {
        const floor = Number(b.stage.id.split("-")[1]) || 1;
        towerGold = floor * 15;
        if (floor % 5 === 0) { bag.stone += 1; leveledNames.push(`🗼 王者之路第${floor}层奖励：进化石 +1`); }
        if (floor % 10 === 0) { bag.legendBall += 1; leveledNames.push(`🗼 王者之路第${floor}层奖励：传说球 +1`); }
      }
      /* 明星信物掉落：地区 Boss / 连锁探索为未拥有的上古/至高明星掉专属信物 */
      const starTokens = { ...g.starTokens };
      if (!b.grantSpeciesId && (b.stage.isBoss || (b.stage.id.startsWith("wild-") && g.exploreChain >= 8))) {
        const targets = STAR_CHAINS.filter((c) => starTierOf(c) >= 1 && !g.owned.some((o) => speciesById(o.speciesId).chainId === c));
        if (targets.length && (b.stage.isBoss || Math.random() < 0.4)) {
          const tc = targets[(g.daily.wins + b.stage.regionIndex) % targets.length]!;
          starTokens[String(tc)] = (starTokens[String(tc)] ?? 0) + 1;
          leveledNames.push(`🌟 获得明星信物【${speciesById(tc * 3 + 1).name}】×${starTokens[String(tc)]}`);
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
          leveledNames.push(`🌟 明星团战首通！称号【${b.stage.name.split("·")[0]?.trim()}征服者】+ 钻石 ${teamGems} + 进化石/糖果/碎片${teamTierR >= 1 ? " + 全团成员信物各2" : ""}${teamTierR === 2 ? " + 传说球1" : ""}`);
        } else {
          bag.shards += 12 + teamTierR * 10; bag.candy += 3 + teamTierR * 2;
          if (Math.random() < 0.5) bag.stone += 1;
          leveledNames.push(`🌟 明星团战重复挑战奖励：碎片/糖果养成材料${teamTierR === 2 ? "（至高档更丰厚）" : ""}`);
        }
      }
      /* 终局/试炼进度与 VIP 点数 */
      const eliteCleared = b.stage.id.startsWith("elite-") ? Math.max(g.eliteCleared, Number(b.stage.id.split("-")[1]) + 1) : g.eliteCleared;
      const starTrial = b.stage.id.startsWith("startry-") ? Array.from(new Set([...g.starTrial, Number(b.stage.id.split("-")[1])])) : g.starTrial;
      const evoTrial = b.stage.id.startsWith("evotrial-") ? Array.from(new Set([...g.evoTrial, b.stage.id.slice(9)])) : g.evoTrial;
      const vipGain = b.stage.id.startsWith("elite-") ? 30 : b.stage.id.startsWith("starteam-") ? 40 + teamTierR * 30 : b.stage.id.startsWith("starfinal-") ? 50
        : b.stage.id.startsWith("king-") ? 20 : b.stage.id.startsWith("planet") && b.stage.isBoss ? 15
        : b.stage.isBoss && !g.cleared.includes(b.stage.id) ? 5 : 0;
      if (vipGain > 0) leveledNames.push(`👑 VIP 点数 +${vipGain}（当前 ${g.vipPoints + vipGain}）`);
      return {
        ...g, owned: owned.map((o) => teamUids.has(o.uid) ? { ...o, affection: Math.min(100, o.affection + 2) } : o),
        playerLevel: pLevel, playerExp: pExp, gold: g.gold + Math.round((r.gold + condBonus + towerGold) * vipMult), gems: g.gems + teamGems, achievementsClaimed, bag,
        starTokens, eliteCleared, starTrial, evoTrial, vipPoints: g.vipPoints + vipGain,
        cleared: Array.from(new Set([...g.cleared, b.stage.id])),
        clearedStars: { ...g.clearedStars, [b.stage.id]: Math.max(g.clearedStars[b.stage.id] ?? 0, stars) },
        towerFloor: b.stage.id.startsWith("tower-") ? Math.max(g.towerFloor, Number(b.stage.id.split("-")[1]) + 1) : g.towerFloor,
        arenaPoints: b.stage.id.startsWith("arena-") ? g.arenaPoints + 25 : g.arenaPoints,
        daily: { ...g.daily, wins: g.daily.wins + 1 }, legendShards,
      };
    });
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
          hits: [{ key: revivable.key, dmg: -hp, crit: false, mult: 1, effects: [{ label: "👑 英雄技·复活种子!", color: "#ffd54f" }] }] },
        log: [`👑 英雄技·复活种子：${speciesById(revivable.speciesId).name} 以 ${hp} 生命复活！`, ...b.log].slice(0, 8) });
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
        log: [`👑 英雄技【${deadLeader.name}】领袖阵亡，领袖效果${retained ? "保留（明星精灵）" : "消失"}`, ...b.log].slice(0, 8) });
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
      const label = def.size === 5 ? "👑 五人合体技!" : def.size === 3 ? "🔱 三人合体技!" : def.kind === "明星CP" ? "💞 CP合击!" : "🌀 双人合体技!";
      const hits: HitFx[] = foes.map((t) => {
        const dmg = Math.max(1, Math.round(atkSum * def.mult * (100 / (100 + t.def * (1 - defDownOf(t)) * 2.2)) * (0.95 + Math.random() * 0.15)));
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
      if (side === "player" && enemies.every((c) => c.hp <= 0)) { setBattle({ ...next, log: ["战斗胜利！🎉", ...next.log].slice(0, 4) }); window.setTimeout(() => finishVictory(next), 1100); }
      else if (side === "enemy" && players.filter((c) => !c.summon).every((c) => c.hp <= 0)) setBattle({ ...next, last: null, phase: "defeat" });
      else setBattle(next);
      return true;
    };
    const comboRank = (d: ComboDef) => d.size * 100 + (d.chains ? 10 : 0) + d.mult;
    /* 敌方明星队合体技：三人/五人优先，其次 CP 双人 */
    if (b.stage.id.startsWith("starteam-") || b.stage.id.startsWith("starfinal-")) {
      const def = [...COMBOS].filter((d) => d.chains).sort((x, y) => comboRank(y) - comboRank(x))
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
          log: ["👑 英雄技：全阵再生/气势增长", ...b.log].slice(0, 8) });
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
        if (d.kind === "regen") { hp = Math.min(actor.maxHp, hp + amt); fx.push({ label: `💚 再生 +${amt}`, color: "#a5d6a7" }); }
        else { hp = Math.max(0, hp - amt); total += amt; fx.push({ label: `${STATUS_INFO[d.kind].icon} ${STATUS_INFO[d.kind].label} -${amt}${d.stacks > 1 ? ` ×${d.stacks}层` : ""}`, color: STATUS_INFO[d.kind].color }); }
      }
      const ticked = actor.statuses.map((x) => dotList.includes(x) ? { ...x, turns: x.turns - 1 } : x).filter((x) => x.turns > 0);
      const upd = (list: Combatant[]) => list.map((c) => c.key === actorKey ? { ...c, hp, statuses: ticked } : c);
      const players2 = upd(b.players); const enemies2 = upd(b.enemies);
      const dotNext: Battle = { ...b, players: players2, enemies: enemies2, rounds, queue: queue.filter((k) => k !== actorKey),
        last: { id: Date.now() + Math.random(), actorKey, actorSide: actor.side, skill: dotList.map((d) => STATUS_INFO[d.kind].label).join("·"), ult: false, kind: "dot", actorSpeciesId: actor.speciesId,
          hits: [{ key: actorKey, dmg: total > 0 ? total : -Math.max(1, Math.round(dotList[0]!.power)), crit: false, mult: 1, killed: hp <= 0, effects: fx }] },
        log: [`${fx.map((f) => f.label).join("，")} → ${sp.name} 剩余生命 ${hp}/${actor.maxHp}${hp <= 0 ? "，倒下了！" : ""}`, ...b.log].slice(0, 8) };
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
          hits: [{ key: actorKey, dmg: 0, crit: false, mult: 1, effects: [{ label: `${STATUS_INFO[controlKind].icon} ${STATUS_INFO[controlKind].label}中，无法行动!`, color: STATUS_INFO[controlKind].color }] }] },
        log: [`${STATUS_INFO[controlKind].icon} ${sp.name} ${STATUS_INFO[controlKind].label}中，无法行动，跳过本回合！`, ...b.log].slice(0, 8) });
      return;
    }
    if (hasStatus(actor, "silence")) ult = false;
    if (!ult && actor.side === "enemy" && actor.charge >= 100 && !hasStatus(actor, "silence")) {
      ult = true;
      /* 明星 AI 气势管理：治疗/守护/辅助超杀不浪费在满血时，留到队友残血再放 */
      if ((b.stage.id.startsWith("starteam-") || b.stage.id.startsWith("starfinal-"))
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
      /* 明星 AI 集火：优先残血与治疗/辅助，控制职业盯气势将满的关键位，突袭切后排 */
      if (actor.side === "enemy" && (b.stage.id.startsWith("starteam-") || b.stage.id.startsWith("starfinal-"))) {
        const real = foes.filter((c) => !c.summon);
        if (prof === "control" && Math.random() < 0.75) return [...real].sort((x, y) => y.charge - x.charge)[0]!;
        if (Math.random() < 0.78) {
          const score = (c: Combatant) => {
            const cp2 = professionOf(speciesById(c.speciesId).chainId);
            return (1 - c.hp / c.maxHp) * 2.2
              + (cp2 === "healer" ? 1.25 : cp2 === "support" ? 0.8 : cp2 === "mage" ? 0.45 : 0)
              + (c.charge >= 80 ? 0.7 : 0)
              + ((prof === "assassin" || prof === "archer") && c.slot >= 6 ? 0.6 : 0)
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
      const mult = elementMult(actor.el ?? sp.el, t.el ?? tsp.el);
      const critChance = mech === "crit" && useMech ? 1 : 0.15 + (mech === "crit" ? 0.15 : mech === "stun" ? 0.1 : 0) + (b.heroFx?.[actor.side].crit ?? 0);
      const crit = Math.random() < critChance;
      const atkEff = actor.atk * (1 + atkUpOf(actor)) * (mech === "burst" ? 1.1 : 1);
      const defEff = t.def * (1 - defDownOf(t));
      const base = atkEff * multPow * (100 / (100 + defEff * 2.2));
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
      extraLog = `，${speciesById(t.speciesId).name} 回复 ${Math.round(t.maxHp * 0.24)} 生命并净化`;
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
      extraLog = `，${speciesById(t.speciesId).name} 回复 ${Math.round(t.maxHp * 0.22)} 生命`;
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
      extraLog = `，回复 ${Math.round(actor.maxHp * 0.28)} 生命`;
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
    const dotPower = Math.max(6, Math.round(actor.atk * (ult ? 0.42 : 0.3)));
    for (const hit of hits) {
      const t = all.find((c) => c.key === hit.key)!;
      const isFoe = t.side !== actor.side;
      if (hit.dmg > 0 && isFoe) {
        const pSkill = ult ? 1 : useMech ? 0.75 : 0.28;
        const roll = (p: number) => Math.random() < p;
        const applyDot = (kind: StatusKind, turns: number) => { plan(t.key, { kind, turns, stacks: 1, power: dotPower }); fxOf(hit, `${STATUS_INFO[kind].icon} ${STATUS_INFO[kind].label}! ${turns}回合`, STATUS_INFO[kind].color); };
        if (sp.el === "fire" && roll(pSkill)) applyDot("burn", 2);
        if ((sp.el === "grass" || sp.el === "dark") && roll(pSkill)) applyDot("poison", 3);
        if (sp.el === "ice" && roll(ult ? 0.85 : useMech ? 0.5 : 0.18)) { plan(t.key, { kind: "freeze", turns: 1, stacks: 1, power: 0 }); fxOf(hit, "❄️ 冰冻! 无法行动", STATUS_INFO.freeze.color); }
        else if (sp.el === "ice" && roll(pSkill)) { plan(t.key, { kind: "slow", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "🐌 减速! 2回合", STATUS_INFO.slow.color); }
        if (sp.el === "electric" && roll(ult ? 0.7 : useMech ? 0.4 : 0.15)) { plan(t.key, { kind: "stun", turns: 1, stacks: 1, power: 0 }); fxOf(hit, "💫 眩晕! 无法行动", STATUS_INFO.stun.color); }
        if (sp.el === "wind" && roll(pSkill)) { plan(t.key, { kind: "slow", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "🐌 减速! 2回合", STATUS_INFO.slow.color); }
        if (sp.el === "rock" && roll(pSkill)) { plan(t.key, { kind: "break", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "💔 破防! 防御-20%", STATUS_INFO.break.color); }
        if (sp.el === "water" && roll(pSkill * 0.7)) { plan(t.key, { kind: "slow", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "🐌 减速! 2回合", STATUS_INFO.slow.color); }
        if ((sp.el === "light" || sp.el === "dark") && roll(ult ? 0.8 : useMech ? 0.45 : 0.12)) { plan(t.key, { kind: "silence", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "🔇 沉默! 2回合", STATUS_INFO.silence.color); }
        if (prof === "control" && (ult || (useMech && roll(0.5)))) {
          const ck: StatusKind = sp.el === "ice" ? "freeze" : "stun";
          if (!planned.get(t.key)?.some((x) => x.kind === ck)) { plan(t.key, { kind: ck, turns: 1, stacks: 1, power: 0 }); fxOf(hit, `${STATUS_INFO[ck].icon} ${STATUS_INFO[ck].label}! 无法行动`, STATUS_INFO[ck].color); }
          fxOf(hit, "🌀 气势-25", "#b39ddb");
        }
        if (mech === "stun" && useMech && roll(0.5) && !planned.get(t.key)?.some((x) => x.kind === "stun")) { plan(t.key, { kind: "stun", turns: 1, stacks: 1, power: 0 }); fxOf(hit, "💫 眩晕! 无法行动", STATUS_INFO.stun.color); }
        if (prof === "mage" && (ult || useMech) && roll(0.45)) { plan(t.key, { kind: "break", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "💔 破防! 防御-20%", STATUS_INFO.break.color); }
        if (prof === "archer" && (ult || useMech) && roll(0.5)) { plan(t.key, { kind: "break", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "🏹 穿透破防! 防御-20%", STATUS_INFO.break.color); }
        if (prof === "assassin" && (ult || useMech) && roll(0.55)) applyDot("poison", 3);
        if (prof === "support" && ult) { plan(t.key, { kind: "break", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "💔 破防! 防御-20%", STATUS_INFO.break.color); }
      } else if (hit.dmg < 0 && !isFoe) {
        const shielded = (mech === "shield" && useMech) || prof === "guardian";
        if (shielded) fxOf(hit, `🛡️ 护盾 +${-hit.dmg}`, "#90caf9");
        else {
          fxOf(hit, `💚 治疗 +${-hit.dmg}`, "#a5d6a7");
          if (prof === "healer" || mech === "heal") fxOf(hit, "✨ 净化负面状态", "#fff9c4");
          if (mech === "regen" || (ult && prof === "healer")) { plan(t.key, { kind: "regen", turns: 2, stacks: 1, power: Math.round(t.maxHp * 0.06) }); fxOf(hit, "💚 再生! 2回合", STATUS_INFO.regen.color); }
        }
      } else if (hit.dmg === 0 && isFoe) {
        plan(t.key, { kind: "break", turns: 2, stacks: 1, power: 0 });
        fxOf(hit, "💔 破防! 防御-20% · 2回合", STATUS_INFO.break.color);
        if (prof === "support" || mech === "debuff") { plan(t.key, { kind: "silence", turns: 2, stacks: 1, power: 0 }); fxOf(hit, "🔇 沉默! 2回合", STATUS_INFO.silence.color); }
      } else if (hit.dmg === 0 && !isFoe) {
        if (summonToAdd) fxOf(hit, "🐺 召唤助战!", "#ce93d8");
        else { plan(t.key, { kind: "atkUp", turns: 3, stacks: 1, power: ult ? 0.35 : 0.2 }); fxOf(hit, `⬆️ 攻击提升 +${ult ? 35 : 20}%!`, STATUS_INFO.atkUp.color); fxOf(hit, `⚡ 气势+${prof === "support" ? 18 : 10}`, "#ffe082"); }
      }
    }
    /* 吸血 / 反伤：单独飘字 */
    const dealtTotal = hits.filter((h) => h.dmg > 0).reduce((x, h) => x + h.dmg, 0);
    if (mech === "lifesteal" && (useMech || skillIdx === 0) && dealtTotal > 0) {
      const amt = Math.round(dealtTotal * (useMech ? 0.5 : 0.15));
      hits.push({ key: actorKey, dmg: -amt, crit: false, mult: 1, effects: [{ label: `🩸 吸血 +${amt}`, color: "#ff9ecb" }] });
    }
    for (const hit of [...hits]) {
      const t = all.find((c) => c.key === hit.key);
      if (t && hit.dmg > 0 && t.side !== actor.side && mechanicOf(speciesById(t.speciesId).chainId) === "thorns") {
        const amt = Math.max(1, Math.round(hit.dmg * 0.2));
        hits.push({ key: actorKey, dmg: amt, crit: false, mult: 1, effects: [{ label: `🌵 反伤 -${amt}`, color: "#ffab91" }] });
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
          if (absorbed > 0) fxOf(hit, `🛡️ 护盾抵挡 ${absorbed}`, "#90caf9");
          if (hit.killed) fxOf(hit, "💀 击倒!", "#ff8a80");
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
          ? `🔥 团长【${speciesById(boss.speciesId).name}】半血狂怒！攻击+30%！`
          : `🔥 Boss【${speciesById(boss.speciesId).name}】半血狂怒！攻击+30%，小心它的超杀！`;
        const bh = hits.find((h) => h.key === boss.key);
        if (bh) fxOf(bh, "🔥 狂怒! 攻击+30%", "#ff8a65");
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
            enemies = [...enemies, { key: `e-cp-${partnerChain}`, side: "enemy" as const, slot, speciesId: partnerSp.id, level: boss.level,
              hp: pMax, maxHp: pMax, atk: Math.round(pst.atk * pm), def: Math.round(pst.def * pm), spd: pst.spd,
              charge: 60, shield: Math.round(pMax * 0.15), statuses: [] }];
            cpJoined = true;
            enrageLog += ` 💞 CP 搭档【${partnerSp.name}】援军加入战场——两人气势已满，CP 合击【${cp.combo}】即将释放，控制或击倒其一！`;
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
        rageLog = `😡 团怒！成员倒下，其余明星攻击+${8 * layers}%、气势+${20 * layers}（已叠 ${teamDeaths} 层）！`;
      }
    }
    const hitSummary = hits.filter((h) => h.key !== actorKey || h.effects?.some((e) => e.label.includes("吸血") || e.label.includes("反伤")))
      .map((h) => {
        const t = all.find((c) => c.key === h.key);
        const nm = t ? speciesById(t.speciesId).name : "";
        const dmgTxt = h.dmg > 0 ? `-${h.dmg}${h.crit ? "暴击" : ""}${h.mult > 1 ? "克制" : h.mult < 1 ? "抵抗" : ""}` : h.dmg < 0 ? `+${-h.dmg}` : "";
        const fxTxt = (h.effects ?? []).map((e) => e.label).join(" ");
        return `${nm}${dmgTxt ? ` ${dmgTxt}` : ""}${fxTxt ? `（${fxTxt}）` : ""}`;
      }).join("；");
    const logLine = `${EL_FX[sp.el]} ${sp.name}【${skill}】${silenced && skillIdx === 0 ? "（沉默中只能普攻）" : ""} → ${hitSummary || targetName}${extraLog && !hitSummary ? extraLog : ""}`;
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
      setBattle({ ...next, log: ["🏆 战斗胜利！正在结算奖励…", ...next.log].slice(0, 8) });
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
    if (battle.stage.id.startsWith("starfinal-")) {
      const chain = battle.stage.id.split("-")[1]!;
      update((g) => ({ ...g, starShards: { ...g.starShards, [chain]: (g.starShards[chain] ?? 0) + 1 } }));
      showToast(`🌟 本体战失败保底：明星碎片 +1（集齐 5 枚可在殿堂召唤幼年形态）`);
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
          const mult = elementMult(actor.el ?? sp.el, t.el ?? speciesById(t.speciesId).el);
          const crit = Math.random() < 0.15;
          const dmg = Math.max(1, Math.round(actor.atk * (1 + atkUpOf(actor)) * pow * (100 / (100 + t.def * (1 - defDownOf(t)) * 2.2)) * mult * (crit ? 1.6 : 1) * (0.9 + Math.random() * 0.2)));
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
      log: [won ? "⏩ 跳过战斗 · 战斗胜利！🎉" : "⏩ 跳过战斗 · 全队倒下了…回城镇休整一下再来吧。", ...b.log].slice(0, 4) };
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
    const chance = Math.min(0.97, captureChance(sp.rarity, ball, game.capturePity, weakenBonusOf(battle.capturable.find((c) => c.speciesId === speciesId)?.statusKinds ?? [])) + vipPerks(vipLevelOf(game.vipPoints)).capturePct / 100);
    const success = Math.random() < chance;
    window.setTimeout(() => {
      if (battleRef.current?.id !== battleId) return;
      if (success) {
        const isShiny = battle.capturable.find((c) => c.speciesId === speciesId)?.shiny;
        const caught: Owned = { uid: uid(), speciesId, level: Math.max(1, level - 2), exp: 0, star: isShiny ? 1 : 0, affection: 5, talent: null, rune: 0, shiny: !!isShiny, ...randomNatureIv() };
        update((g) => ({
          ...g, owned: [...g.owned, caught],
          dexCaught: Array.from(new Set([...g.dexCaught, speciesId])), capturePity: 0, exploreChain: 0,
          shinyDex: isShiny ? Array.from(new Set([...g.shinyDex, speciesId])) : g.shinyDex,
          daily: { ...g.daily, captures: g.daily.captures + 1 }, totalCaptures: g.totalCaptures + 1,
        }));
        playSfx("capture");
        setBattle((prev) => prev ? { ...prev, capturedName: sp.name, captureMsg: sp.rarity >= 5
          ? `👑 传说收服！！${sp.name} 认你为主了！性格【${caught.nature}】个体${caught.iv}（${ivGrade(caught.iv ?? 0)}）——这份荣耀属于你，已送回家园仓库。`
          : `成功捕捉 ${sp.name}！性格【${caught.nature}】个体${caught.iv}（${ivGrade(caught.iv ?? 0)}），已送回家园仓库。` } : prev);
      } else if (sp.rarity >= 5 && Math.random() < 0.5) {
        /* 传说失败可能逃跑：留线索（+2碎片）可追踪再战，不是永久错过 */
        update((g) => ({ ...g, capturePity: g.capturePity + 1, legendShards: { ...g.legendShards, [String(sp.chainId)]: Math.min(LEGEND_SHARDS_NEED, (g.legendShards[String(sp.chainId)] ?? 0) + 2) } }));
        setBattle((prev) => prev ? { ...prev, capturable: prev.capturable.filter((c) => c.speciesId !== speciesId), captureMsg: `💨 ${sp.name} 挣脱传说球，化作流光逃走了……但它留下了线索：传说碎片 +2（集齐 ${LEGEND_SHARDS_NEED} 枚可在地区召唤传说试炼再战）。` } : prev);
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
      if (o.affection < needAff) { showToast(`🌟 明星进化需要好感度 ≥${needAff}（当前 ${o.affection}）：送礼物、带它战斗提升好感。`); return; }
      if (!game?.evoTrial.includes(`${sp.chainId}-${sp.stage}`)) { showToast(`🌟 明星进化需要先通过【${sp.name}专属试炼】：在精灵详情页点「明星进化试炼」挑战。`); return; }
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
        <div className="anim-bob text-6xl" aria-hidden>🥚</div>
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
            <div className="mx-auto mt-4 grid w-full max-w-lg grid-cols-3 gap-2" aria-label="初始精灵的究极形态">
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
            <input id="trainer-name" value={trainerName} onChange={(e) => setTrainerName(e.target.value.slice(0, 10))}
              placeholder="比如：小枫" aria-label="训练师的名字"
              className="mx-auto block w-56 rounded-2xl border-2 border-white/80 bg-white/90 px-4 py-2.5 text-center text-base font-bold text-[#2b2440] shadow-lg outline-none focus:border-[#ff8a3d]" />
          </div>

          <h2 className="relative mt-7 text-center text-2xl font-black text-white" style={{ textShadow: "0 2px 10px rgba(0,0,0,.75)" }}>选择你的初始精灵</h2>
          <div className="relative mt-3 grid grid-cols-3 gap-2 sm:gap-4">
            {STARTER_IDS.map((sid) => {
              const sp = speciesById(sid);
              const picked = starterPick === sid;
              const chain = chainOf(sp);
              return (
                <button key={sid} type="button" aria-label={`选择初始精灵${sp.name}`} aria-pressed={picked}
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
            <BigButton color="#ff7a2f" ariaLabel="带着初始精灵进入大陆"
              onClick={() => { setGame(newGame(trainerName.trim() || "小枫", starterPick)); showToast(`${speciesById(starterPick).name} 成为了你的伙伴！`); }}>
              🎒 带着{speciesById(starterPick).name}出发！
            </BigButton>
            <p className="mt-3 text-xs font-bold text-white/85">进度会自动存档，刷新后继续冒险</p>
          </div>
        </div>
        {toast && <Toast msg={toast} />}
      </div>
    );
  }

  const mainSpirit = teamOwned.find(Boolean) ?? game.owned[0]!;
  const mainSp = speciesById(mainSpirit.speciesId);

  return (
    <div key={lang} className={`relative flex h-[100dvh] flex-col ${game.settings.reduceFx ? "reduce-fx" : ""}`} onClickCapture={(e) => { if ((e.target as HTMLElement).closest("button")) playSfx("click"); }}>
      <img src={continentImg} alt="" aria-hidden className="hero-img fixed" />
      <div className="fixed inset-0" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.42),rgba(13,18,48,.55) 55%,rgba(13,18,48,.82))" }} />
      {/* HUD */}
      <header className="z-20 px-3 pt-safe">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-1.5 pt-2">
          <div className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 shadow-lg" style={{ background: "rgba(20,38,92,.82)", backdropFilter: "blur(6px)" }}>
            <span className="flex h-9 w-9 items-center justify-center rounded-full text-[#e8cf96]" style={{ background: "linear-gradient(160deg,rgba(216,178,106,.35),rgba(90,70,30,.35))", border: "1px solid rgba(216,178,106,.65)" }} aria-hidden><GameIcon name="user" size={19} /></span>
            <span className="leading-tight">
              <span data-no-translate className="block max-w-[58px] truncate text-sm font-black text-white">{game.trainer}</span>
              <span className="block whitespace-nowrap text-[11px] font-bold text-[#ffd166]">Lv.{game.playerLevel} <span className="rounded-full px-1.5 py-px text-[10px] font-black text-[#3a2a08]" style={{ background: "linear-gradient(180deg,#ffe9a8,#e8c578)" }}>VIP{vipLevelOf(game.vipPoints)}</span></span>
            </span>
          </div>
          <div className="ml-auto flex min-w-0 items-center gap-1">
            <button type="button" aria-label="打开玩法说明" onClick={() => setRulesOpen(true)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#e8cf96] active:scale-95" style={{ background: "rgba(18,22,52,.82)", border: "1px solid rgba(216,178,106,.5)", backdropFilter: "blur(8px)" }}><GameIcon name="help" size={17} /></button>
            <button type="button" aria-label={soundOn ? "关闭音效与背景音乐" : "开启音效与背景音乐"} aria-pressed={soundOn} onClick={() => setSoundOn(!soundOn)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#e8cf96] active:scale-95" style={{ background: "rgba(18,22,52,.82)", border: "1px solid rgba(216,178,106,.5)", backdropFilter: "blur(8px)" }}><GameIcon name={soundOn ? "sound" : "soundOff"} size={17} /></button>
            {([["gold", game.gold], ["gem", game.gems], ["energy", "∞"]] as const).map(([kind, val]) => (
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
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="新手引导">
          <div className="anim-pop w-full max-w-md rounded-[28px] p-5" style={panelStyle}>
            <h2 className="text-center text-[22px] font-bold tracking-wide text-[#f3e7c8]">欢迎来到星穹灵界</h2>
            <div className="mt-3 space-y-2 text-sm font-bold leading-6 text-[#f7ecd2]">
              <p><b>第一步 · 探索捕捉</b>：去大地图点地区，野外探索打赢后扔球捕捉新精灵（打残血+上状态+系别球更稳）。</p>
              <p><b>第二步 · 布阵对战</b>：背包带 10 只，九宫上阵 7 只；前排守护扛伤、后排输出，克制系别伤害 ×1.5。</p>
              <p><b>第三步 · 进化变强</b>：进化链 2~5 阶段不等（明星 5 阶段、传奇与初始 4 阶段、普通多为 2~3 阶段），每阶段独立名字与立绘；超级进化起需进化石并解锁超杀与英雄技。当代明星在明星殿堂入门挑战即可赢得，养大它需要双倍经验——长线伙伴！</p>
              <p className="text-[#c9c2e0]">目标路线：18 地区徽章 → 四天王冠军 → 星球秘境 → 传奇试炼 → 明星三档 → 图鉴全收集。体力无限，想玩多久玩多久。</p>
            </div>
            <button type="button" className="btn-primary mt-4 w-full !py-3 text-base" aria-label="开始冒险"
              onClick={() => update((g) => ({ ...g, guideSeen: true }))}>开始冒险</button>
          </div>
        </div>
      )}

      <main className="relative flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-3 pb-6">
          {tab === "home" && (
            <HomeView game={game} mainSpirit={mainSpirit} mainSp={mainSp} teamOwned={teamOwned} teamPower={teamPower}
              nextStage={nextStage} goTab={setTab} onChallenge={() => setStageSheet(nextStage)} />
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
      <nav className="z-20 px-3 pb-safe" aria-label="主导航">
        <div className="ui-bottom-nav mx-auto mb-2 grid max-w-3xl grid-cols-6">
          {([["home", "home", "主页"], ["map", "map", "地图"], ["team", "swords", "布阵"], ["spirits", "paw", "精灵"], ["stars", "star", "明星"], ["town", "castle", "城镇"]] as const).map(([id, icon, label]) => (
            <button key={id} type="button" aria-label={label} aria-pressed={tab === id} onClick={() => setTab(id)}
              className={`ui-nav-item ${tab === id ? "ui-nav-active" : ""}`}>
              <span className="relative" aria-hidden>
                <GameIcon name={icon} size={23} />
                {((id === "spirits" && game.owned.some((o) => { const sp2 = speciesById(o.speciesId); return sp2.evolvesTo && sp2.evoLevel && o.level >= sp2.evoLevel; })) ||
                  (id === "town" && (!game.daily.signed || game.houseGiftDate !== todayStr()))) &&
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-5" role="dialog" aria-modal="true" aria-label="确认重置存档">
          <div className={`${panel} anim-pop w-full max-w-sm p-6 text-center`} style={panelStyle}>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-[#e8a0a0]" style={{ background: "rgba(168,62,62,.18)", border: "1px solid rgba(232,160,160,.5)" }} aria-hidden><GameIcon name="shield" size={28} /></div>
            <h2 className="mt-2 text-xl font-black text-[#2b2440]">重置存档？</h2>
            <p className="mt-2 text-sm font-bold text-[#6f6a85]">所有精灵、等级、金币和关卡进度都会消失，无法恢复。</p>
            <div className="mt-5 flex justify-center gap-3">
              <BigButton color="#9aa3b8" ariaLabel="取消重置" onClick={() => setConfirmReset(false)}>取消</BigButton>
              <BigButton color="#ef4444" ariaLabel="确认重置存档" onClick={async () => {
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center" role="dialog" aria-modal="true" aria-label="玩法说明">
      <div className="anim-slide-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] p-5 pb-safe sm:rounded-[28px]" style={panelStyle}>
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-black text-white">玩法说明</h2>
          <button type="button" aria-label="关闭玩法说明" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-lg font-black text-white active:scale-95">✕</button>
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
        <section className={section} aria-label="九宫布阵与气势">
          <h3 className={h}>九宫布阵 · 气势 · 技能</h3>
          <p className={t}>9 格上阵 7 只：前排先承伤（守护嘲讽更易被打），中排突袭切入，后排受保护。职业站对推荐排全属性 +6%。出手顺序按速度（减速 -40%）。</p>
          <p className={t}>气势：行动 +36、受击 +22、击倒敌人 +15，上限 100。满气势自动释放超杀（消耗全部）；CP 合击双方各耗 60。主动技能 Lv.10 解锁，冷却 2 回合；沉默时只能普攻。控制系命中还会吸走目标 25 气势，辅助给全队 +18 气势。</p>
        </section>
        <section className={section} aria-label="状态效果">
          <h3 className={h}>状态效果（图标在血条上方，点精灵看详情）</h3>
          <div className="mt-2 space-y-1">
            {(Object.keys(STATUS_INFO) as StatusKind[]).map((k) => (
              <p key={k} className="text-sm font-bold leading-6 text-[#e8e2f5]">
                <span className="mr-1 rounded-full px-1.5 py-0.5 text-xs font-black text-[#1a1440]" style={{ background: STATUS_INFO[k].color }}>{STATUS_INFO[k].icon} {STATUS_INFO[k].label}</span>
                {STATUS_INFO[k].desc}
              </p>
            ))}
          </div>
          <p className={t}>火系附灼烧、草/暗附中毒、冰系冰冻减速、电系眩晕、风系减速、岩系破防、光/暗沉默。治疗技能净化全部负面状态；护盾先抵挡伤害。</p>
        </section>
        <section className={section} aria-label="职业与养成">
          <h3 className={h}>职业搭配 · 养成</h3>
          <p className={t}>{PROFESSION_IDS.map((id) => `${PROFESSION_INFO[id].icon}${PROFESSION_INFO[id].name}`).join(" · ")}。缺守护前排脆、缺治疗续航差、双控制强但输出低——搭配要有取舍。双守护全队防御 +10%，治疗+辅助全队属性 +8%，羁绊/CP 同场 +8%~18%。</p>
          <p className={t}>升级吃经验糖果（+70 经验）或战斗经验；进化链 2~5 阶段不等（明星 5 阶段：幼年→成长→成熟→超级→究极；传奇/初始 4 阶段；普通 2~3 阶段），每阶段独立立绘与名字，超级进化起耗进化石；升星耗碎片（重复精灵转化：稀有度×3 + 阶段×4）；天赋三选一、灵纹 5 级；一键重置全额返还碎片与糖果。战力 = 生命×0.55 + 攻击×4.2 + 防御×3.1 + 速度×2。</p>
        </section>
        <section className={section} aria-label="大地图与英雄技">
          <h3 className={h}>十八大地区 · 👑 英雄技 · ⚡ 无限体力</h3>
          <p className={t}>大陆地图按路线线性推进 18 个地区（青芽森林→迷雾沼泽→精灵王庭→熔火山脉→灰烬荒原→澜沧海域→珊瑚浅滩→深海遗迹→雷鸣峡谷→风暴高原→极光冰原→雪山之巅→流风云海→磐岩荒漠→绿洲古城→圣光高原→幽冥深渊→亡者墓园），每地区 16-20 条专属进化链、节点路线（探索→训练师→宝箱→Boss），击败 Boss 解锁下一地区；已解锁地区可快速传送。副本（试炼塔/资源副本/竞技场/明星挑战）在城镇与地图入口保留，体力无限、不限次数。</p>
          <p className={t}>家园仓库与背包：新抓精灵自动进家园仓库；随身背包带 10 只（可扩到 12/15），只有背包里的精灵能上阵。仓库可搜索筛选、锁定收藏、批量转化重复；布阵页可保存推图/捕捉/竞技三套预设。</p>
          <p className={t}>英雄技：明星30链与史诗/传说精灵超级进化后解锁。基础效果需满足上阵条件（同系≥3 / 同职业≥2 / 同团明星≥3 / 类人形≥4），全阵增益+专属效果（护盾/气势/复活种子/再生/减速/暴击）；领袖效果存活时全阵全属性提升，明星领袖在基础触发后阵亡仍保留，普通传说/史诗阵亡消失。多个可叠加，同类有上限。布阵页实时显示激活进度。</p>
          <p className={t}>野外探索：稀有（二阶）出现率随连锁探索提升（22%起，每次+3%，上限55%），异色率1%起（每次+0.2%，上限8%），异色捕捉直接升1星且图鉴单独标记；捕捉成功重置连锁。传说精灵不在普通野外池：连锁≥15 后每场 0.5% 偶遇传说现身。</p>
          <p className={t}>传说获取：打地区 Boss / 连锁≥10 野外探索掉传说碎片，集齐 12 枚在地区页召唤传说试炼（Lv=地区+10，五人敌阵），打赢收服、失败不扣碎片；传说失败捕捉 50% 逃跑但留 +2 碎片线索。明星三档挑战最难。🏅 每地区击败守护者得道馆徽章（徽章墙在地图页），图鉴 50/100/200/500/1000/2000/全收集里程碑发称号与传说球等奖励。</p>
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

function HomeView({ game, mainSpirit, mainSp, teamOwned, teamPower, nextStage, goTab, onChallenge }: {
  game: GameState; mainSpirit: Owned; mainSp: ReturnType<typeof speciesById>; teamOwned: (Owned | null)[];
  teamPower: number; nextStage: Stage; goTab: (t: Tab) => void; onChallenge: () => void;
}) {
  const dexPct = Math.round((game.dexCaught.length / SPECIES.length) * 100);
  return (
    <div className="anim-slide-up">
      <section className="relative mt-2 overflow-hidden rounded-[20px]" style={{ border: "1px solid rgba(216,178,106,.5)", boxShadow: "0 24px 54px rgba(3,5,20,.55), inset 0 0 0 1px rgba(255,243,207,.12)" }} aria-label="艾瑟兰大陆主页场景">
        <img src={continentImg} alt="艾瑟兰大陆全景" className="block h-[380px] w-full object-cover sm:h-[440px]" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.18),transparent 45%,rgba(13,18,48,.55))" }} />

        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center pb-3">
          <div className="anim-bob" style={{ filter: "drop-shadow(0 16px 22px rgba(0,0,0,.5))" }}>
            <SpiritArt sp={mainSp} size={218} variant="full" />
          </div>
          <div className="-mt-3 flex items-center gap-2 rounded-full px-4 py-1.5 shadow-xl" style={{ background: "rgba(20,38,92,.88)" }}>
            <span className="text-base font-black text-white">{mainSp.name}</span>
            <span className="rounded-full bg-[#ffd166] px-2 py-0.5 text-xs font-black text-[#7a4d00]">Lv.{mainSpirit.level}</span>
            {mainSpirit.star > 0 && <span className="text-sm" style={{ color: "#ffd54f" }}>{"★".repeat(mainSpirit.star)}</span>}
            <ElBadge el={mainSp.el} small />
          </div>
        </div>

        <div className="absolute left-3 top-3 rounded-2xl px-3 py-2 shadow-lg" style={{ background: "rgba(18,22,56,.82)", border: "1px solid rgba(232,197,120,.55)", backdropFilter: "blur(8px)" }}>
          <div className="text-[11px] font-black text-[#e8c578]">队伍总战力</div>
          <div className="flex items-center gap-1.5 text-xl font-bold leading-none text-[#f3e7c8]"><GameIcon name="swords" size={17} className="text-[#d8b26a]" />{teamPower}</div>
        </div>
        <div className="absolute right-3 top-3 rounded-2xl px-3 py-2 text-right shadow-lg" style={{ background: "rgba(18,22,56,.82)", border: "1px solid rgba(232,197,120,.55)", backdropFilter: "blur(8px)" }}>
          <div className="text-[11px] font-black text-[#e8c578]">图鉴收集</div>
          <div className="text-xl font-bold leading-none text-[#f3e7c8]">{game.dexCaught.length}/{SPECIES.length} · {dexPct}%</div>
        </div>
      </section>

      <nav className="mt-3 grid grid-cols-5 gap-1.5" aria-label="主城建筑入口">
        {([["map", "map", "大陆地图"], ["team", "swords", "布阵场"], ["spirits", "warehouse", "家园仓库"], ["stars", "star", "明星殿堂"], ["town", "castle", "星辉小镇"]] as const).map(([t2, icon, label]) => (
          <button key={t2} type="button" aria-label={`进入${label}`} onClick={() => goTab(t2)} className="ui-entry-card">
            <span className="ui-entry-icon" aria-hidden><GameIcon name={icon} size={21} /></span>
            <span className="mt-1 block text-[11px] font-bold tracking-wide text-[#f3e7c8]">{label}</span>
          </button>
        ))}
      </nav>

      <section className="mt-3 grid grid-cols-2 gap-2" aria-label="背包与仓库">
        <button type="button" aria-label={`查看随身背包，${game.backpack.length}只`} onClick={() => goTab("spirits")}
          className="ui-panel p-3.5 text-left transition active:scale-[.98]" style={panelStyle}>
          <span className="flex items-center gap-2 text-sm font-bold text-[#f3e7c8]"><span className="ui-icon-chip"><GameIcon name="backpack" size={16} /></span>随身背包 {game.backpack.length}/{effCap(game)}</span>
          <span className="mt-1.5 block truncate text-[11px] font-medium text-[#a9a3c4]">{game.backpack.map((u) => game.owned.find((o) => o.uid === u)).filter(Boolean).map((o) => speciesById(o!.speciesId).name).join("、") || "空空如也"}</span>
        </button>
        <button type="button" aria-label={`查看家园仓库，${game.owned.length - game.backpack.length}只`} onClick={() => goTab("spirits")}
          className="ui-panel p-3.5 text-left transition active:scale-[.98]" style={panelStyle}>
          <span className="flex items-center gap-2 text-sm font-bold text-[#f3e7c8]"><span className="ui-icon-chip"><GameIcon name="warehouse" size={16} /></span>家园仓库 {game.owned.length - game.backpack.length} 只</span>
          <span className="mt-1.5 block text-[11px] font-medium text-[#a9a3c4]">共收集 {game.owned.length} 只 · 点开整理/入包</span>
        </button>
      </section>

      {/* 当前目标 */}
      <section className={`${panel} mt-3 flex items-center gap-3 p-4`} style={panelStyle} aria-label="当前目标">
        <span className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl text-[#f3e7c8]" style={{ background: `linear-gradient(160deg, ${nextStage.region.sky[0]}cc, ${nextStage.region.sky[1]}cc)`, border: "1px solid rgba(216,178,106,.55)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.35), 0 8px 20px rgba(3,5,20,.4)" }} aria-hidden><GameIcon name="compass" size={27} /></span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold tracking-[.18em] text-[#d8b26a]">当前目标</div>
          <div className="truncate text-lg font-black text-[#2b2440]">挑战「{nextStage.name}」</div>
          <div className="text-xs font-bold text-[#6f6a85]">推荐战力 {nextStage.recommendPower} · 你的战力 {teamPower}</div>
        </div>
        <BigButton color="#ff7a2f" ariaLabel={`挑战${nextStage.name}`} onClick={onChallenge}>出发</BigButton>
      </section>

      {/* 阵容速览 */}
      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="我的阵容">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[15px] font-bold text-[#f3e7c8]"><span className="ui-icon-chip"><GameIcon name="swords" size={16} /></span>我的阵容 <span className="text-xs font-bold text-[#8a7a55]">前排承伤 · 后排输出</span></h2>
          <button type="button" aria-label="去布阵调整阵容" onClick={() => goTab("team")} className="btn-soft !px-3 !py-1.5 text-xs">调整布阵</button>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {teamOwned.map((o, i) => (
            <button key={i} type="button" aria-label={o ? `阵容${i < 3 ? "前排" : i < 6 ? "中排" : "后排"}${speciesById(o.speciesId).name}` : `空位${i + 1}，去布阵`}
              onClick={() => goTab("team")}
              className="flex flex-col items-center rounded-2xl py-1.5 transition active:scale-95"
              style={{ background: o ? ELEMENTS[speciesById(o.speciesId).el].soft : "#f3ecdc", border: `2px dashed ${o ? "transparent" : "#d8c9a3"}` }}>
              {o ? (<>
                <SpiritArt sp={speciesById(o.speciesId)} size={48} />
                <span className="max-w-full truncate px-0.5 text-[11px] font-black text-[#2b2440]">{speciesById(o.speciesId).name}</span>
                <span className="text-[10px] font-bold text-[#8a7a55]">Lv.{o.level}</span>
              </>) : (<>
                <span className="flex h-[48px] items-center text-2xl text-[#c9b98d]" aria-hidden>＋</span>
                <span className="text-[11px] font-black text-[#a8935f]">空位</span>
                <span className="text-[10px] font-bold text-[#c9b98d]">{i < 3 ? "前排" : i < 6 ? "中排" : "后排"}</span>
              </>)}
            </button>
          ))}
        </div>
      </section>

      <button type="button" aria-label={`进入明星殿堂，查看${STAR_GROUP_A_NAME}与${STAR_GROUP_B_NAME}`} onClick={() => goTab("stars")}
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
          <button key={t} type="button" aria-label={label} onClick={() => goTab(t)} className="ui-entry-card !py-3.5">
            <span className="ui-entry-icon" aria-hidden><GameIcon name={icon} size={23} /></span>
            <span className="mt-1 block text-sm font-bold tracking-wide text-[#f3e7c8]">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- 地图：18 地区线性路线 + 详情卡 + 节点路线（参考奥奇挑战地图） ---------------- */
const REGION_NODE_POS: Record<string, [number, number]> = {
  forest: [20, 64], mist: [29, 77], court: [37, 56], volcano: [47, 76], ash: [58, 87],
  sea: [84, 72], coral: [72, 85], deepsea: [91, 57], thunder: [81, 43], storm: [68, 33],
  ice: [84, 19], peak: [71, 11], sky: [15, 9], desert: [15, 25], oasis: [27, 34],
  light: [15, 44], dark: [60, 15], tomb: [48, 7],
};
function MapView({ game, stageUnlocked, onStage, teamPower, selectedRegion, setSelectedRegion, goTab, onBattle, onChallenge, update, showToast, onDex }: {
  game: GameState; stageUnlocked: (s: Stage) => boolean; onStage: (s: Stage) => void; teamPower: number;
  selectedRegion: number; setSelectedRegion: (n: number) => void; goTab: (t: Tab) => void;
  onBattle: (s: Stage & { poolIds?: number[] }) => void; onChallenge: (s: Stage, grantId: number) => void; update: (fn: (g: GameState) => GameState) => void;
  showToast: (m: string) => void; onDex: (id: number) => void;
}) {
  const [detailRegion, setDetailRegion] = useState<number | null>(null);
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
    setSelectedRegion(ri); setDetailRegion(null);
    showToast(`🗺️ 已传送到「${REGIONS[ri]!.name}」，沿节点路线推进吧！`);
    document.getElementById("region-detail")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const goMissing = () => {
    const target = REGIONS.findIndex((_, ri) => { const i2 = regionInfo(ri); return i2.unlocked && i2.missing > 0; });
    if (target < 0) { showToast("🎉 已解锁地区的精灵全部集齐了！"); return; }
    openDetail(target);
    showToast(`🎯 「${REGIONS[target]!.name}」还差 ${regionInfo(target).missing} 条进化链没集齐`);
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
    showToast(`🎁 ${region.name}宝箱：+${gold}金币 +2经验糖果`);
  };
  const routePoints = REGIONS.map((r) => { const [x, y] = REGION_NODE_POS[r.id] ?? [50, 50]; return `${x},${y * 1.25}`; }).join(" ");
  const detail = detailRegion !== null ? { ri: detailRegion, r: REGIONS[detailRegion]!, ...regionInfo(detailRegion) } : null;
  const detailScene = detail ? (SCENES[detail.r.id] ?? SCENES.forest!) : null;
  const detailBoss = detail ? speciesById(detail.r.bossChain * 3 + 3) : null;

  return (
    <div className="pt-2">
      <h2 className="pt-1 text-center text-[22px] font-bold tracking-[.12em] text-[#f3e7c8]" style={{ textShadow: "0 2px 14px rgba(0,0,0,.75)" }}>艾瑟兰大陆 · 十八大地区</h2>
      <p className="mt-1 text-center text-sm font-bold text-[#ffe9a8]" style={{ textShadow: "0 1px 6px rgba(0,0,0,.7)" }}>
        队伍战力 ⚔️ {teamPower} · 背包 🎒 {game.backpack.length}/{effCap(game)} · 体力 ⚡∞
        {nextRegion >= 0 ? <> · 下一步：<span className="text-[#ffd54f]">{REGIONS[nextRegion]!.name}</span></> : " · 全大陆已通关"}
      </p>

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
      <section className="relative mt-3 overflow-hidden rounded-[26px] shadow-2xl gold-frame" aria-label="世界大地图">
        <img src={worldMapImg} alt="艾瑟兰大陆世界地图：十八大地区与中央主城、明星圣殿" className="block aspect-[4/5] w-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.12),transparent 30%,transparent 72%,rgba(13,18,48,.38))" }} aria-hidden />
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden>
          <polyline points={routePoints} fill="none" stroke="rgba(255,243,207,.85)" strokeWidth="0.7" strokeDasharray="2.2 1.6" strokeLinecap="round" />
          <polyline points={REGIONS.slice(0, Math.max(0, nextRegion)).map((r) => { const [x, y] = REGION_NODE_POS[r.id] ?? [50, 50]; return `${x},${y * 1.25}`; }).join(" ")}
            fill="none" stroke="#ffd54f" strokeWidth="1.1" strokeLinecap="round" opacity="0.95" />
        </svg>
        {REGIONS.map((r, ri) => {
          const [x, y] = REGION_NODE_POS[r.id] ?? [50, 50];
          const ri2 = regionInfo(ri);
          const selected = ri === selectedRegion;
          const isNext = ri === nextRegion;
          return (
            <button key={r.id} type="button"
              aria-label={`${r.name}，第${ri + 1}地区${ri2.unlocked ? `，已解锁，精灵收集${ri2.caught}/${ri2.chains.length}，关卡${ri2.cleared}/3` : `，未解锁，击败${REGIONS[ri - 1]?.name ?? ""}Boss解锁`}${isNext ? "，当前目标" : ""}，点开详情卡`}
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
                {ri + 1}.{r.name}{ri2.unlocked ? ` ${ri2.caught}/${ri2.chains.length}` : ""}
              </span>
            </button>
          );
        })}
        <button type="button" aria-label="中央主城，去城镇（精灵中心/商店/竞技场/家园）" onClick={() => goTab("town")}
          className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition active:scale-95" style={{ left: "45%", top: "42%", zIndex: 3, minHeight: 44, minWidth: 44 }}>
          <span className="flex h-10 w-10 items-center justify-center rounded-full text-lg shadow-2xl" style={{ background: "linear-gradient(180deg,#fff3cf,#e8c578)", border: "1px solid rgba(255,243,207,.9)" }} aria-hidden>🏰</span>
          <span className="mt-0.5 whitespace-nowrap rounded-full px-1.5 py-px text-[9px] font-black text-white shadow-lg" style={{ background: "rgba(16,20,52,.88)", border: "1px solid rgba(232,197,120,.65)" }}>中央主城</span>
        </button>
        <button type="button" aria-label="明星圣殿，去明星殿堂挑战明星精灵" onClick={() => goTab("stars")}
          className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition active:scale-95" style={{ left: "42%", top: "27%", zIndex: 3, minHeight: 44, minWidth: 44 }}>
          <span className="anim-glow flex h-10 w-10 items-center justify-center rounded-full text-lg shadow-2xl" style={{ background: "linear-gradient(180deg,#fff8e1,#ffd54f)", border: "1px solid rgba(255,243,207,.9)" }} aria-hidden>🌟</span>
          <span className="mt-0.5 whitespace-nowrap rounded-full px-1.5 py-px text-[9px] font-black text-white shadow-lg" style={{ background: "rgba(90,40,140,.9)", border: "1px solid rgba(255,213,79,.8)" }}>明星圣殿</span>
        </button>
      </section>

      {/* 地区列表：搜索 / 排序 / 一键前往未集齐 */}
      <section className="mt-3 rounded-[26px] p-3 shadow-2xl gold-frame" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))" }} aria-label="地区列表">
        <div className="flex gap-1.5">
          <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="搜索地区名字" placeholder="🔍 搜索地区…"
            className="min-w-0 flex-1 rounded-full px-3.5 py-2 text-sm font-bold text-white outline-none"
            style={{ background: "rgba(13,18,48,.85)", border: "1px solid rgba(232,197,120,.6)" }} />
          <button type="button" aria-label="一键前往未集齐精灵的地区" onClick={goMissing}
            className="shrink-0 rounded-full px-3 py-2 text-xs font-black text-[#3a2a08] shadow transition active:scale-95"
            style={{ background: "linear-gradient(180deg,#ffe9a8,#ffc93c)" }}>未集齐地区</button>
        </div>
        <div className="mt-2 flex gap-1.5" aria-label="地区排序">
          {([["route", "🛤️ 路线顺序"], ["completion", "🏆 完成度"], ["missing", "🐾 缺精灵最多"]] as const).map(([mode, label]) => (
            <button key={mode} type="button" aria-label={`按${label}排序`} aria-pressed={sortMode === mode} onClick={() => setSortMode(mode)}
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
                <span className="block truncate text-sm font-black text-white">{ri + 1}. {r.name}
                  {ri === nextRegion && <span className="ml-1 rounded-full bg-[#ffd54f] px-1.5 py-px text-[10px] font-black text-[#7a4d00]">下一步</span>}
                  {cleared === 3 && <span className="ml-1 text-[#ffd54f]">⭐⭐⭐</span>}
                </span>
                <span className="block text-[11px] font-bold text-[#c9c2e0]">
                  {unlocked ? `🐾 收集 ${caught}/${rc.length} 链${missing > 0 ? `（还差${missing}）` : " · 已集齐🎉"} · 关卡 ${cleared}/3 · 推荐 Lv.${r.baseLevel}+` : `击败「${REGIONS[ri - 1]?.name}」Boss 解锁`}
                </span>
              </span>
              <span className="shrink-0 text-xs font-black text-[#ffd54f]" aria-hidden>{unlocked ? "详情 ›" : <GameIcon name="lock" size={14} />}</span>
            </button>
          ))}
          {listRegions.length === 0 && <p className="py-4 text-center text-sm font-black text-[#ffe9a8]">没有叫这个名字的地区。</p>}
        </div>
      </section>

      {/* 地区内：节点路线图 */}
      <section id="region-detail" className="mt-3 overflow-hidden rounded-[26px] shadow-2xl gold-frame" aria-label={`${region.name}详情`}>
        <div className="relative">
          <img src={scene.img} alt={`${region.name} · ${scene.place}`} className="block h-44 w-full object-cover sm:h-52" />
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.18),transparent 45%,rgba(13,18,48,.78))" }} aria-hidden />
          <div className="absolute inset-x-0 bottom-0 p-4">
            <h3 className="text-2xl font-black text-white" style={{ textShadow: "0 2px 12px rgba(0,0,0,.8)" }}>{selectedRegion + 1}. {region.name} · {scene.place}</h3>
            <p className="mt-0.5 text-sm font-bold text-[#ffe9a8]" style={{ textShadow: "0 1px 8px rgba(0,0,0,.85)" }}>{region.desc}</p>
            <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-black">
              <span className="rounded-full bg-black/55 px-2.5 py-1 text-white">精灵收集 {caughtChains}/{chains.length} 链</span>
              <span className="rounded-full bg-black/55 px-2.5 py-1 text-[#ffd54f]">完成度 {Math.round(((clearedCount / 3) * 0.5 + (caughtChains / Math.max(1, chains.length)) * 0.5) * 100)}% · 关卡 {clearedCount}/3</span>
              <span className="rounded-full bg-black/55 px-2.5 py-1 text-white">👑 Boss {bossSp.name}{bossDefeated ? " 已击败" : ""}</span>
              <span className="rounded-full bg-black/55 px-2.5 py-1 text-white">推荐等级 Lv.{region.baseLevel}+</span>
            </div>
          </div>
          {!regionUnlocked && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 p-4 text-center">
              <div className="flex justify-center text-[#a9a3c4]" aria-hidden><GameIcon name="lock" size={44} /></div>
              <p className="mt-2 text-base font-black text-white">尚未解锁</p>
              <p className="text-sm font-bold text-[#ffe9a8]">沿路线击败「{REGIONS[selectedRegion - 1]?.name}」的地区 Boss 后开启</p>
              {nextRegion >= 0 && nextRegion !== selectedRegion && (
                <button type="button" aria-label={`前往当前目标地区${REGIONS[nextRegion]!.name}`} onClick={() => enterRegion(nextRegion)} className="btn-primary mt-3">
                  ▼ 前往当前目标：{REGIONS[nextRegion]!.name}
                </button>
              )}
            </div>
          )}
        </div>

        <div className="p-3" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))" }}>
          {/* 节点路线：探索 → 训练师 → 宝箱 → 训练师 → Boss */}
          <div className="relative" aria-label={`${region.name}节点路线`}>
            <div className="absolute left-[10%] right-[10%] top-7 border-t-4 border-dashed" style={{ borderColor: "rgba(255,213,79,.55)" }} aria-hidden />
            <div className="relative grid grid-cols-5 gap-1">
              {([
                { key: "wild", icon: "🧭", label: "野外探索", sub: `稀有${rarePct}%`, state: regionUnlocked ? "open" : "locked", aria: `在${region.name}野外探索遇敌捕捉，稀有出现率${rarePct}%，闪光率${shinyPct}%`, act: () => onBattle(wildStage()) },
                { key: "s0", icon: "⚔️", label: "训练师一", sub: `Lv.${regionStages[0]!.level}`, state: !stageUnlocked(regionStages[0]!) ? "locked" : game.cleared.includes(regionStages[0]!.id) ? "done" : "current", aria: `${regionStages[0]!.name}，推荐战力${regionStages[0]!.recommendPower}`, act: () => onStage(regionStages[0]!) },
                { key: "chest", icon: "🎁", label: "探索宝箱", sub: chestClaimed ? "今日已开" : `金币+${150 + selectedRegion * 40}`, state: !regionUnlocked ? "locked" : chestClaimed ? "done" : "open", aria: chestClaimed ? `${region.name}宝箱今日已领取` : `开启${region.name}探索宝箱`, act: claimChest },
                { key: "s1", icon: "🛡️", label: "训练师二", sub: `Lv.${regionStages[1]!.level}`, state: !stageUnlocked(regionStages[1]!) ? "locked" : game.cleared.includes(regionStages[1]!.id) ? "done" : "current", aria: `${regionStages[1]!.name}，推荐战力${regionStages[1]!.recommendPower}`, act: () => onStage(regionStages[1]!) },
                { key: "boss", icon: "👑", label: `Boss`, sub: bossSp.name, state: !stageUnlocked(regionStages[2]!) ? "locked" : bossDefeated ? "done" : "current", aria: `${regionStages[2]!.name}，Boss${bossSp.name}，推荐战力${regionStages[2]!.recommendPower}，击败解锁下一地区`, act: () => onStage(regionStages[2]!) },
              ] as const).map((node) => (
                <button key={node.key} type="button" disabled={node.state === "locked" || (node.key === "chest" && chestClaimed)}
                  aria-label={node.aria} onClick={node.act}
                  className="flex flex-col items-center transition active:scale-95 disabled:opacity-55" style={{ minHeight: 44 }}>
                  <span className={`flex h-14 w-14 items-center justify-center rounded-full text-2xl shadow-2xl ${node.state === "current" ? "map-next-pulse" : ""}`}
                    style={{
                      background: node.state === "done" ? "linear-gradient(180deg,#a5dd8f,#58c96b)" : node.key === "boss" ? "linear-gradient(180deg,#ffab91,#e64a19)" : "linear-gradient(180deg,#fff3cf,#e8c578)",
                      border: node.state === "current" ? "3px solid #ffd54f" : "2.5px solid rgba(255,243,207,.9)",
                      filter: node.state === "locked" ? "grayscale(.9) brightness(.7)" : undefined,
                    }} aria-hidden>{node.state === "locked" ? <GameIcon name="lock" size={20} /> : node.state === "done" && node.key !== "chest" ? <GameIcon name="check" size={20} /> : node.icon}</span>
                  <span className="mt-1 text-center text-[11px] font-black leading-tight text-white">{node.label}</span>
                  <span className="max-w-full truncate text-center text-[10px] font-bold text-[#ffd54f]">{node.sub}</span>
                  <span className="text-[9px] font-black text-[#c9c2e0]">{node.state === "done" ? "已完成" : node.state === "current" ? "▶ 当前" : node.state === "open" ? "可探索" : "未解锁"}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="mt-2 text-center text-[11px] font-bold text-[#c9c2e0]">
            🧭 野外探索连锁 {game.exploreChain} 次（稀有 {rarePct}% · ✨闪光 {shinyPct}%，捕捉成功重置）· 剩余奖励：宝箱{chestClaimed ? "已开" : "未开"} · 集齐{caughtChains >= chains.length ? "可领" : `还差${chains.length - caughtChains}链`} · 全通关{clearedCount >= 3 ? "可领" : `还差${3 - clearedCount}关`}
          </p>
          {/* 场景互动（借鉴宝可梦钓鱼/摇树）：水域垂钓遇水系，林间摇树遇草系 */}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" disabled={!regionUnlocked} aria-label={`在${region.name}水域垂钓遇水系精灵`}
              onClick={() => { const ids = SPECIES.filter((x) => x.stage === 0 && x.el === "water" && x.rarity < 5 && !STAR_CHAIN_IDS.has(x.chainId)).map((x) => x.id);
                onBattle({ id: `wild-fish-${Date.now()}`, region, regionIndex: selectedRegion, index: 0, globalIndex: 99, name: `${region.name} · 水域垂钓`, isBoss: false, level: region.baseLevel + 2, teamSize: 3, energy: 0, recommendPower: region.baseLevel * 40, poolIds: [0, 1, 2].map(() => ids[Math.floor(Math.random() * ids.length)]!) }); }}
              className="btn-soft !py-2.5 text-sm disabled:opacity-45">水域垂钓 · 遇水系</button>
            <button type="button" disabled={!regionUnlocked} aria-label={`在${region.name}林间摇树遇草系精灵`}
              onClick={() => { const ids = SPECIES.filter((x) => x.stage === 0 && x.el === "grass" && x.rarity < 5 && !STAR_CHAIN_IDS.has(x.chainId)).map((x) => x.id);
                onBattle({ id: `wild-tree-${Date.now()}`, region, regionIndex: selectedRegion, index: 0, globalIndex: 99, name: `${region.name} · 林间摇树`, isBoss: false, level: region.baseLevel + 2, teamSize: 3, energy: 0, recommendPower: region.baseLevel * 40, poolIds: [0, 1, 2].map(() => ids[Math.floor(Math.random() * ids.length)]!) }); }}
              className="btn-soft !py-2.5 text-sm disabled:opacity-45">林间摇树 · 遇草系</button>
          </div>

          <h4 className="mt-3 text-sm font-black text-[#ffd54f]">🐾 {region.name}出没精灵（{caughtChains}/{chains.length} 链已收集 · 点看图鉴，栖息地会在地图定位）</h4>
          <div className="mt-1.5 flex max-h-36 flex-wrap gap-1 overflow-y-auto pr-1">
            {pool.map((sp) => {
              const got = game.dexCaught.includes(sp.id);
              return (
                <button key={sp.id} type="button" aria-label={`图鉴${sp.name}${got ? "，已收集" : "，未收集"}，${RARITY_LABEL[sp.rarity]}`}
                  onClick={() => onDex(sp.id)}
                  className="flex items-center gap-1 rounded-full py-0.5 pl-0.5 pr-2 text-[11px] font-black shadow-sm transition active:scale-95"
                  style={{ background: got ? "#c8f2c8" : "rgba(255,255,255,.88)", color: "#2b2440", border: `1px solid ${ELEMENTS[sp.el].color}` }}>
                  <SpiritArt sp={sp} size={22} silhouette={!got} />
                  {got ? "✓ " : ""}{sp.name}{sp.humanoid ? " ·类人" : ""} {"★".repeat(sp.rarity)}
                </button>
              );
            })}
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
                        <div className="text-[11px] font-bold text-[#c9c2e0]">{ownedIt ? "✓ 已收服" : `碎片 ${shards}/${LEGEND_SHARDS_NEED} · 试炼 Lv.${trialLevel} · 推荐战力 ${rec}`}</div>
                        <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-black/50"><div className="h-full rounded-full" style={{ width: `${Math.min(100, shards / LEGEND_SHARDS_NEED * 100)}%`, background: "linear-gradient(90deg,#e8c578,#ffd54f)" }} /></div>
                      </div>
                      <button type="button" disabled={ownedIt || shards < LEGEND_SHARDS_NEED || !bossDefeated}
                        aria-label={`召唤传说试炼挑战${lg.name}`}
                        onClick={() => onChallenge({ id: `legend-${lg.chainId}`, region, regionIndex: selectedRegion, index: 2, globalIndex: 99, name: `传说试炼 · ${lg.name}`, isBoss: true, level: trialLevel, teamSize: 5, energy: 0, recommendPower: rec }, lg.id)}
                        className="btn-primary shrink-0 !px-3 !py-2 text-xs disabled:opacity-45">
                        {ownedIt ? "已收服" : !bossDefeated ? "先胜Boss" : shards < LEGEND_SHARDS_NEED ? `还差${LEGEND_SHARDS_NEED - shards}碎片` : "👑 召唤试炼"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" disabled={caughtChains < chains.length || game.achievementsClaimed.includes(dexRewardId)}
              aria-label={`领取${region.name}集齐奖励`}
              onClick={() => {
                const gems = 60 + selectedRegion * 15;
                update((g) => ({ ...g, gems: g.gems + gems, achievementsClaimed: [...g.achievementsClaimed, dexRewardId] }));
                showToast(`🏆 「${region.name}收藏家」称号达成！钻石 +${gems}`);
              }}
              className="btn-soft !py-2.5 text-sm disabled:opacity-50">
              🏆 集齐本地区精灵{game.achievementsClaimed.includes(dexRewardId) ? " · 已领取" : ` ${caughtChains}/${chains.length}`}
            </button>
            <button type="button" disabled={clearedCount < 3 || game.achievementsClaimed.includes(clearRewardId)}
              aria-label={`领取${region.name}全通关奖励`}
              onClick={() => {
                const gold = 500 + selectedRegion * 150;
                update((g) => ({ ...g, gold: g.gold + gold, bag: { ...g.bag, stone: g.bag.stone + 1 }, achievementsClaimed: [...g.achievementsClaimed, clearRewardId] }));
                showToast(`👑 「${region.name}征服者」称号达成！金币 +${gold} 进化石 ×1`);
              }}
              className="btn-soft !py-2.5 text-sm disabled:opacity-50">
              👑 通关全部节点{game.achievementsClaimed.includes(clearRewardId) ? " · 已领取" : ` ${clearedCount}/3`}
            </button>
          </div>
        </div>
      </section>

      {/* 副本挑战入口（与大地图并存） */}
      <section className="mt-3 rounded-[26px] p-4 shadow-2xl gold-frame" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))" }} aria-label="副本挑战入口">
        <h3 className="text-base font-black text-[#ffd54f]">副本挑战 · 无限体力不限次数</h3>
        <p className="mt-0.5 text-xs font-bold text-[#c9c2e0]">大地图跑图抓精灵推进地区，副本刷材料/挑战强敌/得明星精灵，两边都能玩。</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" aria-label="去城镇挑战试炼塔和资源副本" onClick={() => goTab("town")} className="btn-soft !py-3 text-left">
            🗼 试炼塔 · 资源副本<br /><span className="text-xs opacity-75">经验/金币/进化石副本 · 竞技场</span>
          </button>
          <button type="button" aria-label="去明星殿堂挑战明星精灵" onClick={() => goTab("stars")} className="btn-soft !py-3 text-left">
            🌟 明星挑战<br /><span className="text-xs opacity-75">六大明星团 · 专属挑战赢明星</span>
          </button>
        </div>
      </section>

      {/* 地区详情卡：先看清再进入 */}
      {detail && detailScene && detailBoss && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 sm:items-center" role="dialog" aria-modal="true" aria-label={`${detail.r.name}详情卡`}>
          <div className="anim-slide-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] pb-safe sm:rounded-[28px]" style={panelStyle}>
            <div className="relative">
              <img src={detailScene.img} alt={`${detail.r.name}地貌 · ${detailScene.place}`} className="block h-40 w-full object-cover" />
              <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.15),transparent 40%,rgba(13,18,48,.8))" }} aria-hidden />
              <button type="button" aria-label="关闭地区详情卡" onClick={() => setDetailRegion(null)}
                className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-lg font-black text-white active:scale-95">✕</button>
              <div className="absolute inset-x-0 bottom-0 p-4">
                <h3 className="text-2xl font-black text-white" style={{ textShadow: "0 2px 12px rgba(0,0,0,.85)" }}>
                  {detail.ri + 1}. {detail.r.name}
                  {detail.ri === nextRegion && <span className="ml-2 rounded-full bg-[#ffd54f] px-2 py-0.5 align-middle text-xs font-black text-[#7a4d00]">▼ 当前目标</span>}
                </h3>
                <p className="text-sm font-bold text-[#ffe9a8]" style={{ textShadow: "0 1px 8px rgba(0,0,0,.85)" }}>{detail.r.desc}</p>
              </div>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-4 gap-1.5 text-center">
                {[
                  [`Lv.${detail.r.baseLevel}+`, "推荐等级"],
                  [`${detail.stages[2]!.recommendPower}`, "Boss推荐战力"],
                  [`${detail.caught}/${detail.chains.length}`, "精灵收集"],
                  [`${detail.cleared}/3 ${"⭐".repeat(detail.cleared)}`, "关卡星级"],
                ].map(([v, l]) => (
                  <div key={l} className="rounded-2xl bg-white/10 px-1 py-2">
                    <div className="truncate text-sm font-black text-[#ffd54f]">{v}</div>
                    <div className="text-[10px] font-bold text-[#c9c2e0]">{l}</div>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-center text-xs font-black" style={{ color: teamPower >= detail.stages[2]!.recommendPower ? "#8be89b" : "#ffb74d" }}>
                你的战力 {teamPower}{teamPower >= detail.stages[2]!.recommendPower ? "，打 Boss 胜券在握！" : "，建议先练级/换背包强力精灵再打 Boss"}
              </p>
              <div className="mt-3 flex items-center gap-3 rounded-3xl bg-white/10 p-3">
                <SpiritArt sp={detailBoss} size={72} variant="full" silhouette={!detail.unlocked} />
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
                    <button key={sp.id} type="button" aria-label={`图鉴${sp.name}${got ? "，已收集" : "，未收集"}`} onClick={() => { setDetailRegion(null); onDex(sp.id); }}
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
                  <button type="button" aria-label={`快速传送进入${detail.r.name}`} onClick={() => enterRegion(detail.ri)} className="btn-primary !py-3.5 text-base">
                    🌀 快速传送 · 进入地区
                  </button>
                  <button type="button" aria-label={`直接在${detail.r.name}野外探索`} onClick={() => { setSelectedRegion(detail.ri); setDetailRegion(null); onBattle({ id: `wild-${detail.r.id}-${Date.now()}`, region: detail.r, regionIndex: detail.ri, index: 0, globalIndex: 99, name: `${detail.r.name} · 野外探索`, isBoss: false, level: detail.r.baseLevel + 2, teamSize: 3, energy: 0, recommendPower: detail.stages[0]!.recommendPower }); }}
                    className="btn-soft !py-3.5 text-base">
                    🧭 直接野外探索
                  </button>
                </div>
              ) : (
                <div className="mt-4 rounded-3xl bg-black/35 p-3 text-center">
                  <p className="text-sm font-black text-[#ffe9a8]">尚未解锁：沿路线击败「{REGIONS[detail.ri - 1]?.name}」Boss 后开启</p>
                  {nextRegion >= 0 && (
                    <button type="button" aria-label={`前往当前目标地区${REGIONS[nextRegion]!.name}`} onClick={() => enterRegion(nextRegion)} className="btn-primary mt-2">
                      ▼ 前往当前目标：{REGIONS[nextRegion]!.name}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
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
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center" role="dialog" aria-modal="true" aria-label={stage.name}>
      <div className="anim-slide-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] p-5 pb-safe sm:rounded-[28px]" style={panelStyle}>
        <div className="flex items-start gap-3">
          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-[#f3e7c8]" style={{ background: `linear-gradient(160deg, ${stage.region.sky[0]}cc, ${stage.region.sky[1]}cc)`, border: "1px solid rgba(216,178,106,.55)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.3)" }} aria-hidden><GameIcon name={stage.isBoss ? "crown" : "compass"} size={30} /></span>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-black text-[#2b2440]">{stage.name}{stage.isBoss ? " · 守护者" : ""}</h2>
            <p className="text-sm font-bold text-[#6f6a85]">{stage.region.desc}</p>
          </div>
          <button type="button" aria-label="关闭关卡详情" onClick={onClose} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f3ecdc] text-lg font-black text-[#8a7a55] active:scale-95">✕</button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[[`Lv.${stage.level}`, "敌方等级"], [`${stage.teamSize} 只`, "敌方数量"], ["⚡ ∞", "无限体力"]].map(([v, l]) => (
            <div key={l} className="rounded-2xl bg-white/70 py-2.5 shadow-inner">
              <div className="text-base font-black text-[#2b2440]">{v}</div>
              <div className="text-[11px] font-bold text-[#8a7a55]">{l}</div>
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-2xl px-4 py-3" style={{ background: teamPower >= stage.recommendPower ? "#e6f9e0" : "#fff0d2", border: `1px solid ${teamPower >= stage.recommendPower ? "#a5dd8f" : "#ffd166"}` }}>
          <span className="text-sm font-black text-[#2b2440]">推荐战力 {stage.recommendPower}</span>
          <span className="ml-2 text-sm font-bold" style={{ color: teamPower >= stage.recommendPower ? "#2b7a4b" : "#d35400" }}>
            你的战力 {teamPower}{teamPower >= stage.recommendPower ? "，胜券在握！" : "，建议先练级/升星再来"}
          </span>
        </div>

        <h3 className="mt-4 text-sm font-black text-[#2b2440]">可能遇到的精灵（胜利后可捕捉）</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {pool.slice(0, 14).map((sp) => (
            <span key={sp.id} className="flex items-center gap-1.5 rounded-2xl py-1 pl-1 pr-2.5 shadow-sm" style={{ background: "rgba(30,36,82,.85)", border: `1px solid ${ELEMENTS[sp.el].color}` }}>
              <SpiritArt sp={sp} size={34} />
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
          <span className="rounded-full bg-[#d9f1fd] px-3 py-1.5">🎒 {stage.isBoss ? "进化石掉落" : "道具随机掉落"}</span>
        </div>

        {(() => { const hero = stage.isBoss ? heroSkillOf(stage.region.bossChain) : null; if (!hero) return null;
          return <p className="mt-3 rounded-2xl px-3 py-2 text-xs font-black leading-5 text-white" style={{ background: "linear-gradient(150deg,#6a4a08,#3a2a08)", border: "1px solid #ffd54f" }}>
            👑 敌方 Boss 英雄技【{hero.name}】：{hero.condLabel}时激活 · {hero.baseDesc}；{hero.leaderDesc}
          </p>; })()}
        <p className="mt-2 text-xs font-bold text-[#6f6a85]">战斗场景：{sceneForStage(stage).title}（不同地区背景不同）</p>
        <div className="mt-5 flex gap-3">
          <BigButton color="#9aa3b8" ariaLabel="返回" onClick={onClose}>返回</BigButton>
          <div className="flex-1">
            <BigButton color="#ff7a2f" ariaLabel={`开始挑战${stage.name}`} disabled={!unlocked} onClick={onStart}>
              ⚔️ 开始战斗（体力 ⚡∞）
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
  const [autoMode, setAutoMode] = useState<"power" | "counter" | "balanced">("balanced");
  const power = ownedPower;
  const backpackOwned = game.backpack.map((u) => game.owned.find((o) => o.uid === u)).filter((o): o is Owned => !!o)
    .sort((a, b) => power(b) - power(a));
  const poolEl = regionPool(nextStage.regionIndex)[0]?.el;
  const enemyPool = regionPool(nextStage.regionIndex).slice(0, 7);
  const assign = (o: Owned) => {
    if (!game.backpack.includes(o.uid)) { showToast("只有背包里的精灵能上阵，先去精灵页从仓库放入背包。"); return; }
    if (!game.team.includes(o.uid) && !game.team[selectedSlot] && game.team.filter(Boolean).length >= 7) {
      showToast("九宫阵最多上阵7只，先下阵一只或换到已占的格子"); return;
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
      if (picked.length >= 7) break;
      if (!picked.includes(o)) picked.push(o);
    }
    picked = picked.slice(0, 7);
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
    showToast(autoMode === "power" ? "✨ 已按战力一键布阵（仅背包精灵）！"
      : autoMode === "counter" ? `🎯 已按克制「${nextStage.name}」敌阵一键布阵！`
      : "⚖️ 已按职业搭配一键布阵：守护/治疗优先，站位对齐！");
  };
  const PRESET_NAMES = ["推图队", "捕捉队", "竞技队"];
  const savePreset = (idx: number) => {
    update((g) => {
      const presets = [...g.presets];
      presets[idx] = { name: PRESET_NAMES[idx]!, team: [...g.team], backpack: [...g.backpack] };
      return { ...g, presets };
    });
    showToast(`💾 已保存「${PRESET_NAMES[idx]}」预设（阵型+背包）`);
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
    showToast(`⚔️ 已切换到「${PRESET_NAMES[idx]}」预设！`);
  };
  const teamChains = teamOwned.filter(Boolean).map((o) => speciesById(o!.speciesId).chainId);
  const profs = teamOwned.filter(Boolean).map((o) => professionOf(speciesById(o!.speciesId).chainId));
  const hints: string[] = [];
  if (!profs.includes("guardian")) hints.push("🛡️ 缺守护（肉盾），后排容易被切");
  if (!profs.includes("healer")) hints.push("💚 缺治疗，续航不足");
  if (profs.filter((x) => x === "guardian").length >= 2) hints.push("🛡️🛡️ 双守护：全队防御 +10%");
  if (profs.includes("healer") && profs.includes("support")) hints.push("💚🎵 治疗+辅助：全队生命 +8%");
  if (profs.includes("summoner")) hints.push("🐺 召唤师在场：召唤物助战承伤");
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
        <h2 className="pt-1 text-[22px] font-bold tracking-[.1em] text-[#f3e7c8]" style={{ textShadow: "0 2px 14px rgba(0,0,0,.75)" }}>九宫布阵 · 上阵 {game.team.filter(Boolean).length}/7</h2>
        <span className="rounded-full px-3 py-1.5 text-sm font-black text-white shadow" style={{ background: "rgba(20,38,92,.88)" }}>总战力 ⚔️ {teamPower} · 🎒 {game.backpack.length}/{effCap(game)}</span>
      </div>
      <p className="mt-1 text-sm font-bold text-[#2b6a4b]">拖拽格子互换站位，或点选站位再点下方背包精灵上阵；点空格从背包选将。只有背包精灵能上阵，仓库精灵先去精灵页入包。</p>

      {/* 敌阵预览并排对比 */}
      {poolEl && (
        <section className="mt-2 rounded-3xl p-3 shadow-lg" style={{ background: "linear-gradient(150deg,rgba(90,26,46,.94),rgba(30,24,60,.94))", border: "1px solid rgba(255,138,128,.7)" }} aria-label="敌阵预览与克制对比">
          <h3 className="text-sm font-black text-[#ffab91]">下一关「{nextStage.name}」敌阵预览 · 推荐战力 {nextStage.recommendPower}（你的 {teamPower}）</h3>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-black text-white">敌方多为</span>
            <ElBadge el={poolEl} small />
            {enemyPool.slice(0, 5).map((sp) => (
              <span key={sp.id} className="flex items-center gap-1 rounded-full bg-white/12 py-0.5 pl-0.5 pr-2 text-[11px] font-black text-white">
                <SpiritArt sp={sp} size={22} />{sp.name}
              </span>
            ))}
          </div>
          <p className="mt-1 text-xs font-black text-[#ffe9a8]">
            带{ELEMENT_IDS.filter((el) => ELEMENTS[el].strong.includes(poolEl)).map((el) => `${ELEMENTS[el].label}系`).join("、")}克制它（伤害×1.5）·
            当前阵容克制 {teamOwned.filter(Boolean).filter((o) => ELEMENTS[speciesById(o!.speciesId).el].strong.includes(poolEl)).length} 只
            {teamOwned.filter(Boolean).some((o) => ELEMENTS[poolEl].strong.includes(speciesById(o!.speciesId).el)) ? ` · 被克 ${teamOwned.filter(Boolean).filter((o) => ELEMENTS[poolEl].strong.includes(speciesById(o!.speciesId).el)).length} 只` : ""}
          </p>
        </section>
      )}
      {(() => {
        const { ready, nearMiss } = comboStatus(teamChains);
        if (ready.length === 0 && nearMiss.length === 0) return null;
        return (
          <section className="mt-2 rounded-3xl p-3 shadow-lg" style={{ background: "linear-gradient(150deg,rgba(74,26,74,.94),rgba(30,24,60,.94))", border: "1px solid rgba(255,158,203,.7)" }} aria-label="合体技凑齐提示">
            <h3 className="text-sm font-black text-[#ffb3d9]">🌀 合体技（双人{COMBO_DUO.length}组 · 三人{COMBO_TRIO.length}组 · 五人{COMBO_FIVE.length}组，共同上阵触发）</h3>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {ready.slice(0, 6).map((def) => (
                <span key={def.id} className="anim-glow rounded-full px-2.5 py-1 text-[11px] font-black text-white shadow" style={{ background: "linear-gradient(90deg,#a83272,#5d3a72)" }}>
                  {def.size === 5 ? "👑" : def.size === 3 ? "🔱" : "🌀"} 已凑齐【{def.name}】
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
        <div className="mt-2 flex flex-wrap gap-1.5" aria-label="职业搭配提示">
          {hints.map((h) => <span key={h} className="rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-black text-[#5b4a8a] shadow-inner">{h}</span>)}
          {activeBonds.map(({ b, count }) => (
            <span key={b.id} className="rounded-full px-2.5 py-1 text-[11px] font-black text-white shadow" style={{ background: "linear-gradient(90deg,#c99b4a,#a67c2e)" }}>{b.icon} {b.name} {count}/{b.chains.length} +{count >= b.chains.length ? 18 : 8}%</span>
          ))}
          {cps.map((cp) => (
            <span key={cp.combo} className="rounded-full px-2.5 py-1 text-[11px] font-black text-white shadow" style={{ background: "linear-gradient(90deg,#7d3a56,#5d3a72)" }}>💞 CP「{cp.title}」合击【{cp.combo}】</span>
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

      {(["前排 · 先承伤", "中排 · 突袭切入", "后排 · 输出治疗"] as const).map((label, row) => (
        <section key={label} className="mt-3" aria-label={label}>
          <h3 className="mb-1.5 text-sm font-black text-[#14506e]">{row === 0 ? "🛡️" : row === 1 ? "🗡️" : "🏹"} {label}</h3>
          <div className="grid grid-cols-3 gap-2">
            {[0, 1, 2].map((col) => {
              const slot = row * 3 + col;
              const o = teamOwned[slot];
              const sp = o ? speciesById(o.speciesId) : null;
              const selected = selectedSlot === slot;
              return (
                <div key={slot}
                  draggable={!!o}
                  onDragStart={() => setDragSlot(slot)}
                  onDragEnd={() => setDragSlot(null)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); if (dragSlot !== null) swapSlots(dragSlot, slot); setDragSlot(null); }}
                  className="relative rounded-3xl p-2 text-center shadow-lg transition"
                  style={{
                    background: sp ? `linear-gradient(180deg,#fffdf4,${ELEMENTS[sp.el].soft})` : "rgba(255,253,244,.75)",
                    border: selected ? "3.5px solid #ff7a2f" : dragSlot === slot ? "3.5px dashed #ffd54f" : "3px solid rgba(255,255,255,.85)",
                    boxShadow: selected ? "0 12px 26px rgba(255,122,47,.45)" : undefined,
                    opacity: dragSlot === slot ? 0.65 : 1,
                  }}>
                  <button type="button" aria-label={o && sp ? `站位${slot + 1}：${sp.name}，点选后换精灵，可拖拽互换` : `空站位${slot + 1}，点选后从背包放精灵`}
                    aria-pressed={selected} onClick={() => setSelectedSlot(slot)} className="block w-full active:scale-95">
                    {o && sp ? (<>
                      <div className="flex justify-center"><SpiritArt sp={sp} size={88} variant="full" /></div>
                      <div className="truncate text-sm font-black text-[#3a2a08]">{sp.name} {(() => { const r2 = PROFESSION_INFO[professionOf(sp.chainId)].row; const ok = r2 === "any" ? slot >= 3 && slot < 6 : r2 === "front" ? slot < 3 : slot >= 6; return ok ? <span className="text-[#2b7a4b]">✓站位</span> : <span className="text-[#d35400]">站位不佳</span>; })()}</div>
                      <div className="mt-0.5 flex items-center justify-center gap-1"><ElBadge el={sp.el} small /><span className="text-[11px] font-black text-[#8a6d1f]">Lv.{o.level}</span></div>
                      <div className="text-[11px] font-black text-[#e8590c]">⚔️ {power(o)} · {PROFESSION_INFO[professionOf(sp.chainId)].icon}{PROFESSION_INFO[professionOf(sp.chainId)].name}</div>
                    </>) : (<>
                      <div className="flex h-[88px] items-center justify-center text-4xl text-[#c9b98d]" aria-hidden>＋</div>
                      <div className="text-sm font-black text-[#a8935f]">空位</div>
                      <div className="text-[11px] font-bold text-[#c9b98d]">点选后从背包选将</div>
                    </>)}
                  </button>
                  {o && (
                    <div className="mt-1.5 flex gap-1">
                      <button type="button" aria-label={`查看${sp!.name}详情`} onClick={() => onDetail(o.uid)}
                        className="flex-1 rounded-full bg-[#ffe9bd] py-1 text-[11px] font-black text-[#b07908] active:scale-95">养成</button>
                      <button type="button" aria-label={`将${sp!.name}下阵`} onClick={() => update((g) => { const team = [...g.team]; team[slot] = null; return { ...g, team }; })}
                        className="flex-1 rounded-full bg-[#f3ecdc] py-1 text-[11px] font-black text-[#8a6d1f] active:scale-95">下阵</button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {/* 一键布阵 + 预设 */}
      <section className="mt-4 rounded-3xl p-3 shadow-lg" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))", border: "1px solid rgba(232,197,120,.6)" }} aria-label="一键布阵与阵型预设">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-black text-[#ffd54f]">一键布阵</span>
          {([["power", "⚔️ 按战力"], ["counter", "🎯 克制敌阵"], ["balanced", "⚖️ 职业搭配"]] as const).map(([mode, label]) => (
            <button key={mode} type="button" aria-label={`一键布阵模式${label}`} aria-pressed={autoMode === mode} onClick={() => setAutoMode(mode)}
              className="rounded-full px-3 py-1.5 text-xs font-black text-white shadow transition active:scale-95"
              style={{ background: autoMode === mode ? "linear-gradient(90deg,#c99b4a,#a67c2e)" : "rgba(13,18,48,.8)", border: "1px solid rgba(232,197,120,.6)" }}>{label}</button>
          ))}
          <button type="button" aria-label="执行一键布阵" onClick={autoTeam} className="btn-primary !px-4 !py-2 text-sm">一键布阵</button>
          <button type="button" aria-label="一键清空阵型" onClick={() => { update((g) => ({ ...g, team: Array(9).fill(null) })); showToast("阵型已清空，从背包重新选将吧。"); }}
            className="btn-soft !px-3 !py-2 text-xs">清空</button>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5" aria-label="阵型预设">
          {PRESET_NAMES.map((name, idx) => (
            <div key={name} className="rounded-2xl bg-white/10 p-2 text-center">
              <div className="text-xs font-black text-white">{["🗺️", "🎯", "🏟️"][idx]} {name}</div>
              <div className="text-[10px] font-bold text-[#c9c2e0]">{game.presets[idx] ? `已存 ${game.presets[idx]!.team.filter(Boolean).length} 只上阵` : "未保存"}</div>
              <div className="mt-1 flex gap-1">
                <button type="button" aria-label={`保存当前阵型为${name}预设`} onClick={() => savePreset(idx)} className="flex-1 rounded-full bg-[#ffe9bd] py-1.5 text-[11px] font-black text-[#b07908] transition active:scale-95">保存</button>
                <button type="button" aria-label={`切换到${name}预设`} onClick={() => loadPreset(idx)} className="flex-1 rounded-full py-1.5 text-[11px] font-black text-white transition active:scale-95" style={{ background: "linear-gradient(90deg,#2f5d43,#3f7d55)" }}>切换</button>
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
            <button key={o.uid} type="button" aria-label={`${sp.name}，Lv.${o.level}，战力${power(o)}${inTeam ? "，已上阵" : "，点此上阵"}`}
              onClick={() => assign(o)}
              className="relative rounded-3xl p-2 text-center shadow transition active:scale-95"
              style={{ background: `linear-gradient(180deg,#fffdf4,${ELEMENTS[sp.el].soft})`, border: inTeam ? "3px solid #58c96b" : "3px solid rgba(255,255,255,.85)" }}>
              {inTeam && <span className="absolute right-1.5 top-1.5 rounded-full bg-[#58c96b] px-1.5 py-0.5 text-[10px] font-black text-white">上阵中</span>}
              <div className="flex justify-center"><SpiritArt sp={sp} size={66} variant="full" /></div>
              <div className="truncate text-[13px] font-black text-[#3a2a08]">{sp.name}</div>
              <div className="text-[11px] font-bold text-[#8a7a55]">Lv.{o.level} · {ELEMENTS[sp.el].label}系 · {PROFESSION_INFO[professionOf(sp.chainId)].name}</div>
              <div className="text-[11px] font-black text-[#e8590c]">⚔️ {power(o)}</div>
            </button>
          );
        })}
      </div>
      {backpackOwned.length === 0 && <p className="py-6 text-center font-black text-[#ffe9a8]">背包是空的，去精灵页从家园仓库放入精灵。</p>}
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
  const [dexLimit, setDexLimit] = useState(120);
  const [whQuery, setWhQuery] = useState("");
  const [whEl, setWhEl] = useState<ElementId | "all">("all");
  const [whProf, setWhProf] = useState<Profession | "all">("all");
  const [whRarity, setWhRarity] = useState(0);
  const [whRegion, setWhRegion] = useState(-1);
  const [whHumanoid, setWhHumanoid] = useState(false);
  const [whSort, setWhSort] = useState<"power" | "level" | "rarity">("power");
  const [whList, setWhList] = useState(false);
  const [batchMode, setBatchMode] = useState(false);
  const [batchSel, setBatchSel] = useState<string[]>([]);
  const power = ownedPower;
  const backpackOwned = game.backpack.map((u) => game.owned.find((o) => o.uid === u)).filter((o): o is Owned => !!o);
  const warehouseOwned = game.owned.filter((o) => !game.backpack.includes(o.uid));
  const dexList = SPECIES.filter((sp) => (dexEl === "all" || sp.el === dexEl) && (dexRarity === 0 || sp.rarity === dexRarity)
    && (dexProf === "all" || professionOf(sp.chainId) === dexProf)
    && (!dexHumanoid || sp.humanoid)
    && (dexRegion === -1 || (dexRegion === 99 ? STAR_CHAIN_IDS.has(sp.chainId) : dexRegion === 98 ? sp.id >= 10000 : sp.habitat === dexRegion && !STAR_CHAIN_IDS.has(sp.chainId) && sp.id < 10000))
    && speciesMatchesQuery(sp, dexQuery));
  const whListFiltered = warehouseOwned.filter((o) => {
    const sp = speciesById(o.speciesId);
    return (whEl === "all" || sp.el === whEl) && (whProf === "all" || professionOf(sp.chainId) === whProf)
      && (whRarity === 0 || sp.rarity === whRarity) && (!whHumanoid || sp.humanoid)
      && (whRegion === -1 || sp.habitat === whRegion)
      && speciesMatchesQuery(sp, whQuery);
  }).sort((a, b) => whSort === "power" ? power(b) - power(a) : whSort === "level" ? b.level - a.level || power(b) - power(a) : speciesById(b.speciesId).rarity - speciesById(a.speciesId).rarity || power(b) - power(a));

  const toBackpack = (uids: string[]) => {
    const room = effCap(game) - game.backpack.length;
    if (room <= 0) { showToast(`🎒 背包已满（${game.backpack.length}/${effCap(game)}），先移回仓库几只或扩容背包。`); return; }
    const take = uids.filter((u) => !game.backpack.includes(u)).slice(0, room);
    if (!take.length) return;
    update((g) => ({ ...g, backpack: [...g.backpack, ...take.filter((u) => !g.backpack.includes(u))].slice(0, effCap(g)) }));
    showToast(`🎒 ${take.length} 只精灵放入背包（${game.backpack.length + take.length}/${effCap(game)}）${uids.length > take.length ? `，背包满了，${uids.length - take.length} 只留在仓库` : ""}`);
    setBatchSel([]);
  };
  const toWarehouse = (o: Owned) => {
    if (game.team.includes(o.uid)) { showToast(`${speciesById(o.speciesId).name} 上阵中，先去布阵下阵再移回仓库。`); return; }
    update((g) => ({ ...g, backpack: g.backpack.filter((u) => u !== o.uid) }));
    showToast(`🏠 ${speciesById(o.speciesId).name} 已移回家园仓库`);
  };
  const toggleLock = (o: Owned) => {
    const locked = game.locked.includes(o.uid);
    update((g) => ({ ...g, locked: locked ? g.locked.filter((u) => u !== o.uid) : [...g.locked, o.uid] }));
    showToast(locked ? `🔓 ${speciesById(o.speciesId).name} 已取消收藏锁定` : `🔒 ${speciesById(o.speciesId).name} 已锁定收藏，不会被批量转化`);
  };
  const convertMany = (uids: string[], label: string) => {
    const targets = game.owned.filter((o) => uids.includes(o.uid) && !game.locked.includes(o.uid) && !game.team.includes(o.uid) && !game.backpack.includes(o.uid));
    if (!targets.length) { showToast("没有可转化的精灵（锁定/上阵/背包中的不会被转化）。"); return; }
    const gain = targets.reduce((a, o) => { const sp = speciesById(o.speciesId); return a + sp.rarity * 3 + sp.stage * 4; }, 0);
    const ids = new Set(targets.map((o) => o.uid));
    update((g) => ({ ...g, owned: g.owned.filter((o) => !ids.has(o.uid)), bag: { ...g.bag, shards: g.bag.shards + gain } }));
    showToast(`♻️ ${label}：转化 ${targets.length} 只，获得 ${gain} 个升星碎片`);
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
    if (!next) { showToast("🎒 背包已扩到最大 15 只。"); return; }
    const cost = next === 12 ? 2000 : 5000;
    if (game.gold < cost) { showToast(`扩容到 ${next} 只需要 ${cost} 金币（现有 ${game.gold}），去关卡/副本刷金币吧。`); return; }
    update((g) => ({ ...g, gold: g.gold - cost, backpackCap: next }));
    showToast(`🎒 背包扩容成功：可携带 ${next} 只精灵！`);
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
        <button type="button" aria-label={`${sp.name}详情，Lv.${o.level}，战力${power(o)}${locked ? "，已锁定收藏" : ""}`}
          onClick={() => batchMode && where === "warehouse"
            ? setBatchSel(selected ? batchSel.filter((u) => u !== o.uid) : [...batchSel, o.uid])
            : onDetail(o.uid)}
          className="block w-full active:scale-95">
          <span className="flex justify-center"><SpiritArt sp={sp} size={70} /></span>
          <span className="block truncate text-[13px] font-black text-[#2b2440]">{locked ? "已锁定 · " : ""}{sp.name}</span>
          <span className="flex flex-wrap items-center justify-center gap-1"><ElBadge el={sp.el} small /><ProfBadge chainId={sp.chainId} small /></span>
          <span className="mt-0.5 block text-[11px] font-bold text-[#8a7a55]">Lv.{o.level}{o.star > 0 ? ` · ${"★".repeat(o.star)}` : ""} · {habitatName(sp)}</span>
          <span className="block text-[11px] font-black text-[#e8590c]">⚔️ {power(o)}</span>
          {batchMode && where === "warehouse" && <span className="mt-0.5 block text-[11px] font-black text-[#ffd54f]">{selected ? "☑ 已选" : "☐ 点选"}</span>}
        </button>
        <div className="mt-1.5 flex gap-1">
          {where === "backpack" ? (
            <button type="button" aria-label={`将${sp.name}移回家园仓库`} disabled={inTeam} onClick={() => toWarehouse(o)}
              className="flex-1 rounded-full bg-[#ffe9bd] py-1.5 text-[11px] font-black text-[#b07908] transition active:scale-95 disabled:opacity-45">
              {inTeam ? "上阵中" : "🏠 移回仓库"}
            </button>
          ) : (
            <button type="button" aria-label={`将${sp.name}放入随身背包`} onClick={() => toBackpack([o.uid])}
              className="flex-1 rounded-full py-1.5 text-[11px] font-black text-white transition active:scale-95"
              style={{ background: "linear-gradient(90deg,#2f5d43,#3f7d55)" }}>放入背包</button>
          )}
          <button type="button" aria-label={`${locked ? "取消锁定" : "锁定收藏"}${sp.name}`} aria-pressed={locked} onClick={() => toggleLock(o)}
            className="rounded-full bg-white/15 px-2.5 py-1.5 text-[11px] font-black text-white transition active:scale-95"><GameIcon name={locked ? "lock" : "unlock"} size={15} /></button>
        </div>
      </div>
    );
  };

  return (
    <div className="anim-slide-up pt-2">
      <div className="grid grid-cols-3 gap-1 rounded-3xl p-1.5 shadow-xl" style={{ background: "rgba(20,38,92,.88)" }} role="tablist" aria-label="精灵页签">
        {([["backpack", `🎒 背包 ${game.backpack.length}/${effCap(game)}`], ["warehouse", `🏠 仓库 ${warehouseOwned.length}`], ["dex", `📖 图鉴 ${game.dexCaught.length}/${SPECIES.length}`]] as const).map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={sub === id} aria-label={label} onClick={() => setSub(id)}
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
                <button type="button" aria-label={`扩容背包到${game.backpackCap === 10 ? 12 : 15}只`} onClick={expandBackpack}
                  className="ml-auto rounded-full px-3 py-1.5 text-xs font-black text-[#3a2a08] shadow transition active:scale-95"
                  style={{ background: "linear-gradient(180deg,#ffe9a8,#ffc93c)" }}>
                  ⬆️ 扩容到 {game.backpackCap === 10 ? 12 : 15}（🪙{game.backpackCap === 10 ? 2000 : 5000}）
                </button>
              )}
            </div>
            <div className="mt-2"><HpBar hp={game.backpack.length} max={game.backpackCap} h={8} /></div>
            {game.backpack.length >= game.backpackCap && <p className="mt-1.5 text-xs font-black text-[#ffb74d]">背包已满：新抓精灵会进家园仓库，想带新精灵先移回仓库几只或扩容。</p>}
          </section>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {backpackOwned.map((o) => spiritCard(o, "backpack"))}
            {Array.from({ length: Math.max(0, game.backpackCap - backpackOwned.length) }).map((_, i) => (
              <button key={`empty-${i}`} type="button" aria-label="背包空位，去家园仓库选精灵放入" onClick={() => setSub("warehouse")}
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
          <section className="mt-3 rounded-[26px] p-3 shadow-2xl gold-frame" style={{ background: "linear-gradient(160deg,rgba(34,40,92,.94),rgba(18,22,56,.96))" }} aria-label="家园仓库">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-black text-[#ffd54f]">家园仓库 {warehouseOwned.length} 只</h2>
              <span className="text-xs font-bold text-[#c9c2e0]">新抓精灵自动来这里 · 背包 {game.backpack.length}/{game.backpackCap}</span>
            </div>
            <div className="mt-2 flex gap-1.5">
              <input value={whQuery} onChange={(e) => setWhQuery(e.target.value)} aria-label="搜索仓库精灵名字" placeholder="搜索精灵名字…"
                className="min-w-0 flex-1 rounded-full px-3.5 py-2 text-sm font-bold text-white outline-none"
                style={{ background: "rgba(13,18,48,.85)", border: "1px solid rgba(232,197,120,.6)" }} />
              <button type="button" aria-label={whList ? "切换到网格视图" : "切换到列表视图"} aria-pressed={whList} onClick={() => setWhList(!whList)}
                className="shrink-0 rounded-full bg-white/15 px-3 py-2 text-xs font-black text-white transition active:scale-95">{whList ? "▦ 网格" : "☰ 列表"}</button>
              <button type="button" aria-label={batchMode ? "退出批量操作" : "进入批量操作"} aria-pressed={batchMode}
                onClick={() => { setBatchMode(!batchMode); setBatchSel([]); }}
                className="shrink-0 rounded-full px-3 py-2 text-xs font-black text-white shadow transition active:scale-95"
                style={{ background: batchMode ? "linear-gradient(90deg,#7d3a56,#5d3a72)" : "rgba(13,18,48,.8)", border: "1px solid rgba(232,197,120,.6)" }}>
                {batchMode ? `批量中(${batchSel.length})` : "☑ 批量"}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5" aria-label="仓库筛选">
              <FilterChip label="全部系" active={whEl === "all"} onClick={() => setWhEl("all")} />
              {ELEMENT_IDS.map((el) => <FilterChip key={el} label={`${ELEMENTS[el].label}系`} active={whEl === el} color={ELEMENTS[el].color} onClick={() => setWhEl(el)} />)}
              <FilterChip label="🧝 类人形" active={whHumanoid} onClick={() => setWhHumanoid(!whHumanoid)} />
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5" aria-label="仓库职业稀有度筛选">
              <FilterChip label="全部职业" active={whProf === "all"} onClick={() => setWhProf("all")} />
              {PROFESSION_IDS.map((prof) => <FilterChip key={prof} label={`${PROFESSION_INFO[prof].icon}${PROFESSION_INFO[prof].name}`} active={whProf === prof} color="#5b4a8a" onClick={() => setWhProf(prof)} />)}
              <FilterChip label="全部稀有度" active={whRarity === 0} onClick={() => setWhRarity(0)} />
              {[2, 3, 4, 5].map((r) => <FilterChip key={r} label={`${RARITY_LABEL[r]}${"★".repeat(r)}`} active={whRarity === r} onClick={() => setWhRarity(r)} />)}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5" aria-label="仓库地区与排序">
              <select value={whRegion} onChange={(e) => setWhRegion(Number(e.target.value))} aria-label="按栖息地区筛选仓库"
                className="rounded-full px-3 py-1.5 text-xs font-black text-white outline-none" style={{ background: "rgba(13,18,48,.85)", border: "1px solid rgba(232,197,120,.6)" }}>
                <option value={-1}>全部地区</option>
                {REGIONS.map((r, ri) => <option key={r.id} value={ri}>{r.name}</option>)}
              </select>
              {([["power", "⚔️ 战力"], ["level", "Lv.等级"], ["rarity", "★ 稀有度"]] as const).map(([mode, label]) => (
                <button key={mode} type="button" aria-label={`仓库按${label}排序`} aria-pressed={whSort === mode} onClick={() => setWhSort(mode)}
                  className="rounded-full px-3 py-1.5 text-xs font-black text-white shadow transition active:scale-95"
                  style={{ background: whSort === mode ? "linear-gradient(90deg,#c99b4a,#a67c2e)" : "rgba(13,18,48,.8)", border: "1px solid rgba(232,197,120,.6)" }}>{label}</button>
              ))}
              <button type="button" aria-label="一键转化仓库重复精灵为升星碎片" onClick={convertDuplicates}
                className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-black text-white transition active:scale-95">转化重复</button>
            </div>
            {batchMode && (
              <div className="mt-2 flex flex-wrap gap-1.5 rounded-2xl bg-black/30 p-2" aria-label="批量操作">
                <span className="w-full text-xs font-black text-[#ffe9a8]">点精灵卡勾选（已选 {batchSel.length} 只），锁定精灵不会被转化：</span>
                <button type="button" aria-label="批量放入背包" disabled={!batchSel.length} onClick={() => toBackpack(batchSel)} className="btn-soft !py-2 text-xs disabled:opacity-45">批量入背包</button>
                <button type="button" aria-label="批量转化选中精灵为碎片" disabled={!batchSel.length} onClick={() => convertMany(batchSel, "批量转化")} className="btn-soft !py-2 text-xs disabled:opacity-45">批量转化碎片</button>
                <button type="button" aria-label="全选当前筛选的仓库精灵" onClick={() => setBatchSel(whListFiltered.map((o) => o.uid))} className="btn-soft !py-2 text-xs">全选筛选结果</button>
                <button type="button" aria-label="清空批量选择" onClick={() => setBatchSel([])} className="btn-soft !py-2 text-xs">清空选择</button>
              </div>
            )}
            <p className="mt-2 text-center text-xs font-bold text-[#c9c2e0]">显示 {whListFiltered.length}/{warehouseOwned.length} 只</p>
          </section>
          {whListFiltered.length === 0 ? (
            <p className="py-10 text-center font-black text-[#ffe9a8]" style={{ textShadow: "0 1px 6px rgba(0,0,0,.7)" }}>
              {warehouseOwned.length === 0 ? "🏠 仓库是空的，精灵都在背包里。去地图抓新精灵吧！" : "这个筛选下仓库里没有精灵，换个条件看看。"}
            </p>
          ) : whList ? (
            <div className="mt-2 space-y-1.5">
              {whListFiltered.map((o) => {
                const sp = speciesById(o.speciesId);
                const locked = game.locked.includes(o.uid);
                return (
                  <div key={o.uid} className="flex items-center gap-2 rounded-3xl p-2 shadow" style={{ background: "linear-gradient(165deg,rgba(38,44,102,.96),rgba(16,20,52,.96))", border: `1px solid ${ELEMENTS[sp.el].color}88` }}>
                    <button type="button" aria-label={`${sp.name}详情`} onClick={() => onDetail(o.uid)} className="flex min-w-0 flex-1 items-center gap-2 text-left active:scale-[.98]">
                      <SpiritArt sp={sp} size={48} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-black text-white">{locked ? "已锁定 · " : ""}{sp.name} <span className="text-[#ffd166]">Lv.{o.level}</span></span>
                        <span className="block text-[11px] font-bold text-[#c9c2e0]">{ELEMENTS[sp.el].label}系 · {PROFESSION_INFO[professionOf(sp.chainId)].name} · {RARITY_LABEL[sp.rarity]} · {habitatName(sp)}</span>
                      </span>
                      <span className="shrink-0 text-sm font-black text-[#e8590c]">⚔️ {power(o)}</span>
                    </button>
                    <button type="button" aria-label={`将${sp.name}放入背包`} onClick={() => toBackpack([o.uid])}
                      className="shrink-0 rounded-full px-3 py-2 text-xs font-black text-white transition active:scale-95" style={{ background: "linear-gradient(90deg,#2f5d43,#3f7d55)" }}>入包</button>
                    <button type="button" aria-label={`${locked ? "取消锁定" : "锁定收藏"}${sp.name}`} onClick={() => toggleLock(o)}
                      className="shrink-0 rounded-full bg-white/15 px-2.5 py-2 text-xs transition active:scale-95"><GameIcon name={locked ? "lock" : "unlock"} size={15} /></button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {whListFiltered.map((o) => spiritCard(o, "warehouse"))}
            </div>
          )}
        </>
      )}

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
                  <button key={goal} type="button" disabled={!reached || claimed} aria-label={`图鉴里程碑${goal}只称号${title}${claimed ? "已领取" : reached ? "可领取" : "未达成"}`}
                    onClick={() => { update((g) => ({ ...g, dexMilestones: [...g.dexMilestones, id],
                      gold: g.gold + (goal === 50 ? 1000 : 0), gems: g.gems + (goal === 200 ? 300 : goal === 1000 ? 300 : goal === 2000 ? 600 : goal === SPECIES.length ? 2000 : 0),
                      bag: { ...g.bag, legendBall: g.bag.legendBall + (goal === 100 ? 1 : goal === 500 ? 2 : goal === 1000 ? 2 : 0), stone: g.bag.stone + (goal === 500 ? 2 : goal === 2000 ? 3 : 0) } }));
                      showToast(`🏆 称号「${title}」达成！${reward}`); }}
                    className="btn-soft !px-2.5 !py-1.5 text-xs disabled:opacity-50">
                    {claimed ? "✓" : reached ? "可领取" : "未达成"} {goal}只 · {title}（{reward}）
                  </button>
                );
              })}
            </div>
          </section>
          <div className="mt-3 flex flex-wrap gap-1.5" aria-label="按系别筛选">
            <FilterChip label="全部系" active={dexEl === "all"} onClick={() => setDexEl("all")} />
            {ELEMENT_IDS.map((el) => <FilterChip key={el} label={`${ELEMENTS[el].label}系`} active={dexEl === el} color={ELEMENTS[el].color} onClick={() => setDexEl(el)} />)}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5" aria-label="按稀有度筛选">
            <FilterChip label="全部稀有度" active={dexRarity === 0} onClick={() => setDexRarity(0)} />
            {[2, 3, 4, 5].map((r) => <FilterChip key={r} label={`${RARITY_LABEL[r]} ${"★".repeat(r)}`} active={dexRarity === r} onClick={() => setDexRarity(r)} />)}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5" aria-label="按职业筛选">
            <FilterChip label="全部职业" active={dexProf === "all"} onClick={() => setDexProf("all")} />
            {PROFESSION_IDS.map((prof) => <FilterChip key={prof} label={`${PROFESSION_INFO[prof].icon} ${PROFESSION_INFO[prof].name}`} active={dexProf === prof} color="#5b4a8a" onClick={() => setDexProf(prof)} />)}
          </div>
          <div className="mt-2 flex gap-1.5">
            <input value={dexQuery} onChange={(e) => { setDexQuery(e.target.value); setDexLimit(120); }} aria-label="搜索精灵名字"
              placeholder="搜索精灵名字…" className="min-w-0 flex-1 rounded-full px-4 py-2 text-sm font-bold text-white outline-none"
              style={{ background: "rgba(20,38,92,.9)", border: "1px solid rgba(232,197,120,.6)" }} />
            <button type="button" aria-label="只看类人形精灵" aria-pressed={dexHumanoid} onClick={() => { setDexHumanoid(!dexHumanoid); setDexLimit(120); }}
              className="shrink-0 rounded-full px-3 py-2 text-xs font-black text-white shadow transition active:scale-95"
              style={{ background: dexHumanoid ? "linear-gradient(90deg,#7d3a56,#5d3a72)" : "rgba(20,38,92,.88)", border: "1px solid rgba(232,197,120,.6)" }}>
              🧝 类人形
            </button>
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5" aria-label="按地区筛选">
            <FilterChip label="全部地区" active={dexRegion === -1} onClick={() => { setDexRegion(-1); setDexLimit(120); }} />
            {REGIONS.map((r, ri) => <FilterChip key={r.id} label={r.name} active={dexRegion === ri} onClick={() => { setDexRegion(ri); setDexLimit(120); }} />)}
            <FilterChip label="🌟 明星圣殿" active={dexRegion === 99} onClick={() => { setDexRegion(99); setDexLimit(120); }} />
            <FilterChip label={`🧬 合体精灵 ${FUSION_RECIPES.length}`} active={dexRegion === 98} onClick={() => { setDexRegion(98); setDexLimit(120); }} />
          </div>
          <p className="mt-2 text-center text-xs font-bold text-[#ffe9a8]" style={{ textShadow: "0 1px 6px rgba(0,0,0,.7)" }}>显示 {Math.min(dexLimit, dexList.length)}/{dexList.length} 只 · 点任意精灵看进化链/故事/栖息地，栖息地可在地图定位</p>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {dexList.slice(0, dexLimit).map((sp) => {
              const caught = game.dexCaught.includes(sp.id);
              const seen = game.dexSeen.includes(sp.id);
              return (
                <button key={sp.id} type="button" aria-label={`图鉴${sp.name}${caught ? "，已收集" : seen ? "，已遇见未捕捉" : "，未遇见"}`}
                  onClick={() => onDex(sp.id)}
                  className="relative rounded-3xl p-2 text-center shadow transition active:scale-95"
                  style={{ background: "linear-gradient(165deg,rgba(38,44,102,.96),rgba(16,20,52,.96))", border: `1px solid ${caught ? ELEMENTS[sp.el].color : "rgba(232,197,120,.4)"}`, boxShadow: caught ? `0 10px 24px rgba(0,0,0,.45), 0 0 14px ${ELEMENTS[sp.el].color}55` : "0 8px 20px rgba(0,0,0,.4)" }}>
                  <span className="absolute left-1.5 top-1.5 text-[10px] font-black text-[#b8a888]">#{String(sp.id).padStart(3, "0")}</span>
                  {sp.superForm && <span className="absolute right-1.5 top-1.5 rounded-full bg-gradient-to-r from-[#ff8a65] to-[#ba68c8] px-1.5 py-0.5 text-[10px] font-black text-white">{sp.id >= 10000 ? "合体" : sp.stageLabel === "究极形态" ? "究极" : "超级"}</span>}
                  {game.shinyDex.includes(sp.id) && <span className="absolute bottom-1.5 right-1.5 text-[11px]" title="已收集异色">✨异色</span>}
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
          {dexList.length > dexLimit && (
            <button type="button" aria-label="显示更多图鉴精灵" onClick={() => setDexLimit(dexLimit + 180)}
              className="btn-primary mx-auto mt-3 block">显示更多（还剩 {dexList.length - dexLimit} 只）</button>
          )}
          {dexList.length === 0 && <p className="py-10 text-center font-black text-[#ffe9a8]">这个筛选下没有精灵，换个条件看看。</p>}
        </>
      )}
    </div>
  );
}

function FilterChip({ label, active, color, onClick }: { label: string; active: boolean; color?: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={`筛选${label}`} aria-pressed={active} onClick={onClick}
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
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center" role="dialog" aria-modal="true" aria-label={`${sp.name}进化链`}>
      <div className="anim-slide-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] p-5 pb-safe sm:rounded-[28px]" style={panelStyle}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-[#2b2440]">{sp.id >= 10000 ? `🧬 合体精灵 · ${sp.name}` : `${ELEMENTS[sp.el].label}系进化链 · ${PROFESSION_INFO[professionOf(sp.chainId)].name}`}</h2>
          <button type="button" aria-label="关闭进化链" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3ecdc] text-lg font-black text-[#8a7a55] active:scale-95">✕</button>
        </div>
        <p className="mt-1 text-xs font-bold text-[#8a7a55]">{sp.id >= 10000 ? `${fusionRecipeOfSpecies(sp.id)?.size === 3 ? "三" : "双"}精灵合体诞生 · 独立立绘 · 合体祭坛配方可查` : `本链共 ${chain.length} 阶段${STAGE_ART_CHAINS.has(sp.chainId) ? " · 每阶段独立立绘" : " · 阶段立绘分批补图中（暂共用一图）"}`}</p>
        <div className={`mt-2 grid gap-1.5 ${chain.length <= 2 ? "grid-cols-2" : chain.length === 3 ? "grid-cols-3" : chain.length === 4 ? "grid-cols-2" : "grid-cols-3"}`}>
          {chain.map((c) => {
            const caught = game.dexCaught.includes(c.id);
            const seen = game.dexSeen.includes(c.id);
            const st = statsAt(c, 50);
            const stageIcon = c.stageLabel === "幼年期" ? "🌱" : c.stageLabel === "成长期" ? "🌿" : c.stageLabel === "超级进化" ? "🌟" : c.stageLabel === "究极形态" ? "👑" : "⚔️";
            return (
              <div key={c.id} className="relative rounded-3xl p-2 text-center shadow-inner" style={{ background: "linear-gradient(165deg,rgba(44,50,112,.95),rgba(18,22,56,.95))", border: c.id === speciesId ? `3px solid ${ELEMENTS[c.el].color}` : "3px solid rgba(232,197,120,.35)" }}>
                <div className="flex justify-center" style={{ opacity: caught ? 1 : seen ? 0.8 : 1, filter: caught ? undefined : seen ? "grayscale(.45)" : undefined }}>
                  <SpiritArt sp={c} size={chain.length <= 3 ? (c.isFinal ? 92 : 78) : 72} variant="full" silhouette={!caught && !seen} />
                </div>
                <div className="text-[13px] font-black leading-tight text-[#2b2440]">{caught || seen ? (c.superForm ? titledName(c) : c.name) : "？？？"}</div>
                <div className="text-[10px] font-black" style={{ color: c.superForm ? "#c2185b" : "#8a7a55" }}>{stageIcon} {c.stageLabel}</div>
                <Stars n={c.rarity} />
                <div className="mt-1 text-[10px] font-bold leading-relaxed text-[#6f6a85]">
                  满级战力 {powerOf(c, 50)}<br />生命 {st.maxHp} · 攻击 {st.atk}<br />防御 {st.def} · 速度 {st.spd}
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
            return <p className="mt-2 text-xs font-black text-[#8e44ad]">{b.icon} 羁绊组「{b.name}」成员 {got}/{b.chains.length} 已收集 · 同组上阵属性加成</p>; })()}
        </div>
        <div className="mt-3 space-y-1.5">
          {sp.skills.map((skill, i) => (
            <div key={skill} className="flex items-center gap-2 rounded-2xl bg-white/70 px-3 py-2 shadow-inner">
              <span className="text-lg" aria-hidden>{["💥", "🔥", "🌟"][i]}</span>
              <span className="flex-1 text-sm font-black text-[#2b2440]">【{skill}】<span className="ml-1 text-xs font-bold text-[#6f6a85]">{i === 0 ? "普通攻击" : i === 1 ? MECHANIC_INFO[mechanicOf(sp.chainId)].active : sp.superForm ? "超级专属超杀技 · 全体大伤害" : "大招 · 蓄满气势释放"}</span></span>
              <span className="shrink-0 text-xs font-bold text-[#8a7a55]">{["初始解锁", "Lv.10 解锁", sp.superForm ? "超杀技" : "蓄能释放"][i]}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 rounded-2xl bg-[#f3e5f5] px-4 py-2.5 text-sm font-bold text-[#6a1b9a]">
          🧬 专属特性【{MECHANIC_INFO[mechanicOf(sp.chainId)].name}】：{MECHANIC_INFO[mechanicOf(sp.chainId)].passive}
        </div>
        {(() => { const hero = heroSkillOf(sp.chainId); if (!hero) return (
          <div className="mt-2 rounded-2xl bg-[#f3ecdc] px-4 py-2.5 text-sm font-bold text-[#8a7a55]">英雄技：史诗/传说稀有度与明星精灵超级进化后解锁，本精灵暂无。</div> );
          return (
          <div className="mt-2 rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-lg" style={{ background: "linear-gradient(150deg,#6a4a08,#3a2a08)", border: "1px solid #ffd54f" }}>
            👑 英雄技【{hero.name}】{hero.isStar ? " · 明星专属" : ""}（超级进化解锁）<br />
            <span className="text-[#ffe9a8]">触发条件：{hero.condLabel}</span><br />
            基础效果：{hero.baseDesc}<br />
            领袖效果：{hero.leaderDesc}
          </div> ); })()}
        {(() => { const recipe = fusionRecipeOfSpecies(sp.id); if (!recipe) return null;
          const members = recipe.members.map((c) => SPECIES.find((x) => x.chainId === c && x.isFinal)!);
          return (
            <div className="mt-3 rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-lg" style={{ background: "linear-gradient(150deg,#4a1a6e,#241040)", border: "1px solid #ba68c8" }}>
              🧬 合体配方（{recipe.size === 3 ? "三精灵合体" : "双精灵合体"}）：{members.map((m) => m.name).join(" ＋ ")} → {sp.name}<br />
              <span className="text-[#e1bee7]">材料需终局形态 + Lv.{recipe.levelNeed} + 进化石×{recipe.stoneCost}，在城镇「合体祭坛」合体（消耗材料精灵）。</span>
            </div> ); })()}
        {combosOfChain(sp.chainId).length > 0 && (
          <div className="mt-3 rounded-2xl px-4 py-3 text-sm font-bold text-white shadow-lg" style={{ background: "linear-gradient(150deg,#6e1a4a,#2c1030)", border: "1px solid #ff9ecb" }}>
            🌀 参与合体技（共同上阵触发）：
            <div className="mt-1.5 space-y-1">
              {combosOfChain(sp.chainId).slice(0, 8).map((def) => (
                <div key={def.id} className="text-[13px] text-[#ffd3e4]">
                  {def.size === 5 ? "👑 五人" : def.size === 3 ? "🔱 三人" : "🌀 双人"}【{def.name}】搭档：{def.chains!.filter((c) => c !== sp.chainId).map((c) => SPECIES.find((x) => x.chainId === c && x.isFinal)?.name).join("、")}（气势各满{def.charge}）
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="mt-3 rounded-2xl bg-[#e6f9e0] px-4 py-3 text-sm font-bold text-[#2b5a3b]">
          📍 获得方式（难度{"★".repeat(sp.rarity >= 5 ? (STAR_CHAINS.includes(sp.chainId) ? 5 : 5) : sp.rarity)}）：{sp.id >= 10000 ? `合体精灵：集齐配方材料（终局形态+Lv.${fusionRecipeOfSpecies(sp.id)?.levelNeed}+进化石×${fusionRecipeOfSpecies(sp.id)?.stoneCost}），在城镇「合体祭坛」合体诞生（野外遇不到）` : sp.stage > 0 && (sp.superForm || sp.isFinal) ? `由${chain[sp.stage - 1]!.name}在 Lv.${chain[sp.stage - 1]!.evoLevel} ${sp.superForm ? "使用进化石" : ""}进化为${sp.stageLabel}（野外遇不到）` + (sp.isFinal && BRANCH_CHAINS.includes(sp.chainId) ? "；本链可分支进化（A原系 / B异化转系）" : "") : STAR_CHAINS.includes(sp.chainId) ? "明星殿堂专属挑战（三档逐级，明星最难），战胜守护者赢得幼年形态，再逐阶进化（野外遇不到）" : sp.rarity >= 5 ? `传说：不在普通野外出现。在「${habitatName(sp)}」打Boss/连锁探索集齐${LEGEND_SHARDS_NEED}枚传说碎片召唤传说试炼，打赢收服幼年形态后逐阶进化；连锁≥15时野外0.5%偶遇（捕捉率极低，失败可能逃跑留线索）` : sp.rarity === 4 ? `史诗：主要靠「${habitatName(sp)}」Boss/副本与低概率野外遇敌，捕捉基础率25%，打残血+上状态+高级球` : sp.stage === 1 ? `在「${habitatName(sp)}」稀有出现可捕捉，或由${chain[0]!.name} Lv.${chain[0]!.evoLevel} 进化` : `在「${habitatName(sp)}」野外战斗胜利后捕捉`}
          <br />稀有度：{RARITY_LABEL[sp.rarity]} {"★".repeat(sp.rarity)} · {sp.humanoid ? "类人形 · " : ""}{game.dexCaught.includes(sp.id) ? "✓ 已收集" : "尚未收集"}
          <br />栖息地：{habitatName(sp)}
          {sp.id < 10000 && <button type="button" aria-label={STAR_CHAINS.includes(sp.chainId) ? "前往明星圣殿挑战" : `前往栖息地${habitatName(sp)}`}
            onClick={() => onGoHabitat(STAR_CHAINS.includes(sp.chainId) ? null : sp.habitat)}
            className="mt-2 block w-full rounded-full py-2 text-sm font-black text-white transition active:scale-95"
            style={{ background: "linear-gradient(90deg,#2f5d43,#3f7d55)", boxShadow: "0 8px 20px rgba(3,5,20,.4)" }}>
            🗺️ 前往{STAR_CHAINS.includes(sp.chainId) ? "明星圣殿" : `栖息地「${habitatName(sp)}」`} →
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
    if (owned.level >= 50) { showToast(`${sp.name} 已经满级 Lv.50 了！`); return; }
    const res = gainExp(owned, 70);
    update((g) => ({ ...g, bag: { ...g.bag, candy: g.bag.candy - 1 }, owned: g.owned.map((o) => o.uid === owned.uid ? res.owned : o) }));
    showToast(res.leveled > 0 ? `🎉 ${sp.name} 升到 Lv.${res.owned.level}！战力 ${powerOf(sp, res.owned.level, owned.star)}` : `${sp.name} 获得 70 经验（${res.owned.exp}/${expNeedFor(owned, res.owned.level)}）`);
  };
  const starUp = () => {
    if (owned.star >= 5) { showToast(`${sp.name} 已经 5 星满星了！`); return; }
    if (game.bag.shards < starCost) { showToast(`升星需要 ${starCost} 个碎片（现有 ${game.bag.shards}）。把重复精灵转化成碎片吧！`); return; }
    update((g) => ({ ...g, bag: { ...g.bag, shards: g.bag.shards - starCost }, owned: g.owned.map((o) => o.uid === owned.uid ? { ...o, star: o.star + 1 } : o) }));
    showToast(`⭐ ${sp.name} 升到 ${owned.star + 1} 星！战力 ${power} → ${powerOf(sp, owned.level, owned.star + 1)}`);
  };
  const inBackpack = game.backpack.includes(owned.uid);
  const isLocked = game.locked.includes(owned.uid);
  const convert = () => {
    if (inTeam) { showToast("上阵中的精灵不能转化，先去布阵下阵。"); return; }
    if (isLocked) { showToast("🔒 已锁定收藏的精灵不能转化，先取消锁定。"); return; }
    if (inBackpack) { showToast("🎒 背包中的精灵不能转化，先移回家园仓库。"); return; }
    const gain = sp.rarity * 3 + sp.stage * 4;
    update((g) => ({ ...g, owned: g.owned.filter((o) => o.uid !== owned.uid), bag: { ...g.bag, shards: g.bag.shards + gain } }));
    showToast(`${sp.name} 转化成了 ${gain} 个升星碎片 ✨`);
    onClose();
  };
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center" role="dialog" aria-modal="true" aria-label={`${sp.name}养成`}>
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
              <span className="text-[11px] font-bold text-[#8a7a55]">{owned.level >= 50 ? "MAX" : `${owned.exp}/${expNeedFor(owned, owned.level)}`}</span>
            </div>
            <div className="mt-1.5 text-lg font-black text-[#e8590c]">战力 {power}</div>
            {isStar && <div className="mt-0.5 text-xs font-black text-[#b07908]">🌟 {STAR_TIER_NAME[starTierOf(sp.chainId)]}明星 · 成长难度：极难（升级经验×2、升星/灵纹消耗×2、进化需好感+专属试炼；养满对标传奇上位）</div>}
            <div className="mt-0.5 text-xs font-black text-[#6a1b9a]">性格【{natureOf(owned).name}】{natureOf(owned).desc} · 个体值 {owned.iv ?? 15}/31（{ivGrade(owned.iv ?? 15)}）{owned.branch === "B" ? ` · 异化分支·${ELEMENTS[branchElOf(owned)].label}系` : owned.branch === "A" ? " · 原生分支" : ""}{owned.fusion !== undefined ? " · 融合体+25%" : ""}{owned.shiny ? " · ✨异色" : ""}</div>
          </div>
          <button type="button" aria-label="关闭精灵详情" onClick={onClose} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f3ecdc] text-lg font-black text-[#8a7a55] active:scale-95">✕</button>
        </div>


        <div className="mt-3 rounded-3xl bg-white/70 p-3 shadow-inner">
          <div className="flex items-center justify-between text-sm font-black">
            <span>好感度 {owned.affection}/100{owned.affection >= 60 ? " · 称号「形影不离」" : owned.affection >= 30 ? " · 故事后续已解锁" : ""}</span>
            <span className="text-[#e8c578]">礼物×{game.bag.gift}</span>
          </div>
          <div className="mt-1 h-3 overflow-hidden rounded-full bg-black/40"><div className="h-full rounded-full" style={{ width: `${owned.affection}%`, background: "linear-gradient(90deg,#b06a84,#8c4a63)" }} /></div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className="btn-soft" disabled={game.bag.gift <= 0} onClick={() => { update((g) => ({ ...g, bag: { ...g.bag, gift: g.bag.gift - 1 }, owned: g.owned.map((o) => o.uid === owned.uid ? { ...o, affection: Math.min(100, o.affection + 10) } : o) })); showToast(`🎁 ${sp.name}开心地收下了礼物，好感+10`); }}>送礼物（好感+10）</button>
            <button type="button" className="btn-soft" onClick={() => { update((g) => ({ ...g, followUid: owned.uid })); showToast(`🐾 ${sp.name}开始跟随你，在主页陪伴展示`); }}>{game.followUid === owned.uid ? "🐾 跟随中" : "🐾 设为跟随"}</button>
          </div>
          {owned.affection >= 30 && <p className="mt-2 rounded-2xl bg-[#fff0f6] px-3 py-2 text-sm leading-6">故事后续：成为伙伴后，{sp.name}把最信任的位置留给了你。夜里它靠在你身边，讲起故乡的风和月亮——那些没写进图鉴的话，只说给你一个人听。</p>}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {([["atk", "⚔️ 力量天赋", "攻击+12%"], ["def", "🛡 坚韧天赋", "防御+14%"], ["spd", "💨 疾风天赋", "速度+15%"]] as const).map(([t, label, desc]) => (
              <button key={t} type="button" className={owned.talent === t ? "btn-primary !px-2 text-sm" : "btn-soft !px-2 text-sm"}
                onClick={() => { update((g) => ({ ...g, owned: g.owned.map((o) => o.uid === owned.uid ? { ...o, talent: t } : o) })); showToast(`🌟 ${sp.name}觉醒${label}（${desc}）`); }}>
                {label}<br /><span className="text-xs opacity-80">{desc}</span>
              </button>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="font-black">灵纹 Lv.{owned.rune}/5 · 全属性+{owned.rune * 4}%</span>
            <button type="button" className="btn-soft" disabled={owned.rune >= 5 || game.bag.shards < (isStar ? 6 : 3)}
              onClick={() => { const cost = isStar ? 6 : 3; update((g) => ({ ...g, bag: { ...g.bag, shards: g.bag.shards - cost }, owned: g.owned.map((o) => o.uid === owned.uid ? { ...o, rune: o.rune + 1 } : o) })); showToast("🔮 灵纹强化成功，战力提升！"); }}>强化（{isStar ? 6 : 3}碎片）</button>
            <button type="button" className="btn-soft" onClick={() => {
              const refundShards = owned.star * 5 + owned.rune * 3;
              const refundCandy = Math.max(0, Math.floor((owned.level - 5) / 2));
              update((g) => ({ ...g, bag: { ...g.bag, shards: g.bag.shards + refundShards, candy: g.bag.candy + refundCandy }, owned: g.owned.map((o) => o.uid === owned.uid ? { ...o, level: 5, exp: 0, star: 0, talent: null, rune: 0 } : o) }));
              showToast(`♻️ 已重置${sp.name}：回收${refundShards}碎片、${refundCandy}糖果`);
            }}>一键重置回收</button>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 text-center">
          {[[`❤️ ${st.maxHp}`, "生命"], [`⚔️ ${st.atk}`, "攻击"], [`🛡️ ${st.def}`, "防御"], [`💨 ${st.spd}`, "速度"]].map(([v, l]) => (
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
            return <p className="mt-2 text-xs font-black text-[#8e44ad]">{b.icon} 羁绊组「{b.name}」成员 {got}/{b.chains.length} 已收集 · 同组上阵属性加成</p>; })()}
        </div>

        <p className="mt-3 rounded-2xl bg-[#ede7f6] px-3 py-2 text-xs font-black leading-5 text-[#4527a0]">
          🧬 特性【{MECHANIC_INFO[mechanicOf(sp.chainId)].name}】：{MECHANIC_INFO[mechanicOf(sp.chainId)].passive}（战斗中真实生效）
        </p>
        <div className="mt-3 space-y-1.5">
          {sp.skills.map((skill, i) => {
            const unlocked = i === 0 || (i === 1 && owned.level >= 10) || i === 2;
            return (
              <div key={skill} className="flex items-center gap-2 rounded-2xl px-3 py-2 shadow-inner" style={{ background: unlocked ? "#fff" : "#f3ecdc", opacity: unlocked ? 1 : 0.65 }}>
                <span className="text-lg" aria-hidden>{["💥", "🔥", "🌟"][i]}</span>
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
                <div className="text-sm font-black text-[#2b2440]">{speciesById(sp.evolvesTo).superForm ? "🌟" : "✨"} 进化为{speciesById(sp.evolvesTo).stageLabel} → {speciesById(sp.evolvesTo).name}</div>
                <div className="text-xs font-bold text-[#6f6a85]">
                  条件：Lv.{sp.evoLevel}{speciesById(sp.evolvesTo).superForm ? ` + 进化石 ×1（现有 ${game.bag.stone}）` : ""}{isStar ? ` + 好感 ≥${[0, 40, 55, 70, 85][speciesById(sp.evolvesTo).stage]}（当前 ${owned.affection}）+ 专属试炼${game.evoTrial.includes(`${sp.chainId}-${sp.stage}`) ? " ✓已通过" : "（未通过）"}` : ""} · 战力 {power} → {powerOf(speciesById(sp.evolvesTo), owned.level, owned.star)}
                </div>
              </div>
            </div>
            {isStar && !game.evoTrial.includes(`${sp.chainId}-${sp.stage}`) && (
              <button type="button" aria-label={`挑战${sp.name}明星进化试炼`}
                onClick={() => onBattle({ id: `evotrial-${sp.chainId}-${sp.stage}`, region: REGIONS[16]!, regionIndex: 16, index: 2, globalIndex: 99, name: `明星进化试炼 · ${sp.name}`, isBoss: true, level: (sp.evoLevel ?? 16) + 4, teamSize: 4, energy: 0, recommendPower: ((sp.evoLevel ?? 16) + 4) * 4 * 22,
                  poolIds: [sp.chainId * 3 + 3, ...SPECIES.filter((x) => x.stage === 1 && x.el === sp.el && x.rarity >= 3 && !STAR_CHAIN_IDS.has(x.chainId)).slice(0, 3).map((x) => x.id)] })}
                className="mt-2 w-full rounded-2xl py-2.5 text-sm font-black text-white transition active:scale-95"
                style={{ background: "linear-gradient(90deg,#5e35b1,#00838f)", boxShadow: "0 4px 0 rgba(60,30,120,.5)" }}>
                🌟 明星进化试炼（Lv.{sp.evoLevel + 4} · 打赢解锁进化）
              </button>
            )}
            {speciesById(sp.evolvesTo).isFinal && BRANCH_CHAINS.includes(sp.chainId) && owned.level >= sp.evoLevel ? (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button type="button" aria-label={`分支A原生超级进化${sp.name}`} onClick={() => onEvolve("A")} className="rounded-2xl py-3 text-sm font-black text-white transition active:scale-95" style={{ background: "linear-gradient(90deg,#9c6a4a,#6d4a86)" }}>
                  🌟 分支A · 原生<br /><span className="text-xs opacity-85">{ELEMENTS[sp.el].label}系 · 均衡成长</span>
                </button>
                <button type="button" aria-label={`分支B异化超级进化${sp.name}`} onClick={() => onEvolve("B")} className="rounded-2xl py-3 text-sm font-black text-white transition active:scale-95" style={{ background: "linear-gradient(90deg,#55497d,#9c4a68)" }}>
                  🌀 分支B · 异化<br /><span className="text-xs opacity-85">转{ELEMENTS[ELEMENT_IDS[(ELEMENT_IDS.indexOf(sp.el) + 1) % ELEMENT_IDS.length]!].label}系 · 攻速+8% 防-5%</span>
                </button>
              </div>
            ) : (
            <button type="button" aria-label={`进化${sp.name}为${speciesById(sp.evolvesTo).stageLabel}`}
              onClick={() => onEvolve()} disabled={owned.level < sp.evoLevel}
              className="anim-glow mt-2 w-full rounded-2xl py-3 text-base font-black text-white transition active:scale-95 disabled:opacity-45"
              style={{ background: "linear-gradient(90deg,#9c6a4a,#6d4a86)", boxShadow: "0 8px 20px rgba(3,5,20,.4)" }}>
              {owned.level >= sp.evoLevel ? `${speciesById(sp.evolvesTo).superForm ? "🌟" : "✨"} 进化为${speciesById(sp.evolvesTo).stageLabel}！` : `还差 ${sp.evoLevel - owned.level} 级`}
            </button>
            )}
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          <BigButton color="#58c96b" ariaLabel={`喂${sp.name}经验糖果`} onClick={feed}>喂糖果 (×{game.bag.candy})</BigButton>
          <BigButton color="#f5a301" ariaLabel={`给${sp.name}升星`} onClick={starUp}>升星 ({game.bag.shards}/{starCost}碎片)</BigButton>
          {inTeam
            ? <BigButton color="#2fb9e8" ariaLabel="去布阵调整" onClick={goTeam}>已上阵 · 去布阵</BigButton>
            : inBackpack
            ? <BigButton color="#2fb9e8" ariaLabel={`将${sp.name}加入阵容`} onClick={() => {
                if (game.team.filter(Boolean).length >= 7 || !game.team.includes(null)) { showToast("九宫阵已上阵 7 只，去布阵页替换吧！"); goTeam(); return; }
                update((g) => { const team = [...g.team]; team[team.indexOf(null)] = owned.uid; return { ...g, team }; });
                showToast(`${sp.name} 加入阵容！`);
              }}>加入阵容</BigButton>
            : <BigButton color="#2e9e5b" ariaLabel={`将${sp.name}从仓库放入背包`} onClick={() => {
                if (game.backpack.length >= game.backpackCap) { showToast(`🎒 背包已满（${game.backpack.length}/${effCap(game)}），先移回仓库几只或扩容。`); return; }
                update((g) => ({ ...g, backpack: [...g.backpack, owned.uid] }));
                showToast(`🎒 ${sp.name} 已放入背包，可以上阵了！`);
              }}>放入背包（{game.backpack.length}/{game.backpackCap}）</BigButton>}
          <BigButton color="#9aa3b8" ariaLabel={`将${sp.name}转化成碎片`} onClick={convert}>转化碎片</BigButton>
          <BigButton color="#5b4a8a" ariaLabel={`${isLocked ? "取消锁定" : "锁定收藏"}${sp.name}`} onClick={() => {
            update((g) => ({ ...g, locked: isLocked ? g.locked.filter((u) => u !== owned.uid) : [...g.locked, owned.uid] }));
            showToast(isLocked ? `🔓 ${sp.name} 已取消锁定` : `🔒 ${sp.name} 已锁定收藏`);
          }}>{isLocked ? "🔒 已锁定收藏" : "🔓 锁定收藏"}</BigButton>
          {inBackpack && !inTeam && (
            <BigButton color="#b07908" ariaLabel={`将${sp.name}移回家园仓库`} onClick={() => {
              update((g) => ({ ...g, backpack: g.backpack.filter((u) => u !== owned.uid) }));
              showToast(`🏠 ${sp.name} 已移回家园仓库`);
            }}>移回仓库</BigButton>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 城镇：任务/商店/背包 ---------------- */

function LongTerm({ game, setGame, toast, onBattle }: {
  game: GameState; setGame: React.Dispatch<React.SetStateAction<GameState | null>>;
  toast: (m: string) => void; onBattle: (stage: Stage) => void;
}) {
  const [explore, setExplore] = useState<null | { title: string; desc: string; reward: string }>(null);
  const today = todayStr();
  const themeEl = ELEMENT_IDS[Math.floor(Date.now() / 86400000) % ELEMENT_IDS.length]!;
  const themeElement = ELEMENTS[themeEl].label;
  const themeOk = game.team.filter(Boolean).some((u) => { const o = game.owned.find((x) => x.uid === u); return !!o && speciesById(o.speciesId).el === themeEl; });
  const mkStage = (id: string, name: string, level: number, teamSize: number): Stage => ({
    id, region: REGIONS[16]!, regionIndex: 16, index: 0, globalIndex: 99, name, isBoss: false,
    level, teamSize, energy: 0, recommendPower: level * teamSize * 14,
  });
  const dispatchOwned = game.dispatch ? game.owned.find((o) => o.uid === game.dispatch!.uid) : null;
  const dispatchReady = game.dispatch ? Date.now() - game.dispatch.at >= 60000 : false;
  const follow = game.owned.find((o) => o.uid === game.followUid);
  const exploreRoutes = [
    { title: "🌲 雾林小径", desc: "雾气里传来精灵的歌声，草丛中闪着微光。", gold: 120, candy: 2 },
    { title: "🏰 旧塔遗迹", desc: "倒塌的石塔下埋着古代训练师的宝箱。", gold: 200, candy: 0 },
    { title: "🌊 星落湖边", desc: "湖面倒映星河，一只精灵送来谢礼。", gold: 80, candy: 3 },
  ];
  return (
    <div className="mt-5 space-y-3">
      <h3 className="text-lg font-black text-[#243b6b]">长线玩法</h3>
      <div className="rounded-3xl bg-white/85 p-4 shadow">
        <div className="font-black text-[#243b6b]">本周主题挑战 · {themeElement}系之周</div>
        <p className="text-sm text-[#6b7ba8]">阵容带{themeElement}系精灵即可领取主题奖励（每日一次）。{themeOk ? "✅ 阵容已满足" : "⚠️ 阵容暂无该系精灵"}</p>
        <button className="btn-soft mt-2" disabled={!themeOk || game.themeClaimDate === today}
          onClick={() => { setGame((g) => g ? { ...g, themeClaimDate: today, gold: g.gold + 150, bag: { ...g.bag, candy: g.bag.candy + 2 } } : g); toast("🎡 主题奖励到账：+150金币 +2糖果"); }}>
          {game.themeClaimDate === today ? "今日已领取" : "领取主题奖励"}
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button className="btn-soft !py-3 text-left" onClick={() => onBattle(mkStage(`tower-${game.towerFloor}`, `试炼塔第${game.towerFloor}层`, 6 + game.towerFloor * 2, Math.min(7, 3 + Math.floor(game.towerFloor / 2))))}>
          🗼 试炼塔<br /><span className="text-xs opacity-75">第{game.towerFloor}层 · 逐层破阵</span>
        </button>
        <button className="btn-soft !py-3 text-left" onClick={() => onBattle(mkStage(`arena-${Date.now()}`, "竞技场·镜像挑战", Math.max(8, Math.round(game.owned.reduce((a, o) => a + o.level, 0) / Math.max(1, game.owned.length))), 5))}>
          🏟 竞技场<br /><span className="text-xs opacity-75">段位分 {game.arenaPoints} · 胜+25</span>
        </button>
        <button className="btn-soft !py-3 text-left" onClick={() => onBattle(mkStage(`res-exp-${Date.now()}`, "经验副本", 10, 4))}>
          🍬 经验副本<br /><span className="text-xs opacity-75">刷经验糖果</span>
        </button>
        <button className="btn-soft !py-3 text-left" onClick={() => onBattle(mkStage(`res-gold-${Date.now()}`, "金币副本", 10, 4))}>
          🪙 金币副本<br /><span className="text-xs opacity-75">刷金币</span>
        </button>
        <button className="btn-soft !py-3 text-left" onClick={() => onBattle(mkStage(`res-stone-${Date.now()}`, "进化石副本", 16, 5))}>
          💎 进化石副本<br /><span className="text-xs opacity-75">刷超级进化材料</span>
        </button>
        <button className="btn-soft !py-3 text-left" disabled={game.exploreDate === today} onClick={() => setExplore({ title: "🧭 随机探险", desc: "选一条路线出发（每日一次）：", reward: "" })}>
          🧭 随机探险<br /><span className="text-xs opacity-75">{game.exploreDate === today ? "今日已探险" : "选路线遇事件"}</span>
        </button>
      </div>
      <div className="rounded-3xl bg-white/85 p-4 shadow">
        <div className="font-black text-[#243b6b]">精灵派遣</div>
        {dispatchOwned ? (
          <div className="mt-1 flex items-center gap-3">
            <SpiritArt sp={speciesById(dispatchOwned.speciesId)} size={52} />
            <div className="flex-1 text-sm text-[#6b7ba8]">{speciesById(dispatchOwned.speciesId).name}正在外面工作…{dispatchReady ? "已经回来啦！" : "约1分钟后回来"}</div>
            <button className="btn-primary" disabled={!dispatchReady} onClick={() => {
              setGame((g) => g ? { ...g, dispatch: null, gold: g.gold + 180, bag: { ...g.bag, candy: g.bag.candy + 2 }, owned: g.owned.map((o) => o.uid === dispatchOwned.uid ? { ...o, affection: Math.min(100, o.affection + 3) } : o) } : g);
              toast("📦 派遣收益：+180金币 +2糖果，好感+3");
            }}>领取收益</button>
          </div>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {game.owned.filter((o) => !game.backpack.includes(o.uid)).slice(0, 6).map((o) => (
              <button key={o.uid} className="btn-soft !px-2 text-sm" onClick={() => { setGame((g) => g ? { ...g, dispatch: { uid: o.uid, at: Date.now() } } : g); toast(`📦 ${speciesById(o.speciesId).name}出发工作啦，约1分钟后回来`); }}>
                派{speciesById(o.speciesId).name}
              </button>
            ))}
            {game.owned.every((o) => game.backpack.includes(o.uid)) && <p className="text-sm text-[#6b7ba8]">仓库里没有精灵，先捕捉或把背包精灵移回仓库，就能派它出去工作。</p>}
          </div>
        )}
      </div>
      <div className="rounded-3xl bg-gradient-to-br from-[#fff3d6] to-[#ffe0ec] p-4 shadow">
        <div className="font-black text-[#243b6b]">精灵小屋</div>
        <div className="mt-2 flex items-center gap-3">
          {follow && <SpiritArt sp={speciesById(follow.speciesId)} size={78} variant="full" />}
          <div className="flex-1 text-sm leading-6 text-[#6b4a2b]">
            跟随精灵：{follow ? speciesById(follow.speciesId).name : "未设置"}<br />
            🏆 收集奖杯：图鉴 {game.dexCaught.length}/{SPECIES.length} · 明星 {STAR_CHAIN_IDS.size ? [...STAR_CHAIN_IDS].filter((c) => game.owned.some((o) => speciesById(o.speciesId).chainId === c)).length : 0}/30
          </div>
        </div>
        <button className="btn-primary mt-2" disabled={game.houseGiftDate === today}
          onClick={() => { setGame((g) => g ? { ...g, houseGiftDate: today, bag: { ...g.bag, gift: g.bag.gift + 1, candy: g.bag.candy + 2 } } : g); toast("🏠 小屋每日礼物：+1星光礼物 +2糖果"); }}>
          {game.houseGiftDate === today ? "今日礼物已领" : "🎁 领小屋每日礼物"}
        </button>
      </div>
      {explore && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 p-3 sm:items-center" role="dialog" aria-label="随机探险">
          <div className="w-full max-w-md rounded-[28px] bg-[#fff8e8] p-5 shadow-2xl">
            <h3 className="text-xl font-black text-[#243b6b]">{explore.title}</h3>
            <p className="mt-1 text-sm leading-6 text-[#6b7ba8]">{explore.desc}</p>
            {explore.reward ? (
              <>
                <p className="mt-2 rounded-2xl bg-[#e6f9e0] px-3 py-2 font-bold text-[#2b5a3b]">{explore.reward}</p>
                <button className="btn-primary mt-3 w-full" onClick={() => setExplore(null)}>满载而归</button>
              </>
            ) : (
              <div className="mt-3 space-y-2">
                {exploreRoutes.map((r) => (
                  <button key={r.title} className="btn-soft w-full !py-3 text-left" onClick={() => {
                    setGame((g) => g ? { ...g, exploreDate: today, gold: g.gold + r.gold, bag: { ...g.bag, candy: g.bag.candy + r.candy } } : g);
                    setExplore({ title: r.title, desc: r.desc, reward: `🎉 获得 +${r.gold}金币${r.candy ? ` +${r.candy}经验糖果` : ""}` });
                  }}>{r.title}</button>
                ))}
                <button className="btn-soft w-full" onClick={() => setExplore(null)}>先不去了</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


/* ---------------- 合体祭坛：双精灵/三精灵合体得到合体精灵 ---------------- */
function FusionAltar({ game, update, showToast }: {
  game: GameState; update: (fn: (g: GameState) => GameState) => void; showToast: (m: string) => void;
}) {
  const [sizeTab, setSizeTab] = useState<2 | 3>(2);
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
    showToast(`🧬 合体成功！【${fusedSpecies.name}】诞生，已送回家园仓库！`);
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
      <div className="mt-2 flex gap-1.5" role="tablist" aria-label="合体配方分类">
        {([2, 3] as const).map((sz) => (
          <button key={sz} type="button" role="tab" aria-selected={sizeTab === sz} aria-label={sz === 2 ? "双精灵合体配方" : "三精灵合体配方"}
            onClick={() => setSizeTab(sz)}
            className={`flex-1 rounded-full py-2 text-sm font-black transition active:scale-95 ${sizeTab === sz ? "btn-primary" : "btn-soft"}`}>
            {sz === 2 ? `🧬 双精灵合体（${FUSION_DUO_COUNT}）` : `🔱 三精灵合体（${FUSION_TRIO_COUNT}）`}
          </button>
        ))}
      </div>
      <div className="mt-2 max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
        {recipes.map((recipe) => {
          const fusedSpecies = speciesById(recipe.speciesId);
          const members = recipe.members.map((c) => SPECIES.find((x) => x.chainId === c && x.isFinal)!);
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
              <button type="button" disabled={!st.ready} aria-label={`合体得到${fusedSpecies.name}${st.ready ? "" : "，材料未齐"}`}
                onClick={() => setConfirm(recipe)}
                className="btn-primary shrink-0 !px-3 !py-1.5 text-xs disabled:opacity-45">
                {st.ready ? "🧬 合体" : st.missing.length > 0 ? `缺${members[recipe.members.indexOf(st.missing[0]!)]!.name}` : st.lowLevel.length > 0 ? `需Lv.${recipe.levelNeed}` : `缺进化石`}
              </button>
            </div>
          );
        })}
      </div>
      {confirm && (() => {
        const fusedSpecies = speciesById(confirm.speciesId);
        const { mats } = statusOf(confirm);
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="确认合体">
            <div className="anim-pop w-full max-w-sm rounded-3xl p-5 text-center" style={panelStyle}>
              <h3 className="text-lg font-black text-[#f3e7c8]">🧬 确认合体？</h3>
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
                <button type="button" aria-label="取消合体" onClick={() => setConfirm(null)} className="btn-soft flex-1">再想想</button>
                <button type="button" aria-label={`确认合体为${fusedSpecies.name}`} onClick={() => doFusion(confirm)} className="btn-primary flex-1">确认合体</button>
              </div>
            </div>
          </div>
        );
      })()}
      {ceremony && (() => {
        const fusedSpecies = speciesById(ceremony.speciesId);
        const members = ceremony.members.map((c) => SPECIES.find((x) => x.chainId === c && x.isFinal)!);
        return (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden p-4" role="dialog" aria-modal="true" aria-label="合体演出"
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
            <div className="relative mt-1 text-sm font-black tracking-[.45em] text-[#ffd54f]">🧬 {ceremony.size === 3 ? "三 精 灵 合 体" : "双 精 灵 合 体"} 🧬</div>
            <div className="anim-ult-name relative text-center text-4xl font-black text-white" style={{ fontFamily: '"Songti SC","STSong","SimSun",serif', textShadow: `0 3px 0 rgba(0,0,0,.5), 0 0 38px ${ELEMENTS[fusedSpecies.el].color}` }}>
              {fusedSpecies.name}！
            </div>
            <p className="relative mt-2 max-w-sm text-center text-sm font-bold text-white/90">{fusedSpecies.desc}</p>
            <button type="button" aria-label="收下合体精灵" onClick={() => setCeremony(null)} className="btn-primary relative mt-4 !px-8">收下它</button>
          </div>
        );
      })()}
    </>
  );
}

function TownView({ game, update, showToast, onReset, onBattle, goTab, lang, onLang }: {
  game: GameState; update: (fn: (g: GameState) => GameState) => void; showToast: (m: string) => void; onReset: () => void;
  onBattle: (stage: Stage & { poolIds?: number[] }, grantId?: number) => void; goTab: (t: Tab) => void; lang: Lang; onLang: (l: Lang) => void;
}) {
  const [itemQuery, setItemQuery] = useState("");
  const [itemCat, setItemCat] = useState("全部");
  const vipLv = vipLevelOf(game.vipPoints);
  const perks = vipPerks(vipLv);
  const badges = badgesOf(game);
  const dailyTasks = [
    { id: "battle1", icon: "swords" as IconName, label: "完成 1 场战斗", progress: game.daily.battles, goal: 1, reward: "金币 +100", apply: (g: GameState) => ({ ...g, gold: g.gold + 100 }) },
    { id: "win2", icon: "medal" as IconName, label: "赢得 2 场胜利", progress: game.daily.wins, goal: 2, reward: "经验糖果 ×2", apply: (g: GameState) => ({ ...g, bag: { ...g.bag, candy: g.bag.candy + 2 } }) },
    { id: "capture1", icon: "target" as IconName, label: "捕捉 1 只精灵", progress: game.daily.captures, goal: 1, reward: "高级球 ×1", apply: (g: GameState) => ({ ...g, bag: { ...g.bag, superBall: g.bag.superBall + 1 } }) },
  ];
  const achievements = [
    { id: "dex10", icon: "book" as IconName, label: "图鉴收集 10 只", progress: game.dexCaught.length, goal: 10, reward: "金币 +300", apply: (g: GameState) => ({ ...g, gold: g.gold + 300 }) },
    { id: "dex30", icon: "book" as IconName, label: "图鉴收集 30 只", progress: game.dexCaught.length, goal: 30, reward: "钻石 +50", apply: (g: GameState) => ({ ...g, gems: g.gems + 50 }) },
    { id: "dex60", icon: "crown" as IconName, label: "图鉴收集 60 只", progress: game.dexCaught.length, goal: 60, reward: "钻石 +120", apply: (g: GameState) => ({ ...g, gems: g.gems + 120 }) },
    { id: "clear6", icon: "map" as IconName, label: "通关 6 个关卡", progress: game.cleared.length, goal: 6, reward: "进化石 ×1", apply: (g: GameState) => ({ ...g, bag: { ...g.bag, stone: g.bag.stone + 1 } }) },
    { id: "clear18", icon: "castle" as IconName, label: "通关 18 个关卡", progress: game.cleared.length, goal: 18, reward: "钻石 +200", apply: (g: GameState) => ({ ...g, gems: g.gems + 200 }) },
    { id: "evo1", icon: "sparkles" as IconName, label: "让精灵进化 1 次", progress: game.totalEvolves, goal: 1, reward: "经验糖果 ×3", apply: (g: GameState) => ({ ...g, bag: { ...g.bag, candy: g.bag.candy + 3 } }) },
  ];
  const shop = [
    { id: "ball", icon: "🔴", name: "精灵球", desc: "捕捉野外精灵", price: 50, apply: (g: GameState) => ({ ...g, bag: { ...g.bag, ball: g.bag.ball + 1 } }) },
    { id: "superBall", icon: "🔵", name: "高级球", desc: "捕捉成功率 +25%（传说+15%）", price: 150, apply: (g: GameState) => ({ ...g, bag: { ...g.bag, superBall: g.bag.superBall + 1 } }) },
    { id: "legendBall", icon: "👑", name: "传说球", desc: "传说捕捉率 +35%，专为传说打造", price: 2000, apply: (g: GameState) => ({ ...g, bag: { ...g.bag, legendBall: g.bag.legendBall + 1 } }) },
    { id: "candy", icon: "🍬", name: "经验糖果", desc: "精灵经验 +70", price: 80, apply: (g: GameState) => ({ ...g, bag: { ...g.bag, candy: g.bag.candy + 1 } }) },
    { id: "stone", icon: "💎", name: "进化石", desc: "超级进化必需", price: 400, apply: (g: GameState) => ({ ...g, bag: { ...g.bag, stone: g.bag.stone + 1 } }) },
    { id: "shards", icon: "✨", name: "升星碎片", desc: "精灵升星材料（体力已无限）", price: 120, apply: (g: GameState) => ({ ...g, bag: { ...g.bag, shards: g.bag.shards + 1 } }) },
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
    update((g) => ({ ...t.apply(g), vipPoints: g.vipPoints + 5, daily: { ...g.daily, claimed: [...g.daily.claimed, t.id] } }));
    showToast(`🎁 领取成功：${t.reward}`);
  };
  const claimAll = () => {
    let g = game; let n = 0;
    if (!g.daily.signed) { g = { ...g, gold: g.gold + 200, bag: { ...g.bag, ball: g.bag.ball + 2, candy: g.bag.candy + 1 }, daily: { ...g.daily, signed: true } }; n += 1; }
    for (const t of dailyTasks) if (t.progress >= t.goal && !g.daily.claimed.includes(t.id)) { g = { ...t.apply(g), daily: { ...g.daily, claimed: [...g.daily.claimed, t.id] } }; n += 1; }
    for (const a of achievements) if (a.progress >= a.goal && !g.achievementsClaimed.includes(a.id)) { g = { ...a.apply(g), achievementsClaimed: [...g.achievementsClaimed, a.id] }; n += 1; }
    if (n === 0) { showToast("暂时没有可领取的奖励，完成任务后再来。"); return; }
    const final = g;
    update(() => final);
    showToast(`🎁 一键领取完成，共领取 ${n} 份奖励！`);
  };
  const claimAch = (a: typeof achievements[number]) => {
    if (game.achievementsClaimed.includes(a.id) || a.progress < a.goal) return;
    update((g) => ({ ...a.apply(g), vipPoints: g.vipPoints + 15, achievementsClaimed: [...g.achievementsClaimed, a.id] }));
    showToast(`🏅 成就达成：${a.reward}`);
  };
  return (
    <div className="pt-2">
      <h2 className="pt-1 text-center text-[22px] font-bold tracking-[.12em] text-[#f3e7c8]" style={{ textShadow: "0 2px 14px rgba(0,0,0,.75)" }}>中央主城 · 星辉小镇</h2>
      {/* 主城建筑分区：点建筑进对应功能，NPC 站位 + 红点 */}
      <section className="relative mt-2 overflow-hidden rounded-[26px] shadow-2xl gold-frame" aria-label="主城建筑分区">
        <img src={continentImg} alt="中央主城全景" className="block h-44 w-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.25),transparent 45%,rgba(13,18,48,.72))" }} aria-hidden />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-4 pb-2.5" aria-hidden>
          {[["乔伊姐姐", "精灵中心"], ["老镇长", "星辉小镇"], ["仓库管家", "家园仓库"]].map(([name, role]) => (
            <span key={name} className="flex flex-col items-center gap-1">
              <span className="flex h-9 w-9 items-center justify-center rounded-full text-[#e8cf96]" style={{ background: "rgba(14,17,42,.72)", border: "1px solid rgba(216,178,106,.65)", backdropFilter: "blur(6px)" }}><GameIcon name="user" size={18} /></span>
              <span className="rounded-md px-2 py-0.5 text-center leading-tight" style={{ background: "rgba(10,13,34,.72)", border: "1px solid rgba(216,178,106,.35)", backdropFilter: "blur(6px)" }}>
                <span className="block text-[10px] font-bold text-[#f3e7c8]">{name}</span>
                <span className="block text-[9px] font-medium text-[#a9a3c4]">{role}</span>
              </span>
            </span>
          ))}
        </div>
      </section>
      <nav className="mt-2.5 grid grid-cols-3 gap-2" aria-label="主城建筑入口">
        {([
          { icon: "heart", img: bgLight, label: "精灵中心", sub: "签到 · 每日任务", dot: !game.daily.signed, act: () => document.getElementById("town-center")?.scrollIntoView({ behavior: "smooth" }) },
          { icon: "shop", img: bgDesert, label: "精灵商店", sub: `金币 ${game.gold}`, dot: false, act: () => document.getElementById("town-shop")?.scrollIntoView({ behavior: "smooth" }) },
          { icon: "arena", img: arenaImg, label: "竞技场", sub: `段位分 ${game.arenaPoints}`, dot: false, act: () => document.getElementById("town-longterm")?.scrollIntoView({ behavior: "smooth" }) },
          { icon: "tower", img: bgSky, label: "试炼塔", sub: `第${game.towerFloor}层 · 副本`, dot: false, act: () => document.getElementById("town-longterm")?.scrollIntoView({ behavior: "smooth" }) },
          { icon: "temple", img: bgAltar, label: "明星圣殿", sub: "挑战明星精灵", dot: false, act: () => goTab("stars") },
          { icon: "warehouse", img: bgForest, label: "家园仓库", sub: `仓库 ${game.owned.length - game.backpack.length} 只 · 背包 ${game.backpack.length}/${effCap(game)}`, dot: game.houseGiftDate !== todayStr(), act: () => goTab("spirits") },
        ] as const).map((b) => (
          <button key={b.label} type="button" aria-label={`进入${b.label}：${b.sub}`} onClick={b.act} className="ui-building-card">
            <img src={b.img} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(10,13,34,.08) 30%,rgba(10,13,34,.88) 88%)" }} aria-hidden />
            {b.dot && <span className="red-dot absolute right-2 top-2 z-10 h-2 w-2 rounded-full" style={{ background: "#e05555", boxShadow: "0 0 0 2px rgba(14,17,42,.85)" }} aria-hidden />}
            <span className="ui-building-icon" aria-hidden><GameIcon name={b.icon} size={17} /></span>
            <span className="relative z-10 block px-2 pb-2 pt-14 text-left">
              <span className="block text-[13px] font-bold tracking-wide text-[#f7ecd2]" style={{ textShadow: "0 1px 8px rgba(0,0,0,.8)" }}>{b.label}</span>
              <span className="block truncate text-[10px] font-medium text-[#d8d2ea]">{b.sub}</span>
            </span>
          </button>
        ))}
      </nav>
      <div className="mt-3 text-center">
        <BigButton color="#b9822e" ariaLabel="一键领取全部可领奖励" onClick={claimAll}>一键领取全部奖励</BigButton>
      </div>

      <section id="town-center" className={`${panel} mt-3 flex items-center gap-3.5 p-4`} style={panelStyle} aria-label="每日签到">
        <ItemIcon id="gift" size={54} />
        <div className="flex-1">
          <div className="text-base font-black text-[#2b2440]">每日签到</div>
          <div className="text-xs font-bold text-[#6f6a85]">金币 +200 · 精灵球 ×2 · 经验糖果 ×1</div>
        </div>
        <BigButton color={game.daily.signed ? "#9aa3b8" : "#f5a301"} ariaLabel="领取每日签到奖励" disabled={game.daily.signed}
          onClick={() => {
            update((g) => ({ ...g, gold: g.gold + 200, bag: { ...g.bag, ball: g.bag.ball + 2, candy: g.bag.candy + 1 }, daily: { ...g.daily, signed: true } }));
            showToast("🎁 签到成功：金币 +200、精灵球 ×2、糖果 ×1");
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
                <button type="button" aria-label={`领取任务奖励：${t.label}`} disabled={!done || claimed} onClick={() => claimDaily(t)}
                  className={`${claimed ? "btn-soft" : "btn-primary"} shrink-0 !px-4 !py-2 text-sm disabled:opacity-45`}>
                  {claimed ? "已领取" : done ? "领取" : "进行中"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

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
                <button type="button" aria-label={`领取成就奖励：${a.label}`} disabled={!done || claimed} onClick={() => claimAch(a)}
                  className={`${claimed ? "btn-soft" : "btn-primary"} shrink-0 !px-4 !py-2 text-sm disabled:opacity-45`}>
                  {claimed ? "已领取" : done ? "领取" : "未达成"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 合体祭坛 + 培育屋 */}
      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="合体祭坛与培育屋">
        <FusionAltar game={game} update={update} showToast={showToast} />
        <div className="mt-4"><SectionTitle icon="egg">培育屋 · 孵蛋</SectionTitle></div>
        {game.egg ? (
          <div className="mt-1.5 flex flex-wrap items-center gap-2 rounded-2xl bg-white/60 px-3 py-2">
            <span className="text-3xl anim-bob" aria-hidden>🥚</span>
            <span className="flex-1 text-sm font-bold text-[#2b2440]">{speciesById(game.egg.speciesId).name}的蛋 · 继承性格【{game.egg.nature}】个体{game.egg.iv} · {Date.now() >= game.egg.hatchAt ? "可以孵化了！" : `约${Math.max(1, Math.ceil((game.egg.hatchAt - Date.now()) / 1000))}秒后孵化`}</span>
            <button type="button" className="btn-soft" aria-label="用经验糖果加速孵化" disabled={Date.now() >= game.egg.hatchAt || game.bag.candy <= 0}
              onClick={() => { update((g) => g.egg ? { ...g, bag: { ...g.bag, candy: g.bag.candy - 1 }, egg: { ...g.egg, hatchAt: Date.now() } } : g); showToast("🍬 糖果加速，蛋马上孵化！"); }}>糖果加速</button>
            <button type="button" className="btn-primary" aria-label="孵化精灵蛋" disabled={Date.now() < game.egg.hatchAt}
              onClick={() => { const egg = game.egg!; const baby: Owned = { uid: uid(), speciesId: egg.speciesId, level: 5, exp: 0, star: 0, affection: 20, talent: null, rune: 0, nature: egg.nature, iv: egg.iv };
                update((g) => ({ ...g, egg: null, owned: [...g.owned, baby], dexCaught: Array.from(new Set([...g.dexCaught, egg.speciesId])) }));
                showToast(`🐣 孵化成功！${speciesById(egg.speciesId).name}（性格【${egg.nature}】个体${egg.iv}）加入家园仓库！`); }}>孵化</button>
          </div>
        ) : (
          <>
            <p className="mt-0.5 text-xs font-bold text-[#6f6a85]">选两只仓库精灵培育：蛋继承第一只的物种与性格、双亲较高个体值，2 分钟孵化（糖果可加速）。点选两只开始：</p>
            <div className="mt-1.5 flex max-h-28 flex-wrap gap-1 overflow-y-auto pr-1">
              {game.owned.filter((o) => !game.backpack.includes(o.uid)).slice(0, 40).map((o) => {
                const sp = speciesById(o.speciesId);
                return (
                  <button key={o.uid} type="button" aria-label={`选择${sp.name}培育`}
                    onClick={() => {
                      const others = game.owned.filter((x) => x.uid !== o.uid && !game.backpack.includes(x.uid));
                      const partner = others[0];
                      if (!partner) { showToast("仓库里至少要有 2 只精灵才能培育，先抓几只或把背包精灵移回仓库。"); return; }
                      const babySpecies = sp.chainId * 3 + 1;
                      update((g) => ({ ...g, egg: { speciesId: babySpecies, nature: o.nature ?? "均衡", iv: Math.min(31, Math.max(o.iv ?? 0, partner.iv ?? 0) + 2), hatchAt: Date.now() + 120000 } }));
                      showToast(`🥚 ${sp.name} 与 ${speciesById(partner.speciesId).name} 培育出一颗蛋，2 分钟后孵化！`);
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
      </section>
      <section id="town-shop" className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="商店">
        <SectionTitle icon="shop" sub={<span className="inline-flex items-center gap-1.5 align-middle"><ItemIcon id="gold" size={16} />{game.gold}{perks.shopDiscountPct > 0 && <span className="rounded-md px-1.5 py-0.5 text-[10px] font-bold text-[#e8cf96]" style={{ background: "rgba(216,178,106,.18)", border: "1px solid rgba(216,178,106,.45)" }}>VIP{vipLv} 折扣 -{perks.shopDiscountPct}%</span>}</span>}>精灵商店</SectionTitle>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {shop.map((item) => {
            const price = Math.round(item.price * (1 - perks.shopDiscountPct / 100));
            return (
            <div key={item.id} className="rounded-3xl bg-white/75 p-3 text-center shadow-inner">
              <div className="flex justify-center"><ItemIcon id={item.id} size={52} /></div>
              <div className="mt-1 text-sm font-black text-[#2b2440]">{item.name}</div>
              <div className="text-[11px] font-bold text-[#8a7a55]">{item.desc}</div>
              <button type="button" aria-label={`购买${item.name}，${price}金币`} disabled={game.gold < price}
                onClick={() => { update((g) => ({ ...item.apply(g), gold: g.gold - price })); showToast(`🛒 买到了 ${item.name}！金币 -${price}`); }}
                className="btn-primary mt-2 w-full !py-2 text-sm disabled:opacity-45">
                <ItemIcon id="gold" size={17} />{price}{price < item.price ? `（原价${item.price}）` : ""}
              </button>
            </div> );
          })}
        </div>
      </section>

      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="道具图鉴">
        <SectionTitle icon="backpack" sub={`共 ${bagItems.length} 种道具 · 点分类筛选`}>道具图鉴</SectionTitle>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {["全部", "捕捉", "养成", "特殊"].map((c) => (
            <button key={c} type="button" aria-label={`道具分类${c}`} onClick={() => setItemCat(c)}
              className="rounded-lg px-3 py-1.5 text-xs font-bold transition active:scale-95"
              style={{ background: itemCat === c ? "linear-gradient(180deg,#f6e7c1,#dcc08a)" : "rgba(24,28,64,.8)", color: itemCat === c ? "#3d2f10" : "#c9c2e0", border: "1px solid rgba(216,178,106,.4)" }}>{c}</button>
          ))}
          <input value={itemQuery} onChange={(e) => setItemQuery(e.target.value)} placeholder="搜索道具" aria-label="搜索道具"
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
          <BigButton color="#2fb9e8" ariaLabel="体力药水换金币，体力无限无需喝药" disabled={game.bag.potion <= 0}
            onClick={() => {
              update((g) => ({ ...g, gold: g.gold + 80, bag: { ...g.bag, potion: g.bag.potion - 1 } }));
              showToast("🧪 体力已无限，药水换成 +80 金币！");
            }}>
            🧪 体力药水换金币（⚡∞ 无需喝药）
          </BigButton>
        </div>
      </section>


      {/* VIP（单机版）：点数靠游玩获得，不接支付、不锁精灵不锁玩法 */}
      <section className={`${panel} mt-3 p-4`} style={{ background: "linear-gradient(150deg,#3a2a08,#6b4a10 55%,#2b1f08)", border: "1px solid #ffd54f" }} aria-label="VIP会员">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full px-3 py-1 text-base font-black text-[#3a2a08]" style={{ background: "linear-gradient(180deg,#ffe9a8,#e8c578)" }}>VIP{vipLv}</span>
          <span className="text-sm font-black text-[#ffe9a8]">{VIP_TITLES[vipLv - 1]}</span>
          <span className="text-xs font-bold text-[#e8dfc8]">VIP 点数 {game.vipPoints}{vipLv < 10 ? ` · 距 VIP${vipLv + 1} 还差 ${VIP_THRESHOLDS[vipLv]! - game.vipPoints} 点` : " · 已满级"}</span>
        </div>
        <div className="mt-2"><HpBar hp={vipLv >= 10 ? 1 : game.vipPoints - VIP_THRESHOLDS[vipLv - 1]!} max={vipLv >= 10 ? 1 : VIP_THRESHOLDS[vipLv]! - VIP_THRESHOLDS[vipLv - 1]!} h={10} /></div>
        <p className="mt-2 text-xs font-bold leading-5 text-[#e8dfc8]">
          当前特权：经验/金币 +{perks.expGoldPct}% · 捕捉率 +{perks.capturePct}% · 异色率 +{perks.shinyPct.toFixed(1)}% · 商店折扣 -{perks.shopDiscountPct}% · 背包上限 +{perks.backpackBonus}（VIP3 起 +2、VIP7 起再 +3）· 每日 VIP 礼包<br />
          点数来源：每日任务 +5 · 成就 +15 · 地区首通 Boss +5 · 星球 Boss +15 · 系别之王 +20 · 四天王 +30 · 明星本体战 +50。不用充值，玩着玩着就升级。
        </p>
        <div className="mt-2 grid grid-cols-5 gap-1 text-center">
          {VIP_THRESHOLDS.map((t, i) => (
            <div key={t} className="rounded-xl px-1 py-1.5" style={{ background: vipLv >= i + 1 ? "rgba(255,213,79,.28)" : "rgba(255,255,255,.08)", border: "1px solid rgba(255,213,79,.4)" }}>
              <div className="text-[11px] font-black text-[#ffe9a8]">VIP{i + 1}</div>
              <div className="text-[10px] font-bold text-[#e8dfc8]">{t} 点</div>
            </div>
          ))}
        </div>
        <button type="button" className="btn-primary mt-3" disabled={game.vipGiftDate === todayStr()} aria-label="领取每日VIP礼包"
          onClick={() => { update((g) => ({ ...g, vipGiftDate: todayStr(), gold: g.gold + 100 + vipLv * 50, bag: { ...g.bag, candy: g.bag.candy + vipLv, superBall: g.bag.superBall + 1 } }));
            showToast(`👑 VIP${vipLv} 每日礼包：金币 +${100 + vipLv * 50}、糖果 ×${vipLv}、高级球 ×1`); }}>
          {game.vipGiftDate === todayStr() ? "今日 VIP 礼包已领" : `领每日 VIP 礼包（金币+${100 + vipLv * 50} 糖果×${vipLv}）`}
        </button>
      </section>

      {/* 四天王 + 冠军（借鉴宝可梦系终局） */}
      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="四天王挑战">
        <SectionTitle icon="crown">四天王 · 冠军之路 <span className="text-xs font-bold text-[#6f6a85]">徽章 {badges}/18 · 进度 {game.eliteCleared}/5</span></SectionTitle>
        <p className="mt-0.5 text-xs font-bold text-[#6f6a85]">集齐 18 枚道馆徽章后开启：依次击败四天王与冠军，解锁至高神话明星挑战。{badges < 18 ? `还差 ${18 - badges} 枚徽章，先去大地图推进地区。` : game.eliteCleared >= 5 ? "👑 你已是冠军！至高神话明星挑战已开放。" : "可以挑战了，带上最强阵容！"}</p>
        <div className="mt-2 grid grid-cols-5 gap-1.5">
          {["焰天王", "澜天王", "森天王", "雷天王", "冠军"].map((name, i) => {
            const chains = [STAR_CHAINS_A[i]!, STAR_CHAINS_B[i]!, STAR_CHAINS_C[i]!, STAR_CHAINS_D[i]!, STAR_CHAINS_E[0]!];
            const poolIds = [chains[i]!, STAR_CHAINS_F[i % 5]!, STAR_CHAINS_A[(i + 1) % 5]!, STAR_CHAINS_C[(i + 2) % 5]!, STAR_CHAINS_E[(i + 1) % 5]!].map((c) => c * 3 + 3);
            const level = 44 + i * 3;
            const unlocked = badges >= 18 && game.eliteCleared >= i;
            return (
              <button key={name} type="button" disabled={!unlocked} aria-label={`挑战${name}，等级${level}`}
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
                <button type="button" className="btn-soft !px-3 text-xs" disabled={!unlocked} aria-label={`探索${pl.name}`}
                  onClick={() => onBattle({ id: `${pl.id}-wild`, region: REGIONS[16]!, regionIndex: 16, index: 0, globalIndex: 99, name: `${pl.name} · 异星探索`, isBoss: false, level: pl.level, teamSize: 4, energy: 0, recommendPower: pl.level * 4 * 20, poolIds: [...pool].sort(() => Math.random() - 0.5).slice(0, 4).map((id) => id) })}>
                  探索捕捉
                </button>
                <button type="button" className="btn-primary !px-3 text-xs" disabled={!unlocked} aria-label={`挑战${pl.name}守卫`}
                  onClick={() => onBattle({ id: `${pl.id}-boss`, region: REGIONS[16]!, regionIndex: 16, index: 2, globalIndex: 99, name: `${pl.name} · 星球守卫`, isBoss: true, level: pl.level + 3, teamSize: 5, energy: 0, recommendPower: pl.level * 5 * 24, poolIds: [bossId + 2, ...pool.slice(0, 4).map((id) => id + 1)] })}>
                  守卫 Boss
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 系别之王（借鉴赛尔号精灵王） */}
      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="系别之王">
        <SectionTitle icon="crown">系别之王 <span className="text-xs font-bold text-[#6f6a85]">每系一位终极挑战，战胜收服（需 6 枚徽章）</span></SectionTitle>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {ELEMENT_IDS.map((el) => {
            const king = elementKing(el);
            const got = game.owned.some((o) => speciesById(o.speciesId).chainId === king.chainId);
            return (
              <button key={el} type="button" disabled={badges < 6 || got} aria-label={`挑战${ELEMENTS[el].label}系之王${king.name}`}
                onClick={() => onBattle({ id: `king-${el}`, region: REGIONS[15]!, regionIndex: 15, index: 2, globalIndex: 99, name: `${ELEMENTS[el].label}系之王 · ${king.name}`, isBoss: true, level: 40, teamSize: 5, energy: 0, recommendPower: 40 * 5 * 24,
                  poolIds: [king.chainId * 3 + 3, ...SPECIES.filter((x) => x.stage === 1 && x.el === el && x.rarity >= 3 && !STAR_CHAIN_IDS.has(x.chainId)).slice(0, 4).map((x) => x.id)] }, king.id)}
                className="rounded-3xl px-1 py-2 text-center shadow transition active:scale-95 disabled:opacity-45"
                style={{ background: `linear-gradient(180deg,${ELEMENTS[el].color}33,rgba(18,22,56,.92))`, border: `1px solid ${ELEMENTS[el].color}` }}>
                <span className="flex justify-center"><SpiritArt sp={speciesById(king.chainId * 3 + 3)} size={44} variant="full" silhouette={!got} /></span>
                <span className="block truncate text-[11px] font-black text-[#f7ecd2]">{ELEMENTS[el].label}系之王</span>
                <span className="block truncate text-[10px] font-bold text-[#ffd54f]">{got ? "✓ 已收服" : king.name}</span>
              </button>
            );
          })}
        </div>
      </section>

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
                <SpiritArt sp={reward} size={40} variant="full" silhouette={!done && !claimed} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black text-[#2b2440]">{q.name} · {q.goal}</div>
                  <div className="mt-0.5 flex items-center gap-2"><div className="w-24"><HpBar hp={progress} max={q.need} h={6} /></div>
                  <span className="text-[11px] font-bold text-[#8a7a55]">{progress}/{q.need} · 奖励 {reward.name}</span></div>
                </div>
                <button type="button" disabled={!done || claimed} aria-label={`领取任务链奖励${reward.name}`}
                  onClick={() => { const member: Owned = { uid: uid(), speciesId: reward.id, level: 10, exp: 0, star: 0, affection: 20, talent: null, rune: 0, ...randomNatureIv() };
                    update((g) => ({ ...g, questClaimed: [...g.questClaimed, q.id], vipPoints: g.vipPoints + 20, owned: [...g.owned, member], dexCaught: Array.from(new Set([...g.dexCaught, reward.id])) }));
                    showToast(`📜 任务链【${q.name}】完成！${reward.name} 加入家园仓库，VIP 点数 +20`); }}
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
                <button type="button" disabled={!give || doneToday} aria-label={`与${t.npc}交换精灵`}
                  onClick={() => { if (!give) return; const member: Owned = { uid: uid(), speciesId: get.id, level: Math.max(5, give.level - 2), exp: 0, star: 0, affection: 15, talent: null, rune: 0, ...randomNatureIv() };
                    update((g) => ({ ...g, tradeDate: { ...g.tradeDate, [t.id]: todayStr() }, owned: [...g.owned.filter((o) => o.uid !== give.uid), member], dexCaught: Array.from(new Set([...g.dexCaught, get.id])) }));
                    showToast(`🔁 交换成功！${speciesById(give.speciesId).name} 换得 ${get.name}，已入家园仓库。`); }}
                  className="rounded-full px-3 py-1.5 text-xs font-black text-white transition active:scale-95 disabled:opacity-45"
                  style={{ background: doneToday ? "#9aa3b8" : "linear-gradient(180deg,#4a7d9e,#2f5d7d)" }}>
                  {doneToday ? "今日已换" : "交换"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="设置">
        <h3 className="text-base font-black text-[#2b2440]">设置</h3>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-black text-[#2b2440]">语言 / Language</span>
          <LangToggle lang={lang} onChange={onLang} />
        </div>
        <p className="mt-1.5 text-xs font-bold text-[#6f6a85]">切换语言只改变显示，不影响进度、精灵与阵容；选择会被记住。</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-black text-[#2b2440]">⏩ 战斗默认倍速</span>
          <span className="flex gap-1">
            {[1, 2, 4].map((sp) => (
              <button key={sp} type="button" aria-label={`战斗倍速${sp}倍`} onClick={() => update((g) => ({ ...g, settings: { ...g.settings, speed: sp } }))}
                className="rounded-full px-3.5 py-1.5 text-sm font-black text-white transition active:scale-95"
                style={{ background: game.settings.speed === sp ? "linear-gradient(90deg,#c99b4a,#9c5a2e)" : "rgba(44,50,112,.85)" }}>{sp}×</button>
            ))}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-black text-[#2b2440]">星穹灵界 · 版本 v1.2.0</span>
          <details className="text-xs font-bold text-[#6f6a85]">
            <summary className="cursor-pointer rounded-full bg-white/15 px-3 py-1.5 text-xs font-black text-[#f3e7c8]">更新日志</summary>
            <div className="mt-2 max-w-xs leading-relaxed">
              v1.2.0：合体技与合体精灵——双人合体技 105 组、三人合体技 47 组、明星五人合体技 6 组（CP/羁绊/同系同职业/克制环/明星三人/御三家/系别三角/职业铁三角+规则组合），共同上阵气势满足自动释放、三立绘特写演出、冷却防刷，布阵实时提示凑齐/差一只，图鉴详情与羁绊页合体技图鉴可查，敌方明星队也会三人/五人合体。合体精灵 90 只：双精灵合体 66 组+三精灵合体 24 组，独立立绘/名字/技能/超杀/故事，图鉴单独分类，城镇合体祭坛配方明示、消耗材料二次确认、合体演出。图鉴形态增至 3739。
              <br />v1.1.0：进化阶段重构——进化链 2~5 阶段不等：明星 30 链 5 阶段（幼年→成长→成熟→超级→究极）、传奇 36 链与初始 3 链 4 阶段、普通 50 链改 2 阶段，其余 3 阶段；每阶段独立名字、属性与进化条件（超级起耗进化石，明星逐阶好感+试炼）。新增 321 格分阶段立绘：明星/传奇/初始每阶段独立图全齐，另 50 条史诗链补幼年/成年图、50 条普通链补幼年图；目前 190/1200 条链每阶段独立立绘，其余链仍共用一图、后续批次继续补。图鉴形态增至 3649，旧存档自动迁移（等级星级不丢）。
              <br />v1.0.1：明星精灵名图对应专项修复——七彩神麒麟三阶段重绘为真麒麟（龙头鹿角狮身七彩鳞甲，原图是独角兽），太阳神鸟、极光冰凰、裂天魔熊、永夜猫神、枯荣魔君、天火神凰、圣光天帝等物种错位一并重绘，封面海报换真麒麟+冰龙；740链立绘全部补齐，图鉴零占位（1200链/3600形态全有立绘）。
              <br />v1.0.0 正式版：精灵扩至 1200 条进化链 / 3600 形态；全量名图对应审计修复（藤花蝶后等物种错位清零）；UI 质感换代（深玻璃+细金边+统一图标）；中英双语；单机离线存档。
            </div>
          </details>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-black text-[#2b2440]">减少动画（画质/省电）</span>
          <button type="button" aria-label="切换减少动画" onClick={() => update((g) => ({ ...g, settings: { ...g.settings, reduceFx: !g.settings.reduceFx } }))}
            className="rounded-full px-3.5 py-1.5 text-sm font-black text-white transition active:scale-95"
            style={{ background: game.settings.reduceFx ? "linear-gradient(90deg,#3f7d55,#2f5d43)" : "rgba(44,50,112,.85)" }}>
            {game.settings.reduceFx ? "已开启" : "已关闭"}
          </button>
        </div>
      </section>

      <div id="town-longterm" className="mt-6 pb-2 text-center">
        <LongTerm game={game} setGame={(fn) => update((g) => (fn as (p: GameState) => GameState)(g))} toast={showToast} onBattle={onBattle} />
        <button type="button" aria-label="重置存档" onClick={onReset}
          className="rounded-full bg-white/70 px-4 py-2 text-xs font-black text-[#c0392b] shadow active:scale-95">
          🗑️ 重置存档（重新开始）
        </button>
      </div>
    </div>
  );
}

/* ---------------- 战斗 ---------------- */
const EL_FX: Record<string, string> = { fire: "🔥", water: "💧", grass: "🍃", electric: "⚡", ice: "❄️", wind: "🌪️", light: "✨", dark: "🌑", rock: "🪨" };

function CombatantCard({ c, battle, onUlt, onInspect }: { c: Combatant; battle: Battle; onUlt: (key: string) => void; onInspect: (c: Combatant) => void }) {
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
  const row = Math.floor(c.slot / 3);
  const bodySize = (c.side === "player" ? [82, 74, 66][row]! : [66, 74, 82][row]!) + (sp.superForm ? 6 : sp.stage === 0 ? -5 : 0);
  const floats: { text: string; color: string; big?: boolean }[] = [];
  if (hit && hit.dmg !== 0) {
    floats.push({
      text: hit.dmg < 0 ? `+${-hit.dmg}` : `-${hit.dmg}${hit.crit ? " 暴击!" : ""}${hit.mult > 1 && hit.dmg > 0 ? " 克制!" : ""}${hit.mult < 1 && hit.dmg > 0 ? " 抵抗" : ""}`,
      color: hit.dmg < 0 ? "#4ade80" : hit.crit ? "#ffd54f" : hit.mult > 1 ? "#ff7043" : hit.mult < 1 ? "#b0bec5" : "#ffffff",
      big: hit.crit,
    });
  }
  for (const e of hit?.effects ?? []) floats.push({ text: e.label, color: e.color });
  return (
    <div className="relative flex flex-col items-center transition-all duration-300"
      style={{ opacity: dead ? 0.45 : dimmed ? 0.6 : 1, filter: dead ? "grayscale(1)" : dimmed ? "saturate(.55) brightness(.8)" : undefined, zIndex: isActor ? 5 : isTarget ? 4 : 1, width: 104 }}>
      {/* 飘字队列：伤害大字先弹，效果字依次排队弹出，不重叠 */}
      {floats.map((f, i) => (
        <span key={`${last!.id}-${i}`} className="float-label pointer-events-none absolute left-1/2 z-30 whitespace-nowrap font-black"
          style={{ top: -34 - i * 4, animationDelay: `${i * 0.34}s`, fontSize: f.big ? 27 : i === 0 && hit && hit.dmg !== 0 ? 22 : 14,
            color: f.color, textShadow: "0 2px 0 rgba(20,16,48,.95), 0 0 14px rgba(0,0,0,.8), 0 0 20px " + fxColor,
            WebkitTextStroke: f.big ? "1px rgba(120,60,0,.85)" : undefined }}>
          {f.text}
        </span>
      ))}
      {isActor && !dead && (
        <span className="pointer-events-none absolute -top-8 z-30 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-black text-[#3a2a08] shadow-lg"
          style={{ background: "linear-gradient(180deg,#ffe9a8,#ffc93c)" }}>▼ 行动中</span>
      )}
      {isTarget && !dead && hit!.dmg > 0 && (
        <span aria-hidden className="anim-lock pointer-events-none absolute -top-2 z-30 text-lg font-black text-[#ff5252]"
          style={{ textShadow: "0 0 10px rgba(255,60,60,.95), 0 2px 2px rgba(0,0,0,.8)" }}>◎</span>
      )}
      {hit && hit.dmg !== 0 && (
        <span key={`fx${last!.id}`} aria-hidden className="pointer-events-none absolute top-4 z-20 h-[84px] w-[84px]">
          <span className="burst-ring absolute inset-0 rounded-full" style={{ border: `4px solid ${fxColor}`, boxShadow: `0 0 22px ${fxColor}` }} />
          {Array.from({ length: 8 }).map((_, i) => {
            const ang = (i / 8) * Math.PI * 2;
            return (
              <span key={i} className="anim-particle absolute left-1/2 top-1/2 text-[13px]"
                style={{ ["--px" as string]: `${Math.cos(ang) * 46}px`, ["--py" as string]: `${Math.sin(ang) * 46}px`, animationDelay: `${i * 0.03}s`, filter: `drop-shadow(0 0 5px ${fxColor})` }}>
                {hit.dmg < 0 ? "💚" : EL_FX[actorEl]}
              </span>
            );
          })}
        </span>
      )}
      <button type="button" aria-label={`查看${sp.name}状态详情${c.statuses.length ? `，当前${statusSummary(c)}` : ""}`} onClick={() => onInspect(c)}
        className="relative block active:scale-95" style={{ minHeight: 0 }}>
        {isActor && !dead && (
          <span aria-hidden className="anim-turn-ring pointer-events-none absolute -bottom-1 left-1/2 z-0 h-5 w-[92px] -translate-x-1/2 rounded-[50%]"
            style={{ border: `3px solid ${fxColor}`, boxShadow: `0 0 18px ${fxColor}` }} />
        )}
        {/* 状态身上视觉：中毒绿泡 / 灼烧火苗 / 冰冻结冰 / 眩晕星星转圈 / 护盾光罩 / 破防裂盾 */}
        {hasStatus(c, "poison") && !dead && [22, 48, 72].map((x, i) => (
          <span key={x} aria-hidden className="poison-bubble pointer-events-none absolute bottom-8 z-20 text-sm" style={{ left: `${x}%`, animationDelay: `${i * 0.45}s` }}>🫧</span>
        ))}
        {hasStatus(c, "burn") && !dead && [18, 46, 74].map((x, i) => (
          <span key={x} aria-hidden className="burn-flame pointer-events-none absolute bottom-6 z-20 text-base" style={{ left: `${x}%`, animationDelay: `${i * 0.18}s` }}>🔥</span>
        ))}
        {hasStatus(c, "freeze") && !dead && (
          <span aria-hidden className="pointer-events-none absolute inset-x-1 bottom-2 top-3 z-20 rounded-[40%] text-center text-2xl"
            style={{ background: "linear-gradient(180deg,rgba(168,236,255,.34),rgba(80,180,255,.42))", border: "1px solid rgba(200,245,255,.85)", boxShadow: "inset 0 0 22px rgba(255,255,255,.65)" }}>❄️</span>
        )}
        {(hasStatus(c, "stun")) && !dead && (
          <span aria-hidden className="pointer-events-none absolute left-1/2 top-1 z-20">
            {[0, 1, 2].map((i) => <span key={i} className="stun-star absolute text-sm" style={{ animationDelay: `${i * 0.38}s` }}>⭐</span>)}
          </span>
        )}
        {c.shield > 0 && !dead && (
          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-1 top-2 z-10 rounded-[46%]"
            style={{ border: "1px solid rgba(144,202,249,.8)", background: "radial-gradient(ellipse at 50% 45%, transparent 58%, rgba(100,181,246,.28) 100%)", boxShadow: "0 0 16px rgba(100,181,246,.55)" }} />
        )}
        {hasStatus(c, "break") && !dead && <span aria-hidden className="pointer-events-none absolute right-0 top-8 z-20 text-lg" style={{ filter: "drop-shadow(0 2px 3px rgba(0,0,0,.7))" }}>💔</span>}
        {battle.bossEnraged && c.side === "enemy" && c.slot === 0 && !dead && (
          <span className="pointer-events-none absolute -top-3 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#c62828] px-2 py-0.5 text-[10px] font-black text-white shadow">狂怒阶段</span>
        )}
        <div key={isActor || hit ? last!.id : "idle"}
          className={`${dead ? "anim-fall" : isActor ? "anim-actor" : hit && hit.dmg > 0 ? "anim-hit" : c.summon ? "anim-summon-in" : "anim-bob"}`}
          style={{ animationDelay: !isActor && !hit && !dead ? `${(c.slot % 3) * 0.35}s` : undefined,
            filter: ultReady ? "drop-shadow(0 0 14px rgba(255,201,60,1))" : isActor ? `drop-shadow(0 10px 16px ${fxColor}aa)` : undefined,
            transform: isActor ? "scale(1.08)" : undefined }}>
          <SpiritArt sp={sp} size={bodySize} variant="full" />
        </div>
      </button>
      <div className="relative z-10 -mt-2 w-[108px] max-w-full rounded-2xl px-1.5 py-1 shadow-lg"
        style={{ background: isActor ? "rgba(74,52,10,.94)" : "rgba(20,38,92,.92)", border: isActor ? "1.5px solid #ffd54f" : "1.5px solid rgba(255,255,255,.18)" }}>
        <div className="flex items-center justify-between gap-1">
          <span className="truncate text-[10px] font-black text-white">{sp.name}</span>
          <span className="shrink-0 text-[10px] font-black text-[#ffd166]">Lv.{c.level}</span>
        </div>
        {/* 状态图标排：图标+层数+剩余回合，点精灵看详情 */}
        {(c.statuses.length > 0 || c.shield > 0) && (
          <div className="mb-0.5 flex flex-wrap justify-center gap-0.5" aria-label={`状态：${statusSummary(c)}${c.shield > 0 ? ` 护盾${c.shield}` : ""}`}>
            {c.shield > 0 && <span className="rounded-full px-1 text-[9px] font-black leading-4 text-[#0d2b45]" style={{ background: "#90caf9" }}>🛡️{c.shield}</span>}
            {c.statuses.map((x) => (
              <span key={x.kind} className="rounded-full px-1 text-[9px] font-black leading-4 text-[#1a1440]" style={{ background: STATUS_INFO[x.kind].color }}>
                {STATUS_INFO[x.kind].icon}{STATUS_INFO[x.kind].label}{x.stacks > 1 ? `×${x.stacks}` : ""}·{x.turns > 90 ? "∞" : x.turns}
              </span>
            ))}
          </div>
        )}
        <HpBar hp={c.hp} max={c.maxHp} h={8} />
        <div className="mt-0.5 text-center text-[10px] font-bold" style={{ color: c.hp / c.maxHp <= 0.25 && !dead ? "#ff8a80" : "#dbe4ff" }}>
          ❤️ {c.hp}/{c.maxHp}{c.shield > 0 ? ` · 🛡️${c.shield}` : ""}
        </div>
        <div className={`mt-0.5 h-[6px] overflow-hidden rounded-full ${c.charge >= 100 && !dead ? "charge-ready" : ""}`} style={{ background: "rgba(255,255,255,.25)" }} aria-label={`气势${c.charge}/100`}>
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${c.charge}%`, background: c.charge >= 100 ? "linear-gradient(90deg,#e3c07c,#b9822e)" : "#4fc3f7" }} />
        </div>
        <div className="mt-0.5 text-center text-[9px] font-black text-[#9fc3ff]">气势 {c.charge}/100{c.charge >= 100 && !dead ? " · 🌟超杀就绪" : ""}</div>
      </div>
      {ultReady && (
        <button type="button" aria-label={`释放${sp.name}的大招${sp.skills[2]}`} onClick={() => onUlt(c.key)}
          className="anim-glow mt-1 rounded-full px-3 py-1.5 text-xs font-black text-white transition active:scale-90"
          style={{ background: "linear-gradient(90deg,#b9822e,#9c4a68)", boxShadow: "0 4px 0 rgba(160,30,70,.55)" }}>
          🌟 {battle.auto ? "提前释放" : sp.superForm ? "超杀技!" : "大招!"}
        </button>
      )}
      {c.summon && !dead && <span className="mt-1 rounded-full bg-[#5b4a8a] px-2 py-0.5 text-[10px] font-black text-white">召唤物 · {c.summonTurns ?? 0}回合</span>}
      {dead && <span className="mt-1 text-xs font-black text-white" style={{ textShadow: "0 1px 3px rgba(0,0,0,.7)" }}>倒下了</span>}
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
function SceneBackdrop({ stage }: { stage: Stage }) {
  const { scene } = sceneForStage(stage);
  const particles = Array.from({ length: scene.count }, (_, i) => {
    const r = (n: number) => { const x = Math.sin((i + 1) * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
    const size = scene.size[0] + r(3) * (scene.size[1] - scene.size[0]);
    return {
      left: `${r(1) * 100}%`, top: scene.particle === "twinkle" ? `${r(2) * 70}%` : undefined,
      width: scene.particle === "rain" ? 2 : size, height: scene.particle === "rain" ? 14 + r(4) * 16 : size,
      background: scene.color, opacity: 0.85,
      boxShadow: `0 0 ${Math.round(size * 1.6)}px ${scene.color}`,
      animationDuration: `${scene.dur[0] + r(5) * (scene.dur[1] - scene.dur[0])}s`,
      animationDelay: `${-r(6) * scene.dur[1]}s`,
      ["--px" as string]: `${(r(7) - 0.5) * 90}px`, ["--py" as string]: `${(r(8) - 0.5) * 60}px`,
      ["--po" as string]: `${0.45 + r(9) * 0.5}`,
    } as React.CSSProperties;
  });
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
      <img src={scene.img} alt="" className="hero-img" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg,rgba(13,18,48,.30),rgba(13,18,48,.08) 38%,rgba(13,18,48,.42) 78%,rgba(13,18,48,.66))" }} />
      {scene.glow && <div className="absolute inset-0" style={{ background: scene.glow }} />}
      {scene.aurora && <>
        <div className="aurora-band absolute -top-6 left-0 h-36 w-[120%]" style={{ background: "linear-gradient(100deg,transparent,rgba(105,255,190,.34),rgba(160,120,255,.3),transparent)", filter: "blur(14px)" }} />
        <div className="aurora-band absolute -top-2 left-0 h-24 w-[120%]" style={{ background: "linear-gradient(100deg,transparent,rgba(120,220,255,.3),transparent)", filter: "blur(16px)", animationDelay: "-3s" }} />
      </>}
      {scene.lightning && <div className="scene-lightning absolute inset-0" style={{ background: "radial-gradient(circle at 70% 0%, rgba(200,220,255,.95), rgba(160,180,255,.25) 55%, transparent 75%)" }} />}
      {particles.map((style, i) => <span key={i} className={`scene-p scene-p-${scene.particle}`} style={style} />)}
      {stage.isBoss && <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 52%, rgba(60,0,30,.55) 100%)" }} />}
    </div>
  );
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
  useEffect(() => { setShowIntro(true); const t = window.setTimeout(() => setShowIntro(false), 3400); return () => window.clearTimeout(t); }, [battle.id]);
  const enemyRows = [battle.enemies.filter((c) => c.slot >= 6), battle.enemies.filter((c) => c.slot >= 3 && c.slot < 6), battle.enemies.filter((c) => c.slot < 3)];
  const playerRows = [battle.players.filter((c) => c.slot < 3), battle.players.filter((c) => c.slot >= 3 && c.slot < 6), battle.players.filter((c) => c.slot >= 6)];
  return (
    <div className="fixed inset-0 z-40 flex flex-col overflow-y-auto" role="dialog" aria-modal="true" aria-label={`战斗：${stage.name}`}>
      <SceneBackdrop stage={stage} />
      {showIntro && battle.phase === "fighting" && (
        <div className="pointer-events-none fixed inset-x-0 top-[16%] z-30 flex flex-col items-center px-4" aria-hidden>
          <div className="scene-title text-center text-3xl font-black text-white sm:text-4xl" style={{ fontFamily: '"Songti SC","STSong","SimSun",serif', textShadow: "0 3px 0 rgba(0,0,0,.45), 0 0 34px rgba(255,213,79,.75)" }}>
            {sceneForStage(stage).title}
          </div>
          <div className="scene-title mt-1 text-sm font-black tracking-[.3em] text-[#ffd54f]" style={{ textShadow: "0 2px 8px rgba(0,0,0,.85)" }}>{stage.name}</div>
          {(battle.heroBanners ?? []).slice(0, 3).map((h, i) => (
            <div key={i} className="hero-banner mt-2.5 flex max-w-[94vw] items-center gap-2 rounded-r-2xl py-1.5 pl-2 pr-4 shadow-2xl"
              style={{ background: h.side === "player" ? "linear-gradient(90deg,rgba(180,120,10,.95),rgba(16,20,52,.92) 80%)" : "linear-gradient(90deg,rgba(150,30,60,.95),rgba(16,20,52,.92) 80%)", border: "1px solid #ffd54f", animationDelay: `${0.35 + i * 0.3}s` }}>
              <SpiritArt sp={speciesById(h.speciesId)} size={40} variant="full" />
              <span className="text-left text-xs font-black leading-4 text-white" style={{ textShadow: "0 2px 6px rgba(0,0,0,.7)" }}>
                👑 {h.side === "enemy" ? "敌方" : ""}英雄技【{h.name}】激活<br /><span className="text-[#ffe9a8]">{h.desc}</span>
              </span>
            </div>
          ))}
        </div>
      )}
      <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col px-3 pb-safe pt-safe">
        <header className="flex flex-wrap items-center gap-1.5 pt-2">
          <span className="max-w-[46vw] truncate rounded-full px-3 py-1.5 text-sm font-black text-white shadow-lg" style={{ background: "rgba(20,38,92,.88)" }}>
            {stage.name}
          </span>
          <span className="rounded-full px-2.5 py-1.5 text-xs font-black text-white shadow" style={{ background: "rgba(20,38,92,.7)" }}>
            回合数 {battle.rounds} · 我方 {battle.players.filter((c) => !c.summon && c.hp > 0).length}/{battle.players.filter((c) => !c.summon).length} · 敌方 {battle.enemies.filter((c) => c.hp > 0).length}/{battle.enemies.length}
          </span>
          <span className="hidden rounded-full px-2.5 py-1.5 text-xs font-black text-[#ffd166] shadow sm:inline" style={{ background: "rgba(20,38,92,.7)" }}>
            ⚔️ {battle.players.filter((c) => !c.summon).reduce((x, c) => x + powerOf(speciesById(c.speciesId), c.level), 0)} vs {battle.enemies.reduce((x, c) => x + powerOf(speciesById(c.speciesId), c.level), 0)}
          </span>
          <div className="ml-auto flex shrink-0 flex-wrap justify-end gap-1.5">
            {battle.phase === "fighting" && (
              <button type="button" aria-label={`自动释放技能${battle.auto ? "已开启，点击关闭" : "已关闭，点击开启"}`} aria-pressed={battle.auto} onClick={onAutoToggle}
                className="rounded-full px-3 py-1.5 text-sm font-black text-white shadow active:scale-95"
                style={{ background: battle.auto ? "linear-gradient(90deg,#2f5d43,#3f7d55)" : "rgba(20,38,92,.88)", border: battle.auto ? "1px solid #b8f0c8" : "1px solid rgba(255,255,255,.35)" }}>
                {battle.auto ? "🤖 自动开" : "✋ 自动关"}
              </button>
            )}
            <button type="button" aria-label={`切换战斗速度，当前${battle.speed}倍速`} onClick={onSpeed}
              className="rounded-full px-3 py-1.5 text-sm font-black text-white shadow active:scale-95" style={{ background: "rgba(20,38,92,.88)" }}>
              ⏩ {battle.speed}x
            </button>
            {battle.phase === "fighting" && (
              <button type="button" aria-label="跳过战斗，直接结算" onClick={onSkip}
                className="rounded-full px-3 py-1.5 text-sm font-black text-white shadow active:scale-95" style={{ background: "rgba(90,60,160,.92)" }}>
                ⏭️ 跳过
              </button>
            )}
            {battle.phase === "fighting" && (
              <button type="button" aria-label="撤退逃跑" onClick={onFlee}
                className="rounded-full px-3 py-1.5 text-sm font-black text-white shadow active:scale-95" style={{ background: "rgba(160,50,50,.9)" }}>
                🏃 撤退
              </button>
            )}
          </div>
        </header>

        {battle.last?.ult && battle.phase === "fighting" && (
          <div key={battle.last.id} className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-center overflow-hidden"
            style={{ background: `radial-gradient(circle at 50% 46%, ${ELEMENTS[speciesById(battle.last.actorSpeciesId).el].color}66, rgba(8,6,36,.82) 74%)` }} aria-hidden>
            <div className="absolute inset-0" style={{ background: `repeating-conic-gradient(from 0deg at 50% 46%, rgba(255,255,255,.07) 0deg 4deg, transparent 4deg 14deg)` }} />
            <div className="anim-ult-cutin relative flex items-end justify-center" style={{ filter: `drop-shadow(0 0 34px ${ELEMENTS[speciesById(battle.last.actorSpeciesId).el].color})` }}>
              {(battle.last.comboMembers && battle.last.comboMembers.length > 1
                ? battle.last.comboMembers
                : [battle.last.actorSpeciesId]
              ).map((sid, i, arr) => (
                <div key={`${sid}-${i}`} className={i > 0 ? "-ml-10" : ""} style={{ zIndex: arr.length - i, filter: i > 0 ? "drop-shadow(0 0 26px rgba(186,104,200,.95))" : undefined }}>
                  <SpiritArt sp={speciesById(sid)} size={arr.length >= 5 ? 118 : arr.length === 3 ? 148 : arr.length === 2 ? 176 : 224} variant="full" />
                </div>
              ))}
            </div>
            <div className="relative mt-2 text-sm font-black tracking-[.45em] text-[#ffd54f]" style={{ textShadow: "0 2px 10px rgba(0,0,0,.8)" }}>
              {EL_FX[speciesById(battle.last.actorSpeciesId).el]} {battle.last.comboSize === 5 ? "五 人 合 体 技" : battle.last.comboSize === 3 ? "三 人 合 体 技" : battle.last.comboSize === 2 ? "双 人 合 体 技" : speciesById(battle.last.actorSpeciesId).superForm ? "超 杀 技" : "大 招"}
            </div>
            <div className="anim-ult-name relative whitespace-nowrap px-2 text-center text-4xl font-black text-white sm:text-5xl"
              style={{ fontFamily: '"Songti SC","STSong","SimSun",serif', textShadow: `0 3px 0 rgba(0,0,0,.5), 0 0 38px ${ELEMENTS[speciesById(battle.last.actorSpeciesId).el].color}, 0 0 70px rgba(255,180,60,.8)` }}>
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
                  {t ? speciesById(t.speciesId).name : ""} {h.dmg > 0 ? `-${h.dmg}${h.crit ? " 暴击!" : ""}${h.mult > 1 ? " 克制!" : ""}` : `+${-h.dmg}`}
                  {(h.effects ?? []).map((e) => ` ${e.label}`).join("")}
                </span>;
              })}
            </div>
          </div>
        )}

        {/* 普通技能/普攻：技能名横幅 + 元素弹道，谁打谁一眼看清 */}
        {battle.last && !battle.last.ult && battle.phase === "fighting" && (() => {
          const actorSp = speciesById(battle.last.actorSpeciesId);
          const col = ELEMENTS[actorSp.el].color;
          const down = battle.last.actorSide === "enemy";
          return (
            <div key={battle.last.id} className="pointer-events-none relative z-20 mx-auto mt-2 flex w-full max-w-md flex-col items-center" aria-hidden>
              <div className="anim-banner flex items-center gap-2 rounded-r-2xl py-1.5 pl-3 pr-5 shadow-2xl"
                style={{ background: `linear-gradient(90deg, ${col}, rgba(16,20,52,.92) 78%)`, border: `1px solid ${col}`, boxShadow: `0 8px 26px ${col}88` }}>
                <span className="text-xl">{EL_FX[actorSp.el]}</span>
                <span className="text-sm font-black text-white" style={{ textShadow: "0 2px 6px rgba(0,0,0,.7)" }}>
                  {actorSp.name} <span className="text-[#ffd54f]">【{battle.last.skill}】</span>
                  {(() => { const names = [...new Set(battle.last.hits.map((h) => { const t = [...battle.players, ...battle.enemies].find((c) => c.key === h.key); return t ? speciesById(t.speciesId).name : ""; }).filter(Boolean))];
                    return names.length ? <span className="text-white/90"> → {names.slice(0, 3).join("、")}{names.length > 3 ? `等${names.length}只` : ""}</span> : null; })()}
                  <span className="ml-1 text-[11px] text-white/85">{battle.last.kind === "heal" ? "治疗" : battle.last.kind === "shield" ? "护盾" : battle.last.kind === "buff" ? "增益" : battle.last.kind === "debuff" ? "减益" : battle.last.kind === "control" ? "控制" : battle.last.kind === "summon" ? "召唤" : battle.last.kind === "skill" ? "技能" : "普攻"}</span>
                </span>
              </div>
              {battle.last.hits.some((h) => h.dmg > 0) && (
                <div className="relative mt-1 h-10 w-full">
                  <div className="anim-beam absolute left-[12%] right-[12%] top-1/2 h-[7px] -translate-y-1/2 rounded-full"
                    style={{ background: `linear-gradient(90deg, transparent, ${col}, #ffffff, ${col}, transparent)`, boxShadow: `0 0 18px ${col}, 0 0 34px ${col}` }} />
                  <span className={`${down ? "anim-orb-down" : "anim-orb-up"} absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-3xl`}
                    style={{ filter: `drop-shadow(0 0 12px ${col})` }}>{EL_FX[actorSp.el]}</span>
                </div>
              )}
            </div>
          );
        })()}

        {battle.phase === "fighting" && (() => {
          const members: ComboMember[] = battle.players.filter((c) => !c.summon).map((c) => {
            const sp = speciesById(c.speciesId);
            return { key: c.key, chainId: sp.chainId, el: sp.el, prof: professionOf(sp.chainId), charge: c.charge, hp: c.hp };
          });
          const available = COMBOS
            .map((def) => ({ def, matched: matchCombo(def, members) }))
            .filter((x) => x.matched)
            .sort((x, y) => (y.def.size * 100 + (y.def.chains ? 10 : 0) + y.def.mult) - (x.def.size * 100 + (x.def.chains ? 10 : 0) + x.def.mult))
            .slice(0, 4);
          return available.map(({ def, matched }) => {
            const minCharge = Math.min(...matched!.map((m) => m.charge));
            const cdLeft = COMBO_COOLDOWN_ROUNDS - (battle.rounds - (battle.comboUsed?.[def.id] ?? -99));
            const ready = minCharge >= def.charge && cdLeft <= 0;
            const icon = def.size === 5 ? "👑" : def.size === 3 ? "🔱" : def.kind === "明星CP" ? "💞" : "🌀";
            const sizeName = def.size === 5 ? "五人合体技" : def.size === 3 ? "三人合体技" : def.kind === "明星CP" ? "CP合击" : "双人合体技";
            return (
              <button key={def.id} type="button" disabled={!ready} aria-label={`释放${sizeName}${def.name}${ready ? "" : cdLeft > 0 ? "，冷却中" : "，气势不足"}`}
                onClick={() => onCombo(def.id)}
                className={`${ready ? "anim-glow" : ""} mx-auto mt-2 block max-w-[94vw] rounded-full px-5 py-2.5 text-sm font-black text-white transition active:scale-95 disabled:opacity-55`}
                style={{ background: def.size >= 3 ? "linear-gradient(90deg,#8e6a1f,#5d3a72)" : "linear-gradient(90deg,#7d3a56,#5d3a72)", boxShadow: "0 4px 0 rgba(120,30,110,.55)" }}>
                {icon} {sizeName}【{def.name}】{ready ? (battle.auto ? " 自动释放中…" : " 释放!") : cdLeft > 0 ? ` 冷却${cdLeft}回合` : ` 气势 ${minCharge}/${def.charge}`}
              </button>
            );
          });
        })()}

        <div className={battle.last?.ult ? "anim-shake-big" : battle.last?.hits.some((h) => h.crit) ? "anim-shake-screen" : ""}>
        <section className="mt-9" aria-label="敌方阵容">
          {enemyRows.map((row, ri) => row.length > 0 && (
            <div key={ri} className="flex justify-center gap-2 sm:gap-6" style={{ marginTop: ri === 1 ? 6 : 0, transform: ri === 0 ? "scale(.92)" : undefined }}>
              {row.map((c) => <CombatantCard key={c.key} c={c} battle={battle} onUlt={onUlt} onInspect={(cc) => setInspectKey(cc.key)} />)}
            </div>
          ))}
        </section>

        <div className="mx-auto my-2 w-full max-w-md rounded-2xl px-4 py-2 shadow-lg" style={{ background: "rgba(13,18,48,.88)", border: "1px solid rgba(232,197,120,.4)" }} aria-live="polite" aria-label="战斗日志">
          {battle.log.slice(0, logOpen ? 8 : 3).map((line, i) => (
            <p key={`${line}-${i}`} className={i === 0 ? "text-center text-sm font-black leading-5 text-white" : "text-center text-[11px] font-bold leading-4 text-[#aebadd]"}>{line}</p>
          ))}
          {battle.log.length > 3 && (
            <button type="button" aria-label={logOpen ? "收起战斗日志" : "展开全部战斗日志"} aria-expanded={logOpen} onClick={() => setLogOpen(!logOpen)}
              className="mx-auto mt-1 block rounded-full bg-white/15 px-3 py-1 text-[11px] font-black text-white active:scale-95">
              {logOpen ? "收起日志 ▲" : `查看全部日志（${battle.log.length}条）▼`}
            </button>
          )}
          {battle.phase === "fighting" && <p className="mt-0.5 text-center text-[11px] font-bold text-[#ffd166]">{battle.auto ? "🤖 自动战斗中 · 普攻/技能/超杀/合体技自动释放，也可手动提前点放" : "✋ 手动模式 · 普攻与技能自动，气势满时点「🌟 大招!」释放绝招"}</p>}
        </div>

        <section aria-label="我方阵容">
          {playerRows.map((row, ri) => row.length > 0 && (
            <div key={ri} className="flex justify-center gap-2 sm:gap-6" style={{ marginTop: ri === 1 ? 6 : 0, transform: ri === 1 ? "scale(.94)" : undefined }}>
              {row.map((c) => <CombatantCard key={c.key} c={c} battle={battle} onUlt={onUlt} onInspect={(cc) => setInspectKey(cc.key)} />)}
            </div>
          ))}
        </section>
        </div>

        <div className="mt-auto pt-3">
          {battle.phase !== "fighting" && (<div className="fixed inset-0 z-40 overflow-y-auto bg-black/55 p-3 pb-safe pt-safe"><div className="mx-auto flex min-h-full w-full max-w-xl flex-col justify-center">
          {battle.phase === "capture" && (
            <section className={`${panel} anim-pop p-4`} style={panelStyle} aria-label="捕捉精灵">
              <h2 className="text-center text-xl font-black text-[#2b2440]">{battle.capturable.length ? "🎉 战斗胜利！要捕捉哪只精灵？" : "🎉 战斗胜利！（副本挑战不捕捉精灵）"}</h2>
              {battle.captureMsg && <p className="mt-1 text-center text-sm font-black text-[#b07908]" aria-live="polite">{battle.captureMsg}</p>}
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
                      <div className="text-[11px] font-bold text-[#6f6a85]">{shiny ? "✨ 闪光精灵 · 捕捉直接升1星！" : ownedAlready ? "已收集 · 重复可转碎片" : "✨ 新精灵！"}</div>
                      <div className="text-[10px] font-bold text-[#6f6a85]">栖息地 {habitatName(sp)} · 本地区收集 {regionChains(sp.habitat).filter((c) => game.dexCaught.includes(c * 3 + 1)).length}/{regionChains(sp.habitat).length} 链</div>
                      <div className="text-[11px] font-black text-[#2b7a4b]">捕捉率 球{Math.round(captureChance(sp.rarity, "ball", game.capturePity, weakenBonusOf(statusKinds ?? [])) * 100)}% · 高级{Math.round(captureChance(sp.rarity, "super", game.capturePity, weakenBonusOf(statusKinds ?? [])) * 100)}% · {ELEMENTS[sp.el].label}系球{Math.round(captureChance(sp.rarity, "type", game.capturePity, weakenBonusOf(statusKinds ?? [])) * 100)}%{sp.rarity >= 4 ? ` · 传说球${Math.round(captureChance(sp.rarity, "legend", game.capturePity, weakenBonusOf(statusKinds ?? [])) * 100)}%` : ""}</div>
                      <div className="text-[10px] font-bold text-[#6f6a85]">击败残血+10%{(statusKinds?.length ?? 0) > 0 ? ` · 状态削弱+${Math.round((weakenBonusOf(statusKinds ?? []) - 0.1) * 100)}%` : ""}{game.capturePity > 0 ? ` · 保底+${sp.rarity >= 5 ? Math.min(20, game.capturePity * 2) : Math.min(40, game.capturePity * 5)}%` : ""}</div>
                      <div className="mt-1.5 flex gap-1">
                        <button type="button" aria-label={`用精灵球捕捉${sp.name}`} disabled={game.bag.ball <= 0 || !!battle.capturedName || !!battle.captureMsg?.includes("扔出")}
                          onClick={() => onCapture(speciesId, level, "ball")}
                          className="flex-1 rounded-full py-1.5 text-xs font-black text-white transition active:scale-95 disabled:opacity-45"
                          style={{ background: "linear-gradient(180deg,#ff6b6b,#e53935)", boxShadow: "0 8px 20px rgba(3,5,20,.4)" }}>
                          🔴 球 ×{game.bag.ball}
                        </button>
                        <button type="button" aria-label={`用高级球捕捉${sp.name}`} disabled={game.bag.superBall <= 0 || !!battle.capturedName || !!battle.captureMsg?.includes("扔出")}
                          onClick={() => onCapture(speciesId, level, "super")}
                          className="flex-1 rounded-full py-1.5 text-xs font-black text-white transition active:scale-95 disabled:opacity-45"
                          style={{ background: "linear-gradient(180deg,#4a7d9e,#2f5d7d)", boxShadow: "0 8px 20px rgba(3,5,20,.4)" }}>
                          🔵 高级 ×{game.bag.superBall}
                        </button>
                        <button type="button" aria-label={`用${ELEMENTS[sp.el].label}系球捕捉${sp.name}`} disabled={(game.typeBalls[sp.el] ?? 0) <= 0 || !!battle.capturedName || !!battle.captureMsg?.includes("扔出")}
                          onClick={() => onCapture(speciesId, level, "type")}
                          className="flex-1 rounded-full py-1.5 text-xs font-black text-white transition active:scale-95 disabled:opacity-45"
                          style={{ background: `linear-gradient(180deg,${ELEMENTS[sp.el].color},${ELEMENTS[sp.el].color}bb)`, boxShadow: "0 8px 20px rgba(3,5,20,.4)" }}>
                          {ELEMENTS[sp.el].label}系 ×{game.typeBalls[sp.el] ?? 0}
                        </button>
                        {sp.rarity >= 4 && (
                          <button type="button" aria-label={`用传说球捕捉${sp.name}`} disabled={game.bag.legendBall <= 0 || !!battle.capturedName || !!battle.captureMsg?.includes("扔出")}
                            onClick={() => onCapture(speciesId, level, "legend")}
                            className="flex-1 rounded-full py-1.5 text-xs font-black text-[#3a2a08] transition active:scale-95 disabled:opacity-45"
                            style={{ background: "linear-gradient(180deg,#ffe9a8,#e8c578)", boxShadow: "0 8px 20px rgba(3,5,20,.4)" }}>
                            👑 传说 ×{game.bag.legendBall}
                          </button>
                        )}
                      </div>
                      {sp.rarity >= 5 && <div className="mt-1 text-[10px] font-black text-[#ffd54f]">传说精灵：失败有 50% 逃跑（留 +2 碎片线索），上状态+传说球最稳</div>}
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 text-center">
                <BigButton color="#58c96b" ariaLabel="完成捕捉，查看结算" onClick={onSettle}>
                  {battle.capturedName ? `✓ 已捕捉${battle.capturedName}，查看结算` : "不捕捉了，查看结算"}
                </BigButton>
              </div>
            </section>
          )}

          {battle.phase === "settled" && battle.rewards && (
            <section className={`${panel} anim-pop p-5 text-center`} style={panelStyle} aria-label="战斗结算">
              <div className="text-5xl" aria-hidden>🏆</div>
              <h2 className="mt-1 text-2xl font-black text-[#2b2440]">胜利结算</h2>
              <div className="mx-auto mt-3 grid max-w-md grid-cols-2 gap-2 text-left">
                <div className="reward-pop rounded-2xl bg-[#fff3cf] px-3 py-2.5 font-black text-[#7a4d00]" style={{ animationDelay: "0.0s" }}>金币 +{battle.rewards.gold}</div>
                <div className="reward-pop rounded-2xl bg-[#dcf6df] px-3 py-2.5 font-black text-[#2b5a3b]" style={{ animationDelay: "0.16s" }}>全队经验 +{battle.rewards.spiritExp}</div>
                <div className="reward-pop rounded-2xl bg-[#d9f1fd] px-3 py-2.5 font-black text-[#14506e]" style={{ animationDelay: "0.32s" }}>训练师经验 +{battle.rewards.playerExp}</div>
                <div className="reward-pop rounded-2xl bg-[#f3e5f5] px-3 py-2.5 font-black text-[#6a1b9a]" style={{ animationDelay: "0.48s" }}>🎒 {battle.rewards.item ?? "无道具掉落"}</div>
              </div>
              {battle.conditions && (
                <div className="mx-auto mt-3 max-w-md space-y-1 text-left">
                  <div className="text-center text-sm font-black text-[#b07908]">破阵条件（每个达成 +60 金币）</div>
                  {battle.conditions.map((c) => (
                    <div key={c.label} className="rounded-xl px-3 py-1.5 text-sm font-bold" style={{ background: c.done ? "#e6f9e0" : "#f3ecdc", color: c.done ? "#2b5a3b" : "#8a7a55" }}>
                      {c.done ? "✅" : "⬜"} {c.label}
                    </div>
                  ))}
                </div>
              )}
              {battle.capturedName && <p className="mt-3 text-base font-black text-[#2b7a4b]">成功捕捉 {battle.capturedName}！图鉴 {game.dexCaught.length}/{SPECIES.length}</p>}
              {battle.rewards.leveledNames.length > 0 && (
                <p className="mt-2 text-sm font-black text-[#e8590c]">⬆️ {battle.rewards.leveledNames.join("；")}</p>
              )}
              <div className="mt-4 flex justify-center gap-3">
                <BigButton color="#2fb9e8" ariaLabel="再打一次本关" onClick={onRetry}>再来一局</BigButton>
                <BigButton color="#58c96b" ariaLabel="返回大陆" onClick={onClose}>返回大陆</BigButton>
              </div>
            </section>
          )}

          {battle.phase === "defeat" && (
            <section className={`${panel} anim-pop p-5 text-center`} style={panelStyle} aria-label="战斗失败">
              <div className="text-5xl" aria-hidden>💫</div>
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
                <BigButton color="#ff7a2f" ariaLabel="重新挑战本关" onClick={onRetry}>重新挑战</BigButton>
                <BigButton color="#58c96b" ariaLabel="返回大陆休整" onClick={onClose}>回去休整</BigButton>
              </div>
            </section>
          )}
          </div></div>)}
        </div>
      </div>
      {inspect && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label={`${speciesById(inspect.speciesId).name}状态详情`}>
          <div className="anim-pop w-full max-w-sm rounded-[26px] p-4" style={panelStyle}>
            <div className="flex items-start gap-3">
              <SpiritArt sp={speciesById(inspect.speciesId)} size={92} variant="full" />
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-black text-white">{speciesById(inspect.speciesId).name} <span className="text-sm text-[#ffd166]">Lv.{inspect.level}</span></h3>
                <p className="text-xs font-bold text-[#c9c2e0]">❤️ {inspect.hp}/{inspect.maxHp} · 🛡️护盾 {inspect.shield} · ⚡气势 {inspect.charge}/100</p>
                <p className="text-xs font-bold text-[#c9c2e0]">攻击 {Math.round(inspect.atk * (1 + atkUpOf(inspect)))} · 防御 {Math.round(inspect.def * (1 - defDownOf(inspect)))} · 速度 {Math.round(spdOf(inspect))}</p>
              </div>
              <button type="button" aria-label="关闭状态详情" onClick={() => setInspectKey(null)} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 font-black text-white active:scale-95">✕</button>
            </div>
            <div className="mt-2 space-y-1.5">
              {inspect.statuses.length === 0 && inspect.shield <= 0 && <p className="rounded-2xl bg-white/10 px-3 py-2 text-sm font-bold text-[#c9c2e0]">当前没有状态效果，状态健康。</p>}
              {inspect.shield > 0 && <p className="rounded-2xl bg-white/10 px-3 py-2 text-sm font-bold text-white">护盾 {inspect.shield} 点：先抵挡伤害，打破后消失。</p>}
              {inspect.statuses.map((x) => (
                <p key={x.kind} className="rounded-2xl bg-white/10 px-3 py-2 text-sm font-bold text-white">
                  {STATUS_INFO[x.kind].icon} {STATUS_INFO[x.kind].label}{x.stacks > 1 ? ` ×${x.stacks}层` : ""} · 剩余 {x.turns > 90 ? "整场" : `${x.turns}回合`}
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
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden p-6 text-center" role="dialog" aria-modal="true" aria-label={`${from.name}进化为${to.name}`}
      style={{ background: show.isSuper ? "radial-gradient(circle at 50% 42%, #5e35b1, #1a1040 72%)" : "radial-gradient(circle at 50% 42%, #2fb9e8, #14265c 75%)" }}>
      {Array.from({ length: 26 }).map((_, i) => (
        <span key={i} className="star-twinkle pointer-events-none absolute text-yellow-200" aria-hidden
          style={{ left: `${(i * 37) % 100}%`, top: `${(i * 23) % 88}%`, fontSize: 10 + (i % 4) * 6, animationDelay: `${(i % 7) * 0.3}s` }}>✦</span>
      ))}
      <h2 className="relative text-3xl font-black text-white" style={{ textShadow: "0 3px 0 rgba(0,0,0,.35), 0 0 26px rgba(255,213,79,.8)" }}>
        {phase < 2 ? `${from.name} 正在进化为${to.stageLabel}…` : show.isSuper ? `🌟 ${to.stageLabel}成功！` : "✨ 进化成功！"}
      </h2>
      <div className="relative mt-6 flex items-center justify-center">
        <span className="anim-evo-pillar absolute bottom-0 h-80 w-36 rounded-t-full" aria-hidden
          style={{ background: `linear-gradient(180deg, transparent, ${ELEMENTS[to.el].color}66 45%, rgba(255,233,168,.85))`, filter: "blur(6px)" }} />
        <span className="absolute h-64 w-64 rounded-full" style={{ background: `radial-gradient(circle, ${ELEMENTS[to.el].color}88, transparent 68%)`, animation: "spinSlow 9s linear infinite" }} aria-hidden />
        {phase >= 1 && Array.from({ length: 14 }).map((_, i) => (
          <span key={i} className="anim-particle pointer-events-none absolute left-1/2 top-1/2 text-lg" aria-hidden
            style={{ ["--px" as string]: `${Math.cos(i / 14 * Math.PI * 2) * 150}px`, ["--py" as string]: `${Math.sin(i / 14 * Math.PI * 2) * 150}px`, animationDelay: `${i * 0.05}s` }}>✦</span>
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
            <span className="rounded-full bg-white/15 px-3 py-1 text-white">战力 {show.before}</span>
            <span className="text-2xl text-[#ffd54f]" aria-hidden>⬆</span>
            <span className="rounded-full bg-[#ffd54f] px-3 py-1 text-[#7a4d00]">战力 {show.after}（+{show.after - show.before}）</span>
          </div>
          {show.isSuper && <p className="mt-2 text-sm font-black text-[#e1bee7]">解锁专属大招【{to.skills[2]}】！</p>}
          <div className="mt-5">
            <BigButton color="#ff7a2f" ariaLabel="太棒了，关闭进化演出" onClick={onClose}>太棒了！</BigButton>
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
  const chainGot = (chain: number) => game.dexCaught.some((id) => speciesById(id).chainId === chain);
  const totalStar = STAR_CHAINS.filter(chainGot).length;

  const badges = badgesOf(game);
  /* 明星三档获取：当代好得难养（单场入门挑战）；上古/至高多阶段（信物→试炼→本体战，CP助阵） */
  const starLevel = (tier: number, idx: number) => tier === 0 ? 16 + idx * 2 : tier === 1 ? 36 + idx * 2 : 46 + idx;
  const tokenNeed = (tier: number) => tier === 1 ? 3 : 5;
  const cpPartner = (chain: number) => { const cp = CP_PAIRS.find((x) => x.a === chain || x.b === chain); return cp ? (cp.a === chain ? cp.b : cp.a) : chain; };
  const minions = (el: ElementId, n: number) => SPECIES.filter((x) => x.stage === 1 && x.el === el && x.rarity >= 3 && !STAR_CHAIN_IDS.has(x.chainId)).slice(0, n).map((x) => x.id);
  const challenge = (chain: number, idx: number, groupName: string, tier = 0) => {
    const base = speciesById(chain * 3 + 1);
    const level = starLevel(tier, idx);
    if (tier === 0) {
      onChallenge({
        id: `star-${chain}`, region: REGIONS[16]!, regionIndex: 16, index: 2, globalIndex: 99,
        name: `${groupName}挑战 · ${base.name}`, isBoss: true, level, teamSize: 4, energy: 0,
        recommendPower: Math.round(powerOf(speciesById(chain * 3 + 2), level + 2) * 2.6),
        poolIds: [chain * 3 + 2, ...minions(base.el, 3)],
      }, base.id);
      return;
    }
    if (tier === 2 && (badges < 18 || game.eliteCleared < 5)) {
      showToast(`👑 至高神话需集齐 18 徽章并击败冠军后开放（徽章 ${badges}/18 · 四天王进度 ${game.eliteCleared}/5）。`);
      return;
    }
    if (!game.starTrial.includes(chain)) {
      onChallenge({
        id: `startry-${chain}`, region: REGIONS[16]!, regionIndex: 16, index: 2, globalIndex: 99,
        name: `${groupName}试炼关卡 · ${base.name}`, isBoss: true, level: level - 4, teamSize: 5, energy: 0,
        recommendPower: Math.round(powerOf(speciesById(chain * 3 + 3), level - 2) * 3.4),
        poolIds: [cpPartner(chain) * 3 + 3, ...minions(base.el, 4)],
      }, -1);
      return;
    }
    const tokens = game.starTokens[String(chain)] ?? 0;
    if (tokens < tokenNeed(tier)) {
      showToast(`🌟 本体战需 ${tokenNeed(tier)} 枚【${base.name}信物】（现有 ${tokens}）：打地区 Boss / 连锁探索掉落。`);
      return;
    }
    update((g) => ({ ...g, starTokens: { ...g.starTokens, [String(chain)]: (g.starTokens[String(chain)] ?? 0) - tokenNeed(tier) } }));
    showToast(`🌟 消耗 ${tokenNeed(tier)} 枚信物，明星本体战开始！失败得 1 枚明星碎片保底。`);
    onChallenge({
      id: `starfinal-${chain}`, region: REGIONS[16]!, regionIndex: 16, index: 2, globalIndex: 99,
      name: `${groupName}本体战 · ${base.name}`, isBoss: true, level, teamSize: 5, energy: 0,
      recommendPower: Math.round(powerOf(speciesById(chain * 3 + 3), level + 2) * 4.2),
      poolIds: [chain * 3 + 3, cpPartner(chain) * 3 + 3, ...minions(base.el, 3)],
    }, base.id);
  };
  const summonByShards = (chain: number) => {
    const base = speciesById(chain * 3 + 1);
    if ((game.starShards[String(chain)] ?? 0) < 5) return;
    const member: Owned = { uid: uid(), speciesId: base.id, level: 10, exp: 0, star: 0, affection: 20, talent: null, rune: 0, ...randomNatureIv() };
    update((g) => ({ ...g, starShards: { ...g.starShards, [String(chain)]: (g.starShards[String(chain)] ?? 0) - 5 },
      owned: [...g.owned, member], dexCaught: Array.from(new Set([...g.dexCaught, base.id])) }));
    showToast(`🌟 明星碎片召唤成功！${base.name}（幼年形态）加入家园仓库——养大它可是长线工程。`);
  };

  const teamPowerNow = game.team.map((u) => game.owned.find((o) => o.uid === u)).filter((o): o is Owned => !!o)
    .reduce((x, o) => x + ownedPower(o), 0);
  const teamRecommend = (chains: number[], tier: number) =>
    Math.round(chains.reduce((x, c) => x + powerOf(speciesById(c * 3 + 3), STAR_TEAM[tier]!.level), 0) * STAR_TEAM[tier]!.statMult * 1.9);
  const teamChallenge = (bondId: string, chains: number[], groupName: string, tier: number) => {
    if (tier === 2 && (badges < 18 || game.eliteCleared < 5)) {
      showToast(`👑 至高神话团战需集齐 18 徽章并击败冠军后开放（徽章 ${badges}/18 · 四天王进度 ${game.eliteCleared}/5）。`);
      return;
    }
    const rec = teamRecommend(chains, tier);
    if (teamPowerNow < rec * 0.75) showToast(`⚠️ 阵容战力 ${teamPowerNow} 远低于推荐 ${rec}，明星团会集火治疗与残血——先侦查敌阵、换克制系别再战！`);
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
          <div className="text-4xl" aria-hidden>{bond.icon}</div>
          <h3 className="text-2xl font-black" style={{ color: bondId === "yaotian" ? "#7a4d00" : "#ffd54f", textShadow: bondId === "yaotian" ? "0 1px 0 #fff" : "0 2px 10px rgba(0,0,0,.6)" }}>{bond.name}</h3>
          <p className="mx-auto mt-1 max-w-md text-xs font-bold leading-relaxed" style={{ color: bondId === "yaotian" ? "#8a6a2a" : "#d1c4e9" }}>{bond.intro}</p>
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="rounded-full px-3 py-1 text-sm font-black text-white shadow" style={{ background: "rgba(20,38,92,.88)" }}>收集进度 {got}/5</span>
            <button type="button" aria-label={`阅读${bond.name}共同故事`} onClick={() => setStoryBond(bond)}
              className="rounded-full px-3 py-1.5 text-sm font-black text-white shadow transition active:scale-95" style={{ background: "linear-gradient(90deg,#5d3a72,#3d2c63)" }}>
              📖 共同故事
            </button>
            {got >= 5 && (
              <button type="button" aria-label={`领取${claimLabel}`} disabled={claimed}
                onClick={() => { update((g) => ({ ...reward(g), achievementsClaimed: [...g.achievementsClaimed, claimId] })); showToast(`🏆 ${claimLabel}领取成功！`); }}
                className="anim-glow rounded-full px-3 py-1.5 text-sm font-black text-[#7a4d00] shadow transition active:scale-95 disabled:opacity-50" style={{ background: "linear-gradient(180deg,#ffe082,#ffc93c)" }}>
                {claimed ? "奖励已领取" : `🎁 ${claimLabel}`}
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
                <span className="text-base font-black text-[#ffd54f]">⚔️ {bond.name}整队战 {clearedTeam ? "✓已首通" : ""}</span>
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-black text-white">Lv.{STAR_TEAM[tier]!.level}{tier === 2 ? " · 全属性×1.22" : tier === 1 ? " · 全属性×1.04" : ""} · {STAR_TEAM[tier]!.roundLimit}回合限时</span>
                <span className="rounded-full px-2 py-0.5 text-[11px] font-black" style={{ background: teamPowerNow >= rec ? "#2b7a4b" : "#b3541e", color: "#fff" }}>
                  推荐战力 {rec} · 你 {teamPowerNow}{teamPowerNow >= rec ? " ✓" : "（不足）"}
                </span>
              </div>
              <p className="mt-1 text-[11px] font-bold leading-4 text-[#e6e2ff]">
                {STAR_TEAM[tier]!.label}。整团超级进化整队上阵：团羁绊+18%、英雄技全激活、开场气势{STAR_TEAM[tier]!.charge}，AI集火残血/治疗、控制盯关键位；团长半血狂怒并召CP援军合击，成员倒下触发团怒。
              </p>
              <p className="mt-1 text-[11px] font-black leading-4 text-[#ffe9a8]">
                🔭 战前侦查：{chains.map((c) => { const sp2 = speciesById(c * 3 + 3); const hero = heroSkillOf(c); return `${sp2.name}（${ELEMENTS[sp2.el].label}·${PROFESSION_INFO[professionOf(c)].name}${hero ? `·${hero.specialDesc}` : ""}）`; }).join(" / ")}
              </p>
              <p className="mt-1 text-[11px] font-bold leading-4 text-[#b8f0c8]">
                🎁 首通：称号「{bond.name}征服者」+ 钻石{150 + tier * 150} + 进化石/糖果/碎片{tier >= 1 ? " + 全团信物各2" : ""}{tier === 2 ? " + 传说球" : ""}；重复挑战给碎片/糖果养成材料。
              </p>
              <button type="button" aria-label={`挑战${bond.name}整队战`} onClick={() => teamChallenge(bondId, chains, bond.name, tier)}
                className="mt-2 w-full rounded-full py-2.5 text-sm font-black text-white transition active:scale-95"
                style={{ background: locked ? "linear-gradient(180deg,#757575,#424242)" : "linear-gradient(180deg,#ff8a5c,#c62828)", boxShadow: "0 4px 0 rgba(120,20,20,.55)" }}>
                {locked ? `🔒 需18徽章+冠军（${badges}/18·${game.eliteCleared}/5）` : `⚔️ 整队战开打（推荐 ${rec}）`}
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
                <button type="button" aria-label={`查看${superSp.name}图鉴与故事`} onClick={() => onDex(superSp.id)} className="active:scale-95">
                  <span className={gotIt ? "anim-bob block" : "block"} style={{ filter: gotIt ? "drop-shadow(0 0 10px rgba(255,201,60,.8))" : "grayscale(.85) brightness(.55)" }}>
                    <SpiritArt sp={superSp} size={76} variant="full" silhouette={!gotIt} />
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
                      {tier === 0 ? `入门挑战 Lv.${level} · 养大极难` : tier === 2 && (badges < 18 || game.eliteCleared < 5)
                        ? `🔒 需18徽章+冠军（${badges}/18·${game.eliteCleared}/5）`
                        : `信物 ${tokens}/${tokenNeed(tier)} · 试炼${trialDone ? "✓" : "未过"} · 碎片 ${shards}/5`}
                    </span>
                    <button type="button" aria-label={`挑战赢得${base.name}`}
                      onClick={() => challenge(chain, idx, bond.name, tier)}
                      className="mt-1 w-full rounded-full py-1.5 text-[11px] font-black text-white transition active:scale-95"
                      style={{ background: "linear-gradient(180deg,#ff8a5c,#e64a19)", boxShadow: "0 8px 20px rgba(3,5,20,.4)" }}>
                      {tier === 0 ? "⚔️ 挑战赢得" : !trialDone ? "⚔️ 试炼关卡" : "👑 明星本体战"}<br />Lv.{tier > 0 && !trialDone ? level - 4 : level} 推荐 {Math.round(powerOf(speciesById(chain * 3 + 3), level + 2) * (tier === 0 ? 2.0 : 4.2))}
                    </button>
                    {tier > 0 && shards >= 5 && (
                      <button type="button" aria-label={`用明星碎片召唤${base.name}`} onClick={() => summonByShards(chain)}
                        className="mt-1 w-full rounded-full py-1 text-[10px] font-black text-[#3a2a08] transition active:scale-95"
                        style={{ background: "linear-gradient(180deg,#ffe9a8,#e8c578)" }}>
                        🌟 碎片召唤幼年
                      </button>
                    )}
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
      <p className="mt-1 text-center text-sm font-bold text-[#5b4a8a]">三档六团 · 30 名传说成员 · 总进度 {totalStar}/30<br />当代明星好得难养（入门挑战赢得，升级经验×2）；上古/至高多阶段挑战（信物→试炼→本体战），至高需 18 徽章+冠军。每团另有整队战：整团上阵+CP援军合击+团怒+限时破阵，首通给称号与稀有材料！</p>

      <h3 className="mt-4 text-center text-lg font-black text-[#7a4d00]">第一档 · 当代明星</h3>
      {groupSection("yaotian", STAR_CHAINS_A, STAR_TITLES_A, "starA", 0)}
      {groupSection("yuanyue", STAR_CHAINS_B, STAR_TITLES_B, "starB", 0)}
      <h3 className="mt-5 text-center text-lg font-black text-[#7a4d00]">第二档 · 上古传说（难度更高）</h3>
      {groupSection("tianming", STAR_CHAINS_C, STAR_TITLES_C, "starC", 1)}
      {groupSection("niming", STAR_CHAINS_D, STAR_TITLES_D, "starD", 1)}
      <h3 className="mt-5 text-center text-lg font-black text-[#7a4d00]">第三档 · 至高神话（终极目标）</h3>
      {groupSection("cangqiong", STAR_CHAINS_E, STAR_TITLES_E, "starE", 2)}
      {groupSection("youming", STAR_CHAINS_F, STAR_TITLES_F, "starF", 2)}

      {totalStar >= 30 && (
        <div className="mt-3 text-center">
          <BigButton color="#8e44ad" ariaLabel="领取双团集齐大奖与称号" disabled={game.achievementsClaimed.includes("starAll")}
            onClick={() => { update((g) => ({ ...g, gems: g.gems + 300, achievementsClaimed: [...g.achievementsClaimed, "starAll"] })); showToast("👑 获得称号「昼夜双辉」+ 钻石 300！"); }}>
            {game.achievementsClaimed.includes("starAll") ? "👑 称号「昼夜双辉」已获得" : "👑 六团全集齐！领取称号「昼夜双辉」"}
          </BigButton>
        </div>
      )}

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
                  <span className="text-xl" aria-hidden>💞</span>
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

      {(() => {
        const specific = COMBOS.filter((c) => c.chains);
        const unlocked = specific.filter((c) => c.chains!.every((chain) => chainGot(chain)));
        return (
          <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="合体技图鉴">
            <h3 className="text-base font-black text-[#2b2440]">🌀 合体技图鉴（双人{COMBO_DUO.length}组 · 三人{COMBO_TRIO.length}组 · 五人{COMBO_FIVE.length}组）</h3>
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
                    <span className="text-lg" aria-hidden>{def.size === 5 ? "👑" : def.size === 3 ? "🔱" : def.kind === "明星CP" ? "💞" : "🌀"}</span>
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

      <section className={`${panel} mt-3 p-4`} style={panelStyle} aria-label="普通羁绊组">
        <h3 className="text-base font-black text-[#2b2440]">羁绊团体（{BONDS.length} 组）</h3>
        <p className="mt-0.5 text-xs font-bold text-[#6f6a85]">同组精灵一起上阵属性 +8%，集齐整组 +18%。收集组员逐步解锁共同故事章节。</p>
        <div className="mt-2 space-y-2">
          {BONDS.filter((b) => !b.star).map((b) => {
            const got = b.chains.filter(chainGot).length;
            return (
              <div key={b.id} className="flex items-center gap-2 rounded-3xl bg-white/75 p-3 shadow-inner">
                <span className="text-3xl" aria-hidden>{b.icon}</span>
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
                <button type="button" aria-label={`阅读${b.name}共同故事`} onClick={() => setStoryBond(b)}
                  className="shrink-0 rounded-full px-3 py-2 text-xs font-black text-white shadow transition active:scale-95" style={{ background: "linear-gradient(90deg,#5d3a72,#3d2c63)" }}>
                  📖 故事
                </button>
              </div>
            );
          })}
        </div>
      </section>

    </div>
    {storyBond && <BondStory bond={storyBond} game={game} onClose={() => setStoryBond(null)} />}
    </>
  );
}

function BondStory({ bond, game, onClose }: { bond: BondGroup; game: GameState; onClose: () => void }) {
  const got = bond.chains.filter((c) => game.dexCaught.some((id) => speciesById(id).chainId === c)).length;
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 sm:items-center" role="dialog" aria-modal="true" aria-label={`${bond.name}共同故事`}>
      <div className="anim-slide-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-[28px] p-5 pb-safe sm:rounded-[28px]" style={panelStyle}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-[#2b2440]">{bond.name} · 共同故事</h2>
          <button type="button" aria-label="关闭共同故事" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3ecdc] text-lg font-black text-[#8a7a55] active:scale-95">✕</button>
        </div>
        <p className="mt-1 text-sm font-bold text-[#6f6a85]">{bond.intro}</p>
        <p className="mt-1 text-xs font-black text-[#2b7a4b]">已收集组员 {got}/{bond.chains.length} · 收集更多组员解锁后续章节</p>
        {bond.chapters.map((ch, i) => {
          const unlocked = got >= i + 1;
          return (
            <section key={ch.title} className="mt-4" aria-label={ch.title}>
              <h3 className="text-base font-black text-[#2b2440]">{unlocked ? ch.title : `🔒 ${ch.title}（收集 ${i + 1} 名组员解锁）`}</h3>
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
