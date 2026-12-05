# Vue Demo Lab

一个用 **Vue 3 + Vite 8 + TypeScript** 写的 demo 集合。核心约定是「目录即 demo」：在 `src/demos/` 下新建一个文件夹，首页列表和路由会自动出现，不需要维护任何注册表。

## 技术栈

| 类别 | 选型 | 版本 |
| --- | --- | --- |
| 框架 | Vue（`<script setup lang="ts">` + Composition API） | 3.5.x |
| 构建 | Vite（Rolldown 内核） | 8.4.x |
| 语言 | TypeScript（由 vue-tsc 做类型检查） | 6.0.x |
| 路由 | Vue Router | 5.6.x |
| 状态 | Pinia（只放应用外壳状态） | 4.1.x |
| 工具库 | VueUse | 15.1.x |
| 样式 | Tailwind CSS 4（CSS-first，无 config 文件） | 4.3.x |
| 测试 | Vitest + jsdom + @vue/test-utils | 5.1.x |
| 调试 | vite-plugin-vue-devtools | 8.2.x |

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
npm test           # vitest run：表单校验纯函数 + 全 demo 冒烟
```

要求 Node `>=22.12`（Vite 8 与 Vitest 5 的下限），推荐 Node 24。

> 包管理器：只用 npm，`package-lock.json` 是依赖基线；不要换 pnpm/yarn，也不要手工改锁文件。确需增删依赖时先确认现有版本是否够用。

## 目录结构

```
.
├─ AGENTS.md                 # 协作约定：修改流程、边界与验证矩阵
├─ README.md                 # 本文件：技术栈、命令、目录、demo 清单
├─ index.html                # 含首屏深色模式恢复脚本
├─ env.d.ts                  # Vite 客户端类型引用
├─ vite.config.ts            # vue / devtools / tailwind 插件 + @ 别名
├─ vitest.config.ts
├─ tsconfig.json             # 应用代码（含 DOM 类型）
├─ tsconfig.node.json        # 构建配置文件（Node 类型）
├─ notes/                    # 阅读笔记（非 demo 内容，不影响构建）
├─ public/favicon.svg
└─ src/
   ├─ main.ts
   ├─ App.vue               # 布局 + RouterView + 主题副作用
   ├─ router/index.ts       # 由 demos 注册表生成路由
   ├─ demos/
   │  ├─ registry.ts        # import.meta.glob 扫描 demos 目录
   │  ├─ reactivity-basics/ # 目录名即 slug
   │  │  ├─ meta.ts
   │  │  └─ index.vue
   │  ├─ form-validation/
   │  │  ├─ meta.ts
   │  │  ├─ index.vue
   │  │  ├─ TextField.vue   # defineModel 自定义 v-model
   │  │  ├─ useSignupForm.ts
   │  │  ├─ validators.ts
   │  │  └─ validators.test.ts
   │  └─ persisted-todos/
   ├─ components/DemoPage.vue   # demo 页统一外壳（标题/描述/标签）
   ├─ layouts/DefaultLayout.vue # 顶栏、主题切换、页脚
   ├─ views/HomeView.vue        # 首页：搜索 + 标签筛选
   ├─ stores/app.ts             # 仅主题等外壳状态
   ├─ app.smoke.test.ts         # 冒烟测试：挂载 App + 遍历所有 demo 路由
   ├─ types/                    # DemoMeta、路由 meta 类型增强
   └─ styles/main.css           # Tailwind 入口 + 品牌色 + 组件类
```

## 新增一个 demo

1. 新建 `src/demos/my-demo/` 目录（目录名就是路由 slug）。
2. 写 `meta.ts`：

   ```ts
   import type { DemoMeta } from '@/types/demo'

   export default {
     title: '我的 demo',
     description: '一句话说明演示了什么。',
     tags: ['响应式'],
     order: 10,
   } satisfies DemoMeta
   ```

3. 写 `index.vue`，用 `<DemoPage>` 包住内容：

   ```vue
   <script setup lang="ts">
   import DemoPage from '@/components/DemoPage.vue'
   </script>

   <template>
     <DemoPage>
       <div class="card">Hello</div>
     </DemoPage>
   </template>
   ```

刷新页面即可，`/demos/my-demo` 路由与首页卡片都会自动出现。

## 架构与数据流

新增一个 demo 时的完整链路：

```text
src/demos/<slug>/meta.ts + index.vue
        │  import.meta.glob
        ▼
registry.ts 的 demos（按 order 排序、汇总 tags）
        ├──────────────► HomeView.vue（卡片 / 搜索 / 标签筛选）
        └──────────────► router/index.ts ──► /demos/<slug>
                                              └─► DemoPage.vue（读 route.meta.demo）
```

- **自动注册**：`registry.ts` 用 `import.meta.glob('./*/index.vue')` 懒加载页面、`import.meta.glob('./*/meta.ts', { eager: true })` 读取元信息；`router/index.ts` 据此生成路由，`HomeView` 据此渲染列表与筛选。新增 demo 只改文件、不改代码。
- **页面外壳**：路由在 `meta.demo` 上携带 `DemoMeta`，`DemoPage.vue` 统一渲染标题、描述和标签；demo 页面只关心自己的内容。
- **主题**：`index.html` 的首屏脚本按 `demo-lab:dark` 提前挂上 `html.dark`，避免闪白；运行时 store 的 `isDark` 是唯一数据源，`App.vue` 的 `watchEffect` 负责同步 DOM。
- **为什么是 SPA**：demo 站不需要 SEO/SSR，Vite 单应用启动最快、部署最简单（纯静态）。真需要 SSR 时再迁 Nuxt，`demos/*` 的目录约定可以平移。
- **状态边界**：Pinia 只放跨页面外壳状态（当前是深色模式，并持久化到 `localStorage['demo-lab:dark']`）。每个 demo 的业务状态就近放在 demo 目录里。
- **类型**：`DemoMeta` 定义在 `src/types/demo.ts`，路由 meta 通过声明合并获得类型；`meta.ts` 用 `satisfies DemoMeta` 保证结构正确。
- **样式**：Tailwind CSS 4 采用 CSS-first 配置，主题 token 在 `src/styles/main.css` 的 `@theme` 里；`@custom-variant dark` 让深色模式由 `html.dark` 类控制。
- **测试**：两层。`validators.test.ts` 测纯函数；`src/app.smoke.test.ts`（jsdom 环境）挂载整个 App，逐个跳到每个 demo 路由，确保它们能真正渲染。Vitest 用 `threads` 池，避免 fork 子进程在受限环境下失败。

## 已包含的 demo

| 路由 | 演示内容 |
| --- | --- |
| `/demos/reactivity-basics` | reactive / ref / computed / watch / toRefs |
| `/demos/form-validation` | 纯函数规则、组合式函数管理表单、`defineModel` 自定义输入组件 |
| `/demos/persisted-todos` | `useLocalStorage`、computed 过滤、`TransitionGroup` 动画 |
| `/demos/mini-game` | 小游戏方向占位页（待补充玩法与素材） |
| `/demos/web3d` | Web3D 方向占位页（待补充场景与渲染方案） |

## 阅读笔记与项目文档

`notes/` 下是与 demo 代码无直接关系的阅读笔记和项目文档，不参与构建和测试：

| 文档 | 内容 |
| --- | --- |
| [小游戏资源清单分析](./notes/小游戏资源清单.md) | 32 个站点按开发阶段重排、授权速查、清单未覆盖的空白与最小工作流 |
| [WebGL 工业 3D 能力边界分析](./notes/WebGL工业3D能力边界.md) | DXF 百万图元、GB 级 BIM、节点式参数化三条路线的主张与仓库事实核对 |
| [项目现状梳理](./notes/项目现状梳理.md) | 截至 2026-12-06 的仓库状态、架构机制、demo 清单、验证结果与已知风险 |

## 协作约定

修改流程、操作边界与验证矩阵见 [AGENTS.md](./AGENTS.md)；新增 demo、改主题或跑验证前先读对应章节。

## 可以继续加的东西（尚未实现）

- ESLint 9 flat config（或 oxlint）+ Prettier + husky/lint-staged
- MSW 假接口，演示请求层与 loading/error 状态
- Playwright 冒烟测试（首页加载、进入 demo、表单提交）
- demo 页「查看源码」面板（`import.meta.glob('?raw')`）
- 按需引入 ECharts / 虚拟列表 / 表单 schema 等更重的 demo

## 部署提示

构建产物是纯静态文件。若使用 `createWebHistory`，服务器需要把未知路径 fallback 到 `index.html`（Nginx `try_files`、Vercel/Netlify 重写规则）；托管在子路径时设置 `base`，代码里已用 `import.meta.env.BASE_URL` 初始化 router。
