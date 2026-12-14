# 当前阶段与目录

> 更新于 2026-12-14。
> 本文件记录项目当前方向和目录摘要。完整文件职责与修改位置见 [项目结构](./项目结构.md)。

## 当前阶段

- **项目定位**：快速开发、验证网页实验功能的 Vue 项目，实验内容可随阶段调整。
- **当前目标**是用一张二维原画表现卡内纵深、能量光效与全息材质。主画面留给插画，文字集中在卡底。
- **基础功能**包括首页入口、路由、公共布局、主题切换、冒烟测试和代码质量配置。
- **单卡展示**沿用 `/mini-game`，只显示当前卡牌和五档效果选择。换卡时修改 `src/config/holoCard.ts`，详见[动态全息卡牌制作指南](./动态全息卡牌制作指南.md)。
- **效果对照**放在 `/card-effects`，保留两种比例的 CSS/SVG 分层卡牌和 13 种二维效果。`/web3d` 仍为独立占位页。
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
├─ assets/card-art/          # 卡牌原画素材
├─ components/
│  ├─ card-lab/              # 卡牌效果、分层美术、Canvas、Three.js 场景
│  │  └─ HoloCard.vue        # 单图动态全息卡牌（五级效果，WebGL 着色器）
│  ├─ EntryPage.vue          # 内页外壳
│  └─ EntryView.vue          # 由路由元信息生成入口页
├─ composables/useCardTilt.ts # 指针倾斜与高光位置插值
├─ config/entries.ts         # 首页入口与路由共享声明
├─ config/holoCard.ts        # 单卡内容和四层效果强度
├─ layouts/DefaultLayout.vue # 顶栏、主题按钮、页脚
├─ router/index.ts           # 从 entries 派生路由
├─ stores/app.ts             # 应用外壳状态，目前包含主题
├─ styles/main.css           # Tailwind 入口与设计 token
├─ types/router.d.ts         # RouteMeta 类型增强
├─ views/                    # 首页、动态全息卡牌、效果对照、Web3D 页
└─ app.smoke.test.ts         # 首页和入口页冒烟测试
```

## 页面与卡牌实现

首页入口和路由共用 `src/config/entries.ts`，两个卡牌页面可从顶栏互相跳转。

- `/mini-game` 由 `HoloCardView.vue` 读取 `featuredCard`，管理卡下方的五档选择。`HoloCard.vue` 管理原画、底部信息、等级强度和静态回退。`three/holoCardScene.ts` 负责自动摆动、指针跟随、单图取样、能量明暗、光粒与虹彩。
- `/card-effects` 由 `CardLabView.vue` 加载 `LayeredCardPreview.vue` 与 `CardEffectPreview.vue`。`useCardTilt.ts` 提供这组示例的倾斜与高光位置。
- `SaiyanCardDemo.vue` 和 `three/` 中的 `cardScene.ts`、`diorama.ts`、`saiyanFigure.ts` 属于独立三维实验，两个卡牌页面均未引用。

## 配置概况

- `package.json` 定义 npm 脚本、依赖及 Node `>=26.14.0`，Volta 固定 `26.14.0`。
- Vite 集成 Vue、Vue DevTools 和 Tailwind，`@` 指向 `src/`；开发服务绑定 `0.0.0.0`，启动自动打开浏览器，默认端口被占时顺延。
- Vitest 使用 Node 环境和 threads 池，测试匹配 `src/**/*.test.ts`。
- ESLint、Prettier、EditorConfig 与 `.gitattributes` 负责代码检查和 LF 格式约定。

## 常用修改位置

| 目标 | 位置 |
| --- | --- |
| 更换卡图、文案和效果强度 | `src/config/holoCard.ts`、`src/assets/card-art/` |
| 单卡布局与五档选择 | `src/views/HoloCardView.vue` |
| 全息卡牌组件与渲染 | `src/components/card-lab/HoloCard.vue`、`src/components/card-lab/three/holoCardScene.ts` |
| 效果对照页布局 | `src/views/CardLabView.vue` |
| 2D 效果方案 | `src/components/card-lab/cardEffectSchemes.ts`、`CardEffectPreview.vue` |
| 分层卡面 | `src/components/card-lab/LayeredCardPreview.vue`、`CrystalCardArtwork.vue` |
| 独立三维卡牌原型 | `src/components/card-lab/SaiyanCardDemo.vue`、`three/cardScene.ts` |
| 对照页指针交互 | `src/composables/useCardTilt.ts` |
| 首页入口和路径 | `src/config/entries.ts` |
| 实验调研资料 | `docs/参考/` |

主题 key `vue-lab:dark` 在 `index.html` 首屏脚本和 `src/stores/app.ts` 中保持一致。Tailwind 设计 token 位于 `src/styles/main.css`。页面实验状态就近放在页面、组件或 composable 中，Pinia 用于应用外壳状态。

常用验证命令为 `npm test`、`npm run lint`、`npm run format:check`、`npm run typecheck` 和 `npm run build`。更多项目定位与运行命令见 [README](../README.md)。
