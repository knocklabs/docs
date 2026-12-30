// Run after yarn split-specs. Use the production config to avoid starting
// the development refresh server, and provide Next's usual Node global.
process.env.NODE_ENV = "production";
globalThis.AsyncLocalStorage ??= require("node:async_hooks").AsyncLocalStorage;
const assert = require("node:assert/strict");
const {
  getRewrittenUrl,
  unstable_getResponseFromNextConfig,
} = require("next/experimental/testing/server");
const { getAtPointer } = require("../lib/jsonPointer.ts");
const { expandJson } = require("../lib/sharedJson.ts");
const {
  getResourcePaths,
  getSplitResourceData,
} = require("../lib/openApiSpec.ts");

function checkSchemaTargets(resource, schemas) {
  for (const ref of Object.values(resource.models ?? {})) {
    assert.ok(getAtPointer({ components: { schemas } }, ref.slice(1)), ref);
  }
  for (const subresource of Object.values(resource.subresources ?? {})) {
    checkSchemaTargets(subresource, schemas);
  }
}

async function main() {
  // Each resource is rendered once. Every linked model must still be
  // resolvable from that page's split spec, including nested JSON pointers.
  for (const spec of ["api", "mapi"]) {
    const paths = await getResourcePaths(spec);
    for (const { params } of paths) {
      assert.deepEqual(params.slug, []);
      const sharedData = await getSplitResourceData(spec, params.resource);
      assert.ok(sharedData, params.resource);
      const data = expandJson(sharedData);
      checkSchemaTargets(data.resource, data.schemas);
    }
  }

  const nextConfig = await require("../next.config.js");
  const origin = "https://docs.knock.app";
  // Vercel normalizes /_next/data/<build>/...json before looking up files.
  // The normalized path must already resolve to the resource at that point.
  const { beforeFiles = [] } = await nextConfig.rewrites();
  const dataResponse = await unstable_getResponseFromNextConfig({
    nextConfig: { ...nextConfig, rewrites: async () => beforeFiles },
    url: origin + "/api-reference/workflows/trigger",
    headers: { "x-nextjs-data": "1" },
  });
  assert.equal(
    getRewrittenUrl(dataResponse),
    origin + "/api-reference/workflows",
  );

  for (const [path, destination] of [
    ["/api-reference/users/get", "/api-reference/users"],
    ["/api-reference/users/feeds/list_items", "/api-reference/users"],
    ["/api-reference/$shared/schemas/condition", "/api-reference/$shared"],
    ["/api-reference/%24shared/schemas/condition", "/api-reference/$shared"],
    ["/api-reference/overview/api-keys", "/api-reference/overview"],
    ["/mapi-reference/workflows/schemas/workflow", "/mapi-reference/workflows"],
    ["/mapi-reference/overview/authentication", "/mapi-reference/overview"],
    // Real pages, unknown sections and Markdown URLs must not be rewritten.
    ["/api-reference/users", null],
    ["/api-reference/users/unknown", null],
    ["/api-reference/users/get/extra", null],
    ["/api-reference/users/get.md", null],
    ["/mapi-reference/overview/unknown", null],
  ]) {
    const response = await unstable_getResponseFromNextConfig({
      nextConfig,
      url: origin + path,
    });
    assert.equal(
      getRewrittenUrl(response),
      destination && origin + destination,
      path,
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
