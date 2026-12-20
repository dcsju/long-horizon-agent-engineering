# E02 — Current Offline Test Baseline

**Upstream records:** EV-014, EV-024, EV-025, EV-026, and EV-036  
**Verification date:** 2026-12-20  
**Environment:** Windows x64, Node.js v26.14.0, local/offline execution only.

## Current rerun

| Command | Tests | Passed | Failed | Node-reported skipped | Scope |
|---|---:|---:|---:|---:|---|
| `npm test` | 109 | 109 | 0 | 0 | Full local prototype and S3-B component suite |
| `npm run test:s3b` | 88 | 88 | 0 | 0 | Focused S3-B safety, recovery, process-tree, RPC and mock-provider suite |

The full suite printed an internal diagnostic that creating a symlink was unavailable (`EPERM`); the enclosing path-safety test still passed and the Node test summary reported `skipped=0`. The working tree remained clean after the commands.

## Historical snapshots retained separately

| Snapshot | Result | Meaning |
|---|---|---|
| V0.1 prototype log | 21/21 passed | Earlier prototype regression state |
| S3-B preparation focused log | 29/29 passed | Earlier S3-B component state |
| S3-B preparation full log | 50/50 passed | Earlier repository regression state |

The historical logs are not overwritten by the current rerun. Passing tests supports the behavior exercised by local tests and fakes only. It does not demonstrate real Codex host loading, a real model request, OS-crash durability on POSIX, or production safety of an executable isolation product.

