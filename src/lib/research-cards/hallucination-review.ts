export type HallucinationReviewCheck =
  | "unsupported_facts"
  | "over_claiming"
  | "missing_uncertainty"
  | "title_exaggeration"
  | "missing_evidence"
  | "unclear_numbers";

export type HallucinationReviewSeverity = "low" | "medium" | "high";

export type HallucinationReviewCardInput = Readonly<{
  title: string;
  facts: string;
  evidence: string;
  analysis: string;
  risks: string;
  unknowns: string;
  nextSignals: string;
  sourceCredibility: number;
  evidenceStrength: number;
  evidenceQuotes: string[];
}>;

export type HallucinationReviewIssue = Readonly<{
  check: HallucinationReviewCheck;
  severity: HallucinationReviewSeverity;
  message: string;
  suggestedEdit: string;
}>;

export type HallucinationReviewResult = Readonly<{
  passed: boolean;
  issues: HallucinationReviewIssue[];
  suggestedEdits: string[];
}>;

const investmentAdvicePatterns = [
  /建议买入/u,
  /推荐买入/u,
  /强烈推荐/u,
  /持有待涨/u,
  /必然/u,
  /确定受益/u,
  /明确利好/u,
  /暴涨/u,
  /翻倍/u
] as const;

const titleHypePatterns = [/重磅/u, /暴涨/u, /翻倍/u, /确定/u, /全面爆发/u, /起飞/u] as const;

const weakUnknownFallbacks = new Set(["暂无已记录未知项。", "暂无可用条目。", "暂无未知项。"]);

export function reviewResearchCardForHallucination(
  card: HallucinationReviewCardInput
): HallucinationReviewResult {
  const issues: HallucinationReviewIssue[] = [];
  const evidenceQuotes = card.evidenceQuotes
    .map((quote) => normalizeText(quote))
    .filter((quote) => quote.length > 0);
  const evidenceText = normalizeText([card.evidence, ...evidenceQuotes].join(" "));

  if (evidenceQuotes.length === 0 || !/key quote/i.test(card.evidence)) {
    issues.push({
      check: "missing_evidence",
      severity: "high",
      message: "研究卡缺少可追溯的证据引用。",
      suggestedEdit: "补充至少一条原文证据 quote，并在 Evidence 区块保留 Key quote。"
    });
  }

  const unsupportedFact = getUnsupportedFact(card.facts, evidenceQuotes);
  if (unsupportedFact) {
    issues.push({
      check: "unsupported_facts",
      severity: "high",
      message: `事实字段存在证据未直接支撑的表述：${unsupportedFact}`,
      suggestedEdit: "删除该事实，或补充可直接支撑该事实的原文证据。"
    });
  }

  const unsupportedNumbers = getNumbersNotInEvidence(
    [card.title, card.facts, card.analysis].join(" "),
    evidenceText
  );
  if (unsupportedNumbers.length > 0) {
    issues.push({
      check: "unclear_numbers",
      severity: "high",
      message: `数字缺少证据出处：${unsupportedNumbers.join("、")}`,
      suggestedEdit: "删除无出处数字，或在 Evidence 中补充包含该数字及口径的原文引用。"
    });
  }

  if (matchesAny([card.title, card.facts, card.analysis].join(" "), investmentAdvicePatterns)) {
    issues.push({
      check: "over_claiming",
      severity: "high",
      message: "研究卡包含投资建议、确定性收益或过度推断措辞。",
      suggestedEdit: "改为事实描述和待验证假设，避免买入/推荐/确定受益等表述。"
    });
  }

  if (matchesAny(card.title, titleHypePatterns)) {
    issues.push({
      check: "title_exaggeration",
      severity: "medium",
      message: "标题包含夸张或确定性过强的表达。",
      suggestedEdit: "标题改为可由证据支撑的中性事实表述。"
    });
  }

  if (hasMissingUncertainty(card)) {
    issues.push({
      check: "missing_uncertainty",
      severity: "medium",
      message: "证据强度或来源可信度不足时，Unknowns 不应为空。",
      suggestedEdit: "补充客户名称、订单规模、交付节奏、独立验证来源等仍未知的信息。"
    });
  }

  return {
    passed: issues.every((issue) => issue.severity === "low"),
    issues,
    suggestedEdits: issues.map((issue) => issue.suggestedEdit)
  };
}

function getUnsupportedFact(facts: string, evidenceQuotes: string[]): string | null {
  const factLines = facts
    .split("\n")
    .map((line) => line.replace(/^[-*]\s*/u, "").trim())
    .filter((line) => line.length > 0 && !line.includes("暂无"));

  if (factLines.length === 0 || evidenceQuotes.length === 0) {
    return null;
  }

  for (const factLine of factLines) {
    const factTokens = getMeaningfulTokens(factLine);
    const hasSupport = evidenceQuotes.some((quote) => {
      const quoteTokens = new Set(getMeaningfulTokens(quote));
      const matchedTokenCount = factTokens.filter((token) => quoteTokens.has(token)).length;
      return factTokens.length === 0 || matchedTokenCount / factTokens.length >= 0.3;
    });

    if (!hasSupport) {
      return factLine;
    }
  }

  return null;
}

function getNumbersNotInEvidence(text: string, evidenceText: string): string[] {
  const numbers = Array.from(text.matchAll(/\d+(?:\.\d+)?\s*(?:亿元|万元|%|G|GW|MW|万台|台|家|个月|年|日)?/giu))
    .map((match) => match[0].replace(/\s+/gu, ""))
    .filter((number) => number.length > 0);

  return Array.from(new Set(numbers)).filter((number) => !evidenceText.includes(number));
}

function hasMissingUncertainty(card: HallucinationReviewCardInput): boolean {
  const unknowns = normalizeText(card.unknowns);
  const evidenceIsLimited = card.evidenceStrength < 80 || card.sourceCredibility < 80;

  return evidenceIsLimited && (unknowns.length === 0 || weakUnknownFallbacks.has(unknowns));
}

function normalizeText(value: string): string {
  return value.replace(/\s+/gu, " ").trim();
}

function getMeaningfulTokens(value: string): string[] {
  const normalizedValue = normalizeText(value)
    .replace(/[，。、“”：《》；：,.:"'()[\]{}]/gu, " ")
    .toLowerCase();

  return normalizedValue
    .split(/\s+/u)
    .flatMap((token) => splitMixedToken(token))
    .filter((token) => token.length >= 2);
}

function splitMixedToken(token: string): string[] {
  const latinTokens = token.match(/[a-z0-9]+/giu) ?? [];
  const chineseTokens = token.match(/[\u4e00-\u9fff]{2,}/gu) ?? [];

  return [...latinTokens, ...chineseTokens];
}

function matchesAny(value: string, patterns: ReadonlyArray<RegExp>): boolean {
  return patterns.some((pattern) => pattern.test(value));
}
