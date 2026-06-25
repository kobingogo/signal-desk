export type NavigationCountKey =
  | "dashboard"
  | "scout"
  | "signals"
  | "documents"
  | "verification"
  | "researchCards"
  | "digest"
  | "sources";

export type NavigationCounts = Partial<Record<NavigationCountKey, number>>;

export type NavigationItem = {
  href: string;
  label: string;
  icon: string;
  countKey?: NavigationCountKey;
  count?: number;
};

const baseNavigationItems: NavigationItem[] = [
  { href: "/", label: "Dashboard", icon: "⌁", countKey: "dashboard" },
  { href: "/scout", label: "Active Scout", icon: "⌕", countKey: "scout" },
  { href: "/signals", label: "Signal Inbox", icon: "▤", countKey: "signals" },
  { href: "/documents", label: "Documents", icon: "▧", countKey: "documents" },
  {
    href: "/verification",
    label: "Verification",
    icon: "☑",
    countKey: "verification"
  },
  {
    href: "/research-cards",
    label: "Research Cards",
    icon: "▱",
    countKey: "researchCards"
  },
  { href: "/digest", label: "Digest", icon: "≋", countKey: "digest" },
  { href: "/sources", label: "Sources", icon: "⌘", countKey: "sources" }
];

export const navigationItems = buildNavigationItems();

export function buildNavigationItems(
  counts: NavigationCounts = {}
): NavigationItem[] {
  return baseNavigationItems.map((item) => ({
    ...item,
    count: item.countKey === undefined ? undefined : counts[item.countKey]
  }));
}

export function normalizeNavigationCounts(input: unknown): NavigationCounts {
  if (typeof input !== "object" || input === null) {
    return {};
  }

  const counts: NavigationCounts = {};
  for (const item of baseNavigationItems) {
    if (item.countKey === undefined) {
      continue;
    }

    const rawValue = (input as Record<string, unknown>)[item.countKey];
    if (typeof rawValue === "number" && Number.isFinite(rawValue)) {
      counts[item.countKey] = Math.max(0, Math.trunc(rawValue));
    }
  }

  return counts;
}
