// Run with: node --import tsx scripts/testSharedJson.cjs
const assert = require("node:assert/strict");
const { expandJson, shareJson } = require("../lib/sharedJson.ts");

const user = () => ({
  type: "object",
  description: "A user. ".repeat(20),
  properties: { id: { type: "string" }, tags: [] },
});
const data = {
  first: user(),
  list: [user(), { nested: user() }, null, 1, "text", true],
  // Same values in a different order, so not the same JSON.
  reordered: { b: { x: 1, y: 2 }, a: { y: 2, x: 1 } },
  empty: {},
};
const before = JSON.stringify(data);

const sent = JSON.stringify(shareJson(data));
assert.equal(sent.split("A user. ".repeat(20)).length - 1, 1);
assert.equal(JSON.stringify(expandJson(JSON.parse(sent))), before);
assert.equal(JSON.stringify(data), before);

assert.equal(expandJson(shareJson("text")), "text");
assert.deepEqual(expandJson(shareJson([])), []);
assert.throws(() => shareJson({ $dup: 1 }), /\$dup/);

console.log("shared JSON tests passed");
