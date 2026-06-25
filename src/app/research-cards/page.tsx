import { AppShell } from "@/components/app-shell/app-shell";
import { formatOptionalDateTime } from "@/lib/dates";
import { getResearchCardsPageData } from "@/lib/page-data";

export const dynamic = "force-dynamic";

export default async function ResearchCardsPage(): Promise<JSX.Element> {
  const cards = await getResearchCardsPageData();

  return (
    <AppShell
      activeHref="/research-cards"
      footerMeta={`${cards.length} drafts`}
      footerTitle="Research Cards"
      title="Research Cards / 研究卡片"
      subtitle="drafts, evidence, markdown preview"
    >
      <section className="grid-layout layout-wide">
        <article className="panel panel-glow">
          <div className="panel-head">
            <h2 className="panel-title">卡片草稿</h2>
            <span className="panel-note">from confirmed signals</span>
          </div>
          <div className="table-wrap">
            <table className="dense">
              <thead>
                <tr>
                  <th>标题</th>
                  <th>状态</th>
                  <th>Signal</th>
                  <th>证据强度</th>
                  <th>创建时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {cards.map((card) => (
                  <tr key={card.id}>
                    <td>
                      <div className="cell-main">
                        <strong>{card.title}</strong>
                        <span>{card.whatChanged}</span>
                      </div>
                    </td>
                    <td>{card.status}</td>
                    <td>{card.signal.title}</td>
                    <td>{card.evidenceStrength}</td>
                    <td>{formatOptionalDateTime(card.createdAt)}</td>
                    <td>
                      <a className="btn btn-small" href={`/research-cards/${card.id}`}>
                        Open
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </AppShell>
  );
}
