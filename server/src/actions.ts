import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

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
