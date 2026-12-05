// Downloads the latest City of Toronto "Waste Wizard" data and saves a cleaned
// copy to public/city-data.json. Run with: npm run fetch-data
//
// Source: https://open.toronto.ca/dataset/waste-wizard-lookup-table/
// Licence: Open Government Licence – Toronto
//
// If the download fails, the existing public/city-data.json is kept so the app
// keeps working with the last good copy.

import { writeFile, access } from 'node:fs/promises';

const PACKAGE_URL =
  'https://ckan0.cf.opendata.inter.prod-toronto.ca/api/3/action/package_show?id=waste-wizard-lookup-table';
const OUT_FILE = new URL('../public/city-data.json', import.meta.url);

// The city's data spells some categories inconsistently; tidy them up.
const CATEGORY_FIXES = {
  'oversized item': 'Oversized Item',
  'not accepted': 'Not Accepted',
  garbage: 'Garbage Bin',
};

function cleanCategory(raw) {
  const c = String(raw ?? '').trim();
  return CATEGORY_FIXES[c.toLowerCase()] ?? c;
}

// Items list alternate names separated by "/", e.g. "cups/mugs".
// Only split on "/" outside brackets, so "(electronics/furniture)" stays whole.
function splitNames(raw) {
  const names = [];
  let depth = 0;
  let current = '';
  for (const ch of String(raw)) {
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === '/' && depth === 0) {
      names.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  names.push(current);
  return names.map((n) => n.trim()).filter(Boolean);
}

async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json();
}

async function main() {
  // 1. Ask the open data portal for the dataset's current files, so we still
  //    work if the city publishes a new file under a new link.
  const pkg = (await getJson(PACKAGE_URL)).result;
  const jsonResources = pkg.resources
    .filter((r) => String(r.format).toUpperCase() === 'JSON')
    .sort((a, b) => String(b.last_modified).localeCompare(String(a.last_modified)));
  if (!jsonResources.length) throw new Error('No JSON file found in the dataset');
  const resource = jsonResources[0];

  // 2. Download and clean the items.
  const raw = await getJson(resource.url);
  const items = raw
    .filter((x) => x && x.item)
    .map((x) => ({
      id: x.id,
      names: splitNames(x.item),
      category: cleanCategory(x.category),
      instructions: (x.instructions ?? []).map((s) => String(s).trim()).filter(Boolean),
      popular: Boolean(x.popular),
    }));

  const output = {
    source: 'City of Toronto – Waste Wizard (Open Government Licence – Toronto)',
    sourceUrl: 'https://open.toronto.ca/dataset/waste-wizard-lookup-table/',
    cityDataDate: String(resource.last_modified ?? '').slice(0, 10),
    fetchedAt: new Date().toISOString().slice(0, 10),
    items,
  };

  await writeFile(OUT_FILE, JSON.stringify(output));
  console.log(`Saved ${items.length} items (city data dated ${output.cityDataDate}).`);
}

main().catch(async (err) => {
  console.error('Could not update city data:', err.message);
  try {
    await access(OUT_FILE);
    console.error('Keeping the existing public/city-data.json.');
  } catch {
    process.exit(1); // no data at all – fail the build
  }
});
