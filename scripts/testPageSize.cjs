// Fails when the built HTML pages get too large for people and AI agents to
// load. Run after `next build` with: node scripts/testPageSize.cjs
const fs = require("node:fs");
const path = require("node:path");

const KB = 1024;
const MAX_REFERENCE_PAGE = 1500 * KB;
const MAX_PAGE = 650 * KB;
// Catches growth in what every page shares, like the sidebar.
const MAX_MEDIAN = 225 * KB;

const directory = process.argv[2] ?? ".next/server/pages";
const pages = fs
  .readdirSync(directory, { recursive: true })
  .filter((file) => file.endsWith(".html"))
  .map((file) => ({
    file,
    size: fs.statSync(path.join(directory, file)).size,
    limit: /^m?api-reference\b/.test(file) ? MAX_REFERENCE_PAGE : MAX_PAGE,
  }))
  .sort((a, b) => b.size - a.size);

if (pages.length < 500) {
  throw new Error(`Expected at least 500 built pages, found ${pages.length}`);
}

const kb = (bytes) => `${Math.round(bytes / KB)} KB`;
const median = pages[Math.floor(pages.length / 2)].size;
const errors = pages
  .filter(({ size, limit }) => size > limit)
  .map(({ file, size, limit }) => `${file}: ${kb(size)} (limit ${kb(limit)})`);
if (median > MAX_MEDIAN) {
  errors.push(`Median page: ${kb(median)} (limit ${kb(MAX_MEDIAN)})`);
}

if (errors.length > 0) {
  console.error(
    [
      "These pages are too large:",
      ...errors.map((error) => `- ${error}`),
      "",
      "Common causes are Telegraph components repeated hundreds of times, which",
      "write their styles inline (use a class in styles/repeated.css instead),",
      "and large data returned from getStaticProps. If the page needs to be this",
      "large, raise the limit in scripts/testPageSize.cjs.",
    ].join("\n"),
  );
  process.exit(1);
}

console.log(
  `page size tests passed: ${pages.length} pages, median ${kb(median)}, ` +
    `largest ${kb(pages[0].size)} (${pages[0].file})`,
);
