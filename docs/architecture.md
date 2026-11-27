# 架构与组件关系

## 1. 目标与非目标

**目标**

- 在 Windows 本地提供一个 OpenAI 兼容入口，供 OMP、DSH 等客户端使用。
- 把多个来源（自有客户端账号、官方免费额度、官方付费 API）按优先级接入。
- 先跑通、再替换：先用成熟 sidecar/网关，后续再自研。
- 所有服务只监听本机，不做公网服务。

**非目标**

- 多用户、计费、充值、发卡。
- 批量注册账号、绕过平台付费额度。
- 一次性覆盖所有平台和所有协议。

## 2. 当前架构

```text
┌──────────────┐
│  OMP / DSH   │  客户端，只认 OpenAI 兼容地址
└──────┬───────┘
       │ POST /v1/chat/completions
       ▼
┌──────────────────────────────┐
│ new-api    127.0.0.1:3001    │  总网关：渠道、令牌、优先级、重试、日志
│  channel 1: OpenSeek         │
└──────┬───────────────────────┘
       │ http://openseek:2666
       ▼
┌──────────────────────────────┐
│ OpenSeek   127.0.0.1:2666    │  DeepSeek 网页版 sidecar
│  DeepSeek token / PoW / SSE  │  OpenAI 兼容接口，支持 tool_calls
└──────┬───────────────────────┘
       │
       ▼
   DeepSeek 网页版
```

当前只有一个来源：DeepSeek 网页版。WorkBuddy、Trae、官方 DeepSeek 付费 API 都还没有接入。

## 3. 组件职责

| 组件 | 位置 | 职责 | 不负责 |
|---|---|---|---|
| OMP | 用户机器 | 交互式编程 Agent；通过 cc-switch 配置 `local-gateway` | 不管账号池 |
| DSH | 用户机器 | DeepSeek Harness；当前仍走 SoleAPI | 暂未切到本地网关 |
| new-api | Docker，`127.0.0.1:3001` | 统一入口、渠道、令牌、优先级/权重、重试、请求日志、模型映射 | 不登录平台、不管理 sidecar 内部账号 |
| OpenSeek | Docker，`127.0.0.1:2666` | 用 DeepSeek 网页 token 发请求、解 PoW、转 SSE、解析 DSML 工具调用 | 单账号、无图片、思考是全局开关 |
| WorkBuddy2API（未来） | Docker/本机 | WorkBuddy/CodeBuddy 账号池、号池面板、协议转换 | 不属于当前已验证范围 |
| Trae2API（未来） | Docker/本机 | Trae 账号池、面板、协议转换 | 不属于当前已验证范围 |
| Magpie（可选） | 本机，`127.0.0.1:3425` | 更完整的 Agent 网关/号池/路由组/脱敏 | 不替代 WorkBuddy/Trae 反代 sidecar |

## 4. 端口

| 端口 | 服务 | 说明 |
|---|---|---|
| `127.0.0.1:3001` | new-api | 宿主端口；容器内仍是 3000 |
| `127.0.0.1:2666` | OpenSeek | 宿主调试端口；new-api 走容器网络 `openseek:2666` |
| `3000` | `word-demo-backend` | 与本项目无关，所以 new-api 改用 3001 |
| `3425` | Magpie（未安装） | 如安装 Magpie 会使用 |

## 5. 一次请求怎么走

1. OMP/DSH 向 `http://127.0.0.1:3001/v1/chat/completions` 发请求，带 new-api 令牌。
2. new-api 校验令牌，按模型 `deepseek-chat` 选渠道（当前只有渠道 1）。
3. new-api 以 `http://openseek:2666/v1/chat/completions` 转发到 OpenSeek 容器。
4. OpenSeek 用 `.sidecars/openseek/.env` 里的 DeepSeek token 调 DeepSeek 网页版，处理 PoW/SSE。
5. OpenSeek 把结果转成 OpenAI SSE/JSON；new-api 记日志并返回给客户端。
6. 如果 OpenSeek 报错，new-api 按渠道策略重试/切换；目前只有一个渠道，失败就直接返回。

## 6. 关键边界

- **new-api 是渠道级**：它看到“渠道 1”，看不到 OpenSeek 内部还有几个账号；OpenSeek 目前也只有一个账号。
- **号池在 sidecar**：WorkBuddy2API/Trae2API 这类 sidecar 才管理多账号、额度、冷却；它们自己的面板展示账号状态。
- **new-api 的“多密钥”不等于 sidecar 多账号**：对官方 API 有效；OpenSeek 的 token 在它自己的 `.env` 里，new-api 传 key 不会切换上游账号。
- **协议边界**：当前只验证 OpenAI Chat Completions；Anthropic Messages / OpenAI Responses 还没验证。OMP/DSH 当前用 OpenAI Chat 即可。
- **图片与思考**：OpenSeek 不支持图片；思考由 `.sidecars/openseek/config.json` 的 `thinking_enabled` 全局控制，不是按模型。

## 7. 为什么是 new-api + sidecar

- new-api 成熟、Docker 部署简单，渠道/令牌/日志/优先级/重试齐全，适合作聚合层。
- OpenSeek 负责最脏的网页反代部分；两者用 OpenAI 兼容协议解耦。
- 后续加 WorkBuddy/Trae 时，只需要新增 sidecar + 新增渠道，不用改客户端。
- 如果 new-api 的号池可见性/路由不够，可以换 Magpie 或自研 Dashboard；sidecar 不用重写。

相关文档：

- 当前状态：[current-state.md](current-state.md)
- 下一步：[roadmap.md](roadmap.md)
- 运行命令：[../stack/README.md](../stack/README.md)
- sidecar 说明：[sidecars.md](sidecars.md)
- Magpie 评估：[magpie.md](magpie.md)
