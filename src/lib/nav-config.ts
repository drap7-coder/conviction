import { Briefcase, BarChart3, CircleHelp, Target, Home, Info, LogIn, Newspaper, SlidersHorizontal, Users, type LucideIcon } from "lucide-react";

export type NavTone = "teal" | "blue" | "amber" | "rose" | "violet";
export type NavGroup = "daily" | "more" | "about" | "account";

export interface NavPage {
  href: string;
  label: string;
  icon: LucideIcon;
  tone: NavTone;
  group: NavGroup;
  blurb: string;
  /**
   * Daily pages appear on the tab bar by default.
   * Set false to keep a daily page in Menu → Daily only.
   */
  tabBar?: boolean;
}

/** Daily destinations stay on the tab bar. Overflow pages live in Menu. */
export const navPages: NavPage[] = [
  {
    href: "/",
    label: "Home",
    icon: Home,
    tone: "amber",
    group: "daily",
    blurb: "General, Finance and For You.",
  },
  {
    href: "/news",
    label: "News Explorer",
    tabBar: false,
    icon: Newspaper,
    tone: "rose",
    group: "daily",
    blurb: "Browse world and business news and compare sources.",
  },
  {
    href: "/pulse",
    label: "Markets",
    icon: BarChart3,
    tone: "teal",
    group: "daily",
    blurb: "Indexes, sectors, movers and global markets.",
  },
  {
    href: "/crowd",
    label: "Crowd",
    icon: Users,
    tone: "teal",
    group: "more",
    blurb: "Campus competition",
  },
  {
    href: "/portfolio",
    label: "Portfolio",
    icon: Briefcase,
    tone: "blue",
    group: "daily",
    blurb: "Holdings, watchlist and practice portfolios.",
  },
  {
    href: "/retirement",
    label: "Retirement",
    icon: Target,
    tone: "blue",
    group: "daily",
    blurb: "Plan your future and explore your investment mix.",
  },
  {
    href: "/about",
    label: "About",
    icon: Info,
    tone: "blue",
    group: "about",
    blurb: "What IQBulls is.",
  },
  {
    href: "/faq",
    label: "Q&A",
    icon: CircleHelp,
    tone: "violet",
    group: "about",
    blurb: "Common questions about Pulse, Portfolio, and data.",
  },
  {
    href: "/manage",
    label: "Manage",
    icon: SlidersHorizontal,
    tone: "teal",
    group: "account",
    blurb: "Edit your watchlist, portfolio, and community in one place.",
  },
  {
    href: "/signin",
    label: "Sign in",
    icon: LogIn,
    tone: "blue",
    group: "account",
    blurb: "Continue with Google. Your first sign-in creates the account.",
  },
];

/** Tab-bar daily destinations (Home · Markets · Portfolio · Retirement). */
export const primaryNavTabs = navPages.filter(
  (page) => page.group === "daily" && page.tabBar !== false,
);
export const menuNavPages = navPages.filter(
  (page) => page.group !== "daily" || page.tabBar === false,
);

/** Daily tab bar items. New pages go in `menuNavPages` unless they are daily. */
export const navTabs = primaryNavTabs;

export function isNavPathActive(pathname: string, href: string): boolean {
  // `/` must not match every route via startsWith.
  if (href === "/") return pathname === "/" || pathname === "/finance" || pathname === "/for-you";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isOverflowNavPath(pathname: string): boolean {
  return menuNavPages.some((page) => isNavPathActive(pathname, page.href));
}

export const menuGroups: Array<{ id: NavGroup; label: string; pages: NavPage[] }> = (
  [
    { id: "account", label: "Your data", pages: navPages.filter((page) => page.group === "account") },
    {
      id: "daily",
      label: "Daily",
      pages: navPages.filter((page) => page.group === "daily"),
    },
    { id: "more", label: "More", pages: navPages.filter((page) => page.group === "more") },
    { id: "about", label: "About", pages: navPages.filter((page) => page.group === "about") },
  ] satisfies Array<{ id: NavGroup; label: string; pages: NavPage[] }>
).filter((group) => group.pages.length > 0);
