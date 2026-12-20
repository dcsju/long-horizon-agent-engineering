# E04 — S3-B Safety Executor Boundary

**Upstream records:** EV-010, EV-011, EV-014  
**Evidence level:** `IMPLEMENTED`, `UNIT_TESTED`, `SMOKE_TESTED`, and `RUNTIME_VERIFIED` only on the stated Windows scope  
**Publication boundary:** reference and safety analysis only; this repository does not distribute the executor as a ready-to-use product.

## Implemented safeguards

- The guarded execution entry requires explicit, unexpired authorization bound to the run identifier, plan hash, binary hash, and scenarios. Without valid authorization it fails before creating roots, spawning processes, or making model requests.
- Even a fully shaped, unexpired, correctly bound authorization ends at exit code 9 / `BLOCKED_BY_PRECONDITION` in the audited preparation phase. Nine effect counters remained zero across authorization failure paths, including filesystem, process, model request, and protected-environment effects.
- On Windows, a supervisor uses a Job Object, creates the child suspended, binds it before resume, terminates the job, waits for `ActiveProcesses=0`, and rejects raw-PID kill fallbacks when the native facility is unavailable. Local lifecycle tests covered early root exit, timeout, cancellation, and supervisor loss.
- `StageJournal` inspect/reconcile/resume preserves sealed bytes, uses a whole-life recovery lock, rejects unknown owned-root entries and unknown side effects, and exposes mode checks so resume cannot bypass authorization.
- The loopback-only mock provider separates health, model discovery, model inference, other API, and unknown requests. Default capture keeps summaries; only explicit synthetic-fixture mode retains restricted synthetic payloads.

## Scope limits

- A real Codex Host was never started. Plugin loading, hook trust, real Thread/Turn behavior, real model request capture, and A-F scenarios remain `BLOCKED_BY_PRECONDITION` or `UNVERIFIED`.
- POSIX process-group logic was exercised only through Windows-hosted component tests. Real POSIX runtime and controller-sudden-death cleanup remain `UNVERIFIED`.
- If the supervisor is forcibly killed, kernel cleanup may contain descendants, but the dead parent cannot provide a terminal receipt. The system preserves evidence rather than claiming confirmed success.
- The executor cannot be used to claim Native/Enhanced isolation or Core-native context separation.

