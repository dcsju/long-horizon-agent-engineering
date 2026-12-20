# 05 架构方案

**状态** 正式架构基线、候选方案、外部原型实现与待实现边界的合并说明。  
**版本** 0.1.0。  
**证据截止** 2026-12-20（Asia/Shanghai）。

本章以 V0.3.1 的三层架构、三种上下文空间和 V0.4-DRAFT Frozen Base + Elastic Execution 为设计基线，同时逐项标明当前外部原型的实现程度。证据来自 [E01 本地验收](../../evidence/zh-CN/E01-acceptance-experiment.md)、[E02 当前离线测试](../../evidence/zh-CN/E02-test-baseline.md)、[E03 Core 源码审计](../../evidence/zh-CN/E03-core-source-audit.md)、[E04 S3-B 安全边界](../../evidence/zh-CN/E04-s3b-safety-boundary.md)、[E05 压缩一致性风险](../../evidence/zh-CN/E05-compaction-consistency-risk.md) 与 [E06 数量缺口](../../evidence/zh-CN/E06-quantitative-gap.md)。完整证据归属见 [来源清单](../../research/zh-CN/00_SOURCE_INVENTORY.md)、[证据索引](../../research/zh-CN/00_EVIDENCE_INDEX.md)、[研究时间线](../../research/zh-CN/00_RESEARCH_TIMELINE.md) 和 [状态矩阵](../../research/zh-CN/00_STATUS_MATRIX.md)。上层依据为 EV-001、EV-013、EV-015、EV-016、EV-017、EV-019、EV-023 与 EV-024。

> **实现状态声明。** 外部 WorkStore/MCP 原型实际存在，并由本地测试覆盖。Project、Task、Round、Result 的完整 Core 原生语义、Frozen Base 强制、严格 Execution-only Compaction、可靠跨存储提交、证据复用运行时和行级配置覆盖仍属于设计或研究提案。本文出现组件名称与数据流，表示职责模型和候选合同，不表示这些能力已经进入 Codex。

## 1. 当前状态与架构边界

| 范围 | 当前有证据的状态 | 对应实现或设计 | 证据 |
|---|---|---|---|
| 外部任务生命周期 | 已实现并进行本地测试 | 外部 SQLite WorkStore、生命周期服务与 MCP 工具 | EV-001、EV-023、EV-024、EV-036 |
| 外部上下文装配 | 已实现并进行本地测试 | P0–P4 默认装配、按需 `context_expand`、字节代理预算 | EV-001、EV-023、EV-024 |
| Windows 本地安全与恢复组件 | 已实现、单元测试、冒烟测试，Windows 进程树为运行时验证 | Job Object、StageJournal、owned-root、回环 Mock Provider | EV-011、EV-014、E04 |
| V0.3.1 三层与三空间 | 正式设计基线 | Project/Task/Result 层与三种上下文空间 | EV-015 |
| Frozen Base + Elastic Execution | 候选设计，`DESIGN_ONLY` | 固定输入基座、弹性执行区、检查点与恢复协议 | EV-007、EV-016、EV-017、EV-020 |
| Core 区域隔离与压缩修复 | 源码风险已审计，补丁未实现 | EVT-P01 至 EVT-P04、EVT-R01、EVT-R02 | EV-004、EV-012、EV-013、E03、E05 |
| 真实 Codex Host 隔离与模型请求 | 未验证或被前提阻断 | S3-A A–G 与真实长程实验均未运行 | EV-010、EV-011、E04、E06 |

## 2. 两套正交结构

### 2.1 三层架构层级

架构层级回答权威数据保存在哪里。三个层级分别为 Project Layer、Task Layer 与 Result Layer。Round 属于 Task Layer 的执行分组，本身不构成第四个架构层级。

| 层级 | 权威内容 | 生命周期 | 主要写入者 | 结束或沉淀条件 |
|---|---|---|---|---|
| Project Layer | 项目目标、长期约束、确认决策、里程碑、跨任务经验、任务依赖和项目级已验证总结 | 随 Project 持续 | 经确认的结果与项目治理事件 | Task 完成不自动完成 Project |
| Task Layer | 原始目标、有效要求与约束、输入引用、验收标准、状态、进度、当前 Round、结果引用、未决事项和变更记录 | 跨多个 Round 持续 | 任务创建、显式用户变更、经校验的结果投影 | 技术验证完成且验收条件满足，并取得允许的验收状态 |
| Result Layer | 阶段结果、最终 TaskResult、交付物、报告、测试、证据、验证与验收记录、版本和内容哈希 | 独立于 Execution 生命周期 | 验证后提交的结果与交付记录 | 结果可持久保留，权威正文与证据可供后续 Task 引用 |

正式基线明确区分管理层级与运行时上下文。Result Layer 是成果管理层，没有独立的 Result Context Space。Execution Context Space 是运行时空间，不是第四个层级。Codex 原生 Dialogue/Thread 历史由 Codex 管理，也不被定义为 EvolveTask 的第四种上下文空间（EV-015）。

### 2.2 三种运行时上下文空间

| 上下文空间 | 模型看到的内容 | 权威来源 | 变化与压缩策略 |
|---|---|---|---|
| Project Context Space | 当前 Task 所需的项目目标、约束、决策、成果引用和环境引用 | Project Layer 的选择性投影 | 按 Task 版本装配并控制相关性；仅在显式 Task 版本变更时重建，执行期压缩不得改写 |
| Task Work Context Space | 当前任务做何事、受何限制、已有何确认成果、如何验收 | Task Layer 与 Result Layer 的摘要引用 | 随 Task 版本装配，保持稳定，避免工具原始输出污染 |
| Execution Context Space | 工具调用与返回、文件读写、命令、测试、临时分析、错误重试、当前位置与待办 | 当前 Round 的执行过程与检查点 | 可持续增长、压缩、重建与轮换 |

**Codex 原生 Dialogue/Thread** 由 Codex 持有，可连续讨论多个 Task，也可由原生机制压缩。**Task Input Dialogue** 是某个 Task 启动时实际采用的输入消息选集或规范化内容，连同来源引用与哈希冻结在 Task Layer 中。Task Input Dialogue 是 Frozen Base 的组成部分，不是第四种上下文空间（EV-015、EV-016）。

### 2.3 对象与空间的对应

| 对象 | 所属结构 | 当前原型状态 |
|---|---|---|
| ProjectState | Project Layer | 原型已有 Project 元数据，完整版本化 ProjectState 仍需扩展 |
| TaskDefinition | Task Layer | 原型已有任务目标、约束和验收标准，结构化版本化定义仍需扩展 |
| TaskWorkingState | Task Layer | 外部原型已实现版本化投影 |
| Round | Task Layer 的执行分组 | 外部原型已实现，可启动、提交结果、投影状态和关闭 |
| RoundResult | Result Layer 的阶段结果承担者 | 外部原型已实现，具备验证状态、用户验收与证据引用 |
| TaskResult | Result Layer 的最终任务成果 | 正式设计对象，独立 `TaskResult` 聚合仍需新增 |
| Evidence | Result Layer 的验证材料 | 已有证据元数据、文件引用与哈希 |
| Deliverable | Result Layer 的交付物索引 | 原型已有变更文件与版本信息，完整交付物台账仍需扩展 |
| ExecutionCheckpoint | Execution 恢复对象 | 已有 StageJournal 与部分 Round 检查点，结构化 ExecutionCheckpoint 仍属设计 |

## 3. Project、Task、Round、Result 的生命周期

### 3.1 正常生命周期

1. **Project 建立。** 保存项目目标、约束、所有权与治理规则。长期状态由确认后的成果逐步更新。
2. **Task 建立。** 保存原始目标、有效约束、已选择的输入、验收标准和初始版本。目标变更通过显式事件形成新版本，原快照继续保留。
3. **Round 启动。** 为一次执行单元选择该 Task 已冻结版本的目标与输入，装配最小上下文。Round 不独立重新冻结 Task；只有显式任务定义变更事件才创建新的 Frozen Base 版本。Round 关闭只清除活动工作上下文，持久化的 Task 与 Result 继续存在。
4. **执行与记录。** 工具调用、命令、文件读写、测试、错误和临时决策进入 Execution Context 及相应的 Work Ledger、Evidence Store 与 Artifact Ledger。
5. **结果提交。** 结果、文件版本、证据引用、验证状态、用户验收状态、未决事项与状态更新共同形成 `RoundResult`。
6. **投影与关闭。** 事实提交后投影到 `TaskWorkingState` 与 `TaskLocalMap`。投影失败保留已提交事实，支持幂等重试。关闭 Round 后活动上下文逻辑清理。
7. **Task 完成。** 技术验证、验收条件与用户验收分别判断。只有满足完成门槛才形成最终成果。
8. **Project 沉淀。** 只有经确认且具有长期价值的成果进入 Project Layer。项目摘要保留指向完整 TaskResult 与 Evidence 的引用。

### 3.2 状态机与原型映射

- **Project 状态** 为 `ACTIVE`、`PAUSED`、`COMPLETED`、`ARCHIVED`。
- **Task 状态** 为 `PENDING`、`IN_PROGRESS`、`BLOCKED`、`COMPLETED`、`ABANDONED`。
- **Round 状态** 为 `ASSEMBLING`、`READY`、`EXECUTING`、`RESULT_COMMITTED`、`STATE_UPDATE_FAILED`、`STATE_UPDATED`、`PROJECT_UPDATED`、`CLOSED`。
- **结果验证状态** 为 `UNVERIFIED`、`PARTIALLY_VERIFIED`、`VERIFIED`、`REJECTED`、`CONFLICTED`。
- **用户验收状态** 为 `ACCEPTED`、`REJECTED`、`PENDING`、`NOT_REQUIRED`。

上述枚举和阶段投影来自外部原型的实现与本地测试（E01、E02，EV-001、EV-023、EV-024）。它们证明外部 WorkStore 能保存并投影状态。Core 原生请求如何消费这些对象、如何处理跨存储原子性和完整 `TaskResult`，仍未验证（E03、E05，EV-004、EV-013、EV-019）。

### 3.3 Result 的不可逆约束

结果具有独立于 Execution 的生命周期。Round 关闭或 Execution 被压缩都不应使已验证成果消失。验证状态与用户验收状态分别记录，`VERIFIED` 表示技术证据满足门槛，`ACCEPTED` 需要用户确认证据。模型生成的自然语言摘要属于待验证派生内容，不能自动提升为 Verified 结论或 Final TaskResult。

## 4. Frozen Base 与 Elastic Execution

### 4.1 定义与组成

```text
Frozen Base =
    Project Context Space
  + Task Work Context Space
  + Task Input Dialogue
```

Frozen Base 在 Task 执行期间绑定 ProjectState 版本、TaskDefinition 版本、TaskInputRecord、各部分组成字节与摘要。Task 执行期间出现目标或重大约束变化时，系统记录显式变更事件并形成新版本。

Elastic Execution Context 吸收执行规模变化，包含工具调用与返回、文件读取、命令结果、测试输出、临时分析、错误重试和中间决策。它是唯一按剩余容量增长、压缩或轮换的活动执行空间。

Result Layer 位于 Execution 生命周期之外。压缩执行区不拥有改写原始目标、有效约束、已验证结论与验收状态的权限。V0.4 否决了三种空间的固定百分比配额与动态借用机制，因为没有可靠依据支持固定比例，且借还状态会增加策略复杂度（EV-016、EV-020）。

### 4.2 容量与预算模型

候选预算模型按最终序列化请求核算。

```text
C_request_base = C_fixed_base + C_native_overhead
C_execution_available = C_effective - C_request_base - C_reserved
C_reserved = C_output_reserve + C_safety_margin
```

`C_fixed_base` 包含 Project Context、Task Work Context 与 Task Input Dialogue。`C_native_overhead` 包含 system、developer、工具定义、Provider wrapper，以及不能按引用共享且共同存在的原生 Thread/Dialogue 历史。同一对象若以引用复用，不重复计入。相同正文若同时出现在两个真实序列化位置，则两个位置都计入输入成本。`C_effective`、`C_reserved`、各空间占用与压缩阈值必须来自目标模型窗口、实际请求和 Provider usage。当前没有精确的逐区域 Tokenizer，UTF-8 bytes 或 bytes/4 只能作为粗略或保守代理（E03、E06，EV-004、EV-016）。

固定基座加原生固定开销超过安全容量时应安全停止并报告约束不足。仅压缩 Execution 无法满足容量时，同样不应静默裁剪任务目标、已验证结果或证据引用。容量算法和阈值仍为 `DESIGN_ONLY`。

### 4.3 压缩、持久化与恢复顺序

候选协议把压缩视为受约束的状态转换。

1. **冻结输入范围。** 捕获一致执行快照、Frozen Base digest、TaskDefinition revision、Result 引用版本和工具 frontier。
2. **处理在途工具组。** 等待或标记 in-flight 工具调用，保持 call/output 原子成对，阻止迟到输出越过快照边界。
3. **只生成执行摘要候选。** 摘要模型处理受控 Execution 材料，原始目标、约束、已验证结果、工具索引和证据引用由权威系统补齐。
4. **校验替换。** 检查目标与约束保持、引用可解析、工具配对、验证状态边界和未知项 fail-closed。
5. **持久化检查点。** EVT-R01 设计要求在每 Thread 的提交 fence 下先写带稳定 ID、commit marker、摘要及前序 revision/ordinal 的检查点 bundle，完成 flush 与 read-back。
6. **发布 live 状态。** 只有持久化验证成功且版本仍匹配时，才用校验证书发布新的活动投影。
7. **重建与继续。** 从权威 Task 与 Result 对象重新装配稳定内容，从检查点恢复当前执行位置、待办与证据引用。

失败时保留原执行现场并阻断后续安装。崩溃、超时、metadata 失败、SQLite 投影滞后、并发写者和旧读取器兼容都属于 EVT-R01 的待验证范围（E05，EV-013）。

### 4.4 缓存影响的条件判断

Frozen Base 提供稳定的语义边界和稳定的潜在前缀，前缀能否命中仍取决于消息位置、原生 Thread 变化、动态字段、工具定义顺序、Provider 实现与请求间隔。把 Round ID、时间戳或随机 ID 放入稳定前缀会改变前缀字节。固定字符串本身不能证明缓存命中。缓存收益必须通过 Provider 报告的缓存读取与未缓存输入验证（E03、E06，EV-004、EV-016）。

## 5. 组件职责、数据流与生命周期

以下六个名称构成本研究的逻辑职责模型。审计仓库只实现了其中一部分，且实现名称与边界不完全等同。映射关系属于本研究的架构综合，原始代码的模块归属以 EV-001、EV-015、EV-019 为准。

| 组件 | 核心职责 | 数据流与生命周期 | 当前实现状态 |
|---|---|---|---|
| Work Ledger | 记录权威工作事实、版本、事件与状态转换 | 接收执行事件与结果，追加记录，驱动 TaskWorkingState 投影，长期保留 | 外部 SQLite 追加事实、RoundResult、TaskWorkingState、TaskLocalMap 与审计链已部分实现 |
| Evidence Store | 保存验证材料、来源、哈希、验证边界与引用 | 接收测试、文件观察、用户确认与验证器输出，供结果与后续复用引用 | 证据元数据、文件版本与哈希已部分实现，独立内容寻址和签名存储未实现 |
| Artifact Ledger | 记录交付物、所属版本、来源步骤、状态与验收关系 | 从工具与构建流程登记文件与制品，绑定结果与证据，供交付检查 | 原型有文件版本与变更记录，完整交付物台账未实现 |
| Context Broker | 选择并装配当前请求所需的项目、任务、结果与执行引用 | 读取权威层，生成 P0–P4，按精确查询扩展，记录哈希与预算，随请求生命周期更新 | 外部原型已实现 P0–P4、`context_expand` 与字节代理预算 |
| Execution Manager | 管理 Round、工具与进程生命周期、检查点、中断恢复与清理 | 接收任务与上下文，启动执行，记录事件与进程，持久化检查点，正常关闭或故障恢复 | 外部 Round 与 S3-B 本地安全/恢复组件已部分实现，真实 Host 执行被阻断 |
| Codex Core Adapter | 在 Native 宿主中投影稳定上下文、接入工具与证据、强制请求和压缩合同 | 与宿主生命周期、Thread/Turn、模型请求、压缩、Rollout 和恢复路径交互 | `DESIGN_ONLY`，EVT-P01 至 EVT-P04、EVT-R01、EVT-R02 尚无实现 |

### 5.1 Work Ledger

**职责。** Work Ledger 是任务事实的追加式权威账本，记录目标版本、约束变更、Round 事件、结果、验证状态、验收状态、决策与冲突。它回答“发生了什么以及哪些版本有效”。

**数据流与生命周期。** Execution Manager 与验证流程提交事件。服务先在原子事务中提交幂等记录、事实、证据、审计项与待投影事件，再以独立、可幂等重试的阶段执行状态投影。事实保留原始历史，TaskWorkingState 形成可重放投影。项目完成后，任务事实仍可按引用审计。

**当前实现。** 外部原型已实现 SQLite WAL、追加事实、RoundResult、TaskWorkingState、TaskLocalMap、审计哈希链和失败重试。限制包括没有历史状态重建命令、没有 schema 迁移、没有外部签名或不可抵赖存储、没有原始工具流专表（E01、E02，EV-001、EV-024、EV-036）。

### 5.2 Evidence Store

**职责。** Evidence Store 保存证据内容或不可变引用、来源、形成时间、验证状态、验证环境、验证范围、哈希与关联对象。它支持结果验证、故障复现和后续证据复用。

**数据流与生命周期。** 工具执行、测试、文件观察和用户确认产生证据。写入时记录路径、版本、SHA-256、来源类型与边界。结果提交引用 evidence ID。Round 关闭后证据引用仍保留，后续 Task 可在权限允许时按摘要和版本复用。

**当前实现。** 原型已有证据表、OBSERVED/EVIDENCED/USER_CONFIRMED 来源类型、验证门槛、文件存在性与 SHA-256 检查。独立 Evidence Store 的内容寻址、保留策略、签名或依赖图尚未实现。证据有效性与增量验证属于 RH5 的待验证设计。

### 5.3 Artifact Ledger

**职责。** Artifact Ledger 跟踪最终和阶段性交付物，包括文件、报告、测试包、构建产物及其版本、哈希、来源步骤、依赖、验证与验收关系。它回答“交付了什么、由哪些事实和验证支持”。

**数据流与生命周期。** 工具写入或生成制品后登记版本。验证步骤绑定证据。RoundResult 与 TaskResult 引用制品 ID。文件变更时生成新版本并保留旧版本关系。最终交付检查依据验收标准核对完整性与可解析性。

**当前实现。** 原型通过 `changed_files`、文件版本、局部地图与结果证据引用支持部分追踪。完整的多制品台账、交付清单、保留策略和跨 Project 引用仍属设计。

### 5.4 Context Broker

**职责。** Context Broker 根据当前任务、阶段、预算与可见范围选择权威信息的切片，装配 AI 可读上下文，并按需扩展证据或文件正文。

**数据流与生命周期。** Round 启动时读取当前 Task、最新有效状态、相关结果和局部地图，默认装配 P0–P4。工具或模型通过精确查询取得 P5/P6 扩展项。每次装配保存快照引用、版本、内容哈希、代理预算和交付状态。Round 关闭后活动上下文清理，历史快照元数据保留。

**当前实现。** 外部原型已实现 P0–P4 默认装配、`context_expand`、候选文件身份、冲突标记、预算截断和快照审计。它只记录 `PREPARED` 与 MCP 返回层，无法证明模型实际请求收到全部内容，也没有模型 Tokenizer（E01、E02，EV-001、EV-023、EV-024）。

### 5.5 Execution Manager

**职责。** Execution Manager 管理一次 Round 的执行生命周期、租约与授权、工具与进程树、StageJournal、检查点、重试、取消、清理和恢复。它连接持久任务状态与真实运行时。

**数据流与生命周期。** 启动时取得冻结任务定义和上下文，创建受控执行根与运行标识。运行中把工具、进程、文件、证据和检查点写入账本。正常结束提交 RoundResult 并清理活动资源。中断时保留 journal 与归属证据，经 inspect/reconcile 决定 resume、finalize 或阻断。状态不确定时保留现场。

**当前实现。** 外部原型负责 Round 启动、结果提交、投影与关闭。S3-B 组件实现本地 preflight、授权门、Windows Job Object 监督、POSIX 进程组模拟、StageJournal 恢复锁、owned-root 递归检查、幂等 reconcile/resume 与回环 Mock Provider（E02、E04，EV-011、EV-014、EV-036）。真实 Codex Host 执行固定阻断，POSIX 真实运行未验证，不能作为现成隔离产品分发。

### 5.6 Codex Core Adapter

**职责。** Codex Core Adapter 在保留原生执行能力的前提下，把外部 Project/Task/Result 状态、Frozen Base、证据和策略接入宿主生命周期。它需要处理请求投影、范围可验证性、压缩入口覆盖、持久化安装与恢复对账。

**候选数据流。** 宿主开始 Task 时解析绑定并建立 Frozen Base digest。普通请求装配稳定基座和动态执行材料。压缩请求验证范围并排除受保护基座。安装替换前校验摘要和持久化回执。Resume/Fork 重建或核对绑定。工具结果通过适配层写入白名单账本。

**当前实现。** 该组件仍为 `DESIGN_ONLY`。固定源码审计表明，仅靠 MCP、Hooks、插件或 `additionalContext` 无法获得严格的 Task 范围与压缩输入隔离。候选补丁包括 EVT-P01 稳定投影、EVT-P02 required projection fail-closed、EVT-P03 Execution-only Compaction、EVT-P04 可信 TaskModeBinding、EVT-R01 持久化一致性修复和 EVT-R02 Resume/Fork 重建（E03、E05，EV-004、EV-012、EV-013）。

## 6. 端到端数据流

```mermaid
flowchart TD
    PR["Project Layer state"] --> CB["Context Broker selects Project slice"]
    TK["Task Layer definition"] --> FB["Frozen Base with versions and digests"]
    CB --> FB
    FB --> EM["Execution Manager starts Round"]
    EM --> CA["Codex Core Adapter / native runtime"]
    CA --> EX["Elastic Execution Context"]
    EX --> WL["Work Ledger"]
    EX --> EV["Evidence Store"]
    EX --> AL["Artifact Ledger"]
    WL --> VR["Validation and Result aggregation"]
    EV --> VR
    AL --> VR
    VR --> RS["Result Layer"]
    VR --> TK
    RS --> GA{"Final and accepted?"}
    GA -- "Yes" --> PR
    GA -- "No" --> EM
    EM --> CB
```

端到端数据流按以下顺序运行。

1. Project Layer 提供当前任务相关切片。Task Layer 提供目标、约束、验收和输入引用。
2. Context Broker 形成 Task 版本的 Frozen Base，外层记录版本和 digest。
3. Execution Manager 开始 Round，将动态执行材料放入 Elastic Execution Context。
4. Native runtime 或经批准的 Core Adapter 执行工具。工具事实、证据与制品分别进入三个账本。
5. 验证流程检查文件、测试、约束与工具配对，形成 RoundResult 和交付物状态。
6. Work Ledger 投影 TaskWorkingState，Result Layer 保存权威成果，Context Broker 为下一 Round 重新装配必要摘要和引用。
7. 只有最终任务成果满足完成门槛并取得允许的验收状态，才评估是否沉淀到 Project Layer。

图中的账本、Context Broker、Execution Manager 与 Core Adapter 分别处于不同实现成熟度。该图表达设计职责与数据依赖，不代表各节点已经作为 Core 模块连通。

## 7. 关闭、中断、恢复与失败语义

| 场景 | 期望行为 | 当前状态 |
|---|---|---|
| Round 正常关闭 | 保存 RoundResult 与检查点，活动上下文逻辑清理，持久对象保留 | 外部原型已实现并本地测试（E01、E02） |
| 结果提交后投影失败 | 保留已提交事实，不重复执行，幂等重试投影 | 外部原型已实现并测试 |
| RoundContext 清理失败 | 不关闭 Round，重试成功后再清理 | 外部原型已实现并测试 |
| 进程中断或 journal 尾行损坏 | inspect 只读检查，reconcile 幂等对账，resume 保留封存字节并跳过完成阶段 | S3-B 本地组件已测试（E04） |
| 存在未知嵌套条目或副作用未知阶段 | 阻断自动清理或重跑，保留现场 | S3-B 组件已测试 |
| 压缩持久化失败或部分写入 | 不发布新 live 状态，区分未写与不确定结果，回读对账 | EVT-R01 `DESIGN_ONLY`（E05） |
| Resume/Fork 后上下文重建 | 校验 Task、Frozen Base、版本与证据引用，再进入下一 Turn | EVT-R02/P02 设计范围，未实现 |
| 目标或关键约束变更 | 保存显式 TaskChangeEvent 与新版本，保留旧快照和结果 | Task 层设计，完整版本化接口待实现 |
| 无法证明一致或归属 | 保持暂停，报告诊断，等待人工确认或对账 | 原则已定义，Core 路径未实现 |

## 8. 增量接入原则与原生能力保留

研究对象是增量接入长程任务治理能力。模型采样、工具执行、文件工具、MCP、原生压缩算法、Rollout、ThreadStore、Resume/Fork 与项目级业务治理可保持原生分工。外部适配层适合承载 Project/Task/Result、增量状态、证据索引、上下文装配、观测和对账。只有在必须获得严格范围、请求前 fail-closed、压缩输入隔离或可靠提交等不变量时，才提出窄 Core 合同。

候选演进路径如下。

1. **POC-0 纯适配层。** 使用隔离 App Server、本地 Mock Provider、外部 WorkStore 与观测，不修改 Core。当前准备阶段因安全前置与真实 Host 前提保持未运行，S3-B 已完成部分安全前置修复（E04）。
2. **EVT-P01 投影 POC。** 复用 ExtensionRegistry 与 WorldState section，验证稳定投影、revision diff、重装与 digest。它属于首个 Core 侧 POC，不能单独宣称 Enhanced Mode 或严格压缩隔离。
3. **EVT-P02 必需投影合同。** 在请求前验证绑定、revision、hash、顺序与完整性，在缺失或不一致时 fail-closed。
4. **EVT-P03 严格压缩范围。** 覆盖同步、异步、远端、手动、Token Reset、超窗与恢复入口，确保受保护基座不被摘要输入和替换覆盖。
5. **EVT-R01 一致提交。** 对检查点采用 prepare-durable-publish 与读取门，解决 live 状态先于持久化的风险。
6. **EVT-P04 与 EVT-R02。** 仅在同 Thread 多 Task、不可信客户端或 persistent additional context 路线需要时进入，并继续保持默认关闭。

所有候选均要求 feature/config 默认关闭、Native Thread 无绑定、数据字段可选、独立回滚和按宿主分别验证。当前没有 Core 补丁、隔离构建或真实宿主运行证据（E03、E05，EV-012、EV-013）。

## 9. 尚未实现的部分

- Core 原生区域字段、请求投影合同、Execution-only Compaction、可靠检查点提交及 Resume/Fork 重建。
- `FrozenBaseSnapshot`、`TaskInputRecord`、完整 `ExecutionCheckpoint` 与正式 `TaskResult` 聚合。
- 独立内容寻址 Evidence Store、完整 Artifact Ledger、依赖图与增量验证运行时。
- 精确逐区域 Tokenizer、Provider usage 分区归因、缓存前缀变更诊断与真实成本归因。
- Core 与 WorkStore 的跨存储事务、版本冲突处理、失败对账与历史重建命令。
- 真实 Host 级插件加载、Hook Trust、Thread/Turn 请求捕获、压缩替换与恢复验证。
- 长程任务中的真实完成率、恢复准确率、重复劳动与累计成本数据。
