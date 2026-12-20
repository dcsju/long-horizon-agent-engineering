# 04 Core Research Hypotheses

**Status** Research hypotheses and propositions to be tested.  
**Version** 0.1.0.  
**Evidence cutoff** 2026-12-20 (Asia/Shanghai).

This chapter turns existing observations into falsifiable research hypotheses. All conclusions remain bounded by the sanitized evidence and its scope. The public evidence summaries are [E01](../../evidence/en/E01-acceptance-experiment.md), [E02](../../evidence/en/E02-test-baseline.md), [E03](../../evidence/en/E03-core-source-audit.md), [E04](../../evidence/en/E04-s3b-safety-boundary.md), [E05](../../evidence/en/E05-compaction-consistency-risk.md), and [E06](../../evidence/en/E06-quantitative-gap.md). The complete inventory, timeline, disposition, and status are in [Source Inventory](../../research/en/00_SOURCE_INVENTORY.md), [Evidence Index](../../research/en/00_EVIDENCE_INDEX.md), [Research Timeline](../../research/en/00_RESEARCH_TIMELINE.md), and [Status Matrix](../../research/en/00_STATUS_MATRIX.md).

[01 Research Background](01-research-background.md) lists five preliminary hypotheses H1 through H5. This chapter expands and splits them into six falsifiable core research hypotheses RH1 through RH6. The mapping is H1→RH1, H2→RH2 and RH3, H3→RH5, H4→RH4, and H5→RH6. Subsequent formal experimental decisions in this repository use the RH identifiers.

> **Claim boundary.** Current evidence covers only a local WorkStore/MCP prototype, a pinned-source audit, local tests of safety components, and confirmation of quantitative evidence gaps. Real Codex Host long-horizon experiments, provider bills, cache-hit data, and controlled task-quality comparisons are absent. Every mechanism proposed here requires validation through the plan in Chapter 06. This repository is independent research and has no OpenAI endorsement or involvement.

## 1. From Existing Observations to Research Hypotheses

Current evidence provides three limited but important observations.

1. **An external system can persist task state and reassemble it across Rounds.** In the local two-Round MCP acceptance run, one stdio process completed Round 1 and then Round 2. Round 2 assembled only P0-P4, the closed Round 1 active context returned `CONTEXT_CLEARED`, and task status remained `IN_PROGRESS` (E01, EV-021 through EV-024). This demonstrates external WorkStore state persistence at the local protocol layer. It does not establish higher continuity or lower cost for a real model.
2. **Pinned Codex source exposes boundaries that need careful governance.** The source audit confirms that native dialogue, tool calls, compaction replacement, local/remote/asynchronous compaction, and Rollout recovery are managed by native flows. The inspected compaction replacement path carries a risk of publishing live history before persistence completes, tool calls and outputs must remain atomic pairs, and current metadata has no task or Frozen Base ownership fields (E03, E05, EV-004, EV-012, EV-013). These findings justify extending validation to state continuity, compaction integrity, and recovery consistency.
3. **The architecture direction has no economic or quality result yet.** V0.3.1 and the V0.4 draft define the Project/Task/Result hierarchy, three context spaces, and Frozen Base + Elastic Execution (E03, EV-015 through EV-017 and EV-019). Local `v01c` reports only `token_count=null` and context-envelope proxy values of 6,006 and 7,517 UTF-8 bytes. The audited corpus contains no original bill, provider usage, cache-hit rate, or real long-horizon A/B data (E01, E06, EV-023, EV-036).

## 2. Common Falsification Rules

The following rules apply to the controlled experiments in Chapter 06 and define the falsification boundary for each hypothesis.

- **Primary estimand.** Compare the same task, model snapshot, tool permissions, and acceptance criteria in a paired design. Strictly positive token and cost metrics use task-paired geometric mean ratios with bootstrap 95% confidence intervals. Nonnegative repeated-work counts or rates that can be zero use paired arithmetic mean differences/ratios or a preregistered hurdle model, with zeros retained and no unregistered pseudocount. Proportions use paired risk differences with confidence intervals.
- **Minimum practical effect.** Unless separately preregistered, the minimum practical effect is a 15% relative improvement for efficiency metrics and a 5 percentage-point absolute improvement for proportion metrics. Recovery integrity and final-delivery completeness are hard guardrails. If task completion or delivery completeness drops by more than 2 percentage points, a cost improvement cannot be interpreted as a successful optimization.
- **Data source.** Token, cache, and monetary values come only from provider usage or reconciled billing. UTF-8 bytes, UTF-8 bytes/4, and synthetic Mock Provider counts cannot substitute for real tokens.
- **Failure handling.** Timeouts, tool failures, state conflicts, and terminal provider errors remain in the sample and are analyzed as failures or through the relevant missing-data mechanism. Runs invalidated by safety gates are recorded separately with the stop reason and are not silently excluded.
- **Counterevidence.** If a supportive metric reaches its threshold while completion, recovery accuracy, or delivery completeness crosses a quality guardrail, the hypothesis is unsupported or requires revision.

## 3. Core Research Hypotheses

### RH1 The Model Context Should Not Be the Long-Term Store for All Project State

**Hypothesis statement.** Persisting goals, constraints, confirmed decisions, completed items, pending items, and evidence references in the task layer and assembling only the slice needed by the current task can reduce cumulative input, context reconstruction, and repeated reads without reducing completion quality.

**Support criterion.** Relative to native execution, the persistent-state arm reduces uncached input tokens by at least 15% or improves state-recovery accuracy by at least 5 percentage points on the same tasks, while task completion and final-deliverable completeness do not decline by more than 2 percentage points.

**Falsifiable indicators.** Total input tokens, uncached input tokens, output tokens, state-recovery accuracy, repeated reads, task completion rate, and final-deliverable completeness. RH1 does not hold for the relevant task family and model scope if the efficiency benefit misses the preregistered threshold, a quality guardrail is breached, or external state drifts inexplicably from the authoritative event history.

**Current evidence and status.** The external WorkStore is implemented and covered by local tests (E01, E02, EV-001, EV-023, EV-024). The real-model effect is `UNVERIFIED`.

### RH2 Stable Project Basis and Dynamic Execution Context Should Be Separated

**Hypothesis statement.** Fixing Project Context, Task Work Context, and Task Input Dialogue into a task-versioned Frozen Base while placing tool outputs, temporary analysis, retries, and intermediate decisions in a compactable Elastic Execution Context can reduce opportunities for summaries to rewrite stable definitions and may reduce uncached input caused by request-prefix changes.

**Support criterion.** Relative to the persistent-state-only arm, the Frozen Base arm reduces uncached input by at least 15% or increases the cached-input share by at least 5 percentage points on long-context tasks, while goal retention, constraint retention, task completion, and recovery accuracy satisfy the quality guardrails.

**Falsifiable indicators.** Provider-reported cached and uncached input, cached-read share, task-goal retention, critical-constraint retention, post-compaction state-recovery accuracy, and cumulative cost. RH2 does not hold under the current implementation and workload if the stable base produces no measurable cache or continuity benefit, if prefix-position changes offset the benefit, if repeated materialization of the fixed base increases total input, or if the base fails byte-for-byte stability.

**Current evidence and status.** The V0.4 draft specifies composition, capacity, and validation requirements (E03, EV-016, EV-017, EV-020). Core patches and runtime enforcement are `DESIGN_ONLY`. A fixed prefix or fixed string does not guarantee a cache hit, and any cache benefit must be measured with provider usage.

### RH3 Compaction Should Not Turn Completed Work Back into Pending Work

**Hypothesis statement.** When compaction input is scope-constrained, authoritative goals and verified results are reassembled by the external layer, and durable checkpoints follow a prepare-durable-publish sequence, execution summaries will not downgrade completed items back to pending work or lose unpaired tool groups and evidence references.

**Support criterion.** Relative to a control using native command-style compaction, enhanced compaction reduces the rate of events in which completed items are reopened or re-executed by at least 5 percentage points and improves recovery accuracy for critical state anchors by at least 5 percentage points after fault injection and recovery.

**Falsifiable indicators.** Completed-item reopening rate, repeated execution rate for completed items, goal and constraint retention across compaction, tool-call/output pairing integrity, evidence-reference resolvability, recovery consistency after checkpoint persistence failure, and counts of `Indeterminate` state after crashes or concurrency. Any event that silently loses a critical goal, verified result, or tool pair can falsify RH3 for that scenario.

**Current evidence and status.** The pinned-source audit identifies incomplete compaction-path coverage and a live-history/persistence ordering risk (E05, EV-004, EV-012, EV-013). EVT-P01, EVT-P02, EVT-P03, and EVT-R01 are not implemented or run.

### RH4 Task State and Evidence Should Persist Independently of the Current Dialogue Context

**Hypothesis statement.** When a Round or Thread is compacted, closed, resumed, or switched, the original task goal, effective constraints, stage results, deliverable versions, evidence references, and user-acceptance state should remain queryable, versioned, and reconstructable.

**Support criterion.** Relative to a dialogue-only recovery baseline, external persistence improves state-recovery accuracy by at least 5 percentage points after an interruption or new Round and reduces unresolvable evidence references and deliverable-version errors. Restored critical fields must agree with the authoritative event history.

**Falsifiable indicators.** Item-level recovery accuracy for goals, constraints, completed items, pending items, current execution position, verified conclusions, and evidence references, counts of critical-information-loss events, the proportion of results that remain resolvable after Round closure, user-acceptance-state consistency, and conflict-detection coverage. If external state frequently conflicts with actual execution state, or recovery overhead exceeds the work it saves, RH4 does not hold for that implementation.

**Current evidence and status.** The local WorkStore exercises some properties through versioned state, appended results, idempotency, and evidence references (E01, E02, EV-001, EV-023, EV-024). This is an external prototype capability. Core-native integration and real-model recovery experiments remain absent.

### RH5 Verified Results Should Be Reused Where Possible with Incremental Validation

**Hypothesis statement.** Recording verified results, deliverables, test evidence, and dependency digests as inspectable receipts, then reusing them only when code, dependencies, environment, constraints, and acceptance criteria are unchanged, can substantially reduce repeated reads, repeated tests, and duplicate implementation.

**Support criterion.** Relative to a control that always rereads and revalidates everything, the evidence-reuse arm reduces repeated reads or repeated validations by at least 30%, while task completion and final-deliverable completeness do not decline by more than 2 percentage points and no stale or mismatched evidence is accepted.

**Falsifiable indicators.** Repeated reads, repeated validations, evidence-reuse hits and invalidations, stale-evidence false-acceptance rate, incremental-validation false-negative rate, final-deliverable completeness, total and uncached input tokens, and cumulative cost. RH5 does not hold under that invalidation model if reuse fails to reduce repeated work or if stale evidence is treated as valid.

**Current evidence and status.** The prototype separately records file versions, content hashes, evidence references, and verification status (E01, E02, EV-001, EV-023). A separate evidence-reuse and incremental-validation runtime remains a research proposal.

### RH6 Context Assembly Should Center on the Current Task and Correct Economic Judgments with Real Observations

**Hypothesis statement.** Assembling only the project slice, task definition, result summaries, and evidence references needed by the current task can reduce irrelevant history and improve cumulative cost. Relationships among stable bases, cache behavior, and cost depend on actual request ordering, provider behavior, and task scale, so they must be established through request-level observation.

**Support criterion.** The full-feature arm reduces cumulative cost by at least 15% relative to the native arm while task completion and final-deliverable completeness do not decline by more than 2 percentage points. A cache benefit must also satisfy the preregistered provider-cache metric and keep billing or usage reconciliation error within the range declared by the experiment protocol.

**Falsifiable indicators.** Total input tokens, cached-read input, cache-write input, uncached input, output tokens, cache-hit rate, tool calls, cumulative cost, context-reconstruction count, task completion, delivery completeness, and human or blinded quality ratings. RH6 does not hold if task-centered assembly increases omission rates, if overhead from the fixed base and evidence index offsets savings, or if a higher cache-hit rate fails to improve cumulative cost.

**Current evidence and status.** Only local 6,006/7,517-byte proxies and test wall-clock time exist (E01, E06). Real billing, provider cache hits, task quality, and cumulative cost are `UNVERIFIED`.

## 4. Hypothesis, Primary Metric, and Falsification Summary

| Hypothesis | Main mechanism | Primary metrics | Quality guardrail | Current evidence status |
|---|---|---|---|---|
| RH1 | External task state and slice assembly | Uncached input, recovery accuracy, repeated reads | Completion and delivery completeness decline at most 2 percentage points | External prototype implemented and tested, real effect `UNVERIFIED` |
| RH2 | Frozen Base and Elastic Execution separation | Uncached input, cached-read share, goal retention | Base integrity, completion, recovery accuracy | `DESIGN_ONLY`, EV-016/017 |
| RH3 | Scope-constrained compaction and durable checkpoints | Completed-item reopening rate, recovery accuracy, pairing integrity | Zero silent loss of critical facts, tool pairs, or evidence references | Source risk `SOURCE_VERIFIED`, remediation `DESIGN_ONLY` |
| RH4 | Independent state and evidence persistence | Recovery accuracy, reference and acceptance consistency | No inexplicable drift in critical fields | External WorkStore local tests pass |
| RH5 | Evidence reuse and incremental validation | Repeated reads, repeated validations, stale-evidence false acceptance | No missed invalidation, completion and completeness meet guardrails | Version/hash capability exists in part, reuse runtime unverified |
| RH6 | Task-centered assembly and end-to-end measurement | Cumulative cost, cache-hit rate, omission rate | Completion, completeness, and cache-denominator definition | No real billing or cache data, E06 |

## 5. Inferences Current Evidence Does Not Support

- **Scale or duration extrapolation.** One local two-Round MCP experiment cannot establish stable benefits for multi-hour or multi-day tasks.
- **Token or cost extrapolation.** 6,006 and 7,517 bytes are serialization proxies and cannot be converted into provider tokens, money, or cache savings.
- **Implementation extrapolation.** Frozen Base, strict Execution-only Compaction, `EVT-P01` through `EVT-P04`, `EVT-R01`, and `EVT-R02` have no Core runtime evidence.
- **Safety-product extrapolation.** Passing Windows process-tree and local recovery tests supports only their declared local scope. POSIX runtime and controller sudden-death cleanup remain `UNVERIFIED`, and real Codex Host execution remains `BLOCKED_BY_PRECONDITION` (E04).
- **Causal extrapolation.** Runtime duration, tool count, model version, task type, and provider state can all affect outcomes. Correlation cannot establish mechanism causality without randomized controls and fixed conditions.

[06 Experimental Design](06-experimental-design.md) converts these boundaries into experimental arms, samples, stopping conditions, cache definitions, and statistical decision rules.
