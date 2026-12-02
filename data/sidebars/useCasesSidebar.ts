import { SidebarContent, SidebarSection } from "../types";

export const parentSection: SidebarContent = {
  slug: "/use-cases",
  title: "Use cases",
};

// The Use cases tab routes readers by the kind of message they want to send.
// Each hub explains which Knock building blocks to combine and links to the
// Platform pages for the details. Tutorials live here as recipes, grouped by
// what they help a reader do.
export const USE_CASES_SIDEBAR: SidebarSection[] = [
  {
    title: "By message type",
    slug: "/use-cases",
    desc: "Find the Knock building blocks for each kind of message you send.",
    pages: [
      { slug: "/overview", title: "Overview" },
      { slug: "/transactional", title: "Transactional messaging" },
      { slug: "/product-notifications", title: "Product notifications" },
      { slug: "/lifecycle", title: "Lifecycle messaging" },
      { slug: "/promotional", title: "Promotional messaging" },
      { slug: "/in-product", title: "In-product messaging" },
      { slug: "/agentic", title: "Agentic messaging" },
    ],
    sidebarMenuDefaultOpen: true,
  },
  {
    title: "Recipes",
    slug: "/tutorials",
    desc: "Step-by-step tutorials for common messaging patterns.",
    pages: [
      { slug: "/alerting", title: "Alerting" },
      { slug: "/building-recurring-digests", title: "Recurring digests" },
      { slug: "/customer-webhooks", title: "Customer-facing webhooks" },
      {
        slug: "/launchdarkly-knock",
        title: "A/B test messaging with LaunchDarkly",
      },
      {
        slug: "/sending-web-push-notifications-with-fcm",
        title: "Send web push with FCM",
      },
      {
        slug: "/sending-whatsapp-messages-via-twilio",
        title: "WhatsApp via Twilio",
      },
      { slug: "/guides-in-vue", title: "Guides in Vue.js" },
    ],
    sidebarMenuDefaultOpen: true,
  },
  {
    title: "Implementing Knock",
    slug: "/tutorials",
    desc: "Plan your implementation, model your data, and ship from CI/CD.",
    pages: [
      { slug: "/overview", title: "Overview" },
      { slug: "/implementation-guide", title: "Implementation guide" },
      {
        slug: "/modeling-users-objects-and-tenants",
        title: "Modeling users, objects, and tenants",
      },
      { slug: "/integrating-into-cicd", title: "Integrating into CI/CD" },
    ],
  },
  {
    title: "Migrations",
    slug: "/tutorials",
    desc: "Move templates, data, and sending domains into Knock.",
    pages: [
      { slug: "/migrate-from-braze", title: "Migrate from Braze" },
      { slug: "/migrate-from-courier", title: "Migrate from Courier" },
      {
        slug: "/migrate-email-with-ai-agent",
        title: "Email template migration",
      },
      { slug: "/sender-domain-migration", title: "Sender domain migration" },
    ],
  },
];
