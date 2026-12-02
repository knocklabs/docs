import { SidebarContent, SidebarSection } from "../types";

export const parentSection: SidebarContent = {
  slug: "/use-cases",
  title: "Use cases",
};

// The Use cases tab routes readers by the kind of message they want to send.
// Each section is a hub: its overview explains which Knock building blocks to
// combine, and the pages after it are step-by-step recipes for that pattern.
export const USE_CASES_SIDEBAR: SidebarSection[] = [
  {
    title: "Start here",
    slug: "/use-cases",
    desc: "Find the Knock building blocks for each kind of message you send.",
    pages: [{ slug: "/overview", title: "Overview" }],
    sidebarMenuDefaultOpen: true,
  },
  {
    title: "Transactional",
    slug: "/use-cases/transactional",
    desc: "Password resets, receipts, security alerts, and other messages users expect.",
    pages: [
      { slug: "/overview", title: "Overview" },
      { slug: "/customer-webhooks", title: "Customer-facing webhooks" },
      { slug: "/whatsapp-via-twilio", title: "WhatsApp via Twilio" },
    ],
    sidebarMenuDefaultOpen: true,
  },
  {
    title: "Product notifications",
    slug: "/use-cases/product-notifications",
    desc: "Activity, collaboration, and alerting messages across in-app and out-of-app channels.",
    pages: [
      { slug: "/overview", title: "Overview" },
      { slug: "/alerting", title: "Cross-channel alerting" },
      { slug: "/recurring-digests", title: "Recurring digests" },
      { slug: "/web-push-with-fcm", title: "Web push with FCM" },
    ],
    sidebarMenuDefaultOpen: true,
  },
  {
    title: "Lifecycle",
    slug: "/use-cases/lifecycle",
    desc: "Onboarding, activation, and retention journeys that react to what users do.",
    pages: [
      { slug: "/overview", title: "Overview" },
      {
        slug: "/ab-testing-with-launchdarkly",
        title: "A/B testing with LaunchDarkly",
      },
    ],
    sidebarMenuDefaultOpen: true,
  },
  {
    title: "Promotional",
    slug: "/use-cases/promotional",
    desc: "Launches, newsletters, and announcements sent to an audience.",
    pages: [{ slug: "/overview", title: "Overview" }],
    sidebarMenuDefaultOpen: true,
  },
  {
    title: "In-product",
    slug: "/use-cases/in-product",
    desc: "Banners, modals, onboarding, and paywalls inside your product.",
    pages: [
      { slug: "/overview", title: "Overview" },
      { slug: "/guides-in-vue", title: "Guides in Vue.js" },
    ],
    sidebarMenuDefaultOpen: true,
  },
  {
    title: "Agentic",
    slug: "/use-cases/agentic",
    desc: "Messages written or sent by AI agents, with humans in the loop.",
    pages: [{ slug: "/overview", title: "Overview" }],
    sidebarMenuDefaultOpen: true,
  },
  {
    title: "Migrate to Knock",
    slug: "/use-cases/migrations",
    desc: "Move templates, data, and sending domains into Knock.",
    pages: [
      { slug: "/migrate-from-braze", title: "Migrate from Braze" },
      { slug: "/migrate-from-courier", title: "Migrate from Courier" },
      {
        slug: "/email-templates-with-ai",
        title: "Migrate email templates with AI",
      },
      { slug: "/sender-domain", title: "Migrate your sender domain" },
    ],
  },
];
