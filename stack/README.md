# 运行栈手册

本目录只负责**运行**：`new-api` + `openseek`。架构和跨模块说明见 [`../docs/architecture.md`](../docs/architecture.md)；OpenSeek 镜像说明见 [`openseek/README.md`](openseek/README.md)；换机器部署见 [`../docs/deploy.md`](../docs/deploy.md)。

## 1. 服务与端口

| 服务 | 容器 | 宿主地址 | 说明 |
|---|---|---|---|
| new-api | `new-api` | `http://127.0.0.1:3001` | 统一入口、渠道、令牌、日志、优先级 |
| openseek | `openseek` | `http://127.0.0.1:2666` | DeepSeek 网页版 sidecar |

- new-api 容器内还是 3000；宿主改用 3001，因为 3000 被 `word-demo-backend` 占用。
- new-api 通过容器网络访问 OpenSeek：`http://openseek:2666`。
- 两个端口都只绑定 `127.0.0.1`。

## 2. 首次配置

> 想少手动：先运行 `.\stack\scripts\bootstrap.ps1`。它会生成 `stack/.env`、准备 `.sidecars/openseek`、启动能启动的服务；new-api 管理员/渠道/令牌仍按下面步骤手动做。详细见 [`../docs/deploy.md`](../docs/deploy.md)。

### 2.1 new-api 的 session secret

```powershell
Copy-Item stack\.env.example stack\.env
# 编辑 stack\.env，把 SESSION_SECRET 换成随机长字符串
```

### 2.2 准备 OpenSeek

OpenSeek 源码不提交，放在 `.sidecars/openseek`（gitignore）：

```powershell
git clone --depth 1 https://github.com/reth-team/OpenSeek .sidecars/openseek
Copy-Item .sidecars\openseek\.env.example .sidecars\openseek\.env
# 编辑 .sidecars\openseek\.env，把 token= 换成 DeepSeek 网页版 userToken
```

也可以从剪贴板写入：

```powershell
.\stack\scripts\set-token-from-clipboard.ps1
```

> 国内访问 GitHub 慢时，可以先用镜像下载 zip；只要能拿到 OpenSeek 源码即可。
> Dockerfile 由本仓库提供：`stack/openseek/Dockerfile`，不用在 sidecar 里创建。

### 2.3 启动

```powershell
.\stack\scripts\start-stack.ps1
```

### 2.4 初始化 new-api

打开 `http://127.0.0.1:3001`，按向导创建管理员账号。

添加渠道：

- 类型：OpenAI
- 名称：`OpenSeek DeepSeek`
- 代理地址：`http://openseek:2666`（**不要带 `/v1`**）
- 密钥：`sk-dummy`（OpenSeek 不校验）
- 模型：`deepseek-chat,deepseek-reasoning`

保存后点“测试”。当前模型是 `deepseek-chat` 和 `deepseek-reasoning`，不是 `deepseek-reasoner`。

### 2.5 给客户端建令牌

new-api → 令牌 → 添加令牌（例如 `omp-dsh`），复制 key，然后：

```powershell
.\stack\scripts\save-client-key.ps1
```

客户端配置：

- Base URL：`http://127.0.0.1:3001/v1`
- API Key：new-api 令牌
- 模型：`deepseek-chat`

OMP 的 `local-gateway` 配置由用户通过 cc-switch 管理；DSH 同理。本仓库不直接改 `~/.omp` / `~/.dsh`。

## 3. 脚本

| 脚本 | 作用 |
|---|---|
| `scripts/start-stack.ps1` | 启动/更新 new-api + openseek |
| `scripts/restart-openseek.ps1` | 改 token/config 后重建 openseek |
| `scripts/set-token-from-clipboard.ps1` | 从剪贴板写 DeepSeek token |
| `scripts/save-client-key.ps1` | 从剪贴板写 new-api 令牌 |
| `scripts/test-gateway.ps1` | 用 `client-key.txt` 测试网关 |

脚本说明见 [`scripts/README.md`](scripts/README.md)。

## 4. 常用命令

```powershell
# 看状态
docker ps --filter name=new-api
docker ps --filter name=openseek

# 启动/更新
docker compose -f stack/docker-compose.yml up -d

# 改 token/config 后重建 OpenSeek
docker compose -f stack/docker-compose.yml up -d --force-recreate openseek

# 日志
docker logs new-api --tail 100
docker logs openseek --tail 100

# 测试
.\stack\scripts\test-gateway.ps1
```

## 5. 排错

| 现象 | 先检查 |
|---|---|
| 渠道测试 `connection refused` | OpenSeek 是否运行；容器是否在同一网络 |
| 渠道测试 404 | 代理地址是否多写了 `/v1`；模型名是否写错 |
| 401/403 | new-api 令牌是否正确；DeepSeek token 是否过期 |
| 首字很慢 | DeepSeek 网页版本身较慢；看 `docker logs openseek` |
| OMP `client_gone` | 客户端超时/取消；降低 context/max 或调大超时 |
| 500 `INVALID_TOKEN` | DeepSeek 网页 token 过期；重新登录 `chat.deepseek.com`，运行 `set-token-from-clipboard.ps1` + `restart-openseek.ps1` |

## 6. 安全

- 不要把 3001/2666 暴露到局域网/公网。
- 不要提交 `stack/.env`、`stack/client-key.txt`、`.sidecars/`、`data/`。
- WorkBuddy 国内版先单号；`x-device-token` 不要多号共用。

更多见 [`../docs/security.md`](../docs/security.md)。
