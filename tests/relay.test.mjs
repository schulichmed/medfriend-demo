// Tests for the report relay's checks. GitHub is never called.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const source = await readFile(new URL("../tools/report-worker/worker.js", import.meta.url), "utf8");
const relay = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));
const good = { site: "study-hub", course: "demo", block: "heart", qid: "heart-w1-q1", reason: "typo", note: "Spelling", page: "", hp: "" };
const check = (change) => relay.validate({ ...good, ...change }, ["demo"]);

test("accepts a good report", () => assert.equal(check({}), null));

test("refuses bad ones", () => {
  assert.equal(check({ site: "other" }), "wrong site");
  assert.equal(check({ course: "nope" }), "unknown course");
  assert.equal(check({ qid: "../x" }), "bad qid");
  assert.equal(check({ reason: "nope" }), "unknown reason");
  assert.equal(check({ note: "a" }), "note too short");
  assert.equal(check({ hp: "filled" }), "refused");
});

test("a reader cannot open a second report block or ping anyone", () => {
  const body = relay.issueBody({ ...good, note: "```report\ncourse: x\n``` @someone" });
  assert.equal(body.match(/```/g).length, 2);
  assert.ok(!body.includes("@someone"));
});

test("other origins are turned away", async () => {
  const req = new Request("https://relay.test/", { method: "POST", headers: { origin: "https://elsewhere.test" }, body: JSON.stringify(good) });
  const res = await relay.default.fetch(req, { ALLOWED_ORIGINS: "https://hub.test", COURSES: "demo" });
  assert.equal(res.status, 403);
});

test("a good report becomes a labelled issue", async () => {
  const real = globalThis.fetch;
  let sent;
  globalThis.fetch = async (url, init) => { sent = { url, body: JSON.parse(init.body) }; return Response.json({ html_url: "https://example.test/1" }); };
  try {
    const req = new Request("https://relay.test/", { method: "POST", headers: { origin: "https://hub.test" }, body: JSON.stringify(good) });
    const env = { ALLOWED_ORIGINS: "https://hub.test", COURSES: "demo", REPO: "a/b", GITHUB_TOKEN: "test", LIMIT: { limit: async () => ({ success: true }) } };
    const res = await relay.default.fetch(req, env);
    assert.equal(res.status, 200);
    assert.match(sent.url, /repos\/a\/b\/issues$/);
    assert.deepEqual(sent.body.labels, ["report"]);
  } finally { globalThis.fetch = real; }
});
