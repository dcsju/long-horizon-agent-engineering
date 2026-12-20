# Long-Horizon Agent Engineering

**Context Continuity, Execution State Persistence, and Evidence Reuse**

English | [简体中文](README.zh-CN.md)

> **Independence notice.** This is an independent research repository. It is not an OpenAI or Codex official project. OpenAI has not commissioned, reviewed, approved, participated in, or endorsed this work. Product names are used only to identify the systems and discussions addressed by the research.

**Release** 0.1.0  
**Evidence cutoff** 2026-12-20 (Asia/Shanghai)  
**Languages** English and [Simplified Chinese](README.zh-CN.md)

## 1. Core Statement

> The objective is not merely to make models smarter or context windows larger. It is to make long-horizon AI work persistent, recoverable, verifiable, and economically sustainable.

## 2. Scope of This Release

This repository turns a private collection of long-horizon agent research into a public, reviewable, bilingual package. It focuses on context continuity, execution-state persistence, lifecycle management, cache and cost measurement, verification, evidence reuse, and product interfaces that can be evaluated without requiring a full rewrite of an agent runtime.

The public package contains newly written synthesis, sanitized evidence summaries, source mappings, diagrams, contribution rules, and reproducible metadata scripts. It does not redistribute the private research workspace, SQLite databases, raw traces, configuration backups, local paths, credentials, upstream Codex source or binaries, generated protocol dumps, or the private EvolveTask Git mirror. The complete inventory and exclusion decisions are recorded in the [Source Inventory](research/en/00_SOURCE_INVENTORY.md) and [Evidence Index](research/en/00_EVIDENCE_INDEX.md).

## 3. Current Evidence Status

| Area | Evidence-backed status in release 0.1.0 | Boundary |
|---|---|---|
| External WorkStore and MCP prototype | Implemented externally and locally tested. The final local sample `v01c` completed two Rounds in one MCP process. The earlier `v01` assertion failure is retained. | This is not Core-native context isolation. The model-visible request and desktop Thread were not observed. [E01](evidence/en/E01-acceptance-experiment.md) |
| Current offline regression | Windows x64 under Node.js v26.14.0 reported 109/109 full tests and 88/88 S3-B-focused tests, with zero failures and zero Node-reported skips. A symlink `EPERM` diagnostic means one sub-assertion was not exercised. | This is not evidence of a real host, POSIX runtime, or production safety. [E02](evidence/en/E02-test-baseline.md) |
| Pinned Codex Core audit | The source is pinned to tag `rust-v0.171.0-alpha.13.2` and commit `ad9d659a8491fc5169a00dcf7b7e6ca8a87adf69`. Request, compaction, rollout, resume, and accounting paths were audited at source level. | No Core build or patch was run. Desktop build equivalence remains `UNVERIFIED`. [E03](evidence/en/E03-core-source-audit.md) |
| Local safety and recovery components | Plan, preflight, refusal, StageJournal, owned-root, loopback Mock Provider, and Windows process-tree lifecycle are implemented and locally tested. Windows runtime behavior was verified on the stated scope. | Real host execution remains `BLOCKED_BY_PRECONDITION` at exit code 9. POSIX runtime and controller-sudden-death cleanup remain `UNVERIFIED`. [E04](evidence/en/E04-s3b-safety-boundary.md) |
| Frozen Base, evidence reuse, and Core changes | Architecture only or `DESIGN_ONLY`. `EVT-P01` to `EVT-P04`, `EVT-R01`, `EVT-R02`, `FrozenBaseSnapshot`, `TaskModeBinding`, `CompactionScopePolicy`, and `CompactedCheckpointBundle` are not implemented. | No runtime effectiveness or native isolation claim is supported. [E05](evidence/en/E05-compaction-consistency-risk.md) |
| Real long-horizon and economic data | No original provider bill, real per-request cache or token dataset, cache-hit calculation, completed long-horizon task, or A/B saving measurement exists. | No token, currency, hit-rate, completion, or savings claim is made. [E06](evidence/en/E06-quantitative-gap.md) |

The authoritative status vocabulary and row-by-row status are maintained in [00_STATUS_MATRIX.md](research/en/00_STATUS_MATRIX.md).

## 4. Eight-Chapter Research Guide

The formal bilingual research document consists of eight chapters. English and Chinese editions have matching section structure, evidence boundaries, data, and conclusions.

| Chapter | English | 简体中文 | Focus |
|---|---|---|---|
| 01 | [Research Background](docs/en/01-research-background.md) | [研究背景](docs/zh-CN/01-research-background.md) | Why long-horizon work is a lifecycle problem |
| 02 | [Problem Observations](docs/en/02-problem-observations.md) | [问题现象](docs/zh-CN/02-problem-observations.md) | Context growth, compaction, cache, repeated work, and state continuity |
| 03 | [Cost Analysis](docs/en/03-cost-analysis.md) | [成本结构](docs/zh-CN/03-cost-analysis.md) | Token and cache accounting framework without invented cost data |
| 04 | [Core Research Hypotheses](docs/en/04-core-hypotheses.md) | [核心研究假设](docs/zh-CN/04-core-hypotheses.md) | Testable hypotheses and claim conditions |
| 05 | [Architecture Proposal](docs/en/05-architecture.md) | [架构方案](docs/zh-CN/05-architecture.md) | Lifecycle model, Frozen Base, Elastic Execution, ledgers, broker, and boundaries |
| 06 | [Experimental Design](docs/en/06-experimental-design.md) | [实验设计](docs/zh-CN/06-experimental-design.md) | Controlled A/B arms, metrics, validity rules, and analysis plan |
| 07 | [OpenAI Product and Engineering Proposals](docs/en/07-openai-product-proposals.md) | [面向 OpenAI 的产品与工程建议](docs/zh-CN/07-openai-product-proposals.md) | Seven discussion proposals and their evidence limits |
| 08 | [Limitations and Open Questions](docs/en/08-limitations.md) | [已知限制与未解决问题](docs/zh-CN/08-limitations.md) | Missing implementation, experiments, safety boundaries, and validation gates |

## 5. Phase 1 Research Records

The phase-one inventory is available in both languages. It records source paths, versions, formation dates, evidence status, publishability, exclusions, research chronology, and the current status matrix.

| Record | English | 简体中文 |
|---|---|---|
| Source inventory | [00_SOURCE_INVENTORY.md](research/en/00_SOURCE_INVENTORY.md) | [00_SOURCE_INVENTORY.md](research/zh-CN/00_SOURCE_INVENTORY.md) |
| Evidence index | [00_EVIDENCE_INDEX.md](research/en/00_EVIDENCE_INDEX.md) | [00_EVIDENCE_INDEX.md](research/zh-CN/00_EVIDENCE_INDEX.md) |
| Research timeline | [00_RESEARCH_TIMELINE.md](research/en/00_RESEARCH_TIMELINE.md) | [00_RESEARCH_TIMELINE.md](research/zh-CN/00_RESEARCH_TIMELINE.md) |
| Status matrix | [00_STATUS_MATRIX.md](research/en/00_STATUS_MATRIX.md) | [00_STATUS_MATRIX.md](research/zh-CN/00_STATUS_MATRIX.md) |

## 6. Evidence Pack

The evidence summaries are sanitized derivatives. They preserve the distinctions between observed local behavior, source-level verification, test coverage, design proposals, and missing evidence.

| ID | English summary | 简体中文摘要 | What it supports |
|---|---|---|---|
| E01 | [Local two-round acceptance experiment](evidence/en/E01-acceptance-experiment.md) | [本地两轮验收实验](evidence/zh-CN/E01-acceptance-experiment.md) | External MCP behavior, idempotency, logical clearing, and byte proxies |
| E02 | [Current offline test baseline](evidence/en/E02-test-baseline.md) | [当前离线测试基线](evidence/zh-CN/E02-test-baseline.md) | Local regression counts and test-scope limits |
| E03 | [Pinned Core source audit](evidence/en/E03-core-source-audit.md) | [Codex Core 源码审计基线](evidence/zh-CN/E03-core-source-audit.md) | Source-level call-chain findings and unimplemented gaps |
| E04 | [S3-B safety boundary](evidence/en/E04-s3b-safety-boundary.md) | [S3-B 安全执行器边界](evidence/zh-CN/E04-s3b-safety-boundary.md) | Local authorization, recovery, and process-tree safeguards |
| E05 | [Compaction persistence risk](evidence/en/E05-compaction-consistency-risk.md) | [压缩持久化一致性风险](evidence/zh-CN/E05-compaction-consistency-risk.md) | `EVT-R01` source risk and design-only invariants |
| E06 | [Quantitative evidence gap](evidence/en/E06-quantitative-gap.md) | [数量与成本证据缺口](evidence/zh-CN/E06-quantitative-gap.md) | Exact absence of billing, cache, cost, and long-horizon datasets |

Machine-readable provenance is stored in [evidence-index.json](evidence/evidence-index.json). It records 36 curated evidence entries, metadata and hashes for 150 canonical private-corpus files, exclusion dispositions, and the release verification baseline. The script [build_evidence_index.mjs](scripts/build_evidence_index.mjs) regenerates that sanitized metadata from an authorized private source workspace.

## 7. Architecture and Lifecycle Diagrams

The diagrams have matching structure in both languages and distinguish design targets from implemented boundaries.

| Diagram | English | 简体中文 |
|---|---|---|
| Frozen Base and Elastic Execution | [SVG](diagrams/en/frozen-base-architecture.svg) | [SVG](diagrams/zh-CN/frozen-base-architecture.svg) |
| Lifecycle, checkpoint, and recovery | [SVG](diagrams/en/lifecycle-and-recovery.svg) | [SVG](diagrams/zh-CN/lifecycle-and-recovery.svg) |

The four SVGs are generated by [build_diagrams.mjs](scripts/build_diagrams.mjs), which uses only Node.js built-in modules.

## 8. Methods, Glossary, and References

- [Research methodology](research/methodology.md) explains evidence collection, claim grading, sanitization, bilingual review, and release gates.
- [Glossary](research/glossary.md) defines the shared English and Chinese terminology.
- [References](research/references.md) records repository-internal evidence identifiers, upstream source attribution, and non-redistributed material boundaries.

## 9. Reproducing and Validating Locally

The public repository is designed for offline inspection. Its current scripts use only Node.js built-in modules, generate diagrams with no network access, and do not call any model API.

### 9.1 Public metadata and diagram checks

Run these commands from the repository root with Node.js v26.14.0 or another compatible Node.js release.

```powershell
node --version
node -e "const fs=require('node:fs');const d=JSON.parse(fs.readFileSync('evidence/evidence-index.json','utf8'));console.log(JSON.stringify({release:d.generated_for_release,records:d.records.length,corpus:d.root_corpus_inventory.length}))"
node scripts/build_diagrams.mjs diagrams
node scripts/validate_release.mjs
git status --short
```

The JSON check should print `{"release":"0.1.0","records":36,"corpus":150}`. The diagram command regenerates the four deterministic SVG files. The release validator performs offline structure, bilingual-pair, link, evidence, security, identity, and reachable-Git-history checks; it exits `0` with top-level `"status":"pass"`. A clean committed checkout should leave `git status --short` empty.

### 9.2 Authorized private-corpus reproduction

Regenerating the evidence index requires the separately preserved private source workspace and its clean EvolveTask Git mirror at `github/evolvetask`.

```powershell
node scripts/build_evidence_index.mjs <private-source-workspace> evidence/evidence-index.json
```

The script reads hashes and metadata but does not copy raw source content into the public repository. Public readers without those private materials can inspect the checked-in index and summaries but cannot independently rerun this command. The regression baseline reported in E02 came from the authorized source workspace using `npm test` and `npm run test:s3b`. The full prototype, fixtures, and raw logs are intentionally not redistributed here.

## 10. License, Privacy, and Contributions

The repository is released under the [MIT License](LICENSE), copyright 2026 dcsju and contributors. The license applies to the newly written content distributed in this repository. It does not cover private originals that remain unpublished, upstream Codex source or binaries, or third-party material governed by another license.

Public evidence contains no credentials, private account or billing data, local usernames, absolute paths, host identifiers, private configuration, or raw databases and traces. See [CONTRIBUTING.md](CONTRIBUTING.md) for bilingual rules on evidence discipline, bilingual synchronization, privacy, offline tests, third-party licenses, and independence statements.

## 11. Release 0.1.0

Release 0.1.0 is the initial public package. Its full contents are recorded in [CHANGELOG.md](CHANGELOG.md). It publishes research framing, hypotheses, architecture boundaries, an experimental plan, product discussion proposals, limitations, sanitized evidence, bilingual diagrams, and reproducible metadata. It does not publish completed Core changes, real long-horizon outcomes, provider bills, cache measurements, or evidence of economic savings.
