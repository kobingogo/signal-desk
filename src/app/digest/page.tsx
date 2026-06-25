import { AppShell } from "@/components/app-shell/app-shell";
import { formatOptionalDateTime } from "@/lib/dates";
import { getDigestPageData } from "@/lib/page-data";

import { DigestExportForm } from "./digest-export-form";

export const dynamic = "force-dynamic";

export default async function DigestPage(): Promise<JSX.Element> {
  const [readyCards, digestExports] = await getDigestPageData();
  const defaultDateTo = new Date();
  const defaultDateFrom = new Date(defaultDateTo);
  defaultDateFrom.setDate(defaultDateTo.getDate() - 7);

  return (
    <AppShell
      activeHref="/digest"
      footerMeta={`${readyCards.length} ready cards`}
      footerTitle="Digest Export"
      title="Digest / 周报导出"
      subtitle="select ready cards, generate markdown, copy manually"
    >
      <DigestExportForm
        defaultDateFrom={toDateInputValue(defaultDateFrom)}
        defaultDateTo={toDateInputValue(defaultDateTo)}
        readyCards={readyCards}
      />

      <section className="grid-layout layout-wide mt-3">
        <article className="panel">
          <div className="panel-head">
            <h2 className="panel-title">最近导出</h2>
            <span className="panel-note">saved Markdown digest records</span>
          </div>
          {digestExports.length > 0 ? (
            <div className="table-wrap">
              <table className="dense">
                <thead>
                  <tr>
                    <th>标题</th>
                    <th>日期范围</th>
                    <th>创建时间</th>
                    <th>长度</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {digestExports.map((digestExport) => (
                    <tr key={digestExport.id}>
                      <td>{digestExport.title}</td>
                      <td>
                        {formatOptionalDateTime(digestExport.dateFrom)} -{" "}
                        {formatOptionalDateTime(digestExport.dateTo)}
                      </td>
                      <td>{formatOptionalDateTime(digestExport.createdAt)}</td>
                      <td>{digestExport.body.length} chars</td>
                      <td>
                        <a className="btn btn-small" href={`/digest/${digestExport.id}`}>
                          View
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="panel-body muted">暂无导出记录。</div>
          )}
        </article>
      </section>
    </AppShell>
  );
}

function toDateInputValue(value: Date): string {
  return value.toISOString().slice(0, 10);
}
