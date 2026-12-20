# E01 — 本地两轮验收实验

**上游记录：** EV-021、EV-022、EV-023、EV-024  
**证据等级：** 本地协议运行（本地 MCP 行为为 `OBSERVED`；真实 Codex 模型请求为 `UNVERIFIED`）  
**公开状态：** 脱敏派生记录；原始数据库、轨迹、任务标识和进程标识继续私人保存。

## 实际发生

- `v01` 在断言层失败，因为验收脚本读取到 `undefined` 而非 `IN_PROGRESS`。它继续保留为失败运行。
- 修正脚本断言后，`v01b` 与 `v01c` 通过同一两轮本地 MCP 验收协议。
- 在最终样本 `v01c` 中，同一个 stdio MCP 进程完成 Round 1 与 Round 2。Round 2 仅以 `P0`、`P1`、`P2`、`P3`、`P4` 默认优先级启动；无关任务历史、证据正文和未扩展文件正文均未进入默认上下文。
- 重复提交同一幂等请求复用了原结果标识；同一键搭配不同载荷返回 `IDEMPOTENCY_CONFLICT`。Round 1 关闭后，`context_get` 返回 `CONTEXT_CLEARED`，活动上下文为 null。
- 任务保持 `IN_PROGRESS`，用户验收保持 `PENDING`，结果记录 `codex_desktop_thread_directly_observed=false`。

## 数量边界

最终样本记录 `token_count = null`。其 `token_proxy_units` 是序列化上下文 envelope 在 `UTF8_BYTE_PROXY_V1` 下的 UTF-8 字节数，状态为 `APPROXIMATE_UNVERIFIED`：Round 2 初始上下文为 **6,006 bytes**，扩展后为 **7,517 bytes**。这些不是模型 Token、计费输入或缓存测量。

## 不能支持的声明

它不证明真实 Codex 模型收到该上下文，不证明代码补全正确，也不证明出现缓存命中或成本下降。原始请求/响应日志与 SQLite 文件因包含本地路径、进程标识和原始运行状态而不公开。

