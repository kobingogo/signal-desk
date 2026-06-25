import { AppShell } from "@/components/app-shell/app-shell";
import { toIsoString } from "@/lib/dates";
import {
  calculateSignalImportance,
  explainSignalImportance
} from "@/lib/domain/scoring";
import { getSignalsPageData } from "@/lib/page-data";

import { SignalWorkbench, type SignalRow } from "./signal-workbench";

export const dynamic = "force-dynamic";

const editorialFieldLabels: Record<string, string> = {
  summary: "事实摘要",
  whyItMatters: "分析",
  risks: "风险",
  unknowns: "未知项"
};

export default async function SignalsPage(): Promise<JSX.Element> {
  const signals = await getSignalsPageData();

  const rows: SignalRow[] = signals.map((signal) => {
    const importanceInput = {
      freshnessScore: calculateFreshnessScore(signal.firstSeenAt),
      sourceCredibility: signal.sourceCredibility,
      evidenceStrength: signal.evidenceStrength,
      relatedCompanyCount: signal.relatedCompanies.length,
      evidenceGapCount: signal.evidenceGaps.length,
      watchlistMatched: signal.relatedCompanies.length > 0,
      activeThesisLinked: signal.thesisImpacts.length > 0,
      contradictionCount:
        signal.status === "WEAKENED" || signal.status === "DISPROVEN" ? 1 : 0
    };

    return {
      id: signal.id,
      dataOrigin: signal.dataOrigin,
      title: signal.title,
      summary: signal.summary ?? "",
      rawContent: signal.rawContent,
      sourceType: signal.sourceType,
      sector: signal.sector,
      relatedCompanies: signal.relatedCompanies,
      industrialChainNode: signal.industrialChainNode,
      signalType: signal.signalType,
      firstSeenAt: toIsoString(signal.firstSeenAt),
      status: signal.status,
      priority: signal.priority,
      sourceCredibility: signal.sourceCredibility,
      evidenceStrength: signal.evidenceStrength,
      importanceScore: calculateSignalImportance(importanceInput),
      importanceExplanation: explainSignalImportance(importanceInput),
      verificationProgress: signal.verificationProgress,
      whyItMatters: signal.whyItMatters ?? "",
      risks: signal.risks ?? "",
      unknowns: signal.unknowns ?? "",
      claims: signal.claims.map((claim) => claim.statement),
      evidenceQuotes: signal.claims.flatMap((claim) =>
        claim.evidence.map((evidence) => evidence.quote)
      ),
      evidenceGaps: signal.evidenceGaps.map((gap) => gap.label),
      verificationTasks: signal.verificationTasks.map((task) => task.title),
      thesisTitles: signal.thesisImpacts.map((impact) => impact.thesis.title),
      researchCards: signal.researchCards.map((card) => ({
        id: card.id,
        title: card.title,
        status: card.status,
        createdAt: toIsoString(card.createdAt)
      })),
      auditLogs: signal.auditLogs.map((auditLog) => {
        const before = jsonRecord(auditLog.before);
        const after = jsonRecord(auditLog.after);

        return {
          id: auditLog.id,
          action: auditLog.action,
          createdAt: toIsoString(auditLog.createdAt),
          beforeStatus: stringValue(before?.status),
          afterStatus: stringValue(after?.status),
          editorNote: stringValue(after?.editorNote),
          sourceDocumentId: stringValue(after?.documentId),
          evidenceCount: numberValue(after?.evidenceCount),
          changedFields: changedEditorialFields(before, after)
        };
      })
    };
  });

  return (
    <AppShell
      activeHref="/signals"
      actions={
        <>
          <button className="btn btn-ghost" type="button">
            Archive Selected
          </button>
          <a className="btn btn-primary" href="/verification">
            Generate Tasks
          </a>
        </>
      }
      footerMeta="18 cross-check · 9 urgent"
      footerTitle="Inbox priority"
      title="Signal Inbox / 产业信号收件箱"
      subtitle="review, track, verify"
    >
      <SignalWorkbench rows={rows} />
    </AppShell>
  );
}

function jsonRecord(value: unknown): Record<string, unknown> | null {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }

  return value as Record<string, unknown>;
}

function stringValue(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function numberValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function calculateFreshnessScore(firstSeenAt: Date): number {
  const ageMs = Date.now() - firstSeenAt.getTime();
  const ageDays = Math.max(0, ageMs / 86_400_000);

  if (ageDays <= 2) return 100;
  if (ageDays <= 7) return 80;
  if (ageDays <= 30) return 55;
  return 30;
}

function changedEditorialFields(
  before: Record<string, unknown> | null,
  after: Record<string, unknown> | null
): string[] {
  if (!before || !after) return [];

  return Object.entries(editorialFieldLabels)
    .filter(([field]) => before[field] !== after[field])
    .map(([, label]) => label);
}
