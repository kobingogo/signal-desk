export type VerificationTaskGenerationSignal = Readonly<{
  id: string;
  title: string;
  sector: string;
  industrialChainNode: string;
  sourceType: string;
  sourceCredibility: number;
  evidenceStrength: number;
  firstSeenAt: Date;
}>;

export type VerificationEvidenceGapInput = Readonly<{
  id: string;
  label: string;
  description: string | null;
  severity: string;
  resolved: boolean;
}>;

export type ExistingVerificationTaskInput = Readonly<{
  id: string;
  gapType: string;
  status: string;
}>;

export type VerificationTaskPlan = Readonly<{
  signalId: string;
  evidenceGapId: string;
  title: string;
  description: string;
  gapType: string;
  suggestedSources: string[];
  owner: null;
  status: "OPEN";
}>;

export function buildVerificationTaskPlans({
  signal,
  evidenceGaps,
  existingTasks
}: Readonly<{
  signal: VerificationTaskGenerationSignal;
  evidenceGaps: readonly VerificationEvidenceGapInput[];
  existingTasks: readonly ExistingVerificationTaskInput[];
}>): VerificationTaskPlan[] {
  const activeGapTypes = new Set(
    existingTasks
      .filter((task) => task.status !== "ARCHIVED")
      .map((task) => normalizeGapType(task.gapType))
  );

  return evidenceGaps.flatMap((gap) => {
    const gapType = gap.label.trim();
    if (gap.resolved || gapType.length === 0 || activeGapTypes.has(normalizeGapType(gapType))) {
      return [];
    }

    return [
      {
        signalId: signal.id,
        evidenceGapId: gap.id,
        title: `核验：${gapType}`,
        description: `针对《${signal.title}》补齐证据缺口：${stripTrailingPunctuation(
          gap.description?.trim() || gapType
        )}。`,
        gapType,
        suggestedSources: suggestSourcesForSignal(signal),
        owner: null,
        status: "OPEN" as const
      }
    ];
  });
}

export function buildVerificationTaskCreationAudit({
  signalId,
  taskIds,
  plans
}: Readonly<{
  signalId: string;
  taskIds: readonly string[];
  plans: readonly VerificationTaskPlan[];
}>): Readonly<{
  entityType: "Signal";
  entityId: string;
  action: "verification_tasks_generated";
  before: { verificationTaskIds: string[] };
  after: {
    createdTaskIds: string[];
    evidenceGapIds: string[];
    gapTypes: string[];
  };
}> {
  return {
    entityType: "Signal",
    entityId: signalId,
    action: "verification_tasks_generated",
    before: {
      verificationTaskIds: []
    },
    after: {
      createdTaskIds: [...taskIds],
      evidenceGapIds: plans.map((plan) => plan.evidenceGapId),
      gapTypes: plans.map((plan) => plan.gapType)
    }
  };
}

function normalizeGapType(value: string): string {
  return value.replace(/\s+/gu, " ").trim().toLowerCase();
}

function stripTrailingPunctuation(value: string): string {
  return value.replace(/[。.!！?？]+$/u, "");
}

function suggestSourcesForSignal(signal: VerificationTaskGenerationSignal): string[] {
  const baseSources = ["公司公告/投资者关系", "交易所互动平台"];

  if (
    signal.sourceType === "PROCUREMENT" ||
    signal.industrialChainNode.includes("项目")
  ) {
    return [...baseSources, "政府/招投标/项目公示"];
  }

  if (signal.sourceType === "RECRUITMENT") {
    return [...baseSources, "招聘岗位变化", "专利/认证公开信息"];
  }

  return [...baseSources, "政府/招投标/项目公示"];
}
