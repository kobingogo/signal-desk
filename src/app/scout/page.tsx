import { AppShell } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { dataOriginLabels } from "@/lib/data-origin";
import { formatOptionalDateTime, formatOptionalShortDate } from "@/lib/dates";
import { getScoutPageData } from "@/lib/page-data";
import { getScoutQueryStatusLabel } from "@/lib/scout/query-management";
import { sourceTypeLabels } from "@/lib/sources/validation";

import {
  dismissRetrievedItemAction,
  runScoutProfileAction,
  saveRetrievedItemAsDocumentAction,
  setScoutQueryEnabledAction
} from "./actions";
import { ScoutProfileForm } from "./scout-profile-form";

export const dynamic = "force-dynamic";

export default async function ScoutPage(): Promise<JSX.Element> {
  const [profiles, retrievedItems] = await getScoutPageData();
  const openItems = retrievedItems.filter((item) => item.triageStatus === "NEW");
  const lastRun = profiles
    .flatMap((profile) => profile.runs)
    .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())[0];

  return (
    <AppShell
      activeHref="/scout"
      actions={
        <Badge tone={openItems.length > 0 ? "warn" : "ok"}>
          {openItems.length} 待处理
        </Badge>
      }
      footerMeta={`${profiles.length} profiles · ${openItems.length} open items`}
      footerTitle="Active Scout"
      title="Active Scout / 主动信号发现"
      subtitle="controlled retrieval, no auto approval"
    >
      <section className="grid-layout cols-4">
        <article className="panel metric">
          <div className="label">Scout Profiles</div>
          <div className="value">{profiles.length}</div>
          <p className="muted">按板块、公司、产业链节点和关键词组织。</p>
        </article>
        <article className="panel metric">
          <div className="label">Retrieved Items</div>
          <div className="value">{retrievedItems.length}</div>
          <p className="muted">检索结果先进入 triage，不会直接变成 signal。</p>
        </article>
        <article className="panel metric">
          <div className="label">待处理</div>
          <div className="value">{openItems.length}</div>
          <p className="muted">可保存为 Document，或标记为噪音。</p>
        </article>
        <article className="panel metric">
          <div className="label">最近运行</div>
          <div className="value">{lastRun?.status ?? "none"}</div>
          <p className="muted">
            {lastRun
              ? formatOptionalDateTime(lastRun.startedAt, "未知", {
                  month: "2-digit",
                  day: "2-digit",
                  hour: "2-digit",
                  minute: "2-digit"
                })
              : "尚未运行"}
          </p>
        </article>
      </section>

      <section className="grid-layout layout-wide mt-3">
        <div className="grid-layout">
          <article className="panel panel-glow">
            <div className="panel-head">
              <h2 className="panel-title">Scout Profiles</h2>
              <span className="panel-note">query plans are editable records</span>
            </div>
            <div className="panel-body task-list">
              {profiles.length > 0 ? (
                profiles.map((profile) => (
                  <div className="task" key={profile.id}>
                    <div className="panel-head compact">
                      <strong>{profile.name}</strong>
                      <Badge tone={profile.enabled ? "ok" : "archive"}>
                        {profile.enabled ? "Enabled" : "Disabled"}
                      </Badge>
                    </div>
                    <span>
                      {profile.sectors.join(" / ")} ·{" "}
                      {profile.industrialChainNodes.join(" / ")}
                    </span>
                    <span>
                      {profile.targetCompanies.length > 0
                        ? profile.targetCompanies.join(" / ")
                        : "未限定公司"}{" "}
                      · {profile.keywords.join(" / ")}
                    </span>
                    <span>
                      {profile.queries.filter((query) => query.enabled).length}/
                      {profile.queries.length} enabled queries · last run{" "}
                      {formatOptionalDateTime(profile.lastRunAt, "never")}
                    </span>
                    <div className="query-list">
                      {profile.queries.map((query) => (
                        <div className="query-row" key={query.id}>
                          <div className="cell-main">
                            <strong>{query.queryText}</strong>
                            <span>
                              {sourceTypeLabels[query.sourceType]} ·{" "}
                              {query.target ?? "未指定 target"}
                            </span>
                          </div>
                          <Badge tone={query.enabled ? "ok" : "archive"}>
                            {getScoutQueryStatusLabel(query.enabled)}
                          </Badge>
                          <form
                            action={setScoutQueryEnabledAction.bind(
                              null,
                              query.id,
                              !query.enabled
                            )}
                          >
                            <button className="btn btn-small" type="submit">
                              {query.enabled ? "Disable" : "Enable"}
                            </button>
                          </form>
                        </div>
                      ))}
                    </div>
                    <form action={runScoutProfileAction.bind(null, profile.id)}>
                      <button
                        className="btn btn-primary"
                        disabled={!profile.enabled}
                        type="submit"
                      >
                        Run Scout
                      </button>
                    </form>
                  </div>
                ))
              ) : (
                <div className="empty-state compact">
                  <strong>还没有 Scout Profile</strong>
                  <span>先创建关注板块、产业链节点和关键词组合。</span>
                </div>
              )}
            </div>
          </article>

          <article className="panel">
            <div className="panel-head">
              <h2 className="panel-title">Retrieved Item Triage</h2>
              <span className="panel-note">latest 50 items</span>
            </div>
            <div className="table-wrap">
              <table className="dense">
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>来源</th>
                    <th>属性</th>
                    <th>相关度</th>
                    <th>状态</th>
                    <th>时间</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {retrievedItems.length > 0 ? (
                    retrievedItems.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <div className="cell-main">
                            <strong>{item.title}</strong>
                            <span>{item.snippet ?? item.url ?? "无摘要"}</span>
                          </div>
                        </td>
                        <td>{item.source?.name ?? "Unknown"}</td>
                        <td>
                          <Badge tone={item.dataOrigin === "REAL" ? "ok" : "archive"}>
                            {dataOriginLabels[item.dataOrigin]}
                          </Badge>
                        </td>
                        <td>{item.relevanceScore}</td>
                        <td>
                          <Badge tone={item.triageStatus === "NEW" ? "warn" : "archive"}>
                            {item.triageStatus}
                          </Badge>
                        </td>
                        <td className="mono">
                          {formatOptionalShortDate(item.retrievedAt)}
                        </td>
                        <td>
                          <div className="cluster">
                            {item.triageStatus === "NEW" ? (
                              <>
                                <form
                                  action={saveRetrievedItemAsDocumentAction.bind(
                                    null,
                                    item.id
                                  )}
                                >
                                  <button className="btn btn-small" type="submit">
                                    Save Document
                                  </button>
                                </form>
                                <form
                                  action={dismissRetrievedItemAction.bind(null, item.id)}
                                >
                                  <button className="btn btn-small" type="submit">
                                    Dismiss
                                  </button>
                                </form>
                              </>
                            ) : item.savedDocumentId ? (
                              <a
                                className="btn btn-small"
                                href={`/documents/${item.savedDocumentId}`}
                              >
                                View Document
                              </a>
                            ) : (
                              <span className="muted">No action</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7}>
                        <div className="empty-state compact">
                          <strong>暂无检索结果</strong>
                          <span>创建 Profile 后点击 Run Scout。</span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </article>
        </div>

        <aside className="grid-layout drawer">
          <article className="panel">
            <div className="panel-head">
              <h2 className="panel-title">Create Scout</h2>
              <span className="panel-note">manual-first active retrieval</span>
            </div>
            <div className="panel-body">
              <ScoutProfileForm />
            </div>
          </article>

          <article className="panel">
            <div className="panel-head">
              <h2 className="panel-title">运行边界</h2>
            </div>
            <div className="panel-body claim-list">
              <div className="claim">
                <strong>只做检索</strong>
                <span>Scout 只产生 Retrieved Items，不会自动审批、生成结论或发布。</span>
              </div>
              <div className="claim">
                <strong>先保存为 Document</strong>
                <span>只有进入 Document 的内容才能走 evidence extraction。</span>
              </div>
              <div className="claim">
                <strong>保留噪音</strong>
                <span>Dismissed 和 Duplicate 状态用于复盘来源质量。</span>
              </div>
            </div>
          </article>
        </aside>
      </section>
    </AppShell>
  );
}
