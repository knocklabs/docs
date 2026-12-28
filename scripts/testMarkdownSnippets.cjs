// Run with: node --import tsx scripts/testMarkdownSnippets.cjs
const assert = require("node:assert/strict");
const {
  convertGetStartedToMarkdown,
  convertMultiLangCodeBlocksToMarkdown,
  convertSetupTabsToMarkdown,
} = require("../lib/mdxToLlmMarkdown.ts");

const page = convertMultiLangCodeBlocksToMarkdown(
  `Before.

<MultiLangCodeBlock
  snippet="workflows.trigger"
  title="Trigger a Knock workflow"
/>

After.`,
);
assert.match(
  page,
  /^Before\.\n\n\*\*Trigger a Knock workflow\*\*\n\ncURL:\n\n```bash\n/,
);
assert.match(page, /Node\.js:\n\n```javascript\nimport Knock from/);
assert.match(page, /\n```\n\nAfter\.$/);
assert.doesNotMatch(page, /MultiLangCodeBlock/);

// Samples inside an accordion keep its indentation, and blank lines stay empty.
const nested = convertMultiLangCodeBlocksToMarkdown(
  `  <Accordion>
    <MultiLangCodeBlock snippet="workflows.cancel" />
  </Accordion>`,
);
assert.match(nested, /\n {4}```javascript\n {4}\S/);
assert.doesNotMatch(nested, /[ \t]+\n/);

assert.throws(
  () =>
    convertMultiLangCodeBlocksToMarkdown(`<MultiLangCodeBlock snippet="x" />`),
  /Unknown code snippet/,
);

const getStarted = convertGetStartedToMarkdown(`Before.

  <GetStartedWithKnock
    install="npm install @knocklabs/react"
    publicKey="NEXT_PUBLIC_KNOCK_API_KEY"
  />

After.`);
assert.match(getStarted, /^Before\.\n\n {2}\*\*Get started with Knock\*\*\n/);
assert.match(getStarted, /\n {2}npm install @knocklabs\/react\n/);
assert.match(getStarted, /\n {2}knock signup --force\n/);
assert.match(
  getStarted,
  /-p type=public\n {2}NEXT_PUBLIC_KNOCK_API_KEY=\n {2}```/,
);
assert.doesNotMatch(getStarted, /type=secret|channel list|<GetStarted/);
assert.match(getStarted, /\n {2}\*\*Code\*\*\n[^]*\n {2}\*\*Dashboard\*\*\n/);
assert.match(
  getStarted,
  /\n {2}2\. Go to \[.*API keys.*\]\(.*\) and copy your public API key to `NEXT_PUBLIC_KNOCK_API_KEY`\.\n/,
);
assert.doesNotMatch(getStarted, /secret API key|channel ID/);
assert.match(getStarted, /\n\nAfter\.$/);

// A page that needs no values gets no empty code block.
assert.equal(
  convertGetStartedToMarkdown("<GetStartedWithKnock />").match(/```bash/g)
    .length,
  1,
);

assert.equal(
  convertSetupTabsToMarkdown(`Before.

  <SetupTabs>
    <SetupTab title="Dashboard">

    Click it.

    </SetupTab>
    <SetupTab title="Code">

    Run it.

    </SetupTab>
  </SetupTabs>

After.`),
  `Before.

    **Dashboard**

    Click it.

    **Code**

    Run it.

After.`,
);

// Whether the block starts open on the page doesn't change the markdown.
assert.equal(
  convertGetStartedToMarkdown("<GetStartedWithKnock defaultOpen />"),
  convertGetStartedToMarkdown("<GetStartedWithKnock />"),
);

// A page with its own dashboard tab only needs the code path.
assert.doesNotMatch(
  convertGetStartedToMarkdown("<GetStartedWithKnock codeOnly />"),
  /\*\*(Code|Dashboard)\*\*|dashboard\.knock\.app/,
);

console.log("markdown snippet tests passed");
