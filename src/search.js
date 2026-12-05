import Fuse from 'fuse.js';

// Search in two steps:
//  1. Word match: show items whose name contains EVERY word typed (as whole
//     words or the start of a word), so "tea bag" finds tea bags but not
//     "bean bag" or "steak". Plurals are treated the same ("batteries" = "battery").
//  2. Typo match: only if step 1 finds nothing, fall back to fuzzy matching
//     so misspellings like "matress" still find something.

// Very small plural handling: batteries → battery, boxes → box, bags → bag.
function stem(word) {
  if (word.length > 4 && word.endsWith('ies')) return word.slice(0, -3) + 'y';
  if (/(ss|x|ch|sh|o)es$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

function toWords(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map(stem);
}

// Lower score = better match. Returns null if the name doesn't contain every query word.
function scoreName(nameWords, queryWords) {
  for (const q of queryWords) {
    if (!nameWords.some((w) => w.startsWith(q))) return null;
  }
  const exact =
    nameWords.length === queryWords.length && queryWords.every((q, i) => nameWords[i] === q);
  if (exact) return 0;
  const startsWith = queryWords.every((q, i) => nameWords[i]?.startsWith(q));
  if (startsWith) return 1;
  const allWhole = queryWords.every((q) => nameWords.includes(q));
  return allWhole ? 2 : 3;
}

export function createSearch(items) {
  const indexed = items.map((item) => ({
    item,
    names: item.names.map(toWords),
  }));
  const fuse = new Fuse(items, { keys: ['names'], threshold: 0.3, ignoreLocation: true });

  return function search(query, limit = 20) {
    const queryWords = toWords(query);
    if (!queryWords.length) return { results: [], fuzzy: false };

    const matches = [];
    for (const { item, names } of indexed) {
      let best = null;
      names.forEach((nameWords, i) => {
        const s = scoreName(nameWords, queryWords);
        if (s === null) return;
        // Prefer matches on the item's main name, then shorter names.
        const rank = s * 1000 + (i === 0 ? 0 : 100) + nameWords.length;
        if (best === null || rank < best) best = rank;
      });
      if (best !== null) matches.push({ item, rank: best - (item.popular ? 1 : 0) });
    }

    if (matches.length) {
      matches.sort((a, b) => a.rank - b.rank);
      return { results: matches.slice(0, limit).map((m) => m.item), fuzzy: false };
    }

    const fuzzy = fuse.search(query, { limit: Math.min(limit, 8) }).map((r) => r.item);
    return { results: fuzzy, fuzzy: true };
  };
}
