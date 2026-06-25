"use client";

import { useMemo, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";

import { Badge } from "@/components/ui/badge";
import { ProgressPipe } from "@/components/ui/progress-pipe";
import { ScorePair } from "@/components/ui/score-pair";
import { dataOriginLabels } from "@/lib/data-origin";
import {
  getSignalStatusMeta,
  type SignalStatusCode
} from "@/lib/domain/status";
import { signalReviewStatusOptions } from "@/lib/review/signal-review";
import { filterAndSortSignalRows } from "@/lib/signals/signal-row-filter";
import {
  defaultSignalInboxSortMode,
  type SignalInboxSortMode
} from "@/lib/signals/signal-inbox-sort";

import {
  generateVerificationTasksAction,
  generateResearchCardAction,
  setSignalReviewStatusAction,
  updateSignalEditorialFieldsAction
} from "./actions";
import {
  initialSignalReviewActionState,
  type SignalReviewActionState
} from "./signal-review-action-state";

export type SignalRow = {
  id: string;
  dataOrigin: string;
  title: string;
  summary: string;
  rawContent: string;
  sourceType: string;
  sector: string;
  relatedCompanies: string[];
  industrialChainNode: string;
  signalType: string;
  firstSeenAt: string;
  status: SignalStatusCode;
  priority: "P1" | "P2" | "P3";
  sourceCredibility: number;
  evidenceStrength: number;
  importanceScore: number;
  importanceExplanation: string;
  verificationProgress: number;
  whyItMatters: string;
  risks: string;
  unknowns: string;
  claims: string[];
  evidenceQuotes: string[];
  evidenceGaps: string[];
  verificationTasks: string[];
  thesisTitles: string[];
  researchCards: SignalResearchCardRow[];
  auditLogs: SignalAuditLogRow[];
};

export type SignalResearchCardRow = {
  id: string;
  title: string;
  status: string;
  createdAt: string;
};

export type SignalAuditLogRow = {
  id: string;
  action: string;
  createdAt: string;
  beforeStatus: string | null;
  afterStatus: string | null;
  editorNote: string | null;
  sourceDocumentId: string | null;
  evidenceCount: number | null;
  changedFields: string[];
};

type SignalWorkbenchProps = Readonly<{
  rows: SignalRow[];
}>;

function formatSignalType(signalType: string): string {
  const labels: Record<string, string> = {
    CUSTOMER_WIN: "客户导入",
    TECH_PROGRESS: "技术进展",
    CAPACITY_EXPANSION: "产能扩张",
    ORDER_TENDER: "订单/招投标",
    PRICE_DEMAND_CHANGE: "价格变化",
    POLICY_PROJECT: "政策项目",
    PRODUCTION_RAMP: "生产爬坡",
    MANAGEMENT_ORG_CHANGE: "组织变化",
    OTHER: "其他"
  };

  return labels[signalType] ?? signalType;
}

function formatSourceType(sourceType: string): string {
  const labels: Record<string, string> = {
    DISCLOSURE: "公告",
    EXCHANGE_QA: "互动平台",
    GOVERNMENT: "政府公示",
    PROCUREMENT: "招投标",
    PATENT: "专利",
    RECRUITMENT: "招聘",
    MEDIA: "媒体",
    COMMUNITY: "社区",
    MANUAL: "手工提交",
    RSS: "RSS",
    OTHER: "其他"
  };

  return labels[sourceType] ?? sourceType;
}

function priorityClass(priority: SignalRow["priority"]): string {
  if (priority === "P1") return "priority priority-p1";
  if (priority === "P3") return "priority priority-p3";
  return "priority";
}

export function SignalWorkbench({
  rows
}: SignalWorkbenchProps): JSX.Element {
  const [sector, setSector] = useState("");
  const [dataOrigin, setDataOrigin] = useState("");
  const [status, setStatus] = useState("__ACTIVE__");
  const [priority, setPriority] = useState("");
  const [sortMode, setSortMode] = useState<SignalInboxSortMode>(
    defaultSignalInboxSortMode
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState(rows[0]?.id ?? "");

  const sectors = Array.from(new Set(rows.map((row) => row.sector)));
  const activeRow = rows.find((row) => row.id === activeId) ?? rows[0];

  const visibleRows = useMemo(() => {
    return filterAndSortSignalRows(rows, {
      dataOrigin,
      sector,
      status,
      priority,
      sortMode
    });
  }, [dataOrigin, priority, rows, sector, sortMode, status]);

  function toggleSelect(id: string): void {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((selectedId) => selectedId !== id)
        : [...current, id]
    );
  }

  function toggleVisibleRows(checked: boolean): void {
    setSelectedIds(checked ? visibleRows.map((row) => row.id) : []);
  }

  return (
    <section className="grid-layout layout-rail">
      <article className="panel panel-glow">
        <div className="panel-head">
          <h2 className="panel-title">产业信号主工作台</h2>
          <span className="panel-note">
            priority sort · bulk select · saved filters · verification progress
          </span>
        </div>

        <div className="workspace-summary">
          <div className="workspace-tile">
            <span className="label">P1 待处理</span>
            <strong>{rows.filter((row) => row.priority === "P1").length}</strong>
            <p className="muted">证据缺口影响活跃假设。</p>
          </div>
          <div className="workspace-tile">
            <span className="label">已批量选择</span>
            <strong>{selectedIds.length}</strong>
            <p className="muted">可生成验证任务或归档。</p>
          </div>
          <div className="workspace-tile">
            <span className="label">平均来源可信度</span>
            <strong>
              {Math.round(
                rows.reduce((sum, row) => sum + row.sourceCredibility, 0) /
                  Math.max(rows.length, 1)
              )}
            </strong>
            <p className="muted">按来源历史准确性与可追溯性计算。</p>
          </div>
          <div className="workspace-tile">
            <span className="label">平均证据强度</span>
            <strong>
              {Math.round(
                rows.reduce((sum, row) => sum + row.evidenceStrength, 0) /
                  Math.max(rows.length, 1)
              )}
            </strong>
            <p className="muted">按引用数量、交叉验证和时间连续性计算。</p>
          </div>
        </div>

        <div className="filters filters-compact">
          <div className="field">
            <label>板块</label>
            <select onChange={(event) => setSector(event.target.value)} value={sector}>
              <option value="">All</option>
              {sectors.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>数据属性</label>
            <select
              onChange={(event) => setDataOrigin(event.target.value)}
              value={dataOrigin}
            >
              <option value="">All</option>
              {Object.entries(dataOriginLabels).map(([origin, label]) => (
                <option key={origin} value={origin}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>优先级</label>
            <select
              onChange={(event) => setPriority(event.target.value)}
              value={priority}
            >
              <option value="">All</option>
              <option>P1</option>
              <option>P2</option>
              <option>P3</option>
            </select>
          </div>
          <div className="field">
            <label>验证状态</label>
            <select onChange={(event) => setStatus(event.target.value)} value={status}>
              <option value="__ACTIVE__">待处理</option>
              <option value="">All</option>
              <option value="UNREVIEWED">未审阅</option>
              <option value="EARLY_SIGNAL">早期信号</option>
              <option value="NEEDS_CORROBORATION">待交叉验证</option>
              <option value="PARTIALLY_CORROBORATED">部分验证</option>
              <option value="FORMALLY_CONFIRMED">正式确认</option>
              <option value="WEAKENED">削弱</option>
              <option value="DISPROVEN">证伪</option>
              <option value="ARCHIVED">归档</option>
            </select>
          </div>
          <div className="field">
            <label>排序</label>
            <select
              onChange={(event) =>
                setSortMode(event.target.value as SignalInboxSortMode)
              }
              value={sortMode}
            >
              <option value="priority">优先级</option>
              <option value="importance">重要性</option>
              <option value="freshness">Freshness</option>
              <option value="source">来源可信度</option>
              <option value="strength">证据强度</option>
            </select>
          </div>
        </div>

        <div className="bulkbar">
          <label className="task border-0 bg-transparent p-0">
            <input
              checked={
                visibleRows.length > 0 &&
                visibleRows.every((row) => selectedIds.includes(row.id))
              }
              onChange={(event) => toggleVisibleRows(event.target.checked)}
              type="checkbox"
            />{" "}
            <strong>选择当前可见信号</strong>
          </label>
          <span className="muted mono">
            批量操作会保留证据链和复盘记录，不改变原始来源。
          </span>
          <button className="btn btn-small" type="button">
            Save Filter
          </button>
        </div>

        <div className="table-wrap">
          <table className="dense">
            <thead>
              <tr>
                <th />
                <th>优先级</th>
                <th>标题</th>
                <th>数据属性</th>
                <th>公司 / ticker</th>
                <th>板块</th>
                <th>节点</th>
                <th>类型</th>
                <th>来源</th>
                <th>来源可信度 / 证据强度</th>
                <th>重要性</th>
                <th>验证进度</th>
                <th>状态</th>
                <th>影响 thesis</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => {
                const meta = getSignalStatusMeta(row.status);
                const isActive = row.id === activeId;

                return (
                  <tr
                    className={isActive ? "selected" : undefined}
                    key={row.id}
                    onClick={() => setActiveId(row.id)}
                  >
                    <td>
                      <input
                        aria-label={`select ${row.title}`}
                        checked={selectedIds.includes(row.id)}
                        onChange={() => toggleSelect(row.id)}
                        onClick={(event) => event.stopPropagation()}
                        type="checkbox"
                      />
                    </td>
                    <td>
                      <span className={priorityClass(row.priority)}>
                        {row.priority}
                      </span>
                    </td>
                    <td>
                      <div className="cell-main">
                        <strong>{row.title}</strong>
                        <span>{row.summary}</span>
                      </div>
                    </td>
                    <td>
                      <Badge tone={row.dataOrigin === "REAL" ? "ok" : "archive"}>
                        {dataOriginLabels[row.dataOrigin as keyof typeof dataOriginLabels] ??
                          row.dataOrigin}
                      </Badge>
                    </td>
                    <td>{row.relatedCompanies.join(" · ")}</td>
                    <td>{row.sector}</td>
                    <td>{row.industrialChainNode}</td>
                    <td>{formatSignalType(row.signalType)}</td>
                    <td>{formatSourceType(row.sourceType)}</td>
                    <td>
                      <ScorePair
                        evidenceStrength={row.evidenceStrength}
                        sourceCredibility={row.sourceCredibility}
                      />
                    </td>
                    <td>
                      <span title={row.importanceExplanation}>{row.importanceScore}</span>
                    </td>
                    <td>
                      <ProgressPipe
                        dangerAtEnd={row.status === "WEAKENED" || row.status === "DISPROVEN"}
                        value={row.verificationProgress}
                      />
                    </td>
                    <td>
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                    </td>
                    <td>{row.thesisTitles[0] ?? "未关联"}</td>
                    <td>
                      <div className="cluster">
                        <button className="btn btn-small" type="button">
                          Track
                        </button>
                        <a className="btn btn-small" href="/verification">
                          Tasks
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </article>

      <aside className="panel drawer">
        {activeRow ? (
          <>
            <div className="panel-head">
              <div>
                <h2 className="panel-title">{activeRow.title}</h2>
                <div className="panel-note">
                  {formatSourceType(activeRow.sourceType)} /{" "}
                  {new Date(activeRow.firstSeenAt).toLocaleString("zh-CN")}
                </div>
              </div>
              <Badge tone={getSignalStatusMeta(activeRow.status).tone}>侦测中</Badge>
            </div>
            <div className="drawer-section">
              <h3>原始内容</h3>
              <div className="quote">{activeRow.rawContent}</div>
            </div>
            <div className="drawer-section">
              <h3>AI 提取 claims</h3>
              <div className="claim-list">
                {activeRow.claims.map((claim) => (
                  <div className="claim" key={claim}>
                    <strong>{claim}</strong>
                    <span>需证据链继续补强</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="drawer-section">
              <h3>证据引用</h3>
              <div className="claim-list">
                {activeRow.evidenceQuotes.length > 0 ? (
                  activeRow.evidenceQuotes.map((quote) => (
                    <div className="claim" key={quote}>
                      <strong>Evidence quote</strong>
                      <span>{quote}</span>
                    </div>
                  ))
                ) : (
                  <div className="claim">
                    <strong>暂无 evidence quote</strong>
                    <span>该信号需要回到原始文档补充证据引用。</span>
                  </div>
                )}
              </div>
            </div>
            <div className="drawer-section">
              <h3>证据缺口</h3>
              <div className="claim-list">
                {activeRow.evidenceGaps.map((gap) => (
                  <div className="claim" key={gap}>
                    <strong>{gap}</strong>
                    <span>进入 Verification Queue 跟踪</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="drawer-section">
              <h3>重要性评分</h3>
              <div className="claim">
                <strong>{activeRow.importanceScore}</strong>
                <span>{activeRow.importanceExplanation}</span>
              </div>
            </div>
            <div className="drawer-section">
              <h3>为什么可能重要</h3>
              <p>{activeRow.whyItMatters}</p>
            </div>
            <div className="drawer-section">
              <h3>风险与未知项</h3>
              <p>{activeRow.risks}</p>
              <p className="mt-2">{activeRow.unknowns}</p>
            </div>
            <SignalEditorialForm key={`editorial-${activeRow.id}`} row={activeRow} />
            <SignalVerificationTaskPanel
              key={`verification-${activeRow.id}`}
              row={activeRow}
            />
            <div className="drawer-section">
              <h3>关联 thesis</h3>
              <div className="cluster">
                {activeRow.thesisTitles.map((title) => (
                  <Badge key={title} tone="ok">
                    {title}
                  </Badge>
                ))}
              </div>
            </div>
            <SignalResearchCardPanel key={`card-${activeRow.id}`} row={activeRow} />
            <SignalReviewForm key={`review-${activeRow.id}`} signalId={activeRow.id} />
            <SignalAuditTrail auditLogs={activeRow.auditLogs} />
          </>
        ) : (
          <div className="panel-body muted">暂无信号。</div>
        )}
      </aside>
    </section>
  );
}

function SignalResearchCardPanel({
  row
}: Readonly<{ row: SignalRow }>): JSX.Element {
  const [state, formAction] = useFormState(
    generateResearchCardAction,
    initialSignalReviewActionState
  );
  const latestCard = row.researchCards[0];
  const canGenerate = row.status === "FORMALLY_CONFIRMED";

  return (
    <div className="drawer-section">
      <h3>研究卡片</h3>
      {latestCard ? (
        <div className="claim">
          <strong>{latestCard.title}</strong>
          <span>
            {latestCard.status} /{" "}
            {new Date(latestCard.createdAt).toLocaleString("zh-CN")}
          </span>
          <a className="btn btn-small" href={`/research-cards/${latestCard.id}`}>
            Open Card
          </a>
        </div>
      ) : null}
      {state.status === "success" ? (
        <div className="form-alert form-alert-success mt-2" role="status">
          {state.message}{" "}
          {state.href ? (
            <a className="text-link" href={state.href}>
              打开卡片
            </a>
          ) : null}
        </div>
      ) : null}
      {state.status === "error" ? (
        <div className="form-alert mt-2" role="alert">
          {state.message}
        </div>
      ) : null}
      <form action={formAction} className="mt-2">
        <input name="signalId" type="hidden" value={row.id} />
        <ResearchCardSubmitButton disabled={!canGenerate} />
      </form>
      {!canGenerate ? (
        <p className="muted mt-2">只有正式确认的 Signal 可以生成研究卡片。</p>
      ) : null}
    </div>
  );
}

function SignalVerificationTaskPanel({
  row
}: Readonly<{ row: SignalRow }>): JSX.Element {
  const [state, formAction] = useFormState(
    generateVerificationTasksAction,
    initialSignalReviewActionState
  );
  const canGenerate = row.evidenceGaps.length > 0;

  return (
    <div className="drawer-section">
      <h3>推荐验证任务</h3>
      {row.verificationTasks.length > 0 ? (
        <div className="task-list">
          {row.verificationTasks.map((task) => (
            <div className="task" key={task}>
              <strong>{task}</strong>
              <span>已在 Verification Queue 跟踪</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="claim">
          <strong>暂无验证任务</strong>
          <span>可根据证据缺口生成核验任务。</span>
        </div>
      )}
      {state.status === "success" ? (
        <div className="form-alert form-alert-success mt-2" role="status">
          {state.message}{" "}
          {state.href ? (
            <a className="text-link" href={state.href}>
              查看队列
            </a>
          ) : null}
        </div>
      ) : null}
      {state.status === "error" ? (
        <div className="form-alert mt-2" role="alert">
          {state.message}
        </div>
      ) : null}
      <form action={formAction} className="mt-2">
        <input name="signalId" type="hidden" value={row.id} />
        <VerificationTaskSubmitButton disabled={!canGenerate} />
      </form>
      {!canGenerate ? (
        <p className="muted mt-2">该 Signal 暂无证据缺口，无需生成验证任务。</p>
      ) : null}
    </div>
  );
}

function SignalEditorialForm({
  row
}: Readonly<{ row: SignalRow }>): JSX.Element {
  const [state, formAction] = useFormState(
    updateSignalEditorialFieldsAction,
    initialSignalReviewActionState
  );

  return (
    <form
      action={formAction}
      className="drawer-section"
      onClick={(event) => event.stopPropagation()}
    >
      <h3>研究字段编辑</h3>
      <input name="signalId" type="hidden" value={row.id} />
      {state.status === "success" ? (
        <div className="form-alert form-alert-success" role="status">
          {state.message}
        </div>
      ) : null}
      {state.status === "error" ? (
        <div className="form-alert" role="alert">
          {state.message}
        </div>
      ) : null}
      <div className="field">
        <label htmlFor={`editorial-summary-${row.id}`}>事实摘要</label>
        <textarea
          defaultValue={row.summary}
          id={`editorial-summary-${row.id}`}
          name="summary"
        />
        <FieldError message={fieldError(state.fieldErrors, "summary")} />
      </div>
      <div className="field mt-2">
        <label htmlFor={`editorial-why-${row.id}`}>分析 / 为什么重要</label>
        <textarea
          defaultValue={row.whyItMatters}
          id={`editorial-why-${row.id}`}
          name="whyItMatters"
        />
        <FieldError message={fieldError(state.fieldErrors, "whyItMatters")} />
      </div>
      <div className="field mt-2">
        <label htmlFor={`editorial-risks-${row.id}`}>风险</label>
        <textarea defaultValue={row.risks} id={`editorial-risks-${row.id}`} name="risks" />
        <FieldError message={fieldError(state.fieldErrors, "risks")} />
      </div>
      <div className="field mt-2">
        <label htmlFor={`editorial-unknowns-${row.id}`}>未知项</label>
        <textarea
          defaultValue={row.unknowns}
          id={`editorial-unknowns-${row.id}`}
          name="unknowns"
        />
        <FieldError message={fieldError(state.fieldErrors, "unknowns")} />
      </div>
      <div className="field mt-2">
        <label htmlFor={`editorial-note-${row.id}`}>编辑备注</label>
        <textarea
          id={`editorial-note-${row.id}`}
          name="note"
          placeholder="说明本次编辑依据，便于后续复盘。"
        />
        <FieldError message={fieldError(state.fieldErrors, "note")} />
      </div>
      <div className="cluster mt-3">
        <EditorialSubmitButton />
      </div>
    </form>
  );
}

function SignalReviewForm({
  signalId
}: Readonly<{ signalId: string }>): JSX.Element {
  const [state, formAction] = useFormState(
    setSignalReviewStatusAction,
    initialSignalReviewActionState
  );

  return (
    <form
      action={formAction}
      className="drawer-section"
      onClick={(event) => event.stopPropagation()}
    >
      <h3>人工审核</h3>
      <input name="signalId" type="hidden" value={signalId} />
      {state.status === "success" ? (
        <div className="form-alert form-alert-success" role="status">
          {state.message}
        </div>
      ) : null}
      {state.status === "error" ? (
        <div className="form-alert" role="alert">
          {state.message}
        </div>
      ) : null}
      <div className="field">
        <label htmlFor={`review-note-${signalId}`}>审核备注</label>
        <textarea
          id={`review-note-${signalId}`}
          name="note"
          placeholder="说明为什么确认、证伪或需要继续交叉验证。备注会写入 AuditLog。"
        />
        <FieldError message={fieldError(state.fieldErrors, "note")} />
      </div>
      <FieldError message={fieldError(state.fieldErrors, "signalId")} />
      <FieldError message={fieldError(state.fieldErrors, "status")} />
      <div className="cluster mt-3">
        {signalReviewStatusOptions.map((option) => (
          <ReviewSubmitButton
            intent={option.intent}
            key={option.status}
            label={option.label}
            value={option.status}
          />
        ))}
      </div>
    </form>
  );
}

function SignalAuditTrail({
  auditLogs
}: Readonly<{ auditLogs: SignalAuditLogRow[] }>): JSX.Element {
  return (
    <div className="drawer-section">
      <h3>审批历史 / Audit Trail</h3>
      {auditLogs.length > 0 ? (
        <div className="audit-list">
          {auditLogs.map((auditLog) => (
            <div className="audit-entry" key={auditLog.id}>
              <div className="audit-meta">
                <strong>{formatAuditAction(auditLog)}</strong>
                <span>{new Date(auditLog.createdAt).toLocaleString("zh-CN")}</span>
              </div>
              {auditLog.editorNote ? <p>{auditLog.editorNote}</p> : null}
              {auditLog.changedFields.length > 0 ? (
                <span className="muted">
                  修改字段：{auditLog.changedFields.join(" / ")}
                </span>
              ) : null}
              {auditLog.sourceDocumentId ? (
                <span className="muted">
                  来源文档：{auditLog.sourceDocumentId}
                  {auditLog.evidenceCount === null
                    ? ""
                    : ` · 证据 ${auditLog.evidenceCount} 条`}
                </span>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <div className="claim">
          <strong>暂无审计记录</strong>
          <span>后续抽取、审批或字段编辑会写入 AuditLog。</span>
        </div>
      )}
    </div>
  );
}

function ReviewSubmitButton({
  intent,
  label,
  value
}: Readonly<{
  intent: "neutral" | "positive" | "negative";
  label: string;
  value: string;
}>): JSX.Element {
  const { pending } = useFormStatus();

  return (
    <button
      className={intent === "positive" ? "btn btn-small btn-primary" : "btn btn-small"}
      disabled={pending}
      name="status"
      type="submit"
      value={value}
    >
      {pending ? "Saving..." : label}
    </button>
  );
}

function EditorialSubmitButton(): JSX.Element {
  const { pending } = useFormStatus();

  return (
    <button className="btn btn-small btn-primary" disabled={pending} type="submit">
      {pending ? "Saving..." : "Save Edits"}
    </button>
  );
}

function ResearchCardSubmitButton({
  disabled
}: Readonly<{ disabled: boolean }>): JSX.Element {
  const { pending } = useFormStatus();

  return (
    <button
      className="btn btn-small btn-primary"
      disabled={disabled || pending}
      type="submit"
    >
      {pending ? "Generating..." : "Generate Card"}
    </button>
  );
}

function VerificationTaskSubmitButton({
  disabled
}: Readonly<{ disabled: boolean }>): JSX.Element {
  const { pending } = useFormStatus();

  return (
    <button
      className="btn btn-small btn-primary"
      disabled={disabled || pending}
      type="submit"
    >
      {pending ? "Generating..." : "Generate Tasks"}
    </button>
  );
}

function formatAuditAction(auditLog: SignalAuditLogRow): string {
  if (auditLog.action === "review_status_update") {
    const beforeLabel = auditLog.beforeStatus
      ? getSignalStatusMeta(auditLog.beforeStatus as SignalStatusCode).label
      : "未知";
    const afterLabel = auditLog.afterStatus
      ? getSignalStatusMeta(auditLog.afterStatus as SignalStatusCode).label
      : "未知";

    return `状态更新：${beforeLabel} → ${afterLabel}`;
  }

  if (auditLog.action === "editorial_fields_update") {
    return "研究字段编辑";
  }

  if (auditLog.action === "candidate_signal_extracted") {
    return "候选信号抽取";
  }

  if (auditLog.action === "verification_tasks_generated") {
    return "验证任务生成";
  }

  return auditLog.action;
}

function fieldError(
  errors: SignalReviewActionState["fieldErrors"],
  field: keyof NonNullable<SignalReviewActionState["fieldErrors"]>
): string | undefined {
  return errors?.[field]?.[0];
}

function FieldError({ message }: Readonly<{ message?: string }>): JSX.Element | null {
  if (!message) return null;

  return <p className="form-error">{message}</p>;
}
