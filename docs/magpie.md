# Magpie 评估

> 状态：**仅评估，未安装、未替换 new-api。**

## 1. 它是什么

[Magpie](https://usemagpie.ai/zh/) 是一个本地 AI 网关 + Agent 配置器，默认跑在 `127.0.0.1:3425`，MIT 开源，支持 Windows/macOS/Linux。

核心能力：

- 供应商/订阅/API Key 统一管理，多个账号/Key 轮询。
- OpenAI Chat、OpenAI Responses、Anthropic Messages、Gemini 协议互转，支持流式、工具调用、推理。
- 给 Claude Code、Codex、OpenCode、Pi、omp、DeepSeek Harness 等 Agent 自动改写配置。
- 路由组、优先级、权重、轮流、用量优先、重置前用完、免费优先、会话保持。
- 额度/重置时间/429 冷却/故障转移/用量统计。
- 本地脱敏：请求离开电脑前替换 key/token。

参考：

- 首页：<https://usemagpie.ai/zh/>
- 快速上手：<https://usemagpie.ai/docs/zh/start>
- 路由组：<https://usemagpie.ai/docs/zh/routing-groups>
- GitHub：<https://github.com/yetone/magpie>

## 2. 对我们有用的点

- **自定义 OpenAI 兼容地址**：可以把 OpenSeek、WorkBuddy2API、Trae2API 都作为 provider 接进去。
- **更接近“号池可见”**：账号/Key、额度、重置时间、冷却、用量统计都在一个 UI。
- **Agent 配置自动化**：omp/DSH 可以不用手动改 base URL/model。
- **路由组**：可以把 T0 sidecar、T1 免费、T2 官方付费组成 `group/deepseek`，按顺序/额度/免费优先路由。
- **本地脱敏**：对把代码发给第三方反代有一定价值（但不是隐私保证）。

## 3. 不适合/要注意

- **不是反代工具**：WorkBuddy/Trae/网页 chat 仍需要 sidecar；Magpie 只聚合它们。
- **号池边界**：sidecar 内部的账号池/面板仍由 sidecar 提供；Magpie 看到的是 provider 级。
- **和 cc-switch 冲突**：两者都可能改 OMP/DSH 配置；同时用要小心，最好选一个配置管理器。
- **新项目**：先并行试用，不要立刻拆掉现在能跑的 new-api + OpenSeek。
- **协议/能力差异**：自定义 provider 的工具调用、图片、思考能力取决于 sidecar，不取决于 Magpie。

## 4. 和 new-api 的对比

| 维度 | new-api（当前） | Magpie（候选） |
|---|---|---|
| 定位 | 通用聚合网关 | 本地网关 + Agent 配置器 |
| 号池/额度 UI | 渠道级 | 更接近账号/Key 级 |
| 路由组 | 渠道优先级/权重 | 路由组/规则/免费优先/会话保持 |
| Agent 配置 | 手动 | 自动改写 |
| 协议转换 | 有 | 有 |
| 脱敏 | 无 | 有 |
| 成熟度 | 高 | 新 |
| 当前状态 | 已跑通 | 未安装 |

## 5. 建议实验

1. 安装 Magpie（Windows 版），先不动 new-api。
2. 添加“自定义 OpenAI 兼容”provider：
   - 地址：`http://127.0.0.1:2666/v1`
   - Key：任意（OpenSeek 不校验）
   - 模型：`deepseek-chat`
3. 建路由组，加入 OpenSeek 和未来官方 DeepSeek 付费。
4. 用 OMP 的另一个 provider 或临时配置指向 Magpie，做 A/B：
   - 首字延迟
   - 工具调用
   - 故障转移
   - 号池/额度可见性
   - 和 cc-switch 是否冲突
5. 如果稳定，再考虑替代 new-api；否则保留 new-api，Magpie 只做实验。

## 6. 结论

**有用，值得试；但它是“更聪明的总入口/号池面板”，不是 WorkBuddy/Trae 的反代工具。** 先并行实验，不要今天迁移。
