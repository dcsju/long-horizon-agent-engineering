# E01 — Local Two-Round Acceptance Experiment

**Upstream records:** EV-021, EV-022, EV-023, and EV-024  
**Evidence level:** local protocol run (`OBSERVED` for local MCP behavior; `UNVERIFIED` for real Codex model requests)  
**Public status:** sanitized derivative; raw database, traces, task identifiers, and process identifiers remain private.

## What happened

- `v01` failed at the assertion layer because the harness read `undefined` instead of `IN_PROGRESS`. It remains recorded as a failed run.
- `v01b` and `v01c` passed the same two-Round local MCP acceptance protocol after the harness assertion was corrected.
- In the final sample `v01c`, one stdio MCP process completed Round 1 and Round 2. Round 2 started with default priorities `P0`, `P1`, `P2`, `P3`, and `P4`; unrelated task history, evidence payloads, and unexpanded file contents were absent from that default context.
- Re-submitting the same idempotency request reused the prior result identifier. Reusing the key with a different payload produced `IDEMPOTENCY_CONFLICT`. After Round 1 closed, `context_get` returned `CONTEXT_CLEARED` with a null active context.
- The task remained `IN_PROGRESS`, user acceptance remained `PENDING`, and the result recorded `codex_desktop_thread_directly_observed=false`.

## Quantitative boundary

The final sample reports `token_count = null`. Its `token_proxy_units` are UTF-8 bytes of the serialized context envelope under `UTF8_BYTE_PROXY_V1`, status `APPROXIMATE_UNVERIFIED`: **6,006 bytes** for the initial Round 2 context and **7,517 bytes** after expansion. These are not model tokens, billed input, or cache measurements.

## What this does not show

It does not show that a real Codex model received this context, that code completions were correct, that cache hits occurred, or that costs decreased. Full original request/response logs and SQLite files are withheld because they contain local paths, process identifiers, and raw run state.

