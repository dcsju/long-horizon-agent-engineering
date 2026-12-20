# E04 — S3-B 安全执行器边界

**上游记录：** EV-010、EV-011、EV-014  
**证据等级：** `IMPLEMENTED`、`UNIT_TESTED`、`SMOKE_TESTED`，且仅在所述 Windows 范围达到 `RUNTIME_VERIFIED`  
**公开边界：** 仅作来源引用与安全分析；本仓库不把执行器作为可直接使用的产品分发。

## 已实现的安全机制

- 受控执行入口要求显式、未过期且绑定 run 标识、plan 哈希、二进制哈希和场景列表的授权。缺少有效授权时，在创建目录、启动进程或发出模型请求之前失败。
- 即使授权形状完整、未过期且绑定正确，在本次审计的准备阶段仍以 exit code 9 / `BLOCKED_BY_PRECONDITION` 结束。九类授权失败路径中的九类副作用计数均保持为零，包括文件系统、进程、模型请求与受保护环境效果。
- 在 Windows 上，supervisor 使用 Job Object，暂停创建子进程、恢复前绑定、终止 Job、等待 `ActiveProcesses=0`，并在原生能力不可用时拒绝退回裸 PID 强杀。本地生命周期测试覆盖根进程早退、超时、取消和 supervisor 丢失。
- `StageJournal` 的 inspect/reconcile/resume 保留封存字节，使用全寿命恢复锁，拒绝未知 owned-root 条目与未知副作用，并通过模式检查阻止 resume 绕过授权。
- 仅监听回环的 Mock Provider 区分健康检查、模型发现、模型推理、其他 API 与未知请求。默认只保存摘要；仅显式合成夹具模式保留受限合成载荷。

## 范围限制

- 从未启动真实 Codex Host。插件加载、Hook 信任、真实 Thread/Turn 行为、真实模型请求捕获和 A–F 场景仍为 `BLOCKED_BY_PRECONDITION` 或 `UNVERIFIED`。
- POSIX 进程组逻辑仅通过 Windows 主机上的组件测试执行。真实 POSIX 运行与控制器突然死亡清理仍为 `UNVERIFIED`。
- 若 supervisor 被强制终止，内核清理可能约束后代，但已死亡的父进程无法提供终态回执。系统保留现场，不宣称已确认成功。
- 该执行器不能用于宣称 Native/Enhanced 隔离或 Core 原生上下文分离已经成立。

