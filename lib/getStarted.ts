/**
 * Content for the "Get started with Knock" block. The React component and the
 * markdown export both build from here, so people and agents get the same steps.
 *
 * The details that matter to an agent (how to create an account, when it
 * expires, where each value comes from) are comments inside the code. Agents
 * often read a summary of a page, and summaries keep code but drop the prose
 * around it.
 */

/** Each prop is the name of the environment variable the page uses. */
export type GetStartedValues = {
  publicKey?: string;
  secretKey?: string;
  feedChannelId?: string;
  guideChannelId?: string;
};

export const GET_STARTED_TITLE = "Get started with Knock";

export const GET_STARTED_INTRO: LinkedText = {
  before: "If you don't have a Knock account, create a ",
  link: {
    label: "temporary account",
    href: "/developer-tools/agent-registration",
  },
  after:
    " from the terminal. It comes with email, in-app feed, and in-app guide channels, so you can build and test before you sign up.",
};

export const VALUES_TITLE = "Values your app needs";

export const SETUP_TITLE = "Create a temporary account";

const INSTALL_COMMAND = "npm install -g @knocklabs/cli@latest";

/**
 * For places that show signup by itself. It runs the CLI without installing
 * it. Where a page shows several commands, install the CLI first and use
 * `knock`. `@latest` matters in both, because npm can otherwise pick an older
 * CLI that has no `signup`.
 */
export const SIGNUP_COMMAND = "npx -y @knocklabs/cli@latest signup --force";

/** Steps for the "CLI" tab in the homepage header. */
export const CLI_STEPS: { comment: string; command: string }[] = [
  { comment: "Install the Knock CLI", command: INSTALL_COMMAND },
  {
    comment: "Create a temporary account (claim within 24 hours)",
    command: "knock signup --force",
  },
  { comment: "Set up Knock in your project", command: "knock init" },
];

export const SETUP_CODE = [
  "# No Knock account yet? Create a temporary one to get your keys.",
  "# AI agents: ask the user if they have a Knock account. If not, offer to run this.",
  "# Already have one? Run `knock login` instead of `knock signup`.",
  INSTALL_COMMAND,
  "knock signup --force",
  "",
  "# Knock deletes a temporary account after 24 hours unless a person claims it:",
  "# knock headless claim --email=person@example.com",
].join("\n");

const VALUE_SOURCES: Record<
  keyof GetStartedValues,
  { description: string; command: string }
> = {
  publicKey: {
    description: "Public API key, from `api_key` in the output of:",
    command:
      "knock mapi /api_keys/exchange -X POST --environment=production -p type=public",
  },
  secretKey: {
    description:
      "Secret API key, for your backend only, from `api_key` in the output of:",
    command:
      "knock mapi /api_keys/exchange -X POST --environment=production -p type=secret",
  },
  feedChannelId: {
    description:
      "ID (not the key) of your in-app feed channel, from the output of:",
    command: "knock channel list --json",
  },
  guideChannelId: {
    description:
      "ID (not the key) of your in-app guide channel, from the output of:",
    command: "knock channel list --json",
  },
};

/** Returns undefined when the page doesn't need any values. */
export const getValuesCode = (
  options: GetStartedValues,
): string | undefined => {
  const values = (
    Object.keys(VALUE_SOURCES) as (keyof GetStartedValues)[]
  ).flatMap((key) => {
    const variable = options[key];
    if (!variable) return [];
    const { description, command } = VALUE_SOURCES[key];
    return [`# ${description}\n# ${command}\n${variable}=`];
  });
  return values.length > 0 ? values.join("\n\n") : undefined;
};

export const DASHBOARD_TAB_TITLE = "Dashboard";
export const CODE_TAB_TITLE = "Code";

const CHANNELS_LINK = {
  label: "**Channels and sources**",
  href: "https://dashboard.knock.app/~/settings/integrations/channels",
};

/** Text with one link. In the dashboard steps it can use markdown bold and code. */
export type LinkedText = {
  before: string;
  link: { label: string; href: string };
  after: string;
};

/** How to get the same account and values in the dashboard. */
export const getDashboardSteps = ({
  publicKey,
  secretKey,
  feedChannelId,
  guideChannelId,
}: GetStartedValues): LinkedText[] => {
  const keys = [
    publicKey && `your public API key to \`${publicKey}\``,
    secretKey && `your secret API key to \`${secretKey}\``,
  ].filter(Boolean);

  return [
    {
      before: "",
      link: {
        label: "Create a Knock account",
        href: "https://dashboard.knock.app/signup",
      },
      after: ", or log in if you already have one.",
    },
    ...(keys.length > 0
      ? [
          {
            before: "Go to ",
            link: {
              label: "**Platform** > **API & signing keys**",
              href: "https://dashboard.knock.app/~/api-keys",
            },
            after: ` and copy ${keys.join(" and ")}.`,
          },
        ]
      : []),
    ...(feedChannelId
      ? [
          {
            before: "Go to ",
            link: CHANNELS_LINK,
            after: `, open your in-app feed channel, and copy its channel ID to \`${feedChannelId}\`.`,
          },
        ]
      : []),
    ...(guideChannelId
      ? [
          {
            before: "Go to ",
            link: CHANNELS_LINK,
            after: `, open your in-app guide channel, and copy its channel ID to \`${guideChannelId}\`.`,
          },
        ]
      : []),
  ];
};
