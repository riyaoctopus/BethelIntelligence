// Pulls the key details (plot size, area, facing, BHK, price...) out of a free-text property summary so a card can show
// them as tidy labelled chips instead of one long sentence.
const tidy = (t) => (t || '').replace(/([a-z\d])([A-Z])/g, '$1 $2').replace(/\s*Gallery\s*$/i, '').replace(/[….]{2,}/g, '… ').replace(/\s+/g, ' ').trim();
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

export function extractFacts(raw) {
  const t = tidy(raw);
  const f = [];
  let m;
  if ((m = t.match(/(\d{2,3})\s*(?:[×xX*]|\s*(?:feet|ft)\s*by\s*)\s*(\d{2,3})/))) f.push({ icon: 'size', label: 'Plot size', value: `${m[1]} × ${m[2]} ft` });
  if ((m = t.match(/(\d[\d,]*)\s*(?:sq\.?\s?ft|sqft)/i))) f.push({ icon: 'area', label: 'Area', value: `${m[1]} sq ft` });
  if ((m = t.match(/\b(east|west|north|south)[\s-]*(?:face|facing)\b/i))) f.push({ icon: 'facing', label: 'Facing', value: cap(m[1]) });
  if ((m = t.match(/(\d(?:\.\d)?)\s*bhk/i))) f.push({ icon: 'bhk', label: 'Home', value: `${m[1]} BHK` });
  if ((m = t.match(/₹\s?[\d,]+(?:\.\d+)?\s*(?:per\s*sq\s?ft)?/i))) f.push({ icon: 'price', label: 'Price', value: m[0].replace(/\s+/g, ' ').trim().replace(/per sq ?ft/i, '/ sq ft') });
  if ((m = t.match(/\b([AB])[\s-]*kh?atha/i))) f.push({ icon: 'khata', label: 'Khata', value: `${m[1].toUpperCase()} Khata` });
  if ((m = t.match(/\b(PP SUPPORTED(?:\/\w+)?|RADI\w+)\b/i))) f.push({ icon: 'status', label: 'Status', value: m[1].toUpperCase().startsWith('RADI') ? 'Radiate' : cap(m[1]).replace(/pp/i, 'PP').replace(/\/pro/i, '/Pro').replace(/\/mandate/i, '/Mandate') });
  return { facts: f.slice(0, 4), text: tidy(raw) };
}

export function projectFacts(highlights = []) {
  const out = [];
  const homes = [];
  for (const h of highlights) {
    const s = h.trim();
    const bhk = s.match(/(\d(?:\.\d)?)\s*BHK/i);
    if (/^\d+(\.\d+)?\s*acres?/i.test(s)) out.push({ icon: 'area', label: 'Land', value: s });
    else if (/lacs?|cr\b/i.test(s) && /\d/.test(s)) out.push({ icon: 'price', label: 'Price', value: s.replace(/\*/g, '').replace(/&.*$/, '').trim() });
    else if (/^floors?/i.test(s)) out.push({ icon: 'floors', label: 'Floors', value: s.replace(/^floors?\s*[-:]?\s*/i, '') });
    else if (/^towers?/i.test(s)) out.push({ icon: 'towers', label: 'Towers', value: s.replace(/^towers?\s*[-:]?\s*/i, '').replace(/^0/, '') });
    else if (/^vastu/i.test(s)) out.push({ icon: 'facing', label: 'Vastu', value: s.replace(/^vastu\s*[-:]?\s*/i, '') });
    else if (/^(launch|possession)/i.test(s)) out.push({ icon: 'date', label: cap(s.split(/\s*:/)[0].trim()), value: s.split(':')[1]?.trim() || s });
    else if (bhk) homes.push(bhk[1]);
  }
  if (homes.length) out.unshift({ icon: 'bhk', label: 'Homes', value: `${[...new Set(homes)].join(', ')} BHK` });
  return out.slice(0, 4);
}
