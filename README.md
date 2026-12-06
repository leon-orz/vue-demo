# Vue Lab

一个用于快速验证网页实验功能的 Vue 项目。当前实验方向是卡牌表现：在网页中渲染一张原创示例卡牌，探索动态画面、分层视差、3D 倾斜、全息闪卡材质、扫光与抽卡特效。

首页提供“卡牌实验”和“Web3D”两个实验入口。现阶段主要开发集中在 `/mini-game` 的卡牌实验台，路径暂保留以兼容已有链接。

## 当前实验

`/mini-game` 页面并排展示两种常见集换式卡牌比例，并提供 13 种 2D 卡面效果的对照区，涵盖指针倾斜、动态画面、全息材质、扫光与组合效果。当前展示中的分层卡面使用 CSS 与 SVG，指针移动通过 `useCardTilt` 驱动卡片角度与高光位置。

仓库中另有 Three.js 卡牌实验组件 `SaiyanCardDemo.vue`，实现实时 WebGL 卡面、指针交互和揭晓动画，并支持录制动画。这是独立实验原型，目前没有挂载到 `/mini-game` 页面。当前页面中的卡牌美术是实验用原创示意素材，后续可以替换为适合目标卡牌风格的插画与内容。

`/web3d` 仍是单独的 Web3D 实验入口。当前目录与页面状态以源码为准，实验方向可以逐步演进。

## 技术栈与配置

| 类别 | 配置 |
| --- | --- |
| 框架 | Vue 3.5、Vue Router 5、Pinia 4 |
| 语言与构建 | TypeScript 6、Vite 8 |
| 样式 | Tailwind CSS 4，通过 Vite 插件集成 |
| 3D | Three.js 0.187 |
| 测试 | Vitest 5、jsdom、Vue Test Utils |
| Node | `package.json` 要求 `>=26.14.0`，Volta 固定 `26.14.0` |
| 包管理器 | npm，依赖锁文件为 `package-lock.json` |

Vite 配置 Vue、Vue DevTools 与 Tailwind 插件，`@` 指向 `src/`。开发服务器绑定 `0.0.0.0`，启动后自动打开浏览器，默认端口从 5173 开始并在被占用时顺延。Vitest 使用 Node 环境和 threads 池，测试匹配 `src/**/*.test.ts`。

## 开始使用

```bash
npm install
npm run dev
```

常用检查与构建命令：

```bash
npm test           # 运行 Vitest
npm run typecheck  # Vue / TypeScript 类型检查
npm run lint       # ESLint
npm run format:check
npm run build      # 类型检查并构建
npm run preview    # 本地预览构建产物
```

## 主要目录

```text
.
├─ src/
│  ├─ components/card-lab/  # 卡牌效果、分层美术、Three.js 实验
│  ├─ composables/          # 卡牌交互逻辑
│  ├─ config/               # 首页入口及路由共享配置
│  ├─ layouts/              # 全局页面框架
│  ├─ router/               # Vue Router 配置
│  ├─ stores/               # 应用外壳状态
│  ├─ styles/               # 全局 Tailwind 样式与设计 token
│  └─ views/                # 首页、卡牌实验页、Web3D 页
├─ docs/                    # 项目结构、阶段信息与参考资料
├─ public/                  # 静态资源
├─ index.html
├─ package.json
├─ vite.config.ts
└─ vitest.config.ts
```

完整文件职责与页面调用链见 [项目结构](./docs/项目结构.md)，当前开发阶段见 [阶段与目录摘要](./docs/stage-and-layout.md)。卡牌技术调研与实施资料见 [参考资料目录](./docs/参考/)。

## 项目约定

- 首页入口与路由来自 `src/config/entries.ts`，新增或调整入口时以此为单一配置源。
- 页面实验状态优先放在页面、组件或 composable 中。Pinia 当前用于主题等应用外壳状态。
- Tailwind CSS 4 使用 CSS-first 配置，设计 token 位于 `src/styles/main.css`。
- 深色主题 key 为 `vue-lab:dark`，`index.html` 的首屏脚本与 `src/stores/app.ts` 需要保持一致。
- 使用 `localStorage` 时，key 以 `vue-lab:` 开头。仓库不存放密钥。
- 格式统一使用 LF。修改后可运行 lint、格式检查、类型检查和测试命令验证。

## 路由

| 路由 | 页面 | 当前内容 |
| --- | --- | --- |
| `/` | 首页 | 展示卡牌实验与 Web3D 实验入口 |
| `/mini-game` | 卡牌实验台 | 卡牌比例及 CSS/SVG 动效方案对照 |
| `/web3d` | Web3D | 独立实验入口页 |

未知路径会重定向到首页，内页共用统一外壳。

## 后续方向

持续围绕卡牌原型比较实现路线，逐步验证卡面插画层次、指针交互、动态粒子、全息闪卡材质、3D 表现与揭晓演出，再根据效果决定整合方式。当前的主要目标是做出一张具有动态层次、特效和立体闪卡观感的网页卡牌。

## 部署提示

构建产物为静态文件。使用 `createWebHistory` 部署时，服务器需要将未知路径回退到 `index.html`。托管在子路径时需设置 Vite `base`。
