import Link from "next/link";

import { AppShell } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";

const metrics = [
  {
    label: "今日新增产业信号",
    value: "34",
    detail: "AI 硬件与半导体设备贡献 71% 的新增线索。"
  },
  {
    label: "待验证信号",
    value: "86",
    detail: "其中 18 条已进入交叉验证队列。"
  },
  {
    label: "确认 / 削弱 / 证伪",
    value: "12 / 5 / 3",
    detail: "状态变化均保留证据引用和复盘原因。"
  },
  {
    label: "高优先级验证任务",
    value: "14",
    detail: "涉及光模块、先进封装、减速器和航天项目公示。"
  }
];

export default function DashboardPage(): JSX.Element {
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
      footerMeta="demo data · source pulse"
      title="Dashboard / 情报驾驶舱"
      subtitle="Phase 1 demo workspace"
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
            <span className="panel-note">database-backed workbench</span>
          </div>
          <div className="panel-body grid-layout">
            <p className="muted">
              第一阶段先打通数据模型、seed 数据、Signal Inbox、Verification
              Queue 和 Sources。LLM 提取与 Active Scout 会在后续阶段接入。
            </p>
            <div className="cluster">
              <Badge tone="new">Signal Inbox</Badge>
              <Badge tone="warn">Verification Queue</Badge>
              <Badge tone="ok">Sources</Badge>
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
            </div>
          </article>
        </aside>
      </section>
    </AppShell>
  );
}
