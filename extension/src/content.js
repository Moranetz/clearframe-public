// content.js: after you ask for a reading, a tag on the page says how many lines push.
(function () {
  "use strict";
  if (!location.protocol.startsWith("http")) return;

  // Nothing happens until the popup has a result. Loading a page sends nothing.
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type !== "CF_RESULT" || !msg.result) return;
    const lines = (msg.result.techniques || []).length;
    let tag = document.getElementById("cf-tag");
    if (!tag) {
      tag = document.createElement("button");
      tag.id = "cf-tag";
      tag.title = "Hide this";
      tag.onclick = () => tag.remove();
      document.body.appendChild(tag);
    }
    tag.className = lines ? "" : "cf-none";
    tag.textContent = lines === 0 ? "No pushy lines found" : lines === 1 ? "1 line pushes" : `${lines} lines push`;
  });
})();
