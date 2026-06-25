import { AppShell } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { formatOptionalDateTime } from "@/lib/dates";
import {
  getVerificationResultMeta,
  type VerificationResultCode
} from "@/lib/domain/status";
import { getVerificationPageData } from "@/lib/page-data";

import { VerificationResultForm } from "./verification-result-form";

export const dynamic = "force-dynamic";

function formatResult(result: VerificationResultCode | null): JSX.Element {
  if (!result) {
    return <Badge tone="new">进行中</Badge>;
  }

  const meta = getVerificationResultMeta(result);
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export default async function VerificationPage(): Promise<JSX.Element> {
  const tasks = await getVerificationPageData();

  const completedCount = tasks.filter((task) => task.result !== null).length;
  const gapCount = tasks.reduce(
    (sum, task) => sum + (task.gapType ? 1 : 0),
    0
  );

  return (
    <AppShell
      activeHref="/verification"
      actions={
        <>
          <a className="btn btn-ghost" href="/signals">
            Back to Inbox
          </a>
          <button className="btn btn-primary" type="button">
            Create Task
          </button>
        </>
      }
      footerMeta={`${tasks.length} tasks · ${Math.min(tasks.length, 8)} due today`}
      footerTitle="Evidence gap load"
      title="Verification Queue / 验证任务队列"
      subtitle="evidence gaps, owner, due time, result"
    >
      <section className="grid-layout cols-4">
        <article className="panel metric">
          <div className="label">待处理任务</div>
          <div className="value">{tasks.length}</div>
          <p className="muted">验证任务绑定 signal、证据缺口与结果。</p>
        </article>
        <article className="panel metric">
          <div className="label">证据缺口</div>
          <div className="value">{gapCount}</div>
          <p className="muted">客户侧材料、项目编号、验收节点最常缺失。</p>
        </article>
        <article className="panel metric">
          <div className="label">已产生验证结果</div>
          <div className="value">{completedCount}</div>
          <p className="muted">补强、削弱、证伪和保持未知都留痕。</p>
        </article>
        <article className="panel metric">
          <div className="label">平均处理时长</div>
          <div className="value">3.8h</div>
          <p className="muted">Phase 1 demo value，后续由审计数据计算。</p>
        </article>
      </section>

      <section className="grid-layout layout-wide mt-3">
        <div className="grid-layout">
          <article className="panel panel-glow">
            <div className="panel-head">
              <h2 className="panel-title">验证任务表</h2>
              <span className="panel-note">
                每条任务绑定 signal、证据缺口、负责人和结果
              </span>
            </div>
            <div className="table-wrap">
              <table className="dense">
                <thead>
                  <tr>
                    <th>任务</th>
                    <th>关联 signal</th>
                    <th>证据缺口</th>
                    <th>负责人</th>
                    <th>截止</th>
                    <th>来源可信度</th>
                    <th>证据强度</th>
                    <th>结果</th>
                    <th>录入</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.id}>
                      <td>
                        <div className="cell-main">
                          <strong>{task.title}</strong>
                          <span>{task.description}</span>
                        </div>
                      </td>
                      <td>{task.signal.title}</td>
                      <td>{task.gapType}</td>
                      <td>{task.owner ?? "Unassigned"}</td>
                      <td className="mono">
                        {formatOptionalDateTime(task.dueAt, "未设置", {
                          month: "2-digit",
                          day: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </td>
                      <td>
                        <Badge tone={task.signal.sourceCredibility >= 70 ? "ok" : "warn"}>
                          {task.signal.sourceCredibility}
                        </Badge>
                      </td>
                      <td>
                        <Badge tone={task.signal.evidenceStrength >= 70 ? "ok" : "warn"}>
                          {task.signal.evidenceStrength}
                        </Badge>
                      </td>
                      <td>
                        {formatResult(task.result as VerificationResultCode | null)}
                        {task.resultSummary ? (
                          <p className="muted mt-2">{task.resultSummary}</p>
                        ) : null}
                      </td>
                      <td>
                        <VerificationResultForm
                          defaultResult={task.result as VerificationResultCode | null}
                          defaultSummary={task.resultSummary}
                          taskId={task.id}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="panel">
            <div className="panel-head">
              <h2 className="panel-title">证据缺口看板</h2>
              <span className="panel-note">按缺口类型组织</span>
            </div>
            <div className="panel-body queue-board">
              {["客户/项目确认", "来源追溯", "时间连续性"].map((lane) => (
                <div className="queue-card" key={lane}>
                  <span className="label">{lane}</span>
                  {tasks.slice(0, 2).map((task) => (
                    <div className="task mt-2" key={`${lane}-${task.id}`}>
                      <strong>{task.gapType}</strong>
                      <span className="muted">{task.signal.title}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </article>
        </div>

        <aside className="grid-layout drawer">
          <article className="panel">
            <div className="panel-head">
              <h2 className="panel-title">结果录入规则</h2>
              <Badge tone="new">AuditLog</Badge>
            </div>
            <div className="panel-body claim-list">
              <div className="claim">
                <strong>逐条录入</strong>
                <span>在任务表每一行保存验证结果，结果会写回 VerificationTask。</span>
              </div>
              <div className="claim">
                <strong>依据摘要</strong>
                <span>摘要必须说明公开证据如何补强、削弱、证伪，或为什么保持未知。</span>
              </div>
              <div className="claim">
                <strong>审计留痕</strong>
                <span>每次保存都会写入 AuditLog，便于后续复盘验证过程。</span>
              </div>
            </div>
          </article>
          <article className="panel">
            <div className="panel-head">
              <h2 className="panel-title">队列规则</h2>
            </div>
            <div className="panel-body claim-list">
              <div className="claim">
                <strong>来源可信度</strong>
                <span>衡量来源本身的历史准确性、可追溯性和同步可靠性。</span>
              </div>
              <div className="claim">
                <strong>证据强度</strong>
                <span>衡量当前 signal 被多少独立证据支持，以及是否形成可复盘链路。</span>
              </div>
              <div className="claim">
                <strong>验证结果</strong>
                <span>只改变研究假设的证据状态，不生成任何投资执行指令。</span>
              </div>
            </div>
          </article>
        </aside>
      </section>
    </AppShell>
  );
}
