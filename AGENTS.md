# 仓库协作与结构指南（AGENTS.md）

本文件是仓库的最高层协作约定。具体运行方式见模块 README，跨模块设计见 `docs/`。

## 1. 当前阶段

- 阶段：**先跑通现成堆栈，再考虑自研**。
- 当前没有自研业务代码；仓库里只有 Docker Compose、PowerShell 运维脚本和文档。
- 运行链路：`omp/dsh -> new-api -> OpenSeek -> DeepSeek 网页版`。
- 自研网关/统一面板属于后续阶段，不在当前目录里提前搭空架子。

## 2. 环境约定

- Windows 11 + PowerShell。
- Docker Desktop：运行 `new-api` 和 `openseek`。
- 可选：uv/Python（OpenSeek 本地调试）、Node/pnpm（未来自研面板）。
- 文档、注释、提交信息以中文为主；标识符用英文。
- 运维脚本统一放 `stack/scripts/`，不要堆在根目录。

## 3. 目录结构

```text
.
├─ AGENTS.md               # 本文件：协作规则
├─ README.md               # 项目入口
├─ docs/                   # 跨模块文档
│  ├─ README.md            # 文档索引
│  ├─ architecture.md      # 架构与组件关系
│  ├─ current-state.md     # 当前状态/已验证/已知问题
│  ├─ roadmap.md           # 下一阶段计划
│  ├─ security.md          # 密钥/网络/风控
│  ├─ sidecars.md          # 外部 sidecar 项目
│  ├─ deploy.md            # 跨机器部署/迁移
│  └─ magpie.md            # Magpie 评估
├─ stack/                  # 运行栈（new-api + openseek）
│  ├─ README.md            # 本模块运行手册
│  ├─ docker-compose.yml
│  ├─ .env.example
│  ├─ openseek/            # OpenSeek 的 Dockerfile/说明
│  └─ scripts/             # PowerShell 运维脚本
├─ .sidecars/              # 第三方源码（gitignore）
└─ data/                   # Docker 数据（gitignore）
```

## 4. 文档单一事实来源

| 内容 | 唯一位置 |
|---|---|
| 协作规则 | `AGENTS.md` |
| 项目入口/快速开始 | `README.md` |
| 跨模块架构/组件关系 | `docs/architecture.md` |
| 当前状态/已验证/已知问题 | `docs/current-state.md` |
| 下一步计划 | `docs/roadmap.md` |
| 安全/密钥/风控 | `docs/security.md` |
| 外部 sidecar 说明 | `docs/sidecars.md` |
| 跨机器部署/迁移 | `docs/deploy.md` |
| Magpie 评估 | `docs/magpie.md` |
| 运行命令 | `stack/README.md` |
| OpenSeek 镜像/配置 | `stack/openseek/README.md` |
| 脚本说明 | `stack/scripts/README.md` |

规则：

- 行为变了，更新对应模块 README；状态变了，更新 `docs/current-state.md`；计划变了，更新 `docs/roadmap.md`。
- 不复制整段内容到多个文档，用相对链接。
- 根目录只保留 `AGENTS.md`、`README.md` 和必要的配置入口。

## 5. 常用命令

```powershell
# 新机器首次准备
.\stack\scripts\bootstrap.ps1

# 启动/更新整个栈
docker compose -f stack/docker-compose.yml up -d

# 改了 OpenSeek token/config 后重建
docker compose -f stack/docker-compose.yml up -d --force-recreate openseek

# 测试 new-api 网关
.\stack\scripts\test-gateway.ps1

# 看日志
docker logs new-api --tail 100
docker logs openseek --tail 100
```

## 6. 脚本约定

- 每个脚本第一行 `$ErrorActionPreference = 'Stop'`。
- 用 `$PSScriptRoot` 定位路径，不依赖当前目录。
- 不在输出里打印 token/key；只提示写入路径。
- 新增脚本必须更新 `stack/scripts/README.md`。

## 7. 安全与密钥

- 禁止提交：`stack/.env`、`stack/client-key.txt`、`.sidecars/**/.env`、`data/`。
- 服务只绑定 `127.0.0.1`；不要把 3001/2666 暴露到局域网或公网。
- WorkBuddy 国内版 `x-device-token` 一设备一账号；不要多号共用同一设备 token。
- 第三方 sidecar 只从可信来源获取，注意 LICENSE；不要把用户 token 发到聊天/文档。
- 日志可能包含请求元数据；对外分享前先脱敏。

## 8. Git 约定

- 提交信息中文，类型前缀沿用 `feat/fix/docs/chore/refactor`。
- 提交前检查 `git status`，确认没有密钥/数据文件。
- 未经用户同意，不执行 `reset`、`rebase`、`clean`、`push` 等破坏性或远端操作。
- 大改动拆成可回退的小提交。

## 9. 与 OMP/DSH 的边界

- OMP/DSH 的配置由用户通过 cc-switch 管理；本仓库只提供网关地址/模型建议。
- 未经用户同意，不修改 `~/.omp`、`~/.dsh` 下的配置。
- 相关配置建议写在 `docs/current-state.md` / `docs/roadmap.md`，不直接写入用户配置。

## 10. 下一步

见 `docs/roadmap.md`：WorkBuddy 单号 + panel → Trae → DSH → Magpie 实验。
