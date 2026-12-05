import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { createApp, getAgentRouterApiKey, parseAnswers } from "../server.js";

let server;
let baseUrl;

before(async () => {
  server = createApp().listen(0, "127.0.0.1");
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
});

test("image listing only returns webp names without cross-origin access", async () => {
  const response = await fetch(`${baseUrl}/api/images`);
  const filenames = await response.json();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("access-control-allow-origin"), null);
  assert.ok(Array.isArray(filenames));
  assert.ok(filenames.every(filename => typeof filename === "string" && /\.webp$/i.test(filename)));
});

test("answer parser accepts JSON arrays and fenced JSON but rejects objects", () => {
  assert.deepEqual(parseAnswers('["A","B","AB"]'), ["A", "B", "AB"]);
  assert.deepEqual(parseAnswers('```json\n["C"]\n```'), ["C"]);
  assert.throws(() => parseAnswers('{"answers":["A"]}'));
});

test("AgentRouter client prefers the Codex user key and retains the local desktop fallback", () => {
  const previousCodexKey = process.env.CODEX_GATEWAY_API_KEY;
  const previousAgentRouterKey = process.env.AGENT_ROUTER_API_KEY;
  try {
    process.env.AGENT_ROUTER_API_KEY = "legacy-key";
    process.env.CODEX_GATEWAY_API_KEY = "codex-user-key";
    assert.equal(getAgentRouterApiKey(), "codex-user-key");
    delete process.env.CODEX_GATEWAY_API_KEY;
    assert.equal(getAgentRouterApiKey(), "legacy-key");
    delete process.env.AGENT_ROUTER_API_KEY;
    assert.throws(getAgentRouterApiKey, /CODEX_GATEWAY_API_KEY|AGENT_ROUTER_API_KEY/);
  } finally {
    if (previousCodexKey === undefined) delete process.env.CODEX_GATEWAY_API_KEY;
    else process.env.CODEX_GATEWAY_API_KEY = previousCodexKey;
    if (previousAgentRouterKey === undefined) delete process.env.AGENT_ROUTER_API_KEY;
    else process.env.AGENT_ROUTER_API_KEY = previousAgentRouterKey;
  }
});

test("malformed JSON receives a client error", async () => {
  const response = await fetch(`${baseUrl}/api/solve`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{"
  });
  assert.equal(response.status, 400);
});

test("image endpoint serves listed exam images", async () => {
  const filenames = await (await fetch(`${baseUrl}/api/images`)).json();
  if (!filenames.length) return;
  const response = await fetch(`${baseUrl}/images/${encodeURIComponent(filenames[0])}`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /image\/webp/);
});

test("exam source endpoint serves only images declared by that exam", async () => {
  const response = await fetch(`${baseUrl}/exam-sources/fe-su22/1.jpg`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /image\/jpeg/);
  const missing = await fetch(`${baseUrl}/exam-sources/fe-su22/not-an-exam-image.jpg`);
  assert.equal(missing.status, 404);
});

test("solve endpoint rejects remote image URLs before calling the AI service", async () => {
  const response = await fetch(`${baseUrl}/api/solve`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ imageUrl: "https://example.com/image.webp" })
  });
  assert.equal(response.status, 400);
  assert.match((await response.json()).error, /Only accept|Chỉ chấp nhận/);
});

test("solve endpoint reports a missing AI key without contacting the provider", async () => {
  const filenames = await (await fetch(`${baseUrl}/api/images`)).json();
  if (!filenames.length) return;
  const previousCodexKey = process.env.CODEX_GATEWAY_API_KEY;
  const previousAgentRouterKey = process.env.AGENT_ROUTER_API_KEY;
  delete process.env.CODEX_GATEWAY_API_KEY;
  delete process.env.AGENT_ROUTER_API_KEY;
  try {
    const response = await fetch(`${baseUrl}/api/solve`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ imageUrl: `${baseUrl}/images/${encodeURIComponent(filenames[0])}` })
    });
    assert.equal(response.status, 500);
    assert.match((await response.json()).error, /CODEX_GATEWAY_API_KEY|AGENT_ROUTER_API_KEY/);
  } finally {
    if (previousCodexKey === undefined) delete process.env.CODEX_GATEWAY_API_KEY;
    else process.env.CODEX_GATEWAY_API_KEY = previousCodexKey;
    if (previousAgentRouterKey === undefined) delete process.env.AGENT_ROUTER_API_KEY;
    else process.env.AGENT_ROUTER_API_KEY = previousAgentRouterKey;
  }
});
