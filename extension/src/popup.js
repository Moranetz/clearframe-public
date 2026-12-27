// popup.js — ClearFrame popup renderer
const app = document.getElementById("app");
let showSettings = false;

function esc(s) { const d = document.createElement("div"); d.textContent = s || ""; return d.innerHTML; }

function scoreColor(s) { return s > 65 ? "#b91c1c" : s > 35 ? "#a16207" : s > 10 ? "#1d4ed8" : "#15803d"; }
function sevColor(s) { return s > 65 ? "#b91c1c" : s > 35 ? "#a16207" : "#1d4ed8"; }

// Read the page's main text in the tab, then wait for the real analysis.
// The old buttons waited a fixed 4 s and then showed "No content" while the
// request was still running, and chrome.scripting was not in the manifest.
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

function scanPage() {
  renderLoading();
  chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
    const tabId = tabs[0]?.id;
    let text = null;
    try {
      const [frame] = await chrome.scripting.executeScript({ target: { tabId }, func: extractPageText });
      text = frame?.result;
    } catch (e) { /* chrome:// pages and the Web Store can't be scripted */ }
    if (!text || text.length < 150) { renderEmpty(); return; }
    chrome.runtime.sendMessage({ type: "ANALYZE", text, tabId, url: tabs[0]?.url }, (res) => {
      if (res?.result) renderResult(res.result);
      else if (res?.error === "NO_KEY") renderSetup();
      else renderError(res?.error || chrome.runtime.lastError?.message || "Unknown error");
    });
  });
}

function renderError(msg) {
  app.innerHTML = `
    <div class="empty">
      <div class="empty-icon">▣</div>
      <div style="font-size:13px;font-weight:600;margin-bottom:4px">Analysis failed</div>
      <div style="font-size:11px;color:#78716c;line-height:1.5">${esc(msg)}</div>
      <button class="rescan" id="rescanBtn">⟳ Try again</button>
    </div>
  `;
  document.getElementById("rescanBtn").onclick = scanPage;
}

function renderSetup() {
  app.innerHTML = `
    <div class="setup">
      <h2>Set up ClearFrame</h2>
      <p>Enter your Anthropic API key to power the analysis. Stored locally on your device — never sent anywhere except directly to the API.</p>
      <input type="password" id="keyIn" class="key-in" placeholder="sk-ant-..." />
      <button id="saveBtn" class="save-btn">Activate ClearFrame</button>
      <div class="save-note">Get a key at console.anthropic.com · each analysis is billed to your key</div>
    </div>
  `;
  document.getElementById("saveBtn").onclick = () => {
    const k = document.getElementById("keyIn").value.trim();
    if (!k) return;
    chrome.runtime.sendMessage({ type: "SAVE_KEY", key: k }, () => { showSettings = false; init(); });
  };
  document.getElementById("keyIn").onkeydown = (e) => { if (e.key === "Enter") document.getElementById("saveBtn").click(); };
}

function renderLoading() {
  app.innerHTML = `<div class="ld"><div class="sp"></div><div style="font-size:12px;color:#78716c">Analyzing this page...</div></div>`;
}

function renderEmpty() {
  app.innerHTML = `
    <div class="empty">
      <div class="empty-icon">▣</div>
      <div style="font-size:13px;font-weight:600;margin-bottom:4px">No content to analyze</div>
      <div style="font-size:11px;color:#78716c;line-height:1.5">This page has too little text to read. Open a news article, opinion piece, or social media post.</div>
      <button class="rescan" id="rescanBtn">⟳ Scan This Page</button>
    </div>
  `;
  document.getElementById("rescanBtn").onclick = scanPage;
}

function renderResult(r) {
  const ml = r.manipulation_layer || {};
  // Goes into the page markup below, so it must be a number whatever the model returns.
  const score = Math.max(0, Math.min(100, Number(ml.score) || 0));
  const techs = ml.techniques || [];
  const sa = r.side_a || {};
  const sb = r.side_b || {};
  const qs = r.what_to_ask || [];
  const color = scoreColor(score);

  app.innerHTML = `
    <!-- Score -->
    <div class="score-band">
      <div>
        <div class="score-num" style="color:${color}">${score}</div>
        <div class="score-label" style="color:${color}">${esc(ml.label || "")}</div>
      </div>
      <div style="flex:1">
        <div class="score-meter"><div class="score-fill" style="width:${score}%;background:${color}"></div></div>
        <div style="font-size:10px;color:#a8a29e;margin-top:4px">${techs.length} technique${techs.length !== 1 ? "s" : ""} detected</div>
        ${r.partial ? `<div style="font-size:10px;color:#a8a29e;margin-top:2px">${esc(r.partial)}</div>` : ""}
      </div>
    </div>

    <!-- Headline rewrite -->
    ${r.headline_rewrite ? `
      <div class="hw-box">
        <div class="hw-label">Without the framing</div>
        <div class="hw-text">${esc(r.headline_rewrite)}</div>
      </div>
    ` : ""}

    <!-- Techniques -->
    ${techs.length > 0 ? `
      <div class="sec">
        <div class="sec-label">Manipulation stripped</div>
        ${techs.map(t => `
          <div class="tech" style="border-left-color:${sevColor(score)}">
            <div class="tech-name">${esc(t.name)}</div>
            <div class="tech-row">
              <div class="tech-before">${t.inText === false ? `${esc(t.original)}<br><b>Not a quote: these words aren't on the page.</b>` : `"${esc(t.original)}"`}</div>
              <div class="tech-after">${esc(t.stripped)}</div>
            </div>
            <div class="tech-effect">${esc(t.effect)}</div>
          </div>
        `).join("")}
      </div>
    ` : ""}

    <!-- Both sides -->
    <div class="sec">
      <div class="sec-label">What each side is actually arguing</div>
      <div class="sides">
        <div class="side" style="border-top-color:#1d4ed8">
          <div class="side-label" style="color:#1d4ed8">${esc(sa.label || "Position A")}</div>
          <div class="side-steel">${esc(sa.steelman || "")}</div>
          <div class="side-meta"><b>Gets right:</b> ${esc(sa.what_they_get_right || "")}</div>
          <div class="side-meta" style="margin-top:4px"><b>Leaves out:</b> ${esc(sa.what_they_leave_out || "")}</div>
        </div>
        <div class="side" style="border-top-color:#b91c1c">
          <div class="side-label" style="color:#b91c1c">${esc(sb.label || "Position B")}</div>
          <div class="side-steel">${esc(sb.steelman || "")}</div>
          <div class="side-meta"><b>Gets right:</b> ${esc(sb.what_they_get_right || "")}</div>
          <div class="side-meta" style="margin-top:4px"><b>Leaves out:</b> ${esc(sb.what_they_leave_out || "")}</div>
        </div>
      </div>
    </div>

    <!-- Common ground -->
    ${r.common_ground ? `
      <div class="sec">
        <div class="sec-label">Where they agree</div>
        <div class="cg-box">
          <div class="cg-text">${esc(r.common_ground)}</div>
        </div>
      </div>
    ` : ""}

    <!-- Questions -->
    ${qs.length > 0 ? `
      <div class="sec">
        <div class="sec-label">Questions to ask before you decide</div>
        ${qs.map((q, i) => `
          <div class="q-item">
            <div class="q-num">${i + 1}</div>
            <div class="q-text">${esc(q)}</div>
          </div>
        `).join("")}
      </div>
    ` : ""}

    <!-- Summary -->
    ${r.clearframe_summary ? `
      <div class="sec">
        <div class="sec-label">The real story</div>
        <div class="sum-box">
          <div class="sum-text">${esc(r.clearframe_summary)}</div>
        </div>
      </div>
    ` : ""}

    <div class="sec">
      <button class="rescan" id="rescanBtn2">⟳ Re-analyze</button>
    </div>
  `;

  document.getElementById("rescanBtn2")?.addEventListener("click", scanPage);
}

function checkResult() {
  chrome.runtime.sendMessage({ type: "GET_RESULT" }, (res) => {
    if (res?.result) renderResult(res.result);
    else scanPage();
  });
}

function init() {
  chrome.runtime.sendMessage({ type: "CHECK_KEY" }, (res) => {
    if (!res?.hasKey || showSettings) renderSetup();
    else { renderLoading(); checkResult(); }
  });
}

document.getElementById("gearBtn").onclick = () => { showSettings = !showSettings; showSettings ? renderSetup() : init(); };
init();
