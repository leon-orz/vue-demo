# OpenSeek 容器

本目录只放 **OpenSeek 的 Dockerfile**；OpenSeek 源码本身在 `.sidecars/openseek`（gitignore），不随仓库提交。

## 为什么单独放 Dockerfile

- 源码来自第三方：<https://github.com/reth-team/OpenSeek>
- 构建上下文需要指向 `.sidecars/openseek`，但 Dockerfile 需要版本化，避免重新部署时丢失。
- `Dockerfile.dockerignore` 和 bootstrap 创建的 `.sidecars/openseek/.dockerignore` 一起排除 `.venv`、`.env` 等，避免构建上下文过大/泄密。

## 构建与运行

由 `stack/docker-compose.yml` 调用：

```yaml
build:
  context: ../.sidecars/openseek
  dockerfile: ../../stack/openseek/Dockerfile
```

手动重建：

```powershell
docker compose -f stack/docker-compose.yml up -d --build openseek
```

## 配置

- `.sidecars/openseek/.env`：`token=<DeepSeek 网页版 userToken>`
- `.sidecars/openseek/config.json`：
  - `thinking_enabled`：全局思考开关，不是按模型。
  - `system-prompt`：系统提示词。

## 模型与限制

- 模型：`deepseek-chat`、`deepseek-reasoning`。
- 支持：SSE、DSML 工具调用。
- 限制：单账号、不支持图片、思考是全局开关、没有号池/管理面板。

## 安全

- 只发布到 `127.0.0.1:2666`。
- `.env` 不要提交；不要打印 token。
- 2026-11-27 镜像检查通过：没有 `.env`、没有 `.venv`。
- 升级 OpenSeek 前备份 `.env` 和 `config.json`。
