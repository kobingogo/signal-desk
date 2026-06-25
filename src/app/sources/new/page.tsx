import { AppShell } from "@/components/app-shell/app-shell";

import { createSourceAction } from "../actions";
import { SourceForm } from "../source-form";

export default function NewSourcePage(): JSX.Element {
  return (
    <AppShell
      activeHref="/sources"
      actions={
        <a className="btn btn-ghost" href="/sources">
          Back to Sources
        </a>
      }
      footerMeta="Zod validation · no secrets"
      footerTitle="Create source"
      title="New Source / 新增公开来源"
      subtitle="register source before ingestion or scout retrieval"
    >
      <section className="grid-layout layout-wide">
        <article className="panel panel-glow">
          <div className="panel-head">
            <h2 className="panel-title">来源表单</h2>
            <span className="panel-note">source registry</span>
          </div>
          <div className="panel-body">
            <SourceForm
              action={createSourceAction}
              initialValues={{
                type: "RSS",
                dataOrigin: "REAL",
                syncStatus: "ACTIVE",
                enabled: true,
                credibilityScore: 60
              }}
              submitLabel="Create Source"
            />
          </div>
        </article>

        <aside className="panel">
          <div className="panel-head">
            <h2 className="panel-title">录入原则</h2>
          </div>
          <div className="panel-body claim-list">
            <div className="claim">
              <strong>先评价 source</strong>
              <span>来源可信度描述渠道质量，不直接等同于单条 signal 的证据强度。</span>
            </div>
            <div className="claim">
              <strong>覆盖板块要明确</strong>
              <span>后台主动检索会根据板块、标签和来源类型组合查询。</span>
            </div>
            <div className="claim">
              <strong>弱来源可保留</strong>
              <span>低可信来源只能进入候选线索，不可绕过人工验证。</span>
            </div>
          </div>
        </aside>
      </section>
    </AppShell>
  );
}
