# ClearFrame

**Every headline is engineered. See how.**

ClearFrame identifies the specific persuasion techniques in any text — the intended beliefs, the cognitive mechanisms, and what's actually happening underneath the framing. Then it steelmans both sides and finds common ground.

## What's in this repo

```
src/App.jsx          → ClearFrame.io — the main site (React, single file)
extension/           → Chrome extension (Manifest V3)
research/            → BIA Framework research paper (.docx)
```

## The thesis

Left vs Right is the wrong question. Bias raters label sources by ideology — ClearFrame shows you *how* you're being persuaded, technique by technique, with textual evidence. Then it steelmans both positions without ideology labels and surfaces the specific common ground.

## Built on

The Behavioral Influence Architecture (BIA) framework — a four-layer model integrating Cialdini (2021), Kahneman (2011), Petty & Cacioppo (1986), Tajfel & Turner (1979), and Festinger (1957). 14 peer-reviewed sources. CPTR ethical evaluation standard (Consent, Proportionality, Transparency, Reversibility).

## Deploy

The site (`src/App.jsx`) is a single-file React component. To deploy:

1. Create a new Vite + React project: `npm create vite@latest clearframe -- --template react`
2. Replace `src/App.jsx` with the file from this repo
3. `npm install && npm run build`
4. Deploy `dist/` to Vercel, Netlify, or any static host

## Chrome Extension

1. Open `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked" → select the `extension/` folder
4. Browse any news article → click the ClearFrame icon

## License

Proprietary — source published for transparency and educational reference. See `LICENSE`. Commercial use requires written permission.
