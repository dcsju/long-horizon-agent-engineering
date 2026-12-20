# Changelog / 变更记录

All notable public changes to this independent research repository are recorded here. The project follows semantic versioning for the public research package.  
此文件记录本独立研究仓库的重要公开变更。公开研究包采用语义化版本号。

## [0.1.0] — 2026-12-20

### Added / 新增

**English**

- Initial independent and public bilingual research release.
- [English README](README.md) and [Chinese README](README.zh-CN.md) with matching structure, evidence status, navigation, reproduction steps, and non-endorsement statements.
- Eight research chapters in `docs/en/` and `docs/zh-CN/`, covering background, problem observations, cost analysis, core hypotheses, architecture, experimental design, OpenAI product and engineering proposals, and limitations.
- Phase-one research records in `research/en/` and `research/zh-CN/` for source inventory, evidence index, research timeline, and status matrix.
- Sanitized evidence summaries E01–E06 in both languages and machine-readable [evidence-index.json](evidence/evidence-index.json) with 36 curated evidence entries and metadata for 150 canonical private-corpus files.
- Four bilingual SVG diagrams and the zero-dependency [diagram builder](scripts/build_diagrams.mjs). Two diagrams cover the architecture target, and two cover lifecycle, checkpoint, and recovery states.
- Zero-dependency [evidence index builder](scripts/build_evidence_index.mjs) for authorized regeneration from the preserved private source workspace without copying raw source content.
- Zero-dependency [release validator](scripts/validate_release.mjs) for required-file, bilingual-structure, link, evidence, sensitive-content, identity, and reachable-Git-history checks.
- MIT [license](LICENSE) for newly authored public content and bilingual [contribution rules](CONTRIBUTING.md) covering evidence, bilingual parity, privacy, offline testing, third-party licensing, and independence.

**简体中文**

- 首个独立公开双语研究版本。
- [英文 README](README.md) 与[中文 README](README.zh-CN.md)，包含对应结构、证据状态、导航、复现步骤与无背书声明。
- `docs/en/` 与 `docs/zh-CN/` 中的八章研究文档，覆盖研究背景、问题现象、成本结构、核心假设、架构方案、实验设计、面向 OpenAI 的产品与工程建议，以及已知限制。
- `research/en/` 与 `research/zh-CN/` 中的阶段一研究记录，包括来源清单、证据索引、研究时间线和状态矩阵。
- 中英文脱敏证据摘要 E01–E06，以及机器可读 [evidence-index.json](evidence/evidence-index.json)，包含 36 条人工策展证据和 150 个标准私人语料文件的元数据。
- 四张双语 SVG 图表与零依赖[图表构建脚本](scripts/build_diagrams.mjs)。两张图说明架构目标，两张图说明生命周期、检查点与恢复状态。
- 零依赖[证据索引构建脚本](scripts/build_evidence_index.mjs)，供获授权者从保留的私人来源工作区重新生成索引，且不复制原始来源内容。
- 零依赖[发布校验器](scripts/validate_release.mjs)，检查必需文件、双语结构、链接、证据、敏感内容、身份声明与可达 Git 历史。
- 覆盖新撰写公开内容的 MIT [许可证](LICENSE) 与双语[贡献指南](CONTRIBUTING.md)，规定证据、中英文一致性、隐私、离线测试、第三方许可证和独立性要求。

### Evidence Baseline / 证据基线

**English**

- External WorkStore and MCP behavior was observed only in local two-Round fixtures. The final sample `v01c` passed, and the earlier `v01` assertion failure remains documented. The reported 6,006-byte and 7,517-byte context values are UTF-8 serializer proxies rather than model tokens.
- The authorized source-workspace regression baseline on Windows x64 with Node.js v26.14.0 was 109/109 full tests and 88/88 S3-B-focused tests, with zero failures and zero Node-reported skips. A symlink `EPERM` diagnostic means one internal sub-assertion was not exercised.
- The Core source audit is pinned to tag `rust-v0.171.0-alpha.13.2` and commit `ad9d659a8491fc5169a00dcf7b7e6ca8a87adf69`. Findings are source-level, and desktop binary build equivalence remains `UNVERIFIED`.
- Local safety and recovery components include authorization refusal, nine zero-side-effect counters, StageJournal recovery, owned-root checks, loopback Mock Provider behavior, and Windows process-tree lifecycle verification. Real host execution remains `BLOCKED_BY_PRECONDITION` at exit code 9. POSIX runtime and controller-sudden-death cleanup remain `UNVERIFIED`.
- Frozen Base, Elastic Execution, `EVT-P01` to `EVT-P04`, `EVT-R01`, `EVT-R02`, evidence reuse, and native task-scope enforcement remain `DESIGN_ONLY` or unimplemented. The `EVT-R01` source risk and old-reader compatibility concern are documented without claiming an executed fix.

**简体中文**

- 外部 WorkStore 与 MCP 行为仅在本地两轮夹具中观察。最终样本 `v01c` 通过，早期 `v01` 断言失败继续保留。报告的 6,006 与 7,517 字节上下文值属于 UTF-8 序列化代理，不是模型 Token。
- 获授权来源工作区在 Windows x64、Node.js v26.14.0 下的回归基线为全量 109/109 与 S3-B 定向 88/88，0 失败、Node 报告 0 skipped。符号链接 `EPERM` 诊断说明有一个内部子断言未实际执行。
- Core 源码审计固定至 Tag `rust-v0.171.0-alpha.13.2` 与 Commit `ad9d659a8491fc5169a00dcf7b7e6ca8a87adf69`。发现属于源码层，桌面二进制构建等价性仍为 `UNVERIFIED`。
- 本地安全与恢复组件包括授权拒绝、九类零副作用计数、StageJournal 恢复、owned-root 检查、回环 Mock Provider 行为和 Windows 进程树生命周期验证。真实 Host 执行仍为 `BLOCKED_BY_PRECONDITION`，退出码 9。POSIX 运行时与控制器突然死亡后的清理仍为 `UNVERIFIED`。
- Frozen Base、Elastic Execution、`EVT-P01` 至 `EVT-P04`、`EVT-R01`、`EVT-R02`、证据复用与原生任务范围强制仍为 `DESIGN_ONLY` 或未实现。文档记录了 `EVT-R01` 源码风险和旧 reader 兼容担忧，没有声称修复已运行。

### Scope Limits / 范围限制

**English**

- No Core source patch, isolated Core build, real Codex Desktop host experiment, real model API request, long-horizon A/B task, original provider bill, per-request cache dataset, completed-recovery accuracy measurement, or repeat-work measurement is published in this release.
- No token reduction, cache-hit improvement, dollar saving, completion-rate improvement, or other runtime benefit is claimed.
- Private databases, WAL files, configuration backups, raw traces, local paths, credentials, account or billing records, generated protocol dumps, binary scans, upstream Codex material, and the private EvolveTask mirror remain private and are not redistributed.
- This repository is independent research and is not an OpenAI or Codex official project. It has no sponsorship or endorsement relationship with OpenAI.

**简体中文**

- 本版本不发布任何 Core 源码补丁、隔离 Core 构建、真实 Codex Desktop Host 实验、真实模型 API 请求、长程 A/B 任务、原始 Provider 账单、逐请求缓存数据集、已完成的恢复准确性测量或重复工作测量。
- 不声明 Token 降低、缓存命中改善、金额节省、完成率提升或其他运行时收益。
- 私人数据库、WAL 文件、配置备份、原始轨迹、本地路径、凭据、账户或账单记录、生成协议转储、二进制扫描、上游 Codex 材料与私人 EvolveTask 镜像继续保密且不再分发。
- 本仓库是独立研究，不是 OpenAI 或 Codex 官方项目，与 OpenAI 不存在赞助或背书关系。

## Versioning / 版本规则

**English**

Future releases should record substantive research changes, corrected evidence, newly authorized experiments, and scope changes. A version that adds real provider measurements or implemented mechanisms must include reproducible artifacts and must keep technical verification separate from user acceptance.

**简体中文**

后续版本应记录实质性研究变化、证据更正、新获授权的实验和范围变化。若版本加入真实 Provider 测量或已实现机制，必须提供可复现工件，并把技术验证与用户验收分开记录。
