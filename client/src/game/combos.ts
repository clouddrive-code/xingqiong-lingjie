/* 合体技系统：双人/三人/五人合体技，共同上阵且存活、气势满足时自动释放（也可手动点放）。
 * 指定组合（CP/羁绊/明星/御三家/同系同职业/克制环/系别三角等）+ 规则组合（同系/同职/铁三角等任意成员）。
 * 威力按人数递增，气势消耗与冷却防刷：双人各60气势、三人各70、五人各80，同一合体技冷却3回合。 */
import { ELEMENTS, ELEMENT_IDS, SPECIES, STAR_CHAINS_A, STAR_CHAINS_B, STAR_CHAINS_C, STAR_CHAINS_D, STAR_CHAINS_E, STAR_CHAINS_F, type ElementId } from "./data";
import { BONDS, CP_PAIRS, PROFESSION_INFO, professionOf, type Profession } from "./lore";

export interface ComboDef {
  id: string;
  name: string;
  size: 2 | 3 | 5;
  kind: string;
  chains?: number[];
  rule?: { elements?: ElementId[]; professions?: Profession[]; sameElement?: boolean; sameProfession?: boolean; counterPair?: boolean };
  charge: number;
  mult: number;
  desc: string;
}

const finalName = (chainId: number): string => SPECIES.find((s) => s.chainId === chainId && s.isFinal)?.name ?? "";
const epicChainsOf = (el: ElementId): number[] =>
  SPECIES.filter((s) => s.stage === 0 && s.el === el && s.rarity === 4 && s.chainId >= 54).map((s) => s.chainId);
const legendChains: number[] =
  SPECIES.filter((s) => s.stage === 0 && s.rarity === 5 && s.chainId >= 54).map((s) => s.chainId);

const STAR_GROUPS: { name: string; chains: number[] }[] = [
  { name: "星穹五曜", chains: STAR_CHAINS_A }, { name: "渊月五极", chains: STAR_CHAINS_B },
  { name: "天命五圣", chains: STAR_CHAINS_C }, { name: "逆命五魔", chains: STAR_CHAINS_D },
  { name: "苍穹五帝", chains: STAR_CHAINS_E }, { name: "幽冥五君", chains: STAR_CHAINS_F },
];

function buildCombos(): ComboDef[] {
  const defs: ComboDef[] = [];
  const seen = new Set<string>();
  const add = (def: Omit<ComboDef, "charge" | "mult"> & { charge?: number; mult?: number }) => {
    const key = def.chains ? [...def.chains].sort((x, y) => x - y).join("-") : `rule-${def.id}`;
    if (seen.has(key)) return;
    seen.add(key);
    defs.push({
      ...def,
      charge: def.charge ?? (def.size === 2 ? 60 : def.size === 3 ? 70 : 80),
      mult: def.mult ?? (def.size === 2 ? 1.5 : def.size === 3 ? 1.35 : 1.2),
    });
  };

  /* ---- 双人：明星 CP 15 对 ---- */
  for (const cp of CP_PAIRS) {
    add({ id: `cp-${cp.a}-${cp.b}`, name: cp.combo, size: 2, kind: "明星CP", chains: [cp.a, cp.b],
      desc: `「${cp.title}」${finalName(cp.a)} × ${finalName(cp.b)} 共同上阵，气势各满60释放。` });
  }
  /* ---- 双人：羁绊组内两两连携 ---- */
  for (const bond of BONDS.filter((b) => !b.star)) {
    for (let i = 0; i < bond.chains.length; i++) {
      for (let j = i + 1; j < bond.chains.length; j++) {
        const [ca, cb] = [bond.chains[i]!, bond.chains[j]!];
        add({ id: `bond-${bond.id}-${ca}-${cb}`, name: `${bond.name}·${finalName(ca).slice(0, 2)}${finalName(cb).slice(0, 2)}连携`, size: 2, kind: "羁绊", chains: [ca, cb],
          desc: `${bond.name}成员 ${finalName(ca)} × ${finalName(cb)} 共同上阵触发。` });
      }
    }
  }
  /* ---- 双人：御三家两两 ---- */
  for (const [ca, cb, nm] of [[0, 4, "焰澜双生·蒸汽爆裂"], [4, 8, "澜森双生·潮汐花雨"], [0, 8, "焰森双生·野火燎原"]] as const) {
    add({ id: `starter-${ca}-${cb}`, name: nm, size: 2, kind: "御三家", chains: [ca, cb],
      desc: `初始伙伴 ${finalName(ca)} × ${finalName(cb)} 共同上阵触发。` });
  }
  /* ---- 双人：同系同职业史诗配对 ---- */
  {
    const groups = new Map<string, number[]>();
    for (const el of ELEMENT_IDS) {
      for (const chainId of epicChainsOf(el)) {
        const key = `${el}-${professionOf(chainId)}`;
        groups.set(key, [...(groups.get(key) ?? []), chainId]);
      }
    }
    let count = 0;
    for (const [key, chains] of groups) {
      if (chains.length < 2 || count >= 36) continue;
      const [el, prof] = key.split("-") as [ElementId, Profession];
      add({ id: `same-${key}`, name: `${ELEMENTS[el].label}系${PROFESSION_INFO[prof].name}·双生连携`, size: 2, kind: "同系同职业",
        chains: [chains[0]!, chains[1]!],
        desc: `同为${ELEMENTS[el].label}系${PROFESSION_INFO[prof].name}的 ${finalName(chains[0]!)} × ${finalName(chains[1]!)} 共同上阵触发。` });
      count++;
    }
  }
  /* ---- 双人：克制环连携（克制方+被克方） ---- */
  for (const el of ELEMENT_IDS) {
    const target = ELEMENTS[el].strong[0]!;
    const ca = epicChainsOf(el)[2];
    const cb = epicChainsOf(target)[3];
    if (ca === undefined || cb === undefined) continue;
    add({ id: `counter-${el}-${target}`, name: `${ELEMENTS[el].label}克${ELEMENTS[target].label}·破势连携`, size: 2, kind: "克制环", chains: [ca, cb],
      desc: `${ELEMENTS[el].label}系克制${ELEMENTS[target].label}系：${finalName(ca)} × ${finalName(cb)} 共同上阵触发。` });
  }
  /* ---- 双人：同系史诗双璧 ---- */
  for (const el of ELEMENT_IDS) {
    const cs = epicChainsOf(el);
    if (cs.length < 6) continue;
    add({ id: `duo-el-${el}`, name: `${ELEMENTS[el].label}系双璧·共鸣冲击`, size: 2, kind: "同系", chains: [cs[4]!, cs[5]!],
      desc: `${ELEMENTS[el].label}系双璧 ${finalName(cs[4]!)} × ${finalName(cs[5]!)} 共同上阵触发。` });
  }
  /* ---- 双人：同系双璧第二组 ---- */
  for (const el of ELEMENT_IDS) {
    const cs = epicChainsOf(el);
    if (cs.length < 8) continue;
    add({ id: `duo-el2-${el}`, name: `${ELEMENTS[el].label}系双杰·共鸣冲击`, size: 2, kind: "同系", chains: [cs[6]!, cs[7]!],
      desc: `${ELEMENTS[el].label}系双杰 ${finalName(cs[6]!)} × ${finalName(cs[7]!)} 共同上阵触发。` });
  }
  /* ---- 双人：传说双尊 ---- */
  for (let i = 0; i < 12 && legendChains.length >= (i + 1) * 2; i++) {
    const [ca, cb] = [legendChains[i * 2]!, legendChains[i * 2 + 1]!];
    add({ id: `legend-${ca}-${cb}`, name: `传说双尊·${finalName(ca).slice(0, 2)}${finalName(cb).slice(0, 2)}合击`, size: 2, kind: "传说", chains: [ca, cb],
      desc: `两位传说 ${finalName(ca)} × ${finalName(cb)} 共同上阵触发。` });
  }

  /* ---- 三人：明星每组 2 组三人合体 ---- */
  for (const g of STAR_GROUPS) {
    add({ id: `star3a-${g.name}`, name: `${g.name}·三曜合击`, size: 3, kind: "明星三人", chains: g.chains.slice(0, 3),
      desc: `${g.name}三位成员 ${g.chains.slice(0, 3).map(finalName).join("、")} 共同上阵，气势各满70释放。` });
    add({ id: `star3b-${g.name}`, name: `${g.name}·三极合击`, size: 3, kind: "明星三人", chains: [g.chains[0]!, g.chains[2]!, g.chains[4]!],
      desc: `${g.name}三位成员 ${[g.chains[0]!, g.chains[2]!, g.chains[4]!].map(finalName).join("、")} 共同上阵，气势各满70释放。` });
    add({ id: `star3c-${g.name}`, name: `${g.name}·三星合击`, size: 3, kind: "明星三人", chains: g.chains.slice(1, 4),
      desc: `${g.name}三位成员 ${g.chains.slice(1, 4).map(finalName).join("、")} 共同上阵，气势各满70释放。` });
  }
  /* ---- 三人：御三家 ---- */
  add({ id: "starter-trio", name: "御三家·焰澜森三重奏", size: 3, kind: "御三家", chains: [0, 4, 8],
    desc: "三只初始伙伴九曜天狐、沧海神豚、万木神鹿共同上阵，气势各满70释放。" });
  /* ---- 三人：羁绊组整组 ---- */
  for (const bond of BONDS.filter((b) => !b.star && b.chains.length === 3)) {
    add({ id: `bond3-${bond.id}`, name: `${bond.name}·三人合击`, size: 3, kind: "羁绊三人", chains: [...bond.chains],
      desc: `${bond.name}整组 ${bond.chains.map(finalName).join("、")} 共同上阵触发。` });
  }
  /* ---- 三人：系别三角（史诗代表） ---- */
  const triangles: [ElementId, ElementId, ElementId][] = [
    ["fire", "grass", "water"], ["electric", "wind", "rock"], ["ice", "light", "dark"],
    ["fire", "electric", "light"], ["water", "ice", "wind"], ["grass", "rock", "dark"],
  ];
  triangles.forEach((tri, ti) => {
    const chains = tri.map((el) => epicChainsOf(el)[(ti + 1) % 3]!);
    const labels = tri.map((el) => ELEMENTS[el].label).join("");
    add({ id: `tri-${labels}`, name: `${labels}三角·三系合击`, size: 3, kind: "系别三角", chains,
      desc: `${labels}三系代表 ${chains.map(finalName).join("、")} 共同上阵触发。` });
  });
  /* ---- 三人：同系三重奏 ---- */
  for (const el of ELEMENT_IDS) {
    const cs = epicChainsOf(el);
    if (cs.length < 14) continue;
    add({ id: `trio-el-${el}`, name: `${ELEMENTS[el].label}系三重奏·共鸣风暴`, size: 3, kind: "同系三人", chains: [cs[11]!, cs[12]!, cs[13]!],
      desc: `${ELEMENTS[el].label}系三位史诗 ${[cs[11]!, cs[12]!, cs[13]!].map(finalName).join("、")} 共同上阵触发。` });
  }
  /* ---- 三人：传说三尊 ---- */
  if (legendChains.length >= 30) {
    for (const [i, nm] of [[24, "传说三尊·天威合击"], [27, "传说三尊·地脉合击"]] as const) {
      const chains = [legendChains[i]!, legendChains[i + 1]!, legendChains[i + 2]!];
      add({ id: `legend3-${i}`, name: nm, size: 3, kind: "传说三人", chains,
        desc: `三位传说 ${chains.map(finalName).join("、")} 共同上阵触发。` });
    }
  }
  /* ---- 三人：职业铁三角指定组（每系一组守护+治疗+强攻史诗） ---- */
  for (const el of ELEMENT_IDS) {
    const cs = epicChainsOf(el);
    const pick = (prof: Profession) => cs.find((c) => professionOf(c) === prof);
    const chains = [pick("guardian"), pick("healer"), pick("striker")];
    if (chains.some((c) => c === undefined)) continue;
    const list = chains as number[];
    add({ id: `iron-${el}`, name: `${ELEMENTS[el].label}系铁三角·攻守合击`, size: 3, kind: "职业铁三角", chains: list,
      desc: `${ELEMENTS[el].label}系守护+治疗+强攻 ${list.map(finalName).join("、")} 共同上阵触发。` });
  }
  /* ---- 五人：明星整团合体（至高组压轴） ---- */
  for (const g of STAR_GROUPS) {
    add({ id: `star5-${g.name}`, name: `${g.name}·五人合体·临天一击`, size: 5, kind: "明星五人", chains: [...g.chains],
      desc: `${g.name}全员五人共同上阵，气势各满80释放整团合体技。` });
  }

  /* ---- 规则组合（任意成员满足条件即可） ---- */
  add({ id: "rule-same-el", name: "同系共鸣", size: 2, kind: "规则", rule: { sameElement: true }, mult: 1.25,
    desc: "任意两只同系精灵共同上阵，气势各满60释放。" });
  add({ id: "rule-same-prof", name: "同职连携", size: 2, kind: "规则", rule: { sameProfession: true }, mult: 1.25,
    desc: "任意两只同职业精灵共同上阵，气势各满60释放。" });
  add({ id: "rule-counter", name: "克制连携", size: 2, kind: "规则", rule: { counterPair: true }, mult: 1.3,
    desc: "任意两只系别互为克制的精灵共同上阵，气势各满60释放。" });
  add({ id: "rule-iron", name: "职业铁三角", size: 3, kind: "规则", rule: { professions: ["guardian", "healer", "striker"] }, mult: 1.2,
    desc: "守护+治疗+强攻任意三只共同上阵，气势各满70释放。" });
  add({ id: "rule-tri-fgw", name: "焰森澜三角", size: 3, kind: "规则", rule: { elements: ["fire", "grass", "water"] }, mult: 1.2,
    desc: "火+草+水任意三只共同上阵，气势各满70释放。" });
  add({ id: "rule-tri-ewr", name: "雷风岩三角", size: 3, kind: "规则", rule: { elements: ["electric", "wind", "rock"] }, mult: 1.2,
    desc: "电+风+岩任意三只共同上阵，气势各满70释放。" });
  add({ id: "rule-tri-ild", name: "冰光暗三角", size: 3, kind: "规则", rule: { elements: ["ice", "light", "dark"] }, mult: 1.2,
    desc: "冰+光+暗任意三只共同上阵，气势各满70释放。" });

  return defs;
}

export const COMBOS: ComboDef[] = buildCombos();
export const COMBO_DUO = COMBOS.filter((c) => c.size === 2);
export const COMBO_TRIO = COMBOS.filter((c) => c.size === 3);
export const COMBO_FIVE = COMBOS.filter((c) => c.size === 5);
export const COMBO_COOLDOWN_ROUNDS = 3;

export interface ComboMember { key: string; chainId: number; el: ElementId; prof: Profession; charge: number; hp: number; }

/** 在存活成员中为合体技找一组满足条件的成员，找不到返回 null。 */
export function matchCombo(def: ComboDef, members: ComboMember[]): ComboMember[] | null {
  const alive = members.filter((m) => m.hp > 0);
  if (def.chains) {
    const picked: ComboMember[] = [];
    for (const chainId of def.chains) {
      const m = alive.find((x) => x.chainId === chainId && !picked.includes(x));
      if (!m) return null;
      picked.push(m);
    }
    return picked;
  }
  const rule = def.rule!;
  const byCharge = [...alive].sort((x, y) => y.charge - x.charge);
  if (rule.elements || rule.professions) {
    const needs = rule.elements ?? rule.professions!;
    const picked: ComboMember[] = [];
    for (const need of needs) {
      const m = byCharge.find((x) => !picked.includes(x) && (rule.elements ? x.el === need : x.prof === need));
      if (!m) return null;
      picked.push(m);
    }
    return picked;
  }
  if (rule.sameElement || rule.sameProfession) {
    for (let i = 0; i < byCharge.length; i++) {
      for (let j = i + 1; j < byCharge.length; j++) {
        const [x, y] = [byCharge[i]!, byCharge[j]!];
        if (rule.sameElement ? x.el === y.el : x.prof === y.prof) return [x, y];
      }
    }
    return null;
  }
  if (rule.counterPair) {
    for (const x of byCharge) {
      const y = byCharge.find((m) => m.key !== x.key && ELEMENTS[x.el].strong.includes(m.el));
      if (y) return [x, y];
    }
    return null;
  }
  return null;
}

/** 当前阵容可触发（成员齐）或差一只（指定组合）的合体技，供布阵提示与战斗按钮。 */
export function comboStatus(teamChains: number[]): { ready: ComboDef[]; nearMiss: { def: ComboDef; missingChain: number }[] } {
  const ready: ComboDef[] = [];
  const nearMiss: { def: ComboDef; missingChain: number }[] = [];
  for (const def of COMBOS) {
    if (!def.chains) continue;
    const missing = def.chains.filter((c) => !teamChains.includes(c));
    if (missing.length === 0) ready.push(def);
    else if (missing.length === 1) nearMiss.push({ def, missingChain: missing[0]! });
  }
  const rank = (d: ComboDef) => d.size * 10 + d.mult;
  ready.sort((x, y) => rank(y) - rank(x));
  nearMiss.sort((x, y) => rank(y.def) - rank(x.def));
  return { ready, nearMiss };
}

export const combosOfChain = (chainId: number): ComboDef[] =>
  COMBOS.filter((c) => c.chains?.includes(chainId));
