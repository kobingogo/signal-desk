import Link from "next/link";

import { navigationItems } from "@/lib/navigation";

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

        <nav aria-label="Primary" className="nav">
          {navigationItems.map((item) => {
            const isActive =
              item.href === activeHref ||
              (item.href !== "/" && activeHref.startsWith(item.href));

            return (
              <Link
                className={isActive ? "active" : undefined}
                href={item.href}
                key={item.href}
              >
                <span className="icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
                {item.count === undefined ? null : (
                  <span className="nav-count">{item.count}</span>
                )}
              </Link>
            );
          })}
        </nav>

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
