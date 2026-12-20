# Contributing / 贡献指南

Thank you for helping improve this independent bilingual research repository. Contributions should strengthen traceability, accuracy, reproducibility, and clarity without expanding unverified claims or exposing private data.

感谢你帮助改进这个独立双语研究仓库。贡献应提升可追溯性、准确性、可复现性与表达清晰度，不扩展未经核验的结论，也不暴露私人数据。

## 1. Before You Contribute / 提交前

**English**

- Open an issue or draft pull request that describes the proposed change, affected claims, evidence sources, and bilingual scope.
- Keep each pull request focused. Separate new research hypotheses from corrections to existing facts, terminology, formatting, and code.
- Follow the status vocabulary in [00_STATUS_MATRIX.md](research/en/00_STATUS_MATRIX.md). Do not upgrade `DESIGN_ONLY`, `UNVERIFIED`, or `BLOCKED_BY_PRECONDITION` without evidence that satisfies the documented gate.
- Preserve historical failures and superseded designs. Correct them with explanation instead of silently deleting inconvenient results.

**简体中文**

- 提交 issue 或 draft pull request，说明拟议改动、受影响的结论、证据来源和中英文范围。
- 保持每个 pull request 聚焦。新研究假设应与既有事实勘误、术语、格式和代码修改分开。
- 遵循 [00_STATUS_MATRIX.md](research/zh-CN/00_STATUS_MATRIX.md) 中的状态词汇。未满足已记录门禁时，不得把 `DESIGN_ONLY`、`UNVERIFIED` 或 `BLOCKED_BY_PRECONDITION` 升级。
- 保留历史失败与已被取代的设计。应通过说明进行更正，不应静默删除不利结果。

## 2. Evidence Discipline / 证据纪律

**English**

- Distinguish observed behavior, source audit, unit or smoke test, runtime result, architecture design, research hypothesis, and product proposal.
- Cite evidence identifiers such as E01–E06, EV-xxx records, commit anchors, commands, and relevant `research/00_*` files for every new factual claim.
- Never invent token counts, cache-hit percentages, dollar amounts, test totals, completion rates, or efficiency gains. A serialized byte proxy is not a model token.
- State the environment, scope, denominator, and limitations of any measurement. Local component tests do not prove real-host, cross-platform, or production behavior.
- Report failed, skipped, blocked, and partial runs as they occurred. If a test passed for an enclosing block while an internal sub-assertion was skipped, disclose that condition.
- Do not describe a proposed mechanism as implemented. Do not describe source-level verification as runtime verification.

**简体中文**

- 区分观察行为、源码审计、单元或冒烟测试、运行结果、架构设计、研究假设与产品建议。
- 每项新增事实结论都应引用 E01–E06、EV-xxx 记录、提交锚点、命令及相关 `research/00_*` 文件。
- 不得虚构 Token 数、缓存命中率、金额、测试总数、完成率或效率收益。序列化字节代理不是模型 Token。
- 任意测量都应说明环境、范围、分母和限制。本地组件测试不能证明真实 Host、跨平台或生产行为。
- 如实报告失败、跳过、阻断和部分完成运行。如果外层测试通过但内部子断言被跳过，应披露该条件。
- 不得把拟议机制描述为已实现，也不得把源码级核验描述为运行时验证。

## 3. Bilingual Synchronization / 中英文同步

**English**

- Update both English and Simplified Chinese counterparts in the same pull request.
- Preserve matching section order, headings, numeric values, evidence links, statuses, tables, and limitations. A shorter translation must not omit a qualification or uncertainty statement.
- Use shared terms from [Glossary](research/glossary.md) and explain a new term in both languages when it first appears.
- Keep diagrams structurally consistent across `diagrams/en/` and `diagrams/zh-CN/`.
- Do not add a conclusion in one language that is absent from the other.

**简体中文**

- 在同一个 pull request 中同时更新英文与简体中文对应文件。
- 保持章节顺序、标题、数值、证据链接、状态、表格与限制条件对应。不得因译文较短而省略限定条件或不确定性说明。
- 使用[术语表](research/glossary.md)中的共用术语。新术语首次出现时应在两种语言中解释。
- 保持 `diagrams/en/` 与 `diagrams/zh-CN/` 的结构一致。
- 不得只在一种语言中加入另一种语言没有的结论。

## 4. Privacy and Sensitive Data / 隐私与敏感数据

**English**

- Never commit API keys, tokens, passwords, cookies, private keys, authentication headers, `.env` files, real configuration backups, or credential-bearing URLs.
- Do not publish private account identifiers, payment or billing details, personal email addresses, local usernames, absolute user paths, machine identifiers, proxy endpoints, or private project settings.
- Raw databases, process identifiers, full MCP traces, model prompts, and tool payloads remain private unless a separate authorization and sanitization review permits a specific derivative.
- Public billing-related evidence may contain only necessary aggregate statistics with an explicit source, time range, denominator, and privacy review. Never include an invoice, account number, or payment record.
- Scan both the final diff and the proposed Git history. Do not commit a secret and remove it in a later commit because it remains recoverable.
- If a sensitive value is discovered, do not repeat it in a public issue. Use GitHub private vulnerability reporting when available, or contact the repository owner privately.

**简体中文**

- 不得提交 API Key、Token、密码、Cookie、私钥、认证请求头、`.env` 文件、真实配置备份或携带凭据的 URL。
- 不得公开私人账户标识、支付或账单明细、个人邮箱、本地用户名、用户绝对路径、机器标识、代理端点或私人项目配置。
- 原始数据库、进程标识、完整 MCP 轨迹、模型提示和工具 payload 继续作为私人资料，除非经单独授权与脱敏审查允许特定派生记录。
- 与账单相关的公开证据只能保留必要的汇总量，并明确来源、时间范围、分母和隐私审查。不得包含发票、账号或支付记录。
- 同时扫描最终差异与拟提交的 Git 历史。不得先提交秘密再在后续提交中删除，因为其仍可恢复。
- 若发现敏感值，不得在公开 issue 中重复该值。应使用 GitHub 私有漏洞报告（若启用）或私下联系仓库所有者。

## 5. Test and API Safety / 测试与 API 安全

**English**

- Automated tests and CI contributions must be offline, deterministic, and free of real model API calls.
- Do not add tests or scripts that silently call paid providers, consume real accounts, modify a user's Codex configuration, start a real Codex Desktop host, or run large stress suites.
- Real-model experiments, fault injection against a real host, or process-isolation tests require a separate, explicit human authorization and an isolated temporary environment.
- Mock providers, fake tokens, and synthetic fixtures must be clearly marked as non-real and must not enter cost, cache, or task-quality statistics.
- New tests should exercise public behavior, failure paths, timeouts, cancellation, cleanup ownership, and idempotency where relevant.

**简体中文**

- 自动化测试与 CI 贡献必须离线、确定性运行，并且不调用真实模型 API。
- 不得加入会静默调用付费 Provider、消耗真实账户、修改用户 Codex 配置、启动真实 Codex Desktop Host 或运行大型压力测试的测试与脚本。
- 真实模型实验、针对真实 Host 的故障注入或进程隔离测试，需要单独且明确的人工授权，以及隔离的临时环境。
- Mock Provider、假凭据与合成夹具必须明确标记为非真实数据，不得进入成本、缓存或任务质量统计。
- 新测试应在相关场景中覆盖公开行为、失败路径、超时、取消、清理所有权与幂等性。

## 6. Third-Party Material and Licensing / 第三方材料与许可证

**English**

- Contribute only material that you are authorized to submit under the repository's [MIT License](LICENSE).
- Do not copy upstream Codex source, binaries, generated protocol dumps, extracted symbols, documentation, fixtures, or assets unless their license is confirmed to permit redistribution and attribution requirements are met.
- Preserve third-party license notices and clearly mark third-party files. Do not claim they are covered by the repository's MIT license when their own terms differ.
- Prefer a short factual citation and original synthesis over copying third-party text or code.
- By contributing, you agree that your newly authored contribution is provided under the repository's MIT License and the scope described in `LICENSE`.

**简体中文**

- 仅贡献你有权按本仓库 [MIT 许可证](LICENSE) 提交的材料。
- 除非已确认许可证允许再分发并满足署名要求，否则不得复制上游 Codex 源码、二进制、生成协议转储、提取符号、文档、夹具或素材。
- 保留第三方许可证声明并明确标记第三方文件。若其条款不同，不得声称它们受本仓库 MIT 许可证覆盖。
- 优先采用简短事实引用和原创综合表达，避免复制第三方文本或代码。
- 提交贡献即表示你同意新撰写的内容按本仓库 MIT 许可证及 `LICENSE` 所述范围提供。

## 7. Independence and Identity / 独立性与身份表述

**English**

- Describe the repository as independent research. Do not call it an official OpenAI project, Codex official project, or endorsed initiative.
- Do not imply affiliation, sponsorship, procurement, internal access, employment, participation, or review by OpenAI or its employees without documentary authorization.
- Use OpenAI, Codex, and other product names descriptively. Do not use logos, trademarks, or visual identity in a way that suggests endorsement.
- Product proposals must remain discussion options. Do not require OpenAI to adopt a specific implementation or schema.

**简体中文**

- 将本仓库描述为独立研究，不得称为 OpenAI 官方项目、Codex 官方项目或获得认可的计划。
- 在没有书面授权时，不得暗示与 OpenAI 或其员工存在关联、赞助、采购、内部访问、雇佣、参与或审查关系。
- 描述性使用 OpenAI、Codex 及其他产品名称。不得以暗示背书的方式使用标识、商标或视觉形象。
- 产品建议应保持为可讨论选项，不得要求 OpenAI 接受某种特定实现或 Schema。

## 8. Pull Request Checklist / 拉取请求检查清单

**English**

- [ ] Every new factual claim is linked to E01–E06, EV-xxx, or another explicit source.
- [ ] Observed facts, tests, designs, hypotheses, and proposals remain clearly separated.
- [ ] English and Chinese files are updated together and remain substantively equivalent.
- [ ] No token, bill, cache, cost, completion, or savings claim exceeds the evidence.
- [ ] No credentials, private accounts, billing records, absolute user paths, configuration, raw traces, or machine identifiers are present.
- [ ] Tests and scripts run offline and make no real model API requests.
- [ ] Third-party provenance and license obligations are documented.
- [ ] Language avoids official-project or endorsement implications.
- [ ] Relative links resolve and changed diagrams or metadata are reproducible.

**简体中文**

- [ ] 每项新增事实结论均链接至 E01–E06、EV-xxx 或其他明确来源。
- [ ] 观察事实、测试、设计、假设与建议保持清晰区分。
- [ ] 中英文文件同步更新且技术含义实质一致。
- [ ] 没有任何 Token、账单、缓存、成本、完成率或节省声明超出证据。
- [ ] 不包含凭据、私人账户、账单记录、用户绝对路径、配置、原始轨迹或机器标识。
- [ ] 测试与脚本离线运行，不发起任何真实模型 API 请求。
- [ ] 已记录第三方来源与许可证义务。
- [ ] 语言不暗示官方项目或背书关系。
- [ ] 相对链接可解析，修改后的图表或元数据可复现。
