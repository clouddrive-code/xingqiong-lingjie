<div align="center">

# 星穹灵界 · Starbound Spirit Realm

![星穹灵界](docs/assets/banner.jpg)

**精灵收集、养成、布阵对战 — 1200 条进化链、3739 种形态，打开网页就能玩。**

[![在线游玩](https://img.shields.io/badge/▶_在线游玩-xingqiong--lingjie.pages.dev-2ea44f?style=for-the-badge)](https://xingqiong-lingjie.pages.dev/)
[![展示页](https://img.shields.io/badge/展示页-GitHub_Pages-0969da?style=for-the-badge)](https://clouddrive-code.github.io/xingqiong-lingjie/)
[![Android](https://img.shields.io/badge/Android-APK_下载-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://github.com/clouddrive-code/xingqiong-lingjie/releases/latest)

[![Cloudflare Pages](https://img.shields.io/badge/Cloudflare-Pages-F38020?logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/pages/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
![Version](https://img.shields.io/badge/version-v1.5.8-blue)

</div>

## 游戏特色

- **1200 条进化链 / 3739 种形态**：2–5 阶段进化，图鉴全形态有立绘，另有 90 只合体精灵单独成册
- **18 地区线性推进**：地区 Boss、道馆徽章墙、四天王与冠军、星球秘境、王者之路
- **布阵对战**：职业站位、系别克制、羁绊与 CP、英雄技、气势超杀，158 组双人/三人/五人合体技
- **明星精灵**：星穹五曜 × 渊月五极等 30 条明星链，入门、信物试炼到整队团战多档挑战
- **养成系统**：捕捉、性格与个体值、异色、升星灵纹、培育孵蛋、分支进化、家园仓库与背包
- **中英双语**：界面、精灵名、技能与故事全量双语，首次按浏览器语言自动选择
- **随开随玩**：网页版存档保存在浏览器本地；也有 Android APK，离线可玩

## 游戏画面

| 大陆 | 世界地图 |
|---|---|
| ![大陆](docs/assets/continent.jpg) | ![世界地图](docs/assets/worldmap.jpg) |
| ![竞技场](docs/assets/arena.jpg) | ![初始精灵](docs/assets/starters.jpg) |

## 在线游玩与下载

- 网页版（Cloudflare Pages）：<https://xingqiong-lingjie.pages.dev/>
- 展示页：<https://clouddrive-code.github.io/xingqiong-lingjie/>
- Android APK：见 [Releases](https://github.com/clouddrive-code/xingqiong-lingjie/releases/latest)

网页版存档在浏览器本地存储里，换浏览器或清缓存前请留意；游戏内无支付。

## 目录结构

```
client/src/App.tsx        游戏主界面与玩法逻辑
client/src/game/          精灵数据、进化链、合体技、羁绊、双语词典与故事
client/src/assets/        精灵图集、场景背景、世界地图等美术资源
client/src/api.ts         存档接口，静态版自动回退到浏览器本地存储
server/src/               服务端存档动作（getSave / saveGame / resetSave）
drizzle/                  存档表迁移
docs/                     展示网页（GitHub Pages）与数据说明
```

## 部署在线版

在线版是静态站，存档走浏览器本地存储，不需要后端。用 Cloudflare Pages 直接上传构建产物即可（不绑定 GitHub 自动部署）：

1. Cloudflare Dashboard → Workers & Pages → Create → Pages → Upload assets
2. 项目名 `xingqiong-lingjie`，上传静态构建包
3. 部署后访问 `https://xingqiong-lingjie.pages.dev/`

## 版本

当前版本 **v1.5.8**。

- v1.5.8 竞技场千人赛、换装真穿戴层与前发/手部层、家园真房间拖拽摆放、主线故事 18 章、地图子域等级差、体力正常化、明星重绘与三档专属海报
- v1.5.6 / v1.5.7 累计更新（随 v1.5.8 一并发布）
- v1.5.5 形象与服装贴合：四种训练师素体（亚洲/欧洲 × 少年/少女）× 四肤色，48 件服装全替换并逐件锚点校准
- v1.5.4 真穿戴服装 + 竞技场段位赛
- v1.5.3 主城减负：一屏广场 + 建筑窗口，全游戏专属图标图集
- v1.5.2 明星专属背景：30 只明星每只一张独立场景图
- v1.4.0 Bug 修复 + 性能 + 战斗清晰化
- v1.3.0 战场舞台：立绘直接站在场景地面光圈上
- v1.2.1 左右对战
- v1.2.0 合体技系统（双人 105 组 / 三人 47 组 / 五人 6 组）与 90 只合体精灵，图鉴总形态 3739

## 自动发布

版本单一来源是 `package.json` 的 `version`。发新版只需：

1. 更新游戏源码，并把 `package.json` 的 `version` 改为新版本号（如 `1.5.9`）
2. 提交并推送到 `main`
3. 打标签并推送：`git tag v1.5.9 && git push origin v1.5.9`

GitHub Actions（`.github/workflows/release.yml`）会自动：校验标签与 `version` 一致 → 构建网页版 → 打包签名 APK → 发 GitHub Release（附 `xingqiong-lingjie-v{version}-android.apk` 与 `xingqiong-lingjie-v{version}-web.zip`）。也可以在 Actions 页手动触发 workflow 只构建验证（不发 Release）。

签名需要仓库配置 4 个 Secrets（Settings → Secrets and variables → Actions），keystore 本身不进仓库：

| Secret | 内容 |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | 签名 keystore 文件的 base64（`base64 -w0 release.keystore`） |
| `KEYSTORE_PASSWORD` | keystore 密码 |
| `KEY_ALIAS` | 密钥别名 |
| `KEY_PASSWORD` | 密钥密码 |

本地构建：`bun install && bun run build:client` 产出 `client/dist`；APK 本地打包见 `android/build-apk.sh` 头部说明（签名走环境变量，无 keystore 时报错退出）。
