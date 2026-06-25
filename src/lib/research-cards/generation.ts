export type ResearchCardSignalInput = Readonly<{
  id: string;
  title: string;
  summary: string | null;
  rawContent: string;
  sourceType: string;
  sector: string;
  relatedCompanies: string[];
  industrialChainNode: string;
  status: string;
  sourceCredibility: number;
  evidenceStrength: number;
  whyItMatters: string | null;
  risks: string | null;
  unknowns: string | null;
  claims: ReadonlyArray<{
    statement: string;
    evidence: ReadonlyArray<{
      quote: string;
      sourceUrl: string | null;
      sourceCredibility: number;
      evidenceType: string;
    }>;
  }>;
  evidenceGaps: ReadonlyArray<{ label: string }>;
  verificationTasks: ReadonlyArray<{ title: string }>;
  thesisImpacts: ReadonlyArray<{ thesis: { title: string } }>;
}>;

export type ResearchCardDraft = Readonly<{
  title: string;
  whatChanged: string;
  facts: string;
  evidence: string;
  sourceCredibility: number;
  evidenceStrength: number;
  thesisImpact: string;
  analysis: string;
  risks: string;
  unknowns: string;
  nextSignals: string;
  userNotes: string;
}>;

export type ResearchCardGenerationReadiness =
  | Readonly<{ ready: true }>
  | Readonly<{ ready: false; reason: string }>;

export function getResearchCardGenerationReadiness(
  signal: ResearchCardSignalInput
): ResearchCardGenerationReadiness {
  if (signal.status !== "FORMALLY_CONFIRMED") {
    return {
      ready: false,
      reason: "只有正式确认的 Signal 可以生成研究卡片。"
    };
  }

  if (flattenEvidence(signal).length === 0) {
    return {
      ready: false,
      reason: "生成研究卡片前至少需要一条证据引用。"
    };
  }

  return { ready: true };
}

export function buildResearchCardDraftFromSignal(
  signal: ResearchCardSignalInput
): ResearchCardDraft {
  const readiness = getResearchCardGenerationReadiness(signal);
  if (!readiness.ready) {
    throw new Error(readiness.reason);
  }

  return {
    title: signal.title,
    whatChanged: textOrFallback(signal.summary, signal.title),
    facts: bulletList(signal.claims.map((claim) => claim.statement)),
    evidence: formatEvidence(signal),
    sourceCredibility: signal.sourceCredibility,
    evidenceStrength: signal.evidenceStrength,
    thesisImpact: formatThesisImpact(signal),
    analysis: textOrFallback(signal.whyItMatters, "需要编辑补充分析。"),
    risks: textOrFallback(signal.risks, "暂无已记录风险。"),
    unknowns: textOrFallback(signal.unknowns, "暂无已记录未知项。"),
    nextSignals: formatNextSignals(signal),
    userNotes:
      "规则生成草稿：仅使用 Signal、Claim 和 Evidence 字段；发布前仍需人工审阅。"
  };
}

export function buildResearchCardMarkdown(card: ResearchCardDraft): string {
  return [
    `# ${card.title}`,
    "",
    "## One-line summary",
    card.whatChanged,
    "",
    "## Facts",
    card.facts,
    "",
    "## Evidence",
    card.evidence,
    "",
    "## Why it matters",
    card.analysis,
    "",
    "## Impacted entities",
    card.thesisImpact,
    "",
    "## Unknowns",
    card.unknowns,
    "",
    "## Next signals to watch",
    card.nextSignals,
    "",
    "## Credibility",
    `Credibility label: ${getResearchCardCredibilityLabel(card)}`,
    `Source credibility: ${card.sourceCredibility}`,
    `Evidence strength: ${card.evidenceStrength}`
  ].join("\n");
}

export function getResearchCardCredibilityLabel(
  card: Pick<ResearchCardDraft, "sourceCredibility" | "evidenceStrength">
): string {
  if (card.sourceCredibility >= 80 && card.evidenceStrength >= 80) {
    return "Confirmed";
  }

  if (card.sourceCredibility >= 60 && card.evidenceStrength >= 65) {
    return "High confidence";
  }

  if (card.sourceCredibility >= 35 || card.evidenceStrength >= 40) {
    return "Early signal";
  }

  return "Rumor or weak source";
}

function flattenEvidence(
  signal: ResearchCardSignalInput
): Array<ResearchCardSignalInput["claims"][number]["evidence"][number]> {
  return signal.claims.flatMap((claim) => claim.evidence);
}

function formatEvidence(signal: ResearchCardSignalInput): string {
  return flattenEvidence(signal)
    .map((evidence) => {
      const sourceLine = evidence.sourceUrl ? `\n  - URL: ${evidence.sourceUrl}` : "";

      return [
        `- Source type: ${signal.sourceType}`,
        `  - Evidence type: ${evidence.evidenceType}`,
        `  - Source credibility: ${evidence.sourceCredibility}${sourceLine}`,
        `  - Key quote: ${evidence.quote}`
      ].join("\n");
    })
    .join("\n");
}

function formatThesisImpact(signal: ResearchCardSignalInput): string {
  if (signal.thesisImpacts.length === 0) {
    return bulletList([
      `Sector: ${signal.sector}`,
      `Industrial chain node: ${signal.industrialChainNode}`,
      `Related companies: ${signal.relatedCompanies.join(" / ") || "未记录"}`
    ]);
  }

  return bulletList(signal.thesisImpacts.map((impact) => impact.thesis.title));
}

function formatNextSignals(signal: ResearchCardSignalInput): string {
  const items = [
    ...signal.verificationTasks.map((task) => task.title),
    ...signal.evidenceGaps.map((gap) => `补齐证据缺口：${gap.label}`)
  ];

  return bulletList(items.length > 0 ? items : ["继续跟踪官方公告和可回溯证据。"]);
}

function bulletList(items: string[]): string {
  const normalizedItems = items
    .map((item) => item.replace(/\s+/gu, " ").trim())
    .filter((item) => item.length > 0);

  if (normalizedItems.length === 0) {
    return "- 暂无可用条目。";
  }

  return normalizedItems.map((item) => `- ${item}`).join("\n");
}

function textOrFallback(value: string | null, fallback: string): string {
  const normalizedValue = value?.replace(/\s+/gu, " ").trim();
  return normalizedValue && normalizedValue.length > 0 ? normalizedValue : fallback;
}
