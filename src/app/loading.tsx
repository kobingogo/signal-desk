import { AppShell } from "@/components/app-shell/app-shell";

export default function Loading(): JSX.Element {
  return (
    <AppShell
      activeHref=""
      footerMeta="loading workspace data"
      footerTitle="Navigation"
      title="Loading / 正在加载"
      subtitle="fetching latest evidence workspace"
    >
      <section className="grid-layout cols-4">
        {["Sources", "Documents", "Signals", "Verification"].map((label) => (
          <article className="panel metric skeleton-panel" key={label}>
            <div className="label">{label}</div>
            <div className="skeleton-line skeleton-short" />
            <div className="skeleton-line" />
          </article>
        ))}
      </section>
      <section className="grid-layout layout-wide mt-3">
        <article className="panel panel-glow">
          <div className="panel-head">
            <h2 className="panel-title">Loading workspace</h2>
            <span className="panel-note">Supabase query in progress</span>
          </div>
          <div className="panel-body">
            <div className="skeleton-line" />
            <div className="skeleton-line" />
            <div className="skeleton-line skeleton-mid" />
          </div>
        </article>
      </section>
    </AppShell>
  );
}
