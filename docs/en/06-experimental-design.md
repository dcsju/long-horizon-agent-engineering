# 06 Experimental Design

**Status** Experimental plan. No real-model or long-horizon comparison in this plan has been run.  
**Version** 0.1.0.  
**Evidence cutoff** 2026-12-20 (Asia/Shanghai).

This plan tests the [04 Core Research Hypotheses](04-core-hypotheses.md) and the state separation, Frozen Base, evidence reuse, and incremental-validation mechanisms in [05 Architecture Proposal](05-architecture.md). Existing evidence covers only local WorkStore/MCP protocol experiments, current offline tests, and confirmation of quantitative gaps, as shown in [E01](../../evidence/en/E01-acceptance-experiment.md), [E02](../../evidence/en/E02-test-baseline.md), and [E06](../../evidence/en/E06-quantitative-gap.md). Source gaps, local safety prerequisites, and compaction-persistence design boundaries appear in [E03](../../evidence/en/E03-core-source-audit.md), [E04](../../evidence/en/E04-s3b-safety-boundary.md), and [E05](../../evidence/en/E05-compaction-consistency-risk.md). Data scope and status follow [Source Inventory](../../research/en/00_SOURCE_INVENTORY.md), [Evidence Index](../../research/en/00_EVIDENCE_INDEX.md), [Research Timeline](../../research/en/00_RESEARCH_TIMELINE.md), and [Status Matrix](../../research/en/00_STATUS_MATRIX.md).

> **No-results statement.** This chapter contains no experimental outcome, savings percentage, or invented token count. The `v01c` values of 6,006/7,517 bytes are local serialization proxies and cannot serve as evidence of model cost, cache hits, or long-horizon quality. Arms C and D and the scale experiment require implementation and new execution authorization first.

## 1. Purpose and Questions

The experiment distinguishes “longer context” from “better task-lifecycle governance” and evaluates the individual and combined effects of state persistence, a stable base, evidence reuse, and context scale under fixed quality guardrails.

1. **Q1 State externalization.** Relative to native execution, can persistent task state and on-demand assembly reduce uncached input, repeated work, and recovery errors while preserving completion quality?
2. **Q2 Base/execution separation.** On top of state persistence, can separating Frozen Base from Elastic Execution reduce summary drift, reopening of completed work, and uncached input?
3. **Q3 Evidence reuse.** On top of a stable base and state, can dependency-digest-based evidence reuse and incremental validation reduce repeated reads and repeated validations while preserving evidence validity?
4. **Q4 Scale effects.** Do these effects change as task context grows, and are any effects specific to long context or reversed there?
5. **Q5 Failure and recovery.** Under interruption, compaction, restart, and concurrent conflict, can the system preserve goals, tool pairs, evidence references, completed items, and delivery status?

Existing work covers only local two-Round protocol validation of an external WorkStore and safety-component tests (E01, E02, EV-021 through EV-026 and EV-036). It establishes measurement and isolation ideas but cannot yet answer Q1-Q5 as model effects.

## 2. Experimental Factors and Arms

The main experiment uses four cumulative arms A through D so adjacent comparisons change one mechanism where possible. Context scale is a separate stratification factor and does not constitute a fifth implementation.

| Arm | Name | State and context mechanism | Evidence-reuse mechanism | Implementation prerequisite |
|---|---|---|---|---|
| A | Native execution | Fixed Codex-native Thread, tool loop, and native compaction. The external system only observes and evaluates and injects no persistent state into the model | Native behavior. Tests and file reads occur naturally through the task | Approved real model/host run and request/usage capture (not yet verified) |
| B | Persistent task state | Adds external WorkStore, Task/Round/Result records, and Context Broker to A. Injects required state summaries at task start, a new Round, or interruption recovery | Full rereading and full revalidation. Existing evidence is not skipped automatically | Approved host adapter and the same real request/usage capture (not yet implemented or verified) |
| C | Frozen Base and Elastic Execution | On top of B, fixes the task-versioned Project Context, Task Work Context, and Task Input Dialogue. Execution material enters compactable Execution and the stable base cannot be rewritten by execution summaries | Same as B. Full rereading and full revalidation continue | Requires implementation and validation of relevant EVT-P01/P02/P03 and EVT-R01 contracts |
| D | Evidence reuse and incremental validation | On top of C, reuses verified results, tests, and deliverables. Skips repeated reads or validation only when dependencies are unchanged | Dependency digests, evidence receipts, and invalidation rules determine reuse or rerun | Requires content-addressed evidence index, dependency graph, and incremental-validation runtime |

Sequential comparisons estimate Q1, Q2, and Q3. D versus A estimates the full combined effect. If an implementation is incomplete, the relevant arm is marked `BLOCKED_BY_PRECONDITION`. External scripts or Mock Provider may not stand in for that arm and be reported as a run of that mechanism.

## 3. Context-Size Factor

Scale experiment E uses S, M, and L strata within the main experiment. For each task, the baseline serialized-input target is set to 25%, 50%, or 75% of the selected model's effective input budget. Effective budget first subtracts system declarations, tool schemas, output reserve, and safety margin. Final actual input tokens come from provider usage and request capture. Nominal percentages are used only to construct tasks.

| Level | Planned target | Construction | Main purpose |
|---|---|---|---|
| S | About 25% of effective input budget | Shorter initial material and fewer preliminary steps | Check whether a mechanism adds fixed overhead |
| M | About 50% of effective input budget | Medium history, files, and verification records | Check main effects |
| L | About 75% of effective input budget | Multi-file dependencies, many tool round trips, and long outputs | Check compaction, cache, and recovery boundaries |

The model window, system declarations, tool definitions, and task content must be fixed before the main experiment. If the available budget cannot construct L, rebuild the task corpus and baseline. Acceptance criteria and hidden constraints may not be truncated merely to reach the target length.

## 4. Task Sample, Repeats, and Randomization

### 4.1 Corpus Structure

Tasks must be resettable, verifiable, free of private data, and traceable to a fixed task package. The plan uses four task families, each covering a typical long-horizon process.

| Task family | Typical work | State and evidence anchors |
|---|---|---|
| Repository maintenance and test repair | Modify multiple files, inspect tests, repair regressions, and complete validation | Goal, constraints, commit/file versions, test evidence, completed and pending items |
| Research and report synthesis | Extract facts, conflicts, and evidence from fixed material and produce a bilingual or non-bilingual deliverable | Source references, limitations, versions, validation results, and final delivery |
| Migration or refactoring | Cross-file interface changes, compatibility checks, and staged validation | Dependency digests, intermediate artifacts, rollback boundaries, and incremental-validation state |
| Interruption recovery and delivery audit | Interrupt at preset checkpoints, resume, handle new input, and audit final delivery | Active position, completed items, tool pairs, evidence validity, and user-confirmation state |

Each task includes a frozen initial repository or material commit, full goal, acceptance criteria, scripted checkpoints, deterministic scorer, and reference state anchors. Tasks share no cacheable prefix, working directory, or evidence state.

### 4.2 Pilot and Main Samples

- **Calibration pilot.** Select 3 representative tasks per size level, giving 9 tasks across 3 size strata, and run each task once under each of 4 arms, for `9 tasks × 4 arms = 36` planned runs. The purpose is to validate instrumentation, usage fields, cache attribution, safety checks, recovery checks, and evaluators. Pilot data are used only for instrument calibration and variance estimation.
- **Main experiment.** Each size stratum contains 12 tasks, with 3 tasks from each of the 4 families. All 3 size strata total 36 independent tasks. Each task is repeated 3 times under each arm, for `36 tasks × 4 arms × 3 repeats = 432 runs`.
- **Task-level pairing.** The same task uses identical initial state, goal, tool permissions, and checkpoint sequence across arms. Task IDs are independent across size strata, avoiding simple truncation of one long task into supposedly independent samples.
- **Ordering and randomization.** A preregistered balanced order and fixed random seed arrange arms and repeats within each task and size stratum. Every run starts from a clean execution directory, independent session, and cleared execution environment.
- **Blinded rating.** Automated acceptance uses fixed tests. If human quality scoring is used, each deliverable is independently evaluated by at least two raters with arm labels hidden, and inter-rater agreement is reported.

## 5. Control Conditions and Operational Definitions

### 5.1 Fixed Conditions

The main experiment fixes model and provider snapshot, reasoning settings, system and developer instructions, tool names and schema order, sandbox, network permissions, working-directory reset procedure, initial corpus commit, acceptance tests, timeout settings, and execution order. If the provider changes the model snapshot or service behavior during the experiment, pause, record response versions, time, and boundary, and treat later runs as a new phase that cannot be pooled directly with the old phase.

### 5.2 A Native Execution

Preserve native Thread state, context compaction, file reads, and validation. The observation layer records only request usage, tool events, file versions, tests, compaction events, and recovery position. A may not alter task difficulty through extra Skills, system prompts, or preloaded material.

### 5.3 B Persistent Task State

At task start, a new Round, post-compaction, or resume, Context Broker supplies the current effective goal, constraints, completed items, pending items, result references, and execution position. B may close or interrupt a session and reassemble from external state, but it does not enforce byte-stable Frozen Base or automatically skip evidence validation. The B-versus-A difference is limited to state assembly and recovery paths.

### 5.4 C Frozen Base

Task-versioned Project Context, Task Work Context, and Task Input Dialogue form Frozen Base, which records constituent-byte hashes and an outer digest. Ordinary requests project the base and dynamic execution material in stable order. Execution compaction may select only Execution scope. Before installation, the system validates digests, goal and constraint versions, tool pairing, and evidence references. Unknown scope, unprovable ownership, or version conflict fails closed.

### 5.5 D Evidence Reuse and Incremental Validation

Every reusable receipt contains at minimum an artifact ID, content hash, version, source Round, validation command or check ID, test outcome, environment fingerprint, dependency digests, constraint/acceptance versions, and validity period.

The system may reuse an existing read or validation only when all depended-on source, lock files, data, configuration, environment, acceptance criteria, and validator versions match. Any dependency change invalidates the receipt and triggers the minimum required rerun. To preserve observability, the evaluator independently records the read and validation set required by the reference solution, aligning repeated operations in A, B, and C with reuse decisions in D. Reuse hits, invalidations, missed invalidations, and false acceptance are recorded separately.

## 6. Metrics and Common Definitions

### 6.1 Primary Metrics

| Metric | Level | Definition |
|---|---:|---|
| Total input tokens | Request, Round, task | Provider-defined total input tokens. Cached reads, cache writes, and uncached input are reported separately under the verified schema and are not added when containment is unclear. Retries and compaction requests count |
| Cached input tokens | Request, Round, task | Input tokens reported by the provider as cache reads. Preserve raw field names |
| Cache-miss input tokens | Request, Round, task | Provider-reported uncached input tokens, reported separately from cache writes |
| Output tokens | Request, Round, task | Provider-reported output tokens, including retries, summaries, and execution output |
| Cache-hit rate | Request, task | Computed across requests after summing within a task, as defined in 6.2 |
| Tool calls | Task | Total tool-call attempts, with successful, failed, and retried counts reported separately |
| Repeated reads | Task | Body reads after the first read of the same artifact content hash and version |
| Repeated validations | Task | Re-executions after the first execution of the same validation identity and dependency digests |
| Task completion rate | Task | Proportion of eligible tasks passing all predefined acceptance tests and criteria. Timeouts and failures remain in the denominator |
| State-recovery accuracy | Checkpoint, task | Unweighted proportion of required restored state anchors matching authoritative facts, with critical-anchor omissions listed separately |
| Final-deliverable completeness | Task | Proportion of predefined required deliverables that exist, parse, pass specified checks, and satisfy acceptance |
| Cumulative cost | Task, experiment | Actual model charges or usage-based cost from an approved rate card, including all retries, cache reads/writes, and output |

Additional observations include wall-clock time, context-reconstruction count, compaction count, input size before and after compaction, tool errors, recovery attempts, human quality ratings, evidence-expiration events, and safety-gate blocks.

### 6.2 Token and Cache Definitions

Each request first retains raw provider usage fields and the field-definition version. Normalize as follows only when provider documentation or original billing shows that cached reads and uncached input are mutually exclusive and additive.

```text
I_total(r)    = I_cached(r) + I_uncached(r)
I_total(T)    = sum(I_total(r))
I_cached(T)   = sum(I_cached(r))
I_uncached(T) = sum(I_uncached(r))
O_total(r)    = provider-reported output tokens
```

If the provider also reports `I_cache_write`, record its raw field and containment relationship first. Include it in total input only when field definitions and billing specify that it belongs there. Never treat it automatically as a third additive item. Compute `T_total(r) = I_total(r) + O_total(r)` only when provider definitions confirm input and output are additive.

The task-level token-weighted input cache-hit rate is the ratio of totals across all requests.

```text
CHR_read = I_cached(T) / I_total(T) × 100%
```

When the provider definition clearly distinguishes cache miss from cache write and they are mutually exclusive in the relevant definition, also report the auxiliary definition.

```text
CHR_read_vs_miss = I_cached(T) / (I_cached(T) + I_uncached(T)) × 100%
```

Request-level hit rates may not be averaged to produce the task-level hit rate. If the provider does not report cache fields or field semantics cannot be confirmed, the hit rate is missing and may not be filled with zero, byte proxies, or guesses. Cache writes priced differently are reported separately in cost. Request capture must distinguish cache causes from business retries and preserve request order and session/warm state.

### 6.3 Repeated Reads, Repeated Validations, and Recovery Accuracy

Only tool operations that return artifact body content count as read events. Metadata, directory listings, and read-only status queries do not count as body reads. Each artifact uses `(artifact_id, version, sha256)` as its identity. If the same identity is read again because valid dependencies are unchanged, every read beyond the first counts as a repeated read.

Validation identity is defined as

```text
verify_id = hash(test_or_command + target_set + dependency_digests + environment_fingerprint + validator_version)
```

Every execution beyond the first for the same `verify_id` counts as repeated validation. Failed and retried validations count too. In D, a correctly skipped validation with a valid receipt counts as a reuse hit. An incorrect skip or incorrect acceptance counts as a missed invalidation and stale-evidence false acceptance.

Task specifications list required anchors for each scripted recovery point, including the original goal, effective constraints, current status, completed items, pending items, current execution position, verified conclusions, evidence references, and next action. Accuracy at each recovery point is matched required anchors divided by total required anchors. The task-level result averages across recovery points, with critical-anchor omission events reported separately. Critical anchors include the original goal, hard constraints, completed verified results, and unpaired tool calls.

### 6.4 Final-Deliverable Completeness and Task Completion

Final-deliverable completeness is evaluated against the task's predefined required-deliverable list. The primary binary metric is 1 when all required deliverables exist, parse, and pass specified checks. The secondary fraction metric is passed required deliverables divided by total required deliverables. If human quality scoring is used, raters apply a fixed rubric independently. File presence alone cannot replace a quality guardrail.

Task completion requires all predefined acceptance criteria to pass and final-deliverable completeness to equal 1. Timeouts, budget exhaustion, unresolved state conflicts, and failed acceptance all count as incomplete with a reason category retained.

### 6.5 Cumulative Cost

Cost prioritizes original provider billing and reconciles against local capture by task, Round, request, retry, and cache class. If only aggregate billing is available, model cost is calculated from provider usage under a rate card fixed before the experiment and explicitly labeled modeled cost. The rate card records currency, effective date, cached-read, cache-write, uncached-input, and output prices. Neither local test wall time, proxy bytes, nor Mock Provider counts may be converted into monetary values.

## 7. Cache Conditions and Diagnostic Track

The main experiment uses standard fresh-session behavior. Each task and repeat begins in a new Thread, while multi-turn tool calls within the task share that Thread. Tasks do not share cache prefixes. This observes cache changes inside long-horizon tasks while reducing cross-task contamination.

A separate cache diagnostic track replays fixed request sequences covering an initial request, tool round-trip continuation, appended user input, a new Round, Resume, and compaction replacement within the same Thread. It compares cold sessions with warmed same-session requests side by side, recording request ordinal, prefix-change position, request-body hash, provider cache fields, and server request ID. The diagnostic track explains prefix and cache mechanisms. Its results do not enter the main task completion, cost-savings, or quality sample.

## 8. Run Data, Observability Layers, and Privacy

Each run preserves the following sanitized records.

1. Run manifest, including model and provider identity, parameters, code commit, task-package commit, tool-schema hash, configuration hash, rate-card version, and random seed.
2. Per-request record, including a structured summary or authorized full sanitized capture of model-visible message sequence, request hash, response ID, provider usage, time, and retry reason.
3. Tool and process record, including tool identity, input/output summary, exit code, file-version hash, validation execution, and interruption position.
4. State and evidence record, including TaskWorkingState revision, RoundResult, Evidence, Artifact, Frozen Base digest, compaction replacement digest, and recovery receipt.
5. Outcome record, including automated acceptance, final-delivery manifest, state-recovery anchors, blinded human rating, and deviation log.

MCP returns, WorkStore snapshots, and actual model requests are distinct observation layers. Observing only a tool return or `PREPARED` status cannot prove that the model received the specified context. Where authorized, the main experiment must capture actual request-layer evidence or host-attested request digests, as described in E03 and E04 (EV-004, EV-014). Mock Provider is used only for local instrumentation and fault-injection validation, and its synthetic counts cannot enter real-model cost, cache, or task-completion results.

All raw logs, credentials, account information, local paths, and real user data remain in a controlled private environment. Public data contain only sanitized derived records, hashes, aggregates, analysis code, and deviation notes. A credential, unauthorized-access, or private-data leak triggers an immediate stop and a preserved security-incident record.

## 9. Statistical Analysis, Sample Size, and Stopping Conditions

### 9.1 Primary Comparisons

- Q1 compares B with A.
- Q2 compares C with B and analyzes RH3 in compaction and recovery event subsets.
- Q3 compares D with C.
- The full combination compares D with A for overall economic and quality-guardrail assessment.
- Q4 tests treatment-by-scale interactions across S, M, and L.

Before pairing, the three repeats for a task-arm are aggregated to one task-level value using the preregistered arithmetic mean (or a preregistered median for skewed counts). Strictly positive token and cost metrics use paired geometric mean ratios with task-bootstrap 95% confidence intervals. Repeated-work counts and reopening rates that can be zero use paired arithmetic mean differences or ratios, or a prespecified hurdle model, with zeros retained and no unregistered pseudocount. Completion, deliverable completeness, and recovery accuracy use paired risk or mean differences with confidence intervals. Stratified mixed-effects models may serve as prespecified sensitivity analyses with task random intercepts, with model form and missing-data handling fixed in the protocol. Primary contrasts use Holm correction to control family-wise error. Interactions and exploratory subgroups are labeled exploratory.

### 9.2 Sample Size and Power

The planned main sample contains 36 independent tasks per arm and 3 repeats per task, for 432 runs. The pilot estimates per-task variance, repeat correlation, and missingness. If simulation-based power analysis shows less than 80% power at the minimum practical effect, increase the number of independent tasks before the main experiment and keep the number of repeats per task unchanged. Adding samples only to favorable arms after seeing main-experiment treatment results is prohibited.

### 9.3 Stopping Conditions

**Safety conditions requiring an immediate stop and review.**

- Unauthorized access to real user configuration, Threads, databases, credentials, or files outside the workspace.
- Unconfirmed failure in state ownership, process cleanup, tool pairing, or persistence.
- Undelimited secrets, account information, or private content appearing in provider traffic, logs, or derived artifacts.
- Compaction or recovery silently losing a critical goal, verified result, or evidence reference.

**Conditions requiring pause and instrument repair.**

- Request-capture coverage in any primary arm falls below 99%, or missing or unreconcilable provider usage fields affect more than 1% of requests.
- The model snapshot or provider behavior changes outside the plan.
- Three consecutive runs fail with the same infrastructure error.

**Task and experiment budget conditions.**

- A task stops on completion, a preregistered timeout, a tool-call ceiling, task token/cost exhaustion, or a terminal provider error. Exact ceilings are fixed in the formal authorization and run manifest. Cancellations or reruns may not be represented as completion.
- The whole main experiment stops when the 432 planned runs finish or a safety or instrumentation condition triggers. The main phase performs no optional early stopping based on efficacy.
- A run may be replaced only when the task never started and a pre-run infrastructure failure is proven. Failures, timeouts, parsing errors, and state conflicts after start remain results and are analyzed through completion and missing-data mechanisms.

## 10. Hypothesis-to-Decision Mapping

| Hypothesis | Primary comparison | Support rule | Contradictory or revision evidence |
|---|---|---|---|
| RH1 Context externalization | B vs A | Uncached input falls at least 15% or recovery accuracy rises at least 5 percentage points, with quality guardrails passed | Effect misses threshold, external state drifts, or quality drops more than 2 percentage points |
| RH2 Stable-base separation | C vs B, especially L | Uncached input falls at least 15% or cached-read share rises at least 5 percentage points, with base and quality guardrails passed | No cache/continuity benefit, repeated materialization raises input, or base is inconsistent |
| RH3 Compaction preserves completed state | C vs B on compaction/recovery events | Completed-item reopening rate falls at least 5 percentage points or recovery accuracy rises at least 5 percentage points, with zero critical loss | Any silent loss of critical goal, result, tool pair, or evidence reference |
| RH4 Independent state/evidence persistence | B, C, and D vs A | Recovery accuracy after interruption or new Round rises at least 5 percentage points and references agree | Inexplicable critical-field drift, frequent conflict, or recovery overhead offsets benefit |
| RH5 Evidence reuse and incremental validation | D vs C | Repeated reads or validations fall at least 30%, with zero stale-evidence false acceptance and quality guardrails passed | Insufficient savings, missed invalidation, or stale evidence accepted |
| RH6 Task-centered assembly and economics | D vs A, D vs C | Cumulative cost falls at least 15%, cache definitions hold, and quality guardrails pass | Omissions increase, fixed overhead offsets savings, or cache improvement fails to reduce cost |

Each hypothesis concludes as `SUPPORTED`, `INCONCLUSIVE`, `CONTRADICTED`, or `INVALID_RUN`. When a confidence interval covers both no effect and the minimum practical effect, label it `INCONCLUSIVE`. Guardrail failures and negative results are reported explicitly.

## 11. Reproducible and Public Release Package

Each formal experiment should freeze and publish the following metadata before execution, while actual raw content remains private under privacy and safety rules.

1. Versioned run manifest, preregistration, hypotheses, primary comparisons, and stopping rules.
2. Task package, initial commit, acceptance scripts, scripted checkpoints, and state-recovery anchors.
3. Model and provider versions, parameters, prompt and tool-schema hashes, rate-card version, and environment fingerprint.
4. Observer and instrumentation validation report, including actual request-layer coverage, usage completeness, and log-redaction checks.
5. Publishable sanitized derived data, aggregates, analysis code, deviation list, and quality-rating records.

Raw files and public derivatives use separate artifact identifiers and hashes. Analysis scripts must reconstruct primary tables and confidence intervals from public derived data. Data that fail public-release requirements may not be cited as public evidence.

## 12. Current Execution Status and Launch Gate

- No arm (A, B, C, or D) has been run for this plan, and no real model request has been sent. Arm A requires an approved host/model run and real request-and-usage capture. Arm B additionally requires the approved host adapter and the same capture capability. C, D, and their relevant Core contracts remain unimplemented.
- Launch requires an approved model and budget, an environment that captures real requests and usage, an isolated workspace, redaction checks, peer review of the evaluator, and new execution authorization.
- A and B are not yet executable on the audited host because approved real-host request-and-usage capture is not implemented or verified. C and D remain `BLOCKED_BY_PRECONDITION` until the Frozen Base/compaction protection and R01 persistence contracts required by C are complete.
- Before real Codex Host permissions, Thread/Turn behavior, Hooks, and request capture are verified, no main-experiment conclusion may be extrapolated from Mock Provider or component tests (E04, EV-010, EV-011, EV-014).

The currently publishable scientific output remains the problem definition, architectural hypotheses, implementation boundary, and this reproducible protocol. Experimental results will be released separately after execution, verification, and user acceptance.
