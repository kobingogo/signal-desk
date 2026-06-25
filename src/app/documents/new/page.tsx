import { AppShell } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";

import { createManualDocumentAction, createUrlDocumentAction } from "../actions";
import { ManualDocumentForm } from "../manual-document-form";
import { UrlDocumentForm } from "../url-document-form";

export const dynamic = "force-dynamic";

export default async function NewDocumentPage(): Promise<JSX.Element> {
  const sources = await prisma.source.findMany({
    where: {
      enabled: true
    },
    select: {
      id: true,
      name: true,
      credibilityScore: true
    },
    orderBy: [{ credibilityScore: "desc" }, { name: "asc" }]
  });

  return (
    <AppShell
      activeHref="/documents"
      actions={
        <a className="btn btn-ghost" href="/documents">
          Back to Documents
        </a>
      }
      footerMeta={`${sources.length} enabled sources`}
      footerTitle="Document intake"
      title="New Document / 手动新增文档"
      subtitle="fetch a public URL or paste source text for evidence extraction"
    >
      <section className="grid-layout layout-wide">
        <article className="panel panel-glow">
          <div className="panel-head">
            <h2 className="panel-title">通过 URL 抓取网页</h2>
            <Badge tone="new">Preferred</Badge>
          </div>
          <UrlDocumentForm action={createUrlDocumentAction} sources={sources} />
        </article>

        <article className="panel">
          <div className="panel-head">
            <h2 className="panel-title">手动提交产业链消息</h2>
            <Badge tone="new">Evidence First</Badge>
          </div>
          <ManualDocumentForm action={createManualDocumentAction} sources={sources} />
        </article>

        <aside className="panel">
          <div className="panel-head">
            <h2 className="panel-title">提交边界</h2>
          </div>
          <div className="panel-body claim-list">
            <div className="claim">
              <strong>原文优先</strong>
              <span>优先提交公开 URL；网页无法抓取时，再粘贴原始正文。</span>
            </div>
            <div className="claim">
              <strong>不自动变成结论</strong>
              <span>保存后仍只是 Document，需要点击详情页抽取或运行批量抽取生成候选信号。</span>
            </div>
            <div className="claim">
              <strong>去重保护</strong>
              <span>相同 URL 或相同正文 hash 会被拦截，避免重复 signal。</span>
            </div>
          </div>
        </aside>
      </section>
    </AppShell>
  );
}
