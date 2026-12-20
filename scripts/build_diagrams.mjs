import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? path.join(process.cwd(), "diagrams"));
const esc = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const labelSets = {
  en: {
    archTitle: "Frozen Base + Elastic Execution",
    archSubtitle: "Independent research synthesis · architecture target and existing prototype boundary",
    authority: "Persistent authorities",
    authorityNote: "Project / Task / Result lifecycle model",
    project: "Project Layer",
    projectNote: "goals · constraints · validated knowledge",
    task: "Task Layer",
    taskNote: "stable task definition, acceptance, revisions",
    result: "Result Layer",
    resultNote: "outputs · evidence · checkpoints",
    broker: "Context Broker",
    brokerNote: "selects, versions, and assembles current task view",
    frozen: "Frozen Base · versioned during a Task",
    projectCtx: "Project Context",
    taskCtx: "Task Work Context",
    inputDlg: "Task Input Dialogue",
    elastic: "Elastic Execution Context",
    elasticNote: "tool output · files · tests · temporary analysis",
    runtime: "Execution, ledgers, evidence, and adapter",
    manager: "Execution Manager",
    managerNote: "checkpoints · recovery · incremental validation",
    ledger: "Work Ledger",
    ledgerNote: "state · rounds · pending work",
    evidence: "Evidence Store",
    evidenceNote: "commands · files · tests · hashes",
    artifact: "Artifact Ledger",
    artifactNote: "deliverables · versions · validity",
    adapter: "Codex Core Adapter",
    adapterNote: "request projection · native Dialogue",
    flowFreeze: "freeze / version",
    flowAssemble: "assemble projected input",
    flowEvidence: "record / validate",
    flowPromote: "publish results",
    legendVerified: "solid teal: existing external prototype / source fact",
    legendDesign: "dashed violet: design target, not implemented in Core",
    banner: "Boundary: external WorkStore/MCP prototype exists and passes local tests. Frozen Base enforcement, strict Execution-only compaction, and native Core integration are NOT IMPLEMENTED.",
    lifecycleTitle: "Task lifecycle, evidence reuse, and checkpoint recovery",
    lifecycleSubtitle: "Design-only end-to-end flow; existing local S3-B mechanisms cover only guarded preflight and recovery components",
    taskStart: "Create / resume Task",
    freeze: "Capture Frozen Base",
    execute: "Run Elastic Round",
    durable: "Persist Result & Evidence",
    validate: "Validate incrementally",
    deliver: "Close Task / delivery",
    promote: "Promote validated knowledge",
    compTitle: "Compaction checkpoint path (EVT-R01 proposal)",
    capture: "Acquire fence · capture",
    prepare: "Prepare stable IDs",
    write: "Append checkpoint bundle",
    readback: "Flush + read back",
    publish: "Publish live state",
    resume: "Resume from checkpoint",
    failTitle: "Failure / ambiguity branches",
    notWritten: "FailedNotWritten",
    notWrittenNote: "no bytes · retry same ID",
    indeterminate: "Indeterminate",
    indeterminateNote: "timeout/partial · reconcile",
    conflict: "Conflict",
    conflictNote: "same ID / different digest",
    oldReader: "Old-reader safety gate",
    oldReaderNote: "namespace or reader admission must prevent silent fallback",
    lLegend1: "violet dashed: proposed flow · DESIGN_ONLY",
    lLegend2: "amber: fail-closed / reconciliation boundary",
    lLegend3: "teal solid: existing local recovery components, not real-host proof"
  },
  "zh-CN": {
    archTitle: "冻结基座 + 弹性执行区",
    archSubtitle: "独立研究综合 · 目标架构与现有原型边界",
    authority: "持久权威层",
    authorityNote: "Project / Task / Result 生命周期模型",
    project: "Project Layer（项目层）",
    projectNote: "目标 · 约束 · 已验证知识",
    task: "Task Layer（任务层）",
    taskNote: "稳定任务定义、验收与显式修订",
    result: "Result Layer（结果层）",
    resultNote: "成果 · 证据 · 检查点",
    broker: "Context Broker（上下文代理）",
    brokerNote: "选择、版本化并装配当前任务视图",
    frozen: "Frozen Base · 任务期间保持版本稳定",
    projectCtx: "Project Context",
    taskCtx: "Task Work Context",
    inputDlg: "Task Input Dialogue",
    elastic: "Elastic Execution Context",
    elasticNote: "工具输出 · 文件 · 测试 · 临时分析",
    runtime: "执行、账本、证据与适配层",
    manager: "Execution Manager（执行管理器）",
    managerNote: "检查点 · 恢复 · 增量验证",
    ledger: "Work Ledger",
    ledgerNote: "状态 · Round · 待办",
    evidence: "Evidence Store",
    evidenceNote: "命令 · 文件 · 测试 · 哈希",
    artifact: "Artifact Ledger",
    artifactNote: "交付物 · 版本 · 有效性",
    adapter: "Codex Core Adapter",
    adapterNote: "请求投影 · 原生 Dialogue",
    flowFreeze: "冻结 / 版本化",
    flowAssemble: "装配投影输入",
    flowEvidence: "记录 / 验证",
    flowPromote: "发布成果",
    legendVerified: "实线蓝绿：现有外部原型 / 源码事实",
    legendDesign: "虚线紫：设计目标，Core 尚未实现",
    banner: "边界：外部 WorkStore/MCP 原型已存在并通过本地测试；Frozen Base 强制、严格 Execution-only 压缩与 Core 原生集成均未实现。",
    lifecycleTitle: "任务生命周期、证据复用与检查点恢复",
    lifecycleSubtitle: "仅设计的端到端流程；现有本地 S3-B 机制只覆盖受控 preflight 与恢复组件",
    taskStart: "创建 / 恢复 Task",
    freeze: "捕获 Frozen Base",
    execute: "运行 Elastic Round",
    durable: "持久化 Result 与 Evidence",
    validate: "增量验证",
    deliver: "结束 Task / 交付",
    promote: "晋升已验证知识",
    compTitle: "压缩检查点路径（EVT-R01 提案）",
    capture: "取 fence · 捕获",
    prepare: "准备稳定 ID",
    write: "追加检查点 bundle",
    readback: "flush + 回读 + 校验前序",
    publish: "发布 live state",
    resume: "从检查点继续",
    failTitle: "失败 / 不确定分支",
    notWritten: "FailedNotWritten",
    notWrittenNote: "零写入 · 同 ID 重试",
    indeterminate: "Indeterminate",
    indeterminateNote: "超时/部分写 · 对账",
    conflict: "Conflict",
    conflictNote: "同 ID / 不同 digest",
    oldReader: "旧读取器安全门",
    oldReaderNote: "namespace 或读取准入必须阻止静默回退",
    lLegend1: "紫色虚线：拟议流程 · DESIGN_ONLY",
    lLegend2: "琥珀色：fail-closed / 对账边界",
    lLegend3: "蓝绿实线：现有本地恢复组件，不能证明真实 Host"
  }
};

function rect(x, y, width, height, title, note = "", style = "design", titleSize = 17, noteSize = 13) {
  const theme = style === "verified"
    ? { fill: "#E8F6F3", stroke: "#147D73", dash: "", text: "#0D3B36" }
    : style === "warning"
      ? { fill: "#FFF5DF", stroke: "#B86E00", dash: "6 5", text: "#5A3500" }
      : style === "neutral"
        ? { fill: "#F3F4F6", stroke: "#596273", dash: "", text: "#252B35" }
        : { fill: "#F4F0FF", stroke: "#6842C2", dash: "8 6", text: "#2E1A61" };
  const dash = theme.dash ? ` stroke-dasharray="${theme.dash}"` : "";
  const titleY = note ? y + 27 : y + height / 2 + 5;
  const noteLine = note ? `<text x="${x + 14}" y="${y + 51}" font-size="${noteSize}" fill="${theme.text}" opacity="0.88">${esc(note)}</text>` : "";
  return `<g><rect x="${x}" y="${y}" width="${width}" height="${height}" rx="12" fill="${theme.fill}" stroke="${theme.stroke}" stroke-width="2.5"${dash}/><text x="${x + 14}" y="${titleY}" font-size="${titleSize}" font-weight="700" fill="${theme.text}">${esc(title)}</text>${noteLine}</g>`;
}

function arrow(x1, y1, x2, y2, label, color = "#526071", labelOffset = -8) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + labelOffset;
  return `<g><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2.5" marker-end="url(#arrowhead)"/><rect x="${mx - label.length * 3.8 - 8}" y="${my - 16}" width="${label.length * 7.6 + 16}" height="23" rx="6" fill="white" opacity="0.92"/><text x="${mx}" y="${my}" text-anchor="middle" font-size="12" font-weight="600" fill="${color}">${esc(label)}</text></g>`;
}

function architectureSvg(l) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 940" role="img" aria-labelledby="title desc">
  <title id="title">${esc(l.archTitle)}</title>
  <desc id="desc">${esc(l.archSubtitle)}</desc>
  <defs><marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="#526071"/></marker></defs>
  <rect width="1440" height="940" fill="#FAFBFD"/>
  <text x="60" y="55" font-size="31" font-weight="800" fill="#18202B">${esc(l.archTitle)}</text>
  <text x="60" y="87" font-size="15" fill="#596273">${esc(l.archSubtitle)}</text>
  ${rect(55, 125, 325, 605, l.authority, l.authorityNote, "neutral", 22, 14)}
  ${rect(415, 125, 420, 605, l.broker, l.brokerNote, "verified", 22, 14)}
  ${rect(895, 125, 490, 605, l.runtime, "", "neutral", 22, 14)}
  ${rect(82, 220, 270, 115, l.project, l.projectNote, "design")}
  ${rect(82, 365, 270, 115, l.task, l.taskNote, "design")}
  ${rect(82, 510, 270, 115, l.result, l.resultNote, "design")}
  ${rect(445, 220, 360, 310, l.frozen, "", "design", 19)}
  ${rect(465, 270, 320, 62, l.projectCtx, "", "design", 15)}
  ${rect(465, 348, 320, 62, l.taskCtx, "", "design", 15)}
  ${rect(465, 426, 320, 62, l.inputDlg, "", "design", 15)}
  ${rect(445, 560, 360, 125, l.elastic, l.elasticNote, "design", 18, 12)}
  ${rect(925, 215, 425, 74, l.manager, l.managerNote, "design", 18, 12)}
  ${rect(925, 310, 200, 90, l.ledger, l.ledgerNote, "design", 15, 11)}
  ${rect(1150, 310, 200, 90, l.evidence, l.evidenceNote, "design", 15, 11)}
  ${rect(925, 425, 200, 90, l.artifact, l.artifactNote, "design", 15, 11)}
  ${rect(1150, 425, 200, 90, l.adapter, l.adapterNote, "design", 15, 11)}
  ${arrow(370, 282, 415, 282, l.flowFreeze, "#596273", -16)}
  ${arrow(355, 420, 415, 420, l.flowPromote, "#147D73", -16)}
  ${arrow(835, 340, 895, 340, l.flowAssemble, "#596273", -16)}
  ${arrow(895, 500, 835, 500, l.flowEvidence, "#596273", -16)}
  <rect x="55" y="765" width="1330" height="62" rx="12" fill="#FFF5DF" stroke="#B86E00" stroke-width="2"/>
  <text x="75" y="802" font-size="15" font-weight="650" fill="#5A3500">${esc(l.banner)}</text>
  <line x1="60" y1="858" x2="112" y2="858" stroke="#147D73" stroke-width="5"/>
  <text x="124" y="863" font-size="14" fill="#354052">${esc(l.legendVerified)}</text>
  <line x1="570" y1="858" x2="622" y2="858" stroke="#6842C2" stroke-width="5" stroke-dasharray="8 6"/>
  <text x="634" y="863" font-size="14" fill="#354052">${esc(l.legendDesign)}</text>
  <text x="60" y="912" font-size="12" fill="#6A7381">Internal research diagram · not affiliated with OpenAI · version 0.1.0</text>
</svg>`;
}

function lifecycleSvg(l) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 920" role="img" aria-labelledby="title desc">
  <title id="title">${esc(l.lifecycleTitle)}</title>
  <desc id="desc">${esc(l.lifecycleSubtitle)}</desc>
  <defs><marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="#526071"/></marker></defs>
  <rect width="1440" height="920" fill="#FAFBFD"/>
  <text x="60" y="55" font-size="30" font-weight="800" fill="#18202B">${esc(l.lifecycleTitle)}</text>
  <text x="60" y="86" font-size="15" fill="#596273">${esc(l.lifecycleSubtitle)}</text>
  <text x="60" y="137" font-size="19" font-weight="750" fill="#273141">${esc(l.compTitle)}</text>
  ${rect(55, 165, 225, 112, "1 · " + l.taskStart, "", "design", 16)}
  ${rect(320, 165, 245, 112, "2 · " + l.freeze, "", "design", 16)}
  ${rect(605, 165, 245, 112, "3 · " + l.execute, "", "design", 16)}
  ${rect(890, 165, 245, 112, "4 · " + l.durable, "", "design", 16)}
  ${rect(1175, 165, 210, 112, "5 · " + l.validate, "", "design", 16)}
  ${arrow(280, 220, 320, 220, "", "#596273", 0)}
  ${arrow(565, 220, 605, 220, "", "#596273", 0)}
  ${arrow(850, 220, 890, 220, "", "#596273", 0)}
  ${arrow(1135, 220, 1175, 220, "", "#596273", 0)}
  ${rect(1175, 315, 210, 88, l.deliver, "", "design", 16)}
  ${rect(890, 315, 245, 88, l.promote, "", "design", 16)}
  ${arrow(1280, 277, 1280, 315, "", "#596273", 0)}
  ${arrow(1175, 359, 1135, 359, "", "#147D73", -14)}
  <line x1="55" y1="445" x2="1385" y2="445" stroke="#D9DEE7" stroke-width="2"/>
  <text x="60" y="495" font-size="19" font-weight="750" fill="#273141">${esc(l.compTitle)}</text>
  ${rect(55, 530, 270, 96, l.capture, "", "design", 15, 12)}
  ${rect(350, 530, 240, 96, l.prepare, "", "design", 15, 12)}
  ${rect(615, 530, 255, 96, l.write, "", "design", 15, 12)}
  ${rect(895, 530, 250, 96, l.readback, "", "design", 15, 12)}
  ${rect(1170, 530, 215, 96, l.publish, "", "design", 15, 12)}
  ${arrow(325, 578, 350, 578, "", "#6842C2", 0)}
  ${arrow(590, 578, 615, 578, "", "#6842C2", 0)}
  ${arrow(870, 578, 895, 578, "", "#6842C2", 0)}
  ${arrow(1145, 578, 1170, 578, "", "#6842C2", 0)}
  ${rect(1170, 665, 215, 72, l.resume, "", "verified", 15, 12)}
  ${arrow(1277, 626, 1277, 665, "", "#147D73", 0)}
  ${rect(55, 665, 650, 175, l.failTitle, "", "warning", 19, 12)}
  ${rect(78, 720, 180, 90, l.notWritten, l.notWrittenNote, "warning", 14, 10)}
  ${rect(285, 720, 190, 90, l.indeterminate, l.indeterminateNote, "warning", 14, 10)}
  ${rect(500, 720, 180, 90, l.conflict, l.conflictNote, "warning", 14, 10)}
  ${rect(760, 665, 625, 78, l.oldReader, l.oldReaderNote, "warning", 18, 13)}
  ${arrow(684, 614, 760, 704, "", "#B86E00", 0)}
  <line x1="60" y1="872" x2="110" y2="872" stroke="#6842C2" stroke-width="5" stroke-dasharray="8 6"/>
  <text x="122" y="877" font-size="13" fill="#354052">${esc(l.lLegend1)}</text>
  <line x1="540" y1="872" x2="590" y2="872" stroke="#B86E00" stroke-width="5" stroke-dasharray="6 5"/>
  <text x="602" y="877" font-size="13" fill="#354052">${esc(l.lLegend2)}</text>
  <line x1="1025" y1="872" x2="1075" y2="872" stroke="#147D73" stroke-width="5"/>
  <text x="1087" y="877" font-size="13" fill="#354052">${esc(l.lLegend3)}</text>
  <text x="60" y="906" font-size="11" fill="#6A7381">Internal research diagram · not affiliated with OpenAI · version 0.1.0</text>
</svg>`;
}

for (const [locale, labels] of Object.entries(labelSets)) {
  const outputDir = path.join(root, locale);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, "frozen-base-architecture.svg"), architectureSvg(labels), "utf8");
  fs.writeFileSync(path.join(outputDir, "lifecycle-and-recovery.svg"), lifecycleSvg(labels), "utf8");
}

const displayRoot = path.relative(process.cwd(), root).split(path.sep).join("/") || ".";
console.log(JSON.stringify({ output_directory: displayRoot, locales: Object.keys(labelSets), diagramsPerLocale: 2 }, null, 2));
