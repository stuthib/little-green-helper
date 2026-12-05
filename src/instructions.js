// The City's instructions often mix destinations in one answer, e.g.
//   "Place any black foam ... in the garbage."  +  "Place this item in the Blue Bin."
// This works out which bin each line is about, so the card can label every line.

const DESTINATIONS = [
  { key: 'Blue Bin', pattern: /blue bin|\brecycling\b/i },
  { key: 'Green Bin', pattern: /green bin|\borganics\b/i },
  // "garbage collection day" is about timing, not the Garbage Bin.
  { key: 'Garbage Bin', pattern: /\bgarbage\b(?!\s+(collection|day))/i },
  // Depot before HHW: "take it to a Depot" should be tagged with the place.
  { key: 'Depot', pattern: /drop-off depot|community environment day/i },
  { key: 'HHW', pattern: /hazardous waste|\bHHW\b|toxic taxi/i },
  { key: 'Yard Waste', pattern: /yard waste/i },
];

// Lines like "Do NOT put this in the garbage" are warnings, not a destination.
const NEGATIVE = /\b(not|never|no longer|cannot)\b|n't\b/i;

// Some city categories should match a destination of a similar name.
const SAME_AS = { Depot: ['Depot', 'HHW'], HHW: ['HHW', 'Depot'], 'Electronic Waste': ['Depot'] };

function destinationsIn(text) {
  return DESTINATIONS.filter((d) => d.pattern.test(text)).map((d) => d.key);
}

// Lines written specifically for apartment/condo residents – most relevant to us.
const CONDO = /apartment|condo/i;

// Returns the item's instructions as rows: { text, destination | null, kind }
//   kind "condo":     a line for apartment/condo residents (shown first)
//   kind "main":      a step for the item's main bin (shown first)
//   kind "exception": a step that sends part of the item somewhere else
//   kind "note":      everything else (tips, warnings)
export function labelInstructions(item) {
  const mainKeys = SAME_AS[item.category] ?? [item.category];
  const rows = item.instructions.map((text) => {
    if (CONDO.test(text)) return { text, destination: null, kind: 'condo' };
    const found = destinationsIn(text);
    if (NEGATIVE.test(text) || found.length === 0) return { text, destination: null, kind: 'note' };
    // A line naming the main destination (even alongside others) is a main step.
    const main = found.find((d) => mainKeys.includes(d));
    if (main) return { text, destination: main, kind: 'main' };
    if (found.length === 1) return { text, destination: found[0], kind: 'exception' };
    return { text, destination: null, kind: 'note' };
  });
  const order = { condo: 0, main: 1, exception: 2, note: 3 };
  return rows.sort((a, b) => order[a.kind] - order[b.kind]);
}
