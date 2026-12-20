# 长程 Agent 工程

**上下文连续性、执行状态持久化与证据复用**

[English](README.md) | 简体中文

> **独立性声明。** 本仓库是独立研究项目，不是 OpenAI 或 Codex 官方项目。OpenAI 没有委托、审查、批准、参与或背书本工作。产品名称仅用于标识研究讨论所涉及的系统。

**发布版本** 0.1.0  
**证据截止** 2026-12-20（Asia/Shanghai）  
**语言** [English](README.md) 和简体中文

## 1. 核心表达

> 目标不仅是让模型更聪明、上下文窗口更大，而是让长程 AI 工程任务具备持续性、可恢复性、可验证性和经济可持续性。

## 2. 本次发布的范围

本仓库将一组私人长程 Agent 研究资料整理为可供公开审阅的双语成果。研究聚焦上下文连续性、执行状态持久化、生命周期管理、缓存与成本度量、验证、证据复用，以及无需重写整个 Agent 运行时而可以评估的产品接口。

公开包包含新撰写的综合材料、脱敏证据摘要、来源映射、图表、贡献规则和可复现元数据脚本。它不再分发私人研究工作区、SQLite 数据库、原始轨迹、配置备份、本地路径、凭据、上游 Codex 源码或二进制、生成协议转储，也不分发私人 EvolveTask Git 镜像。完整清单与排除决定见[来源清单](research/zh-CN/00_SOURCE_INVENTORY.md)和[证据索引](research/zh-CN/00_EVIDENCE_INDEX.md)。

## 3. 当前证据状态

| 领域 | 0.1.0 中有证据支持的状态 | 边界 |
|---|---|---|
| 外部 WorkStore 与 MCP 原型 | 已在外部实现并通过本地测试。最终本地样本 `v01c` 在一个 MCP 进程中完成两轮。保留早期 `v01` 断言失败。 | 这不是 Core 原生上下文隔离。未观察到模型可见请求和桌面 Thread。[E01](evidence/zh-CN/E01-acceptance-experiment.md) |
| 当前离线回归 | Windows x64、Node.js v26.14.0 下报告全量 109/109 与 S3-B 定向 88/88，0 失败、Node 报告 0 skipped。符号链接 `EPERM` 诊断说明有一个子断言未实际执行。 | 不证明真实 Host、POSIX 运行时或生产安全。[E02](evidence/zh-CN/E02-test-baseline.md) |
| 固定版本 Codex Core 审计 | 源码固定至 Tag `rust-v0.171.0-alpha.13.2` 与 Commit `ad9d659a8491fc5169a00dcf7b7e6ca8a87adf69`。已在源码层审计请求、压缩、Rollout、恢复与计量路径。 | 未运行 Core 构建或补丁。桌面构建等价性仍为 `UNVERIFIED`。[E03](evidence/zh-CN/E03-core-source-audit.md) |
| 本地安全与恢复组件 | plan、preflight、拒绝、StageJournal、owned-root、回环 Mock Provider 与 Windows 进程树生命周期已实现并通过本地测试。Windows 运行行为在所述范围内已验证。 | 真实 Host 执行仍为 `BLOCKED_BY_PRECONDITION`，退出码 9。POSIX 运行时与控制器突然死亡后的清理仍为 `UNVERIFIED`。[E04](evidence/zh-CN/E04-s3b-safety-boundary.md) |
| Frozen Base、证据复用与 Core 改造 | 仅架构设计或 `DESIGN_ONLY`。`EVT-P01` 至 `EVT-P04`、`EVT-R01`、`EVT-R02`、`FrozenBaseSnapshot`、`TaskModeBinding`、`CompactionScopePolicy` 和 `CompactedCheckpointBundle` 均未实现。 | 不支持运行时有效性或原生隔离声明。[E05](evidence/zh-CN/E05-compaction-consistency-risk.md) |
| 真实长程与经济数据 | 不存在原始 Provider 账单、逐请求真实缓存或 Token 数据集、缓存命中率计算、已完成的长程任务或 A/B 节省测量。 | 不作 Token、金额、命中率、完成率或节省声明。[E06](evidence/zh-CN/E06-quantitative-gap.md) |

权威状态词汇与逐行状态维护在 [00_STATUS_MATRIX.md](research/zh-CN/00_STATUS_MATRIX.md)。

## 4. 八章研究文档导航

正式双语研究文档由八章组成。中英文版本具有对应的章节结构、证据边界、数据与结论。

| 章节 | English | 简体中文 | 主题 |
|---|---|---|---|
| 01 | [Research Background](docs/en/01-research-background.md) | [研究背景](docs/zh-CN/01-research-background.md) | 长程工作为何是生命周期问题 |
| 02 | [Problem Observations](docs/en/02-problem-observations.md) | [问题现象](docs/zh-CN/02-problem-observations.md) | 上下文增长、压缩、缓存、重复工作与状态连续性 |
| 03 | [Cost Analysis](docs/en/03-cost-analysis.md) | [成本结构](docs/zh-CN/03-cost-analysis.md) | 不虚构成本数据的 Token 与缓存计量框架 |
| 04 | [Core Research Hypotheses](docs/en/04-core-hypotheses.md) | [核心研究假设](docs/zh-CN/04-core-hypotheses.md) | 可检验假设与结论条件 |
| 05 | [Architecture Proposal](docs/en/05-architecture.md) | [架构方案](docs/zh-CN/05-architecture.md) | 生命周期模型、Frozen Base、Elastic Execution、账本、代理与边界 |
| 06 | [Experimental Design](docs/en/06-experimental-design.md) | [实验设计](docs/zh-CN/06-experimental-design.md) | 对照臂、指标、有效性规则与分析计划 |
| 07 | [OpenAI Product and Engineering Proposals](docs/en/07-openai-product-proposals.md) | [面向 OpenAI 的产品与工程建议](docs/zh-CN/07-openai-product-proposals.md) | 七项讨论建议及其证据边界 |
| 08 | [Limitations and Open Questions](docs/en/08-limitations.md) | [已知限制与未解决问题](docs/zh-CN/08-limitations.md) | 缺失实现、实验、安全边界与验证门禁 |

## 5. 阶段一研究记录

阶段一盘点提供中英文版本，记录来源路径、版本、形成时间、证据状态、可公开性、排除决定、研究时间线与当前状态矩阵。

| 记录 | English | 简体中文 |
|---|---|---|
| 来源清单 | [00_SOURCE_INVENTORY.md](research/en/00_SOURCE_INVENTORY.md) | [00_SOURCE_INVENTORY.md](research/zh-CN/00_SOURCE_INVENTORY.md) |
| 证据索引 | [00_EVIDENCE_INDEX.md](research/en/00_EVIDENCE_INDEX.md) | [00_EVIDENCE_INDEX.md](research/zh-CN/00_EVIDENCE_INDEX.md) |
| 研究时间线 | [00_RESEARCH_TIMELINE.md](research/en/00_RESEARCH_TIMELINE.md) | [00_RESEARCH_TIMELINE.md](research/zh-CN/00_RESEARCH_TIMELINE.md) |
| 状态矩阵 | [00_STATUS_MATRIX.md](research/en/00_STATUS_MATRIX.md) | [00_STATUS_MATRIX.md](research/zh-CN/00_STATUS_MATRIX.md) |

## 6. 证据包

证据摘要为脱敏派生材料，保留本地观察行为、源码级核验、测试覆盖、设计建议与证据缺失之间的区别。

| 编号 | English summary | 简体中文摘要 | 支持的结论 |
|---|---|---|---|
| E01 | [Local two-round acceptance experiment](evidence/en/E01-acceptance-experiment.md) | [本地两轮验收实验](evidence/zh-CN/E01-acceptance-experiment.md) | 外部 MCP 行为、幂等性、逻辑清空与字节代理 |
| E02 | [Current offline test baseline](evidence/en/E02-test-baseline.md) | [当前离线测试基线](evidence/zh-CN/E02-test-baseline.md) | 本地回归数量与测试范围限制 |
| E03 | [Pinned Core source audit](evidence/en/E03-core-source-audit.md) | [Codex Core 源码审计基线](evidence/zh-CN/E03-core-source-audit.md) | 源码层调用链发现与未实现缺口 |
| E04 | [S3-B safety boundary](evidence/en/E04-s3b-safety-boundary.md) | [S3-B 安全执行器边界](evidence/zh-CN/E04-s3b-safety-boundary.md) | 本地授权、恢复与进程树保护 |
| E05 | [Compaction persistence risk](evidence/en/E05-compaction-consistency-risk.md) | [压缩持久化一致性风险](evidence/zh-CN/E05-compaction-consistency-risk.md) | `EVT-R01` 源码风险与仅设计层不变量 |
| E06 | [Quantitative evidence gap](evidence/en/E06-quantitative-gap.md) | [数量与成本证据缺口](evidence/zh-CN/E06-quantitative-gap.md) | 账单、缓存、成本与长程数据集的确实缺失 |

机器可读来源记录位于 [evidence-index.json](evidence/evidence-index.json)。它记录 36 条人工策展证据、150 个标准私人语料文件的元数据与哈希、排除处置及发布验证基线。脚本 [build_evidence_index.mjs](scripts/build_evidence_index.mjs) 可在获授权的私人来源工作区中重新生成该脱敏元数据。

## 7. 架构与生命周期图

图表在中英文版本中保持相同结构，并区分设计目标与已实现边界。

| 图表 | English | 简体中文 |
|---|---|---|
| Frozen Base 与 Elastic Execution | [SVG](diagrams/en/frozen-base-architecture.svg) | [SVG](diagrams/zh-CN/frozen-base-architecture.svg) |
| 生命周期、检查点与恢复 | [SVG](diagrams/en/lifecycle-and-recovery.svg) | [SVG](diagrams/zh-CN/lifecycle-and-recovery.svg) |

四张 SVG 由 [build_diagrams.mjs](scripts/build_diagrams.mjs) 生成，仅使用 Node.js 内置模块。

## 8. 方法学、术语表与参考文献

- [研究方法](research/methodology.md)说明证据收集、结论分级、脱敏、双语审查与发布门禁。
- [术语表](research/glossary.md)定义中英文共用的统一术语。
- [参考文献](research/references.md)记录仓库内部证据编号、上游源码归因与不再分发材料的边界。

## 9. 本地复现与验证

本公开仓库面向离线检查。当前脚本仅使用 Node.js 内置模块，生成图表时不访问网络，也不会调用任何模型 API。

### 9.1 公开元数据与图表检查

在仓库根目录使用 Node.js v26.14.0 或其他兼容 Node.js 版本运行以下命令。

```powershell
node --version
node -e "const fs=require('node:fs');const d=JSON.parse(fs.readFileSync('evidence/evidence-index.json','utf8'));console.log(JSON.stringify({release:d.generated_for_release,records:d.records.length,corpus:d.root_corpus_inventory.length}))"
node scripts/build_diagrams.mjs diagrams
node scripts/validate_release.mjs
git status --short
```

JSON 检查应输出 `{"release":"0.1.0","records":36,"corpus":150}`。图表命令会重新生成四张确定性 SVG。发布校验器离线执行结构、双语配对、链接、证据、安全、身份与可达 Git 历史检查；通过时退出码为 `0`，顶层字段为 `"status":"pass"`。干净提交的检出在执行后应使 `git status --short` 输出为空。

### 9.2 获授权的私人语料复现

重新生成证据索引需要单独保留的私人来源工作区，以及位于 `github/evolvetask` 的干净 EvolveTask Git 镜像。

```powershell
node scripts/build_evidence_index.mjs <private-source-workspace> evidence/evidence-index.json
```

该脚本读取哈希与元数据，不会把原始来源内容复制到公开仓库。没有这些私人材料的公开读者可以检查仓库内索引与摘要，但无法独立重跑该命令。E02 中报告的回归基线来自获授权来源工作区，使用 `npm test` 与 `npm run test:s3b` 得到。完整原型、夹具和原始日志有意不再分发。

## 10. 许可证、隐私与贡献

本仓库采用 [MIT 许可证](LICENSE)，版权行为 2026 dcsju and contributors。许可证覆盖本仓库中分发的新撰写内容，不覆盖仍处于未公开状态的私人原件、上游 Codex 源码或二进制，也不覆盖受其他许可证约束的第三方材料。

公开证据不包含凭据、私人账户或账单数据、本地用户名、绝对路径、主机标识、私人配置，以及原始数据库与轨迹。关于证据纪律、中英文同步、隐私、离线测试、第三方许可证和独立性表述的双语规则，见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 11. 版本 0.1.0

0.1.0 是首个公开发布包。完整内容记录在 [CHANGELOG.md](CHANGELOG.md)。本版本发布研究背景、假设、架构边界、实验计划、产品讨论建议、限制、脱敏证据、双语图表及可复现元数据。它不发布已完成的 Core 改造、真实长程结果、Provider 账单、缓存测量或经济节省证明。
