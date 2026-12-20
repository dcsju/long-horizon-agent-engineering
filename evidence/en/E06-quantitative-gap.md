# E06 — Quantitative and Cost Evidence Gap

**Upstream records:** EV-016, EV-023, EV-036  
**Evidence level:** `OBSERVED` absence of original billing/cache datasets in the audited corpus  
**Claim boundary:** this release publishes no fictional token counts, cache-hit percentages, dollar amounts, or efficiency savings.

## What exists

- Local protocol tests and context-size byte proxies.
- Source-level references showing that usage fields such as `inputTokens`, `cachedInputTokens`, `cacheWriteInputTokens`, and `outputTokens` can exist in protocol/source structures.
- Design formulas and planned metrics for future controlled experiments.

## What does not exist

- No original model provider bill or invoice.
- No per-request real input, cached input, cache-write input, or output token record.
- No real cache-hit-rate calculation with a documented denominator.
- No cumulative real project cost or A/B cost saving measurement.
- No completed real-Codex long-horizon experiment measuring task completion, recovery accuracy, or repeated work.

## Consequence for the research

The cost chapter must remain an analytic structure and experimental protocol. Proxy bytes may demonstrate that a local serializer produced a certain envelope size, but they cannot be substituted for provider tokens. Any future cost claim must report provider-reported input breakdown, output tokens, cache-hit definition, request count, pricing source, retries, and experiment duration from preserved raw data.

