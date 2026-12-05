# Little Green Helper ♻️

A simple web app for residents: type an item and see how to dispose of it,
using the City of Toronto's Waste Wizard data.

- Built with React + Vite. No server, no accounts, no cost.
- City data comes from the [Waste Wizard dataset](https://open.toronto.ca/dataset/waste-wizard-lookup-table/)
  (Open Government Licence – Toronto). Note: the city's file is currently dated December 2023.

## Run it on your computer

Needs [Node.js](https://nodejs.org) 18 or newer (20+ recommended).

```bash
npm install
npm run fetch-data   # optional: download the latest city data
npm run dev          # open the address it prints
```

## Publish it (Cloudflare, free)

1. In Cloudflare, go to **Workers & Pages → Create → Import a repository** and pick this repo.
2. Build command: `npm run build`. Deploy command: `npx wrangler deploy`.
   (These settings are also in `wrangler.jsonc`.)
3. Cloudflare rebuilds the site every time this repo changes.

Every Monday, the GitHub job in `.github/workflows/refresh-city-data.yml` checks for new
City data and saves it to the repo if it changed, which makes Cloudflare republish the site.
It can also be run by hand from the **Actions** tab.

## Files

| File | What it does |
|---|---|
| `scripts/fetch-city-data.mjs` | Downloads the city's data and saves a cleaned copy to `public/city-data.json` |
| `public/city-data.json` | The saved city data (kept in the repo as a backup copy) |
| `src/App.jsx` | The search page |
| `src/search.js` | How search matches and ranks items |
| `wrangler.jsonc` | Cloudflare deploy settings |
| `src/categories.js` | Labels and colours for each bin/category |
| `src/styles.css` | Styling |
