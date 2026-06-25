import { notFound } from "next/navigation";

import { AppShell } from "@/components/app-shell/app-shell";
import { formatOptionalDateTime } from "@/lib/dates";
import { getResearchCardPageData } from "@/lib/page-data";
import { buildResearchCardMarkdown } from "@/lib/research-cards/generation";
import { getResearchCardNextAction } from "@/lib/research-cards/next-action";
import { buildResearchCardEvidenceTrace } from "@/lib/research-cards/traceability";

import { ResearchCardEditorialForm } from "../research-card-editorial-form";
import { ResearchCardReviewForm } from "../research-card-review-form";

type ResearchCardDetailPageProps = Readonly<{
  params: {
    cardId: string;
  };
}>;

export const dynamic = "force-dynamic";

export default async function ResearchCardDetailPage({
  params
}: ResearchCardDetailPageProps): Promise<JSX.Element> {
  const card = await getResearchCardPageData(params.cardId);

  if (!card) {
    notFound();
  }

  const markdown = buildResearchCardMarkdown({
    title: card.title,
    whatChanged: card.whatChanged,
    facts: card.facts,
    evidence: card.evidence,
    sourceCredibility: card.sourceCredibility,
    evidenceStrength: card.evidenceStrength,
    thesisImpact: card.thesisImpact,
    analysis: card.analysis,
    risks: card.risks,
    unknowns: card.unknowns,
    nextSignals: card.nextSignals,
    userNotes: card.userNotes ?? ""
  });
  const latestHallucinationReview = card.decisionNotes.find(
    (decisionNote) => decisionNote.decisionType === "hallucination_review"
  );
  const evidenceTrace = buildResearchCardEvidenceTrace({
    signal: card.signal
  });
  const nextAction = getResearchCardNextAction(card.status);

  return (
    <AppShell
      activeHref="/research-cards"
      actions={
        <a className="btn btn-ghost" href="/research-cards">
          Back to Cards
        </a>
      }
      footerMeta={`${card.status} · ${formatOptionalDateTime(card.createdAt)}`}
      footerTitle="Card status"
      title={card.title}
      subtitle="markdown preview"
    >
      <section className="grid-layout layout-wide">
        <article className="panel panel-glow">
          <div className="panel-head">
            <h2 className="panel-title">Markdown Preview</h2>
            <span className="panel-note">
              source credibility {card.sourceCredibility} · evidence strength{" "}
              {card.evidenceStrength}
            </span>
          </div>
          <div className="document-content">
            <pre>{markdown}</pre>
          </div>
        </article>

        <aside className="panel drawer">
          <div className="drawer-section">
            <h3>Status</h3>
            <div className="claim-list">
              <div className="claim">
                <strong>{card.status}</strong>
                <span>READY 代表已通过证据一致性审查；REVIEW_FAILED 需要编辑后重跑。</span>
              </div>
              <div className="claim">
                <strong>{nextAction.label}</strong>
                <span>{nextAction.description}</span>
                {nextAction.href ? (
                  <a className="btn btn-small" href={nextAction.href}>
                    {nextAction.label}
                  </a>
                ) : null}
              </div>
            </div>
          </div>
          <ResearchCardEditorialForm card={card} />
          <ResearchCardReviewForm cardId={card.id} status={card.status} />
          <div className="drawer-section">
            <h3>Latest Review</h3>
            {latestHallucinationReview ? (
              <div className="claim-list">
                <div className="claim">
                  <strong>{latestHallucinationReview.rationale}</strong>
                  <span>
                    {formatOptionalDateTime(
                      latestHallucinationReview.reviewDate ??
                        latestHallucinationReview.createdAt
                    )}
                  </span>
                </div>
                <div className="document-content">
                  <pre>{latestHallucinationReview.evidenceUsed}</pre>
                </div>
              </div>
            ) : (
              <p className="muted">尚未运行幻觉审查。</p>
            )}
          </div>
          <div className="drawer-section">
            <h3>Traceability</h3>
            <div className="claim-list">
              <div className="claim">
                <strong>Signal</strong>
                <span>{card.signal.title}</span>
              </div>
              <div className="claim">
                <strong>Editor status</strong>
                <span>{card.signal.status}</span>
              </div>
              {evidenceTrace.length > 0 ? (
                evidenceTrace.slice(0, 5).map((trace) => (
                  <div className="claim" key={`${trace.documentId}-${trace.quote}`}>
                    <strong>{trace.sourceName}</strong>
                    <span>
                      {trace.sourceType} · evidence {trace.sourceCredibility}
                      {trace.sourceDefaultCredibility !== null
                        ? ` · source default ${trace.sourceDefaultCredibility}`
                        : ""}
                    </span>
                    <span>Claim: {trace.claim}</span>
                    <span>Quote: {trace.quote}</span>
                    <span>
                      Document:{" "}
                      <a href={`/documents/${trace.documentId}`}>{trace.documentTitle}</a>
                    </span>
                    {trace.sourceUrl ? (
                      <span>
                        Source URL:{" "}
                        <a href={trace.sourceUrl} rel="noreferrer" target="_blank">
                          {trace.sourceUrl}
                        </a>
                      </span>
                    ) : null}
                    {trace.documentUrl && trace.documentUrl !== trace.sourceUrl ? (
                      <span>
                        Document URL:{" "}
                        <a href={trace.documentUrl} rel="noreferrer" target="_blank">
                          {trace.documentUrl}
                        </a>
                      </span>
                    ) : null}
                  </div>
                ))
              ) : (
                <div className="claim">
                  <strong>Missing evidence</strong>
                  <span>这张卡片没有可回溯的 Evidence，不能进入 READY 状态。</span>
                </div>
              )}
            </div>
          </div>
          <div className="drawer-section">
            <h3>User Notes</h3>
            <p className="muted">{card.userNotes ?? "暂无备注。"}</p>
          </div>
        </aside>
      </section>
    </AppShell>
  );
}
