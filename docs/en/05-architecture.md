# 05 Architecture Proposal

**Status** Integrated explanation of the formal baseline, candidate architecture, external prototype implementation, and unimplemented boundaries.  
**Version** 0.1.0.  
**Evidence cutoff** 2026-12-20 (Asia/Shanghai).

This chapter uses the V0.3.1 three-layer architecture, three context spaces, and V0.4-DRAFT Frozen Base + Elastic Execution as the design baseline while stating the current implementation level of every external prototype component. Evidence comes from [E01 Local Acceptance](../../evidence/en/E01-acceptance-experiment.md), [E02 Current Offline Tests](../../evidence/en/E02-test-baseline.md), [E03 Core Source Audit](../../evidence/en/E03-core-source-audit.md), [E04 S3-B Safety Boundary](../../evidence/en/E04-s3b-safety-boundary.md), [E05 Compaction Consistency Risk](../../evidence/en/E05-compaction-consistency-risk.md), and [E06 Quantitative Gap](../../evidence/en/E06-quantitative-gap.md). Full provenance is in [Source Inventory](../../research/en/00_SOURCE_INVENTORY.md), [Evidence Index](../../research/en/00_EVIDENCE_INDEX.md), [Research Timeline](../../research/en/00_RESEARCH_TIMELINE.md), and [Status Matrix](../../research/en/00_STATUS_MATRIX.md). Upstream basis includes EV-001, EV-013, EV-015, EV-016, EV-017, EV-019, EV-023, and EV-024.

> **Implementation-status statement.** An external WorkStore/MCP prototype exists and is covered by local tests. Core-native semantics for Project, Task, Round, and Result, enforced Frozen Base behavior, strict Execution-only Compaction, reliable cross-store commit, an evidence-reuse runtime, and row-level configuration overlay remain designs or research proposals. Component names and data flows in this chapter describe responsibility models and candidate contracts. They do not mean those capabilities are already part of Codex.

## 1. Current State and Architectural Boundary

| Scope | Current evidence-backed state | Corresponding implementation or design | Evidence |
|---|---|---|---|
| External task lifecycle | Implemented and locally tested | External SQLite WorkStore, lifecycle service, and MCP tools | EV-001, EV-023, EV-024, EV-036 |
| External context assembly | Implemented and locally tested | P0-P4 default assembly, on-demand `context_expand`, byte-proxy budget | EV-001, EV-023, EV-024 |
| Windows local safety and recovery components | Implemented, unit-tested, smoke-tested, and runtime-verified for the Windows process tree | Job Object, StageJournal, owned-root, loopback Mock Provider | EV-011, EV-014, E04 |
| V0.3.1 three layers and three spaces | Formal design baseline | Project/Task/Result layers and three context spaces | EV-015 |
| Frozen Base + Elastic Execution | Candidate design, `DESIGN_ONLY` | Fixed input base, elastic execution space, checkpoint and recovery protocol | EV-007, EV-016, EV-017, EV-020 |
| Core region isolation and compaction repair | Source risk audited, patches unimplemented | EVT-P01 through EVT-P04, EVT-R01, EVT-R02 | EV-004, EV-012, EV-013, E03, E05 |
| Real Codex Host isolation and model requests | Unverified or blocked by precondition | S3-A A-G and real long-horizon experiments have not run | EV-010, EV-011, E04, E06 |

## 2. Two Orthogonal Structures

### 2.1 Three Architecture Layers

Architecture layers answer where authoritative data resides. The three layers are Project Layer, Task Layer, and Result Layer. Round is an execution grouping in Task Layer and does not form a fourth architecture layer.

| Layer | Authoritative content | Lifecycle | Main writers | Completion or sedimentation condition |
|---|---|---|---|---|
| Project Layer | Project goals, long-term constraints, confirmed decisions, milestones, cross-task experience, task dependencies, and verified project summaries | Persists across the Project | Confirmed results and project-governance events | Task completion does not automatically complete the Project |
| Task Layer | Original goal, effective requirements and constraints, input references, acceptance criteria, status, progress, current Round, result references, unresolved items, and change records | Persists across multiple Rounds | Task creation, explicit user changes, validated result projection | Technical verification and acceptance criteria are met, with an allowed acceptance status |
| Result Layer | Stage results, final TaskResult, deliverables, reports, tests, evidence, verification and acceptance records, versions, and content hashes | Independent of the Execution lifecycle | Verified results and delivery records | Authoritative artifacts and evidence remain durable and referenceable by later Tasks |

The formal baseline separates management layers from runtime context. Result Layer is an artifact-management layer and has no separate Result Context Space. Execution Context Space is a runtime space and does not form a fourth layer. Codex-native Dialogue/Thread history is managed by Codex and is not defined as a fourth EvolveTask context space (EV-015).

### 2.2 Three Runtime Context Spaces

| Context space | Content visible to the model | Authoritative source | Change and compaction policy |
|---|---|---|---|
| Project Context Space | Project goals, constraints, decisions, result references, and environment references needed by the current Task | Selective projection from Project Layer | Versioned per Task and relevance-controlled; rebuilt only on explicit Task-version changes and not rewritten by in-task execution compaction |
| Task Work Context Space | What the current task must do, its limits, confirmed outcomes, and acceptance basis | Task Layer plus Result Layer summary references | Versioned per Task, stable, and protected from raw tool-output pollution |
| Execution Context Space | Tool calls and outputs, file reads and writes, commands, tests, temporary analysis, error retries, current position, and pending actions | Current Round execution process and checkpoints | May grow, compact, rebuild, and rotate |

**Codex-native Dialogue/Thread** is held by Codex, can span many Tasks, and can be compacted by native mechanisms. **Task Input Dialogue** is the selected or normalized set of input messages actually adopted at Task start, frozen together with source references and hashes in Task Layer. Task Input Dialogue is part of Frozen Base and is not a fourth context space (EV-015, EV-016).

### 2.3 Object-to-Space Mapping

| Object | Structure | Current prototype state |
|---|---|---|
| ProjectState | Project Layer | Prototype has Project metadata. Full versioned ProjectState still needs extension |
| TaskDefinition | Task Layer | Prototype has task goal, constraints, and acceptance criteria. Structured versioned definition still needs extension |
| TaskWorkingState | Task Layer | Versioned projection is implemented in the external prototype |
| Round | Execution grouping in Task Layer | External prototype implements start, result submission, state projection, and close |
| RoundResult | Stage-result carrier for Result Layer | External prototype implements verification status, user acceptance, and evidence references |
| TaskResult | Final task outcome for Result Layer | Formal design object. Independent `TaskResult` aggregation still needs to be added |
| Evidence | Verification material for Result Layer | Evidence metadata, file references, and hashes exist |
| Deliverable | Deliverable index for Result Layer | Prototype has changed files and version information. Full deliverable ledger still needs extension |
| ExecutionCheckpoint | Execution recovery object | StageJournal and partial Round checkpoints exist. Structured ExecutionCheckpoint remains a design |

## 3. Lifecycles of Project, Task, Round, and Result

### 3.1 Normal Lifecycle

1. **Create Project.** Store project goals, constraints, ownership, and governance rules. Long-term state advances through confirmed outcomes.
2. **Create Task.** Store the original goal, effective constraints, selected inputs, acceptance criteria, and initial version. Explicit events produce new versions when goals change, while the original snapshot remains preserved.
3. **Start Round.** Select the already-frozen Task-versioned goal and inputs for one execution unit and assemble minimal context. A Round does not independently refreeze the Task; only an explicit Task-definition change event creates a new Frozen Base version. Closing a Round clears only active work context. Durable Task and Result objects remain.
4. **Execute and record.** Tool calls, commands, file reads and writes, tests, errors, and temporary decisions enter Execution Context and the relevant Work Ledger, Evidence Store, and Artifact Ledger.
5. **Submit result.** The outcome, file versions, evidence references, verification status, user-acceptance status, unresolved items, and state update form a `RoundResult`.
6. **Project and close.** Committed facts project into `TaskWorkingState` and `TaskLocalMap`. Projection failure preserves committed facts and supports idempotent retry. Closing the Round logically clears active context.
7. **Complete Task.** Technical verification, acceptance criteria, and user acceptance are evaluated separately. A final result forms only after completion gates pass.
8. **Sediment into Project.** Only confirmed outcomes with long-term value enter Project Layer. The project summary preserves references to the full TaskResult and Evidence.

### 3.2 State Machines and Prototype Mapping

- **Project statuses** are `ACTIVE`, `PAUSED`, `COMPLETED`, and `ARCHIVED`.
- **Task statuses** are `PENDING`, `IN_PROGRESS`, `BLOCKED`, `COMPLETED`, and `ABANDONED`.
- **Round statuses** are `ASSEMBLING`, `READY`, `EXECUTING`, `RESULT_COMMITTED`, `STATE_UPDATE_FAILED`, `STATE_UPDATED`, `PROJECT_UPDATED`, and `CLOSED`.
- **Result verification statuses** are `UNVERIFIED`, `PARTIALLY_VERIFIED`, `VERIFIED`, `REJECTED`, and `CONFLICTED`.
- **User acceptance statuses** are `ACCEPTED`, `REJECTED`, `PENDING`, and `NOT_REQUIRED`.

These enumerations and stage projections come from the external prototype implementation and local tests (E01, E02, EV-001, EV-023, EV-024). They show that the external WorkStore can store and project state. How Core-native requests consume these objects, how cross-store atomicity is achieved, and how the complete `TaskResult` is formed remain unverified (E03, E05, EV-004, EV-013, EV-019).

### 3.3 Irreversible Result Constraints

Results have a lifecycle independent of Execution. Round closure or compaction of Execution should not erase verified outcomes. Verification status and user-acceptance status are recorded separately. `VERIFIED` means technical evidence meets the gate. `ACCEPTED` requires user-confirmation evidence. Model-generated natural-language summaries are derived content awaiting validation and cannot automatically become Verified conclusions or Final TaskResult.

## 4. Frozen Base and Elastic Execution

### 4.1 Definition and Composition

```text
Frozen Base =
    Project Context Space
  + Task Work Context Space
  + Task Input Dialogue
```

During a Task, Frozen Base binds the ProjectState version, TaskDefinition version, TaskInputRecord, constituent bytes, and digests. If a goal or major constraint changes during execution, the system records an explicit change event and creates a new version.

Elastic Execution Context absorbs execution-scale variation. It contains tool calls and outputs, file reads, command results, test output, temporary analysis, error retries, and intermediate decisions. It is the only active execution space that grows, compacts, or rotates within remaining capacity.

Result Layer sits outside the Execution lifecycle. Compaction of the execution region has no authority to rewrite the original goal, effective constraints, verified conclusions, or acceptance state. The V0.4 draft rejects fixed percentage quotas and dynamic borrowing among the three spaces because no reliable basis supports fixed proportions and borrow/return state adds policy complexity (EV-016, EV-020).

### 4.2 Capacity and Budget Model

The candidate budget model accounts for the final serialized request.

```text
C_request_base = C_fixed_base + C_native_overhead
C_execution_available = C_effective - C_request_base - C_reserved
C_reserved = C_output_reserve + C_safety_margin
```

`C_fixed_base` includes Project Context, Task Work Context, and Task Input Dialogue. `C_native_overhead` includes system, developer, tool definitions, provider wrapper, and any coexisting native Thread/Dialogue history that cannot be shared by reference. An object reused by reference is not counted twice. Identical text serialized at two real positions is counted at both positions as input cost. `C_effective`, `C_reserved`, per-space occupancy, and compaction thresholds must come from the target model window, actual requests, and provider usage. No exact per-region tokenizer exists in the audited material. UTF-8 bytes or bytes/4 remain rough or conservative proxies (E03, E06, EV-004, EV-016).

If Frozen Base plus native fixed overhead exceeds the safe capacity, execution should stop safely and report an insufficient-constraint condition. If compacting Execution alone still cannot satisfy capacity, the system should not silently truncate task goals, verified outcomes, or evidence references. The capacity algorithm and thresholds remain `DESIGN_ONLY`.

### 4.3 Compaction, Persistence, and Recovery Sequence

The candidate protocol treats compaction as a constrained state transition.

1. **Freeze input scope.** Capture a consistent execution snapshot, Frozen Base digest, TaskDefinition revision, Result reference versions, and tool frontier.
2. **Handle in-flight tool groups.** Wait for or mark in-flight tool calls, preserve call/output atomic pairs, and prevent late output from crossing the snapshot boundary.
3. **Generate only an execution-summary candidate.** The summary model processes controlled Execution material. The authoritative system supplies original goals, constraints, verified results, tool indexes, and evidence references.
4. **Validate the replacement.** Check goal and constraint retention, resolvable references, tool pairing, verification-status boundaries, and fail-closed handling for unknown items.
5. **Persist the checkpoint.** EVT-R01 proposes writing a checkpoint bundle with stable IDs, a commit marker, checksum, and predecessor revision/ordinal under a per-Thread commit fence, then flushing and reading back.
6. **Publish live state.** Only after durable verification succeeds and versions still match may a validated certificate publish the new active projection.
7. **Rebuild and continue.** Reassemble stable content from authoritative Task and Result objects, then restore execution position, pending actions, and evidence references from the checkpoint.

On failure, the system preserves the original execution state and blocks later installation. Crashes, timeouts, metadata failures, lagging SQLite projections, concurrent writers, and old-reader compatibility all remain within EVT-R01's unverified scope (E05, EV-013).

### 4.4 Conditional View of Cache Effects

Frozen Base provides a stable semantic boundary and a potentially stable prefix. Whether a prefix hits still depends on message position, native Thread changes, dynamic fields, tool-definition order, provider implementation, and request interval. Placing Round IDs, timestamps, or random IDs in the stable prefix changes prefix bytes. A fixed string cannot prove a cache hit. Cache benefits must be demonstrated with provider-reported cached input and uncached input (E03, E06, EV-004, EV-016).

## 5. Component Responsibilities, Data Flows, and Lifecycles

The following six names form this study's logical responsibility model. The audited repository implements only part of that model, and implementation names do not exactly match these boundaries. The mapping is an architectural synthesis. Original code-module ownership follows EV-001, EV-015, and EV-019.

| Component | Core responsibility | Data flow and lifecycle | Current implementation state |
|---|---|---|---|
| Work Ledger | Record authoritative work facts, versions, events, and state transitions | Receives execution events and results, appends records, drives TaskWorkingState projection, and remains durable | Partially implemented by external SQLite append-only facts, RoundResult, TaskWorkingState, TaskLocalMap, and audit chain |
| Evidence Store | Store verification material, provenance, hashes, verification scope, and references | Receives tests, file observations, user confirmation, and validator output for result and reuse references | Partial evidence metadata, file versions, and hashes. Independent content-addressed and signed storage is absent |
| Artifact Ledger | Record deliverables, their versions, source steps, status, and acceptance relationships | Registers files and artifacts from tools and build flows, binds results and evidence, and supports delivery checks | Prototype has file versions and change records. A complete deliverable ledger is absent |
| Context Broker | Select and assemble project, task, result, and execution references needed by the current request | Reads authoritative layers, generates P0-P4, expands by precise query, records hashes and budget, and updates per request | External prototype implements P0-P4, `context_expand`, and byte-proxy budgeting |
| Execution Manager | Manage Round, tool and process lifecycle, checkpoints, interruption recovery, and cleanup | Receives task and context, starts execution, records events and processes, persists checkpoints, and closes or recovers | External Round plus S3-B local safety/recovery components are partly implemented. Real Host execution is blocked |
| Codex Core Adapter | Project stable context in the native host, connect tools and evidence, and enforce request and compaction contracts | Interacts with host lifecycle, Thread/Turn, model requests, compaction, Rollout, and recovery paths | `DESIGN_ONLY`. EVT-P01 through EVT-P04, EVT-R01, and EVT-R02 have no implementation |

### 5.1 Work Ledger

**Responsibility.** Work Ledger is the append-only authoritative ledger of task facts, recording goal versions, constraint changes, Round events, results, verification status, acceptance status, decisions, and conflicts. It answers what happened and which versions are effective.

**Data flow and lifecycle.** Execution Manager and validation flows submit events. The service atomically commits the idempotency record, facts, evidence, audit entry, and pending projection event; it then performs state projection as a separate idempotently retryable phase. Facts preserve raw history, while TaskWorkingState forms a replayable projection. After the project completes, task facts remain auditable by reference.

**Current implementation.** The external prototype implements SQLite WAL, append-only facts, RoundResult, TaskWorkingState, TaskLocalMap, an audit hash chain, and failure retries. Limits include no explicit state-reconstruction-from-history command, no schema migration, no external signature or non-repudiable storage, and no dedicated raw tool-stream table (E01, E02, EV-001, EV-024, EV-036).

### 5.2 Evidence Store

**Responsibility.** Evidence Store holds evidence content or immutable references, provenance, formation time, verification status, verification environment, verification scope, hashes, and associated objects. It supports result verification, failure reproduction, and later evidence reuse.

**Data flow and lifecycle.** Tool execution, tests, file observations, and user confirmation produce evidence. At write time, the system records path, version, SHA-256, source type, and scope. Result submission references evidence IDs. Evidence references remain after Round closure, and later Tasks may reuse them by digest and version where permitted.

**Current implementation.** The prototype has an evidence table, OBSERVED/EVIDENCED/USER_CONFIRMED source types, verification gates, file existence checks, and SHA-256 checks. Content addressing, retention policy, signing, and dependency graphs for a separate Evidence Store remain unimplemented. Evidence validity and incremental validation are pending RH5 design and testing.

### 5.3 Artifact Ledger

**Responsibility.** Artifact Ledger tracks final and stage deliverables, including files, reports, test bundles, build outputs, their versions, hashes, source steps, dependencies, verification, and acceptance relationships. It answers what was delivered and which facts and validations support it.

**Data flow and lifecycle.** Tools register a version after writing or generating an artifact. Validation steps bind evidence. RoundResult and TaskResult reference artifact IDs. When a file changes, a new version is created with a preserved relationship to the prior version. Final delivery checks assess completeness and resolvability against acceptance criteria.

**Current implementation.** The prototype supports partial tracking through `changed_files`, file versions, local map, and result-evidence references. A complete multi-artifact ledger, delivery manifest, retention policy, and cross-Project references remain design work.

### 5.4 Context Broker

**Responsibility.** Context Broker selects slices of authoritative information according to the current task, stage, budget, and visibility scope, assembles AI-readable context, and expands evidence or file contents on demand.

**Data flow and lifecycle.** At Round start it reads the current Task, latest effective state, relevant results, and local map, then assembles P0-P4 by default. Tools or models obtain P5/P6 expansion items through precise queries. Each assembly stores snapshot references, versions, content hashes, proxy budget, and delivery status. After Round closure active context is cleared, while historic snapshot metadata remains.

**Current implementation.** The external prototype implements P0-P4 default assembly, `context_expand`, candidate file identity, conflict markers, budget truncation, and snapshot auditing. It records only `PREPARED` and MCP-return layers, cannot prove the model request received all content, and has no model tokenizer (E01, E02, EV-001, EV-023, EV-024).

### 5.5 Execution Manager

**Responsibility.** Execution Manager manages one Round's execution lifecycle, leases and authorization, tools and process trees, StageJournal, checkpoints, retries, cancellation, cleanup, and recovery. It connects durable task state with real execution.

**Data flow and lifecycle.** At start it obtains the frozen task definition and context and creates a controlled execution root and run identity. During execution it writes tools, processes, files, evidence, and checkpoints to the ledgers. Normal completion submits RoundResult and cleans active resources. On interruption it preserves journal and ownership evidence, then uses inspect/reconcile to decide resume, finalize, or block. Uncertain state preserves the scene.

**Current implementation.** The external prototype handles Round start, result submission, projection, and close. S3-B components implement local preflight, authorization gates, Windows Job Object supervision, POSIX process-group simulation, StageJournal recovery locks, recursive owned-root inspection, idempotent reconcile/resume, and loopback Mock Provider (E02, E04, EV-011, EV-014, EV-036). Real Codex Host execution is fixed-blocked, POSIX real runtime remains unverified, and this is not a ready-to-use isolation product.

### 5.6 Codex Core Adapter

**Responsibility.** Codex Core Adapter links external Project/Task/Result state, Frozen Base, evidence, and policy to the host lifecycle while preserving native execution. It must handle request projection, verifiable scope, coverage of compaction entry points, durable installation, and recovery reconciliation.

**Candidate data flow.** When the host starts a Task, it resolves the binding and establishes a Frozen Base digest. Ordinary requests assemble the stable base and dynamic execution material. Compaction requests validate scope and exclude the protected base. Before installing a replacement it verifies digests and persistence receipts. Resume/Fork reconstructs or verifies the binding. Tool results enter allowlisted ledgers through the adapter.

**Current implementation.** The component remains `DESIGN_ONLY`. The pinned-source audit shows that MCP, Hooks, plugins, or `additionalContext` alone cannot provide strict Task scope or compaction-input isolation. Candidate patches include EVT-P01 stable projection, EVT-P02 required-projection fail-closed behavior, EVT-P03 Execution-only Compaction, EVT-P04 trusted TaskModeBinding, EVT-R01 persistence consistency repair, and EVT-R02 Resume/Fork reconstruction (E03, E05, EV-004, EV-012, EV-013).

## 6. End-to-End Data Flow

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

The end-to-end data flow proceeds as follows.

1. Project Layer provides the slice relevant to the current task. Task Layer provides goals, constraints, acceptance criteria, and input references.
2. Context Broker forms the task-versioned Frozen Base, with versions and an outer digest.
3. Execution Manager starts a Round and places dynamic execution material in Elastic Execution Context.
4. Native runtime or an approved Core Adapter executes tools. Tool facts, evidence, and artifacts enter the three ledgers.
5. Validation checks files, tests, constraints, and tool pairing, then forms RoundResult and deliverable status.
6. Work Ledger projects TaskWorkingState, Result Layer preserves authoritative outcomes, and Context Broker reassembles required summaries and references for the next Round.
7. Only when the final task outcome satisfies completion gates and an allowed acceptance status is reached does the system evaluate promotion to Project Layer.

The ledgers, Context Broker, Execution Manager, and Core Adapter in this figure have different implementation maturity. The diagram expresses design responsibilities and data dependencies and does not imply that these nodes are already connected as Core modules.

## 7. Closure, Interruption, Recovery, and Failure Semantics

| Scenario | Expected behavior | Current state |
|---|---|---|
| Normal Round closure | Persist RoundResult and checkpoint, logically clear active context, retain durable objects | External prototype implements and locally tests this (E01, E02) |
| Projection failure after result commit | Preserve committed fact, avoid duplicate execution, idempotently retry projection | External prototype implements and tests this |
| RoundContext clear failure | Do not close Round. Clear after retry succeeds | External prototype implements and tests this |
| Process interruption or torn journal tail | Read-only inspect, idempotent reconcile, resume preserves sealed bytes and skips completed stages | S3-B local components tested (E04) |
| Unknown nested entries or unknown side-effect stage | Block automatic cleanup or rerun and preserve the scene | S3-B components tested |
| Compaction persistence failure or partial write | Do not publish new live state. Distinguish not-written from indeterminate and reconcile by read-back | EVT-R01 `DESIGN_ONLY` (E05) |
| Context reconstruction after Resume/Fork | Validate Task, Frozen Base, versions, and evidence references before the next Turn | EVT-R02/P02 design scope, unimplemented |
| Goal or critical-constraint change | Persist explicit TaskChangeEvent and new version while preserving old snapshot and result | Task-layer design. Full versioned interface still needed |
| Consistency or ownership cannot be proved | Keep paused, report diagnosis, await human confirmation or reconciliation | Principle defined, Core path unimplemented |

## 8. Incremental Adoption and Preservation of Native Capabilities

This research targets incremental long-horizon task governance. Model sampling, tool execution, file tools, MCP, native compaction algorithms, Rollout, ThreadStore, Resume/Fork, and project-level business governance can retain native responsibilities. An external adapter layer can carry Project/Task/Result, incremental state, evidence indexes, context assembly, observation, and reconciliation. Narrow Core contracts are proposed only where invariants such as strict scope, pre-request fail-closed behavior, compaction-input isolation, or reliable commit are required.

The candidate progression is as follows.

1. **POC-0 adapter-only.** Use an isolated App Server, local Mock Provider, external WorkStore, and observation without modifying Core. Current preparation remains unrun because of safety preconditions and real-Host prerequisites. S3-B has implemented part of the safety prerequisite (E04).
2. **EVT-P01 projection POC.** Reuse ExtensionRegistry and WorldState sections to validate stable projection, revision diff, reinstallation, and digests. It is the first Core-side POC and cannot alone claim Enhanced Mode or strict compaction isolation.
3. **EVT-P02 required-projection contract.** Validate binding, revision, hash, order, and completeness before requests, and fail closed on absence or mismatch.
4. **EVT-P03 strict compaction scope.** Cover synchronous, asynchronous, remote, manual, Token Reset, context-window overflow, and recovery entry points, ensuring the protected base is excluded from summary input and replacement.
5. **EVT-R01 consistent commit.** Apply prepare-durable-publish and reader gates to checkpoints, addressing the risk of publishing live state before durability.
6. **EVT-P04 and EVT-R02.** Enter only if multi-Task-per-Thread, untrusted clients, or persistent additional context require them, while remaining default-off.

Every candidate requires default-off features/config, no binding on Native Threads, optional data fields, independent rollback, and per-host validation. No Core patch, isolated build, or real-host run evidence exists (E03, E05, EV-012, EV-013).

## 9. What Remains Unimplemented

- Core-native region fields, request-projection contracts, Execution-only Compaction, reliable checkpoint commit, and Resume/Fork reconstruction.
- `FrozenBaseSnapshot`, `TaskInputRecord`, complete `ExecutionCheckpoint`, and formal `TaskResult` aggregation.
- Separate content-addressed Evidence Store, complete Artifact Ledger, dependency graph, and incremental-validation runtime.
- Exact per-region tokenizer, provider-usage partition attribution, cache-prefix change diagnosis, and real cost attribution.
- Cross-store transactions between Core and WorkStore, version-conflict handling, failure reconciliation, and a history-reconstruction command.
- Real host plugin loading, Hook Trust, Thread/Turn request capture, compaction replacement, and recovery validation.
- Real completion rate, recovery accuracy, repeated-work, and cumulative-cost data for long-horizon tasks.
