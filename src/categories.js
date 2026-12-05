// How each city category is labelled and coloured in the app.
export const CATEGORIES = {
  'Blue Bin': { label: 'Blue Bin', icon: '♻️', color: '#1565c0' },
  'Green Bin': { label: 'Green Bin', icon: '🍃', color: '#2e7d32' },
  'Garbage Bin': { label: 'Garbage', icon: '🗑️', color: '#424242' },
  HHW: { label: 'Household Hazardous Waste', short: 'Hazardous', icon: '☣️', color: '#c62828' },
  'Electronic Waste': { label: 'Electronic Waste', icon: '🔌', color: '#6a1b9a' },
  'Oversized Item': { label: 'Oversized Item', icon: '🛋️', color: '#6d4c41' },
  Depot: { label: 'Drop-Off Depot', short: 'Depot', icon: '🏭', color: '#ef6c00' },
  'Yard Waste': { label: 'Yard Waste', icon: '🌿', color: '#558b2f' },
  Metal: { label: 'Metal', icon: '🔩', color: '#546e7a' },
  'Christmas Tree': { label: 'Christmas Tree', icon: '🎄', color: '#1b5e20' },
  'Not Accepted': { label: 'Not Accepted by the City', icon: '🚫', color: '#880e4f' },
};

export function categoryInfo(name) {
  return CATEGORIES[name] ?? { label: name, icon: '❔', color: '#616161' };
}
