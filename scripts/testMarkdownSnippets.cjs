// Run with: node --import tsx scripts/testMarkdownSnippets.cjs
const assert = require("node:assert/strict");
const {
  convertMultiLangCodeBlocksToMarkdown,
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

console.log("markdown snippet tests passed");
