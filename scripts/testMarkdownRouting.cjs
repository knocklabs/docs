// Run after generating reference Markdown: node --import tsx scripts/testMarkdownRouting.cjs
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { NextRequest } = require("next/server");
const { proxy } = require("../proxy.ts");
const handler = require("../pages/api/md/[...slug].ts").default;
const {
  addAgentMarkdownHeader,
  KNOCK_IN_APP_SETUP_PROMPT,
  KNOCK_SETUP_PROMPT,
  NO_ACCOUNT_INSTRUCTIONS,
} = require("../lib/agentPrompts.ts");
const {
  FREE_PLAN_SUMMARY,
  KNOCK_SUMMARY,
  PRODUCT_OVERVIEWS,
} = require("../lib/knockFacts.ts");
const { compile, match } = require("next/dist/compiled/path-to-regexp");
const { findSimilarPages, readDocsPages } = require("../lib/similarPages.ts");
const { convertAgentSetupToMarkdown } = require("../lib/mdxToLlmMarkdown.ts");

function response() {
  return {
    code: 200,
    headers: {},
    body: undefined,
    status(code) {
      this.code = code;
      return this;
    },
    setHeader(name, value) {
      this.headers[name] = value;
      return this;
    },
    send(body) {
      this.body = body;
      return this;
    },
  };
}

async function main() {
  const markdownHome = proxy(
    new NextRequest("https://docs.knock.app/", {
      headers: { accept: "text/markdown" },
    }),
  );
  assert.equal(
    markdownHome.headers.get("x-middleware-rewrite"),
    "https://docs.knock.app/llms.txt",
  );
  assert.equal(
    markdownHome.headers.get("Content-Type"),
    "text/markdown; charset=utf-8",
  );
  assert.equal(markdownHome.headers.get("Vary"), "Accept, Accept-Encoding");

  const markdownHomeBody = fs.readFileSync(
    path.join(process.cwd(), "public", "llms.txt"),
    "utf8",
  );
  assert.match(markdownHomeBody, /^# Knock Documentation/);
  assert.ok(markdownHomeBody.length > 500);
  // The no-account steps come before the first section of links.
  assert.ok(
    markdownHomeBody.split("\n## ")[0].includes(NO_ACCOUNT_INSTRUCTIONS),
  );

  // Agents often read one page, so each of these says what Knock is and costs.
  for (const file of [
    "llms.txt",
    "getting-started/quick-start/general.md",
    "getting-started/quick-start/nextjs.md",
    "getting-started/quick-start/react.md",
  ]) {
    const body = fs.readFileSync(
      path.join(process.cwd(), "public", file),
      "utf8",
    );
    assert.ok(body.includes(KNOCK_SUMMARY), `${file} says what Knock is`);
    assert.ok(body.includes(FREE_PLAN_SUMMARY), `${file} has the Free plan`);
  }
  const llmsIndex = fs.readFileSync(
    path.join(process.cwd(), "public/llms.txt"),
    "utf8",
  );
  for (const { title, href, description } of PRODUCT_OVERVIEWS) {
    assert.ok(
      llmsIndex.includes(`- [${title}](${href}.md): ${description}`),
      `llms.txt says when to use ${title}`,
    );
  }

  assert.equal(
    proxy(new NextRequest("https://docs.knock.app/index.md")).headers.get(
      "x-middleware-rewrite",
    ),
    "https://docs.knock.app/llms.txt",
  );

  const htmlHome = proxy(
    new NextRequest("https://docs.knock.app/", {
      headers: { accept: "text/html" },
    }),
  );
  assert.equal(htmlHome.headers.get("x-middleware-rewrite"), null);
  assert.equal(htmlHome.headers.get("Content-Type"), null);
  assert.equal(htmlHome.headers.get("Vary"), "Accept, Accept-Encoding");

  for (const pathname of [
    "/api/md/cli",
    "/api/search",
    "/openapi.yaml",
    "/mapi/openapi.yml",
  ]) {
    const result = proxy(
      new NextRequest(`https://docs.knock.app${pathname}`, {
        headers: { accept: "text/markdown" },
      }),
    );
    assert.equal(result.headers.get("x-middleware-rewrite"), null, pathname);
  }
  for (const pathname of [
    "/does-not-exist",
    "/api-reference/does-not-exist",
    "/cli/does-not-exist",
    "/mapi-reference/does-not-exist",
  ]) {
    const result = proxy(
      new NextRequest(`https://docs.knock.app${pathname}?slug=cli`, {
        headers: { accept: "text/markdown" },
      }),
    );
    assert.equal(
      result.headers.get("x-middleware-rewrite"),
      `https://docs.knock.app/api/md${pathname}`,
    );
    const res = response();
    await handler(
      { method: "GET", query: { slug: pathname.slice(1).split("/") } },
      res,
    );
    assert.equal(res.code, 404, pathname);
    assert.match(res.headers["Content-Type"], /text\/markdown/);
    assert.match(res.body, /^# 404/);
    for (const link of [
      "/sitemap.xml",
      "/llms.txt",
      "/llms-full.txt",
      "/api/search",
    ])
      assert.ok(res.body.includes(link));
  }
  // A 404 suggests real pages with a similar URL, and none for gibberish.
  const similarTo = (pathname) =>
    findSimilarPages(pathname, pages).map(({ url }) => url);
  const pages = await readDocsPages();
  assert.ok(pages.length > 500);
  // Every page that llms.txt and the reference indexes link to has Markdown.
  for (const { url } of pages) {
    const file = path.join(process.cwd(), "public", url);
    assert.ok(
      fs.existsSync(`${file}.md`) || fs.existsSync(`${file}/index.md`),
      url,
    );
  }
  // Agents cut off long files, so the indexes only hold links.
  for (const file of [
    "llms.txt",
    "api-reference.md",
    "mapi-reference.md",
    "cli.md",
  ]) {
    const { size } = fs.statSync(path.join(process.cwd(), "public", file));
    assert.ok(size < 100_000, `${file} is ${size} bytes`);
  }
  for (const [requested, expected] of [
    ["/docs/quickstart", "/getting-started/quick-start/general"],
    ["/workflows/trigger.md", "/api-reference/workflows/trigger"],
    ["/concept/worflows", "/concepts/workflows"],
  ])
    assert.equal(similarTo(requested)[0], expected, requested);
  assert.ok(similarTo("/docs/api-keys").includes("/developer-tools/api-keys"));
  assert.deepEqual(similarTo("/zzz-nothing"), []);
  assert.deepEqual(similarTo("/"), []);
  const missing = response();
  await handler(
    { method: "GET", query: { slug: ["concepts", "workflow-triggers"] } },
    missing,
  );
  assert.equal(missing.code, 404);
  assert.match(
    missing.body,
    /## Similar pages\n\n- \[[^\]]+\]\(\/api-reference\/workflows\/trigger\.md\)/,
  );

  // Redirects also cover .md URLs, and end at a page that has Markdown.
  // Otherwise the config starts a server that keeps this process running.
  process.env.NODE_ENV = "production";
  const nextConfig = await require("../next.config.js");
  const redirects = await nextConfig.redirects();
  const follow = (pathname) => {
    for (const { source, destination } of redirects) {
      const matched = match(source)(pathname);
      if (!matched || !destination.startsWith("/")) continue;
      return follow(
        compile(destination.split("#")[0], { validate: false })(matched.params),
      );
    }
    return pathname;
  };
  assert.equal(
    follow("/guides/customer-webhooks.md"),
    "/tutorials/customer-webhooks.md",
  );
  assert.equal(follow("/api-reference.md"), "/api-reference.md");
  for (const { source, destination } of redirects) {
    if (/[:(]|\.md$/.test(source) || !destination.startsWith("/")) continue;

    const target = follow(`${source}.md`);
    const slug = target.slice(1, -".md".length).split("/");
    const res = response();
    await handler({ method: "GET", query: { slug } }, res);
    assert.equal(res.code, 200, `${source}.md ends at ${target}`);
  }

  const direct = proxy(
    new NextRequest("https://docs.knock.app/does-not-exist.md"),
  );
  assert.equal(
    direct.headers.get("x-middleware-rewrite"),
    "https://docs.knock.app/api/md/does-not-exist",
  );
  const html = proxy(
    new NextRequest("https://docs.knock.app/concepts/workflows", {
      headers: { accept: "text/markdown;q=0, text/html" },
    }),
  );
  assert.equal(html.headers.get("x-middleware-rewrite"), null);
  assert.equal(html.headers.get("Vary"), "Accept, Accept-Encoding");

  for (const slug of [
    ["..", "public-other", "secret"],
    ["../README"],
    ["..\\README"],
    ["nul\0"],
  ]) {
    const res = response();
    await handler({ method: "GET", query: { slug } }, res);
    assert.equal(res.code, 400);
  }
  for (const method of ["GET", "HEAD"]) {
    for (const slug of [
      ["cli"],
      ["api-reference", "users", "get"],
      ["mapi-reference"],
    ]) {
      const res = response();
      await handler({ method, query: { slug } }, res);
      assert.equal(res.code, 200, slug.join("/"));
      assert.match(res.headers["Content-Type"], /text\/markdown/);
      assert.equal(res.headers.Vary, "Accept, Accept-Encoding");
      if (method === "HEAD") assert.equal(res.body, "");
      else assert.ok(res.body.includes(NO_ACCOUNT_INSTRUCTIONS));
    }
  }
  // Quick starts export the agent prompt that the page shows in a component.
  for (const [page, prompt] of [
    ["general", KNOCK_SETUP_PROMPT],
    ["react", KNOCK_IN_APP_SETUP_PROMPT],
    ["nextjs", KNOCK_IN_APP_SETUP_PROMPT],
  ]) {
    const res = response();
    await handler(
      {
        method: "GET",
        query: { slug: ["getting-started", "quick-start", page] },
      },
      res,
    );
    assert.equal(res.code, 200, page);
    assert.match(res.body, /^---\n[\s\S]*?\n---\n\n> For AI agents:/, page);
    assert.ok(res.body.includes(prompt), page);
    assert.ok(!res.body.includes("AgentFirstSetup"), page);
  }
  assert.match(
    addAgentMarkdownHeader("# Title"),
    /^> For AI[\s\S]*\n\n# Title$/,
  );
  const customPrompt = convertAgentSetupToMarkdown(
    "<AgentFirstSetup\n  prompt={`Render <Feed> in the app.`}\n>\n\nSteps\n\n</AgentFirstSetup>",
  );
  assert.match(customPrompt, /```text\nRender <Feed> in the app\.\n```/);
  assert.match(customPrompt, /Steps/);

  const res = response();
  await handler({ method: "POST", query: { slug: ["cli"] } }, res);
  assert.equal(res.code, 405);
  assert.equal(res.headers.Allow, "GET, HEAD");
  console.log(
    "PASS: Markdown and HTML negotiation, cache-safe headers, bodies, routing, recovery links, HEAD, method guard, and traversal checks",
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
