// Helpers for the resale pages. Photos are served by the source directory, so build their URLs here.
export const photoUrl = (base, id, attachment, width) => `${base}${id}?${String(attachment).startsWith('g') ? `gen_attachment_id=${attachment.slice(1)}` : `attachment_id=${attachment}`}${width ? `&w=${width}` : ''}`;
export const perSqft = (p) => (p.price && p.areaSqft ? Math.round(p.price / p.areaSqft) : 0);
export const inr = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
export const bhk = (p) => (p.beds ? `${p.beds} BHK` : p.kind);
// "Penthouse - 4.5 BHK SF Pashmina Waterfront" -> "Pashmina Waterfront"
export const placeName = (p) => p.title.replace(/\b\d(\.\d)?\s*BHK\b|\b(SF|UF|Penthouse|Plots?)\b/gi, '').replace(/\s*-\s*(\d+\s*)?$/g, '').replace(/^\s*-\s*/, '').replace(/\s+,/g, ',').replace(/\s+/g, ' ').replace(/[\s,-]+$/, '').trim() || p.title;

// What to show on the map: the Google place behind the seller's link, else the seller's pin, else the name and area.
export function mapFor(p) {
  const pinOnly = !p.mapName && Boolean(p.mapPoint);
  const name = p.mapName || (pinOnly ? p.title : placeName(p));
  const area = p.mapName || p.locality === 'Bengaluru' || name.includes(p.locality) ? '' : `, ${p.locality}`;
  const q = pinOnly ? p.mapPoint : `${name}${area}, Bengaluru`;
  const at = !pinOnly && p.mapPoint ? `&ll=${p.mapPoint}` : '';
  return {
    name,
    pinOnly,
    embed: `https://www.google.com/maps?q=${encodeURIComponent(q)}${at}&z=15&output=embed`,
    open: p.mapLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`,
  };
}

export const sqft = (n) => (n ? `${Math.round(n).toLocaleString('en-IN')} sq ft` : 'On request');
