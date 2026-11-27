# 运维脚本

所有脚本都用 PowerShell，放在 `stack/scripts/`，通过 `$PSScriptRoot` 定位路径，不依赖当前目录。

| 脚本 | 作用 | 会改什么 |
|---|---|---|
| `bootstrap.ps1` | 新机器一键准备：env、OpenSeek 源码、启动 | 本机配置 + Docker |
| `start-stack.ps1` | 启动/更新 new-api + openseek | Docker 容器 |
| `restart-openseek.ps1` | 改 OpenSeek token/config 后重建 | openseek 容器 |
| `set-token-from-clipboard.ps1` | 从剪贴板写 `.sidecars/openseek/.env` | 本机 sidecar 配置 |
| `save-client-key.ps1` | 从剪贴板写 `stack/client-key.txt` | 本机客户端 key 文件 |
| `test-gateway.ps1` | 用客户端 key 调 new-api | 只读（发一次测试请求） |

## bootstrap.ps1 参数

- `-DeepSeekTokenFromClipboard`：从剪贴板写入 DeepSeek `userToken`。
- `-OpenSeekZip <zip>`：不从 GitHub clone，改用本地 zip。
- `-NoStart`：只准备文件，不检查 Docker、不启动服务。

它不会配置 new-api 管理员/渠道/客户端令牌，也不会改 OMP/DSH。

## 用法

```powershell
# 新机器首次准备（推荐）
.\stack\scripts\bootstrap.ps1

# 已复制 DeepSeek userToken
.\stack\scripts\bootstrap.ps1 -DeepSeekTokenFromClipboard

# 只准备文件，不启动
.\stack\scripts\bootstrap.ps1 -NoStart

# 启动
.\stack\scripts\start-stack.ps1

# 填 DeepSeek token（先复制 userToken 到剪贴板）
.\stack\scripts\set-token-from-clipboard.ps1
.\stack\scripts\restart-openseek.ps1

# 填 new-api 令牌（先复制 key 到剪贴板）
.\stack\scripts\save-client-key.ps1

# 测试
.\stack\scripts\test-gateway.ps1
```

## 约定

- 不在终端输出 token/key；只提示写入路径。
- `test-gateway.ps1` 会发一次真实请求，可能消耗 DeepSeek 网页额度。
- 脚本失败时直接抛错，不吞异常。
- 新增脚本要更新本文件。
