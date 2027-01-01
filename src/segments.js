// Cuts a text into the pieces printed on the ice. A piece with `push` is one of the
// quoted lines (its index in `techniques`). The rest is split into sentences.
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function locate(text, quote) {
  const words = String(quote || "").trim().replace(/^[\s.…]+|[\s.…]+$/g, "");
  if (!words) return null;
  const pattern = words.split(/\s*(?:\.\.\.|…)\s*/).map((part) => escape(part)
    .replace(/\s+/g, "\\s+")
    .replace(/['‘’]/g, "['‘’]").replace(/["“”]/g, "[\"“”]").replace(/[-–—]/g, "[-–—]")).join("[\\s\\S]{0,200}?");
  const m = new RegExp(pattern, "i").exec(text);
  if (!m) return null;
  let end = m.index + m[0].length;
  while (/[.!?,"”’]/.test(text[end] || "")) end++;   // take the closing mark along
  return [m.index, end];
}

export function segments(text, techniques) {
  const found = [];
  (techniques || []).forEach((t, push) => {
    const at = locate(text, t.original);
    if (at && !found.some((f) => at[0] < f.end && f.start < at[1])) found.push({ start: at[0], end: at[1], push });
  });
  found.sort((a, b) => a.start - b.start);

  const out = [];
  const plain = (from, to) => {
    for (const s of text.slice(from, to).match(/[^.!?\n]+[.!?]*["”’]?|[.!?\n]+/g) || []) {
      // Stray marks and line breaks aren't worth a tap.
      out.push({ text: s, push: null, loose: !/[\p{L}\p{N}]/u.test(s) });
    }
  };
  let at = 0;
  for (const f of found) {
    plain(at, f.start);
    out.push({ text: text.slice(f.start, f.end), push: f.push });
    at = f.end;
  }
  plain(at, text.length);
  return out;
}
