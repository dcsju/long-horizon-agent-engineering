# 08 — Limitations and Open Questions

> **Status** — Evidence-bound limitations, not a deployment or production-readiness assessment  
> **Evidence cutoff** — 2026-12-20 (Asia/Shanghai)  
> **Relationship to OpenAI** — Independent research. It is not an OpenAI or Codex official project, was not commissioned as an official audit, and has not been reviewed, approved, or endorsed by OpenAI.

## 8.1 Scope and claim boundaries

This release synthesizes a private research corpus whose evidence was formed on 2026-12-19 and 2026-12-20. The primary source-level anchor is tag `rust-v0.171.0-alpha.13.2`, commit `ad9d659a8491fc5169a00dcf7b7e6ca8a87adf69`. The evidence contains a pinned-source audit, local external WorkStore/MCP tests, local safety-executor components, design proposals, and historical manifests. It contains neither a completed native Core implementation nor a real long-horizon model experiment ([E03](../../evidence/en/E03-core-source-audit.md), [E06](../../evidence/en/E06-quantitative-gap.md)).

Statements in this repository use separate evidence labels such as `IMPLEMENTED`, `UNIT_TESTED`, `SMOKE_TESTED`, `RUNTIME_VERIFIED`, `SOURCE_VERIFIED`, `OBSERVED`, `DESIGN_ONLY`, `UNVERIFIED`, and `BLOCKED_BY_PRECONDITION`. They are scoped to the environment and artifact that produced them. A passing local test is not evidence of production safety, and a source-level finding is not evidence of runtime impact. The authoritative summaries are [00_STATUS_MATRIX.md](../../research/en/00_STATUS_MATRIX.md) and [00_EVIDENCE_INDEX.md](../../research/en/00_EVIDENCE_INDEX.md).

## 8.2 No completed Core integration or executable patch

No Codex Core source file or installed Codex configuration was modified for this research. At audit time, the documented build host lacked Rust/Cargo/MSVC/SDK components and a ready offline dependency cache, so no `cargo fetch`, `cargo check`, `cargo build`, or Core proof of concept was run ([E03](../../evidence/en/E03-core-source-audit.md), [EV-003](../../research/en/00_EVIDENCE_INDEX.md), [EV-012](../../research/en/00_EVIDENCE_INDEX.md)).

The source-level proposals `EVT-P01`, `EVT-P02`, `EVT-P03`, `EVT-P04`, `EVT-R01`, and `EVT-R02` remain `DESIGN_ONLY`. No executable implementation was found for `FrozenBaseSnapshot`, `TaskModeBinding`, `CompactionScopePolicy`, `CompactedCheckpointBundle`, or `EnhancementOverlay` ([EV-012](../../research/en/00_EVIDENCE_INDEX.md), [EV-013](../../research/en/00_EVIDENCE_INDEX.md), [EV-016](../../research/en/00_EVIDENCE_INDEX.md), [EV-018](../../research/en/00_EVIDENCE_INDEX.md)). The planned first Core-side proof of concept, `EVT-P01`, has not begun. Consequently, this repository cannot support claims that native region isolation, fixed-prefix enforcement, atomic context reset, durable checkpoint installation, or fail-closed scope enforcement is present in Codex.

The installed desktop binary reported the same product-version string as the pinned source, and local metadata similarity was observed. That evidence does not establish bit-for-bit build equivalence with the pinned commit, nor does it prove that a future or differently packaged desktop binary embeds the same behavior ([E03](../../evidence/en/E03-core-source-audit.md), [EV-003](../../research/en/00_EVIDENCE_INDEX.md)).

## 8.3 Local prototypes, tests, and mechanisms not proven end to end

| Mechanism | Actual evidence-backed status | Missing end-to-end proof |
|---|---|---|
| External WorkStore, Context Broker, MCP adapter | Implemented externally with local SQLite facts, projections, idempotency, and 10 MCP tools | Native Core request assembly, model-visible delivery, schema migration, and production concurrency |
| Local two-round MCP acceptance | `v01c` passed on one local stdio MCP process. The earlier `v01` assertion failure is retained | Real Codex desktop Thread/Turn, real model request, and cost or cache effect |
| Current offline regression | Node.js v26.14.0 on Windows x64 produced a full-suite result of 109/109 and an S3-B-focused result of 88/88, with zero failures and zero Node-reported skips | Real host loading, POSIX runtime, and production readiness (`E02`) |
| V0.3.1 layers/spaces and V0.4 Frozen Base + Elastic Execution | Architecture designs only. Three layers and three spaces are a terminology baseline. Thresholds, durability, and compaction quality are unmeasured | Implemented runtime, enforced invariants, and empirical evaluation |
| S3-A Native/Enhanced scenarios A–G | Definitions only, not executed. Scenario G remains `BLOCKED_BY_PRECONDITION` because an independent EnhancementOverlay is absent | Real host loading, hook trust, request capture, cleanup, and isolation |
| S3-B safety executor | Local plan, preflight, refusal, StageJournal recovery, owned-root checks, loopback mock provider, and Windows process-tree lifecycle | A real Codex Host was never started. The preparation phase returns exit code 9 even for valid authorization. It is not an executable isolation product |
| Task-mode/plugin isolation | Source audit identified gaps in `disabled_plugin_ids`, Hooks, MCP, and `additionalContext`. Configuration ownership and overlay lifecycles remain designs | Trusted task binding, runtime enforcement, upgrade/rollback tests, and isolation proof |

E01 records that `token_count` remained `null`. Context sizes of **6,006 bytes** and **7,517 bytes** came from the `UTF8_BYTE_PROXY_V1` serializer and are not model tokens. WorkStore closing a Round logically clears only the external active RoundContext. It does not physically remove historical messages, tool outputs, or requests from a Codex Thread ([E01](../../evidence/en/E01-acceptance-experiment.md), [EV-023](../../research/en/00_EVIDENCE_INDEX.md)).

The S3-B tests are substantial local safety evidence, but they use components, fakes, and loopback providers. In E02, the full suite printed an internal diagnostic that symlink creation was unavailable (`EPERM`). The enclosing test still passed and Node reported `skipped=0`, so the sub-assertion that required an actual symlink was not exercised on that run ([E02](../../evidence/en/E02-test-baseline.md), [EV-014](../../research/en/00_EVIDENCE_INDEX.md)).

## 8.4 Missing real long-horizon experiments and economic evidence

No real multi-hour or multi-day Codex task was run for this research. No real model API request, original provider invoice, per-request cached/uncached input record, output-token record, cache-write record, or cache-hit calculation with a defined denominator exists in the corpus ([E06](../../evidence/en/E06-quantitative-gap.md), [EV-016](../../research/en/00_EVIDENCE_INDEX.md), [EV-036](../../research/en/00_EVIDENCE_INDEX.md)).

The following outcomes therefore remain unmeasured.

- whether long-horizon tasks recover more accurately with persistent task state.
- whether stable-base/execution separation reduces context loss or incorrect re-opening of completed work.
- how often real agents repeat file reads or deterministic verification.
- how prefix changes affect cache hits, uncached input, cache-write input, output tokens, latency, or cumulative cost.
- whether evidence reuse increases task completion or final-delivery completeness without hiding stale results.
- whether the proposed mechanisms remain effective under real network failures, restarts, concurrent edits, or large repositories.

The local MCP byte proxies can show that a local serializer emitted an envelope of a stated size. They cannot support token, dollar, cache-hit, or savings claims. The relationships discussed in the research document therefore remain hypotheses or design rationale until a controlled experiment supplies provider usage, raw task outcomes, and quality measurements.

## 8.5 Safety, durability, and platform risks

### 8.5.1 Compaction persistence consistency (`EVT-R01`)

The pinned-source audit found that the inspected compaction path updates live history before all persistence work completes and does not reliably propagate persistence failure to the caller. Related recorded gaps include four rollout records that are not installed atomically, errors that can be collapsed or misreported, SQLite projection lag, and ordinary flush behavior that is not equivalent to a power-loss durability guarantee ([E05](../../evidence/en/E05-compaction-consistency-risk.md), [EV-004](../../research/en/00_EVIDENCE_INDEX.md), [EV-013](../../research/en/00_EVIDENCE_INDEX.md)).

These are source-audit risks, not a measured production failure rate. The prepare-durable-publish remediation, explicit commit marker, checksum, predecessor chain, read-back verification, and state reconciliation remain design proposals. No Core patch, crash/fault injection, power-loss test, or concurrency proof has validated them.

### 8.5.2 Old-reader fail-closed behavior and rollout compatibility

The audit warns that an older reader may skip unknown checkpoint or bundle records and fall back to an earlier history rather than fail closed. An enhanced rollout may therefore require an independently verified namespace or reader gate before older versions are allowed to open it. Reverse scanners in the inspected code were also noted to accept JSON at EOF without a trailing newline, so a new reader must explicitly validate the intended record terminator ([E05](../../evidence/en/E05-compaction-consistency-risk.md), [EV-013](../../research/en/00_EVIDENCE_INDEX.md)).

This compatibility risk has not been demonstrated as an observed exploit or outage. It remains a design constraint requiring old/new reader tests, truncated-record tests, downgrade tests, and resume/fork tests.

### 8.5.3 POSIX and cross-platform runtime

The current runtime verification belongs to Windows x64 and Node.js v26.14.0. POSIX process-group logic was exercised only through component tests hosted on Windows. Real POSIX signal delivery, ignored-signal escalation, descendant enumeration, filesystem durability, and cleanup acknowledgement remain `UNVERIFIED` ([E04](../../evidence/en/E04-s3b-safety-boundary.md), [EV-014](../../research/en/00_EVIDENCE_INDEX.md)). The Windows result must not be generalized to Linux, macOS, containers, or other sandbox environments.

### 8.5.4 Supervisor or controller sudden death

On Windows, a Job Object can remain responsible for kernel-side cleanup of descendants if the supervisor is forcibly killed. The dead supervisor cannot emit a terminal acknowledgement or prove that cleanup completed from within the dying process. The implementation therefore preserves evidence and treats the outcome as unconfirmed rather than claiming success ([E04](../../evidence/en/E04-s3b-safety-boundary.md)).

On POSIX, automatic cleanup after sudden controller death remains explicitly `UNVERIFIED`. Orphaned processes, escaped process groups, and stale owned roots are not proven impossible. These failure modes also place a limit on how much the local executor can safely automate without an external supervisor or operating-system facility.

### 8.5.5 Guardian and approval-context boundaries

The pinned source audit treats Guardian as one compile-time extension among others, with an optional prompt transformation in the request path. `request_user_input` answers are ordinary tool output from the model's perspective, and, when Guardian approval is enabled, the host may also write a host-only `RetainedContextEvent::VerifiedAnswer`. That retained event is not a task-scope record and cannot replace WORK-context cleanup or region metadata ([E03](../../evidence/en/E03-core-source-audit.md), [EV-004](../../research/en/00_EVIDENCE_INDEX.md), [EV-013](../../research/en/00_EVIDENCE_INDEX.md)).

The inspected non-redistributed protocol description also states that Guardian review keeps a separate conversation from the actor, follows the parent thread's normal persistence settings, and may reuse Guardian history across sequential calls on the same loaded thread. These are interface and source observations. They do not prove task-level isolation, safe reuse of retained context, or production behavior under retries and restarts. No Guardian-specific runtime isolation test was run for this research, and the generated protocol material is not redistributed.

### 8.5.6 Configuration, hooks, MCP, and executable safety

The source audit found that plugin disablement, Hooks, MCP servers, and `additionalContext` do not supply a strict task-mode scope or a verifiable Frozen Base identity. Some `additionalContext` state is not restored across Resume/Fork in the inspected paths, while application-provided context is not automatically trusted task input ([EV-008](../../research/en/00_EVIDENCE_INDEX.md), [EV-009](../../research/en/00_EVIDENCE_INDEX.md), [EV-018](../../research/en/00_EVIDENCE_INDEX.md)).

The S3-B executor is deliberately blocked from real host execution because its authority, ownership, recovery, and cleanup model remains a preparation-phase research artifact. Even a valid authorization file bound to the plan, run, binary hash, and scenario returns exit code 9. This repository does not distribute the executor as a ready-to-use product and does not claim Native/Enhanced isolation, model-request capture, or production safety ([E04](../../evidence/en/E04-s3b-safety-boundary.md), [EV-011](../../research/en/00_EVIDENCE_INDEX.md), [EV-014](../../research/en/00_EVIDENCE_INDEX.md)).

## 8.6 Evidence quality, reproducibility, and external validity

The public repository contains sanitized evidence records, not the private raw database, traces, logs, configuration, absolute paths, or process identifiers. The private source inventory records hashes and exclusion decisions, and its key documents are summarized in [00_SOURCE_INVENTORY.md](../../research/en/00_SOURCE_INVENTORY.md) and [00_EVIDENCE_INDEX.md](../../research/en/00_EVIDENCE_INDEX.md). Hash metadata supports provenance checking of the curated corpus, but it does not let an external reader rerun a raw private experiment independently. One manifest, `EV-027`, was only `PARTIALLY_VERIFIED` because a clone log was ignored by Git and verified only on disk. Later anchored manifests matched their recorded file sets.

The corpus is narrow in time and environment. It covers two days of work, a pinned alpha-tag source snapshot, local Windows x64 tests under Node.js v26.14.0, and local synthetic fixtures. Upstream behavior may change after the pinned commit. Findings about one source path, one protocol version, or one synthetic test should not be presented as universal laws of long-horizon agents.

The causal links among context growth, compaction loss, cache changes, repeated work, state loss, and cost remain research hypotheses. The corpus contains no time series large enough to estimate effect sizes, no power analysis, no randomized task panel, and no long-horizon baseline. Qualitative observations and source-level reasoning justify the experimental questions in Chapter 06, but they do not establish the magnitude or direction of improvement in real deployments.

Finally, this repository intentionally does not redistribute upstream Codex source, binaries, extracted symbol scans, generated protocol dumps, the private EvolveTask mirror, or implementation code with unresolved safety and license boundaries. Reproduction of the proposed system therefore depends on separately authorized source access, an isolated build environment, and newly collected experiment data.

## 8.7 Unresolved questions and validation gates

The main open questions are substantive engineering questions rather than documentation tasks.

1. Can a patch produce an isolated, reproducible Core build whose binary and behavior match the declared source baseline?
2. Do prepare-durable-publish, commit markers, and replay validation actually preserve a recoverable checkpoint under crashes, partial writes, concurrent compaction, resume, fork, and downgrade?
3. Can all compaction entry points, request paths, and host variants prove the same task-scope and stable-prefix invariants without reducing native usability?
4. Can persistent task state and checkpoints survive interruption without duplicate external side effects, stale evidence reuse, or silent state regression?
5. Can cache diagnostics separate client-visible prefix changes from provider-internal misses while respecting privacy and avoiding false attribution?
6. Do reuse and incremental verification improve task quality and completion, or do they hide stale results and reduce careful checking?
7. Do POSIX process groups, supervisor-loss recovery, hooks, MCP, and Guardian-related paths fail safely across representative environments?

A claim should be upgraded only when the required artifact exists. The evidence set must include a pinned reviewable source patch and isolated build, real host captures of requests, context replacement, resume/fork, and cleanup, and fault injection and read-back evidence for every cross-store failure point. It must also include real provider usage with explicit cached, uncached, cache-write, and output fields, plus fixed-task A/B results covering completion, state recovery, repeated work, final-delivery completeness, and cumulative cost. These gates align with [00_STATUS_MATRIX.md](../../research/en/00_STATUS_MATRIX.md) and [00_RESEARCH_TIMELINE.md](../../research/en/00_RESEARCH_TIMELINE.md).

## 8.8 Independent relationship and responsible use

This work is an independent research synthesis. OpenAI, Codex, and related names are used only to identify products, source materials, and the intended audience. No statement in this repository indicates official affiliation, sponsorship, procurement, internal access, participation, or endorsement by OpenAI or its employees.

The repository is intended to support public review and controlled research. It is not a deployment guide, a production security product, or evidence that any OpenAI feature is defective. Readers should preserve original evidence, obtain authorization before running experiments that may touch a host environment, separate personal billing and account data from public findings, and revise conclusions when reproducible data does not support them.

## 8.9 Evidence basis and paired version

| Evidence | Limitation contribution | Canonical supporting records |
|---|---|---|
| [E01](../../evidence/en/E01-acceptance-experiment.md) | Local-only MCP test, logical clearing, byte proxy, no real model delivery | EV-021 to EV-024 |
| [E02](../../evidence/en/E02-test-baseline.md) | Local Windows test scope, fake/component coverage, symlink `EPERM` diagnostic | EV-014, EV-024 to EV-026, EV-036 |
| [E03](../../evidence/en/E03-core-source-audit.md) | Pinned source without build, binary-equivalence gap, unimplemented patches | EV-002 to EV-004, EV-012, EV-013 |
| [E04](../../evidence/en/E04-s3b-safety-boundary.md) | No real host, POSIX and controller-death limits, blocked execution | EV-010, EV-011, EV-014 |
| [E05](../../evidence/en/E05-compaction-consistency-risk.md) | `EVT-R01` design-only risk and old-reader compatibility constraints | EV-004, EV-012, EV-013 |
| [E06](../../evidence/en/E06-quantitative-gap.md) | No billing, cache, long-horizon, recovery, or duplicate-work dataset | EV-016, EV-023, EV-036 |

Full provenance and status remain in [00_SOURCE_INVENTORY.md](../../research/en/00_SOURCE_INVENTORY.md), [00_EVIDENCE_INDEX.md](../../research/en/00_EVIDENCE_INDEX.md), [00_RESEARCH_TIMELINE.md](../../research/en/00_RESEARCH_TIMELINE.md), and [00_STATUS_MATRIX.md](../../research/en/00_STATUS_MATRIX.md). A Chinese counterpart is available at [08-limitations.md](../zh-CN/08-limitations.md).
