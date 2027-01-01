# ClearFrame

<img src="docs/no-rush.jpg" width="440" alt="A melting red popsicle on yellow. The ice says SHARE THIS BEFORE IT GETS TAKEN DOWN. The stick says NO RUSH.">

ClearFrame prints an article on a popsicle. Tap a line that pushes you and it melts, and the stick tells you what it was doing and how to say it plainly. The sample post has ten things to tap. Nine melt. The one still frozen at the end is a claim you could check.

<img src="docs/melting.png" width="300" alt="The sample post on a red popsicle. The line Share this before it gets taken down is melting, and the plate below reads: Hurry. You share first and check later."> <img src="docs/left.png" width="300" alt="The same popsicle with one line left: The data they showed the public was cherry-picked.">

Then it gives the best case for each side without calling anyone left or right.

The last step is what both sides agree on. My instructions to the AI said there is always common ground and to go and find it. An obedient model will do that, and the result would read as insight. I've changed the wording so it can say there's no real agreement in the text.

That's the awkward part of a tool against persuasion: it hands you a calm, neutral summary, and calm summaries are persuasive too. The site used to end by telling visitors they were the kind of reader who sees through things. That's flattery, and it's gone. So is the 0 to 100 score, which was a number the AI made up. Treat its reading as one more article. It uses your own AI key, and the extension reads a page only when you click it.

## What's in this repo

```
src/                 The site (React). examples.js has the built-in texts
extension/           Chrome extension (Manifest V3)
research/            BIA Framework research paper (.docx)
test/                Extension tests (Node, no API key needed)
```

## Built on

The Behavioral Influence Architecture (BIA) framework, a four-layer model drawing on Cialdini (2021), Kahneman (2011), Petty & Cacioppo (1986), Tajfel & Turner (1979) and Festinger (1957). Most of its sources are books. Its ethical questions are CPTR: Consent, Proportionality, Transparency, Reversibility. The paper is in `research/`.

It's a working paper, and nobody has tested the model. In December 2026 I took out numbers that had no source, including multipliers for how strongly one layer feeds another. The paper now says those were never measured.

## Chrome extension

1. Open `chrome://extensions/` and turn on Developer mode.
2. Click Load unpacked and pick the `extension/` folder.
3. Click the ClearFrame icon on an article and paste an Anthropic API key the first time. The key is stored in the browser's local extension storage and sent only to `api.anthropic.com`.

A page is analyzed only when you click the icon. The popup reads the page's main text, sends at most its first 5,000 characters to Claude Sonnet 5.5, and shows the result. If the page was longer, it says so. A tag on the page and the number on the icon show how many lines push. Each analysis is billed to your key.

The reply is requested as structured output against a fixed JSON schema, so it always parses. Every quote is looked up in the page. If the words aren't there, it says so and drops the quotation marks. One of my own built-in examples had an invented quote until I added that check.

A refusal or a reply cut off at the token limit shows as an error in the popup with a retry button.

## The site

The four built-in texts are made up and work without a key. To read your own text it needs an Anthropic API key, which it keeps in that browser's local storage and sends only to `api.anthropic.com`. It loads nothing else from outside. The site and the extension send the same request, in `extension/src/engine.js`. If you host this for other people, put the API call behind a server that holds the key instead.

To run it:

```
npm install
npm run dev
```

## Verification

`node --test test/extension.test.mjs` runs the background worker, content script and manifest against stubbed `chrome.*` and `fetch`. It checks the model ID and the structured-output schema in the request, that the count reaches the tab badge and the popup's store, that refusals and truncated replies become errors, that quotes missing from the page are marked, that one page's result never shows on another, and that loading a page sends nothing. GitHub Actions runs it with a syntax check on every push. For the site, it checks that every line in the built-in texts is really there and can be tapped. Nothing tests the live AI.

## License

Proprietary. The source is published for transparency and educational reference; see `LICENSE`. Commercial use requires written permission.
