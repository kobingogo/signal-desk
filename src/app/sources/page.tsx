import { AppShell } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/db";
import type { BadgeTone } from "@/lib/domain/status";

export const dynamic = "force-dynamic";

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

function syncTone(syncStatus: string): BadgeTone {
  if (syncStatus === "ACTIVE") return "ok";
  if (syncStatus === "SYNCING") return "new";
  if (syncStatus === "DELAYED") return "warn";
  if (syncStatus === "FAILED") return "danger";
  return "archive";
}

function syncLabel(syncStatus: string): string {
  const labels: Record<string, string> = {
    ACTIVE: "已同步",
    SYNCING: "同步中",
    DELAYED: "延迟",
    FAILED: "失败",
    DISABLED: "停用"
  };

  return labels[syncStatus] ?? syncStatus;
}

function scoreTone(score: number): BadgeTone {
  if (score >= 70) return "ok";
  if (score >= 45) return "warn";
  return "danger";
}

export default async function SourcesPage(): Promise<JSX.Element> {
  const sources = await prisma.source.findMany({
    orderBy: [{ credibilityScore: "desc" }]
  });

  const highCredibilityCount = sources.filter(
    (source) => source.credibilityScore >= 70
  ).length;
  const syncIssueCount = sources.filter((source) =>
    ["DELAYED", "FAILED"].includes(source.syncStatus)
  ).length;
  const sectors = Array.from(
    new Set(sources.flatMap((source) => source.coverageSectors))
  );

  return (
    <AppShell
      activeHref="/sources"
      actions={
        <>
          <Badge tone={syncIssueCount > 0 ? "warn" : "ok"}>
            {syncIssueCount > 0 ? "有同步异常" : "来源健康"}
          </Badge>
          <button className="btn btn-primary" type="button">
            Sync Sources
          </button>
        </>
      }
      footerMeta={`${sources.length} sources · ${syncIssueCount} issues`}
      footerTitle="Source sync"
      title="Sources / 公开来源管理"
      subtitle="public sources, credibility, coverage, sync state"
    >
      <section className="grid-layout cols-4">
        <article className="panel metric">
          <div className="label">公开来源</div>
          <div className="value">{sources.length}</div>
          <p className="muted">公告、互动平台、政府公示、招投标、招聘和社区。</p>
        </article>
        <article className="panel metric">
          <div className="label">高可信来源</div>
          <div className="value">{highCredibilityCount}</div>
          <p className="muted">可追溯、结构化、历史偏差较低的来源。</p>
        </article>
        <article className="panel metric">
          <div className="label">同步异常</div>
          <div className="value">{syncIssueCount}</div>
          <p className="muted">主要来自地方公示页结构变化和社区限制。</p>
        </article>
        <article className="panel metric">
          <div className="label">覆盖板块</div>
          <div className="value">{sectors.length}</div>
          <p className="muted">{sectors.join("、")}</p>
        </article>
      </section>

      <section className="grid-layout layout-wide mt-3">
        <div className="grid-layout">
          <article className="panel panel-glow">
            <div className="panel-head">
              <h2 className="panel-title">来源注册表</h2>
              <span className="panel-note">
                来源可信度只评价 source，不评价 signal 证据链
              </span>
            </div>
            <div className="table-wrap">
              <table className="dense">
                <thead>
                  <tr>
                    <th>来源</th>
                    <th>类型</th>
                    <th>来源可信度</th>
                    <th>覆盖板块</th>
                    <th>最近同步</th>
                    <th>状态</th>
                    <th>主要用途</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {sources.map((source) => (
                    <tr key={source.id}>
                      <td>
                        <div className="cell-main">
                          <strong>{source.name}</strong>
                          <span>{source.url}</span>
                        </div>
                      </td>
                      <td>{formatSourceType(source.type)}</td>
                      <td>
                        <Badge tone={scoreTone(source.credibilityScore)}>
                          {source.credibilityScore}
                        </Badge>
                      </td>
                      <td>{source.coverageSectors.join(" / ")}</td>
                      <td className="mono">
                        {source.lastSyncedAt
                          ? source.lastSyncedAt.toLocaleString("zh-CN", {
                              hour: "2-digit",
                              minute: "2-digit"
                            })
                          : "未同步"}
                      </td>
                      <td>
                        <Badge tone={syncTone(source.syncStatus)}>
                          {syncLabel(source.syncStatus)}
                        </Badge>
                      </td>
                      <td>{source.primaryUse ?? "待配置"}</td>
                      <td>
                        <button className="btn btn-small" type="button">
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="panel">
            <div className="panel-head">
              <h2 className="panel-title">覆盖与同步健康度</h2>
              <span className="panel-note">source operations</span>
            </div>
            <div className="panel-body source-health">
              {sectors.map((sector) => {
                const sectorSources = sources.filter((source) =>
                  source.coverageSectors.includes(sector)
                );
                const averageScore = Math.round(
                  sectorSources.reduce(
                    (sum, source) => sum + source.credibilityScore,
                    0
                  ) / Math.max(sectorSources.length, 1)
                );

                return (
                  <div className="source-card" key={sector}>
                    <strong>{sector}</strong>
                    <div className="bar">
                      <span style={{ width: `${averageScore}%` }} />
                    </div>
                    <span className="muted">
                      {sectorSources.length} sources · avg {averageScore}
                    </span>
                  </div>
                );
              })}
            </div>
          </article>
        </div>

        <aside className="grid-layout drawer">
          <article className="panel">
            <div className="panel-head">
              <h2 className="panel-title">来源可信度规则</h2>
              <span className="panel-note">separate from evidence strength</span>
            </div>
            <div className="panel-body claim-list">
              <div className="claim">
                <strong>来源可信度</strong>
                <span>评价来源历史准确性、可追溯性、结构化程度、同步稳定性和是否保留原文。</span>
              </div>
              <div className="claim">
                <strong>证据强度</strong>
                <span>评价某条 signal 是否被多个独立来源补强，以及引用链是否闭环。</span>
              </div>
              <div className="claim">
                <strong>低可信来源用途</strong>
                <span>可用于发现候选线索，但必须进入 Verification Queue 后才能影响研究假设。</span>
              </div>
            </div>
          </article>
        </aside>
      </section>
    </AppShell>
  );
}
