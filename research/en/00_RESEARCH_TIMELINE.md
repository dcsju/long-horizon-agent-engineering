# Research Timeline

**Time zone:** Asia/Shanghai (UTC+08:00)  
**Cutoff:** 2026-12-20  
**Version anchor:** EvolveTask Git mirror `main` at `179cacd1178d28da6acf9b07e90db9c2fd369f5f`

The timeline distinguishes repository events, report claims, and verification performed for this release. Commit times are authoritative for tracked history; raw experiment timestamps are expressed in UTC by their source files and normalized here as 2026-12-19 evening local time.

## 2026-12-19

| Local time | Event | Evidence | Durable output |
|---|---|---|---|
| 11:29–11:38 UTC (19:29–19:38 local) | Three local acceptance runs: `v01` failed assertion, `v01b` passed, `v01c` became the formal passing sample | EV-021 to EV-023 | Raw experiment directories; two-Round local MCP evidence |
| 20:01:10 | Initial V0.1 prototype and Core audit committed (`6bd5858`) | EV-001, EV-002 | WorkStore/MCP prototype, tests, initial reports |
| 20:03:20 | Evidence line endings normalized and initial manifest refreshed (`6e16bb3`) | EV-024, EV-027 | Reproducible initial baseline |
| 20:52:43 | Four-layer context/Core audit design documented (`97bc0ee`) | EV-005, EV-006 | Historical candidate design |
| 20:56:52 | Revised to three architecture layers and three context spaces (`c8e105d`) | EV-015 | Formal V0.3.1 baseline |
| 21:16:29 | Frozen Base + Elastic Execution draft committed (`da5ef6a`) | EV-016, EV-020 | Candidate architecture and lifecycle model |
| 21:18:13 | V0.4 delivery report and manifest (`5879421`) | EV-007, EV-029 | Frozen Base decision record |
| 21:41:50–21:42:18 | Native compatibility/plugin enhancement audit and manifest (`37a3c44`, `26d102d`) | EV-008, EV-018, EV-030 | Extension boundary audit |
| 22:06:22–22:07:38 | Native configuration isolation and plugin lifecycle audit (`eb3b9a5`, `0a7867e`) | EV-009, EV-031 | Baseline/overlay ownership design |
| 22:32:42–22:33:29 | S3-A Native/Enhanced isolation preparation and manifest (`59982b1`, `1188f3a`) | EV-010, EV-032 | A-G experiment definitions; none run |
| 23:29:38–23:30:04 | S3-B executor preparation, local smoke tests, and manifest (`3d49f9c`, `51c0c95`) | EV-011, EV-025, EV-026, EV-033 | Plan/preflight/refusal evidence; historical 29/29 and 50/50 tests |

## 2026-12-20

| Local time | Event | Evidence | Durable output |
|---|---|---|---|
| 00:12:06 | V0.5 minimal-change Core patch strategy committed (`6e14643`) | EV-012 | Candidate patch map: EVT-P01-P04, R01-R02 |
| 00:12:40–00:14:29 | V0.5 manifest refinements and final research manifest refresh (`edfde63` through `7fce1e3`) | EV-034 | Traceable design baseline |
| 01:18:51 | V0.5.1 ownership, scope and compaction consistency closure committed (`dae57e4`) | EV-013 | Strict classification and Prepare-Durable-Publish design |
| 01:20:18 | V0.5.1 manifest committed (`c7d2f6f`) | EV-035 | 13/13 anchored artifacts |
| 02:58:51 | EVT-PRE-01 safety precondition repair committed and pushed to private remote (`179cacd`) | EV-014, EV-036 | Windows process-tree, StageJournal recovery, owned-root, mock provider and zero-side-effect gates |
| 09:51–10:00 UTC (17:51–18:00 local) | New independent public-research task initialized in WorkStore; source inventory and fresh offline verification performed | This release | Canonical inventory, evidence index, 109/109 full and 88/88 focused tests |

## Milestones that did not complete

- Core source build: not run because the host lacked Rust/MSVC build components and an offline dependency cache.
- Real Codex host A-F Native/Enhanced isolation: not executed; G remains blocked by the absent EnhancementOverlay.
- Core patches EVT-P01 through P04 / R01 / R02: design or source-audit status only.
- Real long-horizon model experiment, billing analysis, and cache-hit measurement: no underlying raw dataset exists.

## Current checkpoint

At the cutoff, the public research release can truthfully state: an external WorkStore/MCP prototype and local S3-B safety components exist and pass their local tests; Core patch designs, real host isolation, real long-horizon behavior, and economic outcomes remain unverified.

