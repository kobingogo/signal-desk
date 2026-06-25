import Link from "next/link";

import { AppShell } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";
import {
  buildDashboardMetrics,
  buildDashboardWorkflowSummary
} from "@/lib/dashboard/metrics";
import { getDashboardPageData } from "@/lib/page-data";

export const dynamic = "force-dynamic";

export default async function DashboardPage(): Promise<JSX.Element> {
  const stats = await getDashboardPageData();
  const metrics = buildDashboardMetrics(stats);
  const workflowSummary = buildDashboardWorkflowSummary(stats);

  return (
    <AppShell
      activeHref="/"
      actions={
        <>
          <Link className="btn btn-ghost" href="/sources">
            Sources
          </Link>
          <Link className="btn btn-primary" href="/signals">
            Review Inbox
          </Link>
        </>
      }
      footerMeta={workflowSummary}
      title="Dashboard / 情报驾驶舱"
      subtitle="MVP workflow status"
    >
      <section className="grid-layout cols-4">
        {metrics.map((metric) => (
          <article className="panel metric" key={metric.label}>
            <div className="label">{metric.label}</div>
            <div className="value">{metric.value}</div>
            <p className="muted">{metric.detail}</p>
          </article>
        ))}
      </section>

      <section className="grid-layout layout-wide mt-3">
        <article className="panel panel-glow">
          <div className="panel-head">
            <h2 className="panel-title">Phase 1 实现范围</h2>
            <span className="panel-note">evidence-first workbench</span>
          </div>
          <div className="panel-body grid-layout">
            <p className="muted">
              当前版本围绕证据链闭环工作：来源管理、文档入库、候选信号抽取、编辑审查、
              验证任务、研究卡审查和 Markdown Digest 导出。AI 只辅助抽取与草拟，
              最终发布仍需人工确认。
            </p>
            <div className="cluster">
              <Badge tone="new">Signal Inbox</Badge>
              <Badge tone="warn">Verification Queue</Badge>
              <Badge tone="ok">Research Cards</Badge>
              <Badge tone="archive">No trading advice</Badge>
            </div>
          </div>
        </article>

        <aside className="grid-layout">
          <article className="panel">
            <div className="panel-head">
              <h2 className="panel-title">快速入口</h2>
            </div>
            <div className="panel-body task-list">
              <Link className="task" href="/signals">
                <strong>打开产业信号收件箱</strong>
                <span>处理 P1/P2 信号、筛选、查看证据缺口。</span>
              </Link>
              <Link className="task" href="/verification">
                <strong>进入验证任务队列</strong>
                <span>管理证据缺口、验证结果和负责人。</span>
              </Link>
              <Link className="task" href="/sources">
                <strong>查看公开来源管理</strong>
                <span>区分来源可信度和证据强度。</span>
              </Link>
              <Link className="task" href="/digest">
                <strong>导出人工复核 Digest</strong>
                <span>只从 READY 研究卡生成 Markdown，便于人工复制发布。</span>
              </Link>
            </div>
          </article>
        </aside>
      </section>
    </AppShell>
  );
}
