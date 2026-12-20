# Source Inventory

**Release:** 0.1.0  
**Inventory cutoff:** 2026-12-20 (Asia/Shanghai)  
**Scope:** the private research workspace, the clean EvolveTask Git mirror, all reachable commits and branches, formal audit and architecture reports, source files, tests, experiment scripts, raw experiment directories, audit manifests, and generated protocol dumps.

> This repository is independent research. It is not an OpenAI or Codex official project and has not been endorsed by OpenAI. The original private artifacts remain preserved in their source workspace; this public repository contains newly written bilingual synthesis and sanitized evidence records.

## 1. Inventory result

The audited private workspace contained **1,716 files**. After removing the clean Git mirror and the two generated protocol-dump trees, the canonical corpus contains **150 files**. A further **1,451 files** under `audits/codex-app-server-protocol-schema/` and `audits/codex-app-server-protocol-ts/` are generated from an installed product and are excluded from public redistribution.

| Corpus group | Files | Bytes | Role | Public disposition |
|---|---:|---:|---|---|
| `audits/` | 58 | 1,040,497 | 14 formal reports, 11 manifests, scans, evidence, helper scripts | Hashes and sanitized summaries only |
| `docs/` | 10 | 209,114 | data model, API, configuration notes, seven architecture documents | Sanitized summaries only |
| `src/` | 10 | 149,126 | WorkStore, service, context broker, MCP server/client, CLI | Reference only; not redistributed |
| `tests/` | 13 | 222,738 | 12 test files and one helper | Reference only; not redistributed |
| `scripts/` | 9 | 366,061 | acceptance experiment, S3 isolation executor and S3-B modules | Reference only; not redistributed as a product |
| `experiments/` | 3 | 5,035 | S3-B template, schema and protocol | Protocol description only |
| `fixtures/` | 10 | 14,223 | local synthetic Skill/MCP/Hook/provider fixtures | Reference only; not redistributed |
| `evidence/` | 29 | 1,410,679 | config backups, logs, three experiment runs, SQLite and JSONL traces | Sanitized aggregates only; private data excluded |
| `data/` | 4 | 450,830 | runtime WorkStore database, WAL/SHM and MCP transport audit | Private; excluded |
| Root metadata | 4 | 10,450 | project instructions, Skill, package metadata and readme copies | Reference only |

The clean Git mirror tracks **113 files** across **22 reachable commits**. There is one branch (`main`) and one tracked remote-tracking branch (`origin/main`). At audit time the mirror was clean and `HEAD == origin/main == 179cacd1178d28da6acf9b07e90db9c2fd369f5f`; tree SHA-1 was `d99e08716ba18392d34dd8afc5ce48595309fcdf`. The remote repository is private and is not copied into this public repository.

## 2. Version and evidence rules

- The Git mirror is the authoritative version anchor for tracked source, tests, scripts, and reports.
- The private workspace is authoritative for uncommitted local evidence such as `audits/source-clone.log`, raw experiment directories, and generated scans.
- A conflict between the workspace root and Git mirror is recorded explicitly; the newer clean Git version is used for technical status, while the root copy is listed as stale.
- `evidence/evidence-index.json` records SHA-256, byte size, formation date, evidence type, public disposition, and unresolved limits for 36 curated records and all 150 canonical corpus files.
- Runtime files under the private `data/` directory are hashed only as a capture-time snapshot. Later private WorkStore activity can change those bytes; public validation does not regenerate the index.
- Only relative logical source paths are published. Local usernames, absolute paths, machine identifiers, configuration values, credentials, account data, billing data, and raw private logs are not copied.

### Root-versus-mirror differences

The mirror and workspace root contain 104 byte-identical shared paths. Five shared paths differ, and four repository-management files exist only in the mirror:

| Path | Difference | Interpretation |
|---|---|---|
| `AGENTS.md` | Root describes the older Core-blocked phase; mirror records the pinned source and V0.3.1 state | Root copy is stale |
| `README.md` | Same stale/current divergence | Mirror is canonical |
| `audits/audit-manifest-v0.2.json` | `generated_at` differs by sub-second formatting | Immaterial timestamp difference |
| `evidence/experiment-run-v01c.txt` | Line-ending/hash difference; decoded text agrees | Formatting only |
| `evidence/test-run-v0.1.txt` | Line-ending/hash difference; decoded text agrees | Formatting only |
| `.gitattributes`, `.gitignore`, `REMOTE_MANIFEST.sha256`, `REPOSITORY_SCOPE.md` | Present only in mirror | Repository scope metadata |

The original `REMOTE_MANIFEST.sha256` registers 33 early files and is historical; it is not the current 113-file inventory.

## 3. Formal report inventory

| Evidence ID | Report | Date | Version / verification | Current status | Public disposition | Open issues |
|---|---|---|---|---|---|---|
| EV-001 | `audits/01_现有原型资产审计.md` | 2026-12-19 | Mirror match; 21-test historical log | External WorkStore/MCP prototype implemented and tested | Sanitized summary only | No Core-native request/context isolation |
| EV-002 | `audits/02_Codex_Core源码与调用链审计.md` | 2026-12-19 | Historical black-box audit | Protocol and binary observations only | Sanitized summary only | Superseded in part by pinned-source audits |
| EV-003 | `audits/02A_Codex_Core匹配源码获取与版本核对.md` | 2026-12-19 | Pinned tag and commit, clean source tree | Source baseline fixed | Sanitized summary only | Desktop binary equivalence and build remain UNVERIFIED |
| EV-004 | `audits/03_Codex_Core双上下文源码级调用链审计.md` | 2026-12-19 | Pinned commit `ad9d659a...` | SOURCE_VERIFIED analysis | Sanitized summary only | No runtime isolation, exact tokenizer, or cache attribution |
| EV-005 | `audits/04_EvolveTask双上下文最小Core补丁设计.md` | 2026-12-19 | Historical design | DESIGN_ONLY; superseded naming | Sanitized summary only | Never implemented |
| EV-006 | `audits/05_EvolveTask四层上下文与成果沉淀架构补充报告.md` | 2026-12-19 | Historical design | Superseded by V0.3.1 three-layer/three-space model | Sanitized summary only | Historical only |
| EV-007 | `audits/06_EvolveTask_V0.4架构草案交付报告.md` | 2026-12-19 | Draft delivery | Candidate architecture | Sanitized summary only | No bill, cache, or quality experiment |
| EV-008 | `audits/07_EvolveTask_V0.4_原生兼容与插件增强模式审计.md` | 2026-12-19 | Source audit | Extension capabilities and limits documented | Sanitized summary only | Runtime isolation UNVERIFIED |
| EV-009 | `audits/08_EvolveTask_V0.4_原生配置隔离与插件生命周期审计.md` | 2026-12-19 | Source audit | Configuration ownership model designed | Sanitized summary only | EnhancementOverlay not implemented |
| EV-010 | `audits/09_EvolveTask_V0.4_S3-A_Native与Enhanced隔离实验准备报告.md` | 2026-12-19 | Read-only preparation | A-G scenarios not executed | Sanitized summary only | G BLOCKED_BY_PRECONDITION |
| EV-011 | `audits/10_EvolveTask_V0.4_S3-B_实验执行器准备与冒烟测试报告.md` | 2026-12-19 | Local executor + smoke | Historical 29/29 and 50/50 logs | Sanitized summary only | No real Codex host or model request |
| EV-012 | `audits/11_EvolveTask_V0.5_最小破坏式Core增量补丁实施策略研究报告.md` | 2026-12-20 | Source mapping + design | Patches DESIGN_ONLY | Sanitized summary only | Missing build environment and runtime validation |
| EV-013 | `audits/12_EvolveTask_V0.5.1_审查意见闭环与实施前置补充.md` | 2026-12-20 | Review closure | Strict ownership/scope/R01 design | Sanitized summary only | Patches not implemented |
| EV-014 | `audits/13_EvolveTask_EVT-PRE-01_S3-B实验执行器安全前置修复报告.md` | 2026-12-20 | Current HEAD; independently rerun 88/88 and 109/109 | Windows runtime + local component safety work | Sanitized summary only | POSIX runtime and real host remain UNVERIFIED |

## 4. Architecture and source inventory

### Architecture documents

Seven architecture Markdown files were audited: `README.md` (V0.3.1 baseline), `DRAFT_V0.4_FROZEN_BASE_ELASTIC_EXECUTION.md`, `EXECUTION_COMPACTION_RECOVERY.md`, `NATIVE_COMPATIBILITY_PLUGIN_ENHANCEMENT.md`, `AUDIT_COMPATIBILITY.md`, `V0.4_DESIGN_EVOLUTION.md`, and `CHANGELOG.md`. They are design and source-audit records. None demonstrates a running Core implementation.

### Implemented external prototype

| Area | Source files | Current verified state | Limitation |
|---|---|---|---|
| WorkStore | `src/db.mjs`, `src/constants.mjs`, `src/util.mjs` | SQLite WAL schema with immutable append-only tables, audit hash chain, idempotency | No schema migration or external signing |
| Lifecycle service | `src/service.mjs` | Project/Task/Round/Result, versioned state and local map, two-phase projection | External workflow only; not Core-native |
| Context broker | `src/context-broker.mjs`, `src/mcp-schema.mjs` | P0-P4 default assembly and precise expansion | UTF-8 byte proxy; no model tokenizer |
| MCP adapter | `src/mcp-server.mjs`, `src/mcp-client.mjs`, `src/cli.mjs` | Ten MCP tools and transport audit | Tool delivery does not prove model-input delivery |
| S3-B safety executor | `scripts/s3-isolation-experiment.mjs`, `scripts/s3-b/*.mjs` | Plan, preflight, denial, recovery components, Windows process-tree runtime | Real host execution remains blocked; not a ready-to-use isolation product |
| Acceptance/experiments | `scripts/run-acceptance-experiment.mjs`, `experiments/s3-b/*`, `fixtures/*` | Local two-round and component fixtures | Synthetic/local evidence only |

No executable implementation of `EVT-P01`, `EVT-P02`, `EVT-P03`, `EVT-P04`, `EVT-R01`, `EVT-R02`, `FrozenBaseSnapshot`, `TaskModeBinding`, `CompactionScopePolicy`, or `CompactedCheckpointBundle` was found. They are design proposals or source-audit findings.

## 5. Experiment and evidence inventory

| Artifact | Version / date | Result | Allowed public statement | Excluded material |
|---|---|---|---|---|
| `evidence/experiment/2026-12-19-v01/` | 2026-12-19 | Assertion `FAILED` | Failure is retained; no semantic pass claim | Raw DB, responses, audit trace, PID and local paths |
| `evidence/experiment/2026-12-19-v01b/` | 2026-12-19 | Two-round protocol `PASSED` | Local MCP fixture passed; token_count null; proxy 6,006 bytes | Raw DB, responses, audit trace, PID |
| `evidence/experiment/2026-12-19-v01c/` | 2026-12-19 | Two-round protocol `PASSED` | Final formal sample; initial 6,006 bytes, expanded 7,517 bytes, proxy only | Raw DB, responses, audit trace, PID |
| `evidence/test-run-v0.1.txt` | 2026-12-19 | 21/21 passed | Historical prototype regression | Raw terminal log beside sanitized summary |
| `audits/evidence/s3-b-unit-test-results.log` | 2026-12-19 | 29/29 passed | Historical S3-B preparation snapshot | Raw terminal log |
| `audits/evidence/s3-b-test-results.log` | 2026-12-19 | 50/50 passed | Historical full regression snapshot | Raw terminal log |
| Current offline rerun | 2026-12-20 | 109/109 full; 88/88 S3-B-focused | Current package state under Node.js 26.14.0 | Raw logs not required for public claim |

The experiment summaries are not model calls: the formal v01c result records `codex_desktop_thread_directly_observed=false` and no exact model token count. No source artifact contains a real model bill, invoice, cache-hit rate, or real `inputTokens`, `cachedInputTokens`, `cacheWriteInputTokens`, or `outputTokens` measurements.

## 6. Evidence-integrity results

- Rehashing the anchored manifests found: v0.3.1 16/16, v0.4-draft 12/12, plugin-enhancement 12/12, S2 16/16, S3-A 16/16, S3-B 35/35, V0.5 20/20, V0.5.1 13/13, and EVT-PRE-01 17/17.
- V0.2 was **13/14** through Git and 14/14 on disk because `audits/source-clone.log` is ignored by `*.log`; it is marked `PARTIALLY_VERIFIED`.
- The EVT-PRE-01 manifest was generated before the eventual commit and therefore records a historical pre-commit state. Current `HEAD` and clean working tree supersede that delivery-state field.
- The original private Git history includes unreachable amended objects and path-bearing reports. It must not be copied or migrated. This public repository has a new, empty initial history.

## 7. Excluded material

The following is retained privately and excluded from the public repository: configuration backups and diffs; SQLite/WAL files; raw MCP request, response, and trace logs; process IDs and local paths; generated protocol schema/TypeScript trees; ASAR excerpts; binary scans; source clone logs; private repository snapshots and Git objects; upstream Codex source; and implementation code or fixtures that have unclear redistribution or safety boundaries.

## 8. Reproduction

From the parent directory of this repository, the evidence metadata can be rebuilt with:

```powershell
node .\long-horizon-agent-engineering\scripts\build_evidence_index.mjs . .\long-horizon-agent-engineering\evidence\evidence-index.json
```

The script reads only the private audited corpus and writes hashes, byte counts, statuses, and exclusion decisions. It does not copy source content.
