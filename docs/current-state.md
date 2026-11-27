# 当前状态

更新时间：2026-11-27 傍晚

> 2026-11-27 17:20 复测：`test-gateway.ps1` 返回 500 `Stream error: INVALID_TOKEN`。链路结构正常，DeepSeek 网页 token 已过期/失效。重新登录 `chat.deepseek.com` 取新 `userToken`，运行 `set-token-from-clipboard.ps1` + `restart-openseek.ps1` 后即可继续。

## 1. 一句话

DeepSeek 网页版这条链路已经跑通，OMP 已接入；DSH 还没切，WorkBuddy/Trae 还没接。

## 2. 已验证

| 项目 | 结果 |
|---|---|
| new-api 首页 | `http://127.0.0.1:3001` 返回 200 |
| OpenSeek 模型 | `/v1/models` 返回 `deepseek-chat`、`deepseek-reasoning` |
| 直连 OpenSeek 聊天 | 成功返回 `OK` |
| new-api 渠道 1 测试 | 成功，约 18.76s |
| new-api 客户端令牌 | `omp-dsh` 已创建，`stack/scripts/test-gateway.ps1` 曾成功（约 22.11s）；17:20 复测因 token 失效返回 500 |
| 流式 | 可用，首字延迟大约 21–38 秒 |
| 工具调用 | 带 `tools` 的请求返回 `tool_calls`（`get_weather` 测试） |
| OMP | 已接通：`local-gateway/deepseek-chat:high` → `http://127.0.0.1:3001/v1` |
| DSH | 未切换，仍走 `cc-switch-sole-api` |
| 跨机器部署准备 | 干净克隆 + `bootstrap.ps1 -NoStart` 验证通过；生成 `stack/.env`、sidecar `.env/.dockerignore`；镜像无 `.env`/`.venv` |

## 3. OMP 配置现状

用户通过 cc-switch 管理，仓库不直接改。

- `~/.omp/agent/config.yml`：`default: local-gateway/deepseek-chat:high`
- `~/.omp/agent/models.yml`：`local-gateway.baseUrl = http://127.0.0.1:3001/v1`
- 当前元数据是从旧 provider 抄过来的：`contextWindow: 1048576`、`maxTokens: 393216`、`reasoning: true`。
- 建议改成 `contextWindow: 131072`、`maxTokens: 8192`、`reasoning: false`，减少超大 prompt 和超时。
- new-api 日志能看到 `token_name: omp-dsh`、`channel_id: 1`、`model: deepseek-chat` 的 200 请求。

## 4. 已知问题

- **首字慢**：DeepSeek 网页版经 OpenSeek 大约 20–38 秒；OMP 日志里有几次 15 秒左右 `client_gone`（OMP 主动取消）。
- **OpenSeek 限制**：单账号、不支持图片、思考由 `.sidecars/openseek/config.json` 的全局 `thinking_enabled` 控制。
- **new-api 只到渠道级**：能看到渠道、令牌、日志、响应时间，看不到 sidecar 内部账号池/余额；号池要在 WorkBuddy2API/Trae2API 面板看。
- **没有官方付费兜底**：当前只有 DeepSeek 网页版；如果 OpenSeek 或网页账号失效，没有自动降级到官方 API。
- **DSH 仍走 SoleAPI**：用户尚未切到本地网关。
- **DeepSeek 网页 token 会过期**：17:20 出现 `INVALID_TOKEN`；需要重新登录网页版取新 `userToken`，更新 `.sidecars/openseek/.env` 后重建 openseek。
- **跨机器部署仍需手动**：bootstrap 只准备环境；new-api 管理员/渠道/令牌、OMP/DSH 配置要手动做。

## 5. 关键文件

- `stack/docker-compose.yml`：new-api + openseek。
- `stack/.env`：new-api 的 `SESSION_SECRET`（gitignore）。
- `.sidecars/openseek/.env`：DeepSeek 网页 token（gitignore）。
- `stack/client-key.txt`：new-api 的 `omp-dsh` 令牌（gitignore）。
- `stack/scripts/`：运维脚本。
- `stack/README.md`：运行手册。

## 6. 下一步

见 [roadmap.md](roadmap.md)。近期顺序：

1. WorkBuddy 单号 + panel（先测工具调用）。
2. Trae。
3. DSH 切换。
4. 官方 DeepSeek 付费兜底。
5. Magpie A/B 或自研 Dashboard。
