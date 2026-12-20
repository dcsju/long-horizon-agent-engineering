# Evidence Index

**Machine-readable index:** [`evidence/evidence-index.json`](../../evidence/evidence-index.json)  
**Release:** 0.1.0  
**Evidence cutoff:** 2026-12-20 (Asia/Shanghai)

This index maps public claims to private source artifacts by identifier, relative path, SHA-256, date, status, publication decision, and unresolved limits. The public repository does not redistribute the private originals. Instead, it contains newly written summaries in [`evidence/en/`](../../evidence/en/) and the paired Chinese summaries in [`evidence/zh-CN/`](../../evidence/zh-CN/).

## 1. Status vocabulary

| Status | Meaning |
|---|---|
| `OBSERVED` | Directly observed in a preserved artifact or command output |
| `EVIDENCED` | Supported by a preserved technical artifact, test, or source reference |
| `SOURCE_VERIFIED` | Confirmed against the pinned source tree, not at runtime |
| `IMPLEMENTED` | Code or fixture exists, without implying safe or verified end-to-end use |
| `UNIT_TESTED` | Component tests passed against local inputs or fakes |
| `SMOKE_TESTED` | Local fixture components ran and were cleaned up; not host-level proof |
| `RUNTIME_VERIFIED` | Observed at runtime on a stated platform and scope |
| `DESIGN_ONLY` | Specified but not implemented or run |
| `UNVERIFIED` | Insufficient direct evidence |
| `BLOCKED_BY_PRECONDITION` | Required authority, implementation, or runtime fact is absent |

These tags can compose. For example, Windows process-tree behavior is `RUNTIME_VERIFIED` on Windows x64, while POSIX cleanup and a real Codex host remain `UNVERIFIED` and `BLOCKED_BY_PRECONDITION`.

## 2. Public evidence records

| Public record | Claim supported | Primary original IDs | Key limitation |
|---|---|---|---|
| [E01](../../evidence/en/E01-acceptance-experiment.md) | One local MCP process completed two Rounds; `v01` failed and `v01b`/`v01c` passed | EV-021, EV-022, EV-023, EV-024 | No model request or desktop-thread observation; proxy bytes only |
| [E02](../../evidence/en/E02-test-baseline.md) | Current local regression is 109/109 and S3-B focused suite is 88/88 on Node 26.14.0 | EV-014, EV-024, EV-025, EV-026, EV-036 | Tests use local fakes/components; symlink sub-assertion EPERM note |
| [E03](../../evidence/en/E03-core-source-audit.md) | Source audit is pinned to tag `rust-v0.171.0-alpha.13.2` / commit `ad9d659a...`; patches are design-only | EV-002, EV-003, EV-004, EV-012, EV-013 | Binary equivalence and build are unverified; no Core patch run |
| [E04](../../evidence/en/E04-s3b-safety-boundary.md) | Executor refuses unapproved or preparation-phase execution; local Windows/recovery safeguards exist | EV-010, EV-011, EV-014 | No real host/model request; POSIX runtime unverified; not a ready product |
| [E05](../../evidence/en/E05-compaction-consistency-risk.md) | Pinned source contains a compaction durability/order risk; remediation is design-only | EV-004, EV-012, EV-013 | No implemented fix or Core fault-injection run |
| [E06](../../evidence/en/E06-quantitative-gap.md) | Corpus has no real billing, cache usage, hit rate, or A/B cost dataset | EV-016, EV-023, EV-036 | No quantitative efficiency or cost-saving claim is permitted |

## 3. Curated evidence families

### Reports EV-001 through EV-014

Fourteen formal reports were inventoried. EV-001/002 record early prototype and black-box observations; EV-003/004 pin and audit the public source; EV-005/006 are superseded design history; EV-007/008/009 cover Frozen Base, extension compatibility, and configuration isolation decisions; EV-010/011 record S3-A/S3-B preparation; EV-012/013 define the V0.5/V0.5.1 patch strategy; EV-014 records EVT-PRE-01 safety work and current test results. Full metadata and SHA-256 values are in the JSON index.

### Architecture EV-015 through EV-020

These six entries cover the V0.3.1 formal baseline, V0.4 Frozen Base/Elastic Execution draft, compaction recovery protocol, native compatibility supplement, WorkStore compatibility audit, and architecture evolution history. They are design and audit evidence, not runtime proof.

### Experiments EV-021 through EV-026

Three experiment directories are retained: `v01` failed its assertion; `v01b` and `v01c` passed local two-Round checks. Three historical test logs record 21/21, 50/50, and 29/29. The current independent rerun fixes the release baseline at 109/109 full and 88/88 S3-B-focused, while historical logs remain unchanged.

### Manifests EV-027 through EV-036

| Manifest | Anchored file verification |
|---|---|
| EV-027 V0.2 | 13/14 through Git; 14/14 on disk. `source-clone.log` is ignored by `*.log`, so status is `PARTIALLY_VERIFIED` |
| EV-028 V0.3.1 | 16/16 |
| EV-029 V0.4 draft | 12/12 |
| EV-030 plugin enhancement | 12/12 |
| EV-031 S2 | 16/16 |
| EV-032 S3-A | 16/16 |
| EV-033 S3-B | 35/35 |
| EV-034 V0.5 | 20/20 |
| EV-035 V0.5.1 | 13/13 |
| EV-036 EVT-PRE-01 | 17/17; its `delivery_state` is a pre-commit snapshot superseded by current `HEAD` |

## 4. Quantities that are evidence-backed

| Quantity | Value | Definition / denominator | Permitted interpretation |
|---|---|---|---|
| Current full local tests | 109/109 | Node test summary; 0 failed, 0 skipped | Local regression state only |
| Current focused S3-B tests | 88/88 | Node test summary; 0 failed, 0 skipped | Local S3-B component and Windows runtime state only |
| Historical V0.1 tests | 21/21 | Archived test log | Earlier snapshot |
| Historical S3-B preparation tests | 29/29 focused; 50/50 full | Archived logs | Earlier snapshot |
| `v01c` initial Round 2 proxy | 6,006 UTF-8 bytes | Serialized context envelope; `token_count=null` | Local serializer proxy only |
| `v01c` expanded Round 2 proxy | 7,517 UTF-8 bytes | Expanded serialized context; not exact tokens | Local serializer proxy only |
| Real model requests in audit work | 0 | Local/offline test and safety runs | No model-cost or cache conclusion |
| Model bills / invoices | 0 files | Audited corpus | No monetary claim |

## 5. Publication decisions

- `sanitized_summary_only`: the private original remains preserved; only newly written summaries are public.
- `sanitized_derivative_only`: a newly derived aggregate may be public after review; the raw execution artifact stays private.
- `reference_only` / `private_reference_only`: identifiers, metadata, and hashes are public; the artifact is not redistributed.
- `private_excluded`: configuration backups, runtime databases, raw traces, generated protocol dumps, local paths, and unreachable private Git objects.

The JSON index lists each of the 150 canonical corpus files with byte size, SHA-256, and disposition. It contains relative logical paths and metadata, never private file contents.

