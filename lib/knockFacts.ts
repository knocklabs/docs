/**
 * What Knock is and what it costs to start. The docs home, the quick starts,
 * and llms.txt all state these, because agents often read only one page.
 * The quick start pages repeat the text in MDX, and
 * `scripts/testMarkdownRouting.cjs` checks that it matches. Prices come from
 * https://knock.app/pricing. Prices are also written out on the plans page
 * (content/manage-your-account/knock-plans.mdx), the features page
 * (content/getting-started/knocks-features.mdx), and the workflows, broadcasts,
 * audiences, and guides pages in content/concepts. Update them together.
 */
export const KNOCK_SUMMARY =
  "Knock is agentic customer engagement infrastructure. Use it to send lifecycle and transactional messaging across email, in-app, push, SMS, and chat.";

export const FREE_PLAN_SUMMARY =
  "The Free plan costs $0 a month with no credit card required, and includes 10,000 messages, 500 guide recipients, and 500 agent credits a month.";

export const PRICING_URL = "https://knock.app/pricing";

/**
 * The products that the docs home and llms.txt both list. Each description
 * says when to use the product, so a reader can choose from the list alone.
 */
export const PRODUCT_OVERVIEWS = [
  {
    title: "Workflows",
    href: "/concepts/workflows",
    description:
      "Automated, cross-channel messages that start when something happens for a user. Use them for notifications and lifecycle journeys.",
  },
  {
    title: "Broadcasts",
    href: "/concepts/broadcasts",
    description:
      "One-time messages to many users. Use them for announcements, campaigns, and newsletters.",
  },
  {
    title: "Guides",
    href: "/concepts/guides",
    description:
      "Messages inside your product's UI. Use them for banners, modals, paywalls, and feature announcements.",
  },
  {
    title: "Audiences",
    href: "/concepts/audiences",
    description:
      "User segments. Use them to trigger workflows, send broadcasts, and choose who sees a guide.",
  },
] as const;
