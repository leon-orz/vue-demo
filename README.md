# Vue Lab

Vue 3 网页实验项目。当前主线是用一张插画制作动态全息卡牌，通过实时光影和视差表现纵深。

## 当前实验

- **动态全息卡牌** `/mini-game` 展示单张原画和五档效果。移动指针改变视角，点击卡面触发脉冲。说明和卡名放在底部，WebGL 初始化失败时显示静态原画。
- **卡牌效果对照** `/card-effects` 集中展示两种分层卡牌比例和 13 种 CSS、SVG、Canvas 效果。可通过顶栏在两个卡牌页面之间切换。
- **Web3D** `/web3d` 保留独立入口。原来的真三维卡牌实验 `SaiyanCardDemo.vue` 暂未挂载。

制作下一张卡时，将原画放入 `src/assets/card-art/`，更新 [卡牌配置](./src/config/holoCard.ts) 中的图片引用、铭牌和效果强度。详见[动态全息卡牌制作指南](./docs/动态全息卡牌制作指南.md)。当前示例使用用户提供的《龙珠》插画，仅供实验。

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
│  ├─ assets/card-art/      # 全息卡牌原画
│  ├─ components/card-lab/  # 卡牌组件、分层美术、渲染场景
│  ├─ composables/          # 卡牌交互逻辑
│  ├─ config/               # 首页入口、路由和卡面配置
│  ├─ layouts/              # 全局页面框架
│  ├─ router/               # Vue Router 配置
│  ├─ stores/               # 应用外壳状态
│  ├─ styles/               # 全局 Tailwind 样式与设计 token
│  └─ views/                # 首页、全息卡牌页、效果对照页、Web3D 页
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
| `/` | 首页 | 展示三个入口 |
| `/mini-game` | 动态全息卡牌 | 单张卡牌、摆动与五档光效 |
| `/card-effects` | 卡牌效果对照 | 分层卡牌比例和 13 种二维动效 |
| `/web3d` | Web3D | 独立实验入口页 |

未知路径会重定向到首页。

## 部署提示

构建产物为静态文件。使用 `createWebHistory` 部署时，服务器需要将未知路径回退到 `index.html`。托管在子路径时需设置 Vite `base`。
