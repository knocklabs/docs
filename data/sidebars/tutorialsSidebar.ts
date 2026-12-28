import { SidebarContent } from "../types";

const baseSlug = "/tutorials";

export const parentSection = {
  slug: baseSlug,
  title: "Tutorials",
};

export const TUTORIALS_SIDEBAR: SidebarContent[] = [
  {
    slug: `${baseSlug}/overview`,
    title: "Overview",
  },
  {
    slug: `${baseSlug}/implementation-guide`,
    title: "Implementing Knock",
  },
  {
    slug: `${baseSlug}/onboarding-journey`,
    title: "Build an onboarding journey",
  },
  {
    slug: `${baseSlug}/design-emails-without-code`,
    title: "Design emails without code",
  },
  {
    slug: `${baseSlug}/integrating-into-cicd`,
    title: "Integrating into CI/CD",
  },
  {
    slug: `${baseSlug}/multiple-regions`,
    title: "Multiple regions",
    pages: [
      { slug: "/overview", title: "Overview" },
      {
        slug: "/syncing-accounts",
        title: "Syncing accounts",
        pages: [
          { slug: "/overview", title: "Overview" },
          { slug: "/seed-regional-accounts", title: "Seed regional accounts" },
          { slug: "/sync-approved-changes", title: "Sync approved changes" },
          { slug: "/two-environment-model", title: "Two-environment model" },
        ],
      },
      { slug: "/managing-content", title: "Managing content" },
    ],
  },
  {
    slug: `${baseSlug}/migrating-accounts`,
    title: "Migrating Knock accounts",
  },
  {
    slug: `${baseSlug}/alerting`,
    title: "Alerting",
  },
  {
    slug: `${baseSlug}/customer-webhooks`,
    title: "Customer-facing webhooks",
  },
  {
    slug: `${baseSlug}/archiving-message-content`,
    title: "Archiving message content",
  },
  {
    slug: `${baseSlug}/building-recurring-digests`,
    title: "Recurring digests",
  },
  {
    slug: `${baseSlug}/migrate-from-courier`,
    title: "Migrate from Courier",
  },
  {
    slug: `${baseSlug}/migrate-from-braze`,
    title: "Migrate from Braze",
  },
  {
    slug: `${baseSlug}/modeling-users-objects-and-tenants`,
    title: "Modeling Users, Objects, and Tenants",
  },
  {
    slug: `${baseSlug}/launchdarkly-knock`,
    title: "Using LaunchDarkly with Knock to A/B test messaging",
  },
  {
    slug: `${baseSlug}/sending-web-push-notifications-with-fcm`,
    title: "Send web push with FCM",
  },
  {
    slug: `${baseSlug}/migrate-email-with-ai-agent`,
    title: "Email template migration",
  },
  {
    slug: `${baseSlug}/sender-domain-migration`,
    title: "Sender domain migration",
  },
  {
    slug: `${baseSlug}/guides-in-vue`,
    title: "Guides in Vue.js",
  },
  {
    slug: `${baseSlug}/sending-whatsapp-messages-via-twilio`,
    title: "WhatsApp via Twilio",
  },
];
