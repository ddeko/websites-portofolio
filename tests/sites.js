// Registry of every site in the repo. Tests and the hub page read this.
export const STORES = [
  { slug: 'fashion', name: 'Fashion store' },
  { slug: 'garment-oem', name: 'Garment & OEM manufacturing' },
  { slug: 'beauty', name: 'Beauty store' },
  { slug: 'arts', name: 'Art store' },
];
export const PROFILES = [
  { slug: 'architecture', name: 'Architecture studio' },
  { slug: 'energy', name: 'Renewable energy company' },
  { slug: 'logistics', name: 'Logistics company' },
  { slug: 'agency', name: 'Creative agency' },
];
// Only test sites that exist (lets agents build in parallel).
import fs from 'node:fs';
export const exists = (s) => fs.existsSync(`sites/${s.slug}/index.html`);
