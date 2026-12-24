// node tools/check.js
const assert = require("node:assert/strict");
const L = require("../logic.js");
assert.equal(L.route(true, true), "gemini");
assert.equal(L.route(false, true), "groq");
assert.equal(L.route(false, false), "offline");
assert.equal(Object.keys(L.FALLBACKS).length, 6);
assert.match(L.act("reporter", "submitted", "corroborate").message, /role is required/);
assert.match(L.act("verifier", "submitted", "prepare").message, /corroborated evidence/);
assert.equal(L.act("verifier", "corroborated", "prepare").status, "awaiting_approval");
assert.equal(L.act("verifier", "awaiting_approval", "dispatch").ok, false);
assert.equal(L.act("national_desk", "awaiting_approval", "dispatch").status, "dispatched");
assert.deepEqual(L.readMethods('Sure! {"natural":["a"],"organic":["b"]} Hope it helps'), { natural: ["a"], organic: ["b"] });
assert.deepEqual(L.readMethods('{"Natural methods":["a"],"organic":"b"}'), { natural: ["a"], organic: [] });
for (const bad of ["", "sorry", "{broken", '{"natural":[}']) assert.deepEqual(L.readMethods(bad), { natural: [], organic: [] });
console.log("demo rules ok");
