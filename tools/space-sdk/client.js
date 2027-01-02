// @hatch/space-sdk/client 的本地 shim 实现。
// 静态版（Cloudflare Pages / APK）没有服务端，createActionClient 的请求会失败，
// 游戏 api.ts 里的 offlineApi 会捕获失败并回退到 localStorage 存档。
import { QueryClient } from "@tanstack/react-query";

export const spaceQueryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});

export function createActionClient() {
  return new Proxy(
    {},
    {
      get(_target, action) {
        if (typeof action !== "string") return undefined;
        return async (args) => {
          const res = await fetch("./actions", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ action, args: args ?? {} }),
          });
          if (!res.ok) throw new Error(`action ${action} failed: HTTP ${res.status}`);
          return res.json();
        };
      },
    },
  );
}

export function bytesToBase64(bytes) {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < view.length; i += chunk) {
    binary += String.fromCharCode.apply(null, view.subarray(i, i + chunk));
  }
  return btoa(binary);
}
