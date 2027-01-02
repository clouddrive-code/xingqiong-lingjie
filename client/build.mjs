// 独立构建入口：使用仓库内 tools/space-sdk shim（esbuild + Tailwind v4），
// 不依赖 Muse 环境，GitHub Actions 与本地均可构建。
// 直接引相对路径，避免 bun 对 file: 依赖的副本缓存导致改动不生效。

import { buildClient } from "../tools/space-sdk/build.mjs";

await buildClient();
