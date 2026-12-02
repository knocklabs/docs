import { SidebarSection } from "../types";

// The Platform sidebar is grouped by product surface (workflows, broadcasts,
// guides, audiences and data, and so on), matching the product menu on
// knock.app. Sections with an empty `slug` hold pages from several content
// directories, so each page in them uses its full path. Grouping pages this way
// changes the sidebar only: every page keeps its URL.
export const PLATFORM_SIDEBAR: SidebarSection[] = [
  {
    title: "Getting started",
    slug: "/getting-started",
    desc: "An introduction to Knock and how to send your first message.",
    pages: [
      { slug: "/what-is-knock", title: "What is Knock?" },
      {
        slug: "/quick-start",
        title: "Quick start",
        pages: [
          { slug: "/general", title: "General" },
          { slug: "/nextjs", title: "Next.js" },
          { slug: "/react", title: "React" },
        ],
      },
      { slug: "/choosing-how-to-send", title: "Choosing how to send" },
      { slug: "/example-apps", title: "Example apps" },
    ],
    sidebarMenuDefaultOpen: true,
  },
  {
    title: "Concepts",
    slug: "/concepts",
    desc: "Learn about the key concepts in Knock.",
    pages: [
      { slug: "/overview", title: "Overview" },
      { slug: "/workflows", title: "Workflows" },
      { slug: "/channels", title: "Channels" },
      { slug: "/recipients", title: "Recipients" },
      { slug: "/users", title: "Users" },
      { slug: "/objects", title: "Objects" },
      { slug: "/subscriptions", title: "Subscriptions" },
      { slug: "/preferences", title: "Preferences" },
      { slug: "/schedules", title: "Schedules" },
      { slug: "/messages", title: "Messages" },
      { slug: "/conditions", title: "Conditions" },
      { slug: "/variables", title: "Variables" },
    ],
  },
  {
    title: "Workflows",
    slug: "",
    desc: "Orchestrate transactional and lifecycle messaging across channels with triggers, function steps, and conditions.",
    pages: [
      { slug: "/designing-workflows/overview", title: "Overview" },
      {
        slug: "/send-notifications/triggering-workflows",
        title: "Triggering workflows",
        pages: [
          { slug: "/overview", title: "Overview" },
          { slug: "/api", title: "With the API" },
          { slug: "/schedules", title: "On a schedule" },
          { slug: "/events", title: "From an event" },
          { slug: "/audiences", title: "For an audience" },
        ],
      },
      {
        slug: "/designing-workflows",
        title: "Function steps",
        pages: [
          { slug: "/delay-function", title: "Delay function" },
          {
            slug: "/wait-for-event-function",
            title: "Wait for event function",
          },
          { slug: "/batch-function", title: "Batch function" },
          { slug: "/branch-function", title: "Branch function" },
          { slug: "/experiment-function", title: "Experiment function" },
          { slug: "/fetch-function", title: "Fetch function" },
          { slug: "/ai-agent-function", title: "Agent function" },
          { slug: "/throttle-function", title: "Throttle function" },
          {
            slug: "/trigger-workflow-function",
            title: "Trigger workflow function",
          },
        ],
      },
      {
        slug: "/designing-workflows",
        title: "Data steps",
        pages: [
          {
            slug: "/update-user-function",
            title: "Update user function",
          },
          {
            slug: "/update-tenant-function",
            title: "Update tenant function",
          },
          {
            slug: "/update-object-function",
            title: "Update object function",
          },
          {
            slug: "/update-data-function",
            title: "Update data function",
          },
          {
            slug: "/update-audience-function",
            title: "Update audience function",
          },
        ],
      },
      {
        slug: "/designing-workflows/step-conditions",
        title: "Step conditions",
      },
      { slug: "/designing-workflows/channel-step", title: "Channel steps" },
      { slug: "/designing-workflows/send-windows", title: "Send windows" },
      {
        slug: "/designing-workflows/validating-trigger-data",
        title: "Validating trigger data",
      },
      {
        slug: "/send-notifications/canceling-workflows",
        title: "Canceling workflows",
      },
    ],
  },
  {
    title: "Broadcasts",
    slug: "",
    desc: "Send one-time messages, such as announcements, launches, and newsletters, to an audience across channels.",
    pages: [{ slug: "/concepts/broadcasts", title: "Overview" }],
  },
  {
    title: "Guides",
    slug: "",
    desc: "Ship in-product messaging, such as banners, modals, and onboarding, rendered with your own components.",
    pages: [
      { slug: "/concepts/guides", title: "Overview" },
      {
        slug: "/designing-workflows/in-app-guide-step",
        title: "In-app guide step",
      },
    ],
  },
  {
    title: "Audiences and data",
    slug: "",
    desc: "Model your users, accounts, and custom entities in Knock, and group them into audiences.",
    pages: [
      { slug: "/managing-recipients/overview", title: "Overview" },
      {
        slug: "/managing-recipients/identifying-recipients",
        title: "Identifying recipients",
      },
      { slug: "/concepts/audiences", title: "Audiences" },
      { slug: "/managing-recipients/schemas", title: "Recipient schemas" },
      {
        slug: "/managing-recipients/setting-channel-data",
        title: "Setting channel data",
      },
      {
        slug: "/multi-tenancy",
        title: "Tenants",
        pages: [
          { slug: "/overview", title: "Overview" },
          { slug: "/tenant-scoping", title: "Tenant scoping" },
          { slug: "/per-tenant-branding", title: "Per-tenant branding" },
          {
            slug: "/per-tenant-translations",
            title: "Per-tenant translations",
          },
          {
            slug: "/per-tenant-preferences",
            title: "Per-tenant preferences",
          },
        ],
      },
      { slug: "/managing-recipients/deleting-users", title: "Deleting users" },
      { slug: "/managing-recipients/merging-users", title: "Merging users" },
    ],
  },
  {
    title: "Content and templates",
    slug: "/template-editor",
    desc: "Create on-brand, personalized message content with templates, partials, branding, and translations.",
    pages: [
      { slug: "/overview", title: "Overview" },
      { slug: "/email-templates", title: "Email templates" },
      { slug: "/variables", title: "Variables" },
      { slug: "/referencing-data", title: "Referencing data" },
      {
        slug: "/partials",
        title: "Partials",
        pages: [
          { slug: "/overview", title: "Overview" },
          { slug: "/html-partials", title: "HTML partials" },
          { slug: "/schema-reference", title: "Schema reference" },
        ],
      },
      { slug: "/branding", title: "Branding" },
      { slug: "/translations", title: "Translations (i18n)" },
      { slug: "/testing-and-debugging", title: "Testing & debugging" },
      { slug: "/reference-liquid-helpers", title: "Liquid helpers reference" },
    ],
  },
  {
    title: "Preferences and compliance",
    slug: "/preferences",
    desc: "Give recipients control over the messages they receive, and handle commercial unsubscribe.",
    pages: [
      { slug: "/overview", title: "Overview" },
      {
        slug: "/hosted-preference-center",
        title: "Hosted preference center",
      },
      {
        slug: "/custom-preference-center",
        title: "Custom preference center",
      },
      { slug: "/object-preferences", title: "Object preferences" },
      { slug: "/preference-conditions", title: "Preferences conditions" },
      {
        slug: "/commercial-unsubscribe",
        title: "Commercial unsubscribe",
      },
    ],
  },
  {
    title: "Measure and optimize",
    slug: "",
    desc: "Track delivery and engagement, measure goals, and test and debug your messaging.",
    pages: [
      {
        slug: "/send-notifications/delivering-notifications",
        title: "Delivering messages",
      },
      {
        slug: "/send-notifications/message-statuses",
        title: "Message statuses",
      },
      { slug: "/send-notifications/tracking", title: "Link & open tracking" },
      { slug: "/send-notifications/analytics", title: "Analytics" },
      { slug: "/concepts/goals", title: "Goals" },
      {
        slug: "/send-notifications/testing-workflows",
        title: "Testing workflows",
      },
      {
        slug: "/send-notifications/debugging-workflows",
        title: "Debugging workflows",
      },
    ],
  },
  {
    title: "Agents and AI",
    slug: "/ai",
    desc: "Use AI in the dashboard, inside workflows, in your IDE, and in external clients.",
    pages: [
      { slug: "/overview", title: "Overview" },
      { slug: "/agent", title: "Knock agent" },
      { slug: "/agent-function", title: "Agent workflow function" },
      { slug: "/cli", title: "Knock CLI" },
      { slug: "/mcp-server", title: "Knock MCP server" },
      { slug: "/skills", title: "Skills" },
      {
        slug: "/plugins",
        title: "Plugins",
        pages: [
          { slug: "/claude", title: "Claude" },
          { slug: "/chatgpt", title: "ChatGPT" },
          { slug: "/cursor", title: "Cursor" },
          { slug: "/grok-bot", title: "Grok Bot" },
        ],
      },
    ],
  },
  {
    title: "Branches and environments",
    slug: "/version-control",
    desc: "Work on branches, review changes, and promote them across environments.",
    pages: [
      { slug: "/overview", title: "Overview" },
      { slug: "/environments", title: "Environments" },
      { slug: "/branches", title: "Branches" },
      { slug: "/commits", title: "Commits" },
    ],
  },
  {
    title: "Manage your account",
    slug: "/manage-your-account",
    desc: "Learn more about the tools available in managing your Knock account.",
    pages: [
      { slug: "/authentication-methods", title: "Authentication methods" },
      {
        slug: "/multi-factor-authentication",
        title: "Multi-factor authentication",
      },
      { slug: "/saml-sso", title: "SAML SSO" },
      { slug: "/directory-sync", title: "Directory sync (SCIM)" },
      { slug: "/managing-members", title: "Managing members" },
      { slug: "/roles-and-permissions", title: "Roles and permissions" },
      { slug: "/audit-logs", title: "Audit logs" },
      { slug: "/data-obfuscation", title: "Data obfuscation" },
      { slug: "/account-timezone", title: "Account timezone" },
      { slug: "/data-retention", title: "Data retention" },
      { slug: "/custom-domains", title: "Custom domains" },
      { slug: "/managing-assets", title: "Managing assets" },
      { slug: "/resource-search", title: "Resource search" },
      { slug: "/knock-plans", title: "Knock plans" },
      { slug: "/account-deletion", title: "Account deletion" },
    ],
  },
];
