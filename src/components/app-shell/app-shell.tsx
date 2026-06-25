import Link from "next/link";

import { NavigationMenu } from "./navigation-menu";

type AppShellProps = Readonly<{
  activeHref: string;
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  footerTitle?: string;
  footerMeta?: string;
  children: React.ReactNode;
}>;

export function AppShell({
  activeHref,
  title,
  subtitle,
  actions,
  footerTitle = "Source pulse",
  footerMeta = "demo data · local",
  children
}: AppShellProps): JSX.Element {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href="/">
          <div className="mark">SD</div>
          <div className="brand-copy">
            <div className="brand-title">SignalDesk</div>
            <div className="brand-sub">A-share signal OS</div>
          </div>
        </Link>

        <NavigationMenu activeHref={activeHref} />

        <div className="side-footer">
          <strong>{footerTitle}</strong>
          <div className="signal-line" />
          <p className="mono muted">{footerMeta}</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="crumb">
            <h1>{title}</h1>
            <span>{subtitle}</span>
          </div>
          {actions ? <div className="top-actions">{actions}</div> : null}
        </header>
        {children}
      </main>
    </div>
  );
}
