import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const workspace = path.resolve(process.argv[2] ?? path.join(process.cwd(), ".."));
const outputPath = path.resolve(process.argv[3] ?? path.join(workspace, "long-horizon-agent-engineering", "evidence", "evidence-index.json"));
const sha256 = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const toPosix = (value) => value.split(path.sep).join("/");

const records = [
  ["EV-001", "V0.1 prototype asset audit / V0.1 原型资产审计", "audits/01_现有原型资产审计.md", "2026-12-19", "source_audit", "V0.1 external WorkStore/MCP prototype implemented and tested; no Core-native two-context capability.", "sanitized_summary_only", "Contains local paths; raw body excluded.", "WorkStore only; no model-request observation."],
  ["EV-002", "Initial Codex Core black-box audit / Codex Core 初始黑盒审计", "audits/02_Codex_Core源码与调用链审计.md", "2026-12-19", "source_audit", "Public protocol and binary observations; source-level patch points were not yet proven.", "sanitized_summary_only", "Contains local paths, binary fingerprints and environment details.", "Superseded in part by EV-003/EV-004."],
  ["EV-003", "Matched Core source acquisition / 匹配源码获取与版本核对", "audits/02A_Codex_Core匹配源码获取与版本核对.md", "2026-12-19", "source_audit", "Pinned upstream commit ad9d659a8491fc5169a00dcf7b7e6ca8a87adf69 at tag rust-v0.171.0-alpha.13.2.", "sanitized_summary_only", "Contains local build environment and host path details.", "Binary-to-source equivalence remains UNVERIFIED; build not run."],
  ["EV-004", "Source-level Core call-chain audit / Core 源码级调用链审计", "audits/03_Codex_Core双上下文源码级调用链审计.md", "2026-12-19", "source_audit", "Confirms request, compaction, rollout, resume and token-estimation paths at the pinned source.", "sanitized_summary_only", "Contains local paths; upstream source is referenced, not redistributed.", "No exact per-region tokenizer, provider cache attribution or runtime patch verification."],
  ["EV-005", "Early two-context minimal patch design / 早期双上下文最小补丁设计", "audits/04_EvolveTask双上下文最小Core补丁设计.md", "2026-12-19", "design", "Historical design record; not implemented.", "sanitized_summary_only", "Contains local paths and superseded terminology.", "Superseded by V0.3.1/V0.4 terminology."],
  ["EV-006", "Four-layer context and result sedimentation report / 四层上下文与成果沉淀补充报告", "audits/05_EvolveTask四层上下文与成果沉淀架构补充报告.md", "2026-12-19", "design", "Historical design record; later corrected to three layers and three spaces.", "sanitized_summary_only", "Historical candidate terminology may confuse readers if copied verbatim.", "Superseded by V0.3.1 formal baseline."],
  ["EV-007", "V0.4 architecture draft delivery report / V0.4 架构草案交付报告", "audits/06_EvolveTask_V0.4架构草案交付报告.md", "2026-12-19", "design", "Defines Frozen Base + Elastic Execution and records open decisions.", "sanitized_summary_only", "Contains local repository and participant details.", "No Core change, bill, cache or quality experiment was run."],
  ["EV-008", "Native compatibility and plugin enhancement audit / 原生兼容与插件增强审计", "audits/07_EvolveTask_V0.4_原生兼容与插件增强模式审计.md", "2026-12-19", "source_audit", "Documents extension surface and limits of plugins, hooks, MCP and additionalContext.", "sanitized_summary_only", "Contains environment and source-path details.", "Native/Enhanced isolation runtime is UNVERIFIED."],
  ["EV-009", "Native config isolation and plugin lifecycle audit / 原生配置隔离与插件生命周期审计", "audits/08_EvolveTask_V0.4_原生配置隔离与插件生命周期审计.md", "2026-12-19", "source_audit", "Distinguishes plugin installation, enablement and Task mode; recommends baseline/overlay ownership.", "sanitized_summary_only", "Contains local configuration and host observations.", "Isolation experiment and EnhancementOverlay implementation absent."],
  ["EV-010", "S3-A isolation experiment preparation / S3-A 隔离实验准备", "audits/09_EvolveTask_V0.4_S3-A_Native与Enhanced隔离实验准备报告.md", "2026-12-19", "experiment_design", "Read-only baseline and A-G scenario definitions; no scenario executed.", "sanitized_summary_only", "Contains private environment inventory and absolute paths.", "All A-G runs not executed; G BLOCKED_BY_PRECONDITION."],
  ["EV-011", "S3-B executor preparation and smoke test / S3-B 执行器准备与冒烟测试", "audits/10_EvolveTask_V0.4_S3-B_实验执行器准备与冒烟测试报告.md", "2026-12-19", "test_report", "Local executor, plan, preflight and denial checks; historical 29/29 and 50/50 test logs.", "sanitized_summary_only", "Contains host paths and private environment details.", "No real Codex host or model request."],
  ["EV-012", "V0.5 minimally invasive Core strategy / V0.5 最小破坏式 Core 策略", "audits/11_EvolveTask_V0.5_最小破坏式Core增量补丁实施策略研究报告.md", "2026-12-20", "research_report", "Maps source-verified gaps to candidate patches; all patches DESIGN_ONLY.", "sanitized_summary_only", "Contains local paths and private source workspace references.", "Build environment absent; real token/cache and POC behavior UNVERIFIED."],
  ["EV-013", "V0.5.1 review closure / V0.5.1 审查闭环与实施前置补充", "audits/12_EvolveTask_V0.5.1_审查意见闭环与实施前置补充.md", "2026-12-20", "research_report", "Defines strict ownership, scope guard, and compaction checkpoint consistency requirements.", "sanitized_summary_only", "Contains local environment details and source excerpts.", "EVT-P01-R02 remain design-only; the prior round did not have WorkStore tools."],
  ["EV-014", "EVT-PRE-01 S3-B safety repair / EVT-PRE-01 S3-B 安全前置修复", "audits/13_EvolveTask_EVT-PRE-01_S3-B实验执行器安全前置修复报告.md", "2026-12-20", "test_report", "Windows Job Object, StageJournal recovery, owned-root and mock-provider safety work; current 88/88 and 109/109 reported and independently rerun for this release.", "sanitized_summary_only", "Contains host paths and local test details.", "POSIX runtime, host loading and real execution remain unverified; no model cost data."],
  ["EV-015", "Formal architecture baseline V0.3.1 / 正式架构基线 V0.3.1", "docs/architecture/README.md", "2026-12-19", "architecture_design", "Three architecture layers and three runtime context spaces, kept orthogonal.", "sanitized_summary_only", "Design baseline, not runtime implementation evidence.", "Core integration not implemented."],
  ["EV-016", "Frozen Base + Elastic Execution draft / 冻结基座与弹性执行草案", "docs/architecture/DRAFT_V0.4_FROZEN_BASE_ELASTIC_EXECUTION.md", "2026-12-19", "architecture_design", "Candidate lifecycle and capacity model; explicitly states no real A/B bill or cache results.", "sanitized_summary_only", "Contains local path and environment notes.", "Thresholds, cache effect, quality and durability remain UNVERIFIED."],
  ["EV-017", "Execution compaction and recovery protocol / 执行区压缩与恢复协议", "docs/architecture/EXECUTION_COMPACTION_RECOVERY.md", "2026-12-19", "architecture_design", "Checkpoint, validation, fail-closed and rebuild protocol.", "sanitized_summary_only", "Protocol is not an implemented runtime feature.", "Requires Core/engine integration and fault-injection evidence."],
  ["EV-018", "Native compatibility and plugin enhancement supplement / 原生兼容与插件增强补充", "docs/architecture/NATIVE_COMPATIBILITY_PLUGIN_ENHANCEMENT.md", "2026-12-19", "architecture_design", "Capability negotiation, mode binding and overlay design.", "sanitized_summary_only", "Contains local workspace path and extensive provisional design.", "No runtime enforcement or isolation proof."],
  ["EV-019", "WorkStore compatibility and minimal adaptation audit / WorkStore 兼容性与最小适配审计", "docs/architecture/AUDIT_COMPATIBILITY.md", "2026-12-19", "architecture_audit", "Maps WorkStore objects to task lifecycle and identifies evidence/state requirements.", "sanitized_summary_only", "Design/audit record; no redistribution of source code.", "Cross-store atomicity and model-visible delivery remain unverified."],
  ["EV-020", "Architecture evolution summary / 架构演进总结", "docs/architecture/V0.4_DESIGN_EVOLUTION.md", "2026-12-19", "design_history", "Explains how earlier proposals converged on Frozen Base + Elastic Execution.", "sanitized_summary_only", "Historical narrative; superseded alternatives retained for provenance only.", "No empirical validation."],
  ["EV-021", "Acceptance experiment v01 summary / 验收实验 v01 汇总", "evidence/experiment/2026-12-19-v01/result-summary.json", "2026-12-19", "experiment_summary", "FAILED assertion: actual undefined versus expected IN_PROGRESS; retained as historical failure.", "sanitized_summary_only", "Original logs/DB and local paths excluded.", "Harness assertion defect; not evidence of WorkStore semantic pass."],
  ["EV-022", "Acceptance experiment v01b summary / 验收实验 v01b 汇总", "evidence/experiment/2026-12-19-v01b/result-summary.json", "2026-12-19", "experiment_summary", "PASSED two-round protocol in one MCP process; token_count null; proxy 6006 UTF-8 bytes.", "sanitized_summary_only", "Contains PID, task IDs and hashes; publish only sanitized aggregates.", "No model request or desktop-thread observation."],
  ["EV-023", "Acceptance experiment v01c summary / 验收实验 v01c 汇总", "evidence/experiment/2026-12-19-v01c/result-summary.json", "2026-12-19", "experiment_summary", "PASSED two-round protocol; initial 6006 UTF-8 bytes, expanded round2 7517 bytes; token_count null.", "sanitized_summary_only", "Contains PID, task IDs and hashes; raw WorkStore and traces excluded.", "Proxy units are not model tokens and cannot support billing claims."],
  ["EV-024", "Historical V0.1 test log / 历史 V0.1 测试日志", "evidence/test-run-v0.1.txt", "2026-12-19", "test_log", "21 tests passed, 0 failed, framework skipped 0; symlink sub-assertion limitation EPERM.", "reference_only", "Full log is provenance; public summary uses sanitized aggregate.", "Historical snapshot only."],
  ["EV-025", "Historical S3-B full test log / 历史 S3-B 全量测试日志", "audits/evidence/s3-b-test-results.log", "2026-12-19", "test_log", "50 tests passed, 0 failed, framework skipped 0.", "reference_only", "Contains local names and detailed runtime trace.", "Superseded by EV-014/current rerun for final state, retained as history."],
  ["EV-026", "Historical S3-B focused test log / 历史 S3-B 定向测试日志", "audits/evidence/s3-b-unit-test-results.log", "2026-12-19", "test_log", "29 S3-B tests passed, 0 failed, framework skipped 0.", "reference_only", "Contains local names and detailed runtime trace.", "Superseded by current 88-test focused suite; retained as history."],
  ["EV-027", "V0.2 audit manifest / V0.2 审计清单", "audits/audit-manifest-v0.2.json", "2026-12-19", "manifest", "13/14 Git-anchored entries verified; source-clone.log is ignored/untracked and verified only on disk.", "reference_only", "Contains absolute local paths.", "PARTIALLY_VERIFIED due Git tracking gap."],
  ["EV-028", "V0.3.1 audit manifest / V0.3.1 审计清单", "audits/audit-manifest-v0.3.1.json", "2026-12-19", "manifest", "16/16 files match the anchored commit.", "reference_only", "Contains local paths.", "No runtime Core evidence."],
  ["EV-029", "V0.4 draft audit manifest / V0.4 草案审计清单", "audits/audit-manifest-v0.4-draft.json", "2026-12-19", "manifest", "12/12 files match the anchored commit.", "reference_only", "Contains local paths.", "Design artifacts only."],
  ["EV-030", "V0.4 plugin enhancement manifest / V0.4 插件增强清单", "audits/audit-manifest-v0.4-plugin-enhancement.json", "2026-12-19", "manifest", "12/12 files match the anchored commit.", "reference_only", "Contains local paths.", "Design/source-audit artifacts only."],
  ["EV-031", "V0.4 S2 manifest / V0.4 S2 清单", "audits/audit-manifest-v0.4-s2.json", "2026-12-19", "manifest", "16/16 files match the anchored commit.", "reference_only", "Contains local paths.", "Audit artifacts only."],
  ["EV-032", "V0.4 S3-A manifest / V0.4 S3-A 清单", "audits/audit-manifest-v0.4-s3a.json", "2026-12-19", "manifest", "16/16 files match the anchored commit.", "reference_only", "Contains local environment details.", "Preparation artifacts only."],
  ["EV-033", "V0.4 S3-B manifest / V0.4 S3-B 清单", "audits/audit-manifest-v0.4-s3b.json", "2026-12-19", "manifest", "35/35 files match the anchored commit.", "reference_only", "Contains local paths and environment data.", "Historical baseline; later EVT-PRE-01 changes tracked separately."],
  ["EV-034", "V0.5 manifest / V0.5 清单", "audits/audit-manifest-v0.5.json", "2026-12-20", "manifest", "20/20 files match the anchored commit.", "reference_only", "Contains local paths and source hashes.", "Design artifacts only."],
  ["EV-035", "V0.5.1 manifest / V0.5.1 清单", "audits/audit-manifest-v0.5.1.json", "2026-12-20", "manifest", "13/13 files match the anchored commit.", "reference_only", "Contains local paths and source hashes.", "Design artifacts only."],
  ["EV-036", "EVT-PRE-01 manifest / EVT-PRE-01 清单", "audits/audit-manifest-evt-pre-01.json", "2026-12-20", "manifest", "17/17 files match the anchored commit; the manifest records a historical pre-commit working-tree state.", "reference_only", "Contains local paths and detailed artifact metadata.", "Current HEAD supersedes the manifest delivery_state field."]
];

const curated = records.map(([id, title, sourcePath, formedAt, evidenceType, summary, disposition, exclusionNote, unresolved]) => {
  const fullPath = path.join(workspace, sourcePath);
  const stat = fs.statSync(fullPath);
  return { id, title, source_path: sourcePath, formed_at: formedAt, evidence_type: evidenceType, source_sha256: sha256(fullPath), size_bytes: stat.size, summary, publish_disposition: disposition, exclusion_note: exclusionNote, unresolved };
});

const sourceFiles = [];
function walk(current) {
  for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
    const fullPath = path.join(current, entry.name);
    const relative = toPosix(path.relative(workspace, fullPath));
    if (relative === ".git" || relative.startsWith("github/") || relative.startsWith("long-horizon-agent-engineering/")) continue;
    if (relative.startsWith("audits/codex-app-server-protocol-schema/") || relative.startsWith("audits/codex-app-server-protocol-ts/")) continue;
    if (entry.isDirectory()) walk(fullPath); else sourceFiles.push(relative);
  }
}
walk(workspace);
sourceFiles.sort();

function dispositionFor(sourcePath) {
  if (sourcePath.startsWith("evidence/config-backups/") || sourcePath.startsWith("data/") || sourcePath.endsWith(".sqlite") || sourcePath.endsWith("mcp-audit.jsonl") || sourcePath.endsWith("mcp-responses.jsonl") || sourcePath.endsWith("store-trace.json")) return "private_excluded";
  if (/^(src|tests|scripts|fixtures|experiments)\//.test(sourcePath)) return "private_reference_only";
  if (/^(audits|docs)\//.test(sourcePath)) return "private_reference_only";
  if (sourcePath.endsWith("result-summary.json") || sourcePath.includes("test-run") || sourcePath.includes("experiment-run")) return "sanitized_derivative_only";
  return "private_reference_only";
}

const inventory = sourceFiles.map((sourcePath) => {
  const fullPath = path.join(workspace, sourcePath);
  return { path: sourcePath, size_bytes: fs.statSync(fullPath).size, sha256: sha256(fullPath), publish_disposition: dispositionFor(sourcePath) };
});

const gitDirectory = path.join(workspace, "github", "evolvetask");
const git = (...args) => execFileSync("git", ["-C", gitDirectory, ...args], { encoding: "utf8" }).trim();
const trackedFiles = git("ls-files").split(/\r?\n/).filter(Boolean);
const gitBaseline = {
  branch: git("rev-parse", "--abbrev-ref", "HEAD"),
  commit: git("rev-parse", "HEAD"),
  remote_head: git("rev-parse", "origin/main"),
  commits: Number(git("rev-list", "--count", "HEAD")),
  tracked_files: trackedFiles.length,
  working_tree_clean: git("status", "--porcelain") === "",
  visibility_at_audit: "private",
  retention: "reference_only_not_mirrored_into_public_repository",
  tracked_file_list_sha256: crypto.createHash("sha256").update(trackedFiles.join("\n")).digest("hex")
};

const document = {
  schema_version: "1.0.0",
  generated_at: "2026-12-20T10:30:00Z",
  generated_for_release: "0.1.0",
  language_pair: "en/zh-CN",
  independence_notice: "Independent research; not affiliated with or endorsed by OpenAI.",
  source_baseline: {
    canonical_private_corpus: "Original research workspace, represented by relative paths only",
    canonical_git_mirror: "Private EvolveTask Git mirror at main",
    git: gitBaseline,
    generated_protocol_dumps_excluded: { directories: 2, files: 1451 },
    root_workspace_corpus: { files: inventory.length },
    inventory_capture_note: "Private mutable runtime files under data/ are hashed only at this capture. Later WorkStore activity may change those private bytes; the checked-in public index remains a historical snapshot and normal repository validation never regenerates it.",
    current_verification: {
      verified_at: "2026-12-20T10:05:00Z",
      environment: "Windows x64; Node.js v26.14.0; offline local tests only",
      command: "npm test",
      total: 109,
      passed: 109,
      failed: 0,
      skipped: 0,
      duration_ms: 8726.3878,
      focused_command: "npm run test:s3b",
      focused_total: 88,
      focused_passed: 88,
      focused_failed: 0,
      focused_skipped: 0,
      focused_duration_ms: 6107.2001,
      symlink_subassertion_note: "Environment lacks symlink privilege (EPERM); the enclosing test still passes and Node reports skipped=0.",
      real_model_requests: 0,
      git_clean_after_tests: true
    },
    quantitative_limit: "No original model bill, invoice, real request input/cache/output token record, cache-hit rate, or real long-horizon A/B experiment exists in the audited corpus."
  },
  evidence_status_legend: {
    OBSERVED: "Directly observed in a preserved artifact or command output.",
    EVIDENCED: "Supported by a preserved technical artifact, test, or source reference.",
    DESIGN_ONLY: "Specified but not implemented or run.",
    SOURCE_VERIFIED: "Verified against the pinned source tree; not runtime-verified.",
    UNIT_TESTED: "Passed component tests against local inputs/fakes.",
    SMOKE_TESTED: "Local fixture components ran and cleaned up; not host-level proof.",
    RUNTIME_VERIFIED: "Observed at runtime on the stated platform and scope.",
    UNVERIFIED: "Insufficient direct evidence.",
    BLOCKED_BY_PRECONDITION: "A required authority, implementation, or runtime fact is missing."
  },
  publish_disposition_legend: {
    sanitized_summary_only: "Original artifact remains private; only a newly written, sanitized summary may be public.",
    reference_only: "Original artifact remains private; cite identifiers and hashes only.",
    sanitized_derivative_only: "A newly derived aggregate may be public after review; raw artifact remains private.",
    private_reference_only: "Private provenance reference; not redistributed in the public repository.",
    private_excluded: "Must not be published or embedded."
  },
  records: curated,
  root_corpus_inventory: inventory
};

fs.mkdirSync(path.dirname(outputPath), { recursive: true });
fs.writeFileSync(outputPath, `${JSON.stringify(document, null, 2)}\n`, "utf8");
console.log(JSON.stringify({ output_file: path.basename(outputPath), records: curated.length, inventory: inventory.length, bytes: fs.statSync(outputPath).size }, null, 2));
