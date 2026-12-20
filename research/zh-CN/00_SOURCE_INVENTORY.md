# 资料清单

**发布版本：** 0.1.0  
**盘点截止：** 2026-12-20（Asia/Shanghai）  
**范围：** 私人研究工作区、干净的 EvolveTask Git 镜像、全部可达提交与分支、正式审计和架构报告、源码、测试、实验脚本、原始实验目录、审计清单及自动生成协议转储。

> 本仓库是独立研究。它不是 OpenAI 或 Codex 官方项目，也未获得 OpenAI 认可。原始私人工件继续保存在源工作区；本公开仓库仅包含新撰写的中英文研究与脱敏证据记录。

## 1. 盘点结果

被审计的私人工作区共有 **1,716 个文件**。排除干净的 Git 镜像副本和两棵自动生成协议转储目录后，标准语料为 **150 个文件**。另有 **1,451 个文件**位于 `audits/codex-app-server-protocol-schema/` 与 `audits/codex-app-server-protocol-ts/`，由已安装产品提取或生成，不随公开仓库再分发。

| 语料组 | 文件数 | 字节数 | 作用 | 公开处置 |
|---|---:|---:|---|---|
| `audits/` | 58 | 1,040,497 | 14 份正式报告、11 份清单、扫描结果、证据和辅助脚本 | 仅哈希与脱敏摘要 |
| `docs/` | 10 | 209,114 | 数据模型、API、配置说明和七份架构文档 | 仅脱敏摘要 |
| `src/` | 10 | 149,126 | WorkStore、服务层、上下文代理、MCP Server/Client、CLI | 仅作来源引用，不再分发 |
| `tests/` | 13 | 222,738 | 12 个测试文件与 1 个辅助文件 | 仅作来源引用，不再分发 |
| `scripts/` | 9 | 366,061 | 验收实验、S3 隔离实验执行器与 S3-B 模块 | 仅作来源引用，不包装为产品 |
| `experiments/` | 3 | 5,035 | S3-B 模板、Schema 与协议 | 仅作协议说明 |
| `fixtures/` | 10 | 14,223 | 本地合成 Skill/MCP/Hook/Provider 夹具 | 仅作来源引用，不再分发 |
| `evidence/` | 29 | 1,410,679 | 配置备份、日志、三轮实验、SQLite 与 JSONL 轨迹 | 仅公开脱敏汇总；私人数据排除 |
| `data/` | 4 | 450,830 | 运行态 WorkStore 数据库、WAL/SHM 与 MCP 传输审计 | 私人资料，排除 |
| 根元数据 | 4 | 10,450 | 项目指令、Skill、包元数据与说明副本 | 仅作来源引用 |

干净的 Git 镜像在 **22 个可达提交**中跟踪 **113 个文件**。仓库只有一个分支 `main`，以及跟踪远端分支 `origin/main`。审计时工作树干净，且 `HEAD == origin/main == 179cacd1178d28da6acf9b07e90db9c2fd369f5f`；tree SHA-1 为 `d99e08716ba18392d34dd8afc5ce48595309fcdf`。远端仓库当前为 Private，不复制到本公开仓库。

## 2. 版本与证据规则

- Git 镜像是受跟踪源码、测试、脚本和报告的权威版本锚点。
- 私人工作区是 `audits/source-clone.log`、原始实验目录和生成扫描结果等未提交本地证据的权威来源。
- 工作区根目录与 Git 镜像的冲突被明确记录；技术状态采用较新的干净 Git 版本，根目录旧副本标为陈旧。
- `evidence/evidence-index.json` 为 36 条人工策展记录和全部 150 个标准语料文件记录 SHA-256、字节数、形成日期、证据类型、公开处置及未决限制。
- 私人 `data/` 目录下的运行态文件仅按捕获时快照计算哈希。后续私人 WorkStore 活动可能改变这些字节；公开校验不会重新生成该索引。
- 仅公开逻辑相对路径。本机用户名、绝对路径、机器标识、配置值、凭据、账户信息、账单数据和原始私人日志均不复制。

### 根目录与镜像差异

镜像和根目录共有 104 个同路径文件字节完全一致，5 个同路径文件不同，另有 4 个仓库管理文件仅存在于镜像。

| 路径 | 差异 | 解释 |
|---|---|---|
| `AGENTS.md` | 根目录仍描述较早的 Core 阻塞阶段；镜像已记录固定源码与 V0.3.1 状态 | 根目录副本陈旧 |
| `README.md` | 同样是陈旧/当前版本差异 | 以镜像为准 |
| `audits/audit-manifest-v0.2.json` | `generated_at` 存在亚秒级格式差异 | 无实质影响 |
| `evidence/experiment-run-v01c.txt` | 换行与哈希差异；解码文本一致 | 仅格式差异 |
| `evidence/test-run-v0.1.txt` | 换行与哈希差异；解码文本一致 | 仅格式差异 |
| `.gitattributes`、`.gitignore`、`REMOTE_MANIFEST.sha256`、`REPOSITORY_SCOPE.md` | 仅存在于镜像 | 仓库范围元数据 |

原始 `REMOTE_MANIFEST.sha256` 登记了早期 33 个文件，属于历史清单，不代表当前 113 个跟踪文件。

## 3. 正式报告清单

| 证据 ID | 报告 | 日期 | 版本 / 核验 | 当前状态 | 公开处置 | 未决问题 |
|---|---|---|---|---|---|---|
| EV-001 | `audits/01_现有原型资产审计.md` | 2026-12-19 | 与镜像一致；历史 21 项测试日志 | 外部 WorkStore/MCP 原型已实现并测试 | 仅脱敏摘要 | 无 Core 原生请求/上下文隔离 |
| EV-002 | `audits/02_Codex_Core源码与调用链审计.md` | 2026-12-19 | 历史黑盒审计 | 仅协议与二进制观察 | 仅脱敏摘要 | 部分被固定源码审计刷新 |
| EV-003 | `audits/02A_Codex_Core匹配源码获取与版本核对.md` | 2026-12-19 | 固定 Tag/Commit，源码树干净 | 源码基线固定 | 仅脱敏摘要 | Desktop 二进制等价性与构建仍为 UNVERIFIED |
| EV-004 | `audits/03_Codex_Core双上下文源码级调用链审计.md` | 2026-12-19 | 固定 Commit `ad9d659a...` | SOURCE_VERIFIED 分析 | 仅脱敏摘要 | 无运行时隔离、精确 Tokenizer 或缓存归因 |
| EV-005 | `audits/04_EvolveTask双上下文最小Core补丁设计.md` | 2026-12-19 | 历史设计 | DESIGN_ONLY；命名已过时 | 仅脱敏摘要 | 从未实现 |
| EV-006 | `audits/05_EvolveTask四层上下文与成果沉淀架构补充报告.md` | 2026-12-19 | 历史设计 | 已被 V0.3.1 三层/三空间模型取代 | 仅脱敏摘要 | 仅历史价值 |
| EV-007 | `audits/06_EvolveTask_V0.4架构草案交付报告.md` | 2026-12-19 | 草案交付 | 候选架构 | 仅脱敏摘要 | 无真实账单、缓存或质量实验 |
| EV-008 | `audits/07_EvolveTask_V0.4_原生兼容与插件增强模式审计.md` | 2026-12-19 | 源码审计 | 已记录扩展能力与边界 | 仅脱敏摘要 | 运行时隔离 UNVERIFIED |
| EV-009 | `audits/08_EvolveTask_V0.4_原生配置隔离与插件生命周期审计.md` | 2026-12-19 | 源码审计 | 已设计配置所有权模型 | 仅脱敏摘要 | EnhancementOverlay 未实现 |
| EV-010 | `audits/09_EvolveTask_V0.4_S3-A_Native与Enhanced隔离实验准备报告.md` | 2026-12-19 | 只读准备 | A–G 场景未执行 | 仅脱敏摘要 | G 为 BLOCKED_BY_PRECONDITION |
| EV-011 | `audits/10_EvolveTask_V0.4_S3-B_实验执行器准备与冒烟测试报告.md` | 2026-12-19 | 本地执行器 + 冒烟 | 历史 29/29、50/50 日志 | 仅脱敏摘要 | 无真实 Codex Host 或模型请求 |
| EV-012 | `audits/11_EvolveTask_V0.5_最小破坏式Core增量补丁实施策略研究报告.md` | 2026-12-20 | 源码映射 + 设计 | 补丁均为 DESIGN_ONLY | 仅脱敏摘要 | 缺构建环境和运行验证 |
| EV-013 | `audits/12_EvolveTask_V0.5.1_审查意见闭环与实施前置补充.md` | 2026-12-20 | 审查闭环 | 严格归属/范围/R01 设计 | 仅脱敏摘要 | 补丁未实现 |
| EV-014 | `audits/13_EvolveTask_EVT-PRE-01_S3-B实验执行器安全前置修复报告.md` | 2026-12-20 | 当前 HEAD；独立复跑 88/88、109/109 | Windows 运行时与本地组件安全修复 | 仅脱敏摘要 | POSIX 真实运行与真实 Host 未验证 |

## 4. 架构与源码清单

### 架构文档

共审计七份架构 Markdown：`README.md`（V0.3.1 基线）、`DRAFT_V0.4_FROZEN_BASE_ELASTIC_EXECUTION.md`、`EXECUTION_COMPACTION_RECOVERY.md`、`NATIVE_COMPATIBILITY_PLUGIN_ENHANCEMENT.md`、`AUDIT_COMPATIBILITY.md`、`V0.4_DESIGN_EVOLUTION.md` 与 `CHANGELOG.md`。它们都是设计或源码审计记录，没有任何一份证明 Core 实现已经运行。

### 已实现的外部原型

| 领域 | 源文件 | 当前已验证状态 | 限制 |
|---|---|---|---|
| WorkStore | `src/db.mjs`、`src/constants.mjs`、`src/util.mjs` | SQLite WAL、不可变追加表、审计哈希链、幂等 | 无 Schema 迁移或外部签名 |
| 生命周期服务 | `src/service.mjs` | Project/Task/Round/Result、版本化状态与局部地图、两阶段投影 | 仅外部工作流，非 Core 原生 |
| 上下文代理 | `src/context-broker.mjs`、`src/mcp-schema.mjs` | P0–P4 默认装配与精确扩展 | UTF-8 字节代理，无模型 Tokenizer |
| MCP 适配 | `src/mcp-server.mjs`、`src/mcp-client.mjs`、`src/cli.mjs` | 10 个 MCP 工具与传输审计 | 工具交付不能证明模型输入已交付 |
| S3-B 安全执行器 | `scripts/s3-isolation-experiment.mjs`、`scripts/s3-b/*.mjs` | plan、preflight、拒绝、恢复组件、Windows 进程树运行时 | 真实 Host 仍被阻断，不构成可直接使用的隔离产品 |
| 验收/实验 | `scripts/run-acceptance-experiment.mjs`、`experiments/s3-b/*`、`fixtures/*` | 本地两轮与组件夹具 | 仅本地/合成证据 |

未发现 `EVT-P01`、`EVT-P02`、`EVT-P03`、`EVT-P04`、`EVT-R01`、`EVT-R02`、`FrozenBaseSnapshot`、`TaskModeBinding`、`CompactionScopePolicy` 或 `CompactedCheckpointBundle` 的可执行实现。它们仍是设计方案或源码审计发现。

## 5. 实验与证据清单

| 工件 | 版本 / 日期 | 结果 | 允许公开的陈述 | 排除内容 |
|---|---|---|---|---|
| `evidence/experiment/2026-12-19-v01/` | 2026-12-19 | 断言 `FAILED` | 保留失败，不宣称语义通过 | 原始 DB、响应、审计轨迹、PID 和本地路径 |
| `evidence/experiment/2026-12-19-v01b/` | 2026-12-19 | 两轮协议 `PASSED` | 本地 MCP 夹具通过；token_count 为 null；代理量 6,006 bytes | 原始 DB、响应、审计轨迹、PID |
| `evidence/experiment/2026-12-19-v01c/` | 2026-12-19 | 两轮协议 `PASSED` | 最终正式样本；初始 6,006 bytes，扩展后 7,517 bytes，仅为代理量 | 原始 DB、响应、审计轨迹、PID |
| `evidence/test-run-v0.1.txt` | 2026-12-19 | 21/21 通过 | 历史原型回归 | 除脱敏摘要外的原始终端日志 |
| `audits/evidence/s3-b-unit-test-results.log` | 2026-12-19 | 29/29 通过 | 历史 S3-B 准备快照 | 原始终端日志 |
| `audits/evidence/s3-b-test-results.log` | 2026-12-19 | 50/50 通过 | 历史全量回归快照 | 原始终端日志 |
| 当前离线复跑 | 2026-12-20 | 全量 109/109；S3-B 定向 88/88 | Node.js 26.14.0 下当前包状态 | 无需公开原始日志即可支持陈述 |

实验汇总不是模型调用：正式 v01c 记录 `codex_desktop_thread_directly_observed=false`，也没有精确模型 Token 数。任何来源工件均不包含真实模型账单、发票、缓存命中率，或真实 `inputTokens`、`cachedInputTokens`、`cacheWriteInputTokens`、`outputTokens` 测量值。

## 6. 证据完整性结果

- 锚定清单重算结果：v0.3.1 16/16、v0.4-draft 12/12、plugin-enhancement 12/12、S2 16/16、S3-A 16/16、S3-B 35/35、V0.5 20/20、V0.5.1 13/13、EVT-PRE-01 17/17。
- V0.2 经 Git 核验为 **13/14**，磁盘为 14/14，因为 `audits/source-clone.log` 被 `*.log` 忽略；标记为 `PARTIALLY_VERIFIED`。
- EVT-PRE-01 清单生成于最终提交之前，因此记录的是历史未提交状态。当前 `HEAD` 与干净工作树覆盖该交付状态字段。
- 原始私人 Git 历史包含不可达的 amend 对象及带路径报告，不得复制或迁移。本公开仓库使用全新的空历史。

## 7. 排除资料

以下资料继续私人保存，不进入公开仓库：配置备份与差异；SQLite/WAL；原始 MCP 请求、响应与轨迹；进程 ID 和本地路径；自动生成协议 Schema/TypeScript 树；ASAR 摘录；二进制扫描；源码克隆日志；私人仓库快照与 Git 对象；上游 Codex 源码；以及再分发权利或安全边界不明确的实现代码和夹具。

## 8. 复现方法

在本仓库父目录中可重建证据元数据：

```powershell
node .\long-horizon-agent-engineering\scripts\build_evidence_index.mjs . .\long-horizon-agent-engineering\evidence\evidence-index.json
```

脚本只读取私人被审语料，写出哈希、字节数、状态和排除决策，不复制源内容。
