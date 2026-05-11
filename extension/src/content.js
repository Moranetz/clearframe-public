// content.js — ClearFrame page scanner
(function () {
  "use strict";
  if (!location.protocol.startsWith("http")) return;

  let analyzed = false;
  let bubble = null;

  function extractContent() {
    const article = document.querySelector("article");
    if (article && article.innerText.length > 200) return article.innerText;
    const selectors = ['[role="main"]', '.post-content', '.article-body', '.entry-content', '.story-body', 'main', '[data-testid="tweetText"]'];
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (el && el.innerText.length > 200) return el.innerText;
    }
    const paras = Array.from(document.querySelectorAll("p")).map(p => p.innerText.trim()).filter(t => t.length > 30);
    return paras.length >= 2 ? paras.join("\n\n") : null;
  }

  function createBubble() {
    if (bubble) return;
    bubble = document.createElement("div");
    bubble.id = "cf-bubble";
    bubble.innerHTML = `<div id="cf-inner"><div id="cf-icon">▣</div><div id="cf-label">Scanning...</div></div>`;
    document.body.appendChild(bubble);
  }

  function updateBubble(result) {
    if (!bubble) return;
    const inner = bubble.querySelector("#cf-inner");
    const icon = bubble.querySelector("#cf-icon");
    const label = bubble.querySelector("#cf-label");
    const score = result.manipulation_layer?.score || 0;

    if (score <= 10) {
      icon.textContent = "▣"; icon.style.color = "#15803d";
      label.textContent = "Clear"; inner.style.borderColor = "#bbf7d0";
      setTimeout(() => { if (bubble) bubble.style.opacity = "0"; }, 3000);
      setTimeout(() => { if (bubble) bubble.style.display = "none"; }, 3400);
    } else if (score <= 35) {
      icon.textContent = "▣"; icon.style.color = "#1d4ed8";
      label.textContent = `Light framing`; inner.style.borderColor = "#bfdbfe";
    } else if (score <= 65) {
      icon.textContent = "▤"; icon.style.color = "#a16207";
      label.textContent = `Framed (${score})`; inner.style.borderColor = "#fde68a";
      inner.style.background = "#fffbeb";
    } else {
      icon.textContent = "▥"; icon.style.color = "#b91c1c";
      label.textContent = `Heavy framing (${score})`; inner.style.borderColor = "#fecaca";
      inner.style.background = "#fef2f2";
      inner.style.animation = "cf-pulse 2s ease-in-out infinite";
    }
  }

  function analyze() {
    if (analyzed) return;
    analyzed = true;
    const content = extractContent();
    if (!content || content.length < 150) return;
    createBubble();
    chrome.runtime.sendMessage({ type: "ANALYZE", text: content }, (res) => {
      if (chrome.runtime.lastError || res?.error) {
        if (bubble) bubble.querySelector("#cf-label").textContent = "Set up ClearFrame →";
        return;
      }
      if (res?.result) updateBubble(res.result);
    });
  }

  if (document.readyState === "complete") setTimeout(analyze, 1500);
  else window.addEventListener("load", () => setTimeout(analyze, 1500));
})();
