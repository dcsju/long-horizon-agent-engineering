# References and Source Provenance / 参考文献与来源说明

**English status.** Version 0.1.0, evidence cutoff 2026-12-20 (Asia/Shanghai). This reference list contains only the pinned public upstream source baseline, the six public evidence records E01–E06, the Phase 1 research records, and provenance notes for private materials that were not redistributed.

**中文状态。** 版本 0.1.0，证据截止 2026-12-20（Asia/Shanghai）。本来源列表只包含固定的公开上游源码基线、六份公开证据记录 E01–E06、阶段一研究记录，以及未再分发的私人材料来源说明。

## 1. Citation Rules / 引用规则

**English**

No external paper, blog, vendor guide, or unverified secondary source is cited as evidence. Upstream source statements are limited to the fixed tag, commit, and tree listed below. Local setup and host observations are cited only through E01–E06 or the Phase 1 records. Where a public summary derives from a private artifact, the private artifact is identified by an EV entry and limitation instead of a public link.

**中文**

本仓库不引用未经核验的外部论文、博客、厂商指南或二手资料作为证据。涉及上游源码的陈述仅限下列固定 Tag、Commit 与 Tree。本地环境和宿主观察只通过 E01–E06 或阶段一记录引用。公开摘要若来自私人工件，只通过 EV 条目和限制说明其来源，不提供私人正文链接。

## 2. Fixed Public Upstream Source / 固定公开上游源码

**English**

The audit baseline is the public `openai/codex` repository at tag `rust-v0.171.0-alpha.13.2`, commit `ad9d659a8491fc5169a00dcf7b7e6ca8a87adf69`, tree `9d0164b9e553af39704d2700bf3cc0c826a688ba`. The cloned source was clean and detached at that commit. Source findings are valid only for this snapshot. They do not prove that an installed desktop binary was built bit-for-bit from the same commit.

| Item | Verified value | Link or note |
|---|---|---|
| Public repository | `openai/codex` | [OpenAI Codex repository](https://github.com/openai/codex) |
| Fixed tag | `rust-v0.171.0-alpha.13.2` | [Pinned tag tree](https://github.com/openai/codex/tree/rust-v0.171.0-alpha.13.2) |
| Commit | `ad9d659a8491fc5169a00dcf7b7e6ca8a87adf69` | [Pinned commit](https://github.com/openai/codex/commit/ad9d659a8491fc5169a00dcf7b7e6ca8a87adf69) |
| Tree | `9d0164b9e553af39704d2700bf3cc0c826a688ba` | Git tree identifier recorded by the source audit |

This repository does not redistribute upstream source, binaries, generated protocol exports, symbol dumps, or compiled application extracts. No upstream license or permission is inferred here. The pinned-source evidence is therefore `reference_only`.

**中文**

审计基线为公开的 `openai/codex` 仓库，Tag 为 `rust-v0.171.0-alpha.13.2`，Commit 为 `ad9d659a8491fc5169a00dcf7b7e6ca8a87adf69`，Tree 为 `9d0164b9e553af39704d2700bf3cc0c826a688ba`。克隆源码工作树干净并停在该 Commit。源码结论只对该快照成立，不能证明已安装桌面二进制由同一 Commit 逐位构建。

| 项目 | 已核验值 | 链接或说明 |
|---|---|---|
| 公开仓库 | `openai/codex` | [OpenAI Codex 仓库](https://github.com/openai/codex) |
| 固定 Tag | `rust-v0.171.0-alpha.13.2` | [固定 Tag 树](https://github.com/openai/codex/tree/rust-v0.171.0-alpha.13.2) |
| Commit | `ad9d659a8491fc5169a00dcf7b7e6ca8a87adf69` | [固定 Commit](https://github.com/openai/codex/commit/ad9d659a8491fc5169a00dcf7b7e6ca8a87adf69) |
| Tree | `9d0164b9e553af39704d2700bf3cc0c826a688ba` | 源码审计记录的 Git Tree 标识 |

本仓库不再分发上游源码、二进制、生成协议导出、符号转储或打包应用摘录。本仓库不推断上游许可证或授权。固定源码证据因此属于 `reference_only`。

## 3. Public Evidence Records E01–E06 / 公开证据记录 E01–E06

**English**

These are the six sanitized public records that support claims in the bilingual research documents. Their original EV identifiers and private-artifact dispositions are recorded in `../evidence/evidence-index.json`.

**中文**

下列六份脱敏公开记录支持双语研究文档中的声明。其原始 EV 标识与私人工件分派状态记录在 `../evidence/evidence-index.json`。

| Record | English link | 中文链接 | EV identifiers | Scope and limit |
|---|---|---|---|---|
| E01 | [E01 Acceptance Experiment](../evidence/en/E01-acceptance-experiment.md) | [E01 本地验收实验](../evidence/zh-CN/E01-acceptance-experiment.md) | EV-021 to EV-024 | Local two-Round MCP behavior and proxy bytes only |
| E02 | [E02 Test Baseline](../evidence/en/E02-test-baseline.md) | [E02 测试基线](../evidence/zh-CN/E02-test-baseline.md) | EV-014, EV-024 to EV-026, EV-036 | Current and historical local tests only |
| E03 | [E03 Core Source Audit](../evidence/en/E03-core-source-audit.md) | [E03 Core 源码审计](../evidence/zh-CN/E03-core-source-audit.md) | EV-002 to EV-004, EV-012, EV-013 | Pinned source facts, no runtime proof |
| E04 | [E04 S3-B Safety Boundary](../evidence/en/E04-s3b-safety-boundary.md) | [E04 S3-B 安全边界](../evidence/zh-CN/E04-s3b-safety-boundary.md) | EV-010, EV-011, EV-014 | Local Windows and component safety scope |
| E05 | [E05 Compaction Consistency Risk](../evidence/en/E05-compaction-consistency-risk.md) | [E05 压缩一致性风险](../evidence/zh-CN/E05-compaction-consistency-risk.md) | EV-004, EV-012, EV-013 | Source risk and design-only remediation |
| E06 | [E06 Quantitative Gap](../evidence/en/E06-quantitative-gap.md) | [E06 数量缺口](../evidence/zh-CN/E06-quantitative-gap.md) | EV-016, EV-023, EV-036 | Absence of real billing, cache, and A/B data |

## 4. Phase 1 Research Records / 阶段一研究记录

**English**

The paired Phase 1 documents define the corpus inventory, evidence-to-claim mapping, commit timeline, and current status boundaries. They are the canonical indexes referenced by the research chapters.

| Record | English | 中文 | Purpose |
|---|---|---|---|
| Source inventory | [Source Inventory](en/00_SOURCE_INVENTORY.md) | [资料清单](zh-CN/00_SOURCE_INVENTORY.md) | Artifact identities, versions, dates, dispositions, and limits |
| Evidence index | [Evidence Index](en/00_EVIDENCE_INDEX.md) | [证据索引](zh-CN/00_EVIDENCE_INDEX.md) | E01–E06, EV families, permitted quantities, and manifest anchors |
| Research timeline | [Research Timeline](en/00_RESEARCH_TIMELINE.md) | [研究时间线](zh-CN/00_RESEARCH_TIMELINE.md) | Commit, document, experiment, and manifest chronology |
| Status matrix | [Status Matrix](en/00_STATUS_MATRIX.md) | [状态矩阵](zh-CN/00_STATUS_MATRIX.md) | Implemented, source-verified, design-only, unverified, and blocked claims |

**中文**

成对的阶段一文档定义语料盘点、证据到声明的映射、提交时间线和当前状态边界。它们是研究章节引用的规范索引。

| 记录 | English | 中文 | 用途 |
|---|---|---|---|
| 资料清单 | [Source Inventory](en/00_SOURCE_INVENTORY.md) | [资料清单](zh-CN/00_SOURCE_INVENTORY.md) | 工件标识、版本、日期、分派与限制 |
| 证据索引 | [Evidence Index](en/00_EVIDENCE_INDEX.md) | [证据索引](zh-CN/00_EVIDENCE_INDEX.md) | E01–E06、EV 家族、允许数量与 manifest 锚点 |
| 研究时间线 | [Research Timeline](en/00_RESEARCH_TIMELINE.md) | [研究时间线](zh-CN/00_RESEARCH_TIMELINE.md) | 提交、文档、实验与 manifest 时序 |
| 状态矩阵 | [Status Matrix](en/00_STATUS_MATRIX.md) | [状态矩阵](zh-CN/00_STATUS_MATRIX.md) | 已实现、源码验证、仅设计、未验证与阻断声明 |

## 5. Privacy and Provenance Notes / 隐私与来源说明

**English**

The original research corpus remains in a controlled private environment. Public links point only to sanitized E01–E06 summaries, Phase 1 records, and the machine-readable disposition ledger. Raw logs, SQLite databases, configuration backups, local paths, process identifiers, private repository addresses, binaries, generated protocol dumps, and compiled-app excerpts are withheld.

The EV identifiers in the evidence ledger connect public claims to private artifact metadata such as relative path, byte size, SHA-256, date, disposition, and limitation. This metadata does not grant access to the original bytes. Private Git commits identify historical version anchors in the timeline and are not redistributed as a public repository.

No third-party code or external document is included under an assumed license. Materials with unverified rights, private content, or unresolved release-gate failures remain excluded. Questions about access to original artifacts must be resolved under the owner's private review process before any material is added here.

**中文**

原始研究语料继续保存在受控私人环境中。公开链接只指向脱敏后的 E01–E06 摘要、阶段一记录和机器可读分派台账。原始日志、SQLite 数据库、配置备份、本地路径、进程标识、私人仓库地址、二进制、生成协议转储与打包应用摘录均不公开。

证据台账中的 EV 编号把公开声明关联到私人工件元数据，例如相对路径、字节数、SHA-256、日期、分派状态与限制。该元数据不授予访问原始字节的权限。私人 Git 提交只在时间线中标识历史版本锚点，不会作为公开仓库再分发。

本仓库不把任何第三方代码或外部文档按假定许可证纳入。权利未核验、含私人内容或存在未解决发布门禁问题的材料继续排除。关于原始工件访问的问题，必须先在所有者私人审查流程中解决，之后才能加入本仓库。
