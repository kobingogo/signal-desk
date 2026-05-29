import { AppShell } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";

import { createManualDocumentAction } from "../actions";
import { ManualDocumentForm } from "../manual-document-form";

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
      footerTitle="Manual intake"
      title="New Document / 手动新增文档"
      subtitle="paste source text for evidence extraction"
    >
      <section className="grid-layout layout-wide">
        <article className="panel panel-glow">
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
              <span>正文应尽量保留原始措辞，便于后续 evidence quote 回查。</span>
            </div>
            <div className="claim">
              <strong>不自动变成结论</strong>
              <span>保存后仍只是 Document，需要再运行抽取脚本生成候选信号。</span>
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
