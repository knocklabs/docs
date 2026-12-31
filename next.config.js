const path = require("path");
const { markdownRedirects } = require("./lib/markdownRedirects");

// Refresh the site when content changes
const withRemoteRefresh = require("next-remote-refresh")({
  paths: [path.resolve(__dirname, "content")],
});

// One rewrite per resource keeps the client route manifest small. Only
// sections from the spec and overview sidebar should resolve to the page.
function referenceRewrites(sections) {
  return Object.entries(sections)
    .filter(([, paths]) => paths.length > 0)
    .map(([destination, paths]) => {
      // Next's client router can URL-encode the $ in $shared.
      const resource = destination.replace("$", "(\\$|%24)");
      const suffixes = paths.map(RegExp.escape).join("|");
      return { source: `${resource}/(${suffixes})`, destination };
    });
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["js", "jsx", "mdx", "ts", "tsx"],
  poweredByHeader: false,
  // All navigable docs live in pages/. The App Router filter incorrectly
  // matches /api-reference/users, forcing a full reload on section links.
  // Revisit this when adding navigable pages under app/.
  experimental: { clientRouterFilter: false },
  outputFileTracingIncludes: {
    "/api/md/*": ["./public/**/*.md", "./public/llms.txt"],
    "/api/similar-pages": [
      "./public/llms.txt",
      "./public/api-reference.md",
      "./public/mapi-reference.md",
      "./public/cli.md",
    ],
  },

  transpilePackages: ["next-mdx-remote"],

  // @inkeep/cxkit-primitives imports solveChallenge from the altcha-lib
  // package root and calls it as solveChallenge(challenge, salt, algorithm,
  // maxnumber). altcha-lib 2.x keeps that function on altcha-lib/v1 and
  // changes the package root to the v2 solver. The package.json resolution
  // installs 2.10.0, which fixes GHSA-w59c-pxq6-rgch in the v1 verifier.
  // This alias keeps the Inkeep captcha solver on that patched v1 entry.
  turbopack: {
    resolveAlias: {
      "altcha-lib": "./node_modules/altcha-lib/dist/esm/v1/index.js",
    },
  },

  serverExternalPackages: [
    "remark-gfm",
    "micromark-extension-gfm",
    "micromark-extension-gfm-autolink-literal",
    "micromark-extension-gfm-footnote",
    "micromark-extension-gfm-strikethrough",
    "micromark-extension-gfm-table",
    "micromark-extension-gfm-tagfilter",
    "micromark-extension-gfm-task-list-item",
    "mdast-util-gfm",
    "mdast-util-gfm-autolink-literal",
    "mdast-util-gfm-footnote",
    "mdast-util-gfm-strikethrough",
    "mdast-util-gfm-table",
    "mdast-util-gfm-task-list-item",
  ],

  async headers() {
    const isDev = process.env.NODE_ENV === "development";

    const cspHeader = `
      default-src 'self';
      script-src 'self' 'unsafe-inline' 'unsafe-eval' https:;
      connect-src 'self' ${isDev ? "ws:" : ""} https:;
      style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
      img-src 'self' blob: data: https://knock.app;
      font-src 'self' https://fonts.googleapis.com;
      frame-src 'self' https:;
      object-src 'none';
      base-uri 'self';
      form-action 'self';
      frame-ancestors 'none';
      upgrade-insecure-requests;
      `;

    return [
      // Markdown files served directly should have proper Content-Type
      // and Vary header for cache-safe content negotiation
      {
        source: "/:path*.md",
        headers: [
          {
            key: "Content-Type",
            value: "text/markdown; charset=utf-8",
          },
          {
            key: "Vary",
            value: "Accept, Accept-Encoding",
          },
        ],
      },
      // llms.txt and llms-full.txt need proper headers
      {
        source: "/llms.txt",
        headers: [
          {
            key: "Content-Type",
            value: "text/plain; charset=utf-8",
          },
          {
            key: "Vary",
            value: "Accept, Accept-Encoding",
          },
        ],
      },
      {
        source: "/llms-full.txt",
        headers: [
          {
            key: "Content-Type",
            value: "text/plain; charset=utf-8",
          },
          {
            key: "Vary",
            value: "Accept, Accept-Encoding",
          },
        ],
      },
      {
        source: "/",
        headers: [
          {
            key: "Content-Security-Policy",
            value: cspHeader.replace(/\n/g, ""),
          },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: cspHeader.replace(/\n/g, ""),
          },
        ],
      },
    ];
  },

  async redirects() {
    const redirects = [
      // Docs reorganization (December 2026): pages moved into product pillars and use cases
      {
        source: "/developer-tools/agent-toolkit/human-in-the-loop-flows",
        destination: "/use-cases/agentic/human-in-the-loop",
        permanent: true,
      },
      {
        source: "/use-cases/transactional/customer-webhooks",
        destination: "/use-cases/product-notifications/customer-webhooks",
        permanent: true,
      },
      {
        source: "/guides",
        destination: "/guides/overview",
        permanent: true,
      },
      {
        source: "/workflows",
        destination: "/workflows/overview",
        permanent: true,
      },
      {
        source: "/workflows/triggering",
        destination: "/workflows/triggering/overview",
        permanent: true,
      },
      {
        source: "/broadcasts",
        destination: "/broadcasts/overview",
        permanent: true,
      },
      {
        source: "/guides/message-types",
        destination: "/guides/message-types/overview",
        permanent: true,
      },
      {
        source: "/recipients",
        destination: "/recipients/overview",
        permanent: true,
      },
      {
        source: "/recipients/tenants",
        destination: "/recipients/tenants/overview",
        permanent: true,
      },
      {
        source: "/messages",
        destination: "/messages/overview",
        permanent: true,
      },
      {
        source: "/analytics",
        destination: "/analytics/overview",
        permanent: true,
      },
      {
        source: "/use-cases/migrations",
        destination: "/use-cases/overview#moving-to-knock",
        permanent: true,
      },
      {
        source: "/concepts/overview",
        destination: "/getting-started/key-concepts",
        permanent: true,
      },
      {
        source: "/concepts/channels",
        destination: "/getting-started/channels",
        permanent: true,
      },
      {
        source: "/tutorials/implementation-guide",
        destination: "/getting-started/implementation-guide",
        permanent: true,
      },
      {
        source: "/tutorials/modeling-users-objects-and-tenants",
        destination: "/getting-started/modeling-users-objects-and-tenants",
        permanent: true,
      },
      {
        source: "/concepts/workflows",
        destination: "/workflows/overview",
        permanent: true,
      },
      {
        source: "/designing-workflows/overview",
        destination: "/workflows/designing-workflows",
        permanent: true,
      },
      {
        source: "/send-notifications/triggering-workflows/overview",
        destination: "/workflows/triggering/overview",
        permanent: true,
      },
      {
        source: "/send-notifications/triggering-workflows/api",
        destination: "/workflows/triggering/api",
        permanent: true,
      },
      {
        source: "/send-notifications/triggering-workflows/events",
        destination: "/workflows/triggering/events",
        permanent: true,
      },
      {
        source: "/send-notifications/triggering-workflows/audiences",
        destination: "/workflows/triggering/audiences",
        permanent: true,
      },
      {
        source: "/send-notifications/triggering-workflows/schedules",
        destination: "/workflows/triggering/schedules",
        permanent: true,
      },
      {
        source: "/concepts/schedules",
        destination: "/workflows/schedules",
        permanent: true,
      },
      {
        source: "/concepts/conditions",
        destination: "/workflows/conditions",
        permanent: true,
      },
      {
        source: "/designing-workflows/exit-criteria",
        destination: "/workflows/exit-criteria",
        permanent: true,
      },
      {
        source: "/designing-workflows/step-conditions",
        destination: "/workflows/step-conditions",
        permanent: true,
      },
      {
        source: "/designing-workflows/channel-step",
        destination: "/workflows/channel-step",
        permanent: true,
      },
      {
        source: "/designing-workflows/send-windows",
        destination: "/workflows/send-windows",
        permanent: true,
      },
      {
        source: "/designing-workflows/validating-trigger-data",
        destination: "/workflows/validating-trigger-data",
        permanent: true,
      },
      {
        source: "/send-notifications/canceling-workflows",
        destination: "/workflows/canceling-workflows",
        permanent: true,
      },
      {
        source: "/send-notifications/testing-workflows",
        destination: "/workflows/testing-workflows",
        permanent: true,
      },
      {
        source: "/send-notifications/debugging-workflows",
        destination: "/workflows/debugging-workflows",
        permanent: true,
      },
      {
        source: "/designing-workflows/delay-function",
        destination: "/workflows/functions/delay",
        permanent: true,
      },
      {
        source: "/designing-workflows/wait-for-event-function",
        destination: "/workflows/functions/wait-for-event",
        permanent: true,
      },
      {
        source: "/designing-workflows/batch-function",
        destination: "/workflows/functions/batch",
        permanent: true,
      },
      {
        source: "/designing-workflows/branch-function",
        destination: "/workflows/functions/branch",
        permanent: true,
      },
      {
        source: "/designing-workflows/experiment-function",
        destination: "/workflows/functions/experiment",
        permanent: true,
      },
      {
        source: "/designing-workflows/fetch-function",
        destination: "/workflows/functions/fetch",
        permanent: true,
      },
      {
        source: "/designing-workflows/ai-agent-function",
        destination: "/workflows/functions/agent",
        permanent: true,
      },
      {
        source: "/designing-workflows/throttle-function",
        destination: "/workflows/functions/throttle",
        permanent: true,
      },
      {
        source: "/designing-workflows/trigger-workflow-function",
        destination: "/workflows/functions/trigger-workflow",
        permanent: true,
      },
      {
        source: "/designing-workflows/update-user-function",
        destination: "/workflows/data-steps/update-user",
        permanent: true,
      },
      {
        source: "/designing-workflows/update-tenant-function",
        destination: "/workflows/data-steps/update-tenant",
        permanent: true,
      },
      {
        source: "/designing-workflows/update-object-function",
        destination: "/workflows/data-steps/update-object",
        permanent: true,
      },
      {
        source: "/designing-workflows/update-data-function",
        destination: "/workflows/data-steps/update-data",
        permanent: true,
      },
      {
        source: "/designing-workflows/update-audience-function",
        destination: "/workflows/data-steps/update-audience",
        permanent: true,
      },
      {
        source: "/concepts/broadcasts",
        destination: "/broadcasts/overview",
        permanent: true,
      },
      {
        source: "/in-app-ui/guides/overview",
        destination: "/guides/overview",
        permanent: true,
      },
      {
        source: "/in-app-ui/guides/create-guides",
        destination: "/guides/creating-guides",
        permanent: true,
      },
      {
        source: "/in-app-ui/guides/order-guides",
        destination: "/guides/ordering-guides",
        permanent: true,
      },
      {
        source: "/in-app-ui/guides/debugging-guides",
        destination: "/guides/debugging-guides",
        permanent: true,
      },
      {
        source: "/in-app-ui/guides/analytics-and-observability",
        destination: "/guides/analytics",
        permanent: true,
      },
      {
        source: "/in-app-ui/message-types/overview",
        destination: "/guides/message-types/overview",
        permanent: true,
      },
      {
        source: "/in-app-ui/message-types/create-message-types",
        destination: "/guides/message-types/creating-message-types",
        permanent: true,
      },
      {
        source: "/in-app-ui/message-types/schema-reference",
        destination: "/guides/message-types/schema-reference",
        permanent: true,
      },
      {
        source: "/designing-workflows/in-app-guide-step",
        destination: "/guides/in-app-guide-step",
        permanent: true,
      },
      {
        source: "/concepts/recipients",
        destination: "/recipients/overview",
        permanent: true,
      },
      {
        source: "/managing-recipients/overview",
        destination: "/recipients/managing-recipients",
        permanent: true,
      },
      {
        source: "/managing-recipients/identifying-recipients",
        destination: "/recipients/identifying-recipients",
        permanent: true,
      },
      {
        source: "/managing-recipients/setting-channel-data",
        destination: "/recipients/setting-channel-data",
        permanent: true,
      },
      {
        source: "/managing-recipients/schemas",
        destination: "/recipients/schemas",
        permanent: true,
      },
      {
        source: "/managing-recipients/merging-users",
        destination: "/recipients/merging-users",
        permanent: true,
      },
      {
        source: "/managing-recipients/deleting-users",
        destination: "/recipients/deleting-users",
        permanent: true,
      },
      {
        source: "/concepts/users",
        destination: "/recipients/users",
        permanent: true,
      },
      {
        source: "/concepts/objects",
        destination: "/recipients/objects",
        permanent: true,
      },
      {
        source: "/concepts/subscriptions",
        destination: "/recipients/subscriptions",
        permanent: true,
      },
      {
        source: "/concepts/audiences",
        destination: "/recipients/audiences",
        permanent: true,
      },
      {
        source: "/multi-tenancy/overview",
        destination: "/recipients/tenants/overview",
        permanent: true,
      },
      {
        source: "/multi-tenancy/tenant-scoping",
        destination: "/recipients/tenants/tenant-scoping",
        permanent: true,
      },
      {
        source: "/multi-tenancy/per-tenant-branding",
        destination: "/recipients/tenants/per-tenant-branding",
        permanent: true,
      },
      {
        source: "/multi-tenancy/per-tenant-translations",
        destination: "/recipients/tenants/per-tenant-translations",
        permanent: true,
      },
      {
        source: "/multi-tenancy/per-tenant-preferences",
        destination: "/recipients/tenants/per-tenant-preferences",
        permanent: true,
      },
      {
        source: "/concepts/variables",
        destination: "/template-editor/shared-variables",
        permanent: true,
      },
      {
        source: "/concepts/messages",
        destination: "/messages/overview",
        permanent: true,
      },
      {
        source: "/send-notifications/delivering-notifications",
        destination: "/messages/delivery",
        permanent: true,
      },
      {
        source: "/send-notifications/message-statuses",
        destination: "/messages/statuses",
        permanent: true,
      },
      {
        source: "/send-notifications/tracking",
        destination: "/messages/tracking",
        permanent: true,
      },
      {
        source: "/send-notifications/analytics",
        destination: "/analytics/overview",
        permanent: true,
      },
      {
        source: "/concepts/goals",
        destination: "/analytics/goals",
        permanent: true,
      },
      {
        source: "/tutorials/migrating-accounts",
        destination: "/version-control/migrating-accounts",
        permanent: true,
      },
      {
        source: "/tutorials/multiple-regions/:path*",
        destination: "/version-control/multiple-regions/:path*",
        permanent: true,
      },
      {
        source: "/tutorials/integrating-into-cicd",
        destination: "/version-control/integrating-into-cicd",
        permanent: true,
      },
      {
        source: "/use-cases/transactional",
        destination: "/use-cases/transactional/overview",
        permanent: true,
      },
      {
        source: "/use-cases/product-notifications",
        destination: "/use-cases/product-notifications/overview",
        permanent: true,
      },
      {
        source: "/use-cases/lifecycle",
        destination: "/use-cases/lifecycle/overview",
        permanent: true,
      },
      {
        source: "/use-cases/promotional",
        destination: "/use-cases/promotional/overview",
        permanent: true,
      },
      {
        source: "/use-cases/in-product",
        destination: "/use-cases/in-product/overview",
        permanent: true,
      },
      {
        source: "/use-cases/agentic",
        destination: "/use-cases/agentic/overview",
        permanent: true,
      },
      {
        source: "/tutorials/archiving-message-content",
        destination: "/use-cases/transactional/archiving-message-content",
        permanent: true,
      },
      {
        source: "/tutorials/customer-webhooks",
        destination: "/use-cases/product-notifications/customer-webhooks",
        permanent: true,
      },
      {
        source: "/tutorials/sending-whatsapp-messages-via-twilio",
        destination: "/use-cases/transactional/whatsapp-via-twilio",
        permanent: true,
      },
      {
        source: "/tutorials/alerting",
        destination: "/use-cases/product-notifications/alerting",
        permanent: true,
      },
      {
        source: "/tutorials/building-recurring-digests",
        destination: "/use-cases/product-notifications/recurring-digests",
        permanent: true,
      },
      {
        source: "/tutorials/sending-web-push-notifications-with-fcm",
        destination: "/use-cases/product-notifications/web-push-with-fcm",
        permanent: true,
      },
      {
        source: "/tutorials/onboarding-journey",
        destination: "/use-cases/lifecycle/building-an-onboarding-journey",
        permanent: true,
      },
      {
        source: "/tutorials/design-emails-without-code",
        destination: "/use-cases/promotional/designing-emails-without-code",
        permanent: true,
      },
      {
        source: "/tutorials/launchdarkly-knock",
        destination: "/use-cases/lifecycle/ab-testing-with-launchdarkly",
        permanent: true,
      },
      {
        source: "/tutorials/guides-in-vue",
        destination: "/use-cases/in-product/guides-in-vue",
        permanent: true,
      },
      {
        source: "/tutorials/migrate-from-braze",
        destination: "/use-cases/migrations/migrate-from-braze",
        permanent: true,
      },
      {
        source: "/tutorials/migrate-from-courier",
        destination: "/use-cases/migrations/migrate-from-courier",
        permanent: true,
      },
      {
        source: "/tutorials/migrate-email-with-ai-agent",
        destination: "/use-cases/migrations/email-templates-with-ai",
        permanent: true,
      },
      {
        source: "/tutorials/sender-domain-migration",
        destination: "/use-cases/migrations/sender-domain",
        permanent: true,
      },
      {
        source: "/concepts/preferences",
        destination: "/preferences/overview",
        permanent: true,
      },
      {
        source: "/concepts/guides",
        destination: "/guides/overview",
        permanent: true,
      },
      {
        source: "/tutorials/overview",
        destination: "/use-cases/overview",
        permanent: true,
      },
      {
        source: "/guides/implementation-guide",
        destination: "/getting-started/implementation-guide",
        permanent: true,
      },
      {
        source: "/guides/modeling-users-objects-and-tenants",
        destination: "/getting-started/modeling-users-objects-and-tenants",
        permanent: true,
      },
      {
        source: "/guides/integrating-into-cicd",
        destination: "/version-control/integrating-into-cicd",
        permanent: true,
      },
      {
        source: "/guides/customer-webhooks",
        destination: "/use-cases/product-notifications/customer-webhooks",
        permanent: true,
      },
      {
        source: "/guides/sending-whatsapp-messages-via-twilio",
        destination: "/use-cases/transactional/whatsapp-via-twilio",
        permanent: true,
      },
      {
        source: "/guides/alerting",
        destination: "/use-cases/product-notifications/alerting",
        permanent: true,
      },
      {
        source: "/guides/building-recurring-digests",
        destination: "/use-cases/product-notifications/recurring-digests",
        permanent: true,
      },
      {
        source: "/guides/sending-web-push-notifications-with-fcm",
        destination: "/use-cases/product-notifications/web-push-with-fcm",
        permanent: true,
      },
      {
        source: "/guides/launchdarkly-knock",
        destination: "/use-cases/lifecycle/ab-testing-with-launchdarkly",
        permanent: true,
      },
      {
        source: "/guides/guides-in-vue",
        destination: "/use-cases/in-product/guides-in-vue",
        permanent: true,
      },
      {
        source: "/guides/migrate-from-braze",
        destination: "/use-cases/migrations/migrate-from-braze",
        permanent: true,
      },
      {
        source: "/guides/migrate-from-courier",
        destination: "/use-cases/migrations/migrate-from-courier",
        permanent: true,
      },
      {
        source: "/guides/migrate-email-with-ai-agent",
        destination: "/use-cases/migrations/email-templates-with-ai",
        permanent: true,
      },
      {
        source: "/guides/sender-domain-migration",
        destination: "/use-cases/migrations/sender-domain",
        permanent: true,
      },
      // URLs that people and agents guess.
      {
        source: "/quick-start",
        destination: "/getting-started/quick-start/general",
        permanent: false,
      },
      {
        source: "/quickstart",
        destination: "/getting-started/quick-start/general",
        permanent: false,
      },
      {
        source: "/mcp",
        destination: "/ai/mcp-server",
        permanent: false,
      },
      {
        source: "/api",
        destination: "/api-reference/overview",
        permanent: false,
      },
      {
        source: "/authentication",
        destination: "/api-reference/overview/authentication",
        permanent: false,
      },
      {
        source: "/webhooks",
        destination: "/developer-tools/outbound-webhooks/overview",
        permanent: false,
      },
      {
        source: "/pricing",
        destination: "https://knock.app/pricing",
        permanent: false,
      },
      {
        source: "/pricing.md",
        destination: "https://knock.app/pricing.md",
        permanent: false,
      },
      // Pages agents ask for that never existed (from Profound)
      {
        source: "/in-app-ui/message-statuses",
        destination: "/messages/statuses",
        permanent: false,
      },
      {
        source: "/in-app-ui/message-engagement-statuses",
        destination: "/messages/statuses",
        permanent: false,
      },
      {
        source: "/send-notifications/delivery-status",
        destination: "/messages/statuses",
        permanent: false,
      },
      {
        source: "/concepts/message-statuses",
        destination: "/messages/statuses",
        permanent: false,
      },
      {
        source: "/concepts/batching",
        destination: "/workflows/functions/batch",
        permanent: false,
      },
      {
        source: "/designing-workflows/batch-step",
        destination: "/workflows/functions/batch",
        permanent: false,
      },
      {
        source: "/designing-workflows/digest-function",
        destination: "/workflows/functions/batch",
        permanent: false,
      },
      {
        source: "/send-notifications/send-windows",
        destination: "/workflows/send-windows",
        permanent: false,
      },
      {
        source: "/concepts/send-windows",
        destination: "/workflows/send-windows",
        permanent: false,
      },
      {
        source: "/send-notifications/broadcasts",
        destination: "/broadcasts/overview",
        permanent: false,
      },
      {
        source: "/concepts/channel-groups",
        destination: "/integrations/channel-groups",
        permanent: false,
      },
      {
        source: "/concepts/templates",
        destination: "/template-editor/overview",
        permanent: false,
      },
      {
        source: "/concepts/partials",
        destination: "/template-editor/partials/overview",
        permanent: false,
      },
      {
        source: "/concepts/branding",
        destination: "/template-editor/branding",
        permanent: false,
      },
      {
        source: "/preferences/default-preferences",
        destination: "/preferences/overview",
        permanent: false,
      },
      {
        source: "/in-app-ui/react/slackkit",
        destination: "/in-app-ui/react/slack-kit",
        permanent: false,
      },
      {
        source: "/manage-your-account/plans",
        destination: "/manage-your-account/knock-plans",
        permanent: false,
      },
      {
        source: "/manage-your-account/billing",
        destination: "/manage-your-account/knock-plans",
        permanent: false,
      },
      {
        source: "/manage-your-account/billing-and-usage",
        destination: "/manage-your-account/knock-plans",
        permanent: false,
      },
      {
        source: "/manage-your-account/billing-and-plans",
        destination: "/manage-your-account/knock-plans",
        permanent: false,
      },
      // RFC 9727: docs is a discovery host; canonical API catalog lives on knock.app.
      // Permanent redirect (308) keeps a single source of truth for the catalog.
      {
        source: "/.well-known/api-catalog",
        destination: "https://knock.app/.well-known/api-catalog",
        permanent: true,
      },
      // Agents look for auth.md on every host; the canonical file lives on knock.app.
      {
        source: "/auth.md",
        destination: "https://knock.app/auth.md",
        permanent: true,
      },
      {
        source: "/integrations/extensions/data-sync",
        destination: "/integrations/extensions/warehouse-export",
        permanent: true,
      },
      {
        source: "/designing-workflows/trigger-guide-step",
        destination: "/guides/in-app-guide-step",
        permanent: true,
      },
      {
        source: "/manage-your-account/managing-usage",
        destination: "/manage-your-account/knock-plans",
        permanent: true,
      },
      {
        source: "/developer-tools/integrating-into-cicd",
        destination: "/version-control/integrating-into-cicd",
        permanent: true,
      },
      {
        source: "/developer-tools/mcp-server",
        destination: "/ai/mcp-server",
        permanent: true,
      },
      {
        source: "/tutorials/migrate-email-with-mcp-server",
        destination: "/use-cases/migrations/email-templates-with-ai",
        permanent: true,
      },
      {
        source: "/developer-tools/skills",
        destination: "/ai/skills",
        permanent: true,
      },
      {
        source: "/ai/cli-and-skills",
        destination: "/ai/skills",
        permanent: true,
      },
      {
        source: "/integrations",
        destination: "/integrations/overview",
        permanent: true,
      },
      {
        source: "/integrations/email",
        destination: "/integrations/email/attachments",
        permanent: true,
      },
      {
        source: "/integrations/email-attachments",
        destination: "/integrations/email/attachments",
        permanent: true,
      },
      {
        source: "/integrations/aws-ses",
        destination: "/integrations/email/aws-ses",
        permanent: true,
      },
      {
        source: "/integrations/sendgrid",
        destination: "/integrations/email/sendgrid",
        permanent: true,
      },
      {
        source: "/integrations/in-app-feed",
        destination: "/integrations/in-app/feeds",
        permanent: true,
      },
      {
        source: "/integrations/in-app",
        destination: "/integrations/in-app/overview",
        permanent: true,
      },
      {
        source: "/integrations/in-app/knock",
        destination: "/integrations/in-app/feeds",
        permanent: true,
      },
      {
        source: "/integrations/in-app-feed/overview",
        destination: "/integrations/in-app/feeds",
        permanent: true,
      },
      {
        source: "/integrations/chat",
        destination: "/integrations/chat/slack",
        permanent: true,
      },
      {
        source: "/integrations/push",
        destination: "/integrations/push/overview",
        permanent: true,
      },
      {
        source: "/integrations/slack",
        destination: "/integrations/chat/slack",
        permanent: true,
      },
      {
        source: "/integrations/microsoft-teams",
        destination: "/integrations/chat/microsoft-teams",
        permanent: true,
      },
      {
        source: "/integrations/sms",
        destination: "/integrations/sms/twilio-sms",
        permanent: true,
      },
      {
        source: "/integrations/twilio-sms",
        destination: "/integrations/sms/twilio-sms",
        permanent: true,
      },
      {
        source: "/integrations/sms/twilio-sms",
        destination: "/integrations/sms/twilio",
        permanent: true,
      },
      {
        source: "/integrations/chat/microsoft-teams",
        destination: "/integrations/chat/microsoft-teams/overview",
        permanent: true,
      },
      // Old feed docs
      {
        source: "/client-integration/authenticating-users",
        destination: "/in-app-ui/security-and-authentication",
        permanent: true,
      },
      {
        source: "/notification-feeds/overview",
        destination: "/in-app-ui/react/overview",
        permanent: true,
      },
      {
        source: "/notification-feeds/getting-started",
        destination: "/in-app-ui/react/feed",
        permanent: true,
      },
      {
        source: "/notification-feeds/customizing-ui",
        destination: "/in-app-ui/react/feed",
        permanent: true,
      },
      {
        source: "/notification-feeds/bring-your-own-ui",
        destination: "/in-app-ui/feeds/custom-ui",
        permanent: true,
      },
      {
        source: "/notification-feeds/feed-features",
        destination: "/integrations/in-app-feed/overview",
        permanent: true,
      },
      {
        source: "/send-and-manage-data/multi-tenancy",
        destination: "/send-and-manage-data/tenants",
        permanent: true,
      },
      {
        source: "/concepts/tenants",
        destination: "/recipients/tenants/overview",
        permanent: true,
      },
      {
        source: "/preferences/tenant-preferences",
        destination: "/recipients/tenants/per-tenant-preferences",
        permanent: true,
      },
      {
        source: "/send-notifications/workflow-functions",
        destination: "/workflows/designing-workflows",
        permanent: true,
      },
      {
        source: "/send-notifications/reference-email-layout",
        destination: "/integrations/email/layouts",
        permanent: true,
      },
      {
        source:
          "/send-notifications/designing-workflows/reference-email-layout",
        destination: "/integrations/email/layouts",
        permanent: true,
      },
      {
        source: "/send-notifications/reference-liquid-helpers",
        destination: "/template-editor/reference-liquid-helpers",
        permanent: true,
      },
      {
        source: "/send-notifications/designing-workflows/trigger-conditions",
        destination: "/send-notifications/designing-workflows/step-conditions",
        permanent: true,
      },
      {
        source: "/integrations/chat/slack",
        destination: "/integrations/chat/slack/overview",
        permanent: true,
      },
      {
        source: "/in-app-ui/react",
        destination: "/in-app-ui/react/overview",
        permanent: true,
      },
      {
        source: "/in-app-ui/javascript",
        destination: "/in-app-ui/javascript/overview",
        permanent: true,
      },
      {
        source: "/in-app-ui/react-native",
        destination: "/in-app-ui/react-native/overview",
        permanent: true,
      },
      {
        source: "/in-app-ui/ios",
        destination: "/in-app-ui/ios/overview",
        permanent: true,
      },
      {
        source: "/in-app-ui/android",
        destination: "/in-app-ui/android/overview",
        permanent: true,
      },
      {
        source: "/send-notifications/designing-workflows",
        destination: "/designing-workflows",
        permanent: true,
      },
      {
        source: "/send-notifications/designing-workflows/reference-:match",
        destination: "/designing-workflows/references/reference-:match",
        permanent: true,
      },
      {
        source: "/send-notifications/designing-workflows/:any",
        destination: "/designing-workflows/:any",
        permanent: true,
      },
      {
        source: "/designing-workflows/references",
        destination: "/template-editor/reference-liquid-helpers",
        permanent: true,
      },
      {
        source: "/designing-workflows/references/reference-liquid-helpers",
        destination: "/template-editor/reference-liquid-helpers",
        permanent: true,
      },
      {
        source: "/designing-workflows/template-editor",
        destination: "/template-editor/overview",
        permanent: true,
      },
      {
        source: "/designing-workflows/template-editor/overview",
        destination: "/template-editor/overview",
        permanent: true,
      },
      {
        source: "/designing-workflows/template-editor/variables",
        destination: "/template-editor/variables",
        permanent: true,
      },
      {
        source: "/designing-workflows/template-editor/referencing-data",
        destination: "/template-editor/referencing-data",
        permanent: true,
      },
      {
        source: "/designing-workflows/template-editor/reference-liquid-helpers",
        destination: "/template-editor/reference-liquid-helpers",
        permanent: true,
      },
      {
        source: "/designing-workflows/partials",
        destination: "/template-editor/partials",
        permanent: true,
      },
      {
        source: "/template-editor",
        destination: "/template-editor/overview",
        permanent: true,
      },
      {
        source: "/template-editor/partials",
        destination: "/template-editor/partials/overview",
        permanent: true,
      },
      {
        source: "/concepts/translations",
        destination: "/template-editor/translations",
        permanent: true,
      },
      {
        source: "/send-and-manage-data/outbound-webhooks",
        destination: "/developer-tools/outbound-webhooks",
        permanent: true,
      },
      {
        source: "/integrations/vercel",
        destination: "/integrations/extensions/vercel",
        permanent: true,
      },
      {
        source: "/in-app-ui/angular",
        destination: "/in-app-ui/angular/overview",
        permanent: true,
      },
      {
        source: "/send-and-manage-data/concepts",
        destination: "/getting-started/key-concepts",
        permanent: true,
      },
      {
        source: "/send-and-manage-data/:slug*",
        destination: "/concepts/:slug*",
        permanent: true,
      },
      {
        source: "/send-notifications/setting-preferences",
        destination: "/managing-recipients/setting-preferences",
        permanent: true,
      },
      {
        source: "/managing-recipients/setting-preferences",
        destination: "/preferences/overview#set-a-users-preferences",
        permanent: true,
      },
      {
        source: "/send-notifications/setting-channel-data",
        destination: "/recipients/setting-channel-data",
        permanent: true,
      },
      {
        source: "/designing-workflows",
        destination: "/workflows/designing-workflows",
        permanent: true,
      },
      {
        source: "/security",
        destination: "/getting-started/security",
        permanent: true,
      },
      {
        source: "/developer-tools/outbound-webhooks",
        destination: "/developer-tools/outbound-webhooks/overview",
        permanent: true,
      },
      {
        source: "/guides/customizing-react-in-app-feed-components",
        destination: "/in-app-ui/react/customizing-feed-components",
        permanent: true,
      },
      {
        source: "/guides/filtering-in-app-feeds",
        destination: "/in-app-ui/react/filtering-in-app-feeds",
        permanent: true,
      },
      // Reference redirects
      // Before "/sdks/:sdk", which also matches it.
      {
        source: "/sdks/overview",
        destination: "/developer-tools/sdks",
        permanent: true,
      },
      {
        source: "/sdks/:sdk",
        destination: "/in-app-ui/:sdk/sdk/overview",
        permanent: true,
      },
      {
        source: "/sdks/:sdk/reference",
        destination: "/in-app-ui/:sdk/sdk/reference",
        permanent: true,
      },
      {
        source: "/getting-started/going-to-production",
        destination:
          "/getting-started/implementation-guide#going-to-production",
        permanent: true,
      },
      {
        source: "/getting-started/knock-and-postman",
        destination: "/developer-tools/knock-and-postman",
        permanent: true,
      },
      {
        source: "/getting-started/security",
        destination: "/developer-tools/security",
        permanent: true,
      },
      {
        source: "/getting-started/how-knock-works",
        destination: "/getting-started/what-is-knock",
        permanent: true,
      },
      {
        source: "/getting-started/example-app",
        destination: "/getting-started/example-apps",
        permanent: true,
      },
      {
        source: "/concepts",
        destination: "/getting-started/key-concepts",
        permanent: true,
      },
      {
        source: "/in-app-ui/javascript/quick-start",
        destination: "/in-app-ui/javascript/sdk/quick-start",
        permanent: true,
      },
      {
        source: "/in-app-ui/android/quick-start",
        destination: "/in-app-ui/android/sdk/quick-start",
        permanent: true,
      },
      {
        source: "/in-app-ui/flutter",
        destination: "/in-app-ui/flutter/sdk/overview",
        permanent: true,
      },
      {
        source: "/guides/going-to-production",
        destination:
          "/getting-started/implementation-guide#going-to-production",
        permanent: true,
      },
      //SlackKit redirects
      {
        source: "/integrations/chat/slack/how-knock-slacks",
        destination: "/integrations/chat/slack/overview",
        permanent: true,
      },
      {
        source: "/integrations/chat/slack/building-a-slack-app",
        destination:
          "/integrations/chat/slack/overview#how-to-connect-slack-to-knock",
        permanent: true,
      },
      {
        source: "/integrations/chat/slack/designing-slack-templates",
        destination:
          "/integrations/chat/slack/overview#designing-notification-templates-for-slack",
        permanent: true,
      },
      {
        source: "/integrations/chat/slack/slack-interactivity",
        destination:
          "/integrations/chat/slack/overview#designing-notification-templates-for-slack",
        permanent: true,
      },
      {
        source: "/integrations/chat/slack/slack-examples",
        destination: "/integrations/chat/slack/overview",
        permanent: true,
      },
      {
        source: "/integrations/chat/slack-kit/overview",
        destination: "/integrations/chat/slack/overview",
        permanent: true,
      },
      {
        source: "/integrations/chat/slack-kit/setup",
        destination: "/integrations/chat/slack/overview",
        permanent: true,
      },
      {
        source: "/integrations/chat/slack-kit/resource-access-grants",
        destination: "/in-app-ui/react/slack-kit#resources-access-grants",
        permanent: true,
      },
      {
        source: "/integrations/chat/slack-kit/ui",
        destination: "/in-app-ui/react/slack-kit#getting-started",
        permanent: true,
      },
      {
        source: "/integrations/chat/slack-kit/trigger-workflow",
        destination: "/integrations/chat/slack/overview",
        permanent: true,
      },
      {
        source: "/integrations/chat/slack-diy/slack-apps-and-scopes",
        destination: "/integrations/chat/slack/overview",
        permanent: true,
      },
      {
        source: "/integrations/chat/slack-diy/building-oauth-flow",
        destination: "/integrations/chat/slack/overview",
        permanent: true,
      },
      {
        source: "/send-notifications/triggering-workflows",
        destination: "/workflows/triggering/overview",
        permanent: true,
      },
      {
        source: "/mapi",
        destination: "/mapi-reference",
        permanent: true,
      },
      {
        source: "/developer-tools",
        destination: "/developer-tools/overview",
        permanent: true,
      },
      {
        source: "/tutorials",
        destination: "/use-cases/overview",
        permanent: true,
      },
      {
        source: "/use-cases",
        destination: "/use-cases/overview",
        permanent: true,
      },
      {
        source: "/in-app-ui",
        destination: "/in-app-ui/overview",
        permanent: true,
      },
      {
        source: "/sdks",
        destination: "/developer-tools/sdks",
        permanent: true,
      },
      {
        source: "/sdks/:sdk/overview",
        destination: "/in-app-ui/:sdk/sdk/overview",
        permanent: true,
      },
      {
        source: "/in-app-ui/react/messaging-components",
        destination: "/in-app-ui/react/feed",
        permanent: true,
      },
      {
        source: "/agent-toolkit",
        destination: "/developer-tools/agent-toolkit/overview",
        permanent: true,
      },
      {
        source: "/in-app-ui/filtering-in-app-feeds",
        destination: "/in-app-ui/feeds/filtering-in-app-feeds",
        permanent: true,
      },
      {
        source: "/in-app-ui/react/filtering-in-app-feeds",
        destination: "/in-app-ui/feeds/filtering-in-app-feeds",
        permanent: true,
      },
      {
        source: "/reference",
        destination: "/api-reference",
        permanent: true,
      },
      {
        source: "/developer-tools/validating-trigger-data",
        destination: "/workflows/validating-trigger-data",
        permanent: true,
      },
      {
        source: "/sdks/android/deep-links",
        destination: "/in-app-ui/android/sdk/deep-links",
        permanent: true,
      },
      {
        source: "/sdks/ios/deep-links",
        destination: "/in-app-ui/ios/sdk/deep-links",
        permanent: true,
      },
      {
        source: "/in-app-ui/react/custom-notifications-ui",
        destination: "/in-app-ui/react/headless/feed",
        permanent: true,
      },
      {
        source: "/in-app-ui/react-native/notification-feeds",
        destination: "/in-app-ui/react-native/headless/feed",
        permanent: true,
      },
      {
        source: "/in-app-ui/react/customizing-feed-components",
        destination: "/in-app-ui/react/feed#css-customization",
        permanent: true,
      },
      {
        source: "/getting-started/quick-start",
        destination: "/getting-started/quick-start/general",
        permanent: false,
      },
      {
        source: "/http-fetch-function",
        destination: "/workflows/functions/fetch",
        permanent: true,
      },
      {
        source: "/in-app-ui/message-types",
        destination: "/guides/message-types/overview",
        permanent: true,
      },
      {
        source: "/in-app-ui/guides/message-types",
        destination: "/guides/message-types/overview",
        permanent: true,
      },
      // {
      //   source: "/cli",
      //   destination: "/cli/overview",
      //   permanent: false,
      // },
      // Redirect /api-reference to /api-reference/overview
      {
        source: "/api-reference",
        destination: "/api-reference/overview",
        permanent: false,
      },
      {
        source: "/mapi-reference",
        destination: "/mapi-reference/overview",
        permanent: false,
      },
      // CLI guides redirects (plural to singular)
      {
        source: "/cli/guides",
        destination: "/cli/guide",
        permanent: true,
      },
      {
        source: "/cli/guides/file-structure",
        destination: "/cli/guide/file-structure",
        permanent: true,
      },
      {
        source: "/cli/guides/list",
        destination: "/cli/guide/list",
        permanent: true,
      },
      {
        source: "/cli/guides/get",
        destination: "/cli/guide/get",
        permanent: true,
      },
      {
        source: "/cli/guides/pull",
        destination: "/cli/guide/pull",
        permanent: true,
      },
      {
        source: "/cli/guides/push",
        destination: "/cli/guide/push",
        permanent: true,
      },
      {
        source: "/cli/guides/validate",
        destination: "/cli/guide/validate",
        permanent: true,
      },
      {
        source: "/cli/guides/activate",
        destination: "/cli/guide/activate",
        permanent: true,
      },
      {
        source: "/cli/guides/:path*",
        destination: "/cli/guide/:path*",
        permanent: true,
      },
      {
        source: "/concepts/commits",
        destination: "/version-control/commits",
        permanent: true,
      },
      {
        source: "/concepts/environments",
        destination: "/version-control/environments",
        permanent: true,
      },
      // CLI old paths redirects
      {
        source: "/cli/login",
        destination: "/cli/authentication/login",
        permanent: true,
      },
      {
        source: "/cli/logout",
        destination: "/cli/authentication/logout",
        permanent: true,
      },
      {
        source: "/cli/init",
        destination: "/cli/resources/init",
        permanent: true,
      },
      {
        source: "/cli/pull",
        destination: "/cli/resources/pull",
        permanent: true,
      },
      {
        source: "/cli/push",
        destination: "/cli/resources/push",
        permanent: true,
      },
      // CLI overview section redirects (old paths without /overview prefix)
      {
        source: "/cli/overview/introduction",
        destination: "/cli/overview",
        permanent: true,
      },
      // CLI branch overview redirect
      {
        source: "/cli/branch/overview",
        destination: "/cli/branch",
        permanent: true,
      },
      {
        source: "/integrations/sources/http",
        destination: "/integrations/sources/custom",
        permanent: true,
      },
      {
        source: "/integrations/sources/census",
        destination: "/integrations/sources/fivetran",
        permanent: true,
      },
    ];

    return [...markdownRedirects(redirects), ...redirects];
  },

  async rewrites() {
    // Resolve section URLs before Vercel looks up static files. A later
    // rewrite can serve the resource HTML for a /_next/data JSON request.
    const beforeFiles = [
      ...referenceRewrites(
        require("./data/specs/api/resources/_sections.json"),
      ),
      ...referenceRewrites(
        require("./data/specs/mapi/resources/_sections.json"),
      ),
    ];
    const afterFiles = [
      // OpenAPI specs at conventional paths
      // API spec (primary Knock API)
      {
        source: "/openapi.json",
        destination: "/api/openapi?spec=api&format=json",
      },
      {
        source: "/openapi.yaml",
        destination: "/api/openapi?spec=api&format=yaml",
      },
      // Management API spec
      {
        source: "/mapi/openapi.json",
        destination: "/api/openapi?spec=mapi&format=json",
      },
      {
        source: "/mapi/openapi.yaml",
        destination: "/api/openapi?spec=mapi&format=yaml",
      },
      // Also support /api-reference/openapi paths for discoverability
      {
        source: "/api-reference/openapi.json",
        destination: "/api/openapi?spec=api&format=json",
      },
      {
        source: "/api-reference/openapi.yaml",
        destination: "/api/openapi?spec=api&format=yaml",
      },
      {
        source: "/mapi-reference/openapi.json",
        destination: "/api/openapi?spec=mapi&format=json",
      },
      {
        source: "/mapi-reference/openapi.yaml",
        destination: "/api/openapi?spec=mapi&format=yaml",
      },
    ];
    return { beforeFiles, afterFiles };
  },
};

module.exports = withRemoteRefresh(nextConfig);
