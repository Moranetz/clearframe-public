// background.js: runs the reading the popup asks for, and marks the tab it came from.
importScripts("quotes.js", "engine.js");

// Analyses still running. Closing and reopening the popup asks again, and each ask costs money.
const running = new Map();
function analyzeOnce(key, text, apiKey) {
  if (!running.has(key)) {
    running.set(key, cfAnalyze(text, apiKey).finally(() => running.delete(key)));
  }
  return running.get(key);
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "ANALYZE") {
    // Sent by the popup when the user asks for an analysis. Pages are never
    // sent on their own: the content script used to post every page the user
    // opened (mail, banking, anything over 150 characters) to the API.
    const tabId = msg.tabId ?? sender.tab?.id;
    chrome.storage.local.get(["apiKey"], async (store) => {
      if (!store.apiKey) { sendResponse({ error: "NO_KEY" }); return; }
      try {
        const result = await analyzeOnce(JSON.stringify([tabId, msg.url, msg.text]), msg.text, store.apiKey);
        const lines = result.techniques.length;
        if (tabId != null) chrome.storage.session.set({ [`cf_${tabId}`]: { url: msg.url, result } });
        // The tab may have moved on while this ran. Only mark the page that was read.
        const tab = tabId != null ? await chrome.tabs.get(tabId).catch(() => null) : null;
        if (tab?.url && tab.url === msg.url) {
          chrome.action.setBadgeText({ text: lines ? String(lines) : "", tabId });
          chrome.action.setBadgeBackgroundColor({ color: "#d91a2a", tabId });
          chrome.tabs.sendMessage(tabId, { type: "CF_RESULT", result }).catch(() => {});
        }
        sendResponse({ result });
      } catch (e) { sendResponse({ error: e.message }); }
    });
    return true;
  }
  if (msg.type === "GET_RESULT") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.storage.session.get([`cf_${tabs[0]?.id}`], (s) => {
        // The tab may have moved on to another page since it was analyzed.
        const saved = s[`cf_${tabs[0]?.id}`];
        sendResponse({ result: saved && saved.url && saved.url === tabs[0]?.url ? saved.result : undefined });
      });
    });
    return true;
  }
  if (msg.type === "SAVE_KEY") {
    chrome.storage.local.set({ apiKey: msg.key }, () => sendResponse({ ok: true }));
    return true;
  }
  if (msg.type === "CHECK_KEY") {
    chrome.storage.local.get(["apiKey"], (s) => sendResponse({ hasKey: !!s.apiKey }));
    return true;
  }
});
