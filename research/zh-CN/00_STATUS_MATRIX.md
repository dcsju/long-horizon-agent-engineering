# 状态矩阵

**截止日期：** 2026-12-20（Asia/Shanghai）  
**基线：** Git 镜像 `179cacd1178d28da6acf9b07e90db9c2fd369f5f`；本发布在 Windows x64、Node.js v26.14.0 上核验  
**规则：** “已实现”“已测试”“源码已验证”“运行时已验证”“仅设计”“未验证”不可互换。一项只继承下文明确证据覆盖的范围。

| 主题 | 当前有证据的状态 | 证据 | 尚未解决 |
|---|---|---|---|
| 外部 WorkStore 与生命周期 | **已实现 + 本地测试。** SQLite 追加事实、投影、幂等、审计链、P0–P4 装配、10 个 MCP 工具 | EV-001、EV-015、EV-023、EV-024、EV-036 | 无 Core 原生请求装配；无 Schema 迁移；无精确 Tokenizer |
| 本地两轮 MCP 验收 | **本地夹具已观察。** `v01c` 通过；保留 `v01` 失败 | EV-021、EV-022、EV-023 | 未观察真实 Codex 桌面 Thread 或模型请求 |
| 当前离线回归 | **本地已验证。** 全量 109/109；S3-B 定向 88/88；0 失败；Node 汇总 0 skipped | E02、EV-014、EV-036 | 不证明真实 Host、POSIX 运行时或生产就绪 |
| Core 目标源码 | **SOURCE_VERIFIED。** Tag `rust-v0.171.0-alpha.13.2`、Commit `ad9d659a...`；已审计上游调用链 | EV-003、EV-004 | Desktop 二进制来源和构建等价性 UNVERIFIED |
| Core 构建环境 | **已观察为不可用。** 审计时缺少 Rust/Cargo/MSVC/SDK 与离线缓存 | EV-003、EV-012 | 未执行 `cargo check` 或 Core 构建 |
| Core 双上下文 / 三空间实现 | **未实现。** 无可执行 Core 区域隔离、固定前缀强制或活动上下文归零 | EV-001、EV-004、EV-015 | 需隔离源码、批准的最小补丁、构建与测试 |
| V0.3.1 三层 / 三空间 | **设计基线。** Project/Task/Result 层级与 Project/Task Work/Execution 空间正交 | EV-015 | 文档模型，不是运行时机制 |
| V0.4 Frozen Base + Elastic Execution | **DESIGN_ONLY 候选。** 规定稳定基座、执行压缩、结果持久化和恢复协议 | EV-007、EV-016、EV-017、EV-020 | 未实现；阈值、质量、缓存和持久性未验证 |
| Task 模式与插件隔离 | **源码缺口已验证 + DESIGN_ONLY。** `disabled_plugin_ids`、Hooks、MCP 与 `additionalContext` 不能提供严格 Task 模式范围 | EV-008、EV-009、EV-018 | Native/Enhanced 隔离、可信绑定与覆盖层生命周期未验证 |
| S3-A 场景 A–G | **未执行。** 仅定义 A–G；G 缺独立 EnhancementOverlay | EV-010 | 缺真实 Host 加载、Hook 信任、请求捕获和清理行为 |
| S3-B 本地安全执行器 | **IMPLEMENTED / UNIT_TESTED / SMOKE_TESTED。** 本地 plan、preflight、拒绝、恢复、回环 Mock Provider；Windows 进程树为 RUNTIME_VERIFIED | EV-011、EV-014、E04 | 真实 Host 执行 BLOCKED_BY_PRECONDITION；POSIX 运行时 UNVERIFIED |
| S3-B 授权与拒绝 | **本地已验证。** 九类授权路径中九类副作用计数为零；有效准备授权仍以 exit 9 停止 | EV-014、E04 | 不授权或证明真实执行运行 |
| StageJournal / owned-root 恢复 | **IMPLEMENTED + UNIT_TESTED + SMOKE_TESTED。** 封存、锁、对账、resume 门与递归归属检查 | EV-014、E04 | 真实 Host 故障场景与跨平台运行仍开放 |
| 压缩持久化一致性（`EVT-R01`） | **源码风险已验证；修复为 DESIGN_ONLY。** 已记录 live 发布/持久顺序和错误传播风险 | EV-004、EV-012、EV-013、E05 | 缺修复、读取门、新旧兼容和故障注入证明 |
| `EVT-P01` 至 `EVT-P04`、`EVT-R02` | **DESIGN_ONLY。** 已记录候选补丁边界与不变量 | EV-012、EV-013 | 无 Core 代码修改、构建、集成测试或 POC |
| 真实长程实验 | **未运行。** 无真实多小时/多天模型任务结果 | EV-006、EV-007、EV-012、E06 | 需经授权的对照实验与保留的原始 usage/质量数据 |
| 缓存命中率与未命中来源 | **UNVERIFIED / 无数据集。** `prompt_cache_key` 存在和前缀推理只是源码观察 | EV-004、E06 | 需逐请求 Provider 报告的缓存/未缓存输入及明确分母 |
| 账单与累计成本 | **无原始账单数据。** 只有代理字节与本地测试墙钟时间 | EV-016、EV-023、EV-036、E06 | 不能给出金额、Token 或节省声明 |
| 重复劳动与恢复质量 | **UNVERIFIED。** 无真实任务的重复读取、重复验证、完成率或状态恢复准确性指标 | EV-016、E06 | 必须在提议的对照实验中测量 |
| 公开发布门禁 | **仅对新撰写中英文研究 + 脱敏证据 + 独立仓库通过。** 原始私人语料排除 | 本发布安全/许可证审计 | 用户验收仍为 `PENDING`；上游或实现再分发继续排除 |

## 更强声明的停止条件

在所需工件不存在时，不得把任何一行升级为已实现、运行时已验证或已改善：

1. Core 行为需有固定、可审阅的源码补丁与可复现隔离构建。
2. 需有真实 Host 捕获，证明实际请求、压缩替换、resume/fork 行为和清理。
3. 每个跨存储故障点都需故障注入与回读证据。
4. 经济声明需真实 Provider usage，明确缓存/未缓存/输出拆分。
5. 固定任务 A/B 结果需同时覆盖任务质量、完成、状态恢复、重复劳动和累计成本。

