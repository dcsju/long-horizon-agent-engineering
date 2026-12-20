# Glossary / 术语表

> **Scope / 范围。** This bilingual glossary standardizes terminology used across the Chinese and English chapters. It describes the research vocabulary and implementation boundaries; it does not upgrade any `DESIGN_ONLY`, `UNVERIFIED`, or `BLOCKED_BY_PRECONDITION` claim. Terms such as `Frozen Base`, `Work Ledger`, and status labels retain their canonical English identifiers so links, diagrams, and evidence records remain searchable.
>
> 本双语术语表统一中英文各章使用的术语，并说明研究词汇与实现边界；它不会提升任何 `DESIGN_ONLY`、`UNVERIFIED` 或 `BLOCKED_BY_PRECONDITION` 声明的状态。`Frozen Base`、`Work Ledger` 和状态标签等术语保留规范英文标识，以便链接、图表与证据记录可检索、可核对。

## 1. Lifecycle and authority objects / 生命周期与权威对象

| English term | 中文统一译名 | English definition | 中文定义与边界 |
|---|---|---|---|
| Project | 项目 | Long-lived container for goals, constraints, governance, milestones, cross-task knowledge, and task dependencies. | 承载项目目标、约束、治理规则、里程碑、跨任务知识、任务依赖等长期信息的对象。Task 完成不自动代表 Project 完成。 |
| ProjectState | 项目状态 | Versioned authoritative project context within the Project Layer. | Project Layer 内带版本的项目权威状态。原型已有项目元数据，完整版本化 `ProjectState` 仍需扩展。 |
| Project Layer | 项目层 | Highest of the three architecture layers; stores durable authority that spans Tasks. | 三层架构中的最高层，保存可跨 Task 延续的持久权威信息。 |
| Task | 任务 | Bounded unit of work with a goal, constraints, inputs, acceptance criteria, and lifecycle state. | 具有目标、约束、输入、验收标准和生命周期状态的受约束工作单元。 |
| TaskDefinition | 任务定义 | Versioned record of the task goal, effective requirements, constraints, selected inputs, and acceptance criteria. | 带版本的任务目标、有效要求、约束、已选输入与验收标准记录。完整结构化版本化定义仍需扩展。 |
| TaskWorkingState | 任务工作状态 | Replayable projection of current task status, progress, results, unresolved items, and state updates. | 当前任务状态、进度、结果、未决事项与状态更新的可重放投影。外部原型已实现。 |
| TaskLocalMap | 任务局部地图 | Active task-local index of files, versions, and related execution context intended to remain discoverable across Rounds. | 跨 Round 保存可发现性的活动任务局部文件、版本与相关执行上下文索引。 |
| Task Layer | 任务层 | Middle architecture layer; holds stable task definitions and current projected task state. | 三层架构中的中间层，保存稳定任务定义与当前任务状态投影。 |
| Round | 轮次 / 执行轮 | Execution group within a Task; it does not form a fourth architecture layer. | Task 内的一次执行分组；不构成第四个架构层级。 |
| RoundContext | 轮次上下文 | Active external execution context associated with a Round; closing the Round clears it only logically. | 与 Round 关联的外部活动执行上下文；关闭 Round 只对该对象作逻辑清理，不删除 Codex Thread 历史。 |
| RoundResult | 轮次结果 | Evidence-bearing result committed at a Round boundary, including verification status, user acceptance, unresolved items, and references. | 在 Round 边界提交的结果记录，包含验证状态、用户验收、未决事项与证据引用。外部原型已实现。 |
| Result Layer | 结果层 | Architecture layer for durable results, deliverables, reports, tests, evidence, verification, and acceptance records. | 保存持久结果、交付物、报告、测试、证据、验证与验收记录的架构层。 |
| TaskResult | 任务结果 | Final aggregated outcome of a Task in the Result Layer. | Result Layer 中某个 Task 的最终聚合成果。完整 `TaskResult` 聚合仍是正式设计对象。 |
| ExecutionCheckpoint | 执行检查点 | Versioned, verifiable recovery object capturing execution position, state, pending work, and evidence references. | 保存执行位置、状态、待办与证据引用的版本化、可验证恢复对象。完整结构化对象仍属设计。 |
| Deliverable | 交付物 | Indexed final or intermediate artifact with source steps, version, hash, verification, and acceptance links. | 带来源步骤、版本、哈希、验证与验收关系的最终或阶段交付物索引。完整交付物台账尚未实现。 |

## 2. Context architecture and Frozen Base / 上下文架构与冻结基座

| English term | 中文统一译名 | English definition | 中文定义与边界 |
|---|---|---|---|
| Project Context Space | 项目上下文空间 | Runtime context space carrying the Project Layer slice needed by the current Task; protected from execution-time rewriting. | 运行时上下文空间之一，承载当前 Task 所需的 Project Layer 切片，执行期压缩不得改写。 |
| Task Work Context Space | 任务工作上下文空间 | Runtime context space carrying what the Task must do, constraints, verified outcomes, and acceptance basis. | 运行时上下文空间之一，承载任务目标、约束、已验证成果与验收依据。 |
| Execution Context Space | 执行上下文空间 | Growing, compactable runtime space for tool exchanges, files, commands, tests, retries, temporary analysis, and current position. | 可增长、可压缩的运行时空间，容纳工具往返、文件、命令、测试、重试、临时分析与当前位置。 |
| Task Input Dialogue | 任务输入对话 | Task-selected input messages or normalized content, with source references and hashes; a Frozen Base component, not a fourth space. | Task 启动时实际采用的输入消息选集或规范化内容，附带来源引用与哈希；属于 Frozen Base，不是第四种上下文空间。 |
| Codex Native Dialogue / Thread | Codex 原生对话 / 线程 | Codex-managed conversation history that may span multiple Tasks; it is not an EvolveTask context space. | 由 Codex 管理、可跨越多个 Task 的对话历史，不属于 EvolveTask 的第四种上下文空间。 |
| Frozen Base | 冻结基座 | Task-versioned stable composition of Project Context Space, Task Work Context Space, and Task Input Dialogue plus versions, bytes, and digests. | 绑定 Task 版本的稳定组合，由项目上下文空间、任务工作上下文空间、任务输入对话及版本、字节与摘要构成。 |
| Elastic Execution | 弹性执行 | Dynamic execution side of Frozen Base + Elastic Execution; execution material absorbs scale, compaction, rebuilding, and rotation. | Frozen Base + Elastic Execution 中吸收执行规模变化、压缩、重建与轮换的动态执行侧。 |
| Elastic Execution Context | 弹性执行上下文 | Operational name for the mutable execution material in the Execution Context Space. | Execution Context Space 中可变执行材料的操作层称谓。 |
| FrozenBaseSnapshot | 冻结基座快照 | Candidate immutable snapshot abstraction for a Frozen Base; no executable implementation was found. | 冻结基座的候选不可变快照抽象；未发现可执行实现。 |
| Context Assembly | 上下文装配 | Selecting, ordering, budgeting, hashing, and delivering the information needed for a request or Task. | 选择、排序、预算控制、哈希记录并交付请求或 Task 所需信息的流程。 |
| P0–P4 | P0–P4 默认优先级层 | Default Context Broker assembly priorities used by the external prototype; their presence does not prove model-visible delivery. | 外部原型 Context Broker 默认装配优先级层次；存在这些内容不代表模型实际收到。 |
| context_expand | 上下文按需扩展 | Explicit MCP operation for retrieving more detailed evidence or file content identified during default assembly. | 显式 MCP 操作，用于按需取得默认装配所指的证据或文件正文。 |
| Byte Proxy Budget | 字节代理预算 | Capacity estimate based on serialized bytes; not a model token count or provider billing measurement. | 基于序列化字节的容量估算，不是模型 Token 数或 Provider 计费测量。 |

## 3. Components and implementation boundary / 组件与实现边界

| English term | 中文统一译名 | English definition | 中文定义与边界 |
|---|---|---|---|
| WorkStore | 工作存储 | External append-and-project state backend used by the local prototype; it is not native Codex Core storage. | 本地原型使用的外部追加与投影状态后端，不是 Codex Core 原生存储。 |
| Work Ledger | 工作账本 | Append-oriented authority for task facts, versions, events, results, verification, acceptance, decisions, and conflicts. | 追加式任务事实权威账本，记录版本、事件、结果、验证、验收、决策与冲突。 |
| Evidence Store | 证据存储 | Store for verification material, provenance, timestamps, scope, environment, hashes, status, and immutable references. | 保存验证材料、来源、时间、范围、环境、哈希、状态与不可变引用的存储。 |
| Artifact Ledger | 制品台账 | Ledger of final and intermediate outputs with versions, hashes, source steps, dependencies, verification, and acceptance. | 记录最终与阶段产物的台账，绑定版本、哈希、来源步骤、依赖、验证与验收。 |
| Context Broker | 上下文代理 | Component that selects authoritative slices, assembles a bounded Task view, records hashes, and supports precise expansion. | 选择权威切片、装配受预算约束的任务视图、记录哈希并支持精确扩展的组件。 |
| Execution Manager | 执行管理器 | Component managing Round lifecycle, authority, tools, process trees, journal, checkpoints, retries, cancellation, cleanup, and recovery. | 管理 Round 生命周期、授权、工具、进程树、日志型状态、检查点、重试、取消、清理与恢复的组件。 |
| Codex Core Adapter | Codex Core 适配器 | Candidate adapter for connecting external Task state, Frozen Base, evidence, and policy to native host lifecycles and compaction paths. | 将外部 Task 状态、Frozen Base、证据与策略接入原生宿主生命周期和压缩路径的候选适配器。 |
| MCP Adapter | MCP 适配器 | External interface exposing local WorkStore and Context Broker operations as MCP tools; it does not modify or prove Core behavior. | 将本地 WorkStore 与 Context Broker 操作暴露为 MCP 工具的外部接口；不修改或不证明 Core 行为。 |
| StageJournal | 阶段日志 | Local safety component preserving sealed bytes and recovery state through inspect/reconcile/resume under a recovery lock. | 本地安全组件，在恢复锁下保存封存字节，并通过 inspect/reconcile/resume 维护恢复状态。 |
| owned-root | 归属根目录 | Explicit filesystem root whose ownership is verified before recursive inspection, recovery, or cleanup. | 经归属检查确认的显式文件系统根目录，用于递归检查、恢复或清理。 |
| Mock Provider | Mock Provider / 模拟 Provider | Loopback-only synthetic provider used for local safety tests; zero-valued usage is a fixture constant, not real usage. | 仅用于本地安全测试的回环合成 Provider；零用量值是夹具常量，不是实际用量。 |
| EnhancementOverlay | 增强覆盖层 | Independent pluggable enhancement layer designed for Native/Enhanced comparison; no runtime implementation is proven. | 用于 Native/Enhanced 比较的独立可插拔增强层；未证明存在运行时实现。 |

## 4. Candidate Core repairs and design-only contracts / 候选 Core 修复与仅设计合同

All named proposals below are `DESIGN_ONLY`; none was implemented, built, or runtime-verified in the audited work.

下列具名提案均为 `DESIGN_ONLY`；被审计工作没有实现、构建或运行时验证其中任何一项。

| Identifier | English contract | 中文合同与范围 |
|---|---|---|
| EVT-P01 | Stable projection proof of concept for frozen-base sections, revision diffs, reinstall, and digests. | 稳定投影概念验证，覆盖冻结基座分区、revision diff、重装与 digest。 |
| EVT-P02 | Required-projection fail-closed contract for binding, revision, hash, order, and completeness before requests. | 必需投影 fail-closed 合同，在请求前校验绑定、revision、hash、顺序与完整性。 |
| EVT-P03 | Execution-only compaction scope across synchronous, asynchronous, remote, manual, token-reset, overflow, and recovery entries. | 仅压缩执行区的范围合同，覆盖同步、异步、远端、手动、Token Reset、超窗与恢复入口。 |
| EVT-P04 | Trusted TaskModeBinding for multi-Task, untrusted-client, or persistent-context paths; default-off. | 面向同 Thread 多 Task、不可信客户端或持久上下文的可信 `TaskModeBinding`；默认关闭。 |
| EVT-R01 | Prepare-durable-publish checkpoint consistency with stable identity, commit marker, checksum, predecessor chain, read-back, reconciliation, and reader gates. | 采用 prepare-durable-publish 的检查点一致性方案，包含稳定标识、提交标记、校验和、前驱链、回读、对账与读取门。 |
| EVT-R02 | Validate and reconstruct Task binding, Frozen Base, versions, and evidence after Resume/Fork before the next Turn. | 在 Resume/Fork 后、进入下一 Turn 前校验并重建 Task 绑定、Frozen Base、版本与证据引用。 |
| CompactionScopePolicy | Candidate rule set defining what each compaction entry may read, summarize, replace, or protect. | 候选规则集，规定各压缩入口可读取、摘要、替换或保护的范围。 |
| CompactedCheckpointBundle | Candidate versioned bundle carrying checkpoint identity, commit metadata, checksum, and predecessor linkage. | 携带检查点标识、提交元数据、校验和与前驱关系的候选版本化 bundle。 |
| TaskModeBinding | Candidate verifiable binding between a Task, mode, configuration, and runtime scope. | Task、模式、配置与运行时范围之间的候选可验证绑定。 |

## 5. Evidence and verification vocabulary / 证据与验证术语

| English term | 中文统一译名 | English definition | 中文定义与边界 |
|---|---|---|---|
| Evidence | 证据 | Preserved material or reference supporting a factual, test, observation, or user-confirmed claim. | 支持事实、测试、观察或用户确认声明的已保留材料或引用。 |
| Provenance | 来源 / 溯源关系 | Recorded origin, path, version, time, hash, and transformation history of an artifact or claim. | 工件或声明所记录的原路径、版本、时间、哈希与转换历史。 |
| Verification Scope | 验证范围 | Explicit files, versions, environment, commands, and limits to which a verification result applies. | 验证结果所适用的文件、版本、环境、命令与限制。 |
| Incremental Validation | 增量验证 | Revalidating only work affected by changed versions, dependencies, or environment while preserving unchanged evidence. | 仅重新验证受版本、依赖或环境变化影响的工作，同时保留未变化的证据。 |
| Evidence Reuse | 证据复用 | Applying prior verified results when provenance, versions, scope, and invalidation rules still hold. | 在来源、版本、范围与失效规则仍成立时复用先前已验证结果。 |
| Stale Evidence | 陈旧证据 | Evidence whose artifact, dependency, configuration, or environment premise has changed. | 所依托工件、依赖、配置或环境前提已改变的证据。 |
| Idempotency | 幂等性 | Repeating the same keyed operation returns the prior result without duplicate effects; conflicting payloads are rejected. | 以相同幂等键重试会复用原结果而不重复产生效果；负载冲突则被拒绝。 |
| Cross-Store Consistency | 跨存储一致性 | Guarantee that related writes in separate stores such as WorkStore and Core history form one reconciled state. | 保证 WorkStore 与 Core 历史等不同存储中的相关写入形成一致且可对账的状态。 |
| fail-closed | 失败关闭 | On missing, invalid, or unverifiable prerequisites, refuse the operation rather than silently continuing. | 缺少、无效或不可验证的前提出现时，拒绝操作而不静默继续。 |
| prepare-durable-publish | 准备—持久化—发布 | Ordering discipline that installs live state only after durable records and read-back verification succeed. | 仅在持久记录和回读验证成功后安装活动状态的顺序约束。 |

### Evidence-source and evidence-level labels / 证据来源与证据层级标签

| Label | 中文说明 | Meaning and use | 含义与使用边界 |
|---|---|---|---|
| OBSERVED | 直接观察 | Seen in a preserved artifact, command output, or local protocol run. | 在保留工件、命令输出或本地协议运行中直接观察到。 |
| EVIDENCED | 有证据支持 | Supported by a preserved technical artifact, test, observation, or source reference. | 有已保留的技术工件、测试、观察或源码引用支持。 |
| USER_CONFIRMED | 用户确认 | Backed by an explicit user acceptance or rejection record; not inferred by the model. | 有明确用户验收或拒绝记录支持，不由模型自行推断。 |
| SOURCE_VERIFIED | 源码核验 | Verified against a pinned source tree; this alone is not runtime verification. | 针对固定源码树完成核验，本身不等于运行时验证。 |
| IMPLEMENTED | 已实现 | The named artifact or local component exists in the stated scope. | 在声明的范围内，所指工件或本地组件实际存在。 |
| UNIT_TESTED | 单元测试通过 | Component tests passed against stated local inputs or fakes. | 组件测试在声明的本地输入或测试替身上通过。 |
| SMOKE_TESTED | 冒烟测试通过 | A local fixture or component path ran and cleaned up within declared limits. | 本地夹具或组件路径在声明范围内运行并完成清理。 |
| RUNTIME_VERIFIED | 运行时验证 | Behavior was observed at runtime only on the named platform and scope. | 仅在指明的平台与范围内观察到运行时行为。 |
| DESIGN_ONLY | 仅设计 | Specified as a design or proposal but not implemented or run. | 仅形成设计或提案，尚未实现或运行。 |
| UNVERIFIED | 未验证 | Direct evidence is absent or insufficient for the claim. | 缺少直接证据，或证据不足以支持声明。 |
| BLOCKED_BY_PRECONDITION | 被前提阻断 | A required authority, implementation, safety gate, or runtime fact is absent. | 缺少必需授权、实现、安全门或运行时事实。 |

### Result and task state labels / 结果与任务状态标签

| Label group | Labels | Use |
|---|---|---|
| Task state / 任务状态 | `PENDING`, `IN_PROGRESS`, `BLOCKED`, `COMPLETED`, `ABANDONED` | Lifecycle state of a Task; technical verification and user acceptance remain separate judgments. / Task 生命周期状态；技术验证与用户验收分别判断。 |
| Result verification / 结果验证 | `UNVERIFIED`, `PARTIALLY_VERIFIED`, `VERIFIED`, `REJECTED`, `CONFLICTED` | Evidence-based status of a result; `VERIFIED` requires real supporting evidence. / 结果基于证据的状态；`VERIFIED` 必须有真实支持证据。 |
| User acceptance / 用户验收 | `ACCEPTED`, `REJECTED`, `PENDING`, `NOT_REQUIRED` | User-facing acceptance state; `ACCEPTED` or `REJECTED` requires user feedback. / 用户验收状态；`ACCEPTED` 或 `REJECTED` 需要用户反馈来源。 |

## 6. Cache, token, and cost accounting / 缓存、Token 与成本核算

| English term | 中文统一译名 | English definition | 中文定义与边界 |
|---|---|---|---|
| Input Tokens | 输入 Token | Provider-reported tokens consumed by an input, with exact schema field and scope retained. | Provider 报告的输入消耗 Token，需保留准确字段名与作用范围。 |
| Cached Input | 缓存命中输入 / 缓存输入 | Input tokens reported as served from cache under the provider definition. | 按 Provider 定义由缓存提供的输入 Token。 |
| Uncached Input | 未缓存输入 | Input tokens not served from cache under the provider definition. | 按 Provider 定义未由缓存提供的输入 Token。 |
| Cache-Write Input | 缓存写入输入 | Provider-specific field for cache population or write; it is not automatically additive to total input. | Provider 特有的缓存填充或写入字段，不自动成为总输入的可加项。 |
| Output Tokens | 输出 Token | Provider-reported output tokens, inclusive or exclusive of reasoning output only as the schema specifies. | Provider 报告的输出 Token；是否包含推理输出必须依据其 schema。 |
| Reasoning Output | 推理输出 | Optional provider field for reasoning tokens; verify inclusion before adding it to output totals. | Provider 可选的推理 Token 字段；加入输出总量前必须先验证包含关系。 |
| Token-weighted Input Cache-Hit Rate | Token 加权输入缓存命中率 | `I_cached(T) / I_total(T) × 100%`, calculated only over a verified additive input definition and documented denominator. | 仅在输入字段定义已核验为互斥可加且分母明确时计算：`I_cached(T) / I_total(T) × 100%`。 |
| Cache Prefix | 缓存前缀 | Ordered request prefix eligible for provider reuse; a fixed string does not prove a cache hit. | 可能被 Provider 复用的有序请求前缀；固定字符串不能证明缓存命中。 |
| Prefix Movement / Boundary Reset | 前缀移动 / 边界重置 | Insertion, removal, compaction, or Round transition that changes byte positions before stable material. | 在稳定材料前插入、删除、压缩或跨 Round 转换，从而改变字节位置。 |
| Cache Miss | 缓存未命中 | Provider did not serve a request segment from cache; local hashes alone cannot attribute the cause. | Provider 未从缓存提供某段输入；仅凭本地哈希无法归因。 |
| Cumulative Provider Cost | 累计 Provider 成本 | Sum of applicable billing lines across the complete task window, including retries, compaction, recovery, and failed branches. | 完整任务窗口内适用账单行之和，包括重试、压缩、恢复与失败分支。 |
| Cumulative Execution Cost | 累计执行成本 | Provider cost plus separately measured non-provider compute, storage, process time, and human review. | Provider 成本与单独测量的非 Provider 计算、存储、进程时间及人工审阅之和。 |
| UTF8_BYTE_PROXY_V1 | UTF-8 字节代理 V1 | Local serializer size measurement in UTF-8 bytes; never a model token or billing quantity. | `UTF8_BYTE_PROXY_V1` 下的本地序列化字节大小，绝不是模型 Token 或计费数量。 |
| token_count | Token 计数 | Tokenizer-derived input field when accurately available; in the recorded acceptance sample it is `null`. | 可准确取得时由 Tokenizer 导出的输入字段；记录的验收样本中为 `null`。 |

## 7. Writing and pairing conventions / 写作与配对约定

1. Keep canonical English identifiers for components, patches, statuses, and formulas; pair them with the Chinese names above on first use where helpful. / 组件、补丁、状态与公式保留规范英文标识，必要时首次出现附带上述中文译名。
2. Reserve “implemented / 已实现” for an artifact proven to exist in the declared scope. Reserve “verified / 已验证” for evidence meeting the relevant threshold. / “已实现”仅用于有证据证明在声明范围内存在的工件；“已验证”仅用于满足相应证据门槛的结论。
3. Keep `VERIFIED`, `ACCEPTED`, and `PENDING` separate: technical verification, user acceptance, and missing acceptance evidence answer different questions. / 将 `VERIFIED`、`ACCEPTED` 与 `PENDING` 分开：技术验证、用户验收与证据缺失回答不同问题。
4. Report an input cache-hit ratio only after the provider schema, denominator, aggregation, and every included category are documented. Never present byte proxies as tokens or counts as currency. / 只有在 Provider schema、分母、聚合方式与包含类别均已记录后才能报告输入缓存命中率；不得把字节代理当 Token，也不得把次数当货币金额。
5. Label design, source-level risk, and runtime evidence separately, and retain the independent-research notice: this repository is not an official OpenAI or Codex project and implies no endorsement. / 分开标注设计、源码风险和运行时证据，并保留独立研究声明：本仓库不是 OpenAI 或 Codex 官方项目，也不暗示认可或参与。
