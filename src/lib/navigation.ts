export type NavigationItem = {
  href: string;
  label: string;
  icon: string;
  count?: number;
};

export const navigationItems: NavigationItem[] = [
  { href: "/", label: "Dashboard", icon: "⌁", count: 34 },
  { href: "/scout", label: "Active Scout", icon: "⌕", count: 4 },
  { href: "/signals", label: "Signal Inbox", icon: "▤", count: 128 },
  { href: "/documents", label: "Documents", icon: "▧", count: 54 },
  { href: "/watchlist", label: "Watchlist", icon: "◇", count: 19 },
  { href: "/theses/demo", label: "Thesis", icon: "◎", count: 12 },
  { href: "/verification", label: "Verification", icon: "☑", count: 27 },
  { href: "/research-cards/demo", label: "Research Cards", icon: "▱", count: 46 },
  { href: "/digest", label: "Digest", icon: "≋", count: 8 },
  { href: "/sources", label: "Sources", icon: "⌘", count: 62 }
];
