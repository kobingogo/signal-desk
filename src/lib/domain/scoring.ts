export type ScoreBand = "weak" | "moderate" | "useful" | "strong";
export type SignalPriorityCode = "P1" | "P2" | "P3";

export type EvidenceStrengthInput = {
  evidenceCount: number;
  averageSourceCredibility: number;
  hasOfficialConfirmation: boolean;
  contradictionCount: number;
  unresolvedGapCount: number;
  continuityScore: number;
};

export type SignalPriorityInput = {
  freshnessScore: number;
  watchlistMatched: boolean;
  activeThesisLinked: boolean;
  evidenceGapCount: number;
  evidenceStrength: number;
  sourceCredibility: number;
  duplicate: boolean;
};

function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function getScoreBand(score: number): ScoreBand {
  if (score < 40) return "weak";
  if (score < 60) return "moderate";
  if (score < 80) return "useful";
  return "strong";
}

export function calculateEvidenceStrength(
  input: EvidenceStrengthInput
): number {
  const evidenceContribution = Math.min(input.evidenceCount, 4) * 12;
  const sourceContribution = input.averageSourceCredibility * 0.35;
  const officialContribution = input.hasOfficialConfirmation ? 18 : 0;
  const continuityContribution = input.continuityScore * 0.15;
  const contradictionPenalty = input.contradictionCount * 15;
  const gapPenalty = input.unresolvedGapCount * 9;

  return clampScore(
    evidenceContribution +
      sourceContribution +
      officialContribution +
      continuityContribution -
      contradictionPenalty -
      gapPenalty
  );
}

export function calculateSignalPriority(
  input: SignalPriorityInput
): SignalPriorityCode {
  if (input.duplicate) return "P3";

  const urgencyScore =
    input.freshnessScore * 0.3 +
    (input.watchlistMatched ? 20 : 0) +
    (input.activeThesisLinked ? 20 : 0) +
    Math.min(input.evidenceGapCount, 4) * 8 +
    (input.evidenceStrength < 45 ? 12 : 0) +
    (input.sourceCredibility >= 75 ? 8 : 0);

  if (urgencyScore >= 70) return "P1";
  if (urgencyScore >= 45) return "P2";
  return "P3";
}
