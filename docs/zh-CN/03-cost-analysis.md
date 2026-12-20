# 03. 成本结构

> **声明边界。** 被审计资料中没有原始 Provider 账单或发票，没有真实逐请求输入/缓存/缓存写入/输出 Token 记录，没有实测缓存命中率，也没有已完成 A/B 成本实验。因此，本章是核算框架与因果分析，并非已实现节省的报告。本章不声称任何数值型 Token、货币或效率结果。[E06](../../evidence/zh-CN/E06-quantitative-gap.md) EV-016 EV-023 EV-036

## 3.1 为什么长程成本是生命周期问题

在长任务中，每次模型采样都有自己的提示与输出。工具调用会增加延迟，并可能引发额外轮次的文件读取、命令输出和验证。压缩可以缩减下一次活动提示，但它本身也执行请求，并可能改变后续前缀缓存行为。重试失败请求、恢复后重建上下文，或重复已完成工作，都会增加请求而不推进交付。因此，累计成本是一系列生命周期事件之和，而不只是最终可见对话的大小。[E03](../../evidence/zh-CN/E03-core-source-audit.md) [E06](../../evidence/zh-CN/E06-quantitative-gap.md) EV-004 EV-016

两类核算错误尤其容易发生。第一，输入 Token、缓存输入 Token、缓存写入 Token、输出 Token 与推理输出 Token 属于不同字段，其包含关系取决于 Provider 定义。第二，序列化字节代理不是 Provider Token 数。若把这些类别简单相加，或把本地字节代理表述为 Token，总量与表观缓存命中率都会出错。[E06](../../evidence/zh-CN/E06-quantitative-gap.md) EV-023

## 3.2 应分别测量的成本组成

最小可用拆分如下。

1. **缓存命中输入。** Provider 报告宣称命中缓存的输入 Token。记录准确字段名与作用范围。
2. **未缓存输入。** 按 Provider 定义未由缓存提供的输入 Token。若 Provider 另行报告缓存写入输入，应先记录该字段及包含关系，再决定如何相加。
3. **输出。** Provider 报告的输出 Token。仅在其定义明确说明推理输出是独立附加项还是已包含项时，才单独拆出其推理输出。
4. **重复工具/IO 活动。** 重复文件读取、搜索、命令执行、测试运行与重复验证的次数。这些活动可能通过后续请求增加 Provider Token，也消耗本地计算、I/O 与墙钟时间，但不能自动等同于额外 Token。
5. **上下文重建与压缩。** 压缩/摘要请求的输入与输出，以及重新物化检查点或稳定基座导致的后续请求增长。只有分别捕获这些请求或把它们关联到同一任务时，其成本才可观察。
6. **重试与修复。** 不产生新已接受产出的 Provider 重试、中断调用、失败验证循环和恢复运行。
7. **非 Provider 资源。** 除非账单明确包含，本地 CPU、存储、进程时间与人工审阅应与 Provider Token 费用分开报告。

每项指标都应保留观测平面。它可以是 Provider 响应 usage、Provider 账单、请求捕获、本地进程指标或 WorkStore 任务事件。账单可验证汇总费用，逐请求 usage 可解释哪些生命周期事件产生了这些费用。二者不能相互替代。[E03](../../evidence/zh-CN/E03-core-source-audit.md) [E06](../../evidence/zh-CN/E06-quantitative-gap.md) EV-004

## 3.3 正确的归一化与计算公式

下列符号规则只在原始 Provider usage schema 与计费定义均经核验后适用。令一次请求或一条账单记录为 `r`。

### 3.3.1 输入与缓存

若 Provider 定义缓存输入与未缓存输入是总输入中互斥且可加的两部分，则按下列公式归一化。

```text
I_total(r)   = I_cached(r) + I_uncached(r)
I_total(T)   = Σ I_total(r)
I_cached(T)  = Σ I_cached(r)
I_uncached(T)= Σ I_uncached(r)
```

只有在该定义经核验后，才可按下列公式计算 Token 加权输入缓存命中率。

```text
Token-weighted input cache-hit rate = I_cached(T) / I_total(T) × 100%
```

必须说明分母与聚合方式。请求加权比例（例如含任意缓存 Token 的请求占比）回答的是另一个问题，不能被标为 Token 命中率。若 Provider 的“总输入”对缓存 Token 的包含方式不同，只能依据其文档语义转换字段。无法确认时应将计算留为空，而不能重复计数。缓存写入输入不自动成为 `I_total` 的第三个可加项。只有原始定义与账单说明其单独计费或单独统计时，才单独加入。[E06](../../evidence/zh-CN/E06-quantitative-gap.md) EV-016

### 3.3.2 输出与总占用

按 Provider 报告记录输出与推理输出。

```text
O_total(r) = provider-reported output tokens for request r
```

推理输出通常作为输出的明细字段报告，但必须验证这一关系。除非 Provider 明确说明两者互斥且可加，否则不得计算 `O_total + O_reasoning`。同理，“总 Token”由 Provider usage 对象定义。若在该定义下可加，才可按下列公式表达。

```text
T_total(r) = I_total(r) + O_total(r)
```

若字段包含关系不清，应连同原始 schema 原样报告 Provider 的 total 字段，并把派生量留空。[E06](../../evidence/zh-CN/E06-quantitative-gap.md)

### 3.3.3 货币成本

只有基于保留的价格来源与原始 usage，并采用 Provider 对各类别适用的费率，才可按下列公式计算 Provider 货币成本。

```text
C_provider = Σ_r [
    I_cached(r)   × P_cached
  + I_uncached(r) × P_uncached
  + any separately billed cache-write input × P_cache_write
  + O_total(r)    × P_output
]
```

`P_*` 必须标明币种、模型、档位、生效日期与原始来源（账单、价格记录或经验证的 usage 导出）。折扣、抵扣、批处理倍率、长上下文档位、税费与舍入应依据 Provider 记录处理，不能猜测。缺少任何必要价格或用量组成时，应标记“无法由保留数据计算”。缺失数据不能替换为零。[E06](../../evidence/zh-CN/E06-quantitative-gap.md) EV-016

缓存节省比较是独立的反事实分析，使用下列公式。

```text
ΔC_cache = Σ_r [(P_uncached - P_cached) × I_cached(r)]
```

只有两种价格与缓存资格都已核验、其他请求行为保持不变，并在适用时扣除单独缓存写入溢价，该式才成立。它本身不是已观测发票节省。[E06](../../evidence/zh-CN/E06-quantitative-gap.md)

### 3.3.4 压缩、重复工作与累计成本

压缩既有成本也可能带来节省。完整比较应包含摘要请求输入与输出、任何重试、未来重新物化或扩展，以及对后续缓存/未缓存输入的影响。若压缩策略缩减了可见历史，却破坏前缀复用、触发额外摘要或导致重复工作，累计成本反而可能上升。

重复工作应先按事件流计数，再与 Token 用量关联。每个事件都应记录它是否导致新模型请求、是否复用缓存结果，或只消耗本地资源。若上下文重建发生在原本就会发送的一次请求内，相关 Token 已包含在该请求中。再把相同 Token 另算为“重建成本”会造成重复计数。只有新增请求、延迟输出或独立测量的计算/存储，才应作为额外成本相加。[E03](../../evidence/zh-CN/E03-core-source-audit.md) EV-004 EV-012

累计 Provider 成本是完整任务窗口内所有账单行之和，包括压缩、重试、恢复和失败分支。累计执行成本再以独立列加入单独测得的非 Provider 资源。两者都应与质量和完成结果配对，因为更便宜但失败或交付不完整的运行并不构成效率证据。[E06](../../evidence/zh-CN/E06-quantitative-gap.md) EV-016

## 3.4 目前有哪些数量证据

被审计资料只提供下列数量，且解释范围都很窄。

- `v01c` 本地验收样本记录 `token_count = null`，Round 2 初始上下文 UTF-8 字节代理为 **6,006 bytes**，扩展后为 **7,517 bytes**。这些是 `UTF8_BYTE_PROXY_V1` 下的序列化大小观测，不是模型 Token、计费输入或缓存测量。[E01](../../evidence/zh-CN/E01-acceptance-experiment.md) EV-023
- 当前本地测试复跑记录全量 **109/109** 与 S3-B 定向 **88/88**。较早保留日志记录 **21/21**、**29/29**、**50/50**。这些用于证明本地验证状态，并非模型用量或经济测量。[E02](../../evidence/zh-CN/E02-test-baseline.md) EV-014 EV-024 EV-025 EV-026 EV-036
- 安全报告在其被审计运行中记录真实模型请求 **0**、真实认证/API Key 使用 **0**、真实 Codex 实验进程 **0**、真实环境修改 **0**。这些是执行次数，不是成本估算。[E04](../../evidence/zh-CN/E04-s3b-safety-boundary.md) EV-014
- Mock Provider 在完成的合成响应对象中返回 `input_tokens`、`output_tokens` 与 `total_tokens` 均为零。这些值是确定性夹具常量，不是 Provider 用量。[E04](../../evidence/zh-CN/E04-s3b-safety-boundary.md) EV-014
- 源码与协议检查表明 `inputTokens`、`cachedInputTokens`、`cacheWriteInputTokens`、`outputTokens` 与 `reasoningOutputTokens` 等字段可以存在。资料中没有它们的真实观测值，也没有已证明的逐区域归因。[E03](../../evidence/zh-CN/E03-core-source-audit.md) EV-002 EV-004
- 没有发现原始模型 Provider 账单或发票、缓存命中率数据集、累计项目费用或已完成的真实 Codex 长程实验。[E06](../../evidence/zh-CN/E06-quantitative-gap.md) EV-016 EV-036

因此，能够成立的量化陈述只有一项，即本地资料确定了代理大小、测试数量以及真实模型请求不存在。它没有确定货币支出、真实 Token 数、缓存命中比例或任何节省。[E06](../../evidence/zh-CN/E06-quantitative-gap.md)

## 3.5 仍属于假设的成本机制

以下关系具有合理性并可用于实验设计，但均未在资料中测量。

| 机制 | 可能影响成本的原因 | 所需观测 |
|---|---|---|
| 稳定基座/弹性执行拆分 | 可能保护稳定条目并保留可复用前缀，同时允许执行历史缩短 | 控制组与实验组的真实请求顺序、逐请求缓存/未缓存输入和输出 Token |
| 上下文增长 | 更大输入会增加提示 Token，并可能超过模型或预算阈值 | 按任务阶段与压缩事件统计的逐请求输入 |
| 压缩 | 可减少后续活动输入，但增加摘要用量并可能扰动前缀复用 | 压缩前后请求序列、压缩输入/输出、重复摘要与质量 |
| 重复读取与验证 | 可能增加工具延迟、额外模型请求与本地资源 | 关联请求 ID 的事件日志、结果缓存/失效决定和增量资源使用 |
| 恢复与上下文重建 | 可在中断后恢复正确性，但消耗额外输入/输出与重试 | 恢复/Fork 事件、恢复检查点、恢复引发的请求与正确性 |
| 输出密集工作 | 长报告或代码生成即使输入命中缓存，也可能由输出费用主导 | 从输入中分开报告的 Provider 输出与推理输出字段 |

该表是评估计划，并不声称这些机制已经节省或增加某个特定金额。[E06](../../evidence/zh-CN/E06-quantitative-gap.md) EV-004 EV-016

## 3.6 未来成本声明所需的最低证据

可发布成本结果至少应保留下列项目。

1. 完整任务窗口的 Provider usage 或账单导出，包含模型、Provider、时间戳、请求/调用关联、档位与币种。
2. 原样报告输入、缓存输入、缓存写入输入、输出与推理输出字段。
3. Provider 字段定义版本，以及把原始字段映射为 `I_total`、`I_cached`、`I_uncached` 与输出总量的公式。
4. 对压缩/摘要请求、重试、恢复、回退与失败分支的独立核算。
5. 关联请求 ID 的工具读取、工具调用和验证计数，用于区分重复与必要的新工作。
6. 质量、任务完成、最终工件完整性与状态恢复准确性，因为脱离结果的成本比较并不完整。
7. 原始数据限制与隐私决定，以及可复现的脱敏聚合工件。

缺少 usage 语义或价格时，成本公式必须拒绝给出数值。这种 fail-closed 报告规则比用假设填充缺口更有信息量。[E06](../../evidence/zh-CN/E06-quantitative-gap.md) EV-016 EV-036

## 3.7 结论

长程经济可持续性取决于跨请求生命周期事件。这些事件包括压缩、缓存前缀变化、重复劳动、恢复和重试。现有资料支持对这些事件做解析性拆分，但不支持财务结果。下一步是开展受控实验，捕获原始 Provider usage 与价格，只归一化已核验字段，并把质量与累计成本一同报告。在此之前，所有收益陈述仍属于假设。[E06](../../evidence/zh-CN/E06-quantitative-gap.md) EV-004 EV-013 EV-014
