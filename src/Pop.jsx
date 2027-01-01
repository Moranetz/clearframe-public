import { useLayoutEffect, useRef } from "react";

// The text, printed on ice. Lines that push melt off when tapped; the rest stays frozen.
export default function Pop({ parts, flavor, melting, gone, held, onTap }) {
  const ice = useRef(null), last = useRef(0);
  const pushes = parts.filter((p) => p.push !== null).length;
  const melted = pushes ? (gone.size + melting.size) / pushes : 0;

  // The ice shrinks to fit what's left instead of jumping.
  useLayoutEffect(() => {
    const el = ice.current, now = el.offsetHeight, before = last.current;
    last.current = now;
    if (before && before !== now && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.animate([{ height: `${before}px` }, { height: `${now}px` }], { duration: 420, easing: "cubic-bezier(.3,1.3,.5,1)" });
    }
  }, [gone]);

  // A paragraph break shows only between two things that are still frozen.
  const pieces = [];
  let gap = "";
  parts.forEach((p, i) => {
    if (p.push !== null && gone.has(p.push)) return;
    if (p.loose) { if (p.text.includes("\n")) gap = p.text; else if (pieces.length) pieces.push(p.text); return; }
    const space = p.text.match(/^\s*/)[0];
    const tap = () => onTap(p, i);
    if (pieces.length) pieces.push(gap + space);
    gap = "";
    // A real button can't wrap from one line to the next like the rest of a sentence.
    pieces.push(<span key={i} role="button" tabIndex={0} onClick={tap}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(); } }}
      className={`line ${p.push !== null && melting.has(p.push) ? "melting" : ""} ${held === i ? "held" : ""}`}>{p.text.slice(space.length)}</span>);
  });
  const short = parts.reduce((n, p) => n + p.text.length, 0) < 120;

  return (
    <div className={`pop ${flavor}`}>
      <svg className="puddle" viewBox="0 0 400 120" aria-hidden="true" style={{ transform: `scale(${0.45 + melted * 0.55})`, opacity: melted ? 1 : 0 }}>
        <path d="M30 62C10 30 70 12 120 22c40-24 110-20 140-4 50-14 120 4 112 40 24 30-30 50-80 44-40 22-110 18-140 4-60 12-124-6-122-44z" />
      </svg>
      <div className="ice" ref={ice}>
        <p className={`print ${short ? "big" : ""}`}>
          {pieces}
        </p>
        {[...melting].map((n) => <i key={n} className="drop" style={{ left: `${18 + (n * 29) % 66}%` }} aria-hidden="true" />)}
      </div>
      <svg className="drips" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H400V12c-4 26-34 30-46 8-10-14-26-10-32 6-10 34-44 36-56 4-8-18-26-18-36-2-12 20-40 18-50-2-12-20-30-14-36 4-10 32-50 30-58-2C78 8 62 8 54 22 40 44 6 38 0 12z" />
      </svg>
      <div className="stick" aria-hidden="true"><b>NO RUSH</b></div>
    </div>
  );
}
