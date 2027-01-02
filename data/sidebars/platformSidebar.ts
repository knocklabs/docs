import { SidebarSection } from "../types";

export const PLATFORM_SIDEBAR: SidebarSection[] = [
  {
    title: "Getting started",
    slug: "/getting-started",
    desc: "An introduction to the basics of Knock.",
    pages: [
      { slug: "/what-is-knock", title: "What is Knock?" },
      { slug: "/knocks-features", title: "Knock's features" },
      {
        slug: "/quick-start",
        title: "Quick start",
        pages: [
          { slug: "/general", title: "General" },
          { slug: "/nextjs", title: "Next.js" },
          { slug: "/react", title: "React" },
        ],
      },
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
      { slug: "/broadcasts", title: "Broadcasts" },
      { slug: "/guides", title: "Guides" },
      { slug: "/channels", title: "Channels" },
      { slug: "/recipients", title: "Recipients" },
      { slug: "/users", title: "Users" },
      { slug: "/preferences", title: "Preferences" },
      { slug: "/objects", title: "Objects" },
      { slug: "/subscriptions", title: "Subscriptions" },
      { slug: "/audiences", title: "Audiences" },
      { slug: "/goals", title: "Goals" },
      { slug: "/schedules", title: "Schedules" },
      { slug: "/messages", title: "Messages" },
      { slug: "/conditions", title: "Conditions" },
      { slug: "/variables", title: "Variables" },
    ],
  },
  {
    title: "Knock AI",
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
    title: "Workflows",
    slug: "/designing-workflows",
    desc: "Design lifecycle journeys and transactional messages in Knock's workflow builder, with batching, delays, branches, and experiments.",
    pages: [
      { slug: "/overview", title: "Overview" },
      {
        slug: "",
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
        slug: "",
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
      { slug: "/step-conditions", title: "Step conditions" },
      { slug: "/exit-criteria", title: "Exit criteria" },
      { slug: "/channel-step", title: "Channel steps" },
      { slug: "/in-app-guide-step", title: "In-app guide step" },
      { slug: "/send-windows", title: "Send windows" },
      { slug: "/validating-trigger-data", title: "Validating trigger data" },
    ],
  },

  {
    title: "Templates",
    slug: "/template-editor",
    desc: "Learn how to work with templates in Knock.",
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
    title: "Send messages",
    slug: "/send-notifications",
    desc: "Trigger workflows, track the messages they send, and debug problems.",
    pages: [
      {
        slug: "/triggering-workflows",
        title: "Triggering workflows",
        pages: [
          { slug: "/overview", title: "Overview" },
          { slug: "/api", title: "With the API" },
          { slug: "/schedules", title: "On a schedule" },
          { slug: "/events", title: "From an event" },
          { slug: "/audiences", title: "For an audience" },
        ],
      },
      { slug: "/canceling-workflows", title: "Canceling workflows" },
      { slug: "/delivering-notifications", title: "Delivering notifications" },
      { slug: "/message-statuses", title: "Message statuses" },
      { slug: "/tracking", title: "Link & open tracking" },
      { slug: "/analytics", title: "Analytics" },
      { slug: "/testing-workflows", title: "Testing workflows" },
      { slug: "/debugging-workflows", title: "Debugging workflows" },
    ],
  },

  {
    title: "Recipients",
    slug: "/managing-recipients",
    desc: "Manage the users and objects that receive your messages.",
    pages: [
      { slug: "/overview", title: "Overview" },
      { slug: "/identifying-recipients", title: "Identifying recipients" },
      { slug: "/schemas", title: "Recipient schemas" },
      { slug: "/setting-channel-data", title: "Setting channel data" },
      { slug: "/deleting-users", title: "Deleting users" },
      { slug: "/merging-users", title: "Merging users" },
    ],
  },

  {
    title: "Multi-tenancy",
    slug: "/multi-tenancy",
    desc: "Customize messaging for each of your customers with tenants, including branding, preferences, and in-app feeds.",
    pages: [
      { slug: "/overview", title: "Overview" },
      { slug: "/tenant-scoping", title: "Tenant scoping" },
      { slug: "/per-tenant-branding", title: "Per-tenant branding" },
      { slug: "/per-tenant-translations", title: "Per-tenant translations" },
      { slug: "/per-tenant-preferences", title: "Per-tenant preferences" },
    ],
  },
  {
    title: "Preferences",
    slug: "/preferences",
    desc: "Learn how to power notification preferences with Knock.",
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
    title: "Version control",
    slug: "/version-control",
    desc: "Learn how versioning works within your Knock resources.",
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
      { slug: "/data-residency", title: "Data residency" },
      { slug: "/custom-domains", title: "Custom domains" },
      { slug: "/managing-assets", title: "Managing assets" },
      { slug: "/resource-search", title: "Resource search" },
      { slug: "/knock-plans", title: "Knock plans" },
      { slug: "/account-deletion", title: "Account deletion" },
    ],
  },
];
