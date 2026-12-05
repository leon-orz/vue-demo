# AGENTS.md

> 本文件适用于：本仓库根目录及所有子目录（`vue-demo`）。
> 项目定位：Vue 3 学习 demo 集合，目录即 demo，自动注册路由与首页卡片。
> 优先级：目标代码与调用方 > 本文件 > 历史习惯。
>
> 本文件记录项目工作约定，不替代当前合法任务要求和组织安全规范。
> 发现本文件与当前事实冲突时，应指出并回写；需求意图不明时先确认。

语言：对话、注释、文档、提交信息用简体中文；标识符、包名与外部协议字段保持原拼写。

## 1. 项目速览

- 主要技术栈：Vue 3.5 / Vite 8 / TypeScript `~6.0.3` / Tailwind CSS 4 / Pinia 4 / Vue Router 5 / VueUse 15 / Vitest 5；细节见 `package.json`，不主动升级（vue-tsc 未验证 TS 7；Vue 底座保持 3.5.x）。
- 运行环境：Node >= 22.12.0（`engines`，实测 v24.21.0）；Windows + pwsh；仓库统一 LF。
- 包管理：ESM（`"type": "module"`）+ npm + `package-lock.json`；不换 pnpm/yarn。
- 主要入口：`src/main.ts` → `App.vue` → `router/index.ts`；首页 `views/HomeView.vue`，demo 外壳 `components/DemoPage.vue`。
- 核心契约：`DemoMeta` 在 `src/types/demo.ts`；`src/demos/registry.ts` 用 `import.meta.glob` 自动注册 demo；`demo-lab:dark` 在 `index.html` 与 `stores/app.ts` 两处同步。

## 2. 修改前必做

1. 跑 `git status`，保护用户未提交的修改；工作区应只有本次相关改动（仓库已重写为当前 demo 结构，旧 `docs/`、`stack/` 不应再出现）。
2. 读目标文件、直接调用方及相关测试。
3. 读最近的目录级 AGENTS.md（目前没有，按第 8 节索引找入口）和适用契约。
4. 判断影响范围，避免顺手修改无关代码。
5. 意图不清、影响公共行为或高风险时，先确认。

## 3. 常用命令

| 用途 | 执行目录 | 命令 | 前置条件与预期结果 |
| --- | --- | --- | --- |
| 安装依赖 | 根 | `npm install` | Node >= 22.12；生成/更新 `node_modules` |
| 本地运行 | 根 | `npm run dev` | 由开发者自己启动，Agent 不执行（见硬约束）；5173 空闲时输出 `Local: http://localhost:5173`，被占则顺延到 5174、5175…；多项目并存必须统一 `host: '0.0.0.0'`，否则占用检测因地址族不同失效（原因见 `vite.config.ts` 注释） |
| 构建 | 根 | `npm run build` | 依赖已装；类型检查通过并生成 `dist/` |
| 类型检查 | 根 | `npm run typecheck` | 依赖已装；`vue-tsc` 无错误 |
| 单测 | 根 | `npm test` | 依赖已装；Vitest 全绿 |
| 配置类型检查 | 根 | `npm run typecheck:node` | 改 `vite.config.ts` / `vitest.config.ts` 后；无类型错误 |

**硬约束**（为什么 + 替代方案）：

- **禁止由 Agent 启动项目**（`npm run dev` / `npm run preview` / `vite` 及任何监听端口的命令）：开发者本人会自己启动开发服务器，Agent 再起一个就会抢端口——`vite.config.ts` 不写 `port`（Vite 默认 5173），`strictPort` 也是默认 `false`（被占后顺延到 5174、5175…），最后分不清哪个 URL 属于哪个项目，还可能把别的项目端口占掉，清理也容易误杀。替代：任何情况下都不由 Agent 起服务；需要看页面时请用户自己启动，Agent 只负责改代码、类型检查与单测（`vue-tsc`、`vitest run` 不监听端口），视觉验收由用户完成。
- 禁止在 pwsh 前台常驻长任务（含 `npm run dev`）：会占住会话。替代：改用一次性命令，或让用户自己开终端。
- 禁止擅自安装/升级依赖、改 `package-lock.json`、换包管理器：锁文件与版本是验证基线。替代：先确认现有依赖是否够用，确需再问。
- 禁止跑批量格式化/批量重写：当前无 Prettier/ESLint，命令会重写整个 `src/`。替代：只编辑本次涉及的文件。
- 禁止跑无关的全量任务：耗时且掩盖本次改动。替代：按第 7 节验证矩阵执行。

## 4. 高频任务配方

### 4.1 新增 demo

适用场景/入口：给首页增加一个学习主题；`src/demos/<slug>/`，注册逻辑在 `src/demos/registry.ts`。

1. 建目录，slug 用小写字母、数字、连字符。
2. 写 `meta.ts`：`title` / `description` / `tags` / `order`，用 `satisfies DemoMeta`。
3. 写 `index.vue`，根节点用 `<DemoPage>`；标题/描述/标签由外壳读取，不在页面重复。
4. 纯逻辑抽成函数并补 `*.test.ts`；否则至少让冒烟测试覆盖。
5. 更新 `README.md` 的“已包含的 demo”表。
6. 跑 `npm test`，确认首页卡片与 `/demos/<slug>` 自动出现。

必须保持：不改 `registry.ts` / `router/index.ts` / `HomeView.vue` 来“注册”demo；验证：`npm test`，涉及共享组件/路由再跑 `npm run typecheck`。

### 4.2 修改现有 demo

适用场景/入口：调整 demo 的交互、样式、文案或数据；`src/demos/<slug>/index.vue`、`meta.ts`，以及同目录 `use*.ts` / `validators.ts`。

1. 先读目标文件与相关测试，确认状态和边界。
2. 保持 `<DemoPage>` 外壳；标题/描述/标签改动同步 `meta.ts`。
3. 交互状态优先用 Composition API；演示数据留在 demo 目录，不提升到全局 store。
4. 跑 `npm test`；涉及共享组件/路由再跑 `npm run typecheck`。

必须保持：不接真实接口、不放密钥，`localStorage` key 用 `demo-lab:` 前缀；验证：`npm test`，样式/布局人工看页面。

### 4.3 改主题 / 深色模式

适用场景/入口：调整品牌色、深色模式或主题切换；`src/stores/app.ts`、`src/App.vue`、`src/styles/main.css`、`index.html`。

1. 主题唯一数据源是 store 的 `isDark`；`App.vue` 的 `watchEffect` 同步 `html.dark`。
2. `demo-lab:dark` 同时出现在 `index.html` 首屏脚本和 store；改 key 必须两处一起改。
3. token 写在 `main.css` 的 `@theme`；不要改成媒体查询策略。

必须保持：不在组件里各自操作 `documentElement`，不新增 `tailwind.config.js`；验证：`npm run build`，人工切换浅色/深色各看一次。

## 5. 项目约定与例外

- 格式：无 Prettier/ESLint 配置；以相邻文件的现有风格为准（2 空格、单引号、无分号、LF）。仓库暂无 `.gitattributes`，编辑时保持 LF，不做批量行尾转换。
- 注释：用简体中文；优先解释“为什么/约束”，不复述代码；导出的类型、纯函数和非直观逻辑用 JSDoc，单行 JSDoc 以句号结尾。
- 样式：Tailwind 4 CSS-first，token 在 `main.css` 的 `@theme`；优先 `.card` / `.btn` / `.input` / `.tag` / `.label` / `.code-inline` 与 `brand-*` / `slate-*`。
- Vue/TS：`<script setup lang="ts">` + Composition API；导入顺序 `node:` → 第三方 → `@/` → 相对路径；`strict` + `import type`，不用 `any` / `@ts-ignore`；props/emits 用类型声明，`defineModel` 做自定义 v-model，`withDefaults` 给默认值。
- 命名/类型：组件 PascalCase，目录 kebab-case，变量/函数 camelCase；`useXxx` 放使用它的 demo 目录；`DemoMeta` 在 `types/demo.ts`，路由 meta 增强在 `types/router.d.ts`。
- 状态/数据：Pinia 只放外壳状态（当前是主题）；demo 业务状态就近放 demo 目录；演示数据本地写死或用 `localStorage`（key 前缀 `demo-lab:`），不接真实接口、不放密钥。
- 可访问性：按钮写 `type="button"`（表单提交除外）；交互元素有可见文本或 `aria-label`；小屏单列可用。
- 例外：`src/app.smoke.test.ts` 是唯一 jsdom 文件（默认 node）；`dist/`、`node_modules/` 是生成物/依赖，只读；`package-lock.json` 只由 npm 更新。

## 6. 操作边界

### 默认可以做

- 在当前任务范围内读取、修改相关文件。
- 运行本地、安全、可重复的 `npm test` / `npm run typecheck` / `npm run build`。
- 添加或更新与改动直接相关的测试和文档（README、`meta.ts`）。
- 当前任务已明确授权的操作，不重复机械询问。

### 先确认再做

- 删除大量文件、改变目录结构或删除 demo 目录（先查引用）。
- 修改公共契约（`DemoMeta` 字段、路由规则、`demo-lab:dark` key）或 `index.html` 首屏脚本。
- 引入新依赖、升级版本或改变构建发布流程。
- 工作区外改动（含 `~/.dsh`、`~/.omp`）、git 写操作、安装全局工具。
- 有外部副作用、难以撤销或涉及生产环境的操作。

### 不得做

- 覆盖或丢弃用户未提交的修改；用 `checkout` / `reset` / `rebase` / `clean` 处理未提交改动（替代：用 `git diff` 对比，回退交给用户）。
- 泄露密钥、令牌、个人数据或其他敏感信息。
- 伪造命令执行、测试或验证结果；为通过检查删测试、隐藏错误或绕过安全约束。
- 未经授权提交、推送、发布、部署或访问生产数据；不用 `git add -A` 提交无关文件（替代：显式列路径）。
- 由 Agent 启动任何常驻/监听端口的服务（`npm run dev` / `npm run preview` / `vite`）：开发者会自己启动，重复起会抢端口（原因与替代见第 3 节硬约束）。

## 7. 验证与完成定义

按改动范围选择验证，不要求所有任务跑全量检查。

| 改动范围 | 建议验证 |
| --- | --- |
| 仅文档 | 检查事实、链接、命令引用和最终 diff |
| 单个 demo | `npm test`（冒烟覆盖所有 demo） |
| 共享组件 / 路由 / 主题 | `npm run typecheck` + `npm test` |
| Vue / 样式 / 构建配置 | `npm run build` |
| 依赖 / 构建 / 发布配置 | `npm install` + `npm run build`，确认安装与产物 |
| `vite.config.ts` / `vitest.config.ts` | `npm run typecheck:node` + `npm test` |

完成前：

- [ ] 行为满足任务，调用方与 `DemoMeta`/路由契约一致。
- [ ] 修改范围受控，无调试代码和无关格式变化。
- [ ] README、测试、`meta.ts`、生成物按需同步。
- [ ] 已运行与风险匹配的验证。
- [ ] 未运行或失败的项目已说明原因及影响。
- [ ] 最终说明包含：改了什么、验证了什么、仍有什么风险。

**测试状态**：有 `npm test`（Vitest）与 `vue-tsc`；无 ESLint、Prettier、CI、E2E。样式/交互没有自动化视觉验证，需人工看页面——由用户自己启动 dev server 查看，Agent 不起服务；不得声称跑过不存在的命令。

**失败处理**：先判断是否本次引入；是则修复；不是则说明基线问题，不掩盖、不通过改测试变绿。

**交付**：git 写操作由用户执行；给可直接复制的命令和 `类型: 中文简述` 的提交信息（正文分条写改了什么、为什么）。

## 8. 架构与任务索引

| 要做什么 | 从哪里开始 |
| --- | --- |
| 新增/修改 demo | `src/demos/<slug>/`（`meta.ts` + `index.vue`） |
| 自动注册 / 排序 / 标签 | `src/demos/registry.ts` |
| 路由生成 / 404 | `src/router/index.ts` |
| 首页列表 / 搜索 / 筛选 | `src/views/HomeView.vue` |
| demo 页统一外壳 | `src/components/DemoPage.vue` |
| 顶栏 / 页脚 / 主题切换 | `src/layouts/DefaultLayout.vue` |
| 主题状态 / 持久化 | `src/stores/app.ts` + `index.html` |
| 设计 token / 组件类 | `src/styles/main.css` |
| 类型契约 | `src/types/demo.ts`、`src/types/router.d.ts` |
| 测试配置 / 冒烟 | `vitest.config.ts`、`src/app.smoke.test.ts` |
| 项目说明 / demo 清单 | `README.md` |
| 项目现状快照（架构、验证结果、风险） | `notes/项目现状梳理.md` |

目录级 AGENTS.md：暂无。若目标 Agent 支持子目录文件，新增时优先读最近的 AGENTS.md；不支持则按本表定位。

## 9. 维护方式

- 维护责任：仓库所有者/当前任务负责人负责回写。
- 文档分工：`README.md` 面向使用者（技术栈、命令、目录、demo 清单），本文件面向协作者（约束、配方、验证矩阵）；同一事实两边都要回写。
- 以下变化应同步回写：命令、入口、目录职责、`DemoMeta`/路由契约、操作边界。
- 发现文档过时：按已验证事实修正；冲突无法判断时先说明，不继续传播旧约定；已由工具稳定拦截的规则可删或缩为一条命令。
