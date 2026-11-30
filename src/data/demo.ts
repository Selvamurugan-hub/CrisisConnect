export const DEMO_LABEL = 'DEMO DATA — not real incidents';
export const demoPoints = [
  { id: 1, kind: 'medical', lat: 11.7480, lng: 79.7714, label: 'Sample medical request' },
  { id: 2, kind: 'food', lat: 11.7200, lng: 79.7500, label: 'Sample food requirement' },
  { id: 3, kind: 'shelter', lat: 11.7650, lng: 79.7900, label: 'Sample shelter (capacity 120)' },
  { id: 4, kind: 'water', lat: 11.7350, lng: 79.8000, label: 'Sample water point' },
  { id: 5, kind: 'rescue', lat: 11.7550, lng: 79.7550, label: 'Sample rescue request' },
] as const;
export const demoResources = [
  { name: 'Drinking water (packs)', qty: 1200, where: 'Sample relief camp A' },
  { name: 'Medical kits', qty: 85, where: 'Sample clinic B' },
  { name: 'Shelter beds', qty: 120, where: 'Sample school hall C' },
];
export const demoUpdates = [
  { title: 'Sample notice: keep documents in waterproof bags', time: 'Demo' },
  { title: 'Sample update: relief camp A opens at 6 PM', time: 'Demo' },
];
