import { REGIONS, SPECIES, STAGES, type Species } from "./data";
import { UI_DICT } from "./i18n-dict";
import { REGION_EN, STAR_GROUP_EN, STAR_TITLE_EN, ULT_EN, englishName, englishSkill } from "./i18n-names";

export type Lang = "zh" | "en";
export { englishName, englishSkill };

const STORAGE_KEY = "spirit-lang";
let currentLang: Lang = "zh";
export const getLang = (): Lang => currentLang;

/** 首次进入按浏览器语言自动选；之后记住选择（localStorage + 存档字段双写）。 */
export function initialLang(saved?: string | null): Lang {
  if (saved === "zh" || saved === "en") return saved;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "zh" || stored === "en") return stored;
  } catch { /* ignore */ }
  try {
    return navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
  } catch { return "zh"; }
}
export function setLang(lang: Lang) {
  currentLang = lang;
  try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* ignore */ }
  try {
    document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
    document.title = lang === "en" ? "Spirit Adventure — Aetheran Continent" : "原创奇幻精灵小游戏";
  } catch { /* ignore */ }
}

/* ---------------- 翻译词典合并：UI 文案 + 精灵名/技能名/地区/关卡/明星称号 ---------------- */
const DICT: Record<string, string> = { ...UI_DICT, ...REGION_EN, ...STAR_GROUP_EN, ...STAR_TITLE_EN, ...ULT_EN };
for (const sp of SPECIES) {
  DICT[sp.name] = englishName(sp);
  for (const skill of sp.skills) DICT[skill] = englishSkill(skill);
}
for (const stage of STAGES) {
  const regionEn = REGION_EN[stage.region.name] ?? stage.region.name;
  DICT[stage.name] = stage.isBoss ? `${regionEn} · Guardian` : `${regionEn} ${stage.index === 0 ? "I" : "II"}`;
}
for (const region of REGIONS) DICT[region.name] = REGION_EN[region.name] ?? region.name;

const KEYS_BY_FIRST = new Map<string, string[]>();
for (const key of Object.keys(DICT).sort((a, b) => b.length - a.length)) {
  const first = key[0]!;
  const list = KEYS_BY_FIRST.get(first);
  if (list) list.push(key); else KEYS_BY_FIRST.set(first, [key]);
}

const CJK = /[\u4e00-\u9fff]/;
const PUNCT: Record<string, string> = {
  "。": ". ", "，": ", ", "、": ", ", "：": ": ", "；": "; ", "！": "! ", "？": "? ",
  "（": " (", "）": ")", "「": "“", "」": "”", "【": "[", "】": "]", "《": "“", "》": "”",
  "…": "…", "—": "—",
};

/** 未译残留收集（供自查）：英文模式下仍含中文的片段。 */
export const i18nMissing = new Set<string>();

/** 把任意中文文本译成英文：长键优先的碎片替换，数字/百分比原样保留。 */
export function translateText(input: string): string {
  if (!CJK.test(input)) return input;
  const exact = DICT[input.trim()];
  if (exact !== undefined) {
    const lead = input.startsWith(" ") ? " " : "";
    const trail = input.endsWith(" ") ? " " : "";
    return lead + exact + trail;
  }
  let out = "";
  let i = 0;
  while (i < input.length) {
    const ch = input[i]!;
    const candidates = KEYS_BY_FIRST.get(ch);
    let matched: string | null = null;
    if (candidates) {
      for (const key of candidates) {
        if (input.startsWith(key, i)) { matched = key; break; }
      }
    }
    if (matched) {
      const value = DICT[matched]!;
      if (value) {
        const prev = out[out.length - 1] ?? "";
        if (/[A-Za-z0-9]/.test(prev) && /^[A-Za-z]/.test(value)) out += " ";
        out += value;
        const next = input[i + matched.length] ?? "";
        if (/[A-Za-z]$/.test(value) && /[0-9A-Za-z]/.test(next)) out += " ";
      }
      i += matched.length;
      continue;
    }
    if (PUNCT[ch]) { out += PUNCT[ch]; i += 1; continue; }
    out += ch;
    i += 1;
  }
  out = out.replace(/ {2,}/g, " ").replace(/ ([,.!?;:%)\]])/g, "$1").replace(/([(「“[]) /g, "$1");
  if (CJK.test(out)) {
    const residue = out.match(/[\u4e00-\u9fff]+/g);
    if (residue) for (const r of residue) i18nMissing.add(r);
  }
  return out;
}

/** 搜索中英文都能搜：中文名或英文名命中。 */
export function speciesMatchesQuery(sp: Species, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return sp.name.includes(query.trim()) || englishName(sp).toLowerCase().includes(q);
}
export function regionMatchesQuery(regionName: string, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return regionName.includes(query.trim()) || (REGION_EN[regionName] ?? "").toLowerCase().includes(q);
}

/* ---------------- DOM 实时翻译层（英文模式） ----------------
 * React 渲染中文原文，翻译层把文本节点与 placeholder/title/aria-label/alt 译成英文；
 * MutationObserver 覆盖弹窗、战斗日志、飘字等动态内容。切回中文时 App 以 key 重挂载恢复原文。
 * 标记 data-no-translate 的子树（如玩家自取的训练师名）不翻译。 */
const ATTRS = ["placeholder", "title", "aria-label", "alt"] as const;
let applying = false;

function translateNode(node: Node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.nodeValue ?? "";
    if (CJK.test(text)) {
      const parent = node.parentElement;
      if (parent && !parent.closest("[data-no-translate], script, style")) {
        const translated = translateText(text);
        if (translated !== text) node.nodeValue = translated;
      }
    }
    return;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return;
  const el = node as Element;
  if (el.closest("[data-no-translate]")) return;
  for (const attr of ATTRS) {
    const value = el.getAttribute(attr);
    if (value && CJK.test(value)) el.setAttribute(attr, translateText(value));
  }
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let cur: Node | null = walker.currentNode;
  while (cur) {
    if (cur !== el) translateNodeShallow(cur);
    cur = walker.nextNode();
  }
}
function translateNodeShallow(node: Node) {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.nodeValue ?? "";
    if (CJK.test(text)) {
      const parent = node.parentElement;
      if (parent && !parent.closest("[data-no-translate], script, style")) {
        const translated = translateText(text);
        if (translated !== text) node.nodeValue = translated;
      }
    }
    return;
  }
  const el = node as Element;
  if (el.closest("[data-no-translate]")) return;
  for (const attr of ATTRS) {
    const value = el.getAttribute(attr);
    if (value && CJK.test(value)) el.setAttribute(attr, translateText(value));
  }
}

export function installTranslator(): () => void {
  applying = true;
  translateNode(document.body);
  applying = false;
  const observer = new MutationObserver((mutations) => {
    if (applying) return;
    applying = true;
    try {
      for (const m of mutations) {
        if (m.type === "characterData") translateNode(m.target);
        else if (m.type === "attributes") translateNode(m.target);
        else m.addedNodes.forEach((added) => translateNode(added));
      }
    } finally {
      applying = false;
    }
  });
  observer.observe(document.body, {
    subtree: true, childList: true, characterData: true,
    attributes: true, attributeFilter: [...ATTRS],
  });
  // 兜底清扫：切页签/开弹窗后新渲染的中文若未被观察器及时处理，周期性补译主内容与弹窗。
  const sweep = window.setInterval(() => {
    if (applying) return;
    const roots = document.querySelectorAll("main, [role='dialog'], [role='status']");
    let dirty = false;
    roots.forEach((r) => { if (CJK.test(r.textContent ?? "")) dirty = true; });
    if (!dirty) return;
    applying = true;
    try { roots.forEach((r) => translateNode(r)); } finally { applying = false; }
  }, 600);
  (window as unknown as { __i18nMissing?: Set<string> }).__i18nMissing = i18nMissing;
  return () => { observer.disconnect(); window.clearInterval(sweep); };
}
