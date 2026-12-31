// The top-level sections of the docs. The desktop header renders these as
// tabs, and the mobile menu renders them as a dropdown.
export type NavTab = {
  value: string;
  label: string;
  href: string;
  // Generated reference pages are outside the Next.js router, so they load
  // with a full page navigation.
  fullPageLoad?: boolean;
  children?: NavTab[];
};

export const REFERENCE_LINKS: Array<NavTab & { prefix: string }> = [
  {
    value: "api-reference",
    prefix: "/api-reference",
    href: "/api-reference/overview",
    label: "API reference",
    fullPageLoad: true,
  },
  {
    value: "mapi-reference",
    prefix: "/mapi-reference",
    href: "/mapi-reference/overview",
    label: "Management API",
    fullPageLoad: true,
  },
  {
    value: "cli-reference",
    prefix: "/cli",
    href: "/cli/overview",
    label: "CLI",
    fullPageLoad: true,
  },
];

export const NAV_TABS: NavTab[] = [
  {
    value: "platform",
    label: "Product",
    href: "/getting-started/what-is-knock",
  },
  { value: "use-cases", label: "Use cases", href: "/use-cases/overview" },
  {
    value: "integrations",
    label: "Integrations",
    href: "/integrations/overview",
  },
  { value: "in-app-ui", label: "In-app UI", href: "/in-app-ui/overview" },
  {
    value: "developer-tools",
    label: "Developers",
    href: "/developer-tools/overview",
  },
  {
    value: "reference",
    label: "Reference",
    href: "/api-reference/overview",
    fullPageLoad: true,
    children: REFERENCE_LINKS,
  },
];

const TAB_ROUTES: Array<{ prefix: string; tab: string }> = [
  { prefix: "/in-app-ui", tab: "in-app-ui" },
  { prefix: "/developer-tools", tab: "developer-tools" },
  { prefix: "/api-reference", tab: "reference" },
  { prefix: "/mapi-reference", tab: "reference" },
  { prefix: "/cli", tab: "reference" },
  { prefix: "/use-cases", tab: "use-cases" },
  { prefix: "/integrations", tab: "integrations" },
];

export function selectedTab(pathname: string): string {
  const match = TAB_ROUTES.find((route) => pathname.startsWith(route.prefix));
  return match?.tab ?? "platform";
}

export function selectedReferenceLink(pathname: string) {
  return REFERENCE_LINKS.find((link) => pathname.startsWith(link.prefix));
}
