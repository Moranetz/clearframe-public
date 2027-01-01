// popup.js: asks for a reading of this page and shows it.
const app = document.getElementById("app");
let askingKey = false;

// Everything the model or the page wrote goes through here before it becomes markup.
function esc(s) { const d = document.createElement("div"); d.textContent = s || ""; return d.innerHTML; }

// Runs inside the page, so it can't use anything defined above.
function extractPageText() {
  const article = document.querySelector("article");
  if (article && article.innerText.length > 200) return article.innerText;
  const selectors = ['[role="main"]', ".post-content", ".article-body", ".entry-content", ".story-body", "main", '[data-testid="tweetText"]'];
  for (const sel of selectors) {
    const el = document.querySelector(sel);
    if (el && el.innerText.length > 200) return el.innerText;
  }
  const paras = Array.from(document.querySelectorAll("p")).map(p => p.innerText.trim()).filter(t => t.length > 30);
  return paras.length >= 2 ? paras.join("\n\n") : null;
}

function readPage() {
  app.innerHTML = `<div class="wait"></div><p>Reading this page...</p>`;
  chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
    const tabId = tabs[0]?.id;
    let text = null;
    try {
      const [frame] = await chrome.scripting.executeScript({ target: { tabId }, func: extractPageText });
      text = frame?.result;
    } catch (e) { /* chrome:// pages and the Web Store can't be read */ }
    if (!text || text.length < 150) { showMessage("Not enough to read", "Open an article, a post or an opinion piece and try there."); return; }
    chrome.runtime.sendMessage({ type: "ANALYZE", text, tabId, url: tabs[0]?.url }, (res) => {
      if (askingKey) return;   // they opened the key screen while it was reading
      if (res?.result) showResult(res.result);
      else if (res?.error === "NO_KEY") showKey();
      else showMessage("It didn't work", res?.error || chrome.runtime.lastError?.message || "Something went wrong.");
    });
  });
}

function showMessage(title, text) {
  app.innerHTML = `<h2>${esc(title)}</h2><p>${esc(text)}</p><button class="go" id="again">Try again</button>`;
  document.getElementById("again").onclick = readPage;
}

function showKey() {
  app.innerHTML = `
    <h2>It needs a key</h2>
    <p>ClearFrame uses your own Anthropic API key. It stays in this browser and goes only to Anthropic, which charges your account for each reading.</p>
    <input type="password" id="keyIn" aria-label="Anthropic API key" placeholder="sk-ant-..." autocomplete="off">
    <button class="go" id="save">Save and read this page</button>`;
  const input = document.getElementById("keyIn"), save = document.getElementById("save");
  save.onclick = () => {
    const key = input.value.trim();
    if (key) chrome.runtime.sendMessage({ type: "SAVE_KEY", key }, () => { askingKey = false; start(); });
  };
  input.onkeydown = (e) => { if (e.key === "Enter") save.click(); };
}

const side = (s, c) => `
  <div class="side ${c}"><h3>${esc(s.label)}</h3><p>${esc(s.steelman)}</p>
  <p><b>Gets right:</b> ${esc(s.what_they_get_right)}</p><p><b>Leaves out:</b> ${esc(s.what_they_leave_out)}</p></div>`;

function showResult(r) {
  const n = r.techniques.length;
  app.innerHTML = `
    <h2>${n === 0 ? "No pushy lines found" : n === 1 ? "1 line pushes" : `${n} lines push`}</h2>
    <p>${esc(r.headline_rewrite)}</p>
    ${r.partial ? `<p class="pad">${esc(r.partial)}</p>` : ""}
    ${r.techniques.map((t) => `
      <div class="line">${t.inText === false
        ? `<span class="loose">${esc(t.original)}</span><p><b>Not a quote. These words aren't on the page.</b></p>`
        : `<q>${esc(t.original)}</q>`}
        <p><b>${esc(t.name)}.</b> ${esc(t.effect)}</p></div>
      <div class="stick"><b>Said plainly:</b> ${esc(t.stripped)}</div>`).join("")}
    ${side(r.side_a, "a")}${side(r.side_b, "b")}
    <div class="slab"><h3>Do they agree on anything?</h3><p>${esc(r.common_ground)}</p></div>
    <div class="slab"><h3>Ask before you decide</h3><ul>${r.what_to_ask.map((q) => `<li>${esc(q)}</li>`).join("")}</ul></div>
    <div class="slab"><h3>In short</h3><p>${esc(r.clearframe_summary)}</p></div>
    <p class="pad">An AI wrote this reading. Treat it as one more article.</p>
    <button class="go" id="again">Read it again</button>`;
  document.getElementById("again").onclick = readPage;
}

function start() {
  chrome.runtime.sendMessage({ type: "CHECK_KEY" }, (res) => {
    if (!res?.hasKey || askingKey) { showKey(); return; }
    chrome.runtime.sendMessage({ type: "GET_RESULT" }, (saved) => saved?.result ? showResult(saved.result) : readPage());
  });
}

document.getElementById("keyBtn").onclick = () => { askingKey = !askingKey; askingKey ? showKey() : start(); };
start();
