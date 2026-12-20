# E05 — 压缩持久化一致性风险

**上游记录：** EV-004、EV-012、EV-013  
**证据等级：** `SOURCE_VERIFIED` 风险分析加 `DESIGN_ONLY` 修复建议  
**状态：** 本版本未修改任何 Core 代码，也未对 Core 执行故障注入运行。

## 审计描述的风险

固定源码审计发现 live 历史发布与持久检查点提交之间存在不一致。在被检查的替换路径中，live 内存可先于多条独立 rollout 记录完成持久写入而更新，持久化失败又被折叠或未足够强地上报，可能无法阻止成功返回。之后若发生崩溃，系统可能看到看似已安装的内存替换，却缺少可恢复的持久检查点。其他相关缺口包括读改写竞态、SQLite 投影滞后、metadata 失败，以及旧读取器静默跳过未知记录而不是 fail-closed。

## 拟议不变量

`EVT-R01` 提议在每 Thread 历史提交 fence 下执行 prepare–durable–publish 顺序：

1. 在提交 fence 下捕获并校验快照；
2. 分配稳定的 checkpoint 与 batch 身份；
3. 追加一条带版本、显式提交标记、校验和及前序 revision/ordinal 的检查点 bundle；
4. 在所声明的持久化等级下 flush 并回读；
5. 只有验证成功后才发布 live 状态；
6. 从持久存储对账投影和 metadata，不报告虚假成功。

设计区分 `Confirmed`、`FailedNotWritten`、`Indeterminate` 与 `Conflict`，并要求在 namespace 或读取门证明 fail-closed 之前，旧版本读取器不得打开增强数据。

## 限制

这是设计与源码审计，不是已实现修复或实测失败率。所有拟议不变量仍需故障注入、崩溃恢复、新旧读取器兼容、并发与 resume/fork 测试。

