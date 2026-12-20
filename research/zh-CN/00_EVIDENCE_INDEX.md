# 证据索引

**机器可读索引：** [`evidence/evidence-index.json`](../../evidence/evidence-index.json)  
**发布版本：** 0.1.0  
**证据截止：** 2026-12-20（Asia/Shanghai）

本索引通过标识、相对路径、SHA-256、日期、状态、公开决策和未决限制，把公开结论映射到私人源工件。本公开仓库不再分发私人原件，而是在 [`evidence/zh-CN/`](../../evidence/zh-CN/) 保存新撰写的摘要，并在 [`evidence/en/`](../../evidence/en/) 保存英文对应版本。

## 1. 状态词汇

| 状态 | 含义 |
|---|---|
| `OBSERVED` | 在保留的工件或命令输出中直接观察 |
| `EVIDENCED` | 有保留的技术工件、测试或来源引用支持 |
| `SOURCE_VERIFIED` | 已对照固定源码树确认，但未在运行时验证 |
| `IMPLEMENTED` | 代码或夹具存在，不代表端到端安全或已验证可用 |
| `UNIT_TESTED` | 组件测试在本地输入或测试替身上通过 |
| `SMOKE_TESTED` | 本地夹具组件运行并清理；不构成宿主级证据 |
| `RUNTIME_VERIFIED` | 在明确平台与范围内完成运行时观察 |
| `DESIGN_ONLY` | 已完成设计但未实现或运行 |
| `UNVERIFIED` | 缺少足够直接证据 |
| `BLOCKED_BY_PRECONDITION` | 缺少必要授权、实现或运行时事实 |

这些标签可以组合。例如 Windows 进程树行为在 Windows x64 上为 `RUNTIME_VERIFIED`，而 POSIX 清理与真实 Codex Host 仍分别为 `UNVERIFIED` 和 `BLOCKED_BY_PRECONDITION`。

## 2. 公开证据记录

| 公开记录 | 支持的陈述 | 主要上游 ID | 关键限制 |
|---|---|---|---|
| [E01](../../evidence/zh-CN/E01-acceptance-experiment.md) | 同一本地 MCP 进程完成两轮；`v01` 失败，`v01b`/`v01c` 通过 | EV-021、EV-022、EV-023、EV-024 | 无模型请求或桌面 Thread 观察；仅有字节代理 |
| [E02](../../evidence/zh-CN/E02-test-baseline.md) | Node 26.14.0 下当前本地回归 109/109，S3-B 定向 88/88 | EV-014、EV-024、EV-025、EV-026、EV-036 | 测试使用本地替身/组件；含符号链接 EPERM 说明 |
| [E03](../../evidence/zh-CN/E03-core-source-audit.md) | 源码审计固定在 Tag `rust-v0.171.0-alpha.13.2` / Commit `ad9d659a...`；补丁仍为设计 | EV-002、EV-003、EV-004、EV-012、EV-013 | 二进制等价与构建未验证；无 Core 补丁运行 |
| [E04](../../evidence/zh-CN/E04-s3b-safety-boundary.md) | 执行器拒绝未授权或准备阶段执行；存在本地 Windows/恢复保护 | EV-010、EV-011、EV-014 | 无真实 Host/模型请求；POSIX 未验证；不是现成产品 |
| [E05](../../evidence/zh-CN/E05-compaction-consistency-risk.md) | 固定源码存在压缩持久化顺序风险；修复建议仍为设计 | EV-004、EV-012、EV-013 | 无已实现修复或 Core 故障注入运行 |
| [E06](../../evidence/zh-CN/E06-quantitative-gap.md) | 语料没有真实账单、缓存 usage、命中率或 A/B 成本数据 | EV-016、EV-023、EV-036 | 不允许数量化效率或节省声明 |

## 3. 策展证据族

### 报告 EV-001 至 EV-014

本次盘点 14 份正式报告。EV-001/002 记录早期原型和黑盒观察；EV-003/004 固定并审计公开源码；EV-005/006 是已取代的设计历史；EV-007/008/009 覆盖 Frozen Base、扩展兼容与配置隔离决策；EV-010/011 记录 S3-A/S3-B 准备；EV-012/013 定义 V0.5/V0.5.1 补丁策略；EV-014 记录 EVT-PRE-01 安全修复和当前测试结果。完整元数据与 SHA-256 位于 JSON 索引。

### 架构 EV-015 至 EV-020

这六项覆盖 V0.3.1 正式基线、V0.4 Frozen Base/Elastic Execution 草案、压缩恢复协议、原生兼容补充、WorkStore 兼容性审计与架构演进历史。它们属于设计与审计证据，不是运行时证明。

### 实验 EV-021 至 EV-026

保留三个实验目录：`v01` 断言失败，`v01b` 与 `v01c` 通过本地两轮检查。三份历史测试日志记录 21/21、50/50 和 29/29。当前独立复跑把发布基线固定为全量 109/109 与 S3-B 定向 88/88，同时不覆盖历史日志。

### 清单 EV-027 至 EV-036

| 清单 | 锚定文件核验 |
|---|---|
| EV-027 V0.2 | 经 Git 13/14；磁盘 14/14。`source-clone.log` 被 `*.log` 忽略，因此为 `PARTIALLY_VERIFIED` |
| EV-028 V0.3.1 | 16/16 |
| EV-029 V0.4 草案 | 12/12 |
| EV-030 插件增强 | 12/12 |
| EV-031 S2 | 16/16 |
| EV-032 S3-A | 16/16 |
| EV-033 S3-B | 35/35 |
| EV-034 V0.5 | 20/20 |
| EV-035 V0.5.1 | 13/13 |
| EV-036 EVT-PRE-01 | 17/17；其 `delivery_state` 是提交前快照，当前 `HEAD` 已覆盖 |

## 4. 有证据支持的数量

| 数量 | 数值 | 定义 / 分母 | 允许解释 |
|---|---|---|---|
| 当前全量本地测试 | 109/109 | Node 测试汇总；0 失败、0 skipped | 仅本地回归状态 |
| 当前 S3-B 定向测试 | 88/88 | Node 测试汇总；0 失败、0 skipped | 仅本地 S3-B 组件和 Windows 运行时状态 |
| 历史 V0.1 测试 | 21/21 | 归档测试日志 | 较早快照 |
| 历史 S3-B 准备测试 | 定向 29/29；全量 50/50 | 归档日志 | 较早快照 |
| `v01c` Round 2 初始代理 | 6,006 UTF-8 bytes | 序列化上下文 envelope；`token_count=null` | 仅本地序列化代理 |
| `v01c` Round 2 扩展后代理 | 7,517 UTF-8 bytes | 扩展后的序列化上下文，非精确 Token | 仅本地序列化代理 |
| 审计工作中的真实模型请求 | 0 | 本地/离线测试和安全运行 | 不支持模型成本或缓存结论 |
| 模型账单 / 发票 | 0 个文件 | 被审语料 | 不支持任何金额声明 |

## 5. 公开处置

- `sanitized_summary_only`：私人原件继续保留，仅公开新撰写摘要。
- `sanitized_derivative_only`：经审查可公开新派生汇总；原始执行工件继续私人保存。
- `reference_only` / `private_reference_only`：公开标识、元数据和哈希，不再分发工件。
- `private_excluded`：配置备份、运行态数据库、原始轨迹、生成协议转储、本地路径和不可达私人 Git 对象。

JSON 索引列出全部 150 个标准语料文件的字节数、SHA-256 与处置。文件只含逻辑相对路径和元数据，不含私人文件正文。

