import { AppShell } from "@/components/app-shell/app-shell";
import { prisma } from "@/lib/db";

import { SignalWorkbench, type SignalRow } from "./signal-workbench";

export const dynamic = "force-dynamic";

export default async function SignalsPage(): Promise<JSX.Element> {
  const signals = await prisma.signal.findMany({
    include: {
      claims: true,
      evidenceGaps: true,
      verificationTasks: true,
      thesisImpacts: {
        include: {
          thesis: true
        }
      }
    },
    orderBy: [{ firstSeenAt: "desc" }]
  });

  const rows: SignalRow[] = signals.map((signal) => ({
    id: signal.id,
    title: signal.title,
    summary: signal.summary ?? "",
    rawContent: signal.rawContent,
    sourceType: signal.sourceType,
    sector: signal.sector,
    relatedCompanies: signal.relatedCompanies,
    industrialChainNode: signal.industrialChainNode,
    signalType: signal.signalType,
    firstSeenAt: signal.firstSeenAt.toISOString(),
    status: signal.status,
    priority: signal.priority,
    sourceCredibility: signal.sourceCredibility,
    evidenceStrength: signal.evidenceStrength,
    verificationProgress: signal.verificationProgress,
    whyItMatters: signal.whyItMatters ?? "",
    risks: signal.risks ?? "",
    unknowns: signal.unknowns ?? "",
    claims: signal.claims.map((claim) => claim.statement),
    evidenceGaps: signal.evidenceGaps.map((gap) => gap.label),
    verificationTasks: signal.verificationTasks.map((task) => task.title),
    thesisTitles: signal.thesisImpacts.map((impact) => impact.thesis.title)
  }));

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
