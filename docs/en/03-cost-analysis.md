# 03. Cost Analysis

> **Claim boundary.** The audited corpus contains no original provider bill or invoice, no real per-request input/cached/cache-write/output token record, no measured cache-hit rate, and no completed A/B cost experiment. This chapter is therefore an accounting framework and causal analysis, not a report of realized savings. No numeric token, currency, or efficiency result is claimed here.[E06](../../evidence/en/E06-quantitative-gap.md) EV-016 EV-023 EV-036

## 3.1 Why long-horizon cost is a lifecycle problem

In a long task, each model sampling has its own prompt and output. Tool calls add latency and may generate additional rounds of file reads, command output, and verification. Compaction can reduce the next active prompt, but it also performs its own request and may alter later prefix-cache behavior. Retrying a failed request, reconstructing context after resume, or repeating work already completed can add requests without advancing the deliverable. Cumulative cost is therefore the sum of a sequence of lifecycle events, not merely the size of the final visible conversation.[E03](../../evidence/en/E03-core-source-audit.md) [E06](../../evidence/en/E06-quantitative-gap.md) EV-004 EV-016

Two accounting mistakes are especially easy to make. First, input tokens, cached input tokens, cache-write tokens, output tokens, and reasoning-output tokens are different fields whose inclusion relationships depend on provider definitions. Second, a proxy for serialized bytes is not a provider Token count. If those categories are added naively, or if local byte proxies are presented as tokens, both the total and the apparent cache-hit rate become wrong.[E06](../../evidence/en/E06-quantitative-gap.md) EV-023

## 3.2 Cost components to measure separately

The minimum useful decomposition follows.

1. **Cached input.** Provider-reported input tokens for which a cache hit is claimed, with the exact provider field and scope recorded.
2. **Uncached input.** Input tokens not served from cache under the provider's definition. If the provider separately reports cache-write input, record that field and its inclusion relationship before adding it.
3. **Output.** Provider-reported output tokens, including a separately reported reasoning-output breakdown only when the provider's definition states whether it is additive or already included.
4. **Repeated tool/IO activity.** Counts of repeated file reads, searches, command executions, test runs, and repeated verifications. These activities may add provider tokens through later requests and also consume local compute, I/O, and wall time. They are not automatically equal to extra tokens.
5. **Context rebuild and compaction.** Inputs and outputs of compaction/summary requests, plus any later request growth caused by re-materializing a checkpoint or stable base. Their cost is observable only when those requests are captured separately or linked to the same job.
6. **Retries and repairs.** Provider retries, interrupted calls, failed verification loops, and recovery runs that do not produce new accepted output.
7. **Non-provider resources.** Local CPU, storage, process time, and human review must be reported separately from provider token charges unless the billing statement explicitly includes them.

For each metric, retain the observation plane. It may be provider response usage, provider invoice, request capture, local process metrics, or WorkStore task events. An invoice can validate aggregate charges, while per-request usage explains which lifecycle events produced them. Neither substitutes for the other.[E03](../../evidence/en/E03-core-source-audit.md) [E06](../../evidence/en/E06-quantitative-gap.md) EV-004

## 3.3 Correct normalization and calculation rules

The following symbolic rules apply only after the raw provider usage schema and billing definition have been verified. Let request or billing line be `r`.

### 3.3.1 Input and cache

If the provider defines cached input and uncached input as disjoint additive parts of total input, normalize them with the following equations.

```text
I_total(r)   = I_cached(r) + I_uncached(r)
I_total(T)   = Σ I_total(r)
I_cached(T)  = Σ I_cached(r)
I_uncached(T)= Σ I_uncached(r)
```

Only under that verified definition can the token-weighted input cache-hit rate be calculated with the following equation.

```text
Token-weighted input cache-hit rate = I_cached(T) / I_total(T) × 100%
```

The denominator and aggregation method must be stated. A request-weighted ratio, such as the fraction of requests with any cached tokens, answers a different question and must not be labeled a Token hit rate. If the provider's “total input” already includes or excludes cached Tokens differently, transform fields only according to the provider's documented semantics. Otherwise leave the calculation undefined rather than double-counting. Cache-write input is not automatically a third additive component of `I_total`. Add it only when raw definitions and the bill show that it is separately charged or separately counted.[E06](../../evidence/en/E06-quantitative-gap.md) EV-016

### 3.3.2 Output and total occupancy

Record output and reasoning output as reported in the provider usage object.

```text
O_total(r) = provider-reported output tokens for request r
```

Reasoning output is often reported as a detail of output, but that relationship must be verified. Do not compute `O_total + O_reasoning` unless the provider explicitly states that they are disjoint additive fields. Likewise, “total tokens” is defined by the provider's usage object. If it is additive under that definition, it may be expressed with the following equation.

```text
T_total(r) = I_total(r) + O_total(r)
```

If field inclusion is unclear, report the provider's total field verbatim with its raw schema and leave derived quantities unset.[E06](../../evidence/en/E06-quantitative-gap.md)

### 3.3.3 Monetary cost

Provider monetary cost is computed only from a preserved price source and raw usage, using the provider's applicable rate for each category in the following equation.

```text
C_provider = Σ_r [
    I_cached(r)   × P_cached
  + I_uncached(r) × P_uncached
  + any separately billed cache-write input × P_cache_write
  + O_total(r)    × P_output
]
```

`P_*` must identify currency, model, tier, effective date, and the original source (bill, pricing record, or authenticated usage export). Discounts, credits, batch multipliers, long-context tiers, taxes, and rounding must be applied according to the provider record rather than guessed. If any required price or usage component is absent, label the result “not computable from retained data”. Absent data cannot be replaced by zero.[E06](../../evidence/en/E06-quantitative-gap.md) EV-016

A cache-saving comparison is a separate, counterfactual analysis using the following equation.

```text
ΔC_cache = Σ_r [(P_uncached - P_cached) × I_cached(r)]
```

This expression is meaningful only if both prices and cache eligibility are verified, other request behavior is held constant, and any separate cache-write premium is subtracted where applicable. It is not an observed invoice saving by itself.[E06](../../evidence/en/E06-quantitative-gap.md)

### 3.3.4 Compaction, repeated work, and cumulative cost

Compression has costs as well as potential savings. A complete comparison should include summary-request input and output, any retries, future re-materialization or re-expansion, and the effect on later cached/uncached input. A compression strategy can reduce visible history yet increase cumulative cost if it disrupts prefix reuse, triggers extra summary calls, or causes repeated work.

Repeated work should be counted as an event stream before being related to token usage. Each event should record whether it caused a new model request, reused a cached result, or merely consumed local resources. If a context rebuild occurs inside a request that would have been sent anyway, its tokens are already part of that request. Counting the same tokens again as a separate “rebuild cost” would double count. Only additional requests, deferred outputs, or independently measured compute/storage should be added as separate costs.[E03](../../evidence/en/E03-core-source-audit.md) EV-004 EV-012

Cumulative provider cost is the sum over all billing lines for the complete task window, including compaction, retries, recovery, and failed branches. Cumulative execution cost adds independently measured non-provider resources in a separate column. Both should be paired with quality and completion outcomes, because a cheaper run that fails or produces an incomplete deliverable is not evidence of efficiency.[E06](../../evidence/en/E06-quantitative-gap.md) EV-016

## 3.4 What quantitative evidence exists today

The audited corpus provides only the following quantities, all with narrow interpretations.

- The `v01c` local acceptance sample reports `token_count = null` and UTF-8 byte proxies of **6,006 bytes** for the initial second-Round context and **7,517 bytes** after expansion. These are serializer-size observations under `UTF8_BYTE_PROXY_V1`, not model tokens, billed input, or cache measurements.[E01](../../evidence/en/E01-acceptance-experiment.md) EV-023
- The current local test rerun records **109/109** full tests and **88/88** focused S3-B tests. Earlier preserved logs record **21/21**, **29/29**, and **50/50**. These establish local verification states and are not model usage or economic measurements.[E02](../../evidence/en/E02-test-baseline.md) EV-014 EV-024 EV-025 EV-026 EV-036
- The safety report records **0** real model requests, **0** real authentication/API key use, **0** real Codex experiment processes, and **0** real-environment modifications in its audited run. These are execution counts, not cost estimates.[E04](../../evidence/en/E04-s3b-safety-boundary.md) EV-014
- The mock provider returns `input_tokens`, `output_tokens`, and `total_tokens` as zero in its completed synthetic response object. Those values are deterministic fixture constants, not provider usage.[E04](../../evidence/en/E04-s3b-safety-boundary.md) EV-014
- Source and protocol inspection shows that fields such as `inputTokens`, `cachedInputTokens`, `cacheWriteInputTokens`, `outputTokens`, and `reasoningOutputTokens` can exist. The corpus contains no real observed values for them and no demonstrated per-region attribution.[E03](../../evidence/en/E03-core-source-audit.md) EV-002 EV-004
- No original model provider bill or invoice, no cache-hit-rate dataset, no cumulative project charge, and no completed real-Codex long-horizon experiment were found.[E06](../../evidence/en/E06-quantitative-gap.md) EV-016 EV-036

Accordingly, the only defensible quantitative statement is that the local corpus established proxy sizes, test counts, and the absence of real model requests. It did not establish monetary expenditure, real token counts, cache-hit percentage, or any savings.[E06](../../evidence/en/E06-quantitative-gap.md)

## 3.5 Cost mechanisms that remain hypotheses

The following relationships are plausible and useful for experiment design, but none has been measured in the corpus.

| Mechanism | Why it could affect cost | Required observation |
|---|---|---|
| Stable-base / elastic-execution split | May protect stable items and preserve a reusable prefix while allowing execution history to shrink | Actual request order, cached/uncached input per request, and output tokens across control and treatment |
| Context growth | Larger inputs can increase prompt tokens and may exceed model or budget thresholds | Request-level input by task phase plus compaction events |
| Compaction | Can reduce later active input but adds summary usage and can disturb prefix reuse | Pre/post request series, compaction inputs/outputs, repeated summaries, and quality |
| Repeated reads and verification | May add tool latency, extra model requests, and local resources | Event log keyed to request ID, result cache/invalidation decision, and incremental resource use |
| Recovery and context rebuild | May restore correctness after interruption but consume additional input/output and retries | Resume/fork event, restored checkpoint, requests caused by recovery, and correctness |
| Output-heavy work | Long reports or code generation may dominate output charges even when input is cached | Provider output and reasoning-output fields separated from input |

The table is an evaluation plan, not a claim that these mechanisms already save or add a particular amount of money.[E06](../../evidence/en/E06-quantitative-gap.md) EV-004 EV-016

## 3.6 Minimum evidence required for a future cost claim

A publishable cost result should preserve, at minimum, the following items.

1. the complete task-window provider usage or billing export, with model, provider, timestamps, request/call linkage, tier, and currency.
2. raw input, cached-input, cache-write-input, output, and reasoning-output fields exactly as reported.
3. the provider's field-definition version and the formula used to map raw fields to `I_total`, `I_cached`, `I_uncached`, and output totals.
4. separate accounting for compaction/summary requests, retries, recovery, fallback, and failed branches.
5. tool-read, tool-call, and verification counts linked to request IDs, so repeats and duplicates can be distinguished from necessary new work.
6. quality, task completion, final artifact completeness, and state-recovery accuracy, because cost comparison without outcomes is incomplete.
7. raw data restrictions and privacy decisions, with sanitized aggregate reproduction artifacts.

The cost formula must refuse to compute a value when usage semantics or pricing are absent. This fail-closed reporting rule is more informative than filling gaps with assumptions.[E06](../../evidence/en/E06-quantitative-gap.md) EV-016 EV-036

## 3.7 Conclusion

Long-horizon economic sustainability depends on lifecycle events that occur across requests. These include compaction, cache-prefix changes, duplication, recovery, and retries. The current corpus supports an analytic decomposition of those events but not a financial result. The next step is a controlled experiment that captures raw provider usage and prices, normalizes only verified fields, and reports quality alongside cumulative cost. Until such evidence exists, all benefit statements remain hypotheses.[E06](../../evidence/en/E06-quantitative-gap.md) EV-004 EV-013 EV-014
