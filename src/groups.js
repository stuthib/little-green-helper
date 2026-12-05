// The City lists some items in versions that go to different places, e.g.
//   "pizza boxes (unsoiled)" → Blue Bin   and   "pizza boxes (food-soiled)" → Green Bin.
// We show those together in one "it depends" card so residents see both answers.

const BRACKETS = /\s*\(([^)]*)\)\s*/;

// Friendlier wording for the most common conditions.
const CONDITION_LABELS = {
  unsoiled: 'Clean (no food or grease)',
  'food-soiled': 'Greasy or has food on it',
  'food soiled': 'Greasy or has food on it',
  empty: 'Empty',
  'not empty': 'Not empty',
  unwaxed: 'Not waxed',
  waxed: 'Waxed (shiny coating)',
  'with fluid': 'Still has fluid',
};

function splitName(name) {
  const m = name.match(BRACKETS);
  if (!m) return null;
  return { base: name.replace(BRACKETS, ' ').trim(), condition: m[1].trim() };
}

export function conditionLabel(condition) {
  const label = CONDITION_LABELS[condition.toLowerCase()] ?? condition;
  return label.charAt(0).toUpperCase() + label.slice(1);
}

// Returns a Map: item id → group { id, title, options: [{ item, condition }] }.
// Only groups whose versions go to more than one place are kept.
export function buildGroups(items) {
  const byBase = new Map();
  for (const item of items) {
    const parts = splitName(item.names[0]);
    if (!parts) continue;
    const key = parts.base.toLowerCase();
    if (!byBase.has(key)) byBase.set(key, { id: `g:${key}`, title: parts.base, options: [] });
    byBase.get(key).options.push({ item, condition: parts.condition });
  }

  const groupOf = new Map();
  for (const group of byBase.values()) {
    const places = new Set(group.options.map((o) => o.item.category));
    if (group.options.length < 2 || places.size < 2) continue;
    for (const o of group.options) groupOf.set(o.item.id, group);
  }
  return groupOf;
}

// Replaces grouped items in a result list with their group (once, at the
// position of the first match). Returns entries: { type: 'item' | 'group', ... }.
export function collapseResults(items, groupOf) {
  const seen = new Set();
  const entries = [];
  for (const item of items) {
    const group = groupOf.get(item.id);
    if (!group) {
      entries.push({ type: 'item', key: item.id, item });
    } else if (!seen.has(group.id)) {
      seen.add(group.id);
      entries.push({ type: 'group', key: group.id, group });
    }
  }
  return entries;
}

// Name to show on a "popular" button: the plain name for grouped items.
export function displayName(item, groupOf) {
  return groupOf.get(item.id)?.title ?? item.names[0];
}
