// Builds the static site: wraps each page in _build/pages with the shared header and footer
// and writes the finished .html files to the project root (ready for GitHub Pages).
// usage: node _build/build.js
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE = {
  v: '20261130b',
  phone: '+91 91591 99806',
  tel: '+919159199806',
  wa: 'https://wa.me/919159199806',
  address: 'Sathya Nagar, Mudiyanur Road',
  city: 'Kallakurichi', // TODO: confirm the town with the client
  hours: 'Mon – Sat, 9:30 AM – 8:30 PM',
  bodyClass: '',
  head: '',
  scripts: '',
  service: '',
  formKicker: 'Let’s talk',
  formTitle: 'Tell us what you need',
  formText: 'Choose a service and leave your number. We’ll call you back, usually the same day.',
  formHint: 'Tell us about the design, occasion or course you’re interested in'
};

const LOGO = `<svg class="brand-mark" viewBox="0 0 64 64" aria-hidden="true"><g fill="url(#gold-g)"><path d="M17 21 14 8.5l9.5 6L32 5l8.5 9.5 9.5-6L47 21z"/><rect x="16.5" y="22" width="31" height="3.2" rx="1.3"/><circle cx="14" cy="8.2" r="2"/><circle cx="32" cy="4.6" r="2.2"/><circle cx="50" cy="8.2" r="2"/></g><text class="mark-rp" x="31" y="56" text-anchor="middle" font-size="35">RP</text><path d="M53.5 27 37.5 62" stroke="url(#gold-g)" stroke-width="1.7" stroke-linecap="round" fill="none"/><path d="M52.6 29.6c5.6 1.6 8.4 7.2 4.8 10.9-3 3-8.4 1-13.8 4.4" fill="none" stroke="#b3275f" stroke-width="1" stroke-linecap="round"/></svg>`;

const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
const header = read('partials/header.html');
const footer = read('partials/footer.html');
const sprite = read('partials/sprite.svg');
const enquiry = read('partials/enquiry.html');

const pages = fs.readdirSync(path.join(__dirname, 'pages')).filter((f) => f.endsWith('.html'));
for (const file of pages) {
  const src = read('pages/' + file);
  const m = src.match(/^<!--\s*(\{[\s\S]*?\})\s*-->\s*/);
  if (!m) throw new Error('missing meta block in ' + file);
  const meta = JSON.parse(m[1]);
  const body = src.slice(m[0].length);
  const vars = { ...SITE, ...meta };
  let html = header + body + footer;
  html = html.replace('{{sprite}}', sprite).replace('{{enquiry}}', enquiry).replace(/\{\{logo\}\}/g, LOGO);
  // two passes so values may contain other placeholders (e.g. {{city}} inside a title)
  for (let pass = 0; pass < 2; pass++) {
    html = html.replace(/\{\{(\w+)\}\}/g, (all, k) => (k in vars ? String(vars[k]) : all));
  }
  if (meta.nav) html = html.split(`data-nav="${meta.nav}"`).join(`data-nav="${meta.nav}" aria-current="page"`);
  const left = html.match(/\{\{\w+\}\}/g);
  if (left) console.warn('  unreplaced in ' + file + ': ' + [...new Set(left)].join(', '));
  fs.writeFileSync(path.join(ROOT, file), html);
  console.log('built ' + file);
}
