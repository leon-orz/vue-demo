# 安全与密钥

## 1. 密钥清单（只记录路径，不记录值）

| 文件 | 内容 | 是否提交 |
|---|---|---|
| `stack/.env` | new-api 的 `SESSION_SECRET` | 否 |
| `stack/client-key.txt` | new-api 客户端令牌（OMP/DSH 用） | 否 |
| `.sidecars/openseek/.env` | DeepSeek 网页 token | 否 |
| `.sidecars/openseek/config.json` | OpenSeek 配置（无密钥） | 否（整个 `.sidecars` 都不提交） |
| `~/.omp/agent/models.yml` | OMP provider key（明文） | 不在本仓库 |
| `~/.dsh/profiles/web/cordis.patch.yml` | DSH provider 配置/环境变量名 | 不在本仓库 |

`.gitignore` 已覆盖 `.env`、`stack/.env`、`stack/client-key.txt`、`.sidecars/`、`data/`。

提交前检查：

```powershell
git status --short
git check-ignore -v stack/.env stack/client-key.txt .sidecars data
```

## 2. 网络暴露

- `new-api` 只发布到 `127.0.0.1:3001`。
- `openseek` 只发布到 `127.0.0.1:2666`；new-api 通过容器网络 `openseek:2666` 访问。
- 不要改成 `0.0.0.0`，不要把端口映射到局域网/公网。
- 如果确实需要局域网访问，先加认证、TLS、防火墙白名单，再考虑。

## 3. WorkBuddy 设备风险

国内 CodeBuddy/WorkBuddy 的 `x-device-token` 与“设备 + 账号”绑定：

- 同一个设备 token 给多个账号用，可能被平台关联，存在连坐封号风险。
- 先只用 1 个 WorkBuddy 号。
- 多号需要独立设备 token/独立环境，或使用明确支持设备隔离的工具。
- 不要使用他人分享的 device token。

## 4. 第三方 sidecar 风险

- `.sidecars/` 下的项目是第三方代码，可能随时更新、失效或带风险。
- 只从可信来源获取，优先 MIT/Apache 等项目；商用/分发前看 LICENSE。
- 固定版本，不要盲目 `git pull`；升级前备份 `.env` 和数据。
- sidecar 可能把 prompt/代码发给上游平台；不要在请求里放不必要的密钥。
- 不要把 sidecar 管理面板暴露到公网；默认只监听 `127.0.0.1`。
- OpenSeek 构建时通过 `.dockerignore` 排除 `.env`/`.venv`；2026-11-27 检查镜像为 `NO_ENV`/`NO_VENV`。

## 5. 日志与脱敏

- new-api 有请求日志/用量日志；可能包含模型、token 数、渠道、错误信息。
- 默认不要开启完整 prompt 落盘；排障时临时开启，用完关闭。
- 分享日志前先脱敏：去掉 token、cookie、账号、路径、代码片段。
- Magpie 的“本地脱敏”可以在请求离开电脑前替换 key/token；但它不是万能的，仍要避免把敏感信息发给不可信上游。

## 6. 备份与恢复

需要备份：

- `data/new-api/`：new-api 的 SQLite 数据库、管理员、渠道、令牌、日志。
- `stack/.env`：`SESSION_SECRET`。
- `.sidecars/openseek/.env`：DeepSeek token。
- 如果加 WorkBuddy/Trae sidecar，还要备份它们的账号/会话文件。

恢复顺序：

1. 恢复 `data/new-api/` 和 `stack/.env`。
2. `docker compose -f stack/docker-compose.yml up -d`。
3. 恢复 sidecar 的 `.env`/账号文件，重建 sidecar。
4. 用 `stack/scripts/test-gateway.ps1` 验证。

## 7. 轮换

- new-api 管理员密码：创建后立即改强密码。
- 客户端令牌：泄露或换设备时，在 new-api 删除旧令牌、重建、更新 `stack/client-key.txt` 和 OMP/DSH 配置。
- DeepSeek token：重新登录网页版，更新 `.sidecars/openseek/.env`，重建 openseek。
- WorkBuddy/Trae：按平台重新登录/刷新 session。

## 8. 事件处理

如果怀疑泄露：

1. 停掉相关容器/服务。
2. 轮换对应 token/密码。
3. 检查 new-api 日志和 sidecar 日志。
4. 检查 `git status`，确认没有密钥被提交。
5. 如果已经提交，先撤销提交并轮换密钥，再清理历史。
