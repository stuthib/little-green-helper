# Where Does It Go? – Green Team waste sorter

A simple web app for residents: type an item and see how to dispose of it,
using the City of Toronto's Waste Wizard data.

- Built with React + Vite. No server, no accounts, no cost.
- City data comes from the [Waste Wizard dataset](https://open.toronto.ca/dataset/waste-wizard-lookup-table/)
  (Open Government Licence – Toronto). Note: the city's file is currently dated December 2023.

## Run it on your computer

Needs [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run fetch-data   # optional: download the latest city data
npm run dev          # open the address it prints
```

## Publish it (GitHub Pages, free)

1. Create a new repository on GitHub and push this folder to its `main` branch.
2. In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` builds and publishes the site.
   The address appears in **Settings → Pages** (e.g. `https://<account>.github.io/<repo>/`).

The workflow also runs every Monday to pull in any new city data, and can be
run by hand from the **Actions** tab.

## Files

| File | What it does |
|---|---|
| `scripts/fetch-city-data.mjs` | Downloads the city's data and saves a cleaned copy to `public/city-data.json` |
| `public/city-data.json` | The saved city data (kept in the repo as a backup copy) |
| `src/App.jsx` | The search page |
| `src/categories.js` | Labels and colours for each bin/category |
| `src/styles.css` | Styling |
