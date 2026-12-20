# E05 — Compaction Persistence Consistency Risk

**Upstream records:** EV-004, EV-012, EV-013  
**Evidence level:** `SOURCE_VERIFIED` risk analysis plus `DESIGN_ONLY` remediation  
**Status:** no Core code was changed and no fault-injection run against Core was performed for this release.

## Risk described by the audit

The pinned-source audit identified a mismatch between live history publication and durable checkpoint commit. In the inspected replacement path, live memory can be updated before multiple independent rollout records are durably written, while persistence failure is collapsed or not propagated strongly enough to prevent a success result. A later crash could therefore leave an apparently installed in-memory replacement without a recoverable durable checkpoint. Other related gaps include read-modify-write races, SQLite projection lag, metadata failure, and old readers silently skipping unknown records instead of failing closed.

## Proposed invariants

`EVT-R01` proposes a prepare-durable-publish sequence under a per-thread history commit fence:

1. capture a validated snapshot under the commit fence;
2. allocate stable checkpoint and batch identities;
3. append one versioned checkpoint bundle with an explicit commit marker, checksum, and predecessor revision/ordinal;
4. flush/read back at the declared durability level;
5. publish live state only after verification;
6. reconcile projection and metadata from durable storage without reporting a false success.

The proposal distinguishes `Confirmed`, `FailedNotWritten`, `Indeterminate`, and `Conflict`, and requires old-version readers to be unable to open enhanced data until a namespace or reader gate proves fail-closed behavior.

## Limits

This is a design and source audit, not an implemented fix or a measured failure rate. Every proposed invariant still needs fault injection, crash recovery, old/new reader compatibility, concurrency, and resume/fork testing.

