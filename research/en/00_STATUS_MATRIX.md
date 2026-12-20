# Status Matrix

**Cutoff:** 2026-12-20 (Asia/Shanghai)  
**Baseline:** Git mirror `179cacd1178d28da6acf9b07e90db9c2fd369f5f`; release verification under Node.js v26.14.0 on Windows x64  
**Rule:** “Implemented”, “tested”, “source-verified”, “runtime-verified”, “design-only”, and “unverified” are not interchangeable. An entry inherits only the scope evidenced below.

| Topic | Current evidence-backed status | Evidence | What remains open |
|---|---|---|---|
| External WorkStore and lifecycle | **Implemented + local tests.** SQLite append-only facts, projections, idempotency, audit chain, P0-P4 assembly, 10 MCP tools | EV-001, EV-015, EV-023, EV-024, EV-036 | No Core-native request assembly; no schema migration; no exact tokenizer |
| Local two-round MCP acceptance | **Observed on local fixture.** `v01c` passed; `v01` failure retained | EV-021, EV-022, EV-023 | No real Codex desktop thread or model request observed |
| Current offline regression | **Verified locally.** 109/109 full; 88/88 S3-B-focused; 0 failed; Node reported 0 skipped | E02, EV-014, EV-036 | Not evidence of real host, POSIX runtime, or production readiness |
| Core target source | **SOURCE_VERIFIED.** Tag `rust-v0.171.0-alpha.13.2`, commit `ad9d659a...`; upstream call chains audited | EV-003, EV-004 | Desktop binary provenance and build equivalence UNVERIFIED |
| Core build environment | **OBSERVED unavailable.** Rust/Cargo/MSVC/SDK and offline cache absent at audit time | EV-003, EV-012 | No `cargo check` or Core build executed |
| Core two-context / three-space implementation | **NOT IMPLEMENTED.** No executable Core region isolation, fixed-prefix enforcement, or active context reset | EV-001, EV-004, EV-015 | Requires isolated source work, approved minimal patch, build, and tests |
| V0.3.1 three layers / three spaces | **Design baseline.** Project/Task/Result layers and Project/Task Work/Execution spaces are orthogonal | EV-015 | Documentation model, not runtime mechanism |
| V0.4 Frozen Base + Elastic Execution | **DESIGN_ONLY candidate.** Stable base, execution compaction, result persistence and resume protocol specified | EV-007, EV-016, EV-017, EV-020 | No implementation; thresholds, quality, cache and durability unverified |
| Task-mode and plugin isolation | **SOURCE_VERIFIED gap + DESIGN_ONLY.** `disabled_plugin_ids`, Hooks, MCP and `additionalContext` do not supply strict task-mode scope | EV-008, EV-009, EV-018 | Native/Enhanced isolation, trusted binding and overlay lifecycle unverified |
| S3-A scenarios A-G | **NOT EXECUTED.** A-G only defined; G lacks independent EnhancementOverlay | EV-010 | Real host loading, hook trust, request capture and cleanup behavior missing |
| S3-B local safety executor | **IMPLEMENTED / UNIT_TESTED / SMOKE_TESTED.** Local plan, preflight, denial, recovery, loopback mock provider; Windows process tree RUNTIME_VERIFIED | EV-011, EV-014, E04 | Real host execution BLOCKED_BY_PRECONDITION; POSIX runtime UNVERIFIED |
| S3-B authorization and refusal | **Verified locally.** Nine authorization paths keep nine effect counters at zero; valid preparation authorization still stops at exit 9 | EV-014, E04 | Does not authorize or prove a real execution run |
| StageJournal / owned-root recovery | **IMPLEMENTED + UNIT_TESTED + SMOKE_TESTED.** Seal, lock, reconcile, resume guards and recursive ownership checks | EV-014, E04 | Real host fault scenarios and cross-platform runs remain open |
| Compaction persistence consistency (`EVT-R01`) | **Source risk verified; remediation DESIGN_ONLY.** Live publish/durable order and error propagation risk documented | EV-004, EV-012, EV-013, E05 | Fix, reader gate, old/new compatibility and fault-injection proof absent |
| `EVT-P01` to `EVT-P04`, `EVT-R02` | **DESIGN_ONLY.** Candidate patch boundaries and invariants documented | EV-012, EV-013 | No Core code change, build, integration test, or POC |
| Real long-horizon experiment | **NOT RUN.** No real multi-hour/multi-day model task result | EV-006, EV-007, EV-012, E06 | Requires authorized controlled experiment with preserved raw usage and quality data |
| Cache hit rate and miss sources | **UNVERIFIED / no dataset.** `prompt_cache_key` existence and prefix reasoning are source observations only | EV-004, E06 | Need provider-reported cached/uncached input per request with explicit denominator |
| Billing and cumulative cost | **NO ORIGINAL BILLING DATA.** Only proxy bytes and local test wall time exist | EV-016, EV-023, EV-036, E06 | No dollar, token, or saving claim can be made |
| Duplicate work and recovery quality | **UNVERIFIED.** No real-task metrics for repeated reads, repeated verification, completion rate, or state recovery accuracy | EV-016, E06 | Must be measured in the proposed controlled experiment |
| Public release gate | **PASS only for newly written bilingual research + sanitized evidence + independent repository.** Raw private corpus excluded | Security/license audit in this release | User acceptance is still `PENDING`; upstream or implementation redistribution remains excluded |

## Stop conditions for stronger claims

Do not upgrade a row to implemented, runtime-verified, or improved unless the required artifact exists:

1. A pinned, reviewable source patch and reproducible isolated build for Core behavior.
2. Real host captures proving the actual request, compacted replacement, resume/fork behavior, and cleanup.
3. Fault injection and read-back evidence for every cross-store failure point.
4. Real provider usage with explicit cached/uncached/output breakdown for economic claims.
5. Fixed-task A/B results including task quality, completion, state recovery, repeated work, and cumulative cost.

