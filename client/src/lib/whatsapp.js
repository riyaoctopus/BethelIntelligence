// Opens WhatsApp (app on phones, WhatsApp Web on desktop) with a ready-to-send message to the company number.
export function whatsappUrl(base, text) {
  return `${base}?text=${encodeURIComponent(text)}`;
}

export function openWhatsApp(base, text) {
  const url = whatsappUrl(base, text);
  const w = window.open(url, '_blank', 'noopener,noreferrer');
  if (!w) window.location.href = url; // pop-up blocked: continue in this tab
  return url;
}

// Builds the WhatsApp message from the enquiry form. Empty fields are skipped.
// answers: [{ label, value }]  subject: { label, value }
export function enquiryMessage({ intro, subject, name, phone, email, answers = [], message, source, url }) {
  const lines = [intro, ''];
  const add = (k, v) => v && lines.push(`*${k}:* ${v}`);
  if (subject?.value) add(subject.label, subject.value);
  add('Name', name);
  add('Phone', phone);
  add('Email', email);
  answers.forEach((a) => add(a.label, a.value));
  if (!subject?.value) add('Regarding', source);
  if (message) lines.push('', '*Message:*', message);
  if (url) lines.push('', `Page: ${url}`);
  return lines.join('\n');
}
