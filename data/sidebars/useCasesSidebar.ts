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
    title: "Overview",
    slug: "/use-cases",
    desc: "Find the Knock building blocks for each kind of message you send.",
    pages: [
      { slug: "/overview", title: "Choosing the right tool" },
      { slug: "/breakdown", title: "Use case breakdown" },
    ],
    sidebarMenuDefaultOpen: true,
  },
  {
    title: "Transactional messaging",
    slug: "/use-cases/transactional",
    desc: "Password resets, receipts, security alerts, and other messages users expect.",
    pages: [
      { slug: "/overview", title: "What counts as transactional" },
      { slug: "/reference-setup", title: "Reference setup" },
      { slug: "/password-reset", title: "Recipe: password reset" },
      {
        slug: "/receipts-and-failed-payments",
        title: "Recipe: receipts and failed payments",
      },
      { slug: "/security-alerts", title: "Recipe: security alerts" },
      {
        slug: "/archiving-message-content",
        title: "Recipe: archiving message content",
      },
      { slug: "/whatsapp-via-twilio", title: "Recipe: WhatsApp via Twilio" },
      { slug: "/deliverability-checklist", title: "Deliverability checklist" },
    ],
    sidebarMenuDefaultOpen: true,
  },
  {
    title: "Product notifications",
    slug: "/use-cases/product-notifications",
    desc: "Activity, collaboration, and alerting messages across in-app and out-of-app channels.",
    pages: [
      { slug: "/overview", title: "Overview" },
      {
        slug: "/activity-feeds-and-inboxes",
        title: "Activity feeds and inboxes",
      },
      { slug: "/mentions-and-comments", title: "Mentions and comments" },
      { slug: "/recurring-digests", title: "Digests and batching" },
      { slug: "/alerting", title: "Usage and limit alerts" },
      { slug: "/slack-and-teams", title: "Slack and Teams notifications" },
      { slug: "/customer-webhooks", title: "Customer-facing webhooks" },
      { slug: "/web-push-with-fcm", title: "Web push with FCM" },
    ],
  },
  {
    title: "Lifecycle messaging",
    slug: "/use-cases/lifecycle",
    desc: "Onboarding, activation, and retention journeys that react to what users do.",
    pages: [
      { slug: "/overview", title: "Overview" },
      { slug: "/onboarding-journeys", title: "Onboarding journeys" },
      {
        slug: "/building-an-onboarding-journey",
        title: "Build an onboarding journey",
      },
      {
        slug: "/trial-ending-and-conversion",
        title: "Trial ending and conversion",
      },
      { slug: "/activation-nudges", title: "Activation nudges" },
      { slug: "/win-back", title: "Win-back" },
      { slug: "/nps-and-surveys", title: "NPS and surveys" },
      {
        slug: "/ab-testing-with-launchdarkly",
        title: "A/B testing with LaunchDarkly",
      },
    ],
    sidebarMenuDefaultOpen: true,
  },
  {
    title: "Promotional and marketing",
    slug: "/use-cases/promotional",
    desc: "Launches, newsletters, and announcements sent to an audience.",
    pages: [
      { slug: "/overview", title: "Overview" },
      { slug: "/feature-launches", title: "Feature launches" },
      {
        slug: "/newsletters-and-announcements",
        title: "Newsletters and announcements",
      },
      {
        slug: "/designing-emails-without-code",
        title: "Design emails without code",
      },
      {
        slug: "/importing-and-syncing-audiences",
        title: "Importing and syncing audiences",
      },
      {
        slug: "/consent-and-commercial-unsubscribe",
        title: "Consent and commercial unsubscribe",
      },
      { slug: "/measuring-campaigns", title: "Measuring campaigns" },
    ],
  },
  {
    title: "In-product messaging",
    slug: "/use-cases/in-product",
    desc: "Banners, modals, onboarding, and paywalls inside your product.",
    pages: [
      { slug: "/overview", title: "Overview" },
      {
        slug: "/banners-and-announcements",
        title: "Banners and announcements",
      },
      { slug: "/modals-and-paywalls", title: "Modals and paywalls" },
      { slug: "/onboarding-checklists", title: "Onboarding checklists" },
      { slug: "/contextual-tips", title: "Contextual tips" },
      { slug: "/guides-in-vue", title: "Guides in Vue.js" },
    ],
  },
  {
    title: "Agentic messaging",
    slug: "/use-cases/agentic",
    desc: "Messages written or sent by AI agents, with humans in the loop.",
    pages: [
      { slug: "/overview", title: "Overview" },
      {
        slug: "/personalizing-with-agent-steps",
        title: "Personalizing with agent steps",
      },
      { slug: "/ai-summaries-and-digests", title: "AI summaries and digests" },
      { slug: "/human-in-the-loop", title: "Human-in-the-loop flows" },
      {
        slug: "/agents-building-on-branches",
        title: "Agents building on branches",
      },
    ],
  },
  {
    title: "Migrations",
    slug: "/use-cases/migrations",
    desc: "Move templates, data, and sending domains into Knock.",
    pages: [
      { slug: "/migrate-from-braze", title: "From Braze" },
      { slug: "/migrate-from-courier", title: "From Courier" },
      { slug: "/email-templates-with-ai", title: "Email template migration" },
      { slug: "/sender-domain", title: "Sender domain migration" },
    ],
  },
];
