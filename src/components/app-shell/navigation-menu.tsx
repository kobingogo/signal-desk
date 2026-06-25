"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  buildNavigationItems,
  normalizeNavigationCounts,
  type NavigationCounts
} from "@/lib/navigation";

type NavigationMenuProps = Readonly<{
  activeHref: string;
}>;

export function NavigationMenu({
  activeHref
}: NavigationMenuProps): JSX.Element {
  const [counts, setCounts] = useState<NavigationCounts>({});

  useEffect(() => {
    const controller = new AbortController();

    async function loadCounts(): Promise<void> {
      try {
        const response = await fetch("/api/navigation-counts", {
          cache: "no-store",
          signal: controller.signal
        });

        if (!response.ok) {
          return;
        }

        setCounts(normalizeNavigationCounts(await response.json()));
      } catch (error) {
        if (!controller.signal.aborted) {
          console.warn("Failed to load navigation counts.", error);
        }
      }
    }

    void loadCounts();

    return () => {
      controller.abort();
    };
  }, []);

  return (
    <nav aria-label="Primary" className="nav">
      {buildNavigationItems(counts).map((item) => {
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
  );
}
