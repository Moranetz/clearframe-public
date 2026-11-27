// content.js — ClearFrame page scanner
(function () {
  "use strict";
  if (!location.protocol.startsWith("http")) return;

  let bubble = null;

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

  // The page is analyzed only when the user clicks the toolbar icon. The popup
  // reads the text and asks the background worker; the result comes back here
  // so the on-page badge can show it.
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type !== "CF_RESULT" || !msg.result) return;
    createBubble();
    updateBubble(msg.result);
  });
})();
