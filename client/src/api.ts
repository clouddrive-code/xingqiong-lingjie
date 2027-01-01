// Typed RPC client. Types come straight from `server/src/actions.ts` — no
// codegen. `createActionClient` returns a proxy that POSTs `{action, args}`
// to `./actions` and returns the typed response.
//
// `import type { Actions }` is type-only by design: the client bundle never
// pulls in any server runtime (bun:sqlite, file APIs, etc.). With
// `verbatimModuleSyntax: true`, dropping `type` is a compile error.

import type { Actions } from "../../server/src/actions";
import { createActionClient } from "@hatch/space-sdk/client";

export const api = createActionClient<typeof Actions>();

// Re-exported for convenience so client code can do
//
//     import { api, type ApiResponse } from "./api";
//     type Article = ApiResponse<typeof api, "listArticles">["articles"][number];
//
// They are also available directly from "@hatch/space-sdk/client".
export type { ApiRequest, ApiResponse } from "@hatch/space-sdk/client";

// 单机离线兜底：APK / Cloudflare Pages 静态版没有服务器时，存档走浏览器本地存储。
const LOCAL_SAVE_KEY = "xingqiong-lingjie-save-v1";
const serverApi = api;
export const offlineApi = {
  async getSave(): Promise<{ state: string | null }> {
    try {
      const r = await serverApi.getSave({});
      if (r.state) return r;
    } catch { /* offline */ }
    try { return { state: localStorage.getItem(LOCAL_SAVE_KEY) }; } catch { return { state: null }; }
  },
  async saveGame(state: string): Promise<{ ok: boolean }> {
    try { localStorage.setItem(LOCAL_SAVE_KEY, state); } catch { /* ignore */ }
    try { return await serverApi.saveGame({ state }); } catch { return { ok: true }; }
  },
  async resetSave(): Promise<{ ok: boolean }> {
    try { localStorage.removeItem(LOCAL_SAVE_KEY); } catch { /* ignore */ }
    try { return await serverApi.resetSave({}); } catch { return { ok: true }; }
  },
};
