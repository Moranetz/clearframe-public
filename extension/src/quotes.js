// Shared by the extension and the site. A plain script, so the service worker can load it.
// The model is asked for exact quotes and sometimes paraphrases, so every quote is looked up.
globalThis.CF_LIMIT = 5000;

globalThis.cfCheckQuotes = function (techniques, text) {
  const plain = (s) => String(s || "")
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, "-")
    .toLowerCase().replace(/\s+/g, " ").trim();
  const source = plain(text);
  return (techniques || []).map((t) => {
    // "first part ... second part" counts when both parts are there, in that order.
    let from = 0;
    const parts = plain(t.original).replace(/^["'.\s]+|["'.,!?\s]+$/g, "").split(/\s*(?:\.\.\.|\u2026)\s*/).filter(Boolean);
    const found = parts.length > 0 && parts.every((p) => {
      const at = source.indexOf(p, from);
      from = at + p.length;
      return at >= 0;
    });
    return { ...t, inText: found };
  });
};

globalThis.cfPartial = function (text) {
  const n = String(text || "").length;
  return n > CF_LIMIT ? `Read the first ${CF_LIMIT.toLocaleString("en-US")} of ${n.toLocaleString("en-US")} characters. The rest wasn't analyzed.` : "";
};
