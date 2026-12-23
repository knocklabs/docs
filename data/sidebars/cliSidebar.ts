import { SidebarContent } from "../types";

export const CLI_SIDEBAR: SidebarContent[] = [
  {
    title: "Getting started",
    slug: "/cli/overview",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/installation", title: "Install the Knock CLI" },
      { slug: "/authentication", title: "Authentication" },
      { slug: "/commands", title: "Commands" },
      { slug: "/making-changes", title: "Make and release a change" },
      { slug: "/global-flags", title: "Global flags" },
      { slug: "/configuring-your-project", title: "Configuring your project" },
      { slug: "/directory-structure", title: "Directory structure" },
    ],
    sidebarMenuDefaultOpen: true,
  },

  {
    title: "Agent",
    slug: "/cli/agent",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/run", title: "Run a prompt" },
    ],
  },

  {
    title: "Assets",
    slug: "/cli/asset",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/upload", title: "Upload asset" },
      { slug: "/archive", title: "Archive asset" },
    ],
  },

  {
    title: "Audiences",
    slug: "/cli/audience",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/list", title: "List audiences" },
      { slug: "/get", title: "Get audience" },
      { slug: "/new", title: "Create a new audience" },
      { slug: "/pull", title: "Pull audiences" },
      { slug: "/push", title: "Push audiences" },
      { slug: "/validate", title: "Validate audience" },
      { slug: "/open", title: "Open audience" },
      { slug: "/archive", title: "Archive audience" },
      { slug: "/discard", title: "Discard audience changes" },
    ],
  },

  {
    title: "Authentication",
    slug: "/cli/authentication",
    pages: [
      { slug: "/login", title: "Login" },
      { slug: "/logout", title: "Logout" },
      { slug: "/whoami", title: "Check the current account" },
    ],
  },

  {
    title: "Branches",
    slug: "/cli/branch",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/list", title: "List branches" },
      { slug: "/create", title: "Create branches" },
      { slug: "/delete", title: "Delete branches" },
      { slug: "/switch", title: "Switch to a branch" },
      { slug: "/exit", title: "Exit a branch" },
      { slug: "/rebase", title: "Rebase branch" },
      { slug: "/merge", title: "Merge branch" },
    ],
  },

  {
    title: "Broadcasts",
    slug: "/cli/broadcast",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/list", title: "List broadcasts" },
      { slug: "/get", title: "Get broadcast" },
      { slug: "/new", title: "Create a new broadcast" },
      { slug: "/pull", title: "Pull broadcasts" },
      { slug: "/push", title: "Push broadcasts" },
      { slug: "/validate", title: "Validate broadcast" },
      { slug: "/run", title: "Run broadcast" },
      { slug: "/send", title: "Send broadcast" },
      { slug: "/cancel", title: "Cancel broadcast" },
      { slug: "/open", title: "Open broadcast" },
      { slug: "/archive", title: "Archive broadcast" },
      { slug: "/unarchive", title: "Unarchive broadcast" },
    ],
  },

  {
    title: "Channels",
    slug: "/cli/channel",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/list", title: "List channels" },
    ],
  },

  {
    title: "Commits",
    slug: "/cli/commit",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/list", title: "List commits" },
      { slug: "/get", title: "Get commits" },
      { slug: "/all", title: "Commit changes" },
      { slug: "/promote", title: "Promote changes" },
      { slug: "/revert", title: "Revert commit" },
    ],
  },

  {
    title: "Email layouts",
    slug: "/cli/email-layout",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/list", title: "List email layouts" },
      { slug: "/get", title: "Get email layout" },
      { slug: "/new", title: "Create a new email layout" },
      { slug: "/pull", title: "Pull email layouts" },
      { slug: "/push", title: "Push email layouts" },
      { slug: "/validate", title: "Validate email layout" },
      { slug: "/open", title: "Open email layout" },
    ],
  },

  {
    title: "Environments",
    slug: "/cli/environment",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/list", title: "List environments" },
    ],
  },

  {
    title: "Feedback",
    slug: "/cli/feedback",
    pages: [{ slug: "/", title: "Send feedback" }],
  },

  {
    title: "Goals",
    slug: "/cli/goal",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/list", title: "List goals" },
      { slug: "/get", title: "Get goal" },
      { slug: "/new", title: "Create a new goal" },
      { slug: "/pull", title: "Pull goals" },
      { slug: "/push", title: "Push goals" },
      { slug: "/validate", title: "Validate goal" },
      { slug: "/open", title: "Open goal" },
      { slug: "/clone", title: "Clone goal" },
      { slug: "/archive", title: "Archive goal" },
    ],
  },

  {
    title: "Guides",
    slug: "/cli/guide",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/list", title: "List guides" },
      { slug: "/get", title: "Get guide" },
      { slug: "/list-groups", title: "List guide groups" },
      { slug: "/get-group", title: "Get guide group" },
      { slug: "/new", title: "Create a new guide" },
      { slug: "/pull", title: "Pull guides" },
      { slug: "/push", title: "Push guides" },
      { slug: "/validate", title: "Validate guide" },
      { slug: "/activate", title: "Activate guide" },
      { slug: "/open", title: "Open guide" },
      { slug: "/generate-types", title: "Generate types" },
      { slug: "/archive", title: "Archive guide" },
      { slug: "/unarchive", title: "Unarchive guide" },
      { slug: "/discard", title: "Discard guide changes" },
    ],
  },

  {
    title: "Headless accounts",
    slug: "/cli/headless",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/signup", title: "Create a temporary account" },
      { slug: "/status", title: "Check account status" },
      { slug: "/claim", title: "Hand off an account" },
    ],
  },

  {
    title: "Managing resources",
    slug: "/cli/resources",
    pages: [
      { slug: "/init", title: "Initialize a new project" },
      { slug: "/pull", title: "Pull all resources" },
      { slug: "/push", title: "Push all resources" },
    ],
  },

  {
    title: "Management API",
    slug: "/cli/mapi",
    pages: [
      { slug: "/", title: "Send a request" },
      { slug: "/list", title: "List endpoints" },
    ],
  },

  {
    title: "Message types",
    slug: "/cli/message-type",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/list", title: "List message types" },
      { slug: "/get", title: "Get message type" },
      { slug: "/new", title: "Create a new message type" },
      { slug: "/pull", title: "Pull message types" },
      { slug: "/push", title: "Push message types" },
      { slug: "/validate", title: "Validate message type" },
      { slug: "/open", title: "Open message type" },
    ],
  },

  {
    title: "Partials",
    slug: "/cli/partial",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/list", title: "List partials" },
      { slug: "/get", title: "Get partial" },
      { slug: "/new", title: "Create a new partial" },
      { slug: "/pull", title: "Pull partials" },
      { slug: "/push", title: "Push partials" },
      { slug: "/validate", title: "Validate partial" },
      { slug: "/open", title: "Open partial" },
      { slug: "/archive", title: "Archive partial" },
      { slug: "/unarchive", title: "Unarchive partial" },
      { slug: "/discard", title: "Discard partial changes" },
    ],
  },

  {
    title: "Preference categories",
    slug: "/cli/preference-category",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/list", title: "List preference categories" },
      { slug: "/get", title: "Get preference category" },
      { slug: "/pull", title: "Pull preference categories" },
      { slug: "/push", title: "Push preference categories" },
    ],
  },

  {
    title: "Reusable requests",
    slug: "/cli/reusable-request",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/list", title: "List reusable requests" },
      { slug: "/get", title: "Get reusable request" },
      { slug: "/new", title: "Create a new reusable request" },
      { slug: "/pull", title: "Pull reusable requests" },
      { slug: "/push", title: "Push reusable requests" },
      { slug: "/validate", title: "Validate reusable request" },
      { slug: "/archive", title: "Archive reusable request" },
      { slug: "/unarchive", title: "Unarchive reusable request" },
      { slug: "/discard", title: "Discard reusable request changes" },
    ],
  },

  {
    title: "Schemas",
    slug: "/cli/schema",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/pull", title: "Pull schemas" },
      { slug: "/push", title: "Push schemas" },
    ],
  },

  {
    title: "Sources",
    slug: "/cli/source",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/list", title: "List sources" },
      { slug: "/get", title: "Get source" },
    ],
  },

  {
    title: "Tags",
    slug: "/cli/tag",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/list", title: "List tags" },
      { slug: "/get", title: "Get tag" },
      { slug: "/pull", title: "Pull tags" },
      { slug: "/push", title: "Push tags" },
    ],
  },

  {
    title: "Translations",
    slug: "/cli/translation",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/list", title: "List translations" },
      { slug: "/get", title: "Get translations" },
      { slug: "/pull", title: "Pull translations" },
      { slug: "/push", title: "Push translations" },
      { slug: "/validate", title: "Validate translations" },
    ],
  },

  {
    title: "Variables",
    slug: "/cli/variable",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/list", title: "List variables" },
      { slug: "/get", title: "Get variable" },
      { slug: "/new", title: "Create a new variable" },
      { slug: "/set", title: "Set variable" },
      { slug: "/pull", title: "Pull variables" },
      { slug: "/push", title: "Push variables" },
      { slug: "/delete", title: "Delete variable" },
    ],
  },

  {
    title: "Warehouse syncs",
    slug: "/cli/warehouse-sync",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/list", title: "List warehouse syncs" },
      { slug: "/get", title: "Get warehouse sync" },
      { slug: "/pull", title: "Pull warehouse syncs" },
      { slug: "/push", title: "Push warehouse syncs" },
      { slug: "/validate", title: "Validate warehouse sync" },
      { slug: "/run", title: "Run warehouse sync" },
      { slug: "/runs", title: "List warehouse sync runs" },
      { slug: "/open", title: "Open warehouse sync" },
    ],
  },

  {
    title: "Warehouses",
    slug: "/cli/warehouse",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/list", title: "List warehouses" },
      { slug: "/get", title: "Get warehouse" },
    ],
  },

  {
    title: "Workflows",
    slug: "/cli/workflow",
    pages: [
      { slug: "/", title: "Overview" },
      { slug: "/file-structure", title: "File structure" },
      { slug: "/list", title: "List workflows" },
      { slug: "/get", title: "Get workflow" },
      { slug: "/new", title: "Create a new workflow" },
      { slug: "/pull", title: "Pull workflows" },
      { slug: "/push", title: "Push workflows" },
      { slug: "/run", title: "Run workflow" },
      { slug: "/validate", title: "Validate workflow" },
      { slug: "/activate", title: "Activate workflow" },
      { slug: "/open", title: "Open workflow" },
      { slug: "/generate-types", title: "Generate types" },
      { slug: "/archive", title: "Archive workflow" },
      { slug: "/unarchive", title: "Unarchive workflow" },
      { slug: "/discard", title: "Discard workflow changes" },
    ],
  },
];
