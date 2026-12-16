# A day in Stockholm

Programme + map for a day out, with one stop deliberately masked.
Live at **https://southocean.github.io/sthlm-day/**

- `data.js` — the public plan: stops, travel hops, FAQ. Edit this to change the site.
- `_private/secret.json` — the real version of the masked stop, the run sheet, the to do list. Gitignored.
- `admin.enc.js` — generated from `_private/secret.json` by `node tools/encode.js`. Run it after every edit to the secret.
- `app.js` / `styles.css` / `index.html` — the page. Vanilla JS + Leaflet, no build step.
- Local preview: `node tools/serve.js` → http://localhost:5182

## The gate

Tap the header logo 11 times (numbers fall from the 4th) to open a decoy security
question, then type **konami**. On a keyboard the Konami code works too. Unlocking
reveals the masked stop and the organisers' sections, and the state is kept in
`sessionStorage`, so closing the tab locks it again.

XOR + base64 is obfuscation, not security. Anyone determined can read
`admin.enc.js`. Do not put anything in `_private/secret.json` that would actually
hurt if it leaked.

Push to `main` and GitHub Pages redeploys in about a minute.
