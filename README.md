# ClearFrame

**Every headline is engineered. See how.**

ClearFrame reads an article and names the persuasion techniques in it, each one quoted from the text and rewritten without the technique. It then states the strongest version of each side's argument without party labels and says what the two sides agree on, or that they don't.

## What's in this repo

```
src/App.jsx          ClearFrame.io, the site (React, single file)
extension/           Chrome extension (Manifest V3)
research/            BIA Framework research paper (.docx)
test/                Extension tests (Node, no API key needed)
```

## The thesis

Bias raters label a source left or right. ClearFrame shows the reader how a piece is persuading them, technique by technique, with the sentence that does it. Both positions are then steelmanned under neutral labels, and the specific common ground is stated.

## Built on

The Behavioral Influence Architecture (BIA) framework, a four-layer model drawing on Cialdini (2021), Kahneman (2011), Petty & Cacioppo (1986), Tajfel & Turner (1979) and Festinger (1957), with 14 peer-reviewed sources. Its ethical test is CPTR: Consent, Proportionality, Transparency, Reversibility. The paper is in `research/`.

## Chrome extension

1. Open `chrome://extensions/` and turn on Developer mode.
2. Click Load unpacked and pick the `extension/` folder.
3. Click the ClearFrame icon on an article and paste an Anthropic API key the first time. The key is stored in the browser's local extension storage and sent only to `api.anthropic.com`.

A page is analyzed only when you click the icon. The popup reads the page's main text, sends at most its first 5,000 characters to Claude Sonnet 5.5, and shows the result; the on-page badge and the toolbar badge show the score for that tab. Each analysis is billed to your key.

The reply is requested as structured output against a fixed JSON schema, so it always parses. A refusal or a reply cut off at the token limit shows as an error in the popup with a retry button.

## The site

`src/App.jsx` is a single React component. The preset examples work without a key. To analyze your own text, it asks for an Anthropic API key the first time, keeps it in that browser's local storage and sends it only to `api.anthropic.com`. If you host this for other people, put the API call behind a server that holds the key instead.

To build it:

1. `npm create vite@latest clearframe -- --template react`
2. Replace `src/App.jsx` with the file from this repo.
3. `npm install && npm run build`

## Verification

`node --test test/extension.test.mjs` runs the background worker, content script and manifest against stubbed `chrome.*` and `fetch`. It checks the model ID and the structured-output schema in the request, that a result reaches the tab badge and the popup's store, that refusals and truncated replies become errors, and that loading a page sends nothing. GitHub Actions runs it with a syntax check on every push. The site has no automated tests.

## License

Proprietary. The source is published for transparency and educational reference; see `LICENSE`. Commercial use requires written permission.
