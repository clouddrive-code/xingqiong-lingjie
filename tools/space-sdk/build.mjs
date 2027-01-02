// @hatch/space-sdk/build 的本地 shim：用 esbuild + Tailwind v4 独立构建 client，
// 产物结构与原 SDK 一致：client/dist/index.html + assets/index-[hash].js/.css + assets/*.webp（原文件名）。
import { build } from "esbuild";
import postcss from "postcss";
import tailwindcss from "@tailwindcss/postcss";
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// bun 会把 file: 依赖复制进 node_modules，不能按本文件位置推仓库根；
// 从 cwd 向上找含 client/index.html 的目录（构建脚本在仓库根运行）。
import { existsSync } from "node:fs";
function findRepoRoot() {
  let dir = process.cwd();
  for (let i = 0; i < 6; i++) {
    if (existsSync(path.join(dir, "client", "index.html"))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
}
const repoRoot = findRepoRoot();
const clientDir = path.join(repoRoot, "client");
const outDir = path.join(clientDir, "dist");

const stubCss = {
  name: "stub-css",
  setup(b) {
    b.onResolve({ filter: /\.css$/ }, (args) => ({ path: args.path, namespace: "stub-css" }));
    b.onLoad({ filter: /.*/, namespace: "stub-css" }, () => ({ contents: "", loader: "js" }));
  },
};

export async function buildClient() {
  await rm(outDir, { recursive: true, force: true });
  await mkdir(path.join(outDir, "assets"), { recursive: true });

  // 1) CSS：Tailwind v4 处理 theme.css（@import "tailwindcss" / safe-area）
  const themePath = path.join(clientDir, "src", "theme.css");
  const themeCss = await readFile(themePath, "utf8");
  const cssResult = await postcss([tailwindcss()]).process(themeCss, { from: themePath });
  const cssHash = createHash("sha256").update(cssResult.css).digest("hex").slice(0, 8);
  const cssName = `index-${cssHash}.css`;
  await writeFile(path.join(outDir, "assets", cssName), cssResult.css);

  // 2) JS：esbuild 打包，webp 以原文件名输出到 assets/
  const jsResult = await build({
    entryPoints: [path.join(clientDir, "src", "main.tsx")],
    bundle: true,
    minify: true,
    format: "esm",
    target: "es2020",
    jsx: "automatic",
    outdir: outDir,
    entryNames: "assets/index-[hash]",
    assetNames: "assets/[name]",
    // 图片引用写成 ./assets/xxx.webp（相对页面），与原 SDK 产物一致
    publicPath: "./",
    loader: { ".webp": "file" },
    define: { "process.env.NODE_ENV": '"production"' },
    plugins: [stubCss],
    metafile: true,
    logLevel: "info",
  });
  const jsOut = Object.keys(jsResult.metafile.outputs).find((f) => f.endsWith(".js"));
  if (!jsOut) throw new Error("esbuild 未产出 JS");
  const jsName = path.basename(jsOut);

  // 3) index.html：基于 client/index.html，换上打包产物引用
  let html = await readFile(path.join(clientDir, "index.html"), "utf8");
  html = html.replace(
    /<script src="\.\/src\/main\.tsx" type="module"><\/script>/,
    `<link rel="stylesheet" crossorigin href="./assets/${cssName}">` +
      `<script type="module" crossorigin src="./assets/${jsName}"></script>`,
  );
  if (!html.includes(jsName)) throw new Error("index.html 脚本替换失败");
  await writeFile(path.join(outDir, "index.html"), html);
  console.log(`client 构建完成: assets/${jsName}, assets/${cssName}`);
}
