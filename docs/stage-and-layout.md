# 当前阶段与目录

> 更新时间：2026-12-06。
> 本文件是 [AGENTS.md](../AGENTS.md) 的配套事实页：只记当前阶段与目录摘要；文件职责、路由链路与“改哪里”见 [项目结构](./项目结构.md)。

## 当前阶段

- **阶段**：结构与配置梳理；功能开发尚未开始。
- **已完成**：首页两个入口（小游戏 / Web3D）、两个占位内页、入口配置化、文档目录、ESLint / Prettier / EditorConfig、Node 26.14 固定。
- **下一步**：由用户确定先做小游戏还是 Web3D；在此之前不改功能范围。
- **技术栈**：Vue 3.5 + Vite 8 + TypeScript 6 + Tailwind CSS 4 + Pinia 4 + Vue Router 5 + Vitest 5；版本以 `package.json` 为准。

## 顶层目录

```text
.
├─ src/          # 应用源码
├─ docs/         # 项目文档
├─ public/       # 静态资源
├─ index.html
├─ vite.config.ts / vitest.config.ts
├─ tsconfig.json / tsconfig.node.json
├─ eslint.config.js / .prettierrc.json / .editorconfig
├─ README.md
└─ AGENTS.md
```

## `src/` 摘要

```text
src/
├─ config/entries.ts     # 入口唯一声明（首页、路由、测试共用）
├─ router/index.ts       # 由 entries 派生路由
├─ views/                # Home / MiniGame / Web3D
├─ components/           # EntryView（元信息）/ EntryPage（外壳）
├─ layouts/              # 顶栏、页脚
├─ stores/               # 仅主题
├─ styles/               # Tailwind 入口
├─ types/                # RouteMeta 增强
└─ app.smoke.test.ts     # 入口冒烟测试
```

目录职责、核心链路与命令见 [项目结构](./项目结构.md)。
