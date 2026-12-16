// ₹13900000 -> "₹1.39 Cr"
export function formatPrice(n) {
  if (n == null || n === '') return '';
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2).replace(/\.?0+$/, '')} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2).replace(/\.?0+$/, '')} L`;
  return `₹${Number(n).toLocaleString('en-IN')}`;
}

export function formatDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

export const budgetRanges = [
  { value: 'under-50l', label: 'Under ₹50 Lakh', min: 0, max: 5000000 },
  { value: '50l-1cr', label: '₹50 Lakh - ₹1 Cr', min: 5000000, max: 10000000 },
  { value: '1cr-2cr', label: '₹1 Cr - ₹2 Cr', min: 10000000, max: 20000000 },
  { value: 'above-2cr', label: 'Above ₹2 Cr', min: 20000000, max: Infinity },
];

export const phoneLink = (tel) => `tel:${tel}`;
