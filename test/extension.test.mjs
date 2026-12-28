// Runs the extension scripts against stubbed chrome.* and fetch. No API key,
// no browser: `node --test test/`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const src = (f) => readFileSync(new URL(`../extension/src/${f}`, import.meta.url), "utf8");

function chromeStub() {
  const sent = [], listeners = [], store = { apiKey: "sk-test" }, session = {};
  return {
    sent, listeners, session,
    runtime: { onMessage: { addListener: (fn) => listeners.push(fn) }, sendMessage: (m) => sent.push(m), lastError: null },
    storage: {
      local: { get: (_k, cb) => cb(store), set: (o, cb) => { Object.assign(store, o); cb && cb(); } },
      session: { set: (o) => Object.assign(session, o), get: (_k, cb) => cb(session) },
    },
    action: { setBadgeText() {}, setBadgeBackgroundColor() {} },
    tabs: { sendMessage: (id, m) => { sent.push({ to: id, ...m }); return Promise.resolve(); }, query() {}, get: async (id) => ({ id, url: "https://a.example/1" }) },
  };
}

const GOOD = {
  headline_rewrite: "h", common_ground: "c", clearframe_summary: "s", what_to_ask: ["q"],
  manipulation_layer: { score: 70, label: "Heavy", techniques: [] },
  side_a: { label: "a", steelman: "a", what_they_get_right: "a", what_they_leave_out: "a" },
  side_b: { label: "b", steelman: "b", what_they_get_right: "b", what_they_leave_out: "b" },
};

function loadBackground(reply) {
  const chrome = chromeStub(); const calls = [];
  const fetch = async (url, init) => { calls.push(JSON.parse(init.body)); return { ok: true, json: async () => reply }; };
  const ctx = vm.createContext({ chrome, fetch, console });
  ctx.importScripts = (f) => vm.runInContext(src(f), ctx);
  vm.runInContext(src("background.js"), ctx);
  const analyze = (msg) => new Promise((res) => chrome.listeners[0](msg, {}, res));
  return { chrome, calls, analyze };
}

test("request uses a live model, structured output and room for the full reply", async () => {
  const { calls, analyze } = loadBackground({ stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(GOOD) }] });
  const res = await analyze({ type: "ANALYZE", text: "x".repeat(300), tabId: 7 });
  assert.equal(res.result.manipulation_layer.score, 70);
  const body = calls[0];
  assert.equal(body.model, "claude-sonnet-5-5");
  assert.notEqual(body.model, "claude-sonnet-4-20250514");
  assert.ok(body.max_tokens >= 4000, `max_tokens ${body.max_tokens}`);
  assert.equal(body.output_config.format.type, "json_schema");
  const req = body.output_config.format.schema.required;
  for (const k of Object.keys(GOOD)) assert.ok(req.includes(k), `schema requires ${k}`);
});

test("result is pushed to the tab's badge and stored for the popup", async () => {
  const { chrome, analyze } = loadBackground({ stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(GOOD) }] });
  await analyze({ type: "ANALYZE", text: "x".repeat(300), tabId: 7, url: "https://a.example/1" });
  assert.ok(chrome.session.cf_7);
  assert.ok(chrome.sent.some((m) => m.to === 7 && m.type === "CF_RESULT"));
});

test("a page opened while the analysis ran doesn't get the old page's score", async () => {
  const { chrome, analyze } = loadBackground({ stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(GOOD) }] });
  chrome.tabs.get = async (id) => ({ id, url: "https://b.example" });
  const { result } = await analyze({ type: "ANALYZE", text: "x".repeat(300), tabId: 7, url: "https://a.example/1" });
  assert.ok(result);
  assert.ok(!chrome.sent.some((m) => m.type === "CF_RESULT"));
});

test("refusal and truncation surface as errors instead of a JSON crash", async () => {
  for (const [stop, word] of [["refusal", "declined"], ["max_tokens", "cut off"]]) {
    const { analyze } = loadBackground({ stop_reason: stop, content: [{ type: "text", text: "{" }] });
    const res = await analyze({ type: "ANALYZE", text: "x".repeat(300), tabId: 1 });
    assert.match(res.error, new RegExp(word));
  }
});

test("loading a page sends nothing: content script only listens", () => {
  const chrome = chromeStub();
  const body = { appendChild() {} };
  const el = () => ({ id: "", innerHTML: "", style: {}, querySelector: () => ({ style: {}, textContent: "" }) });
  const document = { readyState: "complete", body, createElement: el, querySelector: () => null, querySelectorAll: () => [] };
  const timers = [];
  vm.runInNewContext(src("content.js"), {
    chrome, document, location: { protocol: "https:" },
    window: { addEventListener() {} }, setTimeout: (fn) => timers.push(fn),
  });
  timers.forEach((fn) => fn());
  assert.equal(chrome.sent.length, 0, "no message sent on page load");
  assert.equal(chrome.listeners.length, 1, "listens for CF_RESULT");
});

test("manifest grants the scripting permission the popup uses", () => {
  const m = JSON.parse(readFileSync(new URL("../extension/manifest.json", import.meta.url), "utf8"));
  assert.ok(m.permissions.includes("scripting"));
  assert.match(src("popup.js"), /chrome\.scripting\.executeScript/);
});

const technique = (original) => ({ name: "n", original, stripped: "s", effect: "e" });

test("a quote is marked when its words are not on the page", async () => {
  const reply = { ...GOOD, manipulation_layer: { ...GOOD.manipulation_layer, techniques: [technique("Don't wait"), technique("Act … today"), technique("the coastal elites")] } };
  const { analyze } = loadBackground({ stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(reply) }] });
  const text = "Don\u2019t  wait. Act now, act\ntoday. " + "x".repeat(6000);
  const { result } = await analyze({ type: "ANALYZE", text, tabId: 1, url: "https://a.example" });
  assert.deepEqual([...result.manipulation_layer.techniques].map((t) => t.inText), [true, true, false]);
  assert.match(result.partial, /first 5,000 of 6,0\d\d characters/);
});

test("the popup never gets one page's result on another page", async () => {
  const { chrome, analyze } = loadBackground({ stop_reason: "end_turn", content: [{ type: "text", text: JSON.stringify(GOOD) }] });
  await analyze({ type: "ANALYZE", text: "x".repeat(300), tabId: 7, url: "https://a.example/1" });
  const at = (url) => { chrome.tabs.query = (_q, cb) => cb([{ id: 7, url }]); return analyze({ type: "GET_RESULT" }); };
  assert.ok((await at("https://a.example/1")).result);
  assert.equal((await at("https://a.example/2")).result, undefined);
});

test("every quote in the site's built-in examples is in its text", async () => {
  await import("../extension/src/quotes.js");
  const site = readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");
  const part = (a, b) => site.slice(site.indexOf(a), site.indexOf(b));
  const code = part("const DEMO =", "const LAYERS_DATA") + part("const PRESET_TRANSLATIONS", "export default function App");
  const x = new Function(`${code}; return { DEMO, HEADLINES, PRESET_TRANSLATIONS, PRESET_ANALYSIS };`)();
  const all = [...Object.entries(x.PRESET_TRANSLATIONS).map(([k, v]) => [k, v.influence_architecture]),
    ...Object.entries(x.PRESET_ANALYSIS).map(([k, v]) => [k, v.manipulation_layer.techniques])];
  for (const [key, techniques] of all) {
    const text = key === "default" ? x.DEMO : x.HEADLINES[Number(key.slice(1))];
    for (const t of cfCheckQuotes(techniques, text)) assert.ok(t.inText, `${key}: ${t.original}`);
  }
});
