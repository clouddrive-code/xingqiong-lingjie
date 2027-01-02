#!/usr/bin/env bash
# 《星穹灵界》安卓 APK 构建脚本（CI 友好，GitHub Actions 与本地共用）
#
# 前置：
#   - 已构建网页版：仓库根运行 bun install && bun run build:client（产出 client/dist）
#   - JDK 17（JAVA_HOME 可选，默认用 PATH 里的 javac）
#   - Android SDK：ANDROID_HOME（或 ANDROID_SDK_ROOT）指向 SDK，
#     需 build-tools 34.0.0 与 platforms/android-34
#   - 签名（环境变量，不写死任何密码）：
#       KEYSTORE_PATH  keystore 文件路径
#       KEYSTORE_PASS  keystore 密码
#       KEY_ALIAS      密钥别名
#       KEY_PASS       密钥密码（缺省同 KEYSTORE_PASS）
#     无 keystore 时明确报错退出；仅做构建验证可设 ALLOW_UNSIGNED=1 产出未签名包。
#   - 输出路径 OUT_APK 可选，默认 android/xingqiong-lingjie-v{version}-android.apk
#
# 版本单一来源：仓库根 package.json 的 version。
# versionName = version（如 1.5.8）；versionCode = major*10000 + minor*100 + patch
# （1.5.8 -> 10508，minor/patch 小于 100 时单调递增，可覆盖升级）。
set -euo pipefail
cd "$(dirname "$0")"
REPO_ROOT="$(cd .. && pwd)"
DIST="$REPO_ROOT/client/dist"

VERSION=$(python3 -c "import json;print(json.load(open('$REPO_ROOT/package.json'))['version'])")
IFS=. read -r V_MAJOR V_MINOR V_PATCH <<<"$VERSION"
VER_CODE=$((10#$V_MAJOR * 10000 + 10#$V_MINOR * 100 + 10#$V_PATCH))
OUT_APK="${OUT_APK:-$PWD/xingqiong-lingjie-v${VERSION}-android.apk}"
echo "版本单一来源：package.json version=$VERSION versionName=$VERSION versionCode=$VER_CODE"

[ -f "$DIST/index.html" ] || { echo "缺少 client/dist，请先在仓库根运行：bun install && bun run build:client" >&2; exit 1; }

ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
[ -n "$ANDROID_HOME" ] || { echo "未设置 ANDROID_HOME（Android SDK 路径）" >&2; exit 1; }
BT="$ANDROID_HOME/build-tools/34.0.0"
AJAR="$ANDROID_HOME/platforms/android-34/android.jar"
[ -x "$BT/aapt2" ] && [ -f "$AJAR" ] || { echo "Android SDK 不完整：需要 build-tools/34.0.0 与 platforms/android-34（当前 ANDROID_HOME=$ANDROID_HOME）" >&2; exit 1; }
JAVAC="${JAVA_HOME:+$JAVA_HOME/bin/}javac"
command -v "$JAVAC" >/dev/null || { echo "找不到 javac，请安装 JDK 17 或设置 JAVA_HOME" >&2; exit 1; }

if [ "${ALLOW_UNSIGNED:-0}" != "1" ]; then
  [ -n "${KEYSTORE_PATH:-}" ] && [ -f "${KEYSTORE_PATH:-}" ] || { echo "缺少签名 keystore：请设置 KEYSTORE_PATH 指向 keystore 文件（CI 中由 Secrets 还原）。仅验证构建可设 ALLOW_UNSIGNED=1" >&2; exit 1; }
  [ -n "${KEYSTORE_PASS:-}" ] || { echo "缺少 KEYSTORE_PASS 环境变量" >&2; exit 1; }
  [ -n "${KEY_ALIAS:-}" ] || { echo "缺少 KEY_ALIAS 环境变量" >&2; exit 1; }
  KEY_PASS="${KEY_PASS:-$KEYSTORE_PASS}"
fi

ESBUILD="$REPO_ROOT/node_modules/.bin/esbuild"
[ -x "$ESBUILD" ] || ESBUILD="bun x esbuild"

WORK=build
rm -rf "$WORK"
mkdir -p "$WORK/www/assets" "$WORK/classes" "$WORK/res" "$WORK/assets"

echo "== 1. 组装离线游戏资源（client/dist -> www） =="
cp "$DIST"/assets/*.webp "$WORK/www/assets/"
CSS=$(ls "$DIST"/assets/index-*.css | head -1)
cp "$CSS" "$WORK/www/assets/app.css"
JS=$(ls "$DIST"/assets/index-*.js | head -1)
# JS 转译 ES2015：安卓 5 自带 WebView（Chrome 37-44 量级）可运行，配合 polyfill 补内置对象
$ESBUILD "$JS" --target=es2015 --format=iife --minify \
  --outfile="$WORK/www/assets/app.js" --log-level=warning
cp polyfill.js "$WORK/www/assets/polyfill.js"
cat > "$WORK/www/index.html" <<'HTML'
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover, user-scalable=no" />
<meta name="color-scheme" content="light dark" />
<link rel="icon" href="data:," />
<title>星穹灵界 · 精灵收集布阵对战</title>
<link rel="stylesheet" href="./assets/app.css" />
<style>html,body{background:#14265c;margin:0}</style>
<script src="./assets/polyfill.js"></script>
<script defer src="./assets/app.js"></script>
</head>
<body>
<div data-generated-space-root=""></div>
</body>
</html>
HTML
python3 - "$WORK/www" <<'PYEOF'
import os, re, sys
www = sys.argv[1]
js = open(os.path.join(www, 'assets', 'app.js'), encoding='utf-8', errors='ignore').read()
refs = sorted(set(re.findall(r'assets/[A-Za-z0-9_.-]+\.webp', js)))
missing = [r for r in refs if not os.path.exists(os.path.join(www, r))]
print('JS 引用图片', len(refs), '张，缺失', len(missing), missing)
if missing:
    sys.exit('图片缺失，终止打包：' + ', '.join(missing))
PYEOF

echo "== 2. 编译 Java + dex =="
"$JAVAC" -source 8 -target 8 -encoding UTF-8 -cp "$AJAR" \
  -d "$WORK/classes" app/src/main/java/com/xingqiong/lingjie/MainActivity.java
CLASS_FILES=$(find "$WORK/classes" -name '*.class' | sort)
echo "class 文件：$(echo "$CLASS_FILES" | wc -l) 个"
# 必须打包全部 class（含匿名内部类），只列主类会导致启动 NoClassDefFoundError 闪退
"$BT/d8" --min-api 21 --lib "$AJAR" --output "$WORK" $CLASS_FILES

echo "== 3. aapt2 打包（minSdk 21 / targetSdk 34） =="
cp -r app/src/main/res/* "$WORK/res/"
"$BT/aapt2" compile --dir "$WORK/res" -o "$WORK/res.zip"
cp -r "$WORK/www" "$WORK/assets/www"
"$BT/aapt2" link -I "$AJAR" \
  --manifest app/src/main/AndroidManifest.xml \
  -A "$WORK/assets" \
  --min-sdk-version 21 --target-sdk-version 34 \
  --version-code "$VER_CODE" --version-name "$VERSION" \
  -o "$WORK/unsigned.apk" "$WORK/res.zip"
(cd "$WORK" && zip -q unsigned.apk classes.dex)

echo "== 4. 对齐 + 签名 =="
"$BT/zipalign" -f 4 "$WORK/unsigned.apk" "$WORK/aligned.apk"
mkdir -p "$(dirname "$OUT_APK")"
if [ "${ALLOW_UNSIGNED:-0}" = "1" ]; then
  cp "$WORK/aligned.apk" "$OUT_APK"
  echo "ALLOW_UNSIGNED=1：产出未签名 APK（不可安装，仅验证构建）"
else
  "$BT/apksigner" sign --ks "$KEYSTORE_PATH" \
    --ks-pass "pass:$KEYSTORE_PASS" --ks-key-alias "$KEY_ALIAS" --key-pass "pass:$KEY_PASS" \
    --min-sdk-version 21 --v1-signing-enabled true --v2-signing-enabled true \
    --v3-signing-enabled false --v4-signing-enabled false \
    --out "$OUT_APK" "$WORK/aligned.apk"
fi

echo "== 5. 验证 =="
if [ "${ALLOW_UNSIGNED:-0}" != "1" ]; then
  "$BT/apksigner" verify --verbose --print-certs "$OUT_APK" | head -n 8
fi
"$BT/aapt2" dump badging "$OUT_APK" > "$WORK/badging.txt" && head -n 4 "$WORK/badging.txt"
BADGE_CODE=$(grep -o "versionCode='[0-9]*'" "$WORK/badging.txt" | head -1 | grep -o '[0-9]*')
BADGE_NAME=$(grep -o "versionName='[0-9.]*'" "$WORK/badging.txt" | head -1 | grep -o '[0-9.]*')
if [ "$BADGE_CODE" != "$VER_CODE" ] || [ "$BADGE_NAME" != "$VERSION" ]; then
  echo "版本断言失败：包内 versionCode=$BADGE_CODE versionName=$BADGE_NAME，期望 $VER_CODE/$VERSION" >&2
  exit 1
fi
echo "版本断言通过：versionCode=$BADGE_CODE versionName=$BADGE_NAME"
PERMS=$("$BT/aapt2" dump permissions "$OUT_APK" || true)
if echo "$PERMS" | grep -q "uses-permission"; then
  echo "发现权限声明（应为零权限离线包），终止交付" >&2
  exit 1
fi
echo "权限：无（完全离线）"
"$BT/zipalign" -c 4 "$OUT_APK" && echo "zipalign ok"
python3 - "$OUT_APK" <<'PYEOF'
import sys, zipfile
z = zipfile.ZipFile(sys.argv[1])
names = set(z.namelist())
need = ['AndroidManifest.xml', 'classes.dex', 'resources.arsc',
        'assets/www/index.html', 'assets/www/assets/app.js',
        'assets/www/assets/app.css', 'assets/www/assets/polyfill.js']
missing = [n for n in need if n not in names]
webp = [n for n in names if n.endswith('.webp')]
print('包内文件', len(names), '图片', len(webp), '缺失关键文件', missing)
if missing:
    sys.exit('关键文件缺失，终止交付：' + ', '.join(missing))
PYEOF
ls -la "$OUT_APK"
echo "APK 已生成：$OUT_APK"
