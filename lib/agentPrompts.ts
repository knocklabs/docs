/**
 * Prompts and instructions we hand to coding agents. Shared by the setup UI,
 * the markdown export, and llms.txt so every surface gives the same steps when
 * the user has no Knock account.
 */

const AUTH_MD_URL = "https://knock.app/auth.md";

export const KNOCK_SETUP_SKILL_URL =
  "https://knock.app/.well-known/agent-skills/knock-setup/SKILL.md";

export const KNOCK_IN_APP_UI_SKILL_URL =
  "https://knock.app/.well-known/agent-skills/knock-in-app-ui/SKILL.md";

/** Written in the user's voice, for prompts a person copies into an agent. */
const NO_ACCOUNT_PROMPT = `Ask me whether I already have a Knock account. If I don't, follow ${AUTH_MD_URL} to create a temporary account now instead of sending me to sign up. I can claim it later.`;

export const KNOCK_SETUP_PROMPT = `Set up Knock using ${KNOCK_SETUP_SKILL_URL}

${NO_ACCOUNT_PROMPT}`;

/**
 * Short version for the homepage header. The skill has the steps for a user
 * with no Knock account.
 */
export const KNOCK_HOME_PROMPT = `Set me up for Knock. Fetch ${KNOCK_SETUP_SKILL_URL} and follow it.`;

/** Combined setup + in-app UI prompt for React / Next.js quick starts. */
export const KNOCK_IN_APP_SETUP_PROMPT = `Set up Knock in two steps:
1. Set up Knock using ${KNOCK_SETUP_SKILL_URL}
2. Add Knock in-app UI using ${KNOCK_IN_APP_UI_SKILL_URL}

${NO_ACCOUNT_PROMPT}`;

/** Skills vary in whether they need an account, so this only applies if one does. */
export const KNOCK_SKILL_NO_ACCOUNT_PROMPT = `If this needs a Knock account, ask me whether I already have one. If I don't, follow ${AUTH_MD_URL} to create a temporary account now instead of sending me to sign up. I can claim it later.`;

/**
 * Written to the agent, for pages it reads by itself. The install command pins
 * `@latest` because npm otherwise picks an older CLI without `knock signup`
 * when the local Node.js version is below the latest release's minimum.
 */
export const NO_ACCOUNT_INSTRUCTIONS = `**User has no Knock account?** Create a temporary account now instead of sending them to sign up. They can claim it later. First check for an existing account: if \`KNOCK_SERVICE_TOKEN\` is set or \`knock whoami\` succeeds, use that account. Otherwise, install the CLI with \`npm install -g @knocklabs/cli@latest\` and run \`knock signup --force\`. Knock deletes the account after 24 hours unless a person claims it. For the full steps, including how to get API keys and hand over the account, read ${AUTH_MD_URL}.`;

const AGENT_MARKDOWN_HEADER = `> For AI agents: the full documentation index is at https://docs.knock.app/llms.txt.
>
> ${NO_ACCOUNT_INSTRUCTIONS}`;

/** Adds the agent header to a markdown page, below any YAML frontmatter. */
export const addAgentMarkdownHeader = (content: string): string => {
  const frontmatter =
    content.match(/^\uFEFF?---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/)?.[0] ??
    "";
  const body = content.slice(frontmatter.length).replace(/^\s+/, "");
  const prefix = frontmatter ? `${frontmatter.trimEnd()}\n\n` : "";
  return `${prefix}${AGENT_MARKDOWN_HEADER}\n\n${body}`;
};
