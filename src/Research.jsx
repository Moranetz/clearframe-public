const LAYERS = [
  { flavor: "berry", name: "Thinking", code: "Cognitive", what: "Anchoring, framing, false either-or choices" },
  { flavor: "cherry", name: "Feeling", code: "Affective", what: "Fear, moral outrage, nostalgia" },
  { flavor: "grape", name: "Who you are", code: "Identity", what: "Loyalty tests, threats to your group" },
  { flavor: "lime", name: "Other people", code: "Social", what: "Crowds, authority, scarcity" },
];
const PATHS = [
  ["Feeling", "Thinking", "Strong emotion makes careful reading harder."],
  ["Feeling", "Who you are", "Fear and anger pull people toward their group."],
  ["Who you are", "Other people", "Belonging to a group makes going along easier."],
  ["Other people", "Feeling", "Being left out hurts, and hurt is easy to use."],
];
const QUESTIONS = [
  ["Consent", "Does the person know, and can they opt out?"],
  ["Proportionality", "Is the pressure in line with what's at stake?"],
  ["Transparency", "Could someone watching name the technique?"],
  ["Reversibility", "Can the person change their mind later?"],
];
const SOURCES = ["Cialdini (2021). Influence.", "Kahneman (2011). Thinking, Fast and Slow.", "Petty & Cacioppo (1986). Elaboration Likelihood Model.", "Tajfel & Turner (1979). Social identity.", "Festinger (1957). Cognitive dissonance.", "Brady et al. (2017). Moral content. PNAS.", "Matz et al. (2017). Psychological targeting. PNAS.", "Thaler & Sunstein (2021). Nudge."];

export default function Research() {
  return (
    <main className="research">
      <section className="wrap">
        <h1>Four ways a line can push</h1>
        <p>It's called Behavioral Influence Architecture. It sorts persuasion into four layers, using other people's books and papers. Nobody has tested it.</p>
        <div className="four">
          {LAYERS.map((l) => <article key={l.name} className={`mini ${l.flavor}`}><span>{l.name}</span><em>{l.code}</em><p>{l.what}</p><i aria-hidden="true" /></article>)}
        </div>
      </section>
      <section className="wrap">
        <h2>One push may help another</h2>
        <p>These four are guesses. Nobody has measured how strong they are.</p>
        {PATHS.map(([a, b, why]) => <div className="slab" key={a + b}><h3>{a}, then {b.toLowerCase()}</h3><p>{why}</p></div>)}
      </section>
      <section className="wrap">
        <h2>Four questions for anyone persuading</h2>
        <p>ClearFrame doesn't score them for you.</p>
        {QUESTIONS.map(([q, what]) => <div className="slab" key={q}><h3>{q}</h3><p>{what}</p></div>)}
      </section>
      <section className="wrap">
        <h2>Sources</h2>
        <ul>{SOURCES.map((s) => <li key={s}>{s}</li>)}</ul>
        <a className="go" href="https://github.com/Moranetz/clearframe-public/blob/main/research/BIA_Framework.docx" target="_blank" rel="noreferrer">Get the paper</a>
      </section>
    </main>
  );
}
