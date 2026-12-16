// Helpers that turn a new-launch record into the detailed sections of its page.
// Everything is derived from the record's own text (no invented facts).

const num = (s) => Number(String(s).replace(/[^\d.]/g, '')) || 0;

export function parseRange(txt) {
  const parts = String(txt || '').split(/[-–]/).map(num).filter(Boolean);
  return { min: parts[0] || 0, max: parts[parts.length - 1] || 0 };
}

export const zoneName = (z) => String(z || '').replace(/\s*zone$/i, ' BLR').trim();

export const societyType = (c) => ({ apartment: 'Apartment Community', villa: 'Villa Community', plot: 'Plotted Development' }[c] || 'Residential Project');

// Configuration + pricing rows
export function pricingRows(p) {
  const { min, max } = parseRange(p.areaSqft);
  const rate = (price, sqft) => (price && sqft ? Math.round(price / sqft) : 0);
  const plots = (p.plotConfigurations || '').split('\n').filter(Boolean).map((l) => {
    const m = l.match(/^([^:|]+):\s*([^|]+?)\s*(?:\|\s*(.+))?$/);
    return m ? { name: m[1].trim(), size: m[2].trim(), price: (m[3] || '').trim(), rate: 0 } : null;
  }).filter(Boolean);
  if (plots.length) {
    return plots.map((r) => {
      const sq = num(r.size);
      const val = /cr/i.test(r.price) ? num(r.price) * 1e7 : /l/i.test(r.price) ? num(r.price) * 1e5 : num(r.price);
      return { ...r, rate: rate(val, sq) };
    });
  }
  const names = String(p.bhk || '').split('&').map((s) => s.trim()).filter(Boolean);
  if (!names.length) return [];
  return names.map((name, i) => ({
    name,
    size: i === 0 && names.length > 1 ? `from ${min ? min.toLocaleString('en-IN') : ''} sq.ft`.trim() : p.areaSqft ? `${p.areaSqft} sq.ft` : '',
    priceNum: i === 0 ? p.price : 0,
    rate: i === 0 ? rate(p.price, min) : 0,
    first: i === 0,
  }));
}

const AMENITIES = [
  ['Clubhouse & Fitness', [[/club\s?house|clubhouse/i, 'Clubhouse'], [/gym|fitness/i, 'Gymnasium'], [/swimming|pool/i, 'Swimming pool'], [/\bspa\b|sauna|steam/i, 'Spa & wellness'], [/yoga|meditation/i, 'Yoga & meditation'], [/indoor game|games room|table tennis/i, 'Indoor games'], [/lounge|party|banquet|multi-?purpose hall/i, 'Party / multipurpose hall'], [/(?<!amphi)(theatre|theater)|cinema/i, 'Mini theatre'], [/co-?working/i, 'Co-working space']]],
  ['Sports & Play', [[/cricket/i, 'Cricket pitch'], [/pickle/i, 'Pickleball court'], [/tennis/i, 'Tennis court'], [/badminton/i, 'Badminton court'], [/basketball/i, 'Basketball court'], [/sports?\s(court|zone|area|complex)|multi-?purpose court/i, 'Sports courts'], [/jogging|walking|cycling/i, 'Jogging & walking track'], [/play\s?area|kids|children|play/i, "Kids' play area"], [/amphi/i, 'Amphitheatre']]],
  ['Green & Open Spaces', [[/central park|\bpark\b|open space/i, 'Park / open space'], [/garden|herbal|butterfly/i, 'Landscaped gardens'], [/avenue|tree|plantation|green/i, 'Tree-lined avenues'], [/pet/i, 'Pet park'], [/senior/i, 'Senior citizens zone'], [/temple/i, 'Temple'], [/lake|water ?body|pond/i, 'Water body']]],
  ['Safety & Convenience', [[/security|cctv|surveillance|gated/i, '24x7 security & gated entry'], [/power backup|generator/i, 'Power backup'], [/ev\b|charging/i, 'EV charging'], [/solar/i, 'Solar power'], [/retail|convenience|shopping|store/i, 'Convenience store'], [/parking/i, 'Ample parking']]],
  ['Infrastructure', [[/internal road|wide (internal )?road|broad[^.]*avenue/i, 'Wide internal roads'], [/drain/i, 'Underground drainage'], [/\bstp\b|sewage|waste/i, 'Sewage treatment'], [/rain\s?water|harvest/i, 'Rainwater harvesting'], [/water supply|borewell|cauvery/i, 'Water supply'], [/street\s?light|lighting/i, 'Street lighting'], [/utilities|underground/i, 'Underground utilities']]],
];

export function amenityGroups(p) {
  const text = [...(p.highlights || []), p.description || ''].join(' . ');
  return AMENITIES.map(([group, list]) => {
    const seen = new Set();
    const items = [];
    for (const [re, label] of list) {
      if (re.test(text) && !seen.has(label)) { seen.add(label); items.push(label); }
    }
    return { group, items };
  }).filter((g) => g.items.length);
}

const CONNECT = /\b\d+(\.\d+)?\s?(km|kms|min|mins|minutes)\b|airport|metro|railway|station|school|hospital|mall|tech\s?park|highway|\bNH\b|\bORR\b|ashram|near\b|close to|adjacent|connect/i;

export function connectivity(p) {
  const bits = [...(p.highlights || []), ...String(p.description || '').split(/(?<=\.)\s+/)];
  const out = [];
  for (const b of bits) {
    const t = b.trim().replace(/\.$/, '');
    if (t.length > 8 && t.length < 160 && CONNECT.test(t) && !out.some((x) => x.toLowerCase() === t.toLowerCase())) out.push(t);
  }
  return out.slice(0, 8);
}
