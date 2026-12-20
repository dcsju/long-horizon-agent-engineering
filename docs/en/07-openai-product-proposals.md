# 07 — OpenAI Product and Engineering Proposals

> **Status** — Independent product and engineering discussion proposals, not implemented capabilities  
> **Evidence cutoff** — 2026-12-20 (Asia/Shanghai)  
> **Relationship to OpenAI** — Independent research. This is not an OpenAI or Codex official proposal, it does not imply participation or endorsement, and it does not assume that OpenAI should adopt any particular architecture or accept the proposed interfaces.

## 7.1 Purpose and posture

The evidence in this repository suggests that long-horizon agent reliability is shaped by lifecycle engineering as well as model capability. Persistent task state, recoverable checkpoints, compaction semantics, cache observability, evidence reuse, interruption handling, and duplicate-work measurement are product surfaces that developers can inspect and improve independently of prompt wording.

The proposals below translate those concerns into capabilities that OpenAI product and engineering teams could discuss. They intentionally describe outcomes and minimum interface semantics rather than a mandatory backend design. An implementation could be native, SDK-based, service-based, or delivered through a compatible external layer. None of these proposals has been implemented in Codex by this research. The pinned Core audit establishes source-level gaps and opportunities ([E03](../../evidence/en/E03-core-source-audit.md), [EV-004](../../research/en/00_EVIDENCE_INDEX.md)), while the local prototypes and tests show only their stated local scope ([E01](../../evidence/en/E01-acceptance-experiment.md), [E02](../../evidence/en/E02-test-baseline.md), [E04](../../evidence/en/E04-s3b-safety-boundary.md)).

No cost-saving percentage, token reduction, cache-hit improvement, or task-quality gain is claimed. The corpus contains no original provider bill, per-request cache dataset, or completed long-horizon model experiment ([E06](../../evidence/en/E06-quantitative-gap.md)). The current status of every capability discussed here is recorded in [00_STATUS_MATRIX.md](../../research/en/00_STATUS_MATRIX.md).

## 7.2 Proposal 1 — Make long-running task state explicitly persistent

**Observed engineering gap.** The audited research distinguishes conversation history from task lifecycle state, but the inspected native Core paths do not carry an EvolveTask Project/Task/Round/Result model. The external WorkStore prototype persists Project, Task, Round, and RoundResult records and passed a local two-round MCP test; a complete TaskResult and Result Layer aggregate remain unverified. It is not a Core-native mechanism, and its delivery was not observed in a real Codex model request ([E01](../../evidence/en/E01-acceptance-experiment.md), [EV-001](../../research/en/00_EVIDENCE_INDEX.md), [EV-015](../../research/en/00_EVIDENCE_INDEX.md), [EV-019](../../research/en/00_EVIDENCE_INDEX.md)).

**Proposal.** Offer a first-class, inspectable task record that can outlive a Thread, process, or context window. The minimal contract would define the following fields.

- stable task identity, parent/project scope, owner, and timestamps.
- objective, constraints, and acceptance criteria with revision history.
- lifecycle state and explicit transitions.
- references to artifacts, evidence, decisions, open questions, and checkpoints.
- retention, export, import, and deletion rules.

The model prompt should consume a bounded projection of this state rather than serve as its only durable copy. Providers and developers may choose different storage and transport mechanisms, but writes should be idempotent, concurrency-safe, and explicit about success or conflict. The task record should be available through an SDK, API, CLI, or UI so developers can audit what the agent believes is complete, pending, blocked, or abandoned.

**What to discuss.** Which lifecycle fields belong in a standard interface, how task state relates to a Thread, whether existing project/workspace semantics can be extended, how sensitive data is separated from operational metadata, and how durable retention is communicated to users.

## 7.3 Proposal 2 — Provide inspectable and recoverable checkpoints

**Observed engineering gap.** The pinned-source audit identified a consistency risk in compaction persistence. Live history can be replaced before all checkpoint records are durably installed, and persistence failure is not reliably propagated as failure. The proposed `EVT-R01` remediation is design-only and no Core failure-injection run exists ([E05](../../evidence/en/E05-compaction-consistency-risk.md), [EV-004](../../research/en/00_EVIDENCE_INDEX.md), [EV-012](../../research/en/00_EVIDENCE_INDEX.md), [EV-013](../../research/en/00_EVIDENCE_INDEX.md)).

**Proposal.** Expose a checkpoint as an inspectable object with stable identity, predecessor, creation reason, scope, content references, integrity information, durability level, and state. Under a prepare-durable-publish discipline, recovery should validate and durably commit the checkpoint before live state depends on it, read it back where the storage contract allows, and report a truthful outcome.

A useful checkpoint API would let developers create, inspect, verify, resume from, and reconcile against a checkpoint. Results should distinguish at least `Confirmed`, `FailedNotWritten`, `Indeterminate`, and `Conflict`. A failed or uncertain write must not be presented as a successful recovery point. Resume should validate that the checkpoint still belongs to the intended task and has not become stale relative to required artifacts.

**What to discuss.** The durability guarantees of different storage backends, checkpoint granularity, binary and encrypted-content handling, retention limits, and how recovery behaves when an external side effect succeeded but its local record did not. Specific names and schema are open for discussion.

## 7.4 Proposal 3 — Improve compaction and stable-item preservation

**Observed engineering gap.** A long task mixes stable task definition, authorization decisions, cumulative findings, transient tool output, and current execution details. If compaction treats all history as equally replaceable, completed work can lose traceability or be reclassified as pending, while stable instructions can be duplicated or removed. The inspected source lacks task-region-aware compaction semantics, and multiple local, remote, manual, background, and context-window-reset paths require separate review ([E03](../../evidence/en/E03-core-source-audit.md), [E05](../../evidence/en/E05-compaction-consistency-risk.md), [EV-004](../../research/en/00_EVIDENCE_INDEX.md), [EV-012](../../research/en/00_EVIDENCE_INDEX.md)).

**Proposal.** Make stable-item handling explicit in compaction. Developers should be able to identify items that must remain stable, the scope and reason for retention, and whether an item is a task definition, decision, evidence reference, or execution trace. Compaction should preserve tool call/output pairs atomically, record what was retained or excluded, and surface a compact diagnostic receipt. Unknown or malformed items should fail closed rather than be silently dropped or moved into another scope. A checkpoint should reference authoritative task state so that summarization cannot turn completed work back into an open item.

Retention should be policy-driven and inspectable rather than hard-coded around one use case. Large raw tool outputs may be replaced by versioned artifact references while their provenance remains intact.

**What to discuss.** How much retention policy belongs in the model request versus host state, how compaction handles encrypted or opaque content, how users review compaction decisions, and how different compaction entry points can share one consistency contract without forcing a single architecture ([EV-016](../../research/en/00_EVIDENCE_INDEX.md), [EV-017](../../research/en/00_EVIDENCE_INDEX.md)).

## 7.5 Proposal 4 — Diagnose cache-prefix changes and cache misses

**Observed engineering gap.** The audited protocol and source structures expose usage fields such as input, cached input, cache-write input, and output. The corpus does not contain real provider measurements, cache-hit percentages, or causal attribution for misses ([E03](../../evidence/en/E03-core-source-audit.md), [E06](../../evidence/en/E06-quantitative-gap.md), [EV-004](../../research/en/00_EVIDENCE_INDEX.md)).

**Proposal.** Provide an opt-in diagnostic view that connects a request to the changes that preceded it and to the usage data the provider actually reports. Useful evidence would cover the following signals.

- a privacy-filtered fingerprint or revision of major request components, such as instructions, tool declarations, stable task content, recent history, and attachments.
- the reason a component changed between consecutive requests, for example tools added, stable content revised, a checkpoint restored, or an attachment changed.
- provider-reported cached input, uncached input, cache-write input where available, output tokens, request latency, retries, and the exact denominator used for any hit rate.
- clear distinction between an observed client-side prefix change and a suspected provider-side cache miss.

Client-side fingerprinting can identify changes in request construction. It must not be presented as proof of the provider's internal cache key, eviction behavior, or miss cause. If a provider does not expose a cause, the diagnostic should say “unknown” rather than infer one.

**What to discuss.** The granularity and privacy treatment of fingerprints, provider applicability, sampling and export formats, and whether diagnostics should be available at the task, turn, tool, or request level.

## 7.6 Proposal 5 — Support evidence-backed records and reuse of completed outcomes

**Observed engineering gap.** Agents may reread the same files, rerun deterministic checks, and rebuild state after interruption, compaction, or recovery. Neither the local acceptance runs nor the existing corpus measures how often this happens in real tasks ([E01](../../evidence/en/E01-acceptance-experiment.md), [E06](../../evidence/en/E06-quantitative-gap.md)). A model's assertion that work is complete is weaker than a record tied to artifacts, checks, and applicability conditions.

**Proposal.** Let developers persist compact result records that can be evaluated for reuse. A record could contain the outcome or artifact digest, acceptance-criteria coverage, source revision or diff identity, verification commands and environment, evidence links, creation time, invalidation dependencies, and residual risks. The research architecture calls related concepts an Evidence Store, Artifact Ledger, or Result, but the product interface need not use those names.

Reuse should be conditional rather than automatic. A consumer should check whether the recorded environment, inputs, policies, and dependencies still match, then perform only the incremental verification needed. Records should distinguish, for example, candidate, verified, reused, stale, and conflicted states. Content hashes and executable verification evidence should carry more weight than prose summaries.

**What to discuss.** What counts as acceptable evidence for different artifact types, how invalidation is determined when files or policies change, who is allowed to accept a result, and how evidence can remain useful without retaining sensitive raw logs.

## 7.7 Proposal 6 — Clarify interruption, recovery, and delivery interfaces

**Observed engineering gap.** Long tasks span turns, processes, tools, and external side effects. The local safety work separates authorization, owned-root recovery, and process-tree management, but it deliberately stops before real host execution. It also documents that lifecycle uncertainty remains when a supervisor disappears or cleanup cannot be confirmed ([E04](../../evidence/en/E04-s3b-safety-boundary.md), [E05](../../evidence/en/E05-compaction-consistency-risk.md), [EV-014](../../research/en/00_EVIDENCE_INDEX.md), [EV-017](../../research/en/00_EVIDENCE_INDEX.md)).

**Proposal.** Provide explicit interfaces for pause, cancel, inspect, resume, reconcile, and deliver. Status reporting should separate “the process stopped” from “the work is durably recorded” and from “the task is complete.” When recovery begins, the system should identify interrupted operations, inspect recorded side effects, and mark unresolved effects before allowing a retry.

A delivery object or final status could list produced artifacts and versions, verification results, known limitations, excluded items, and required user actions. Operations should accept idempotency identities so a resume or retry does not repeat an already committed effect. If state is uncertain, the interface should expose that uncertainty and the reconciliation path rather than report silent success.

**What to discuss.** The minimum portable state machine, how hosts report external effects they initiated, how cancellation propagates through subprocesses and remote tools, and which recovery decisions require explicit user approval.

## 7.8 Proposal 7 — Make duplicate work and context-rebuild cost observable

**Observed engineering gap.** The research hypotheses concern repeated reads, repeated verification, context reconstruction, and cumulative cost, but there is no real-task dataset measuring them. The available local byte proxies are not tokens, and no provider bill exists ([E06](../../evidence/en/E06-quantitative-gap.md), [EV-016](../../research/en/00_EVIDENCE_INDEX.md), [EV-023](../../research/en/00_EVIDENCE_INDEX.md)).

**Proposal.** Offer opt-in, privacy-aware telemetry that links requests, tool activity, context assembly, checkpoints, and recovery events within a task. Useful signals could include tool calls, file reads and content digests, verification commands and outcomes, context components rebuilt or reused, checkpoint reads and writes, retries, elapsed time, and provider-reported usage when available.

Developers could then compute defined indicators such as repeated-read rate, duplicate-verification rate, context-rebuild frequency, checkpoint reuse rate, recovery success, task completion, and cumulative cost. Raw prompts and tool payloads should not be collected by default. Export should support redaction, sampling, retention controls, and correlation across clients without exposing account or billing secrets.

**What to discuss.** Which events must be standardized, how repeat detection avoids false positives, how proxy measurements are labeled, and how telemetry can enable fair controlled experiments without creating a new surveillance surface.

## 7.9 Cross-cutting design criteria and possible increments

Any product response should be judged against compatibility, opt-in control, truthful failure reporting, portability, privacy, and measurable experimentation. The following sequence is offered only as a discussion aid.

1. Make real-task usage, duplication, and recovery behavior measurable in an authorized controlled environment.
2. Expose read-only inspection and export for task state, checkpoints, and context assembly before enabling automation.
3. Stabilize explicit checkpoint/resume/reconcile semantics and their failure states.
4. Introduce optional scope-aware retention and compaction behavior with request-boundary evidence.
5. Add evidence-based result reuse and incremental verification after invalidation rules are testable.

This is not a roadmap or a claim that one implementation order fits every OpenAI product. Native execution should remain usable, and enhancements should be incremental, reversible, and observable.

## 7.10 Evidence basis and publication boundary

| Evidence | What it supports | What it does not support |
|---|---|---|
| [E01](../../evidence/en/E01-acceptance-experiment.md) — EV-021 to EV-024 | Local two-round MCP behavior, idempotency, logical context clearing, byte proxies | Real Codex thread/model delivery, cache behavior, or cost |
| [E02](../../evidence/en/E02-test-baseline.md) — EV-014, EV-024 to EV-026, EV-036 | Current local 109/109 and S3-B-focused 88/88 regression results | Real host, POSIX runtime, or production safety |
| [E03](../../evidence/en/E03-core-source-audit.md) — EV-002 to EV-004, EV-012, EV-013 | Pinned-source call-chain findings and implementation gaps | Executed patches, binary equivalence, or runtime behavior |
| [E04](../../evidence/en/E04-s3b-safety-boundary.md) — EV-010, EV-011, EV-014 | Local safety, refusal, recovery, and Windows process-tree boundaries | Real execution, cross-platform cleanup, or a ready product |
| [E05](../../evidence/en/E05-compaction-consistency-risk.md) — EV-004, EV-012, EV-013 | Source-derived persistence risk and design-only remediation invariants | Applied fix, measured failure rate, or fault-injection proof |
| [E06](../../evidence/en/E06-quantitative-gap.md) — EV-016, EV-023, EV-036 | Exact absence of original billing, cache, cost, and real long-horizon datasets | Any token, dollar, hit-rate, or savings claim |

The complete source map, timeline, and status rules remain authoritative in [00_SOURCE_INVENTORY.md](../../research/en/00_SOURCE_INVENTORY.md), [00_EVIDENCE_INDEX.md](../../research/en/00_EVIDENCE_INDEX.md), [00_RESEARCH_TIMELINE.md](../../research/en/00_RESEARCH_TIMELINE.md), and [00_STATUS_MATRIX.md](../../research/en/00_STATUS_MATRIX.md). A Chinese counterpart is available at [07-openai-product-proposals.md](../zh-CN/07-openai-product-proposals.md).
