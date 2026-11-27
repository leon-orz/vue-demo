# 外部 sidecar 说明

## 1. 什么是 sidecar

sidecar 是独立进程/容器，负责把某个平台（DeepSeek 网页、WorkBuddy、Trae 等）的账号/协议封装成 OpenAI 兼容接口。网关（new-api）只把它当一个普通上游渠道。

```text
new-api ──> sidecar ──> 平台账号/网页
```

好处：

- 反代/登录/协议转换的“脏活”隔离在 sidecar。
- 平台变了只换 sidecar，不动 new-api 和客户端。
- 多账号/号池可以在 sidecar 内部管理。

## 2. 当前：OpenSeek

- 项目：<https://github.com/reth-team/OpenSeek>
- 作用：DeepSeek 网页版 → OpenAI 兼容 API；支持 SSE、PoW、DSML 工具调用。
- 位置：`.sidecars/openseek`（gitignore）。
- 镜像：`stack/openseek/Dockerfile`（本仓库跟踪），构建上下文指向 `.sidecars/openseek`。
- 容器：`openseek`，宿主 `127.0.0.1:2666`，new-api 通过 `http://openseek:2666` 访问。
- 配置：`.sidecars/openseek/.env` 的 `token=`；`.sidecars/openseek/config.json` 的 `thinking_enabled`。
- 模型：`deepseek-chat`、`deepseek-reasoning`。
- 限制：单账号、不支持图片、思考是全局开关、没有号池面板。

## 3. 未来：WorkBuddy / CodeBuddy 国内

优先 `workbuddy2api-panel`，它提供 Web 面板、账号池、自动任务；也可以作为参考实现。

| 项目 | 形态 | 面板/号池 | 工具调用 | 备注 |
|---|---|---|---|---|
| [workbuddy2api-panel](https://github.com/linguo2625469/workbuddy2api-panel) | Go，Docker | 有 Web 面板 | 需实测 | 5k stars，MIT，首选 |
| [Zhengyuuuui/workbuddy2api](https://github.com/Zhengyuuuui/workbuddy2api) | Python/uv | 无独立面板 | 明确支持 function calling/DSML | 工具优先时用 |
| [3304711297/workbuddy2api](https://github.com/3304711297/workbuddy2api) | Tauri 桌面 | 有桌面面板 | 明确支持三协议/工具 | 需处理 Docker 访问本机的问题 |
| [yuan240324/workbuddy-openai-proxy](https://github.com/yuan240324/workbuddy-openai-proxy) | Node.js | 多账号轮换 | 需实测 | 零依赖，TS 技术栈友好 |

注意：国内 WorkBuddy 的 `x-device-token` 一设备一账号；先只加 1 个号。

## 4. 未来：Trae 国内

| 项目 | 形态 | 面板/号池 | 工具调用 | 备注 |
|---|---|---|---|---|
| [trae2api-hub](https://github.com/shuishuipingan/trae2api-hub) | Python/Docker | 有面板/账号池 | 需实测 | 额度预警/自动降级 |
| [Trae2api-cn](https://github.com/autumnsentiment/Trae2api-cn) | Python | 多账号轮询 | 明确支持 tool calling | 工具优先时用 |

## 5. 怎么接进 new-api

1. sidecar 暴露 OpenAI 兼容地址（通常 `http://127.0.0.1:<port>`）。
2. 如果在 Docker 里，确保和 new-api 在同一 compose 网络，new-api 用服务名访问（如 `http://openseek:2666`）。
3. new-api → 渠道 → 添加：
   - 类型：OpenAI
   - 代理地址：sidecar 地址，**不要带 `/v1`**（new-api 自己拼 `/v1/chat/completions`）
   - 密钥：sidecar 要求的 key，或 `sk-dummy`
   - 模型：以 sidecar 的 `/v1/models` 为准
4. 如果需要跨来源兜底，把多个 sidecar 建成多个渠道，设置优先级/权重。

## 6. 号池 vs 渠道

- sidecar 内部：账号池、额度、冷却、面板。
- new-api：渠道级状态、令牌、日志、优先级/重试。
- new-api 的“多密钥”只对官方 API 有意义；sidecar 的上游账号由 sidecar 自己管。

## 7. 许可与来源

- 各项目 LICENSE 不同（MIT / LGPL / AGPL 等）；自己本地用一般没问题，复用代码/分发前先确认。
- `.sidecars/` 不提交，避免把第三方代码和密钥带进仓库。
- 升级 sidecar 前备份 `.env`、账号文件和数据。
