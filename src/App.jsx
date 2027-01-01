import { useEffect, useMemo, useRef, useState } from "react";
import "../extension/src/quotes.js";
import "../extension/src/engine.js";
import { EXAMPLES } from "./examples.js";
import { segments } from "./segments.js";
import Pop from "./Pop.jsx";
import Research from "./Research.jsx";
import "./style.css";

const EXTENSION = "https://github.com/Moranetz/clearframe-public#chrome-extension";
const KEY = "cf_anthropic_key";
const savedKey = () => { try { return localStorage.getItem(KEY) || ""; } catch { return ""; } };
const storeKey = (k) => { try { k ? localStorage.setItem(KEY, k) : localStorage.removeItem(KEY); } catch { /* private window: the key lasts until you leave */ } };

const lines = (n) => `${n} ${n === 1 ? "line" : "lines"}`;

function Side({ side, flavor }) {
  return (
    <article className={`side ${flavor}`}>
      <h3>{side.label}</h3>
      <p>{side.steelman}</p>
      <p><b>Gets right:</b> {side.what_they_get_right}</p>
      <p><b>Leaves out:</b> {side.what_they_leave_out}</p>
    </article>
  );
}

function Sides({ r }) {
  return (
    <section className="wrap sides">
      <h2>The best case for each side</h2>
      <div className="two"><Side side={r.side_a} flavor="berry" /><Side side={r.side_b} flavor="lime" /></div>
      <div className="slab"><h3>Do they agree on anything?</h3><p>{r.common_ground}</p></div>
      <div className="slab"><h3>Ask before you decide</h3><ul>{r.what_to_ask.map((q) => <li key={q}>{q}</li>)}</ul></div>
      <div className="slab"><h3>In short</h3><p>{r.clearframe_summary}</p></div>
    </section>
  );
}

function Home() {
  const [sample, setSample] = useState(EXAMPLES[0]);
  const [melting, setMelting] = useState(new Set());
  const [gone, setGone] = useState(new Set());
  const [said, setSaid] = useState(null);   // what the stick says about the last tap
  const [text, setText] = useState("");
  const [key, setKey] = useState(savedKey);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const top = useRef(null), batch = useRef(0), scroll = useRef(null);

  const r = sample.result;
  const parts = useMemo(() => segments(sample.text, r.techniques), [sample]);
  const pushes = parts.filter((p) => p.push !== null).map((p) => p.push);
  const unplaced = r.techniques.filter((_, i) => !pushes.includes(i));   // not word for word in the text
  const left = pushes.filter((n) => !melting.has(n) && !gone.has(n));
  const done = left.length === 0;

  useEffect(() => { if (scroll.current) scroll.current.scrollTop = 0; }, [said]);

  const toTop = () => top.current?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });

  const open = (next) => {
    batch.current++;
    setSample(next); setMelting(new Set()); setGone(new Set()); setSaid(null);
    toTop();
  };

  // The ice has shrunk by the end, so bring what's left of it into view.
  useEffect(() => { if (pushes.length && pushes.every((n) => gone.has(n))) toTop(); }, [gone]);

  const melt = (list) => {
    const mine = batch.current;
    setMelting((m) => new Set([...m, ...list]));
    setTimeout(() => {
      if (mine !== batch.current) return;   // another text was opened meanwhile
      setMelting((m) => new Set([...m].filter((n) => !list.includes(n))));
      setGone((g) => new Set([...g, ...list]));
    }, 430);
  };

  const tap = (p, i) => {
    if (p.push === null) { setSaid({ held: i }); return; }
    if (!left.includes(p.push)) return;
    setSaid({ line: r.techniques[p.push] });
    melt([p.push]);
  };

  const freeze = async (e) => {
    e.preventDefault();
    const t = text.trim(), k = key.trim();
    if (!t) { setError("Paste something first."); return; }
    if (!k) { setError("It needs your Anthropic key to read a new text."); return; }
    setBusy(true); setError("");
    try {
      const result = await globalThis.cfAnalyze(t, k);
      storeKey(k);
      open({ id: "own", flavor: "peach", text: t.slice(0, globalThis.CF_LIMIT), result });
    } catch (err) {
      if (err.badKey) { storeKey(""); setKey(""); }
      setError(err instanceof TypeError ? "Couldn't reach Anthropic. Check your connection and try again." : err.message);
    }
    setBusy(false);
  };

  return (
    <main>
      <section className="stage" ref={top}>
        <div className="left">
          <h1>{sample.id === "own" ? "Tap the lines that push." : "Tap the lines that push you."}</h1>
          <p className="sub">{sample.id === "own" ? r.partial || "Your text, frozen." : "It's a made-up post. Pushy lines melt."}</p>
          <Pop key={batch.current} parts={parts} flavor={sample.flavor} melting={melting} gone={gone} held={said?.held} onTap={tap} />
        </div>

        <aside className="plate">
          <div className="plate-in" ref={scroll} aria-live="polite">
            <p className="count">{done ? (pushes.length ? `${lines(pushes.length)} melted` : "Nothing here was marked as pushing") : `${lines(left.length)} still pushing`}</p>
            {done && <div className="left-over">
              <h2>What's left</h2>
              <p>{r.headline_rewrite}</p>
            </div>}
            {said?.line && <>
              <h2>{said.line.name}</h2>
              <p>{said.line.effect}</p>
              <p className="plain"><b>Said plainly:</b> {said.line.stripped}</p>
            </>}
            {said && "held" in said && <><h2>Still frozen</h2><p>{r.holds || "This part wasn't marked as pushing. It can still be wrong."}</p></>}
            {done && unplaced.length > 0 && <div className="end">
              <h2>Not found in the text</h2>
              <p>The AI gave these as quotes, but the words aren't there.</p>
              <ul>{unplaced.map((t) => <li key={t.original}>{t.original}</li>)}</ul>
            </div>}
          </div>
          {!done && <button className="go" onClick={() => { const p = parts.find((x) => left.includes(x.push)); tap(p, parts.indexOf(p)); }}>Melt one for me</button>}
          {done && pushes.length > 0 && <button className="go" onClick={() => open({ ...sample })}>Freeze it again</button>}
        </aside>
      </section>

      {done && r.side_a && <Sides r={r} />}

      <section className="wrap">
        <h2>Pick another</h2>
        <div className="minis">
          {EXAMPLES.filter((x) => x.id !== sample.id).map((x) => (
            <button key={x.id} className={`mini ${x.flavor}`} onClick={() => open(x)}><span>{x.name}</span><i aria-hidden="true" /></button>
          ))}
        </div>
      </section>

      <form className="wrap own" onSubmit={freeze}>
        <h2>Freeze your own</h2>
        <label>A post, an ad or an article
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} />
        </label>
        <label>Your Anthropic API key
          <input type="password" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="off" placeholder="sk-ant-..." />
        </label>
        <p className="note">The key stays in this browser. Your text goes to Anthropic, which charges your account for each reading.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="go" disabled={busy}>{busy ? "Freezing..." : "Freeze it"}</button>
      </form>

      <section className="wrap ext">
        <h2>On any page</h2>
        <p>The Chrome extension reads a page when you click its icon, and not before.</p>
        <a className="go" href={EXTENSION} target="_blank" rel="noreferrer">Get the extension</a>
        <p className="note">An AI does the reading. Treat it as one more article.</p>
      </section>
    </main>
  );
}

export default function App() {
  const [page, setPage] = useState("home");
  const go = (p) => { setPage(p); window.scrollTo(0, 0); };
  return (
    <>
      <header>
        <button className="logo" onClick={() => go("home")}>ClearFrame</button>
        <button onClick={() => go(page === "home" ? "research" : "home")}>{page === "home" ? "The idea" : "Back to the ice"}</button>
      </header>
      {page === "home" ? <Home /> : <Research />}
    </>
  );
}
