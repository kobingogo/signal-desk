import { notFound } from "next/navigation";

import { AppShell } from "@/components/app-shell/app-shell";
import { prisma } from "@/lib/db";

import { updateSourceAction } from "../../actions";
import { SourceForm } from "../../source-form";

type EditSourcePageProps = Readonly<{
  params: {
    sourceId: string;
  };
}>;

export const dynamic = "force-dynamic";

export default async function EditSourcePage({
  params
}: EditSourcePageProps): Promise<JSX.Element> {
  const source = await prisma.source.findUnique({
    where: {
      id: params.sourceId
    }
  });

  if (!source) notFound();

  const action = updateSourceAction.bind(null, source.id);

  return (
    <AppShell
      activeHref="/sources"
      actions={
        <a className="btn btn-ghost" href="/sources">
          Back to Sources
        </a>
      }
      footerMeta={source.enabled ? "enabled" : "disabled"}
      footerTitle="Edit source"
      title="Edit Source / 编辑公开来源"
      subtitle={source.name}
    >
      <section className="grid-layout layout-wide">
        <article className="panel panel-glow">
          <div className="panel-head">
            <h2 className="panel-title">来源表单</h2>
            <span className="panel-note">all changes keep source identity</span>
          </div>
          <div className="panel-body">
            <SourceForm
              action={action}
              initialValues={{
                name: source.name,
                url: source.url,
                type: source.type,
                dataOrigin: source.dataOrigin,
                credibilityScore: source.credibilityScore,
                syncStatus: source.syncStatus,
                enabled: source.enabled,
                coverageSectors: source.coverageSectors,
                coverageTags: source.coverageTags,
                primaryUse: source.primaryUse ?? undefined
              }}
              submitLabel="Save Source"
            />
          </div>
        </article>

        <aside className="panel">
          <div className="panel-head">
            <h2 className="panel-title">审计提示</h2>
          </div>
          <div className="panel-body claim-list">
            <div className="claim">
              <strong>不要追溯改写证据</strong>
              <span>修改来源元数据不会改变已保存 document、evidence 和 signal 的原始记录。</span>
            </div>
            <div className="claim">
              <strong>停用来源</strong>
              <span>停用后同步状态会标记为 DISABLED，历史线索仍可复盘。</span>
            </div>
          </div>
        </aside>
      </section>
    </AppShell>
  );
}
