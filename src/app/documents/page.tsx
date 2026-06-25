import { AppShell } from "@/components/app-shell/app-shell";
import { Badge } from "@/components/ui/badge";
import { dataOriginLabels, filterByDataOrigin } from "@/lib/data-origin";
import { formatOptionalDateTime, formatOptionalShortDate } from "@/lib/dates";
import { getDocumentsPageData } from "@/lib/page-data";

type DocumentsPageProps = Readonly<{
  searchParams?: {
    sourceId?: string;
    dataOrigin?: string;
  };
}>;

export const dynamic = "force-dynamic";

export default async function DocumentsPage({
  searchParams
}: DocumentsPageProps): Promise<JSX.Element> {
  const selectedSourceId = searchParams?.sourceId ?? "";
  const selectedDataOrigin = searchParams?.dataOrigin ?? "";

  try {
    const [sources, documents] = await getDocumentsPageData(selectedSourceId);
    const visibleDocuments = filterByDataOrigin(documents, selectedDataOrigin);

    const pendingCount = visibleDocuments.filter(
      (document) => document.ingestionStatus === "stored"
    ).length;
    const failedCount = visibleDocuments.filter((document) =>
      document.ingestionStatus.toLowerCase().includes("failed")
    ).length;

    return (
      <AppShell
        activeHref="/documents"
        actions={
          <>
            <a className="btn btn-ghost" href="/sources">
              Manage Sources
            </a>
            <a className="btn btn-primary" href="/documents/new">
              Add Document
            </a>
          </>
        }
        footerMeta={`${visibleDocuments.length} documents · ${pendingCount} stored`}
        footerTitle="Document store"
        title="Documents / 原始文档库"
        subtitle="stored source text for evidence extraction"
      >
        <section className="grid-layout cols-4">
          <article className="panel metric">
            <div className="label">已入库文档</div>
            <div className="value">{visibleDocuments.length}</div>
            <p className="muted">来自启用来源的 RSS item 或简单 HTML 页面。</p>
          </article>
          <article className="panel metric">
            <div className="label">来源数量</div>
            <div className="value">{sources.length}</div>
            <p className="muted">筛选只改变视图，不改变原始文档。</p>
          </article>
          <article className="panel metric">
            <div className="label">待提取</div>
            <div className="value">{pendingCount}</div>
            <p className="muted">后续 extraction 脚本会处理 stored 文档。</p>
          </article>
          <article className="panel metric">
            <div className="label">失败记录</div>
            <div className="value">{failedCount}</div>
            <p className="muted">失败原因保留在 ingestionError。</p>
          </article>
        </section>

        <section className="grid-layout layout-wide mt-3">
          <article className="panel panel-glow">
            <div className="panel-head">
              <h2 className="panel-title">文档列表</h2>
              <span className="panel-note">latest 100 documents</span>
            </div>

            <form className="filters filters-compact" action="/documents">
              <div className="field">
                <label htmlFor="sourceId">来源筛选</label>
                <select id="sourceId" name="sourceId" defaultValue={selectedSourceId}>
                  <option value="">All sources</option>
                  {sources.map((source) => (
                    <option key={source.id} value={source.id}>
                      {source.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="dataOrigin">数据属性</label>
                <select
                  defaultValue={selectedDataOrigin}
                  id="dataOrigin"
                  name="dataOrigin"
                >
                  <option value="">All data</option>
                  {Object.entries(dataOriginLabels).map(([origin, label]) => (
                    <option key={origin} value={origin}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>操作</label>
                <button className="btn" type="submit">
                  Apply Filter
                </button>
              </div>
            </form>

            <div className="table-wrap">
              <table className="dense">
                <thead>
                  <tr>
                    <th>文档</th>
                    <th>数据属性</th>
                    <th>来源</th>
                    <th>发布时间</th>
                    <th>抓取时间</th>
                    <th>状态</th>
                    <th>Hash</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleDocuments.length > 0 ? (
                    visibleDocuments.map((document) => (
                      <tr key={document.id}>
                        <td>
                          <div className="cell-main">
                            <strong>{document.title}</strong>
                            <span>{document.url ?? "无来源 URL"}</span>
                          </div>
                        </td>
                        <td>
                          <Badge
                            tone={document.dataOrigin === "REAL" ? "ok" : "archive"}
                          >
                            {dataOriginLabels[document.dataOrigin]}
                          </Badge>
                        </td>
                        <td>{document.source?.name ?? "Manual"}</td>
                        <td className="mono">
                          {formatOptionalShortDate(document.publishedAt)}
                        </td>
                        <td className="mono">
                          {formatOptionalDateTime(document.fetchedAt, "未知", {
                            month: "2-digit",
                            day: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </td>
                        <td>
                          <Badge tone="new">{document.ingestionStatus}</Badge>
                        </td>
                        <td className="mono">{document.contentHash.slice(0, 10)}</td>
                        <td>
                          <a className="btn btn-small" href={`/documents/${document.id}`}>
                            View
                          </a>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={8}>
                        <div className="empty-state">
                          <strong>暂无文档</strong>
                          <span>配置 Supabase 后运行 `npm run crawl:once` 入库文档。</span>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </article>

          <aside className="panel">
            <div className="panel-head">
              <h2 className="panel-title">入库规则</h2>
            </div>
            <div className="panel-body claim-list">
              <div className="claim">
                <strong>原文优先</strong>
                <span>document 保存清洗后的原始文本，后续 evidence 必须从这里引用。</span>
              </div>
              <div className="claim">
                <strong>先去重再提取</strong>
                <span>URL 与 content hash 任一命中都会跳过，避免重复 signal。</span>
              </div>
              <div className="claim">
                <strong>失败不扩散</strong>
                <span>单个来源失败只影响该来源，不阻断整轮 ingestion。</span>
              </div>
            </div>
          </aside>
        </section>
      </AppShell>
    );
  } catch {
    return (
      <AppShell
        activeHref="/documents"
        footerMeta="database unavailable"
        footerTitle="Document store"
        title="Documents / 原始文档库"
        subtitle="stored source text for evidence extraction"
      >
        <article className="panel">
          <div className="panel-head">
            <h2 className="panel-title">文档加载失败</h2>
            <Badge tone="danger">DB Error</Badge>
          </div>
          <div className="panel-body">
            <p className="muted">
              请确认 Supabase 环境变量和 Prisma migration 已配置完成。
            </p>
          </div>
        </article>
      </AppShell>
    );
  }
}
