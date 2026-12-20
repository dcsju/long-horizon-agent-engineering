#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { TextDecoder } from "node:util";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(SCRIPT_DIR, "..");
const UTF8_DECODER = new TextDecoder("utf-8", { fatal: true });

const REQUIRED_ROOT_FILES = [
  "README.md",
  "README.zh-CN.md",
  "LICENSE",
  "CONTRIBUTING.md",
  "CHANGELOG.md",
  "evidence/evidence-index.json",
  "research/methodology.md",
  "research/glossary.md",
  "research/references.md",
  "scripts/validate_release.mjs"
];

const PAIR_SPECS = [
  {
    id: "chapters",
    enDir: "docs/en",
    zhDir: "docs/zh-CN",
    extension: ".md",
    expected: [
      "01-research-background.md",
      "02-problem-observations.md",
      "03-cost-analysis.md",
      "04-core-hypotheses.md",
      "05-architecture.md",
      "06-experimental-design.md",
      "07-openai-product-proposals.md",
      "08-limitations.md"
    ]
  },
  {
    id: "evidence",
    enDir: "evidence/en",
    zhDir: "evidence/zh-CN",
    extension: ".md",
    expected: [
      "E01-acceptance-experiment.md",
      "E02-test-baseline.md",
      "E03-core-source-audit.md",
      "E04-s3b-safety-boundary.md",
      "E05-compaction-consistency-risk.md",
      "E06-quantitative-gap.md"
    ]
  },
  {
    id: "phase1",
    enDir: "research/en",
    zhDir: "research/zh-CN",
    extension: ".md",
    expected: [
      "00_SOURCE_INVENTORY.md",
      "00_EVIDENCE_INDEX.md",
      "00_RESEARCH_TIMELINE.md",
      "00_STATUS_MATRIX.md"
    ]
  },
  {
    id: "diagrams",
    enDir: "diagrams/en",
    zhDir: "diagrams/zh-CN",
    extension: ".svg",
    expected: [
      "frozen-base-architecture.svg",
      "lifecycle-and-recovery.svg"
    ]
  }
];

const BANNED_DIRECTORIES = new Set([
  "node_modules", "vendor", "dist", "build", "target", "coverage", ".cache",
  ".venv", "venv", "__pycache__", ".aws", ".ssh", ".gnupg", ".codex", ".idea",
  ".vscode", "secrets", "credentials", "private", "audits", "github", "logs",
  "traces", "config-backups"
]);

const BANNED_EXTENSIONS = new Set([
  ".env", ".pem", ".key", ".p12", ".pfx", ".crt", ".cer", ".der", ".jks",
  ".keystore", ".kdbx", ".sqlite", ".sqlite3", ".db", ".sql", ".bak", ".tmp",
  ".swp", ".log", ".jsonl", ".ndjson", ".trace", ".har", ".pcap", ".core",
  ".dmp", ".zip", ".tar", ".gz", ".tgz", ".bz2", ".xz", ".7z", ".rar", ".exe",
  ".dll", ".so", ".dylib", ".bin", ".msi", ".dmg", ".appimage", ".class",
  ".jar", ".pyc", ".pyo", ".o", ".obj", ".a", ".lib", ".node", ".wasm"
]);

const BANNED_FILENAME_PATTERNS = [
  { regex: /^\.env(?:\..*)?$/i, reason: "environment file" },
  { regex: /^(?:id_rsa|id_dsa|id_ecdsa|id_ed25519)(?:\.pub)?$/i, reason: "SSH key filename" },
  { regex: /^(?:credentials?|secrets?)(?:\..*)?$/i, reason: "credential filename" },
  { regex: /\.(?:secret|private|credentials?)\./i, reason: "private credential marker" },
  { regex: /^(?:\.npmrc|\.pypirc|\.netrc|auth\.json|token\.json|cookies(?:\..+)?)$/i, reason: "private configuration or session file" },
  { regex: /^(?:\.DS_Store|Thumbs\.db)$/i, reason: "OS metadata file" }
];

const SECRET_PATTERNS = [
  { code: "openai-like-api-key", regex: /\bsk-(?:proj-|svcacct-|admin-)?[A-Za-z0-9_-]{24,}\b/g, message: "High-confidence provider API-key pattern detected." },
  { code: "anthropic-like-api-key", regex: /\bsk-ant-[A-Za-z0-9_-]{20,}\b/g, message: "High-confidence Anthropic-style API-key pattern detected." },
  { code: "generic-sk-api-key", regex: /\bsk-[A-Za-z0-9_-]{32,}\b/g, message: "High-confidence sk-style secret pattern detected." },
  { code: "aws-access-key", regex: /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g, message: "AWS access-key identifier pattern detected." },
  { code: "github-token", regex: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/g, message: "GitHub token pattern detected." },
  { code: "slack-token", regex: /\bxox[baprs]-[A-Za-z0-9-]{20,}\b/g, message: "Slack token pattern detected." },
  { code: "google-api-key", regex: /\bAIza[0-9A-Za-z_-]{35}\b/g, message: "Google API-key pattern detected." },
  { code: "private-key-block", regex: /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/g, message: "Private-key block header detected." },
  { code: "authorization-bearer", regex: /\bAuthorization\s*:\s*Bearer\s+[A-Za-z0-9._~+\/-]{20,}={0,2}/gi, message: "Bearer credential pattern detected." },
  { code: "url-userinfo", regex: /\/\/[^/\s:@]+:[^/\s@]{8,}@/g, message: "URL with embedded credentials detected." },
  { code: "private-account-id", regex: /\b(?:acct|cus|org)_[A-Za-z0-9]{12,}\b/g, message: "Potential private billing or organization identifier detected." }
];

const GENERIC_SECRET_ASSIGNMENT = /\b(api[_-]?key|access[_-]?token|auth[_-]?token|refresh[_-]?token|client[_-]?secret|secret[_-]?key|password|passwd|pwd)\b\s*[:=]\s*["']([A-Za-z0-9_\-./+=~]{16,})["']/gi;
const PLACEHOLDER_VALUE = /^(?:example|examples|placeholder|changeme|dummy|sample|redacted|test|testing|null|undefined|true|false|none|x{4,})$/i;

const LOCAL_PATH_PATTERNS = [
  { code: "windows-drive-path", regex: /(?<![A-Za-z0-9])[A-Za-z]:[\\/]+[^\r\n"'\x60<>|]+/g, message: "Absolute Windows drive path detected." },
  { code: "windows-user-path", regex: /\b[A-Za-z]:[\\/]+Users[\\/]+[^\\/\s"'\x60<>|]+/gi, message: "Windows user-profile path detected." },
  { code: "posix-user-path", regex: /(?<![A-Za-z0-9:/])\/(?:Users|home)\/[^/\s"'\x60<>)]+/g, message: "POSIX home-directory path detected." },
  { code: "unc-path", regex: /(?<![A-Za-z0-9])\\\\+[A-Za-z0-9._-]+\\+[A-Za-z0-9$._-]+/g, message: "UNC network path detected." },
  { code: "machine-hostname", regex: /\b(?:DESKTOP|LAPTOP|WIN)-[A-Z0-9]{5,}\b/g, message: "Local machine-name pattern detected." },
  { code: "private-network-ip", regex: /\b(?:10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b/g, message: "Private-network address detected." },
  { code: "personal-email", regex: /\b[A-Z0-9._%+-]+@([A-Z0-9.-]+\.[A-Z]{2,})\b/gi, message: "Email address detected in public material; verify it is not personal account information.", ignoreDomain: /(?:example\.(?:com|org|net)|users\.noreply\.github\.com|noreply\.github\.com)$/i }
];

const PRIVATE_URL_PATTERNS = [
  { code: "private-host-url", regex: /\b(?:https?|ssh|git):\/\/[^\s/]*(?:\.internal|\.local|\.corp|intranet|confluence)[^\s)>\]]*/gi, message: "Private or intranet URL detected." },
  { code: "local-service-url", regex: /\bhttps?:\/\/(?:localhost|127(?:\.\d{1,3}){3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})(?::\d+)?(?:\/[^\s)>\]]*)?/gi, message: "Loopback or private-network URL detected." },
  { code: "private-repo-url", regex: /\bgithub\.com\/[A-Za-z0-9_.-]+\/(?:evolvetask|private[-_A-Za-z0-9]*)\b[^\s)>\]]*/gi, message: "Likely private repository URL detected." }
];

const OFFICIAL_MISLEADING_PATTERNS = [
  { regex: /\bofficial\s+(?:OpenAI|Codex)\s+(?:project|repository|repo|research|audit|product|tool|proposal|implementation|release)\b/gi, message: "Potential claim of official OpenAI or Codex status." },
  { regex: /\b(?:this|our|the|an?)\s+(?:OpenAI|Codex)\s+(?:project|repository|repo|audit|proposal|implementation|release)\b/gi, message: "Potential misleading official-affiliation phrasing." },
  { regex: /\b(?:repository|repo|project|research|work|release|proposal|document)\s+(?:is|was|claims to be|presented as)\s+(?:an?\s+)?(?:official\s+)?(?:OpenAI|Codex)\s+(?:project|repository|repo|research|audit|product|tool|proposal|implementation|release)\b/gi, message: "Potential misleading claim that this work is an OpenAI or Codex product." },
  { regex: /\bOpenAI\s+(?:official|owned|maintained|sponsored|endorsed|approved|commissioned|affiliated|reviewed|certified|backed|authored)\b/gi, message: "Potential claim of OpenAI ownership, approval, or endorsement." },
  { regex: /\b(?:openai|codex)\s+(?:officially\s+)?(?:endorses?|approves?|sponsors?|maintains?|owns?|commissioned|reviewed|certified)\b/gi, message: "Potential claim that OpenAI or Codex endorses the work." },
  { regex: /\b(?:affiliated|associated|endorsed|approved|sponsored|commissioned|reviewed|certified)\s+(?:by|with)\s+OpenAI\b/gi, message: "Potential claim of OpenAI affiliation, review, or endorsement." },
  { regex: /OpenAI.{0,12}(?:官方项目|官方仓库|官方研究|官方审计|官方产品|官方工具|官方提案|官方实现)/giu, message: "Potential claim of official OpenAI status." },
  { regex: /(?:是|为|属于|获得|已获|受到|得到).{0,12}OpenAI.{0,12}(?:官方|认可|背书|批准|赞助|委托|审查|参与)/giu, message: "Potential claim of OpenAI approval, participation, or endorsement." },
  { regex: /OpenAI.{0,12}(?:认可|背书|批准|赞助|委托|审查|维护|拥有)/giu, message: "Potential claim of OpenAI endorsement or ownership." }
];

const NEGATION_CONTEXT = /(?:\bnot\b|\bno\b|\bnever\b|\bwithout\b|\bindependent(?:ly)?\b|\bunofficial\b|\bnon-official\b|\bdoes\s+not\b|\bdo\s+not\b|\bis\s+not\b|\bare\s+not\b|\bisn't\b|\baren't\b|\bneither\b|\bnor\b)|不是|并非|不代表|不暗示|不表明|不表示|不构成|不属于|不得|并未|未获|未受|未被|没有|非官方|独立研究|独立项目|无官方/iu;

function toPosix(value) {
  return value.split(path.sep).join("/");
}

function lineAtIndex(text, index) {
  let line = 1;
  for (let i = 0; i < index && i < text.length; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function lineTextAtIndex(text, index) {
  const start = text.lastIndexOf("\n", Math.max(0, index - 1)) + 1;
  const endIndex = text.indexOf("\n", index);
  return text.slice(start, endIndex === -1 ? text.length : endIndex);
}

function parseArgs(argv) {
  let rootArg = null;
  let help = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") {
      help = true;
    } else if (arg === "--root") {
      if (i + 1 >= argv.length || argv[i + 1].startsWith("-")) throw new Error("--root requires a directory argument.");
      rootArg = argv[i + 1];
      i += 1;
    } else if (arg.startsWith("--root=")) {
      rootArg = arg.slice("--root=".length);
    } else if (arg.startsWith("-")) {
      throw new Error("Unknown option: " + arg);
    } else if (rootArg === null) {
      rootArg = arg;
    } else {
      throw new Error("Only one repository root may be supplied.");
    }
  }
  return {
    help,
    root: rootArg === null ? DEFAULT_ROOT : path.resolve(process.cwd(), rootArg)
  };
}

class ReleaseAudit {
  constructor(root) {
    this.root = root;
    this.issues = [];
    this.checks = [];
    this.issueKeys = new Set();
    this.summaryDetails = {};
  }

  addIssue(severity, check, code, relativePath, line, message) {
    const key = [severity, check, code, relativePath || "", line || "", message].join("|");
    if (this.issueKeys.has(key)) return;
    this.issueKeys.add(key);
    this.issues.push({
      severity,
      check,
      code,
      path: relativePath ? toPosix(relativePath) : null,
      line: Number.isInteger(line) && line > 0 ? line : null,
      message
    });
  }

  runCheck(id, title, callback) {
    const before = this.issues.length;
    let details = {};
    try {
      details = callback() || {};
    } catch (error) {
      this.addIssue("error", id, "check-exception", null, null, error instanceof Error ? error.message : String(error));
    }
    const ownIssues = this.issues.slice(before);
    const errors = ownIssues.filter((item) => item.severity === "error").length;
    const warnings = ownIssues.filter((item) => item.severity === "warning").length;
    let status = "pass";
    if (details.skipped) status = "skipped";
    else if (errors > 0) status = "fail";
    else if (warnings > 0) status = "pass_with_warnings";
    this.checks.push({ id, title, status, errors, warnings, details });
  }

  report() {
    const errors = this.issues.filter((item) => item.severity === "error").length;
    const warnings = this.issues.filter((item) => item.severity === "warning").length;
    const checksRun = this.checks.length;
    const checksSkipped = this.checks.filter((item) => item.status === "skipped").length;
    const checksFailed = this.checks.filter((item) => item.status === "fail").length;
    const checksPassed = checksRun - checksSkipped - checksFailed;
    const exitCode = errors > 0 ? 1 : 0;
    return {
      validator: "validate_release.mjs",
      contract: "long-horizon-agent-engineering-release-v1",
      root: ".",
      status: exitCode === 0 ? "pass" : "fail",
      exit_code: exitCode,
      summary: {
        files_scanned: this.summaryDetails.files_scanned || 0,
        checks_run: checksRun,
        checks_passed: checksPassed,
        checks_failed: checksFailed,
        checks_skipped: checksSkipped,
        errors,
        warnings,
        git_commits_scanned: this.summaryDetails.git_commits_scanned || 0,
        git_blobs_scanned: this.summaryDetails.git_blobs_scanned || 0
      },
      checks: this.checks,
      issues: this.issues
    };
  }
}

function readTextFromBuffer(buffer) {
  try {
    const value = UTF8_DECODER.decode(buffer);
    return { text: value.replace(/^\uFEFF/, ""), validUtf8: true };
  } catch {
    return { text: buffer.toString("latin1"), validUtf8: false };
  }
}

function collectWorktree(root) {
  const files = [];
  const directoryViolations = [];
  function walk(current, relPrefix) {
    let entries;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch (error) {
      directoryViolations.push({ relativePath: relPrefix || ".", reason: "unreadable directory: " + error.code });
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const rel = relPrefix ? relPrefix + "/" + entry.name : entry.name;
      const absolutePath = path.join(current, entry.name);
      if (entry.name === ".git" && current === root) continue;
      if (entry.isDirectory()) {
        if (BANNED_DIRECTORIES.has(entry.name.toLowerCase()) || entry.name === ".git") {
          directoryViolations.push({ relativePath: rel, reason: "banned directory: " + entry.name });
          continue;
        }
        walk(absolutePath, rel);
      } else if (entry.isSymbolicLink()) {
        files.push({ relativePath: rel, absolutePath, isSymlink: true });
      } else if (entry.isFile()) {
        files.push({ relativePath: rel, absolutePath, isSymlink: false });
      }
    }
  }
  walk(root, "");
  files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  return { files, directoryViolations };
}

function checkBannedPath(audit, checkId, relativePath, isSymlink, scopeLabel) {
  const posixPath = toPosix(relativePath);
  const name = path.posix.basename(posixPath);
  const extension = path.posix.extname(name).toLowerCase();
  if (isSymlink) audit.addIssue("error", checkId, "symbolic-link-not-allowed", scopeLabel, null, "Symbolic links are not allowed in the public release tree.");
  if (BANNED_EXTENSIONS.has(extension)) audit.addIssue("error", checkId, "banned-extension", scopeLabel, null, "Banned file extension: " + extension);
  for (const rule of BANNED_FILENAME_PATTERNS) {
    if (rule.regex.test(name)) {
      audit.addIssue("error", checkId, "banned-filename", scopeLabel, null, "Banned filename pattern: " + rule.reason);
      break;
    }
  }
  const segments = posixPath.split("/").slice(0, -1);
  for (const segment of segments) {
    if (BANNED_DIRECTORIES.has(segment.toLowerCase())) {
      audit.addIssue("error", checkId, "banned-directory-path", scopeLabel, null, "Path traverses banned directory: " + segment);
    }
  }
}

function scanOfficialClaims(audit, checkId, text, relativePath) {
  for (const pattern of OFFICIAL_MISLEADING_PATTERNS) {
    for (const match of text.matchAll(pattern.regex)) {
      const index = match.index || 0;
      const line = lineTextAtIndex(text, index);
      if (NEGATION_CONTEXT.test(line)) continue;
      audit.addIssue("error", checkId, "official-endorsement-misleading", relativePath, lineAtIndex(text, index), pattern.message);
    }
  }
}

function scanSecrets(audit, checkId, text, relativePath) {
  for (const pattern of SECRET_PATTERNS) {
    for (const match of text.matchAll(pattern.regex)) {
      audit.addIssue("error", checkId, pattern.code, relativePath, lineAtIndex(text, match.index || 0), pattern.message);
    }
  }
  for (const match of text.matchAll(GENERIC_SECRET_ASSIGNMENT)) {
    const candidate = match[2] || "";
    if (PLACEHOLDER_VALUE.test(candidate) || /^(?:your|replace|sample|example|dummy|placeholder)/i.test(candidate)) continue;
    audit.addIssue("error", checkId, "generic-secret-assignment", relativePath, lineAtIndex(text, match.index || 0), "High-confidence credential-like assignment detected.");
  }
  for (const match of text.matchAll(/\b(?:\d[ -]?){13,19}\b/g)) {
    const digits = (match[0] || "").replace(/\D/g, "");
    if (digits.length < 13 || digits.length > 19) continue;
    let sum = 0;
    let doubleDigit = false;
    for (let i = digits.length - 1; i >= 0; i -= 1) {
      let value = Number(digits[i]);
      if (doubleDigit) {
        value *= 2;
        if (value > 9) value -= 9;
      }
      sum += value;
      doubleDigit = !doubleDigit;
    }
    if (sum % 10 === 0) audit.addIssue("error", checkId, "payment-card-number", relativePath, lineAtIndex(text, match.index || 0), "Possible payment card number detected (Luhn-valid).");
  }
}

function scanLocalPaths(audit, checkId, text, relativePath) {
  for (const pattern of LOCAL_PATH_PATTERNS) {
    for (const match of text.matchAll(pattern.regex)) {
      if (pattern.ignoreDomain) {
        const domain = (match[1] || "").toLowerCase();
        if (pattern.ignoreDomain.test(domain)) continue;
      }
      audit.addIssue("error", checkId, pattern.code, relativePath, lineAtIndex(text, match.index || 0), pattern.message);
    }
  }
}

function scanPrivateUrls(audit, checkId, text, relativePath) {
  for (const pattern of PRIVATE_URL_PATTERNS) {
    for (const match of text.matchAll(pattern.regex)) {
      audit.addIssue("error", checkId, pattern.code, relativePath, lineAtIndex(text, match.index || 0), pattern.message);
    }
  }
}

function scanAllSensitiveText(audit, checkId, text, relativePath) {
  scanSecrets(audit, checkId, text, relativePath);
  scanLocalPaths(audit, checkId, text, relativePath);
  scanPrivateUrls(audit, checkId, text, relativePath);
  const isValidatorSource = relativePath === "scripts/validate_release.mjs" || relativePath.endsWith(":scripts/validate_release.mjs");
  if (!isValidatorSource) scanOfficialClaims(audit, checkId, text, relativePath);
}

function validateRequiredFiles(audit) {
  let checked = 0;
  for (const relativePath of REQUIRED_ROOT_FILES) {
    checked += 1;
    const absolutePath = path.join(audit.root, ...relativePath.split("/"));
    if (!fs.existsSync(absolutePath)) {
      audit.addIssue("error", "required-files", "missing-required-file", relativePath, null, "Required release file is missing.");
      continue;
    }
    let stat;
    try {
      stat = fs.statSync(absolutePath);
    } catch {
      audit.addIssue("error", "required-files", "unreadable-required-file", relativePath, null, "Required path cannot be read.");
      continue;
    }
    if (!stat.isFile()) audit.addIssue("error", "required-files", "required-file-not-regular", relativePath, null, "Required path is not a regular file.");
    else if (stat.size === 0) audit.addIssue("error", "required-files", "empty-required-file", relativePath, null, "Required file is empty.");
  }
  return { required_files_checked: checked };
}

function listImmediateFiles(root, relativeDirectory, extension) {
  const absoluteDirectory = path.join(root, ...relativeDirectory.split("/"));
  try {
    return fs.readdirSync(absoluteDirectory, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(extension))
      .map((entry) => entry.name)
      .sort();
  } catch {
    return null;
  }
}

function validateBilingualSets(audit) {
  const details = {};
  for (const spec of PAIR_SPECS) {
    const enFiles = listImmediateFiles(audit.root, spec.enDir, spec.extension);
    const zhFiles = listImmediateFiles(audit.root, spec.zhDir, spec.extension);
    details[spec.id] = { en_count: enFiles ? enFiles.length : null, zh_count: zhFiles ? zhFiles.length : null, required_count: spec.expected.length };
    if (enFiles === null) audit.addIssue("error", "bilingual-files", "missing-directory", spec.enDir, null, "Required bilingual directory is missing.");
    if (zhFiles === null) audit.addIssue("error", "bilingual-files", "missing-directory", spec.zhDir, null, "Required bilingual directory is missing.");
    const enSet = new Set(enFiles || []);
    const zhSet = new Set(zhFiles || []);
    for (const required of spec.expected) {
      if (!enSet.has(required)) audit.addIssue("error", "bilingual-files", "missing-pair-member", spec.enDir + "/" + required, null, "Required English-side file is missing.");
      if (!zhSet.has(required)) audit.addIssue("error", "bilingual-files", "missing-pair-member", spec.zhDir + "/" + required, null, "Required Chinese-side file is missing.");
    }
    for (const name of enSet) if (!zhSet.has(name)) audit.addIssue("error", "bilingual-files", "unpaired-file", spec.enDir + "/" + name, null, "No same-named file exists in the Chinese directory.");
    for (const name of zhSet) if (!enSet.has(name)) audit.addIssue("error", "bilingual-files", "unpaired-file", spec.zhDir + "/" + name, null, "No same-named file exists in the English directory.");
  }
  return details;
}

function maskInlineCode(line) {
  const chars = line.split("");
  let i = 0;
  while (i < chars.length) {
    if (chars[i] !== "\x60") {
      i += 1;
      continue;
    }
    let run = 1;
    while (i + run < chars.length && chars[i + run] === "\x60") run += 1;
    let closing = -1;
    let j = i + run;
    while (j < chars.length) {
      if (chars[j] !== "\x60") {
        j += 1;
        continue;
      }
      let closeRun = 1;
      while (j + closeRun < chars.length && chars[j + closeRun] === "\x60") closeRun += 1;
      if (closeRun === run) {
        closing = j;
        break;
      }
      j += closeRun;
    }
    if (closing === -1) {
      i += run;
      continue;
    }
    for (let k = i; k < closing + run; k += 1) chars[k] = " ";
    i = closing + run;
  }
  return chars.join("");
}

function maskMarkdownCode(text) {
  const lines = text.split(/\r?\n/);
  let inFence = false;
  let fenceCharacter = "";
  let fenceLength = 0;
  const masked = lines.map((line) => {
    const trimmed = line.trimStart();
    if (inFence) {
      let closingRun = 0;
      while (closingRun < trimmed.length && trimmed[closingRun] === fenceCharacter) closingRun += 1;
      if (closingRun >= fenceLength && trimmed.slice(closingRun).trim() === "") {
        inFence = false;
        fenceCharacter = "";
        fenceLength = 0;
      }
      return "";
    }
    let openingRun = 0;
    if (trimmed.length > 0 && (trimmed[0] === "\x60" || trimmed[0] === "~")) {
      while (openingRun < trimmed.length && trimmed[openingRun] === trimmed[0]) openingRun += 1;
    }
    if (openingRun >= 3) {
      inFence = true;
      fenceCharacter = trimmed[0];
      fenceLength = openingRun;
      return "";
    }
    return maskInlineCode(line);
  });
  return masked.join("\n");
}

function extractHeadings(maskedText) {
  const headings = [];
  const lines = maskedText.split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (!match) continue;
    const text = match[2].trim();
    const labelMatch = text.match(/^(?:(?:\d+(?:\.\d+)*)|(?:[A-H](?:-\d+)?)|(?:RH\d+)|(?:EVT-[PR]\d+)|(?:E\d{2}))\b/);
    headings.push({ level: match[1].length, label: labelMatch ? labelMatch[0] : null, text });
  }
  return headings;
}

function parseDestination(raw) {
  let value = raw.trim();
  if (value.startsWith("<")) {
    const close = value.indexOf(">");
    if (close !== -1) value = value.slice(1, close);
  } else {
    const titled = value.match(/^(.+?)(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))$/);
    if (titled) value = titled[1].trim();
  }
  return value;
}

function extractLinkRecords(maskedText) {
  const records = [];
  for (const match of maskedText.matchAll(/(!?)\[((?:\\.|[^\]])*)\]\(([^)\r\n]+)\)/g)) {
    records.push({ kind: match[1] ? "image" : "link", target: parseDestination(match[3]), index: match.index || 0, line: lineAtIndex(maskedText, match.index || 0) });
  }
  for (const match of maskedText.matchAll(/^[ \t]{0,3}\[([^\]]+)\]:[ \t]*(<[^>]+>|\S+)/gm)) {
    const target = match[2].startsWith("<") ? match[2].slice(1, -1) : match[2];
    records.push({ kind: "reference-link", target, index: match.index || 0, line: lineAtIndex(maskedText, match.index || 0) });
  }
  for (const match of maskedText.matchAll(/(?:href|src)\s*=\s*["']([^"']+)["']/gi)) {
    records.push({ kind: "html-resource", target: match[1], index: match.index || 0, line: lineAtIndex(maskedText, match.index || 0) });
  }
  return records;
}

function resolveAndCheckLink(audit, checkId, sourceAbs, sourceRel, record) {
  const target = record.target.trim();
  if (!target) {
    audit.addIssue("error", checkId, "empty-link-target", sourceRel, record.line, "Markdown link has an empty target.");
    return;
  }
  if (/^\/\//.test(target)) return;
  const scheme = target.match(/^([A-Za-z][A-Za-z0-9+.-]*):/);
  if (scheme) {
    if (/^(?:file|vscode)$/i.test(scheme[1])) audit.addIssue("error", checkId, "nonportable-file-link", sourceRel, record.line, "Local application or file-scheme link is not portable.");
    return;
  }
  if (target.startsWith("/")) {
    audit.addIssue("error", checkId, "root-absolute-link", sourceRel, record.line, "Root-absolute Markdown link is not repository-relative.");
    return;
  }
  const pathPart = target.split("#")[0].split("?")[0];
  if (!pathPart) return;
  if (pathPart.includes("\\")) audit.addIssue("error", checkId, "nonportable-backslash-link", sourceRel, record.line, "Markdown link contains a backslash path separator.");
  let decoded;
  try {
    decoded = decodeURIComponent(pathPart);
  } catch {
    audit.addIssue("error", checkId, "invalid-link-encoding", sourceRel, record.line, "Markdown link has invalid percent-encoding.");
    return;
  }
  const resolved = path.resolve(path.dirname(sourceAbs), decoded);
  const relative = path.relative(audit.root, resolved);
  if (relative.startsWith(".." + path.sep) || relative === ".." || path.isAbsolute(relative)) {
    audit.addIssue("error", checkId, "link-outside-repository", sourceRel, record.line, "Relative link resolves outside the repository root.");
    return;
  }
  if (!fs.existsSync(resolved)) audit.addIssue("error", checkId, "broken-relative-link", sourceRel, record.line, "Relative link target does not exist: " + toPosix(relative));
}

function normalizeTargetForPair(record) {
  let value = record.target.trim();
  if (value.startsWith("#")) return record.kind + ":#anchor";
  value = value.split("#")[0].replace(/\\/g, "/");
  value = value.replace(/(^|\/)(?:zh-CN|en)(?=\/|$)/g, "$1<lang>");
  value = value.replace(/(^|\/)README(?:\.zh-CN)?\.md(?=$|[?])/g, "$1README.<lang>.md");
  return record.kind + ":" + value;
}

function markdownPairList() {
  const pairs = [{ kind: "readme", en: "README.md", zh: "README.zh-CN.md" }];
  for (const spec of PAIR_SPECS) {
    if (spec.extension !== ".md") continue;
    for (const name of spec.expected) pairs.push({ kind: spec.id, en: spec.enDir + "/" + name, zh: spec.zhDir + "/" + name });
  }
  return pairs;
}

function validateMarkdownAndPairs(audit, worktree) {
  const markdownFiles = worktree.files.filter((item) => !item.isSymlink && item.relativePath.toLowerCase().endsWith(".md")).map((item) => item.relativePath).sort();
  const parsedByPath = new Map();
  let linkCount = 0;
  for (const relativePath of markdownFiles) {
    const absolutePath = path.join(audit.root, ...relativePath.split("/"));
    const decoded = readTextFromBuffer(fs.readFileSync(absolutePath));
    if (!decoded.validUtf8) audit.addIssue("error", "bilingual-structure", "invalid-utf8-markdown", relativePath, null, "Markdown file is not valid UTF-8.");
    const masked = maskMarkdownCode(decoded.text);
    const headings = extractHeadings(masked);
    const links = extractLinkRecords(masked);
    for (const record of links) resolveAndCheckLink(audit, "bilingual-structure", absolutePath, relativePath, record);
    linkCount += links.length;
    parsedByPath.set(relativePath, { headings, links });
  }
  let pairsChecked = 0;
  for (const pair of markdownPairList()) {
    const en = parsedByPath.get(pair.en);
    const zh = parsedByPath.get(pair.zh);
    if (!en || !zh) continue;
    pairsChecked += 1;
    const enShape = en.headings.map((heading) => heading.level + ":" + (heading.label || ""));
    const zhShape = zh.headings.map((heading) => heading.level + ":" + (heading.label || ""));
    if (enShape.length !== zhShape.length) {
      audit.addIssue("error", "bilingual-structure", "heading-count-mismatch", pair.zh, null, "Chinese/English heading count mismatch: " + zhShape.length + " versus " + enShape.length + ".");
    } else {
      for (let i = 0; i < enShape.length; i += 1) {
        if (enShape[i] !== zhShape[i]) {
          audit.addIssue("error", "bilingual-structure", "heading-structure-mismatch", pair.zh, null, "Heading " + (i + 1) + " differs in level or leading identifier: " + zhShape[i] + " versus " + enShape[i] + ".");
          break;
        }
      }
    }
    const enLinks = en.links.map(normalizeTargetForPair);
    const zhLinks = zh.links.map(normalizeTargetForPair);
    if (enLinks.length !== zhLinks.length) {
      audit.addIssue("error", "bilingual-structure", "link-count-mismatch", pair.zh, null, "Chinese/English link structure mismatch: " + zhLinks.length + " versus " + enLinks.length + " links.");
    } else {
      for (let i = 0; i < enLinks.length; i += 1) {
        if (enLinks[i] !== zhLinks[i]) {
          audit.addIssue("error", "bilingual-structure", "link-structure-mismatch", pair.zh, null, "Link " + (i + 1) + " differs structurally: " + zhLinks[i] + " versus " + enLinks[i] + ".");
          break;
        }
      }
    }
  }
  return { markdown_files_checked: markdownFiles.length, links_checked: linkCount, bilingual_markdown_pairs_checked: pairsChecked };
}

function parseSvg(text) {
  const errors = [];
  const stack = [];
  const tags = [];
  const attributes = {};
  let rootName = null;
  let i = 0;
  while (i < text.length) {
    if (text[i] !== "<") {
      i += 1;
      continue;
    }
    if (text.startsWith("<!--", i)) {
      const end = text.indexOf("-->", i + 4);
      if (end === -1) {
        errors.push("Unclosed XML comment.");
        break;
      }
      i = end + 3;
      continue;
    }
    if (text.startsWith("<?", i)) {
      const end = text.indexOf("?>", i + 2);
      if (end === -1) {
        errors.push("Unclosed processing instruction.");
        break;
      }
      i = end + 2;
      continue;
    }
    if (text.startsWith("<![CDATA[", i)) {
      const end = text.indexOf("]]>", i + 9);
      if (end === -1) {
        errors.push("Unclosed CDATA section.");
        break;
      }
      i = end + 3;
      continue;
    }
    if (/^<!DOCTYPE/i.test(text.slice(i, i + 12))) {
      errors.push("DOCTYPE declarations are not allowed in release SVG files.");
      const end = text.indexOf(">", i + 2);
      if (end === -1) break;
      i = end + 1;
      continue;
    }
    if (text.startsWith("</", i)) {
      const match = text.slice(i).match(/^<\/\s*([A-Za-z_][\w:.-]*)\s*>/);
      if (!match) {
        errors.push("Malformed closing tag near character " + i + ".");
        break;
      }
      const name = match[1];
      if (stack.length === 0) errors.push("Unexpected closing tag: " + name + ".");
      else {
        const open = stack.pop();
        if (open !== name) errors.push("Mismatched closing tag: expected " + open + " but found " + name + ".");
      }
      i += match[0].length;
      continue;
    }
    let quote = "";
    let end = i + 1;
    for (; end < text.length; end += 1) {
      const char = text[end];
      if (quote) {
        if (char === quote) quote = "";
      } else if (char === '"' || char === "'") {
        quote = char;
      } else if (char === ">") {
        break;
      }
    }
    if (end >= text.length) {
      errors.push("Unclosed opening tag near character " + i + ".");
      break;
    }
    let body = text.slice(i + 1, end).trim();
    const selfClosing = /\/\s*$/.test(body);
    if (selfClosing) body = body.replace(/\/\s*$/, "").trim();
    const nameMatch = body.match(/^([A-Za-z_][\w:.-]*)(?:\s|$)/);
    if (!nameMatch) {
      errors.push("Malformed opening tag near character " + i + ".");
      i = end + 1;
      continue;
    }
    const name = nameMatch[1];
    if (name.toLowerCase() === "script") errors.push("Script elements are not allowed in SVG files.");
    if (rootName === null) rootName = name;
    tags.push(name);
    const attributeText = body.slice(nameMatch[0].length);
    const attributeRegex = /([A-Za-z_:][\w:.-]*)\s*=\s*("([^"]*)"|'([^']*)')/g;
    for (const match of attributeText.matchAll(attributeRegex)) {
      const key = match[1];
      const value = match[3] !== undefined ? match[3] : match[4];
      const lowerKey = key.toLowerCase();
      attributes[lowerKey] = value;
      if (/^on/i.test(key)) errors.push("Event-handler attribute is not allowed: " + key + ".");
      if ((lowerKey === "href" || lowerKey === "xlink:href") && /^(?:javascript:|data:text\/html)/i.test(value.trim())) errors.push("Unsafe SVG link target detected.");
    }
    const residual = attributeText.replace(attributeRegex, "").trim();
    if (residual) errors.push("Unparsed attribute text in <" + name + ">: " + residual.slice(0, 40) + ".");
    if (!selfClosing) stack.push(name);
    i = end + 1;
  }
  if (stack.length > 0) errors.push("Unclosed SVG element(s): " + stack.join(", ") + ".");
  const titleMatches = [...text.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
  const descMatches = [...text.matchAll(/<desc\b[^>]*>([\s\S]*?)<\/desc>/gi)];
  return {
    errors,
    rootName,
    tags,
    attributes,
    titles: titleMatches.map((match) => match[1].replace(/<[^>]+>/g, "").trim()),
    descriptions: descMatches.map((match) => match[1].replace(/<[^>]+>/g, "").trim())
  };
}

function validateSvgFiles(audit, worktree) {
  const svgFiles = worktree.files.filter((item) => !item.isSymlink && item.relativePath.toLowerCase().endsWith(".svg")).map((item) => item.relativePath).sort();
  const parsed = new Map();
  for (const relativePath of svgFiles) {
    const absolutePath = path.join(audit.root, ...relativePath.split("/"));
    const decoded = readTextFromBuffer(fs.readFileSync(absolutePath));
    if (!decoded.validUtf8) audit.addIssue("error", "bilingual-structure", "invalid-utf8-svg", relativePath, null, "SVG file is not valid UTF-8.");
    const result = parseSvg(decoded.text);
    parsed.set(relativePath, result);
    for (const error of result.errors) audit.addIssue("error", "bilingual-structure", "malformed-svg", relativePath, null, error);
    if (result.rootName !== "svg") audit.addIssue("error", "bilingual-structure", "missing-svg-root", relativePath, null, "SVG root element is missing or invalid.");
    if (!result.attributes.viewbox) audit.addIssue("error", "bilingual-structure", "missing-viewbox", relativePath, null, "SVG root must declare viewBox.");
    if (!String(result.attributes.xmlns || "").includes("http://www.w3.org/2000/svg")) audit.addIssue("error", "bilingual-structure", "missing-svg-namespace", relativePath, null, "SVG root must declare the SVG namespace.");
    if (result.titles.length !== 1 || !result.titles[0]) audit.addIssue("error", "bilingual-structure", "svg-title-cardinality", relativePath, null, "SVG must contain exactly one non-empty title element.");
    if (result.descriptions.length !== 1 || !result.descriptions[0]) audit.addIssue("error", "bilingual-structure", "svg-description-cardinality", relativePath, null, "SVG must contain exactly one non-empty desc element.");
  }
  const diagramSpec = PAIR_SPECS.find((spec) => spec.id === "diagrams");
  let pairsChecked = 0;
  for (const name of diagramSpec.expected) {
    const en = parsed.get(diagramSpec.enDir + "/" + name);
    const zh = parsed.get(diagramSpec.zhDir + "/" + name);
    if (!en || !zh) continue;
    pairsChecked += 1;
    if (en.tags.length !== zh.tags.length || en.tags.some((tag, index) => tag !== zh.tags[index])) audit.addIssue("error", "bilingual-structure", "diagram-structure-mismatch", diagramSpec.zhDir + "/" + name, null, "Chinese and English SVG element structures differ.");
    if (en.attributes.viewbox !== zh.attributes.viewbox) audit.addIssue("error", "bilingual-structure", "diagram-viewbox-mismatch", diagramSpec.zhDir + "/" + name, null, "Chinese and English SVG viewBox values differ.");
  }
  return { svg_files_checked: svgFiles.length, diagram_pairs_checked: pairsChecked };
}

function isSafeRelativeRecordPath(value) {
  if (typeof value !== "string" || !value.trim()) return false;
  if (path.posix.isAbsolute(value) || path.win32.isAbsolute(value) || /^[A-Za-z]:/.test(value)) return false;
  return !value.split(/[\\/]/).includes("..");
}

function validateEvidenceJson(audit) {
  const evidenceRelative = "evidence/evidence-index.json";
  const evidenceAbsolute = path.join(audit.root, "evidence", "evidence-index.json");
  if (!fs.existsSync(evidenceAbsolute)) {
    audit.addIssue("error", "evidence-json", "missing-evidence-index", evidenceRelative, null, "evidence-index.json is missing.");
    return { parsed_json_files: 0, evidence_records: 0, root_inventory_records: 0 };
  }
  const decoded = readTextFromBuffer(fs.readFileSync(evidenceAbsolute));
  if (!decoded.validUtf8) audit.addIssue("error", "evidence-json", "invalid-utf8-json", evidenceRelative, null, "evidence-index.json is not valid UTF-8.");
  let document;
  try {
    document = JSON.parse(decoded.text);
  } catch (error) {
    audit.addIssue("error", "evidence-json", "invalid-json", evidenceRelative, null, "evidence-index.json cannot be parsed: " + error.message);
    return { parsed_json_files: 0, evidence_records: 0, root_inventory_records: 0 };
  }
  if (!document || typeof document !== "object" || Array.isArray(document)) {
    audit.addIssue("error", "evidence-json", "json-root-not-object", evidenceRelative, null, "evidence-index.json root must be an object.");
    return { parsed_json_files: 1, evidence_records: 0, root_inventory_records: 0 };
  }
  const requiredTopLevel = ["schema_version", "generated_at", "generated_for_release", "language_pair", "independence_notice", "source_baseline", "evidence_status_legend", "publish_disposition_legend", "records", "root_corpus_inventory"];
  for (const key of requiredTopLevel) if (!(key in document)) audit.addIssue("error", "evidence-json", "missing-top-level-key", evidenceRelative, null, "Missing required JSON key: " + key);
  if (document.language_pair !== "en/zh-CN") audit.addIssue("error", "evidence-json", "invalid-language-pair", evidenceRelative, null, "language_pair must be en/zh-CN.");
  if (typeof document.independence_notice !== "string" || !/\bindependent\b/i.test(document.independence_notice)) audit.addIssue("error", "evidence-json", "missing-independence-notice", evidenceRelative, null, "independence_notice must state independent research.");
  if (Number.isNaN(Date.parse(document.generated_at || ""))) audit.addIssue("error", "evidence-json", "invalid-generated-at", evidenceRelative, null, "generated_at must be an ISO-compatible date.");
  if (!document.source_baseline || typeof document.source_baseline !== "object") audit.addIssue("error", "evidence-json", "invalid-source-baseline", evidenceRelative, null, "source_baseline must be an object.");
  const statusLegend = document.evidence_status_legend;
  const requiredStatuses = ["OBSERVED", "EVIDENCED", "DESIGN_ONLY", "SOURCE_VERIFIED", "UNIT_TESTED", "SMOKE_TESTED", "RUNTIME_VERIFIED", "UNVERIFIED", "BLOCKED_BY_PRECONDITION"];
  if (!statusLegend || typeof statusLegend !== "object") audit.addIssue("error", "evidence-json", "invalid-status-legend", evidenceRelative, null, "evidence_status_legend must be an object.");
  else for (const key of requiredStatuses) if (!(key in statusLegend)) audit.addIssue("error", "evidence-json", "missing-status-legend-key", evidenceRelative, null, "Missing evidence status legend key: " + key);
  const dispositionLegend = document.publish_disposition_legend && typeof document.publish_disposition_legend === "object" ? document.publish_disposition_legend : {};
  if (!document.publish_disposition_legend || typeof document.publish_disposition_legend !== "object") audit.addIssue("error", "evidence-json", "invalid-disposition-legend", evidenceRelative, null, "publish_disposition_legend must be an object.");
  const records = Array.isArray(document.records) ? document.records : [];
  if (!Array.isArray(document.records)) audit.addIssue("error", "evidence-json", "records-not-array", evidenceRelative, null, "records must be an array.");
  if (records.length !== 36) audit.addIssue("error", "evidence-json", "record-count-mismatch", evidenceRelative, null, "Expected exactly 36 evidence records, found " + records.length + ".");
  const expectedIds = new Set(Array.from({ length: 36 }, (_, index) => "EV-" + String(index + 1).padStart(3, "0")));
  const seenIds = new Set();
  const requiredRecordKeys = ["id", "title", "source_path", "formed_at", "evidence_type", "source_sha256", "size_bytes", "summary", "publish_disposition", "exclusion_note", "unresolved"];
  for (let index = 0; index < records.length; index += 1) {
    const record = records[index];
    const label = evidenceRelative + "#records[" + index + "]";
    if (!record || typeof record !== "object" || Array.isArray(record)) {
      audit.addIssue("error", "evidence-json", "invalid-record", label, null, "Evidence record must be an object.");
      continue;
    }
    for (const key of requiredRecordKeys) if (!(key in record)) audit.addIssue("error", "evidence-json", "missing-record-key", label, null, "Evidence record is missing key: " + key);
    if (typeof record.id !== "string" || !expectedIds.has(record.id)) audit.addIssue("error", "evidence-json", "unexpected-record-id", label, null, "Unexpected evidence record identifier: " + String(record.id));
    if (seenIds.has(record.id)) audit.addIssue("error", "evidence-json", "duplicate-record-id", label, null, "Duplicate evidence record identifier: " + record.id);
    seenIds.add(record.id);
    if (typeof record.source_path !== "string" || !isSafeRelativeRecordPath(record.source_path)) audit.addIssue("error", "evidence-json", "unsafe-source-path", label, null, "source_path must be a safe relative path.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(record.formed_at || "")) || Number.isNaN(Date.parse(record.formed_at))) audit.addIssue("error", "evidence-json", "invalid-formed-at", label, null, "formed_at must use YYYY-MM-DD.");
    if (!/^[a-f0-9]{64}$/.test(String(record.source_sha256 || ""))) audit.addIssue("error", "evidence-json", "invalid-source-sha256", label, null, "source_sha256 must be 64 lowercase hex characters.");
    if (!Number.isInteger(record.size_bytes) || record.size_bytes < 0) audit.addIssue("error", "evidence-json", "invalid-size-bytes", label, null, "size_bytes must be a non-negative integer.");
    if (typeof record.publish_disposition !== "string" || !(record.publish_disposition in dispositionLegend)) audit.addIssue("error", "evidence-json", "unknown-disposition", label, null, "publish_disposition is not defined in the legend.");
    for (const key of ["title", "evidence_type", "summary", "exclusion_note", "unresolved"]) if (typeof record[key] !== "string" || !record[key].trim()) audit.addIssue("error", "evidence-json", "empty-record-field", label, null, "Evidence record field must be a non-empty string: " + key);
  }
  for (const id of expectedIds) if (!seenIds.has(id)) audit.addIssue("error", "evidence-json", "missing-record-id", evidenceRelative, null, "Missing expected evidence record: " + id);
  const inventory = Array.isArray(document.root_corpus_inventory) ? document.root_corpus_inventory : [];
  if (!Array.isArray(document.root_corpus_inventory)) audit.addIssue("error", "evidence-json", "inventory-not-array", evidenceRelative, null, "root_corpus_inventory must be an array.");
  if (inventory.length !== 150) audit.addIssue("error", "evidence-json", "inventory-count-mismatch", evidenceRelative, null, "Expected exactly 150 root_corpus_inventory records, found " + inventory.length + ".");
  const seenPaths = new Set();
  for (let index = 0; index < inventory.length; index += 1) {
    const item = inventory[index];
    const label = evidenceRelative + "#root_corpus_inventory[" + index + "]";
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      audit.addIssue("error", "evidence-json", "invalid-inventory-record", label, null, "Inventory entry must be an object.");
      continue;
    }
    if (!isSafeRelativeRecordPath(item.path)) audit.addIssue("error", "evidence-json", "unsafe-inventory-path", label, null, "Inventory path must be safe and relative.");
    if (seenPaths.has(item.path)) audit.addIssue("error", "evidence-json", "duplicate-inventory-path", label, null, "Duplicate inventory path: " + String(item.path));
    seenPaths.add(item.path);
    if (!Number.isInteger(item.size_bytes) || item.size_bytes < 0) audit.addIssue("error", "evidence-json", "invalid-inventory-size", label, null, "Inventory size_bytes must be a non-negative integer.");
    if (!/^[a-f0-9]{64}$/.test(String(item.sha256 || ""))) audit.addIssue("error", "evidence-json", "invalid-inventory-sha256", label, null, "Inventory sha256 must be 64 lowercase hex characters.");
    if (typeof item.publish_disposition !== "string" || !(item.publish_disposition in dispositionLegend)) audit.addIssue("error", "evidence-json", "unknown-inventory-disposition", label, null, "Inventory publish_disposition is not defined in the legend.");
  }
  for (const file of worktreeJsonFiles) {
    if (file === evidenceRelative) continue;
    const absolutePath = path.join(audit.root, ...file.split("/"));
    const content = readTextFromBuffer(fs.readFileSync(absolutePath));
    try {
      JSON.parse(content.text);
    } catch (error) {
      audit.addIssue("error", "evidence-json", "invalid-json", file, null, "JSON file cannot be parsed: " + error.message);
    }
  }
  return { parsed_json_files: 1 + worktreeJsonFiles.filter((file) => file !== evidenceRelative).length, evidence_records: records.length, root_inventory_records: inventory.length, evidence_status_labels: Object.keys(statusLegend || {}).length };
}

let worktreeJsonFiles = [];

function validateWorktreeContents(audit, worktree) {
  let scanned = 0;
  for (const file of worktree.files) {
    if (file.isSymlink) continue;
    scanned += 1;
    const decoded = readTextFromBuffer(fs.readFileSync(file.absolutePath));
    if (!decoded.validUtf8) audit.addIssue("error", "worktree-safety", "non-utf8-file", file.relativePath, null, "Public worktree file is not valid UTF-8 text.");
    scanAllSensitiveText(audit, "worktree-safety", decoded.text, file.relativePath);
  }
  audit.summaryDetails.files_scanned = scanned + worktree.directoryViolations.length;
  return { files_scanned: scanned };
}

function identifyEnglishReadmeNotice(audit, relativePath, requiredPattern, label) {
  const absolutePath = path.join(audit.root, ...relativePath.split("/"));
  if (!fs.existsSync(absolutePath)) return;
  const text = readTextFromBuffer(fs.readFileSync(absolutePath)).text;
  if (!requiredPattern.test(text)) audit.addIssue("error", "identity-notice", "missing-independence-notice", relativePath, null, "README " + label + " must clearly state independent relationship and non-endorsement.");
}

function runGit(audit, args, options = {}) {
  return execFileSync("git", ["-C", audit.root, ...args], { encoding: options.encoding === undefined ? "utf8" : options.encoding, input: options.input, maxBuffer: 128 * 1024 * 1024, stdio: ["pipe", "pipe", "pipe"] });
}

function validateGitHistory(audit) {
  const gitPath = path.join(audit.root, ".git");
  if (!fs.existsSync(gitPath)) return { skipped: true, reason: "repository has no .git metadata", commits_scanned: 0, blobs_scanned: 0 };
  const countText = String(runGit(audit, ["rev-list", "--all", "--count"])).trim();
  const commitCount = Number.parseInt(countText || "0", 10);
  if (!Number.isFinite(commitCount)) throw new Error("Unable to count reachable Git commits.");
  if (commitCount === 0) return { skipped: true, reason: "no reachable commits", commits_scanned: 0, blobs_scanned: 0 };
  audit.summaryDetails.git_commits_scanned = commitCount;
  const remoteOutput = String(runGit(audit, ["remote", "-v"]));
  if (remoteOutput.trim()) {
    scanPrivateUrls(audit, "git-history-safety", remoteOutput, ".git/config#remotes");
    scanSecrets(audit, "git-history-safety", remoteOutput, ".git/config#remotes");
  }
  const objectOutput = String(runGit(audit, ["rev-list", "--all", "--objects"]));
  const objectRows = objectOutput.split(/\r?\n/).filter(Boolean).map((line) => {
    const firstSpace = line.indexOf(" ");
    return firstSpace === -1 ? { sha: line, objectPath: null } : { sha: line.slice(0, firstSpace), objectPath: line.slice(firstSpace + 1) };
  });
  const pathBySha = new Map();
  for (const row of objectRows) if (row.objectPath && !pathBySha.has(row.sha)) pathBySha.set(row.sha, row.objectPath);
  const uniqueShas = [...new Set(objectRows.map((row) => row.sha))].sort();
  const batchOutput = uniqueShas.length > 0 ? String(runGit(audit, ["cat-file", "--batch-check=%(objecttype) %(objectname) %(objectsize)"], { input: uniqueShas.join("\n") + "\n" })) : "";
  const blobRows = [];
  for (const line of batchOutput.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const parts = line.split(" ");
    if (parts.length >= 3 && parts[0] === "blob") blobRows.push({ sha: parts[1], size: Number.parseInt(parts[2], 10), objectPath: pathBySha.get(parts[1]) || "git-blob-" + parts[1].slice(0, 12) });
  }
  blobRows.sort((a, b) => a.sha.localeCompare(b.sha));
  let blobsScanned = 0;
  for (const blob of blobRows) {
    blobsScanned += 1;
    checkBannedPath(audit, "git-history-safety", blob.objectPath, false, ".git#blob:" + blob.sha.slice(0, 12));
    const decoded = readTextFromBuffer(runGit(audit, ["cat-file", "blob", blob.sha], { encoding: "buffer" }));
    scanAllSensitiveText(audit, "git-history-safety", decoded.text, ".git#blob:" + blob.sha.slice(0, 12) + ":" + blob.objectPath);
  }
  audit.summaryDetails.git_blobs_scanned = blobsScanned;
  const commitOutput = String(runGit(audit, ["log", "--all", "--format=%H%x00%B%x00"]));
  for (const match of commitOutput.matchAll(/([0-9a-f]{40,64})\x00([\s\S]*?)\x00/g)) scanAllSensitiveText(audit, "git-history-safety", match[2], ".git#commit:" + match[1]);
  const tagOutput = String(runGit(audit, ["for-each-ref", "--format=%(objectname)%00%(refname)%00%(contents)%00"]));
  for (const match of tagOutput.matchAll(/([0-9a-f]{40,64})\x00([^\x00]*)\x00([\s\S]*?)\x00/g)) scanAllSensitiveText(audit, "git-history-safety", match[3], ".git#tag:" + match[2]);
  return { skipped: false, commits_scanned: commitCount, blobs_scanned: blobsScanned, reachable_objects_checked: uniqueShas.length };
}

function printResult(result) {
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
}

function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (error) {
    printResult({ validator: "validate_release.mjs", status: "error", exit_code: 2, error: error instanceof Error ? error.message : String(error), issues: [] });
    process.exitCode = 2;
    return;
  }
  if (args.help) {
    printResult({ validator: "validate_release.mjs", usage: "node scripts/validate_release.mjs [--root <repository-root>]", behavior: "Offline release validator; exits 0 on pass, 1 on validation findings, and 2 on invocation error." });
    return;
  }
  let stat;
  try {
    stat = fs.statSync(args.root);
  } catch {
    printResult({ validator: "validate_release.mjs", status: "error", exit_code: 2, error: "Repository root does not exist.", issues: [] });
    process.exitCode = 2;
    return;
  }
  if (!stat.isDirectory()) {
    printResult({ validator: "validate_release.mjs", status: "error", exit_code: 2, error: "Repository root is not a directory.", issues: [] });
    process.exitCode = 2;
    return;
  }
  const audit = new ReleaseAudit(args.root);
  const worktree = collectWorktree(args.root);
  worktreeJsonFiles = worktree.files.filter((item) => !item.isSymlink && item.relativePath.toLowerCase().endsWith(".json")).map((item) => item.relativePath).sort();
  audit.runCheck("required-files", "Required root and shared files", () => validateRequiredFiles(audit));
  audit.runCheck("bilingual-files", "Required Chinese and English file sets", () => validateBilingualSets(audit));
  audit.runCheck("bilingual-structure", "Headings, links, and diagram structure", () => {
    const markdown = validateMarkdownAndPairs(audit, worktree);
    const svg = validateSvgFiles(audit, worktree);
    return { ...markdown, ...svg };
  });
  audit.runCheck("evidence-json", "Evidence JSON structure and exact record counts", () => validateEvidenceJson(audit));
  audit.runCheck("banned-files", "Banned extensions, directories, and links", () => {
    for (const violation of worktree.directoryViolations) audit.addIssue("error", "banned-files", "banned-directory", violation.relativePath, null, violation.reason);
    for (const file of worktree.files) checkBannedPath(audit, "banned-files", file.relativePath, file.isSymlink, file.relativePath);
    return { directory_violations: worktree.directoryViolations.length, files_checked: worktree.files.length };
  });
  audit.runCheck("worktree-safety", "High-confidence secrets, local paths, private URLs, and misleading identity claims", () => validateWorktreeContents(audit, worktree));
  audit.runCheck("identity-notice", "Independent-research notices in both README files", () => {
    identifyEnglishReadmeNotice(audit, "README.md", /\bindependent\b[\s\S]{0,800}(?:not\s+(?:an?\s+)?(?:OpenAI|Codex|official|affiliated|endorsed|approved|sponsored)|no\s+(?:official\s+)?(?:affiliation|endorsement|participation))/i, "English version");
    identifyEnglishReadmeNotice(audit, "README.zh-CN.md", /独立|不是[\s\S]{0,120}官方|不代表[\s\S]{0,120}(?:OpenAI|Codex)|未获[\s\S]{0,120}(?:背书|认可|批准)/u, "Chinese version");
    return { notices_checked: 2 };
  });
  audit.runCheck("git-history-safety", "Reachable Git history sensitive-content scan", () => validateGitHistory(audit));
  const result = audit.report();
  printResult(result);
  process.exitCode = result.exit_code;
}

main();

