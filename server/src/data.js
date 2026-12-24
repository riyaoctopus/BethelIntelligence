import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
const read = (name) => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));

export const content = read('content.json');
export const projects = read('projects.json');
export const faq = read('faq.json');
export const insights = read('insights.json');
export const newLaunches = read('newLaunches.json');
// refreshed with scripts/import-resale.py
// sold homes are another agency's record, so they are never served
const resaleFile = read('resale.json');
export const resale = { ...resaleFile, items: resaleFile.items.filter((p) => !p.sold) };

// newest first; a post can belong to more than one section (types)
export const properties = read('properties.json')
  .map((p) => ({ ...p, types: p.types || [p.type] }))
  .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
