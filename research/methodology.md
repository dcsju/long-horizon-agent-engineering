# Research Methodology and Verification Protocol / 研究方法与验证协议

**English status.** Version 0.1.0, evidence cutoff 2026-12-20 (Asia/Shanghai). This document defines how the public research synthesis was inventoried, mapped to evidence, checked for bilingual equivalence, sanitized, and released.

**中文状态。** 版本 0.1.0，证据截止 2026-12-20（Asia/Shanghai）。本文规定公开研究综合材料如何盘点、映射证据、检查双语等价性、脱敏与发布。

## 1. Scope and Inventory Boundary / 盘点边界与方法

**English**

The inventory covers the local EvolveTask research workspace, the tracked EvolveTask repository at its recorded commits, formal audit reports, architecture drafts, experiment directories, test logs, manifests, and public evidence summaries. It distinguishes direct local observations, pinned-source inspections, local component tests, architectural designs, and unverified runtime claims.

The canonical Phase 1 outputs are the paired source inventory, evidence index, research timeline, and status matrix in `research/en/` and `research/zh-CN/`. The machine-readable disposition ledger is `../evidence/evidence-index.json`. The inventory records relative artifact identity, hashes, dates, disposition, and limitations while withholding raw contents that contain private data or unverified third-party material.

Privacy-sensitive artifacts are not copied into this repository. These include credential or configuration backups, runtime databases, local account and machine identifiers, raw process or Thread traces, generated protocol dumps, compiled application excerpts, raw binary scans, and private Git URLs. Their status is documented by evidence identifier and limitation rather than by publication.

**中文**

盘点范围覆盖本地 EvolveTask 研究工作区、按其记录提交固定的 EvolveTask 代码仓库、正式审计报告、架构草案、实验目录、测试日志、manifest 清单和公开证据摘要。盘点严格区分本地直接观察、固定源码检查、本地组件测试、架构设计和尚待验证的运行声明。

阶段一的规范输出是 `research/en/` 与 `research/zh-CN/` 中成对的资料清单、证据索引、研究时间线和状态矩阵。机器可读的分派台账为 `../evidence/evidence-index.json`。台账记录相对工件标识、哈希、日期、处置状态和限制，不公开可能含私人数据或未确认第三方材料的原始正文。

涉及隐私的工件不会复制到本仓库。这些工件包括凭据或配置备份、运行时数据库、本地账户与机器标识、原始进程或 Thread 轨迹、生成的协议转储、打包应用片段、原始二进制扫描结果和私有 Git 地址。它们通过证据编号与限制记录状态，而不通过公开发布记录。

## 2. Evidence Levels and Claim Mapping / 证据等级与声明映射

**English**

Each public claim must be traceable to a public evidence record E01–E06, an EV identifier in the evidence ledger, or a Phase 1 `research/00_*` document. A higher-level claim requires the artifact level that supports it. A design document cannot establish implementation, a source scan cannot establish runtime behavior, a local mock cannot establish provider usage, and a test name cannot substitute for a recorded result.

| Status | Required basis | Permitted claim | Not permitted without additional evidence |
|---|---|---|---|
| `OBSERVED` | Preserved command output or directly inspected artifact | What was observed and where | Generalization to unobserved workloads |
| `EVIDENCED` | Preserved technical artifact or reference | A claim supported by that artifact | Claims beyond the artifact's scope |
| `SOURCE_VERIFIED` | Pinned source snapshot and identified path | Source structure or behavior at that commit | Installed-host equivalence or runtime success |
| `IMPLEMENTED` | Code, fixture, or document exists | The artifact exists with stated responsibility | Safety, correctness, or end-to-end use |
| `UNIT_TESTED` | Recorded local test result | Behavior covered by that test input | Production or real-host behavior |
| `SMOKE_TESTED` | Recorded local component chain | The declared local fixture chain ran | Host loading or real model delivery |
| `RUNTIME_VERIFIED` | Direct runtime evidence on the named platform and scope | Behavior within that exact scope | Other operating systems, hosts, or workloads |
| `DESIGN_ONLY` | Specified contract, policy, or invariant | Proposed architecture and test criteria | Implementation or measured benefit |
| `UNVERIFIED` | No sufficient direct evidence | Explicit uncertainty | Promotion by narrative inference |
| `BLOCKED_BY_PRECONDITION` | Missing authority, implementation, or prerequisite | Why execution or activation stops | Treating a refusal as a completed experiment |

Public evidence records follow the mapping below. Original identifiers remain available in `../evidence/evidence-index.json` and `en/00_EVIDENCE_INDEX.md`.

| Public record | Primary EV identifiers | Claim scope |
|---|---|---|
| [E01](../evidence/en/E01-acceptance-experiment.md) | EV-021 to EV-024 | Local two-Round MCP acceptance and proxy-size boundary |
| [E02](../evidence/en/E02-test-baseline.md) | EV-014, EV-024 to EV-026, EV-036 | Current and historical local test baselines |
| [E03](../evidence/en/E03-core-source-audit.md) | EV-002 to EV-004, EV-012, EV-013 | Pinned-source audit and unimplemented Core boundaries |
| [E04](../evidence/en/E04-s3b-safety-boundary.md) | EV-010, EV-011, EV-014 | Local safety controls and execution limits |
| [E05](../evidence/en/E05-compaction-consistency-risk.md) | EV-004, EV-012, EV-013 | Compaction ordering risk and design-only remediation |
| [E06](../evidence/en/E06-quantitative-gap.md) | EV-016, EV-023, EV-036 | Absence of real billing, cache, and A/B datasets |

**中文**

每项公开声明都必须可追溯到公开证据记录 E01–E06、证据台账中的 EV 编号，或阶段一 `research/00_*` 文档。更高层级的声明必须具备相应工件等级。设计文档不能证明实现，源码扫描不能证明运行行为，本地 Mock 不能证明 Provider 用量，测试名称也不能替代已记录结果。

| 状态 | 所需依据 | 允许声明 | 缺少补充证据时不得声明 |
|---|---|---|---|
| `OBSERVED` | 保留的命令输出或直接检查的工件 | 观察到了什么以及来自何处 | 外推到未观察工作负载 |
| `EVIDENCED` | 保留的技术工件或引用 | 由该工件支持的声明 | 超出工件范围的声明 |
| `SOURCE_VERIFIED` | 固定源码快照与已识别路径 | 该提交的源码结构或行为 | 已安装宿主等价性或运行成功 |
| `IMPLEMENTED` | 代码、夹具或文档存在 | 工件存在且承担所述职责 | 安全性、正确性或端到端可用性 |
| `UNIT_TESTED` | 已记录的本地测试结果 | 由该测试输入覆盖的行为 | 生产环境或真实宿主行为 |
| `SMOKE_TESTED` | 已记录的本地组件链 | 声明的本地夹具链已执行 | 宿主加载或真实模型交付 |
| `RUNTIME_VERIFIED` | 指定平台与范围上的直接运行证据 | 仅该精确范围内的行为 | 其他操作系统、宿主或工作负载 |
| `DESIGN_ONLY` | 已定义的合同、策略或不变量 | 拟议架构与测试准则 | 实现或已测收益 |
| `UNVERIFIED` | 缺少充分直接证据 | 明确的不确定性 | 通过叙述推导升级状态 |
| `BLOCKED_BY_PRECONDITION` | 缺少授权、实现或前置条件 | 为何停止执行或启用 | 把拒绝执行当作已完成实验 |

公开证据记录采用下列映射。原始编号仍可在 `../evidence/evidence-index.json` 与 `zh-CN/00_EVIDENCE_INDEX.md` 中查询。

| 公开记录 | 主要 EV 编号 | 声明范围 |
|---|---|---|
| [E01](../evidence/zh-CN/E01-acceptance-experiment.md) | EV-021 至 EV-024 | 本地两轮 MCP 验收与代理大小边界 |
| [E02](../evidence/zh-CN/E02-test-baseline.md) | EV-014、EV-024 至 EV-026、EV-036 | 当前与历史本地测试基线 |
| [E03](../evidence/zh-CN/E03-core-source-audit.md) | EV-002 至 EV-004、EV-012、EV-013 | 固定源码审计与未实现 Core 边界 |
| [E04](../evidence/zh-CN/E04-s3b-safety-boundary.md) | EV-010、EV-011、EV-014 | 本地安全控制与执行限制 |
| [E05](../evidence/zh-CN/E05-compaction-consistency-risk.md) | EV-004、EV-012、EV-013 | 压缩顺序风险与仅设计修复 |
| [E06](../evidence/zh-CN/E06-quantitative-gap.md) | EV-016、EV-023、EV-036 | 缺少真实账单、缓存与 A/B 数据集 |

## 3. Token, Cache, and Cost Accounting / Token、缓存与成本口径

**English**

Provider usage and original billing are the only valid sources for real token and monetary claims. Raw fields and their schema version are preserved before normalization. A normalized partition is written as `I_total(r) = I_cached(r) + I_uncached(r)` only when provider documentation or the original bill states that cached and uncached input are disjoint and additive. Cache-write input is recorded separately and added only if that same definition places it in total input.

Only after the preceding field definition is verified can token-weighted cache-hit rate be computed as `CHR_read = sum(I_cached) / sum(I_total) × 100%`. Request-level hit rates are not averaged into a token-weighted rate. Output and reasoning-output containment must also be verified before addition. `T_total = I_total + O_total` is valid only under an additive provider definition.

Monetary cost is calculated from preserved raw usage and an approved price source with currency, model, tier, and effective date. If a bill provides aggregate charges, usage-based calculation is labeled modeled cost. Missing usage or pricing is reported as unknown, never zero. Cache savings require an explicit counterfactual and verified cached/uncached prices. Local bytes, `bytes/4`, Mock Provider synthetic values, and test time cannot be converted into provider tokens or currency.

The audited corpus contains no original provider invoice, real per-request usage series, hit-rate dataset, or real long-horizon A/B cost result. The acceptance sample reports only `token_count = null` and 6,006 and 7,517 UTF-8 proxy bytes. The Safety report records zero real model requests in its audited run. These facts must remain attached to every cost discussion.

**中文**

Provider usage 和原始账单是真实 Token 与金额声明的唯一有效来源。归一化前先保留原始字段及其 schema 版本。只有在 Provider 文档或原始账单明确说明缓存输入与未缓存输入互斥且可加时，才写入 `I_total(r) = I_cached(r) + I_uncached(r)`。缓存写入输入单独记录，只有同一定义将其纳入总输入时才相加。

只有先核验上述字段定义，才可计算 Token 加权缓存命中率 `CHR_read = sum(I_cached) / sum(I_total) × 100%`。不得对各请求命中率简单平均来替代 Token 加权结果。输出与推理输出的包含关系同样必须核验后才能相加。`T_total = I_total + O_total` 仅在 Provider 定义确认可加时成立。

货币成本依据保留的原始 usage 与经批准的价格来源计算，价格必须包含币种、模型、档位和生效日期。若账单只提供汇总费用，基于 usage 的计算应标注为模型化成本。缺失 usage 或价格时报告为未知，不能填零。缓存节省需要明确反事实与已核验的缓存/未缓存价格。本地字节数、`bytes/4`、Mock Provider 合成值和测试时间均不能换算为 Provider Token 或货币。

被审计资料没有原始 Provider 发票、真实逐请求 usage 序列、命中率数据集或真实长程 A/B 成本结果。验收样本只记录 `token_count = null` 与 6,006、7,517 UTF-8 bytes 代理值。安全报告在其审计运行中记录真实模型请求为零。所有成本讨论必须保留这些事实边界。

## 4. Bilingual Equivalence Rules / 双语等价规则

**English**

English and Chinese documents use corresponding section order, subsection count, tables, figures, formulas, identifiers, thresholds, status tags, and limitations. A translation may adjust grammar and terminology presentation, but it may not add conclusions, remove caveats, change a number, or promote uncertainty into a result.

Canonical technical names remain stable across languages. Examples include Project Layer, Task Layer, Result Layer, Project Context Space, Task Work Context Space, Execution Context Space, Frozen Base, Elastic Execution, Work Ledger, Evidence Store, Artifact Ledger, Context Broker, Execution Manager, and Codex Core Adapter.

Each bilingual pair is reviewed in four passes. The first compares headings and link targets. The second compares numbers, identifiers, formulas, and status words. The third checks semantic equivalence of qualifications such as may, should, is proposed, is observed, and is unverified. The final human-language pass checks terminology and natural readability. Any substantive difference blocks publication until both sides are corrected.

**中文**

中英文文档使用对应的章节顺序、小节数量、表格、图示、公式、标识、阈值、状态标签与限制条件。翻译可调整语法与术语呈现，但不能新增结论、删除限制、修改数字，或把不确定内容提升为结果。

规范技术名称跨语言保持稳定。示例包括 Project Layer、Task Layer、Result Layer、Project Context Space、Task Work Context Space、Execution Context Space、Frozen Base、Elastic Execution、Work Ledger、Evidence Store、Artifact Ledger、Context Broker、Execution Manager 与 Codex Core Adapter。

每对双语文档进行四轮检查。第一轮比较标题与链接目标。第二轮比较数字、标识、公式和状态词。第三轮核对 may、should、is proposed、is observed、is unverified 等限定语（及其中文对应表达）的语义一致。最后一轮由人工检查术语与可读性。任何实质性差异都会阻断发布，直至中英文两侧同步修正。

## 5. Sanitization and Public Release Gates / 脱敏与发布门禁

**English**

Public artifacts contain newly written bilingual synthesis, sanitized evidence summaries, relative links, digests, aggregates, and analysis instructions. They do not contain API keys, tokens, passwords, payment information, personal account data, machine names, user directory paths, raw configuration backups, live databases, private Thread contents, or unreviewed third-party material.

Third-party code, upstream source dumps, generated protocol artifacts, binaries, and compiled-app extracts are treated as reference-only unless rights and license terms are verified. This repository does not invent or infer an upstream license. Existing private research artifacts without a clear ownership record are not copied into the public tree. The public MIT license, where present, applies only to material authorized for that repository.

Release proceeds only after all gates pass. Secret and private-data scanning finds no publishable-content leak. Every numerical or status claim maps to evidence. English and Chinese match. Third-party boundaries are documented. No wording implies official OpenAI or Codex status or endorsement. Relative links resolve. If any gate fails, the affected artifact is blocked or excluded and the reason is recorded in the private delivery report.

**中文**

公开工件只包含新撰写的双语综合、脱敏证据摘要、相对链接、摘要值、聚合和分析说明。它们不包含 API Key、Token、密码、支付信息、个人账户数据、机器名、用户目录路径、原始配置备份、运行时数据库、私人 Thread 内容或未经审查的第三方材料。

除非已核验权利与许可证条款，第三方代码、上游源码转储、生成协议工件、二进制和打包应用摘录只作引用。本仓库不会编造或推断上游许可证。缺少明确权属记录的既有私人研究工件不会复制到公开树中。公开 MIT 许可证若存在，只适用于已授权进入该仓库的材料。

只有全部门禁通过后才发布。密钥与私人数据扫描不得发现公开内容泄漏。每项数字或状态声明都有证据映射。中英文内容一致。第三方边界有文档说明。任何表述都不得暗示官方 OpenAI 或 Codex 身份及背书。相对链接均可解析。若任一门禁失败，相关工件会被阻断或排除，原因记录在私人交付报告中。

## 6. Reproducibility and Verification Method / 可复现与验证方法

**English**

Version verification starts from the Git commit anchored in each manifest. Hashes are recomputed from the anchored bytes rather than current files, because later commits may legitimately update a shared changelog, design document, script, or report. The V0.2 manifest is `PARTIALLY_VERIFIED`, with 13 of 14 entries verified through Git and 14 of 14 on the local disk. The missing tracked entry is `source-clone.log`, which was ignored by the `*.log` rule. Other manifest anchors and the documented counts are recorded in `en/00_EVIDENCE_INDEX.md`.

Local test reproduction uses the commands and environment recorded by E02. The release baseline reports 109/109 full tests and 88/88 S3-B-focused tests on Windows x64 with Node.js v26.14.0. Historical snapshots remain 21/21, 29/29, and 50/50. The symlink sub-assertion diagnostic is retained while the enclosing test reports success. Test counts establish only the exercised local behavior.

Document verification includes relative-link resolution, bilingual heading and line correspondence, symmetric citation order, comparison of numbers and status labels, formula review, and secret/private-data scanning. Any changed number, threshold, or status must be updated in both languages and in the evidence ledger when applicable. A claim found inconsistent with its artifact is corrected or downgraded before release.

**中文**

版本核验从每份 manifest 锚定的 Git 提交开始。哈希基于锚定字节重算，而不是基于当前文件，因为后续提交可能合法更新共享变更记录、设计文档、脚本或报告。V0.2 manifest 为 `PARTIALLY_VERIFIED`，Git 中 14 项可验证 13 项，本地磁盘 14 项全部匹配。未进入 Git 的登记项是 `source-clone.log`，它被 `*.log` 规则忽略。其他 manifest 锚点与记录数量见 `zh-CN/00_EVIDENCE_INDEX.md`。

本地测试复现使用 E02 记录的命令与环境。发布基线在 Windows x64、Node.js v26.14.0 上报告全量 109/109 与 S3-B 定向 88/88。历史快照继续保留为 21/21、29/29 与 50/50。符号链接子断言诊断继续保留，外层测试仍报告成功。测试数量只证明已覆盖的本地行为。

文档验证包括相对链接解析、中英文标题与行号对应、引用顺序对称、数字与状态标签比较、公式审阅以及密钥/私人数据扫描。任何数字、阈值或状态修改都必须同步更新两种语言，并在适用时更新证据台账。若发现声明与工件不一致，应在发布前修正或降级。

## 7. Limitations and Change Control / 局限与变更控制

**English**

This methodology does not turn local fixtures into a real host experiment. The installed Codex binary has no proven bit-for-bit build correspondence with the pinned public commit. No Core patch has been implemented or built. POSIX runtime recovery, real Host plugin loading, Hook trust, request capture, interruption recovery, cache-prefix diagnosis, repeated-work rates, state-recovery accuracy, and provider cost remain unverified or blocked.

The cost framework is designed to fail closed. The absence of usage or pricing is itself an important result of the audit. Experimental thresholds and arms in the research chapters are plans, not findings. They must be preregistered and approved before a real run.

Changes preserve prior raw evidence, reports, manifests, and timeline entries. Corrections add a new version or dated note instead of rewriting history. A status may be upgraded only when the corresponding artifact, execution scope, and evidence identifier exist. Technical verification remains separate from user acceptance.

**中文**

本方法不会把本地夹具变成真实宿主实验。已安装 Codex 二进制尚未证明与固定公开提交具有逐位构建对应关系。没有任何 Core 补丁已实现或构建。POSIX 运行恢复、真实 Host 插件加载、Hook 信任、请求捕获、中断恢复、缓存前缀诊断、重复劳动率、状态恢复准确性与 Provider 成本仍为未验证或被阻断。

成本框架采用 fail-closed 设计。缺少 usage 或价格本身就是审计的重要结果。研究章节中的实验阈值与对照臂属于计划而非发现，必须在真实运行前预注册并获得批准。

变更保留既有原始证据、报告、manifest 与时间线条目。修正通过新增版本或带日期说明完成，不覆盖历史。只有存在相应工件、执行范围和证据编号时才能升级状态。技术验证与用户验收始终分开记录。
