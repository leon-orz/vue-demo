# 本地 AI 网关

一个本地自用的 AI 模型聚合入口：把多个平台的额度/账号接到一个 OpenAI 兼容地址，供 OMP、DeepSeek Harness 等客户端使用。

当前阶段是**先跑通现成堆栈**，不是自研网关代码。

## 当前链路

```text
omp / dsh
  -> new-api        http://127.0.0.1:3001/v1
       -> openseek  http://openseek:2666
            -> DeepSeek 网页版
```

- `new-api`：统一入口、渠道/令牌/日志/优先级。
- `OpenSeek`：把 DeepSeek 网页版封装成 OpenAI 兼容接口。
- OMP 已接通（当前 DeepSeek 网页 token 需刷新）；DSH 尚未切换。
- WorkBuddy / Trae 是下一阶段。

## 快速开始

```powershell
# 新机器首次准备（已复制 DeepSeek userToken 时加 -DeepSeekTokenFromClipboard）
.\stack\scripts\bootstrap.ps1

# 已有环境：启动 + 测试
docker compose -f stack/docker-compose.yml up -d
.\stack\scripts\test-gateway.ps1
```

首次配置（DeepSeek token、new-api 管理员、渠道、客户端令牌）见 [stack/README.md](stack/README.md)。换机器部署见 [docs/deploy.md](docs/deploy.md)。

## 文档

- [AGENTS.md](AGENTS.md)：协作规则、目录、文档单一事实来源
- [docs/README.md](docs/README.md)：文档索引
- [docs/architecture.md](docs/architecture.md)：架构与组件关系
- [docs/current-state.md](docs/current-state.md)：当前状态、已验证、已知问题
- [docs/roadmap.md](docs/roadmap.md)：下一阶段计划
- [docs/security.md](docs/security.md)：密钥、网络、风控
- [docs/sidecars.md](docs/sidecars.md)：OpenSeek / WorkBuddy / Trae 等 sidecar
- [docs/deploy.md](docs/deploy.md)：跨机器部署与迁移
- [docs/magpie.md](docs/magpie.md)：Magpie 评估
- [stack/README.md](stack/README.md)：运行手册
- [stack/scripts/README.md](stack/scripts/README.md)：脚本说明

## 目录

```text
.
├─ AGENTS.md
├─ README.md
├─ docs/
├─ stack/
│  ├─ docker-compose.yml
│  ├─ README.md
│  ├─ openseek/
│  └─ scripts/
├─ .sidecars/   # 第三方源码，gitignore
└─ data/        # Docker 数据，gitignore
```

## 安全

- 服务只监听 `127.0.0.1`。
- 不提交 `.env`、`client-key.txt`、`.sidecars/`、`data/`。
- WorkBuddy 国内版一设备一账号，先单号。

## 下一步

见 [docs/roadmap.md](docs/roadmap.md)：WorkBuddy 单号 + panel → Trae → DSH → Magpie 对比。
