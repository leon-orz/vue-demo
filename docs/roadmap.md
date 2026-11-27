# 路线图

## Phase 1：DeepSeek 网页版闭环（已完成）

- [x] new-api Docker 启动（3001）。
- [x] OpenSeek Docker 启动（2666）。
- [x] new-api 渠道 1 测试通过。
- [x] 客户端令牌 `omp-dsh` 创建。
- [x] OMP 接通并对话。
- [x] 流式 + 工具调用验证。

验收：OMP 能通过本地网关返回流式回复和 `tool_calls`。

## Phase 2：WorkBuddy 单号 + 号池面板（下一步）

目标：先满足“看得到号池/额度”，再验证工具调用。

- [ ] 选 sidecar：优先 `workbuddy2api-panel`（Web 面板、账号池、Docker）。
- [ ] 先用 **1 个** WorkBuddy 国内号，避免 `x-device-token` 多号关联风险。
- [ ] 启动 sidecar，记下它的端口/面板地址。
- [ ] new-api 新增渠道，模型映射到实际模型 ID。
- [ ] 用 OMP 发一个必须触发工具调用的任务。
- [ ] 如果 panel 不支持 `tool_calls`：改用 `Zhengyuuuui/workbuddy2api` 接 OMP，panel 只用于看号。

验收：OMP 能通过 WorkBuddy 渠道完成一次带工具的请求；面板能看到账号/额度状态。

## Phase 3：Trae + DSH

- [ ] Trae：先 `trae2api-hub` 看号池；工具不行用 `Trae2api-cn`。
- [ ] DSH：通过 cc-switch 或手改 `cordis.patch.yml` 接 `local-gateway`。
- [ ] DSH provider 值：`http://127.0.0.1:3001/v1`、`deepseek-chat`、context 131072、max 8192、text only、reasoning off。
- [ ] 切换前备份配置；先保留 SoleAPI 作为 fallback。

## Phase 4：官方付费兜底 + 多来源路由

- [ ] 加 DeepSeek 官方付费 API 渠道，优先级低于自有/免费来源。
- [ ] 在 new-api/未来网关里设置 T0/T1/T2 优先级。
- [ ] 观察 429/冷却/故障转移。
- [ ] 评估 WorkBuddy 2–3 个号是否值得多号池（先解决设备隔离）。

## Phase 5：Magpie 或自研 Dashboard

- [ ] 安装 Magpie，添加 OpenSeek 作为自定义 OpenAI 兼容 provider。
- [ ] 建路由组，用 OMP/DSH 做 A/B：号池可见性、故障转移、首字延迟、配置冲突。
- [ ] 如果 Magpie 稳定，考虑替代 new-api；否则继续 new-api。
- [ ] 如果都不满足，再自研统一 Dashboard（查询 sidecar API + new-api 日志）。

## 开放问题

- 2–3 个 WorkBuddy 号是否都有独立 `x-device-token`/设备环境？
- Trae 有几个号、什么套餐、工具调用是否可用？
- DeepSeek 网页版首字 20–38 秒能否接受？是否需要官方付费做快速通道？
- OMP/DSH 谁先用本地网关、谁保留 SoleAPI 兜底？
- 是否接受 Magpie 和 cc-switch 同时改 Agent 配置？

## 优先级

1. WorkBuddy 单号 + 工具调用验证。
2. 官方 DeepSeek 付费兜底。
3. Trae。
4. DSH。
5. 多账号/Magpie/自研 Dashboard。

原则：**先单号、先工具、先能用，再扩多号和多来源。**
