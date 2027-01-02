import { memo } from "react";
import type { Species } from "./data";
import { ELEMENTS, STAR_CHAINS } from "./data";
import startersSheet from "../assets/spirits-starters.webp";
import starsLightSheet from "../assets/spirits-stars-light.webp";
import starsDarkSheet from "../assets/spirits-stars-dark.webp";
import ordinarySheet from "../assets/spirits-ordinary.webp";
import evoA from "../assets/evo-a.webp";
import evoB from "../assets/evo-b.webp";
import evoC from "../assets/evo-c.webp";
import evoD from "../assets/evo-d.webp";
import humFire from "../assets/spirits-hum-fire.webp";
import humWaterIce from "../assets/spirits-hum-waterice.webp";
import humGrassWind from "../assets/spirits-hum-grasswind.webp";
import humLightDark from "../assets/spirits-hum-lightdark.webp";
import humElecRock from "../assets/spirits-hum-elecrock.webp";
import beastA from "../assets/spirits-beast-a.webp";
import beastB from "../assets/spirits-beast-b.webp";
import beastC from "../assets/spirits-beast-c.webp";
import beastD from "../assets/spirits-beast-d.webp";
import beastE from "../assets/spirits-beast-e.webp";
import beastF from "../assets/spirits-beast-f.webp";
import beastG from "../assets/spirits-beast-g.webp";
import beastH from "../assets/spirits-beast-h.webp";
import { EXPANSION_ART_MAP } from "./artmap";
import { EXPANSION2_ART_MAP } from "./artmap2";
import { EXPANSION3_ART_MAP } from "./artmap3";
import newA from "../assets/spirits-new-a.webp";
import newB from "../assets/spirits-new-b.webp";
import newC from "../assets/spirits-new-c.webp";
import newD from "../assets/spirits-new-d.webp";
import starsFixSheet from "../assets/spirits-stars-fix.webp";
import fill00 from "../assets/spirits-fill-00.webp";
import fill01 from "../assets/spirits-fill-01.webp";
import fill02 from "../assets/spirits-fill-02.webp";
import fill03 from "../assets/spirits-fill-03.webp";
import fill04 from "../assets/spirits-fill-04.webp";
import fill05 from "../assets/spirits-fill-05.webp";
import fill06 from "../assets/spirits-fill-06.webp";
import fill07 from "../assets/spirits-fill-07.webp";
import fill08 from "../assets/spirits-fill-08.webp";
import fill09 from "../assets/spirits-fill-09.webp";
import fill10 from "../assets/spirits-fill-10.webp";
import fill11 from "../assets/spirits-fill-11.webp";
import fill12 from "../assets/spirits-fill-12.webp";
import fill13 from "../assets/spirits-fill-13.webp";
import fill14 from "../assets/spirits-fill-14.webp";
import fill15 from "../assets/spirits-fill-15.webp";
import fill16 from "../assets/spirits-fill-16.webp";
import fill17 from "../assets/spirits-fill-17.webp";
import fill18 from "../assets/spirits-fill-18.webp";
import fill19 from "../assets/spirits-fill-19.webp";
import fill20 from "../assets/spirits-fill-20.webp";
import fill21 from "../assets/spirits-fill-21.webp";
import fill22 from "../assets/spirits-fill-22.webp";
import fill23 from "../assets/spirits-fill-23.webp";
import fill24 from "../assets/spirits-fill-24.webp";
import fill25 from "../assets/spirits-fill-25.webp";
import fill26 from "../assets/spirits-fill-26.webp";
import fill27 from "../assets/spirits-fill-27.webp";
import fill28 from "../assets/spirits-fill-28.webp";
import fill29 from "../assets/spirits-fill-29.webp";
import { STAGE_ART_MAP } from "./artmap4";
import stage00 from "../assets/spirits-stage-00.webp";
import stage01 from "../assets/spirits-stage-01.webp";
import stage02 from "../assets/spirits-stage-02.webp";
import stage03 from "../assets/spirits-stage-03.webp";
import stage04 from "../assets/spirits-stage-04.webp";
import stage05 from "../assets/spirits-stage-05.webp";
import stage06 from "../assets/spirits-stage-06.webp";
import stage07 from "../assets/spirits-stage-07.webp";
import stage08 from "../assets/spirits-stage-08.webp";
import stage09 from "../assets/spirits-stage-09.webp";
import stage10 from "../assets/spirits-stage-10.webp";
import stage11 from "../assets/spirits-stage-11.webp";
import stage12 from "../assets/spirits-stage-12.webp";
import fusion0 from "../assets/spirits-fusion-0.webp";
import fusion1 from "../assets/spirits-fusion-1.webp";
import fusion2 from "../assets/spirits-fusion-2.webp";
import fusion3 from "../assets/spirits-fusion-3.webp";
import redrawV158 from "../assets/spirits-redraw-v158.webp";

/**
 * 精灵立绘：每条进化链三阶段独立立绘（162/162）。
 * - 初始三链：3×3 图集，每行一条链，列 = 阶段。
 * - 超级进化（stage 2）：明星光明/暗黑 5×3 图集 + 普通 5×5 图集（4 链有专属超级格）。
 * - 幼年期（stage 0）/ 成年期（stage 1）：evo-a/b/c（5×5）+ evo-d（5×6）四张进化图集，
 *   覆盖明星 30 链 + 普通 21 链的全部一、二阶段；evo-d 末行另有吞天鲸皇/不周山龟/世界树菇皇
 *   三张主体清晰的超级进化专属立绘，覆盖旧图集的景色感格子。
 */
interface Cell { src: string; cols: number; rows: number; col: number; row: number }

const STAR_LIGHT = [25, 3, 13, 21, 17, 36, 38, 40, 42, 48, 24, 44, 46, 52, 51];
const STAR_DARK = [31, 2, 30, 14, 6, 37, 39, 41, 43, 49, 28, 45, 47, 53, 50];
const ORDINARY = [1, 5, 7, 9, 10, 11, 12, 15, 16, 18, 19, 20, 22, 23, 26, 27, 29, 32, 33, 34, 35];
/** 普通图集末行 4 格：指定链的超级进化专属立绘（链 id -> 格子序号）。
 *  27 圣光神鹿/34 山岳岩龙不用末行格：末行是鹿角女神/火龙，与名字物种/系别不符，
 *  回到普通图集本格（圣光神鹿=阳光神鹿、山岳岩龙=岩石巨龙）。 */
const ORDINARY_SUPER: Record<number, number> = { 23: 21, 26: 24 };
/**
 * 明星名图修复图集（spirits-stars-fix.webp，4×3）：2026-12-31 明星 30 链逐只目检后
 * 重绘的物种错位形态，键 = `${chainId}-${stage}`，值 = 格子序号。
 * 25 七彩神麒麟三阶段（原图是七彩独角兽，幼年/成年还与太阳神鸟格位互换成小鸡/凤凰）；
 * 44 极光冰凰幼年（原独角小马）+超级（原冰雪女神）；53 裂天魔熊成年（原石头人）；
 * 28 永夜猫神（原猫耳少女）；41 枯荣魔君（原藤蔓少女）；30 暗影幽魂（原女性，与鬼王不一致）；
 * 36 天火灵凰/神凰（原凤凰女神）；48 圣光天帝（原独角天马，去角）。
 */
const STAR_FIX: Record<string, number> = {
  "25-0": 0, "25-1": 1, "25-2": 2,
  "44-0": 3, "44-2": 4,
  "53-1": 5, "28-2": 6, "41-2": 7, "30-1": 8,
  "36-1": 9, "36-2": 10, "48-2": 11,
};
/** evo-d 末行 3 格超级进化专属立绘（链 id -> 格子序号）：巨鲸/山龟/菇皇主体清晰版 */
const EVO_D_SUPER: Record<number, number> = { 6: 27, 32: 28, 10: 29 };
const STARTER_ROW: Record<number, number> = { 0: 0, 4: 1, 8: 2 };

const at = (src: string, cols: number, rows: number, i: number): Cell =>
  ({ src, cols, rows, col: i % cols, row: Math.floor(i / cols) });

/** 幼年期/成年期立绘定位：与四张进化图集的格子顺序严格对应。 */
function evoCell(chainId: number, stage: 0 | 1): Cell | null {
  const li = STAR_LIGHT.indexOf(chainId);
  if (li >= 0) {
    if (stage === 0) return at(evoA, 5, 5, li);                    // evo-a 格 0-14
    if (li < 10) return at(evoA, 5, 5, 15 + li);                   // evo-a 格 15-24
    return at(evoB, 5, 5, li - 10);                                // evo-b 格 0-4
  }
  const di = STAR_DARK.indexOf(chainId);
  if (di >= 0) {
    if (stage === 0) return at(evoB, 5, 5, 5 + di);                // evo-b 格 5-19
    if (di < 5) return at(evoB, 5, 5, 20 + di);                    // evo-b 格 20-24
    return at(evoC, 5, 5, di - 5);                                 // evo-c 格 0-9
  }
  const oi = ORDINARY.indexOf(chainId);
  if (oi >= 0) {
    if (stage === 0) return oi < 15 ? at(evoC, 5, 5, 10 + oi) : at(evoD, 5, 6, oi - 15);
    return at(evoD, 5, 6, 6 + oi);                                 // evo-d 格 6-26
  }
  return null;
}

/**
 * 新增 306 链立绘覆盖：类人形 108 链全部有专属格（5 张类人形图集），
 * 兽形 198 链全部有专属格（8 张兽形图集 beast-a..h），合计 306/306 链全覆盖，无占位。
 * v1.1.0 起分阶段补图（artmap4）：明星/传奇/初始及史诗、普通各 50 链每阶段独立格；
 * 其余扩充链仍三阶段共用一格缩放区分，图鉴明示分批进度。
 */
const SHEETS: Record<string, string> = {
  humFire, humWaterIce, humGrassWind, humLightDark, humElecRock,
  beasta: beastA, beastb: beastB, beastc: beastC, beastd: beastD,
  beaste: beastE, beastf: beastF, beastg: beastG, beasth: beastH, newA, newB, newC, newD,
  fill00, fill01, fill02, fill03, fill04, fill05, fill06, fill07, fill08, fill09, fill10, fill11, fill12, fill13, fill14, fill15, fill16, fill17, fill18, fill19, fill20, fill21, fill22, fill23, fill24, fill25, fill26, fill27, fill28, fill29,
  stage00, stage01, stage02, stage03, stage04, stage05, stage06, stage07, stage08, stage09, stage10, stage11, stage12,
};
/** 扩充链立绘：306 链见 artmap.ts，新增 840 链见 artmap2.ts（100 链）+ artmap3.ts（740 链补齐），全 1200 链零占位。 */
const EXPANSION_ART: Record<number, Cell> = Object.fromEntries(
  Object.entries({ ...EXPANSION_ART_MAP, ...EXPANSION2_ART_MAP, ...EXPANSION3_ART_MAP }).map(([chainId, [sheet, cell]]) => [chainId, at(SHEETS[sheet]!, 5, 5, cell)]),
);
export const EXPANSION_ART_COUNT = Object.keys(EXPANSION_ART).length;

const FUSION_SHEETS = [fusion0, fusion1, fusion2, fusion3];
/** v1.5.8 点名重绘图集（5×3）：炎帝古龙(东方金龙)与熔心魔帝(西方黑魔龙)造型彻底区分；
 *  噬月天狼/七彩神麒麟/御风神驹重绘帅气版（究极+超级）；冥界鬼王全五阶段统一男性鬼王造型。 */
const REDRAW_V158: Record<number, number> = {
  9: 0, 114: 1, 96: 2, 78: 3, 66: 4,          // 究极：炎帝古龙/熔心魔帝/噬月天狼/七彩神麒麟/御风神驹
  3603: 5, 3631: 6, 3627: 7, 3621: 8, 3617: 9, // 超级进化对应形态
  91: 10, 3624: 11, 92: 12, 3625: 13, 93: 14, // 冥界鬼王链：小幽灵→影幽灵→暗影幽魂→冥界鬼将→冥界鬼王
};
function cellOf(sp: Species): Cell | null {
  const redraw = REDRAW_V158[sp.id];
  if (redraw !== undefined) return at(redrawV158, 5, 3, redraw);
  // 合体精灵独立立绘：90 只，4 张 5×5 图集按配方顺序
  if (sp.id >= 10000) {
    const i = sp.id - 10001;
    return at(FUSION_SHEETS[Math.floor(i / 25)]!, 5, 5, i % 25);
  }
  // v1.1.0 分阶段立绘优先：新增形态与本轮补图的幼年/成年形态都有独立格子
  const stageArt = STAGE_ART_MAP[sp.id];
  if (stageArt) return at(SHEETS[stageArt[0]]!, 5, 5, stageArt[1]);
  // 旧三形态在新链长中的位置：幼年=0、中间成熟/成年=1、终局（超级/究极）=2
  const artStage = sp.stage === 0 ? 0 : sp.isFinal ? 2 : 1;
  const fix = STAR_FIX[`${sp.chainId}-${artStage}`];
  if (fix !== undefined) return at(starsFixSheet, 4, 3, fix);
  // 24 太阳神鸟幼年/成年：evo 图集里它与麒麟格位互换（原图是独角兽），
  // 真身在 evo-a 格 0（光羽雀雏鸟）/ 格 15（晨曦凤雀）。
  if (sp.chainId === 24 && artStage === 0) return at(evoA, 5, 5, 0);
  if (sp.chainId === 24 && artStage === 1) return at(evoA, 5, 5, 15);
  if (sp.chainId >= 54) return EXPANSION_ART[sp.chainId] ?? null;
  const starterRow = STARTER_ROW[sp.chainId];
  if (starterRow !== undefined) {
    return { src: startersSheet, cols: 3, rows: 3, col: artStage, row: starterRow };
  }
  if (artStage < 2) {
    const cell = evoCell(sp.chainId, artStage as 0 | 1);
    if (cell) return cell;
  }
  if (EVO_D_SUPER[sp.chainId] !== undefined) return at(evoD, 5, 6, EVO_D_SUPER[sp.chainId]!);
  const li = STAR_LIGHT.indexOf(sp.chainId);
  if (li >= 0) return at(starsLightSheet, 5, 3, li);
  const di = STAR_DARK.indexOf(sp.chainId);
  if (di >= 0) return at(starsDarkSheet, 5, 3, di);
  if (ORDINARY_SUPER[sp.chainId] !== undefined) return at(ordinarySheet, 5, 5, ORDINARY_SUPER[sp.chainId]!);
  const oi = Math.max(0, ORDINARY.indexOf(sp.chainId));
  return at(ordinarySheet, 5, 5, oi);
}

/** 专属称号前缀（原创），如「焰皇 · 九曜天狐」。
 *  v1.5.0 修：只有明星链与传说（rarity 5）究极形态才有专属称号；
 *  普通/稀有/史诗精灵进化只显示新名字，不再个个提示 XX帝/XX君。 */
export const STAGE_TITLE: Record<string, string> = {
  fire: "焰皇", water: "沧澜君", grass: "森罗主", electric: "雷霆帝", ice: "霜华帝",
  wind: "御风君", light: "曜光主", dark: "永夜君", rock: "镇岳帝",
};
export const titledName = (sp: Species): string =>
  sp.isFinal && (STAR_CHAINS.includes(sp.chainId) || sp.rarity === 5)
    ? `${STAGE_TITLE[sp.el] ?? "神"} · ${sp.name}`
    : sp.name;

export const SpiritArt = memo(function SpiritArt({ sp, size = 96, silhouette = false, fluid = false, variant = "card", eager = false }: {
  sp: Species; size?: number; silhouette?: boolean; fluid?: boolean;
  /** full = 全身站姿立绘（无头像框、脚下光圈、边缘融入场景）；card = 竖版全身卡面（头到脚完整）；
      avatar = 方形头部特写（技能横幅头像，主体放大居中） */
  variant?: "full" | "card" | "avatar";
  /** 战斗/特写等首屏关键立绘立即加载，其余懒加载+异步解码防卡顿 */
  eager?: boolean;
}) {
  const cell = cellOf(sp);
  const el = ELEMENTS[sp.el].color;
  const stage = sp.stage;
  const whaleFocus = sp.chainId === 6 && sp.isFinal;
  // 仍共用一图的扩充链靠缩放区分阶段；已有独立阶段图的形态完整呈现不裁切
  const sharedArt = sp.chainId >= 54 && sp.id < 10000 && !STAGE_ART_MAP[sp.id];
  const artStage = sp.stage === 0 ? 0 : sp.isFinal ? 2 : 1;
  const zoom = whaleFocus ? 1.06 : sharedArt ? [0.84, 0.96, 1.1][artStage]! : 0.98;
  /* 安全裁切（v1.4.0 修头像漏图）：旧版用 transform scale(zoom<1) 缩小整张图集，
     邻格内容从边缘露进来（初级进化最明显）。新版裁切窗口严格内缩在格内：
     窗口占格比例 crop=0.90/zoom（幼年 0.96 更小主体、终局 0.82 更大主体），
     窗口四边距格边至少 1.5% 格宽，任何缩放都露不出邻格。 */
  const crop = variant === "avatar" ? 0.58 : Math.min(0.96, Math.max(0.78, 0.9 / zoom));
  const inset = 0.015;
  const clampWin = (center: number, cellStart: number) =>
    Math.min(cellStart + 1 - crop - inset, Math.max(cellStart + inset, center - crop / 2));
  const filter = silhouette
    ? "grayscale(1) brightness(.52) contrast(1.15)"
    : sp.superForm ? "saturate(1.12) brightness(1.05)" : "saturate(1.06)";
  const frame = silhouette ? "rgba(160,165,210,.5)"
    : sp.superForm ? "#ffd54f" : sp.rarity >= 5 ? "rgba(255,213,79,.9)" : `${el}cc`;
  const img = cell ? (
    <img src={cell.src} alt=""aria-hidden draggable={false}
      loading={eager ? "eager" : "lazy"} decoding="async"
      className="pointer-events-none absolute max-w-none select-none"
      style={{
        width: `${(cell.cols / crop) * 100}%`, height: `${(cell.rows / crop) * 100}%`,
        left: `${(-clampWin(cell.col + 0.5, cell.col) / crop) * 100}%`,
        top: `${(-clampWin(cell.row + (variant === "avatar" ? 0.34 : whaleFocus ? 0.62 : 0.5), cell.row) / crop) * 100}%`,
        filter,
      }} />
  ) : (
    <span aria-hidden className="absolute inset-0 flex flex-col items-center justify-center gap-1"
      style={{ background: `radial-gradient(circle at 50% 38%, ${el}66, rgba(16,20,52,.92) 72%)`, filter }}>
      <span className="flex items-center justify-center rounded-full font-black text-white"
        style={{ width: "46%", height: 0, paddingTop: "46%", background: `linear-gradient(160deg, ${el}, ${el}88)`, fontSize: Math.max(14, size * 0.3), boxShadow: `0 0 24px ${el}aa` }}>
        {ELEMENTS[sp.el].label}
      </span>
      <span className="px-1 text-center font-black text-white/85"style={{ fontSize: Math.max(9, size * 0.12) }}>{sp.humanoid ? "类人形" : "精灵"}立绘待补</span>
    </span>
  );
  if (variant === "full") {
    // 全身站姿：整格立绘完整呈现（头顶到脚底/尾尖），边缘羽化融入场景，脚下元素光圈+影子
    return (
      <span role="img"aria-label={silhouette ? "未收集的精灵剪影" : `${sp.name}全身立绘`}
        className="relative block shrink-0"
        style={fluid
          ? { width: "100%", height: 0, paddingTop: "120%" }
          : { width: size, height: Math.round(size * 1.22) }}>
        <span aria-hidden className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-[50%]"
          style={{ bottom: "1%", width: "86%", height: "13%",
            background: `radial-gradient(ellipse at center, ${el}88 0%, ${el}33 55%, transparent 75%)`,
            boxShadow: `inset 0 0 0 2px ${el}66`, filter: "blur(.4px)" }} />
        <span aria-hidden className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-[50%]"
          style={{ bottom: "3.5%", width: "62%", height: "7%", background: "rgba(5,8,30,.55)", filter: "blur(5px)" }} />
        <span className="art-feather absolute left-1/2 overflow-hidden"
          style={fluid
            ? { width: "108%", height: 0, paddingTop: "108%", bottom: "3%", transform: "translateX(-50%)" }
            : { width: Math.round(size * 1.08), height: Math.round(size * 1.08), bottom: "3%", transform: "translateX(-50%)" }}>
          {img}
        </span>
        {!silhouette && sp.superForm && (
          <>
            <span aria-hidden className="star-twinkle pointer-events-none absolute left-[4%] top-[4%] text-[#ffe9a8]"style={{ fontSize: Math.max(11, size * 0.15), textShadow: "0 0 8px rgba(255,213,79,.95)" }}></span>
            <span aria-hidden className="star-twinkle pointer-events-none absolute bottom-[16%] right-[3%] text-white"style={{ fontSize: Math.max(9, size * 0.11), animationDelay: ".7s", textShadow: "0 0 8px rgba(255,255,255,.9)" }}></span>
          </>
        )}
      </span>
    );
  }
  // 竖版全身卡面 / 方形头像特写：不用 aspect-ratio（老安卓 WebView 不支持会塌陷消失），
  // 固定尺寸给明确宽高，流式用 padding-top 撑高，内层方框边长明确计算。
  const cardH = variant === "avatar" ? size : Math.round(size * 1.25);
  return (
    <span role="img"aria-label={silhouette ? "未收集的精灵剪影" : `${sp.name}全身立绘`}
      className="relative block shrink-0 overflow-hidden"
      style={{
        width: fluid ? "100%" : size,
        height: fluid ? 0 : cardH,
        paddingTop: fluid ? (variant === "avatar" ? "100%" : "125%") : undefined,
        borderRadius: fluid || size >= 100 ? 18 : Math.max(8, Math.round(size * 0.2)),
        border: `${size >= 60 || fluid ? 2 : 1.5}px solid ${frame}`,
        background: `linear-gradient(180deg, ${el}33, #141a44 78%)`,
        boxShadow: silhouette ? undefined
          : sp.superForm ? `0 0 0 2px rgba(20,26,68,.55), 0 10px 26px rgba(0,0,0,.5), 0 0 ${Math.round(size * 0.3)}px ${el}99`
          : `0 8px 20px rgba(0,0,0,.42), 0 0 ${Math.round(size * 0.15)}px ${el}55`,
      }}>
      <span className="absolute top-0 overflow-hidden"
        style={fluid
          ? { width: variant === "avatar" ? "100%" : "125%", height: 0, paddingTop: variant === "avatar" ? "100%" : "125%", left: "50%", transform: "translateX(-50%)" }
          : { width: cardH, height: cardH, left: "50%", transform: "translateX(-50%)" }}>
        {img}
      </span>
      {silhouette && <span aria-hidden className="pointer-events-none absolute inset-0"style={{ background: "linear-gradient(180deg,rgba(10,12,40,.12),rgba(10,12,40,.42))" }} />}
      {!silhouette && stage >= 1 && (
        <span aria-hidden className="pointer-events-none absolute inset-0"
          style={{ background: sp.superForm
            ? `radial-gradient(circle at 50% 42%, transparent 52%, ${el}30 84%, rgba(255,213,79,.38) 100%)`
            : `radial-gradient(circle at 50% 45%, transparent 62%, ${el}26 100%)` }} />
      )}
      {!silhouette && sp.superForm && size >= 52 && (
        <span aria-hidden className="star-twinkle pointer-events-none absolute left-[7%] top-[5%] text-[#ffe9a8]"style={{ fontSize: Math.max(10, size * 0.15), textShadow: "0 0 8px rgba(255,213,79,.95)" }}></span>
      )}
    </span>
  );
});
