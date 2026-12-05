# Vue Lab

一个用 **Vue 3 + Vite + TypeScript** 写的小游戏与 Web3D 展示站。首页只有两个入口：**小游戏**和 **Web3D**，两个方向各自从一个最小可运行版本开始，逐步补全内容。

## 技术栈

| 类别   | 选型                                                | 版本   |
| ------ | --------------------------------------------------- | ------ |
| 框架   | Vue（`<script setup lang="ts">` + Composition API） | 3.5.x  |
| 构建   | Vite（Rolldown 内核）                               | 8.4.x  |
| 语言   | TypeScript（由 vue-tsc 做类型检查）                 | 6.0.x  |
| 路由   | Vue Router                                          | 5.6.x  |
| 状态   | Pinia（只放应用外壳状态）                           | 4.1.x  |
| 工具库 | VueUse                                              | 15.1.x |
| 样式   | Tailwind CSS 4（CSS-first，无 config 文件）         | 4.3.x  |
| 测试   | Vitest + jsdom + @vue/test-utils                    | 5.1.x  |
| 调试   | vite-plugin-vue-devtools                            | 8.2.x  |

> 版本说明：Vue 侧的类型检查工具链（vue-tsc）目前主要按 TS 5/6 验证，因此 TypeScript 锁定 `~6.0.3`；Vue 底座保持 3.5.x。升级前先确认 vue-tsc 与目标版本兼容，不跟随 npm 的 `latest`。

## 快速开始

```bash
npm install
npm run dev     # 默认 http://localhost:5173
```

> 5173 被占用时 Vite 会静默顺延到 5174、5175…，以启动日志里的 `Local` 地址为准。

其他命令：

```bash
npm run build      # vue-tsc 类型检查 + vite build
npm run preview    # 预览构建产物
npm run typecheck  # 只做 .vue / TS 类型检查
npm test           # vitest run：遍历首页入口 + 内页冒烟
npm run lint       # ESLint
npm run format     # Prettier 格式化
```

要求 Node `>=26.14.0`（`package.json` 的 `engines`；项目内已用 `volta` 字段固定 26.14.0，进入目录 Volta 会自动切换）。

> 包管理器：只用 npm，`package-lock.json` 是依赖基线；不要换 pnpm/yarn，也不要手工改锁文件。确需增删依赖时先确认现有版本是否够用。

## 页面

| 路由         | 页面                          | 状态                 |
| ------------ | ----------------------------- | -------------------- |
| `/`          | 首页：小游戏 / Web3D 两个入口 | 已完成               |
| `/mini-game` | 小游戏                        | 占位，待实现玩法闭环 |
| `/web3d`     | Web3D                         | 占位，待实现首个场景 |

未知路径统一重定向到 `/`。内页共用 `EntryPage` 外壳（返回首页 + 标题/描述/标签）。

## 目录结构

```text
.
├─ src/        # 应用源码：views 下的三个页面 + 共用壳
├─ docs/       # 项目文档：结构、参考资料
├─ public/     # 原样拷贝的静态资源
├─ index.html  # 入口 HTML（含首屏主题恢复脚本）
├─ vite.config.ts / vitest.config.ts
├─ tsconfig.json / tsconfig.node.json
├─ eslint.config.js / .prettierrc.json / .editorconfig
└─ README.md / AGENTS.md
```

完整的目录职责、路由链路和“改哪里”速查见 [docs/项目结构.md](./docs/项目结构.md)。

## 约定

- **主题**：`index.html` 的首屏脚本与 `src/stores/app.ts` 共用 `vue-lab:dark`，改 key 必须两处一起改；`isDark` 是唯一数据源，`App.vue` 的 `watchEffect` 负责同步 `html.dark`。
- **样式**：Tailwind CSS 4 CSS-first，token 在 `src/styles/main.css` 的 `@theme`；深色由 `html.dark` 控制，不跟随系统媒体查询。
- **状态边界**：Pinia 只放跨页面外壳状态（当前是主题）；页面自己的状态就近放在页面或组件里。
- **数据**：暂不接真实接口；用 `localStorage` 时 key 以 `vue-lab:` 开头，不放密钥。
- **入口声明**：首页、路由、冒烟测试共用 `src/config/entries.ts`；新增方向改这一处，再新建页面即可。
- **工程化**：ESLint（正确性）+ Prettier（格式）+ EditorConfig；改完跑 `npm run lint` 与 `npm run format:check`，统一 LF 由 `.gitattributes` 与 `.editorconfig` 保证。

## 项目文档

| 文档                                                         | 内容                                                              |
| ------------------------------------------------------------ | ----------------------------------------------------------------- |
| [项目结构](./docs/项目结构.md)                               | 目录树、路由与页面链路、关键文件速查、约定                        |
| [小游戏资源清单](./docs/参考/小游戏资源清单.md)              | 32 个资源站点按开发阶段重排、授权速查、空白与最小工作流           |
| [WebGL 工业 3D 能力边界](./docs/参考/WebGL工业3D能力边界.md) | DXF 百万图元、GB 级 BIM、节点式参数化三条路线的主张与仓库事实核对 |

## 后续

- 小游戏：确定引擎/渲染方式，先完成移动、碰撞、计分的最小闭环。
- Web3D：确定渲染方案，完成模型加载、相机控制与首个性能预算。
- 视需要补 E2E 与部署配置。

## 部署提示

构建产物是纯静态文件。若使用 `createWebHistory`，服务器需要把未知路径 fallback 到 `index.html`（Nginx `try_files`、Vercel/Netlify 重写规则）；托管在子路径时设置 `base`，代码里已用 `import.meta.env.BASE_URL` 初始化 router。
