# 文档索引

## 推荐阅读顺序

1. [../README.md](../README.md) — 项目入口
2. [../AGENTS.md](../AGENTS.md) — 协作规则
3. [architecture.md](architecture.md) — 架构与组件关系
4. [current-state.md](current-state.md) — 当前状态
5. [roadmap.md](roadmap.md) — 下一步
6. [security.md](security.md) — 安全与密钥
7. [sidecars.md](sidecars.md) — 外部 sidecar 项目
8. [deploy.md](deploy.md) — 跨机器部署与迁移
9. [magpie.md](magpie.md) — Magpie 评估

## 文档职责

| 文档 | 内容 | 何时更新 |
|---|---|---|
| [../README.md](../README.md) | 项目入口、快速开始 | 入口或命令变化 |
| [../AGENTS.md](../AGENTS.md) | 协作规则、目录、文档地图 | 约定变化 |
| [architecture.md](architecture.md) | 组件、端口、数据流、边界 | 架构变化 |
| [current-state.md](current-state.md) | 已验证能力、已知问题、OMP/DSH 状态 | 每次运行状态变化 |
| [roadmap.md](roadmap.md) | 阶段计划、待办、开放问题 | 计划变化 |
| [security.md](security.md) | 密钥、网络、风控、备份 | 安全策略变化 |
| [sidecars.md](sidecars.md) | OpenSeek/WorkBuddy/Trae 等外部项目 | 新增或替换 sidecar |
| [deploy.md](deploy.md) | 全新部署、现有实例迁移、跨机器注意事项 | 部署方式变化 |
| [magpie.md](magpie.md) | Magpie 能力、适配性、实验计划 | 评估进展 |
| [../stack/README.md](../stack/README.md) | 运行命令、渠道/token 配置 | 运行方式变化 |
| [../stack/openseek/README.md](../stack/openseek/README.md) | OpenSeek 镜像与配置 | sidecar 变化 |
| [../stack/scripts/README.md](../stack/scripts/README.md) | 脚本索引 | 脚本变化 |

## 关系约定

- 根目录 `README.md` 只做入口和快速开始。
- 跨模块内容放 `docs/`；模块运行细节放模块 `README.md`。
- **状态**只在 `current-state.md` 维护；**计划**只在 `roadmap.md` 维护。
- **架构**先改 `architecture.md`，再改相关模块文档。
- **安全规则**只在 `security.md` 和 `AGENTS.md` 维护，其他文档引用链接。
- 不在多个文档里复制同一段配置；需要时用相对链接。
