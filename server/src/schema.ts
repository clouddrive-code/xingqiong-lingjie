import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const gameSave = sqliteTable("game_save", {
  id: integer("id").primaryKey(),
  state: text("state").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
