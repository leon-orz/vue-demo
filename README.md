# Vue Demo Lab

一个用 **Vue 3 + Vite 8 + TypeScript** 写的 demo 集合。核心约定是「目录即 demo」：在 `src/demos/` 下新建一个文件夹，首页列表和路由会自动出现，不需要维护任何注册表。

## 技术栈

| 类别 | 选型 | 版本 |
| --- | --- | --- |
| 框架 | Vue（`<script setup lang="ts">` + Composition API） | 3.5.x |
| 构建 | Vite（Rolldown 内核） | 8.4.x |
| 语言 | TypeScript（JS 实现版本，非 TS 7 原生编译器） | 6.0.x |
| 路由 | Vue Router | 5.6.x |
| 状态 | Pinia（只放应用外壳状态） | 4.1.x |
| 工具库 | VueUse | 15.1.x |
| 样式 | Tailwind CSS 4（CSS-first，无 config 文件） | 4.3.x |
| 测试 | Vitest + jsdom + @vue/test-utils | 5.1.x |
| 调试 | vite-plugin-vue-devtools | 8.2.x |

> 版本说明：TypeScript 7（Go 原生编译器）虽然已经是 npm 的 `latest`，但 Vue 侧的类型检查工具链（vue-tsc）目前主要按 TS 5/6 验证，这里锁定 `~6.0.3`。Vue 3.6 仍是 RC（Vapor 模式），底座继续用 3.5。

## 快速开始

```bash
npm install
npm run dev     # http://localhost:5173
```

其他命令：

```bash
npm run build      # vue-tsc 类型检查 + vite build
npm run preview    # 预览构建产物
npm run typecheck  # 只做 .vue / TS 类型检查
npm test           # vitest run（当前覆盖表单校验纯函数）
```

要求 Node `>=22.12`（Vite 8 与 Vitest 5 的下限），推荐 Node 24。

> 包管理器：仓库用 `package-lock.json` 锁定依赖。pnpm / yarn 也能跑（删掉 lock 后重新安装即可），脚本命令换成对应的 `pnpm dev` / `pnpm build` 即可。

## 目录结构

```
.
├─ index.html               # 含首屏深色模式恢复脚本
├─ vite.config.ts           # vue / devtools / tailwind 插件 + @ 别名
├─ vitest.config.ts
├─ tsconfig.json            # 应用代码（含 DOM 类型）
├─ tsconfig.node.json       # 构建配置文件（Node 类型）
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

## 架构说明

- **为什么是 SPA**：demo 站不需要 SEO/SSR，Vite 单应用启动最快、部署最简单（纯静态）。真需要 SSR 时再迁 Nuxt，`demos/*` 的目录约定可以平移。
- **自动注册**：`registry.ts` 用 `import.meta.glob('./*/index.vue')` 懒加载页面、`import.meta.glob('./*/meta.ts', { eager: true })` 读取元信息；`router/index.ts` 据此生成路由，`HomeView` 据此渲染列表与筛选。新增 demo 只改文件、不改代码。
- **状态边界**：Pinia 只放跨页面外壳状态（当前是深色模式，并持久化到 `localStorage['demo-lab:dark']`）。每个 demo 的业务状态就近放在 demo 目录里。
- **类型**：`DemoMeta` 定义在 `src/types/demo.ts`，路由 meta 通过声明合并获得类型；`meta.ts` 用 `satisfies DemoMeta` 保证结构正确。
- **样式**：Tailwind CSS 4 采用 CSS-first 配置，主题 token 在 `src/styles/main.css` 的 `@theme` 里；`@custom-variant dark` 让深色模式由 `html.dark` 类控制，切换逻辑在 Pinia store + `App.vue` 的 `watchEffect`。
- **测试**：两层。`validators.test.ts` 测纯函数；`src/app.smoke.test.ts`（jsdom 环境）挂载整个 App，逐个跳到每个 demo 路由，确保它们能真正渲染。Vitest 用 `threads` 池，避免 fork 子进程在受限环境下失败。

## 已包含的 demo

| 路由 | 演示内容 |
| --- | --- |
| `/demos/reactivity-basics` | reactive / ref / computed / watch / toRefs |
| `/demos/form-validation` | 纯函数规则、组合式函数管理表单、`defineModel` 自定义输入组件 |
| `/demos/persisted-todos` | `useLocalStorage`、computed 过滤、`TransitionGroup` 动画 |

## 可以继续加的东西

- ESLint 9 flat config（或 oxlint）+ Prettier + husky/lint-staged
- MSW 假接口，演示请求层与 loading/error 状态
- Playwright 冒烟测试（首页加载、进入 demo、表单提交）
- demo 页「查看源码」面板（`import.meta.glob('?raw')`）
- 按需引入 ECharts / 虚拟列表 / 表单 schema 等更重的 demo

## 部署提示

构建产物是纯静态文件。若使用 `createWebHistory`，服务器需要把未知路径 fallback 到 `index.html`（Nginx `try_files`、Vercel/Netlify 重写规则）；托管在子路径时设置 `base`，代码里已用 `import.meta.env.BASE_URL` 初始化 router。
