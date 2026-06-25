import { notFound } from "next/navigation";

import { AppShell } from "@/components/app-shell/app-shell";
import { formatOptionalDateTime } from "@/lib/dates";
import { buildDigestExportSummary } from "@/lib/digest/export";
import { getDigestExportPageData } from "@/lib/page-data";

import { DigestMarkdownCopy } from "../digest-markdown-copy";

type DigestExportDetailPageProps = Readonly<{
  params: {
    digestId: string;
  };
}>;

export const dynamic = "force-dynamic";

export default async function DigestExportDetailPage({
  params
}: DigestExportDetailPageProps): Promise<JSX.Element> {
  const digestExport = await getDigestExportPageData(params.digestId);

  if (!digestExport) {
    notFound();
  }

  const summary = buildDigestExportSummary(digestExport);

  return (
    <AppShell
      activeHref="/digest"
      actions={
        <>
          <DigestMarkdownCopy body={summary.body} />
          <a className="btn btn-ghost" href="/digest">
            Back to Digest
          </a>
        </>
      }
      footerMeta={`${summary.characterCount} chars · ${summary.lineCount} lines`}
      footerTitle="Saved Markdown"
      title={summary.title}
      subtitle="saved digest export for manual copy"
    >
      <section className="grid-layout layout-wide">
        <article className="panel panel-glow">
          <div className="panel-head">
            <h2 className="panel-title">Markdown Digest</h2>
            <span className="panel-note">manual copy only</span>
          </div>
          <textarea
            className="digest-output"
            readOnly
            rows={28}
            value={summary.body}
          />
        </article>

        <aside className="panel drawer">
          <div className="drawer-section">
            <h3>Export Metadata</h3>
            <div className="claim-list">
              <div className="claim">
                <strong>Date range</strong>
                <span>{summary.dateRangeLabel}</span>
              </div>
              <div className="claim">
                <strong>Created</strong>
                <span>{formatOptionalDateTime(digestExport.createdAt)}</span>
              </div>
              <div className="claim">
                <strong>Body size</strong>
                <span>
                  {summary.characterCount} chars · {summary.lineCount} lines
                </span>
              </div>
              <div className="claim">
                <strong>Boundary</strong>
                <span>SignalDesk 只保存 Markdown，不自动发布到外部渠道。</span>
              </div>
            </div>
          </div>
        </aside>
      </section>
    </AppShell>
  );
}
