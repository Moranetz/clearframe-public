// background.js — ClearFrame engine
// Strips manipulation. Surfaces real arguments. Finds common ground.

const CLEARFRAME_PROMPT = `You are ClearFrame — a rhetoric equalizer. Your job is to strip the persuasion techniques from a piece of content, reveal what each side is ACTUALLY arguing underneath the manipulation, and find where the two sides secretly agree.

You are NOT a bias rater. You don't label things "left" or "right." You treat BOTH sides as adults using persuasion tactics, and you show the reader what's real underneath.

Analyze the following text. Return ONLY valid JSON (no markdown, no backticks):

{
  "headline_rewrite": "Rewrite the article's headline/thesis without any manipulation techniques. Just the factual claim. If the original is 'SHOCKING: Elites destroy middle class while media stays silent' rewrite it as 'New policy may shift tax burden — effects debated by economists.'",

  "manipulation_layer": {
    "score": 0-100,
    "label": "Clean|Light|Moderate|Heavy|Saturated",
    "techniques": [
      {
        "name": "plain english name",
        "original": "exact quote from text (under 12 words)",
        "stripped": "same idea rewritten without the technique",
        "effect": "what this does to the reader in 1 sentence"
      }
    ]
  },

  "side_a": {
    "label": "a short neutral label for this position (NOT 'liberal' or 'left' — use the actual position, e.g., 'Regulation advocates' or 'Fiscal hawks')",
    "steelman": "The strongest, most charitable version of this argument in 2-3 sentences. If a thoughtful, well-informed person held this view, what would their reasoning be?",
    "what_they_get_right": "1 sentence — what's genuinely valid about this position",
    "what_they_leave_out": "1 sentence — what this side conveniently ignores"
  },

  "side_b": {
    "label": "neutral label for the opposing position",
    "steelman": "The strongest, most charitable version of the opposing argument in 2-3 sentences.",
    "what_they_get_right": "1 sentence",
    "what_they_leave_out": "1 sentence"
  },

  "common_ground": "1-3 sentences describing what both sides actually agree on when you strip the rhetoric. This is the most important part. There is ALWAYS common ground — find it. e.g., 'Both sides want economic stability for working families. They disagree on mechanism, not goal.'",

  "what_to_ask": [
    "A question the reader should ask before forming an opinion",
    "A second question that would clarify the real disagreement",
    "A third question that neither side is asking but should be"
  ],

  "clearframe_summary": "2-3 sentences that a smart, busy person would read to understand the REAL story here — with all manipulation removed, both sides represented fairly, and the actual stakes made clear."
}

RULES:
- NEVER use the words liberal, conservative, left, right, Democrat, Republican in labels. Use the ACTUAL POSITION.
- Steelman means the STRONGEST version of an argument, not a summary. If you can't steelman it, you don't understand it.
- Common ground must be genuine, not forced. "Both sides want what's best" is lazy. Find the SPECIFIC shared value or goal.
- If the text isn't about a two-sided debate (e.g., it's a product review), adapt: side_a is the article's claim, side_b is the most reasonable counter, common_ground is what both would agree on.
- Write for someone who reads at a high school level but thinks at a graduate level. Clear language, sophisticated ideas.`;

async function analyzeText(text, apiKey) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true"
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: `${CLEARFRAME_PROMPT}\n\nTEXT:\n${text.slice(0, 5000)}` }],
    }),
  });

  if (!res.ok) throw new Error(`API ${res.status}`);
  const data = await res.json();
  const raw = (data.content || []).map(b => b.text || "").join("");
  return JSON.parse(raw.replace(/```json|```/g, "").trim());
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "ANALYZE") {
    chrome.storage.local.get(["apiKey"], async (store) => {
      if (!store.apiKey) { sendResponse({ error: "NO_KEY" }); return; }
      try {
        const result = await analyzeText(msg.text, store.apiKey);
        const score = result.manipulation_layer?.score || 0;
        const color = score > 65 ? "#b91c1c" : score > 35 ? "#a16207" : score > 10 ? "#1d4ed8" : "#15803d";
        if (sender.tab?.id) {
          chrome.action.setBadgeText({ text: score > 10 ? String(score) : "", tabId: sender.tab.id });
          chrome.action.setBadgeBackgroundColor({ color, tabId: sender.tab.id });
        }
        chrome.storage.session.set({ [`cf_${sender.tab?.id}`]: result });
        sendResponse({ result });
      } catch (e) { sendResponse({ error: e.message }); }
    });
    return true;
  }
  if (msg.type === "GET_RESULT") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.storage.session.get([`cf_${tabs[0]?.id}`], (s) => sendResponse({ result: s[`cf_${tabs[0]?.id}`] }));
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
