# 08 — 已知限制与未解决问题

> **状态** — 受证据边界约束的限制说明，并非部署或生产就绪评估  
> **证据截止** — 2026-12-20（Asia/Shanghai）  
> **与 OpenAI 的关系** — 独立研究。它不是 OpenAI 或 Codex 官方项目，不是受委托的官方审计，也未被 OpenAI 审查、批准或背书。

## 8.1 范围与结论边界

本发布整合了私人研究语料，其证据形成于 2026-12-19 和 2026-12-20。主要源码锚点为 Tag `rust-v0.171.0-alpha.13.2`、Commit `ad9d659a8491fc5169a00dcf7b7e6ca8a87adf69`。证据包括固定源码审计、本地外部 WorkStore/MCP 测试、本地安全执行器组件、设计建议和历史清单，不包含已完成的原生 Core 实现，也不包含真实长程模型实验（[E03](../../evidence/zh-CN/E03-core-source-audit.md)、[E06](../../evidence/zh-CN/E06-quantitative-gap.md)）。

本仓库用独立标签区分 `IMPLEMENTED`、`UNIT_TESTED`、`SMOKE_TESTED`、`RUNTIME_VERIFIED`、`SOURCE_VERIFIED`、`OBSERVED`、`DESIGN_ONLY`、`UNVERIFIED` 和 `BLOCKED_BY_PRECONDITION`。每个标签只适用于产生它的环境和工件。本地测试通过不证明生产安全，源码发现也不等于运行时影响。权威汇总见 [00_STATUS_MATRIX.md](../../research/zh-CN/00_STATUS_MATRIX.md) 和 [00_EVIDENCE_INDEX.md](../../research/zh-CN/00_EVIDENCE_INDEX.md)。

## 8.2 尚未完成的 Core 集成与可执行补丁

本次研究没有修改任何 Codex Core 源文件或已安装的 Codex 配置。审计时的构建主机缺少 Rust/Cargo/MSVC/SDK 组件和可用的离线依赖缓存，因此没有运行 `cargo fetch`、`cargo check`、`cargo build` 或 Core 概念验证（[E03](../../evidence/zh-CN/E03-core-source-audit.md)、[EV-003](../../research/zh-CN/00_EVIDENCE_INDEX.md)、[EV-012](../../research/zh-CN/00_EVIDENCE_INDEX.md)）。

源码层建议 `EVT-P01`、`EVT-P02`、`EVT-P03`、`EVT-P04`、`EVT-R01` 与 `EVT-R02` 仍为 `DESIGN_ONLY`。未发现 `FrozenBaseSnapshot`、`TaskModeBinding`、`CompactionScopePolicy`、`CompactedCheckpointBundle` 或 `EnhancementOverlay` 的可执行实现（[EV-012](../../research/zh-CN/00_EVIDENCE_INDEX.md)、[EV-013](../../research/zh-CN/00_EVIDENCE_INDEX.md)、[EV-016](../../research/zh-CN/00_EVIDENCE_INDEX.md)、[EV-018](../../research/zh-CN/00_EVIDENCE_INDEX.md)）。计划中的首个 Core 侧概念验证 `EVT-P01` 尚未开始。因此，本仓库不能支持“Codex 已具备原生区域隔离、固定前缀强制、原子上下文重置、持久检查点安装或 fail-closed 范围强制”的结论。

已安装桌面二进制报告了与固定源码相同的产品版本字符串，并观察到本地元数据相似性。该证据不能证明它与固定 Commit 逐位构建等价，也不能证明未来或采用不同打包方式的桌面二进制具有相同行为（[E03](../../evidence/zh-CN/E03-core-source-audit.md)、[EV-003](../../research/zh-CN/00_EVIDENCE_INDEX.md)）。

## 8.3 尚未完成端到端验证的本地原型、测试与机制

| 机制 | 已有证据支持的实际状态 | 缺少的端到端证明 |
|---|---|---|
| 外部 WorkStore、Context Broker、MCP 适配器 | 外部实现，包含本地 SQLite 事实、投影、幂等和 10 个 MCP 工具 | 原生 Core 请求装配、模型可见交付、Schema 迁移与生产并发 |
| 本地两轮 MCP 验收 | 单个本地 stdio MCP 进程中 `v01c` 通过。保留早期 `v01` 断言失败 | 真实 Codex 桌面 Thread/Turn、真实模型请求，以及成本或缓存效果 |
| 当前离线回归 | Windows x64、Node.js v26.14.0 下全量 109/109、S3-B 定向 88/88、0 失败、Node 报告 0 skipped | 真实 Host 加载、POSIX 运行时和生产就绪性（`E02`） |
| V0.3.1 层级/空间与 V0.4 Frozen Base + Elastic Execution | 仅为架构设计。三层与三空间是术语基线，阈值、持久性和压缩质量均未测量 | 已实现运行时、强制不变量与实证评估 |
| S3-A Native/Enhanced 场景 A–G | 仅完成定义，尚未执行。由于缺少独立 EnhancementOverlay，场景 G 仍为 `BLOCKED_BY_PRECONDITION` | 真实 Host 加载、Hook 信任、请求捕获、清理与隔离 |
| S3-B 安全执行器 | 本地 plan、preflight、拒绝、StageJournal 恢复、owned-root 检查、回环 Mock Provider 与 Windows 进程树生命周期 | 从未启动真实 Codex Host。准备阶段即使授权有效也返回退出码 9，因此不是可直接使用的隔离产品 |
| Task 模式/插件隔离 | 源码审计发现 `disabled_plugin_ids`、Hooks、MCP 与 `additionalContext` 的缺口。配置所有权和覆盖层生命周期仍是设计 | 可信任务绑定、运行时强制、升级/回滚测试与隔离证明 |

E01 记录 `token_count` 保持 `null`。**6,006 字节**与 **7,517 字节**的上下文规模来自 `UTF8_BYTE_PROXY_V1` 序列化器，并非模型 Token。WorkStore 关闭 Round 只在外部逻辑上清空活动 RoundContext，不会从 Codex Thread 中物理删除历史消息、工具输出或请求（[E01](../../evidence/zh-CN/E01-acceptance-experiment.md)、[EV-023](../../research/zh-CN/00_EVIDENCE_INDEX.md)）。

S3-B 测试提供了重要的本地安全证据，但使用组件、测试替身和回环 Provider。E02 中全量测试打印了一项内部诊断，表明当前环境无法创建符号链接（`EPERM`）。所在测试仍通过且 Node 报告 `skipped=0`，因此该次运行没有实际执行要求真实符号链接的子断言（[E02](../../evidence/zh-CN/E02-test-baseline.md)、[EV-014](../../research/zh-CN/00_EVIDENCE_INDEX.md)）。

## 8.4 缺失的真实长程实验与经济证据

本次研究没有运行任何真实的多小时或多天 Codex 任务。语料中不存在真实模型 API 请求、原始 Provider 发票、逐请求缓存/未缓存输入记录、输出 Token 记录、缓存写入记录，也不存在带有明确定义分母的缓存命中率计算（[E06](../../evidence/zh-CN/E06-quantitative-gap.md)、[EV-016](../../research/zh-CN/00_EVIDENCE_INDEX.md)、[EV-036](../../research/zh-CN/00_EVIDENCE_INDEX.md)）。

因此，以下结果仍未测量。

- 持久任务状态是否使长程任务恢复得更准确。
- 稳定基座/执行上下文分离是否减少上下文丢失，或避免把已完成工作错误地重新打开。
- 真实 Agent 重复读取文件或重复执行确定性检查的频率。
- 前缀变化如何影响缓存命中、未缓存输入、缓存写入输入、输出 Token、延迟或累计成本。
- 证据复用是否提升任务完成率或最终交付完整性，同时不掩盖陈旧结果。
- 拟议机制在真实网络故障、重启、并发修改或大型仓库下是否仍然有效。

本地 MCP 字节代理可以说明本地序列化器生成了某一规模的 envelope，不能支持 Token、金额、缓存命中或节省声明。因此，研究文档中讨论的关系在受控实验提供 Provider usage、原始任务结果和质量测量之前，仍属于假设或设计推导。

## 8.5 安全、持久性与平台风险

### 8.5.1 压缩持久化一致性（`EVT-R01`）

固定源码审计发现，被检查的压缩路径会在全部持久化工作完成前更新 live 历史，且没有把持久化失败可靠地向上传播给调用方。相关记录缺口还包括四条非原子安装的 Rollout 记录、可能被折叠或误报的错误、可能落后的 SQLite 投影，以及不等同于断电级持久性保证的普通 flush（[E05](../../evidence/zh-CN/E05-compaction-consistency-risk.md)、[EV-004](../../research/zh-CN/00_EVIDENCE_INDEX.md)、[EV-013](../../research/zh-CN/00_EVIDENCE_INDEX.md)）。

这些是源码审计风险，不是已测量的生产失败率。准备—持久化—发布修复、显式提交标记、校验和、前驱链、回读验证和状态对账仍是设计建议。没有 Core 补丁、崩溃/故障注入、断电测试或并发证明对其进行了验证。

### 8.5.2 旧 reader 的 fail-closed 行为与 Rollout 兼容性

审计警告，旧 reader 可能跳过未知的检查点或 bundle 记录，并回退到较早历史，而不是 fail closed。因此，增强 Rollout 可能需要独立验证的 namespace 或 reader gate，才能允许旧版本读取。被检查代码中的反向扫描器还会在 EOF 处接受没有尾换行的 JSON，因此新 reader 必须显式校验预期的记录终止符（[E05](../../evidence/zh-CN/E05-compaction-consistency-risk.md)、[EV-013](../../research/zh-CN/00_EVIDENCE_INDEX.md)）。

该兼容性风险尚未被证明为现实漏洞或实际故障。它仍是设计约束，需要新旧 reader 测试、截断记录测试、降级测试与 resume/fork 测试。

### 8.5.3 POSIX 与跨平台运行时

当前运行时验证属于 Windows x64 和 Node.js v26.14.0。POSIX 进程组逻辑只在 Windows 主机承载的组件测试中执行。真实 POSIX 信号投递、忽略信号后的升级、后代枚举、文件系统持久性与清理回执仍为 `UNVERIFIED`（[E04](../../evidence/zh-CN/E04-s3b-safety-boundary.md)、[EV-014](../../research/zh-CN/00_EVIDENCE_INDEX.md)）。不能把 Windows 结果推广到 Linux、macOS、容器或其他沙箱环境。

### 8.5.4 监督进程或控制器突然死亡

在 Windows 上，如果监督进程被强制杀死，Job Object 仍可能由内核负责清理后代。但已死亡的监督进程无法从进程内部发出终态回执，也无法证明清理已经完成。因此，实现保留证据并把结果视为未确认，而不会声称成功（[E04](../../evidence/zh-CN/E04-s3b-safety-boundary.md)）。

在 POSIX 上，控制器突然死亡后的自动清理明确仍为 `UNVERIFIED`。尚不能证明孤儿进程、逃逸进程组和陈旧 owned root 不存在。这些故障模式也限制了本地执行器在没有外部监督进程或操作系统设施时能够安全自动化到什么程度。

### 8.5.5 Guardian 与审批上下文边界

固定源码审计把 Guardian 视为编译期扩展之一，并在请求路径中包含可选提示变换。从模型角度看，`request_user_input` 的答案仍是普通工具输出。启用 Guardian 审批时，宿主还可能写入仅宿主可见的 `RetainedContextEvent::VerifiedAnswer`。该保留事件不是任务范围记录，不能替代 WORK 上下文清理或区域元数据（[E03](../../evidence/zh-CN/E03-core-source-audit.md)、[EV-004](../../research/zh-CN/00_EVIDENCE_INDEX.md)、[EV-013](../../research/zh-CN/00_EVIDENCE_INDEX.md)）。

被检查且未再分发的协议描述还说明，Guardian review 与执行者保持独立会话，遵循父 Thread 的正常持久化设置，并在同一已加载 Thread 的连续调用间复用 Guardian 历史。这些属于接口和源码观察，不能证明任务级隔离、保留上下文的安全复用，或重试与重启下的生产行为。本次研究没有运行 Guardian 专项运行时隔离测试，也没有再分发生成的协议材料。

### 8.5.6 配置、Hooks、MCP 与可执行安全

源码审计发现，插件禁用、Hooks、MCP Server 与 `additionalContext` 不提供严格任务模式范围，也不提供可验证的 Frozen Base 身份。被检查路径中，部分 `additionalContext` 状态不会跨 Resume/Fork 恢复，应用提供的上下文也不能自动视为可信任务输入（[EV-008](../../research/zh-CN/00_EVIDENCE_INDEX.md)、[EV-009](../../research/zh-CN/00_EVIDENCE_INDEX.md)、[EV-018](../../research/zh-CN/00_EVIDENCE_INDEX.md)）。

S3-B 执行器有意阻断真实 Host 执行，因为其授权、所有权、恢复与清理模型仍是准备阶段研究工件。即使有效授权文件绑定了 plan、run、二进制哈希与场景，也会返回退出码 9。本仓库不再分发该执行器作为现成产品，也不声称 Native/Enhanced 隔离、模型请求捕获或生产安全已经实现（[E04](../../evidence/zh-CN/E04-s3b-safety-boundary.md)、[EV-011](../../research/zh-CN/00_EVIDENCE_INDEX.md)、[EV-014](../../research/zh-CN/00_EVIDENCE_INDEX.md)）。

## 8.6 证据质量、可复现性与外部有效性

公开仓库包含脱敏证据记录，不包含私人原始数据库、轨迹、日志、配置、绝对路径或进程标识。私人来源清单记录哈希和排除决策，其关键文档汇总在 [00_SOURCE_INVENTORY.md](../../research/zh-CN/00_SOURCE_INVENTORY.md) 与 [00_EVIDENCE_INDEX.md](../../research/zh-CN/00_EVIDENCE_INDEX.md)。哈希元数据能够支持对人工策展语料进行来源核验，但外部读者无法据此独立重跑私人原始实验。清单 `EV-027` 只能标记为 `PARTIALLY_VERIFIED`，因为 clone 日志被 Git 忽略，仅在磁盘上核验。后续锚定清单均与其记录的文件集合匹配。

语料在时间和环境上都很窄，只涵盖两天工作、一个固定 alpha Tag 的源码快照、Windows x64 下的 Node.js v26.14.0 本地测试和本地合成夹具。上游行为可能在固定 Commit 之后变化。不能把某个源码路径、某个协议版本或某个合成测试的发现表述为长程 Agent 的普遍规律。

上下文增长、压缩信息损失、缓存变化、重复工作、状态丢失与成本之间的因果联系仍是研究假设。语料没有足够长时间序列来估计效应量，也没有功效分析、随机任务面板或长程基线。定性观察和源码推理可以提出第 06 章的实验问题，不能证明真实部署中改进的大小或方向。

最后，本仓库有意不再分发上游 Codex 源码、二进制、提取符号扫描、生成协议转储、私人 EvolveTask 镜像，或安全与许可证边界尚未解决的实现代码。因此，复现拟议系统仍需要单独授权的源码访问、隔离构建环境和重新采集的实验数据。

## 8.7 未解决问题与验证门禁

主要未决问题属于实质工程问题，而非文档任务。

1. 能否构建隔离且可复现的 Core 补丁构建，使二进制和行为与声明的源码基线一致？
2. Prepare-durable-publish、提交标记和回放验证能否在崩溃、部分写、并发压缩、resume、fork 与降级下真正保留可恢复检查点？
3. 所有压缩入口、请求路径与宿主变体能否在不损害原生可用性的情况下证明相同的任务范围和稳定前缀不变量？
4. 持久任务状态和检查点能否在中断后存续，同时不重复外部副作用、不误用陈旧证据，也不发生静默状态回退？
5. 缓存诊断能否在尊重隐私且避免错误归因的前提下，区分客户端可见前缀变化与 Provider 内部未命中？
6. 复用与增量验证能否提升任务质量和完成率，还是会掩盖陈旧结果并削弱细致检查？
7. POSIX 进程组、监督进程丢失恢复、Hooks、MCP 与 Guardian 相关路径能否在代表性环境中安全失败？

只有所需工件存在时，才应升级相应声明。证据必须包含固定且可审阅的源码补丁与隔离构建，对请求、上下文替换、resume/fork 和清理的真实 Host 捕获，以及针对每个跨存储故障点的故障注入与回读证据。证据还必须包含含明确缓存、未缓存、缓存写入和输出字段的真实 Provider usage，以及覆盖完成率、状态恢复、重复工作、最终交付完整性和累计成本的固定任务 A/B 结果。这些门禁与 [00_STATUS_MATRIX.md](../../research/zh-CN/00_STATUS_MATRIX.md) 和 [00_RESEARCH_TIMELINE.md](../../research/zh-CN/00_RESEARCH_TIMELINE.md) 保持一致。

## 8.8 独立关系与负责任使用

本作品是独立研究综合。OpenAI、Codex 及相关名称只用于标识产品、来源材料和目标读者。本仓库中的任何陈述都不表示与 OpenAI 或其员工存在官方关联、赞助、采购、内部访问、参与或背书。

本仓库旨在支持公开审阅与受控研究，不是部署指南、生产安全产品，也不证明任何 OpenAI 功能存在缺陷。读者应保留原始证据，在运行可能影响宿主环境的实验前取得授权，将个人账单与账户数据同公开发现分离，并在可复现数据不支持结论时修订判断。

## 8.9 证据基础与配对版本

| 证据 | 对限制章节的贡献 | 权威支持记录 |
|---|---|---|
| [E01](../../evidence/zh-CN/E01-acceptance-experiment.md) | 仅本地 MCP 测试、逻辑清空、字节代理，无真实模型交付 | EV-021 至 EV-024 |
| [E02](../../evidence/zh-CN/E02-test-baseline.md) | 本地 Windows 测试范围、替身/组件覆盖、符号链接 `EPERM` 诊断 | EV-014、EV-024 至 EV-026、EV-036 |
| [E03](../../evidence/zh-CN/E03-core-source-audit.md) | 固定源码但未构建、二进制等价缺口、补丁未实现 | EV-002 至 EV-004、EV-012、EV-013 |
| [E04](../../evidence/zh-CN/E04-s3b-safety-boundary.md) | 无真实 Host、POSIX 与控制器死亡限制、执行被阻断 | EV-010、EV-011、EV-014 |
| [E05](../../evidence/zh-CN/E05-compaction-consistency-risk.md) | `EVT-R01` 仅设计层风险与旧 reader 兼容约束 | EV-004、EV-012、EV-013 |
| [E06](../../evidence/zh-CN/E06-quantitative-gap.md) | 无账单、缓存、长程、恢复或重复工作数据集 | EV-016、EV-023、EV-036 |

完整来源与状态以 [00_SOURCE_INVENTORY.md](../../research/zh-CN/00_SOURCE_INVENTORY.md)、[00_EVIDENCE_INDEX.md](../../research/zh-CN/00_EVIDENCE_INDEX.md)、[00_RESEARCH_TIMELINE.md](../../research/zh-CN/00_RESEARCH_TIMELINE.md) 和 [00_STATUS_MATRIX.md](../../research/zh-CN/00_STATUS_MATRIX.md) 为准。英文对应版本位于 [08-limitations.md](../en/08-limitations.md)。
