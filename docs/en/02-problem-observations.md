# 02. Problem Observations

> **Chapter status.** This chapter separates direct observations, pinned-source findings, local test results, design inferences, and unverified questions. The audited corpus has no real long-horizon Codex run, so the frequency and severity of most user-facing failures are explicitly unmeasured.

## 2.1 How to read the problem evidence

The observed facts are deliberately modest. The local prototype preserved task state across two Rounds, reassembled a default context, rejected an idempotency conflict, and cleared only the external active Round context after closure. Its final sample recorded a serialized-context proxy of 6,006 UTF-8 bytes for the initial second-Round context and 7,517 UTF-8 bytes after expansion. The exact model token count was `null`. These measurements demonstrate local serializer behavior and persistence, not real model context size or provider usage.[E01](../../evidence/en/E01-acceptance-experiment.md) EV-021 EV-022 EV-023

The pinned-source audit established how current Codex represents history and executes several lifecycle paths. It found no explicit task-region field in persisted response items, multiple compaction paths, atomic tool call/output pairing, coarse byte-based token estimation, and a risk in compaction replacement ordering and persistence-error propagation. These are source-level findings, not observations of a production task failing in the field.[E03](../../evidence/en/E03-core-source-audit.md) [E05](../../evidence/en/E05-compaction-consistency-risk.md) EV-004 EV-012 EV-013

The local safety and repository tests show that specific components behave as tested on the declared Windows and offline scope. They do not establish that a real Codex host loads the fixtures, that a model receives a request, or that a long task recovers accurately. No real model request, provider bill, cache-token series, or A/B quality experiment was produced by the audited work.[E02](../../evidence/en/E02-test-baseline.md) [E04](../../evidence/en/E04-s3b-safety-boundary.md) [E06](../../evidence/en/E06-quantitative-gap.md) EV-014 EV-036

## 2.2 Context growth and compression information loss

Tool-dense work naturally adds large outputs such as source files, test logs, stack traces, search results, generated patches, and repeated diagnostics. When these items enter model-visible history, later requests may carry a growing body of material whose relevance changes over time. In the audited source, tool outputs and assistant/tool items pass through history-writing and normalization paths before prompt projection. Tool calls and outputs are paired during normalization, which means an arbitrary filter that removes one side can produce invalid history.[E03](../../evidence/en/E03-core-source-audit.md) EV-004

Compaction is the mechanism that reduces active history, but the problem is not merely “shortening text.” A summary is a lossy derived representation. If a system cannot distinguish stable task constraints, accepted decisions, and verified results from transient exploratory output, then pressure to compact execution history can also threaten the authority of previously completed work. That is a design risk inferred from the present lack of task-region semantics and scope-aware compaction rules. The audited corpus does not measure how often a real model forgets a specific constraint after compaction.[E03](../../evidence/en/E03-core-source-audit.md) EV-004 EV-013

The source audit also shows that compaction is not one code path. Local, remote, asynchronous/background, manual, token-budget reset, and history-truncation routes may capture history or install replacements at different points. A patch that filters only the ordinary prompt projection can miss a background summary request or a replacement installed on a different path. A design that claims “execution only” compaction therefore needs coverage evidence across every entry and replacement path, not just a prompt screenshot.[E03](../../evidence/en/E03-core-source-audit.md) [E05](../../evidence/en/E05-compaction-consistency-risk.md) EV-004 EV-012 EV-013

Two additional failure hypotheses follow, but remain unmeasured. First, a sufficiently small or generic summary may omit file versions, failed attempts, or open constraints that a resumed agent needs. Second, repeated compaction may gradually drift, so a later summary encodes an earlier summary rather than the original evidence. The corpus contains no real long-task measurement of summary fidelity, contradiction rate, or recovery after multiple compactions.[E06](../../evidence/en/E06-quantitative-gap.md) EV-016 EV-020

## 2.3 Prefix-cache changes and uncached input

Model-visible prompts are ordered sequences. Provider prompt caching may reuse a stable prefix, but the existence of a cache key or a stable string does not prove that any tokens were cached. The source audit found that Codex can construct a prompt-cache key while server-side hit behavior still depends on the actual request prefix. It also reasoned that if dialogue appears before the work section, adding a dialogue item shifts the work section and may break reuse of that later prefix. Removing old work after a Round or placing a new boundary after a longer dialogue has similar positional consequences.[E03](../../evidence/en/E03-core-source-audit.md) EV-004

This ordering concern is a source-based inference about likely prefix behavior, not a measured cache result. The corpus confirms that protocol/source structures can report input, cached-input, cache-write-input, output, and reasoning-output fields, but it contains no observed values for a real task and no provider cache trace.[E03](../../evidence/en/E03-core-source-audit.md) [E06](../../evidence/en/E06-quantitative-gap.md) EV-002 EV-004

There are multiple plausible sources of uncached input. Each requires separate measurement.

1. **Prefix movement.** New conversation content or tool content inserted before stable material moves the later prefix.
2. **Boundary resets.** Closing a Round, beginning a new Round, or rebuilding context changes which bytes occupy the active request.
3. **Compaction replacement.** A new summary or replacement history changes the prompt sequence even when the task is unchanged.
4. **Unstable serialized fields.** Time stamps, random identifiers, per-turn sequence values, or non-deterministic tool ordering could invalidate an otherwise intended stable block if placed inside it. This is a design hypothesis unless a specific request is captured.
5. **Provider behavior.** Cache eligibility, retention duration, hashing, precision, model routing, and write policy are provider-controlled and cannot be inferred from local prompt hashes alone.

Because the corpus has no request-level cached and uncached token records, it cannot attribute any miss to one of these causes or quantify how much cost originates from each.[E06](../../evidence/en/E06-quantitative-gap.md) EV-004 EV-016

## 2.4 Repeated reading, repeated verification, and duplicate work

Long-horizon tasks may revisit files and checks after an interruption, a context boundary, or a compaction event. A resuming agent may not know whether a file was already reviewed, whether a test was executed against the current dependency graph, whether a failing check was later fixed, or whether a completed artifact is still valid. Without a reachable evidence record tied to file versions and scope, repeating reads and tests is a rational way to restore confidence. The concern is therefore a design hypothesis about missing evidence, not a count of actual duplicate actions.[E06](../../evidence/en/E06-quantitative-gap.md) EV-004 EV-016

The local prototype distinguishes two relevant mechanisms. First, it retains task state, prior results, evidence metadata, and an active task-local file map across Rounds, which is intended to make completed work discoverable after external context clearing. Second, it still requires explicit evidence and validation scope for verified conclusions and does not automatically promote a file just because it was read. These are implemented local behaviors and tests. They establish that structured reuse is mechanically possible, not that real agents will reuse evidence correctly.[E01](../../evidence/en/E01-acceptance-experiment.md) EV-001 EV-021 EV-023 EV-024

Evidence reuse itself creates a new failure surface. A cached result can become stale after a file, dependency, configuration, or environment change. A test summary can be accurate for one commit but applied to another. A tool call can return success while the intended artifact or final deliverable is incomplete. Reuse therefore needs provenance, digests or version references, validation scope, and invalidation rules. The corpus has no real-task metrics for repeated reads, repeated verification, stale-evidence reuse, or the rate at which those events change completion time or accuracy.[E06](../../evidence/en/E06-quantitative-gap.md) EV-013 EV-016

## 2.5 State loss and recovery boundaries

“State loss” can occur at several different boundaries, and mixing them obscures the remedy.

### 2.5.1 Context boundary

The audited Core source does not contain EvolveTask task-region semantics. Existing retention flags and ordinary conversation/tool history do not provide a task authority boundary. If a stable constraint exists only as ordinary history and that history is compacted, the system has no explicit native object that declares the constraint authoritative and protected. This is a source-verified capability gap. Whether a particular model actually loses the constraint is an empirical question.[E03](../../evidence/en/E03-core-source-audit.md) EV-004

The local prototype shows a narrower behavior. After Round 1 closes, `context_get` returns `CONTEXT_CLEARED` and a null active context, while Round 2 reconstructs state from the WorkStore. That result proves logical clearing of the external RoundContext and local persistence. It does not clear the Codex Thread's internal message history or prove that a real model starts a clean task context.[E01](../../evidence/en/E01-acceptance-experiment.md) EV-001 EV-021 EV-023

### 2.5.2 Compaction durability boundary

The pinned-source audit found that, in the inspected replacement path, live history and window metadata can be replaced before several independent rollout records are durably written. A later persistence failure is not reliably propagated to prevent a success result, and the records are not one atomic batch. A crash in a partial interval could therefore leave an in-memory replacement that lacks a recoverable durable counterpart. Related findings include SQLite projection lag, metadata failure ambiguity, and older readers that may skip unknown records rather than fail closed.[E05](../../evidence/en/E05-compaction-consistency-risk.md) EV-004 EV-012 EV-013

This is a source-verified risk description and design warning. The audited work did not inject failures into a built Core binary, measure a crash rate, or demonstrate an actual production recovery loss. Proposed repair `EVT-R01` remains `DESIGN_ONLY`. Its invariants require prepare–durable–publish ordering, stable checkpoint identity, read-back, explicit uncertain outcomes, and reconciliation before further sampling.[E05](../../evidence/en/E05-compaction-consistency-risk.md) EV-013

### 2.5.3 Resume, fork, and cross-store boundary

Recovery must cover ordinary Turn continuation, interruption, resume, fork, revert, compaction rebuild, and process restart. The source audit identifies rollout reconstruction as a major recovery path and distinguishes canonical rollout history from rebuildable SQLite projections. It also finds that external WorkStore state and Core history are separate stores. A successful write to one does not prove a consistent commit across both.[E03](../../evidence/en/E03-core-source-audit.md) EV-004 EV-005 EV-012

Local safety work implemented guarded StageJournal recovery, ownership checks, and explicit refusal on unknown side effects. Those are useful controls at the experiment-executor layer. They do not implement task-state recovery inside Codex, and real host resume/fork/compaction behavior remains unverified.[E04](../../evidence/en/E04-s3b-safety-boundary.md) EV-014

## 2.6 Git, report, and actual-state mismatches

Research artifacts also have a lifecycle problem. A report can describe one version while later commits legitimately update the same file. A manifest can name a file that was never tracked. A design can be mistaken for an implementation if statuses are copied without version anchors. During inventory, several concrete controls and anomalies were observed.

- Historical manifests are anchored to specific Git commits. Recomputing hashes at those anchors verified `v0.3.1` 16/16, `v0.4-draft` 12/12, plugin enhancement 12/12, S2 16/16, S3-A 16/16, S3-B 35/35, V0.5 20/20, V0.5.1 13/13, and EVT-PRE-01 17/17. Later changes to a shared changelog or script are expected version evolution, not automatically evidence corruption.[Evidence index](../../research/en/00_EVIDENCE_INDEX.md) EV-027 EV-036
- The V0.2 manifest is `PARTIALLY_VERIFIED`. Thirteen of 14 entries matched through the Git anchor, while `source-clone.log` existed on disk and matched the manifest hash but was ignored by the `*.log` rule and absent from Git. Claims that every recorded artifact is reproducible from Git therefore require correction or explicit exclusion.[Evidence index](../../research/en/00_EVIDENCE_INDEX.md) EV-027
- The aggregate audit summary was present in the working tree but not tracked by the private Git repository. Raw audit reports also contain local paths, process identifiers, and machine-specific metadata. They require sanitization before public redistribution rather than being uploaded as-is.[Source inventory](../../research/en/00_SOURCE_INVENTORY.md)
- Report status can be superseded by a later report. V0.5.1 recorded S3-B safety gaps before EVT-PRE-01 claimed their repair. V0.5.1 also explicitly noted that its own task had no real WorkStore MCP tool available. A static document cannot be treated as proof that the event it describes was persisted in WorkStore unless the corresponding receipt exists.[Evidence index](../../research/en/00_EVIDENCE_INDEX.md) EV-013 EV-014 EV-036
- Test counts and delivery state need artifact-level provenance. Historical logs preserve 21/21, 29/29, and 50/50. The current release independently reran 109/109 and 88/88. The EVT-PRE-01 manifest is a pre-commit snapshot whose delivery state is superseded by the current HEAD. These are versioned observations, not mutually contradictory totals.[E02](../../evidence/en/E02-test-baseline.md) EV-024 EV-025 EV-026 EV-036

The general engineering lesson is to treat reports, manifests, WorkStore state, code, and tests as separate evidence planes with explicit commit/version binding, digests, and reconciliation. A mismatch between a report and current files must first be classified as expected drift, untracked evidence, stale state, or actual implementation failure before it is “fixed” by overwriting history.[Evidence index](../../research/en/00_EVIDENCE_INDEX.md) EV-020 EV-036

## 2.7 Provisional problem-to-hypothesis map

| Problem symptom | What the corpus currently establishes | What remains unverified |
|---|---|---|
| Context growth | Local serialized context grew from 6,006 to 7,517 UTF-8 proxy bytes in the expanded acceptance sample. Source exposes tool-heavy history paths | Real token growth, task duration, and effect on quality |
| Compression loss | Pinned source lacks task-scope fields and has multiple compaction/install routes | Actual loss rate, contradiction rate, or forgotten constraints in real tasks |
| Cache changes | Cache key support and prefix-order reasoning are source-audited | Cached/uncached tokens, miss causes, cache-write cost, and hit rate |
| Repeated work | Structured persistence and evidence constraints exist locally | Repeated reads/tests, duplication cost, stale reuse rate |
| State recovery | External Round state reconstructs locally. Core recovery paths and durability risk are audited | Real host resume/fork, crash recovery, cross-store consistency |
| Git/report mismatch | Manifests are version-anchored. V0.2 has one ignored evidence file. Raw reports are private | Complete public release traceability until sanitized derivations replace raw files |

This table is a research agenda, not a measured failure ranking. The next chapter analyzes why those failure modes may matter economically and defines the accounting rules needed before any cost claim can be made.[E06](../../evidence/en/E06-quantitative-gap.md) EV-004 EV-013 EV-014
