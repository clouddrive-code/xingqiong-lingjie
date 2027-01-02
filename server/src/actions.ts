import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

/**
 * 六大明星团 30 条进化链：[chainId, 五个形态的 speciesId（幼年→成长期→成熟→超级进化→究极）]。
 * 与 client/src/game/data.ts 的 STAR_CHAINS / formsFor 一一对应（究极形态 = 末位 ID）。
 */
const STAR_CHAIN_FORMS: [number, number[]][] = [
  [25, [76, 3620, 77, 3621, 78]],
  [3, [10, 3604, 11, 3605, 12]],
  [13, [40, 3610, 41, 3611, 42]],
  [21, [64, 3616, 65, 3617, 66]],
  [17, [52, 3614, 53, 3615, 54]],
  [31, [94, 3626, 95, 3627, 96]],
  [2, [7, 3602, 8, 3603, 9]],
  [30, [91, 3624, 92, 3625, 93]],
  [14, [43, 3612, 44, 3613, 45]],
  [6, [19, 3607, 20, 3608, 21]],
  [36, [109, 3628, 110, 3629, 111]],
  [38, [115, 3632, 116, 3633, 117]],
  [40, [121, 3636, 122, 3637, 123]],
  [42, [127, 3640, 128, 3641, 129]],
  [48, [145, 3652, 146, 3653, 147]],
  [37, [112, 3630, 113, 3631, 114]],
  [39, [118, 3634, 119, 3635, 120]],
  [41, [124, 3638, 125, 3639, 126]],
  [43, [130, 3642, 131, 3643, 132]],
  [49, [148, 3654, 149, 3655, 150]],
  [24, [73, 3618, 74, 3619, 75]],
  [44, [133, 3644, 134, 3645, 135]],
  [46, [139, 3648, 140, 3649, 141]],
  [52, [157, 3660, 158, 3661, 159]],
  [51, [154, 3658, 155, 3659, 156]],
  [28, [85, 3622, 86, 3623, 87]],
  [45, [136, 3646, 137, 3647, 138]],
  [47, [142, 3650, 143, 3651, 144]],
  [53, [160, 3662, 161, 3663, 162]],
  [50, [151, 3656, 152, 3657, 153]],
];
const STAR_NATURES = ["勇敢", "沉稳", "疾风", "健壮", "均衡"];

export const Actions = {
  getSave: defineAction({
    description: "读取玩家的游戏存档，没有存档时返回空。",
    request: z.object({}),
    response: z.object({ state: z.string().nullable() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.gameSave).where(eq(schema.gameSave.id, 1));
      return { state: rows[0]?.state ?? null };
    },
  }),
  saveGame: defineAction({
    description: "保存玩家的游戏进度（精灵、阵容、金币、关卡等）。",
    request: z.object({ state: z.string().min(2).max(200000) }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.gameSave).where(eq(schema.gameSave.id, 1));
      if (rows[0]) {
        await db.update(schema.gameSave).set({ state: args.state, updatedAt: new Date() }).where(eq(schema.gameSave.id, 1));
      } else {
        await db.insert(schema.gameSave).values({ id: 1, state: args.state });
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
  grantStarTeamLevel50: defineAction({
    description: "按玩家要求修改存档：六大明星团 30 只精灵全部补齐为究极形态且至少 50 级（已有更高等级不降级），其余存档不动；可重复执行不重复发放。",
    request: z.object({}),
    response: z.object({
      ok: z.boolean(),
      starCount: z.number(),
      added: z.number(),
      upgraded: z.number(),
      minLevel: z.number(),
      levels: z.array(z.number()),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.gameSave).where(eq(schema.gameSave.id, 1));
      const raw = rows[0]?.state;
      if (!raw) return { ok: false, starCount: 0, added: 0, upgraded: 0, minLevel: 0, levels: [] };
      const state = JSON.parse(raw) as Record<string, unknown>;
      const owned = (Array.isArray(state.owned) ? state.owned : []) as Record<string, unknown>[];
      const dexCaught = new Set<number>(Array.isArray(state.dexCaught) ? (state.dexCaught as number[]) : []);
      const dexSeen = new Set<number>(Array.isArray(state.dexSeen) ? (state.dexSeen as number[]) : []);
      let added = 0;
      let upgraded = 0;
      const levels: number[] = [];

      STAR_CHAIN_FORMS.forEach(([chainId, forms], idx) => {
        const finalId = forms[forms.length - 1]!;
        const existing = owned
          .filter((o) => forms.includes(o.speciesId as number))
          .sort((a, b) =>
            Number(b.speciesId === finalId) - Number(a.speciesId === finalId)
            || (Number(b.level) || 0) - (Number(a.level) || 0))[0];
        if (existing) {
          const beforeLevel = Number(existing.level) || 1;
          const beforeSpecies = existing.speciesId as number;
          existing.speciesId = finalId;
          existing.level = Math.max(50, beforeLevel);
          if (existing.level !== beforeLevel || beforeSpecies !== finalId) {
            existing.exp = 0;
            upgraded += 1;
          }
          levels.push(existing.level as number);
        } else {
          owned.push({
            uid: `star50-${chainId}`,
            speciesId: finalId,
            level: 50,
            exp: 0,
            star: 0,
            affection: 20,
            talent: null,
            rune: 0,
            nature: STAR_NATURES[idx % STAR_NATURES.length],
            iv: 20,
            saint: false,
            shiny: false,
          });
          added += 1;
          levels.push(50);
        }
        for (const id of forms) { dexCaught.add(id); dexSeen.add(id); }
      });

      state.owned = owned;
      state.dexCaught = [...dexCaught];
      state.dexSeen = [...dexSeen];
      await db.update(schema.gameSave)
        .set({ state: JSON.stringify(state), updatedAt: new Date() })
        .where(eq(schema.gameSave.id, 1));
      ctx.invalidateQueries();
      return {
        ok: true,
        starCount: levels.length,
        added,
        upgraded,
        minLevel: Math.min(...levels),
        levels,
      };
    },
  }),
  grantEnergyInfinite: defineAction({
    description: "按玩家要求仅给其当前存档标记无限体力（游戏体力规则本身恢复正常），其余存档不动；可重复执行。",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.gameSave).where(eq(schema.gameSave.id, 1));
      const raw = rows[0]?.state;
      if (!raw) return { ok: false };
      const state = JSON.parse(raw) as Record<string, unknown>;
      state.energyInfinite = true;
      await db.update(schema.gameSave)
        .set({ state: JSON.stringify(state), updatedAt: new Date() })
        .where(eq(schema.gameSave.id, 1));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
  resetSave: defineAction({
    description: "删除玩家存档，重新开始游戏。",
    request: z.object({}),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.gameSave).where(eq(schema.gameSave.id, 1));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
