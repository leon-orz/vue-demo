# 跨机器部署与迁移

结论：**可以在另一台 Windows 电脑部署**。`git clone` 后运行 `bootstrap.ps1` 能准备大部分环境；第三方 sidecar 源码、密钥、new-api 初始化仍需单独处理。

## 1. 前置条件

- Windows 10/11。
- Docker Desktop 已安装并启动（Linux 容器）。
- Git + PowerShell。
- 当前运行栈只需要 Git + Docker；Node/Python 不是必需（OpenSeek 在容器里跑）。
- 可选：uv/Python（仅本地调试 OpenSeek 时需要）。
- 目标机器端口 `3001`、`2666` 可用；如果 3001 被占用，改 `stack/docker-compose.yml` 的宿主端口。

## 2. 全新部署（不迁移旧数据）

### 快速路径：一键 bootstrap（推荐先试）

```powershell
git clone <repo-url>
cd vue-demo
.\stack\scripts\bootstrap.ps1
```

如果 DeepSeek `userToken` 已经复制到剪贴板：

```powershell
.\stack\scripts\bootstrap.ps1 -DeepSeekTokenFromClipboard
```

GitHub 下载慢时，先手动下载 OpenSeek zip，再：

```powershell
.\stack\scripts\bootstrap.ps1 -OpenSeekZip C:\path\OpenSeek-main.zip
```

只想准备文件、不启动：

```powershell
.\stack\scripts\bootstrap.ps1 -NoStart
```

它会做：

- 检查 Docker 是否在运行（`-NoStart` 时跳过）。
- 缺失时生成 `stack/.env`（随机 `SESSION_SECRET`）。
- 缺失时克隆/解压 OpenSeek 到 `.sidecars/openseek`。
- 缺失时创建 `.sidecars/openseek/.env` 占位文件。
- 创建 sidecar 的 `.dockerignore`（排除 `.env`/`.venv`）。
- 启动 new-api；如果 token 已填，再构建并启动 OpenSeek。
- 等待服务并打印下一步。

它**不会**做：new-api 管理员、渠道、客户端令牌、OMP/DSH 配置。这些仍按下面步骤手动做。

### 已验证（2026-11-27）

用本地干净克隆模拟新电脑，验证了准备和构建：

- `bootstrap.ps1 -NoStart -OpenSeekZip ...` 能生成 `stack/.env`（64 位随机 `SESSION_SECRET`）。
- 能解压 OpenSeek、创建 `.sidecars/openseek/.env` 占位文件和 `.dockerignore`。
- `docker compose config` 能解析出 `new-api`、`openseek` 两个服务，`SESSION_SECRET` 非空。
- `docker compose build openseek` 成功；镜像检查结果为 `NO_ENV`、`NO_VENV`、`HAS_REQ`，没有把 `.env`/`.venv` 带进镜像。
- 没有在临时克隆里跑 new-api 管理员/渠道/令牌初始化；这些仍需浏览器手动完成。

注意：Docker Desktop 必须已启动；`-NoStart` 只准备文件，不检查/启动 Docker。

### 2.1 拉仓库

```powershell
git clone <repo-url>
cd vue-demo
```

### 2.2 准备 new-api 的 session secret

```powershell
Copy-Item stack\.env.example stack\.env
# 编辑 stack\.env，把 SESSION_SECRET 换成随机长字符串
```

### 2.3 准备 OpenSeek 源码和 token

```powershell
git clone --depth 1 https://github.com/reth-team/OpenSeek .sidecars/openseek
Copy-Item .sidecars\openseek\.env.example .sidecars\openseek\.env
# 编辑 .sidecars\openseek\.env，把 token= 换成 DeepSeek 网页版 userToken
```

也可以从剪贴板写入：

```powershell
.\stack\scripts\set-token-from-clipboard.ps1
```

> `.sidecars/openseek` 不提交，所以这一步必须做；Dockerfile 由本仓库提供，不需要在 sidecar 里创建。

### 2.4 启动

```powershell
.\stack\scripts\start-stack.ps1
```

或：

```powershell
docker compose -f stack/docker-compose.yml up -d --build
```

### 2.5 初始化 new-api

1. 打开 `http://127.0.0.1:3001`，创建管理员账号。
2. 添加渠道：
   - 类型：OpenAI
   - 代理地址：`http://openseek:2666`（不要带 `/v1`）
   - 密钥：`sk-dummy`
   - 模型：`deepseek-chat,deepseek-reasoning`
3. 测试渠道。
4. 创建客户端令牌（如 `omp-dsh`），复制 key，运行：

```powershell
.\stack\scripts\save-client-key.ps1
```

### 2.6 配置客户端

OMP/DSH 配置不在本仓库，使用 cc-switch 或手动配置：

- Base URL：`http://127.0.0.1:3001/v1`
- API Key：new-api 令牌
- 模型：`deepseek-chat`
- contextWindow：131072
- maxTokens：8192
- 图片：不支持
- 思考：默认关

### 2.7 验证

```powershell
.\stack\scripts\test-gateway.ps1
```

如果返回 500 `INVALID_TOKEN`，说明 DeepSeek 网页 token 过期，重新登录 `chat.deepseek.com` 取新 token，再执行：

```powershell
.\stack\scripts\set-token-from-clipboard.ps1
.\stack\scripts\restart-openseek.ps1
```

## 3. 迁移现有实例（保留管理员/渠道/令牌/日志）

需要额外复制这些**不在 git 里**的内容：

| 内容 | 路径 | 说明 |
|---|---|---|
| OpenSeek 源码 | `.sidecars/openseek` | 第三方代码，可重新 clone，也可直接拷贝 |
| DeepSeek token | `.sidecars/openseek/.env` | 敏感；安全传输 |
| new-api session secret | `stack/.env` | 敏感；必须和 `data/new-api` 一起迁移 |
| new-api 数据 | `data/new-api` | SQLite、管理员、渠道、令牌、日志 |
| 客户端 key | `stack/client-key.txt` | 可选；也可以在新机器重新生成 |
| OMP/DSH 配置 | `~/.omp`、`~/.dsh` | 不在仓库；建议只迁移 provider 片段，不要整目录覆盖 |

步骤：

1. 在新机器 clone 仓库。
2. 安全复制上表中的文件/目录（不要走 git，不要发聊天）。
3. 启动：

```powershell
docker compose -f stack/docker-compose.yml up -d --build
```

4. 用 `.\stack\scripts\test-gateway.ps1` 验证。
5. 在客户端里确认 base URL、key、模型都指向新机器。

## 4. 不会自动迁移的东西

- `.sidecars/`：第三方源码，gitignore。
- `data/`：Docker 数据，gitignore。
- `stack/.env`、`stack/client-key.txt`、`.sidecars/openseek/.env`：密钥，gitignore。
- `~/.omp`、`~/.dsh`：用户配置，不在仓库。
- WorkBuddy/Trae 的 sidecar/账号：还没接入，后续同理。

## 5. Windows 注意事项

- 确保 Docker Desktop 正在运行，否则 `docker compose` 会报管道/连接失败。
- PowerShell 如果禁止执行脚本，可临时：

```powershell
Set-ExecutionPolicy -Scope Process Bypass
```

- 脚本都用 `$PSScriptRoot` 定位路径，可以从任意目录执行。
- 端口冲突：3000 可能被其他项目占用，本项目 new-api 宿主端口固定为 3001；再冲突就改 compose。

## 6. 安全

- 迁移密钥用安全通道（U 盘/密码管理器/加密压缩包），不要提交、不要发聊天。
- 新机器部署后建议轮换 DeepSeek token 和 new-api 客户端令牌。
- 服务只绑定 `127.0.0.1`；不要把 3001/2666 暴露到局域网/公网。
- 迁移完成后检查 `git status`，确认没有密钥被加入仓库。

## 7. 跨平台

当前脚本和文档按 Windows + PowerShell 编写，Docker Compose 本身是跨平台的。macOS/Linux 可以手动执行 compose，但 PowerShell 脚本需要改写；暂未验证。
