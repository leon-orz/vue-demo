# 当前阶段与目录

> 更新时间：2026-12-06。
> 本文件记录项目当前方向和目录摘要。完整文件职责与修改位置见 [项目结构](./项目结构.md)。

## 当前阶段

- **项目定位**：快速开发、验证网页实验功能的 Vue 项目，实验内容可随阶段调整。
- **当前目标**：制作一张具有动态层次、3D 交互、闪卡材质和特效的网页卡牌。
- **基础已具备**：Vue 应用外壳、首页入口、路由、统一内页布局、主题切换、基础冒烟测试和代码质量配置。
- **卡牌原型**：`/mini-game` 页面展示 CSS/SVG 分层卡牌、两种比例和 13 种 2D 效果。独立 Three.js 卡牌组件与场景已存在，但尚未接入页面。
- **当前重点**：打磨动态效果、卡面层次、全息闪卡材质、交互式倾斜和揭晓演出。
- **技术栈**：Vue 3.5、Vite 8、TypeScript 6、Tailwind CSS 4、Pinia 4、Vue Router 5、Three.js 0.187、Vitest 5。版本以 `package.json` 为准。

## 顶层目录

```text
.
├─ src/          # 应用与卡牌实验源码
├─ docs/         # 项目说明与实验参考资料
├─ public/       # 静态资源
├─ index.html
├─ vite.config.ts / vitest.config.ts
├─ tsconfig.json / tsconfig.node.json
├─ package.json / package-lock.json
├─ README.md
└─ AGENTS.md
```

## `src/` 摘要

```text
src/
├─ components/
│  ├─ card-lab/              # 卡牌效果、分层美术、Canvas、Three.js 场景
│  ├─ EntryPage.vue          # 内页外壳
│  └─ EntryView.vue          # 由路由元信息生成入口页
├─ composables/useCardTilt.ts # 指针倾斜与高光位置插值
├─ config/entries.ts         # 首页入口与路由共享声明
├─ layouts/DefaultLayout.vue # 顶栏、主题按钮、页脚
├─ router/index.ts           # 从 entries 派生路由
├─ stores/app.ts             # 应用外壳状态，目前包含主题
├─ styles/main.css           # Tailwind 入口与设计 token
├─ types/router.d.ts         # RouteMeta 类型增强
├─ views/                    # 首页、卡牌实验台、Web3D 页
└─ app.smoke.test.ts         # 首页和入口页冒烟测试
```

## 页面与卡牌实现

首页入口和路由由 `src/config/entries.ts` 共享配置。`/mini-game` 当前挂载 `LayeredCardPreview.vue` 与 `CardEffectPreview.vue`，对照卡牌比例和 13 种 CSS/SVG/Canvas 效果。`useCardTilt.ts` 提供指针驱动的倾斜和高光位置变化。

`SaiyanCardDemo.vue` 与 `card-lab/three/` 是独立 Three.js 原型，包含实时 WebGL 卡面、指针交互和揭晓演出，目前没有被 `/mini-game` 引用。两条实现路线均为实验原型。

## 配置概况

- `package.json` 定义 npm 脚本、依赖及 Node `>=26.14.0`，Volta 固定 `26.14.0`。
- Vite 集成 Vue、Vue DevTools 和 Tailwind，`@` 指向 `src/`；开发服务绑定 `0.0.0.0`，启动自动打开浏览器，默认端口被占时顺延。
- Vitest 使用 Node 环境和 threads 池，测试匹配 `src/**/*.test.ts`。
- ESLint、Prettier、EditorConfig 与 `.gitattributes` 负责代码检查和 LF 格式约定。

## 常用修改位置

| 目标 | 位置 |
| --- | --- |
| 卡牌实验页布局 | `src/views/CardLabView.vue` |
| 2D 效果方案 | `src/components/card-lab/cardEffectSchemes.ts`、`CardEffectPreview.vue` |
| 分层卡面 | `src/components/card-lab/LayeredCardPreview.vue`、`CrystalCardArtwork.vue` |
| Three.js 卡牌 | `src/components/card-lab/SaiyanCardDemo.vue`、`three/` |
| 指针交互 | `src/composables/useCardTilt.ts` |
| 首页入口和路径 | `src/config/entries.ts` |
| 实验调研资料 | `docs/参考/` |

主题 key `vue-lab:dark` 在 `index.html` 首屏脚本和 `src/stores/app.ts` 中保持一致。Tailwind 设计 token 位于 `src/styles/main.css`。页面实验状态就近放在页面、组件或 composable 中，Pinia 用于应用外壳状态。

常用验证命令为 `npm test`、`npm run lint`、`npm run format:check`、`npm run typecheck` 和 `npm run build`。更多项目定位与运行命令见 [README](../README.md)。
