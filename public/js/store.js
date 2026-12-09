// Data layer for the leader portal.
// DEMO (now): everything lives in this browser's localStorage, seeded with sample leaders.
// LIVE (next): the same functions call a real backend (accounts + one shared database), so a
// member who buys through a leader's link on imanigreen.com shows up here on any device.
export const DEMO = true;
// The demo bar and demo login hint only show locally or with ?demo=1, never on leaders.imanigreen.com.
export const SHOW_DEMO = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || new URLSearchParams(location.search).has('demo');
export const SITE = 'https://imanigreen.com';
export const UNLOCK_AT = 5;
export const IMANI = 'sheryl.imani@gmail.com';

export const PRODUCTS = {
  ebook: { name: 'Digital Book · Vol 1', price: '$14.99' },
  audio: { name: 'Audiobook · Vol 1', price: '$24.99' },
  companion: { name: 'Digital Companion · Vol 1', price: '$14.99' },
  bundle: { name: 'The Complete Digital Bundle · Vol 1', price: '$39.98', note: 'Digital Book + Audiobook + Digital Companion' },
};
export const ACCESS = {
  ebook: { label: 'Download your Digital Book', url: 'https://trueyxl.github.io/hbdywi-ebook/', hint: 'EPUB for Apple Books, Google Play Books and most reading apps.',
           guide: SITE + '/files/add-ebook-to-your-phone.png' },
  companion: { label: 'Open your Digital Companion', url: 'https://companion.imanigreen.com/?code=HBD-WB9E-945A', hint: 'Your 24-day workbook. Add it to your home screen.' },
  audio: { label: null, hint: 'Still being recorded: it will be emailed to you as soon as it is ready.' },
};
export const UNLOCKS = { ebook: ['ebook'], audio: ['audio'], companion: ['companion'], bundle: ['ebook', 'audio', 'companion'] };

/** The one link a leader shares. ref = who gets credit; circle + leader make the page personal. */
export const shareLink = (l) => `${SITE}/join?ref=${l.ref}&circle=${encodeURIComponent(l.circle)}&leader=${encodeURIComponent(l.first)}`;
export const shortLink = (l) => `imanigreen.com/join?ref=${l.ref}`;

const K = 'hbl_db2', S = 'hbl_session2';
const now = Date.now(), day = 864e5;
const seed = () => ({
  leaders: [
    { id: 'L1', first: 'Jasmine', last: 'Carter', email: 'jasmine@example.com', circle: 'Morning Movers', ref: 'JAS7K2', code: 'HB-7K2Q-9FXM', pw: null, product: 'bundle', created: now - 12 * day, meeting: null },
    { id: 'L2', first: 'Brianna', last: 'Holt', email: 'brianna@example.com', circle: 'Faith & Hustle', ref: 'BRI4M8', code: 'HB-4M8T-2KDL', pw: null, product: 'ebook', created: now - 20 * day, meeting: 'requested' },
  ],
  members: [
    { ref: 'JAS7K2', first: 'Tasha', last: 'Williams', email: 'tasha@example.com', joined: now - 9 * day, product: 'ebook' },
    { ref: 'JAS7K2', first: 'Monique', last: 'Reyes', email: 'monique@example.com', joined: now - 6 * day, product: 'bundle' },
    { ref: 'JAS7K2', first: 'Andrea', last: 'Lewis', email: 'andrea@example.com', joined: now - 3 * day, product: 'audio' },
    ...['Dana Price:ebook', 'Erin Moss:bundle', 'Gina Shaw:companion', 'Lena Ford:ebook', 'Rae Kim:audio'].map((x, i) => {
      const [n, p] = x.split(':'); const [first, last] = n.split(' ');
      return { ref: 'BRI4M8', first, last, email: first.toLowerCase() + '@example.com', joined: now - (15 - i * 2) * day, product: p };
    }),
  ],
});
const db = () => { let d; try { d = JSON.parse(localStorage.getItem(K)); } catch {} if (!d) { d = seed(); save(d); } return d; };
const save = (d) => localStorage.setItem(K, JSON.stringify(d));
export const resetDemo = () => { localStorage.removeItem(K); localStorage.removeItem(S); };

async function hash(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hbl:' + s)); return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join(''); }
const find = (d, email) => d.leaders.find((l) => l.email.toLowerCase() === String(email).trim().toLowerCase());

/** Log in with the access code from the welcome pack, or with the leader's own password. */
export async function login(email, secret) {
  const d = db(), l = find(d, email);
  if (!l) throw new Error("We couldn't find a leader with that email.");
  const s = String(secret).trim();
  if (l.pw && l.pw === await hash(s)) { sessionSet(l.id, false); return { first: false }; }
  if (l.code && s.toUpperCase() === l.code) { sessionSet(l.id, true); return { first: !l.pw }; }
  throw new Error('That password or access code is not right.');
}
export async function setPassword(pw) {
  if (String(pw).length < 8) throw new Error('Use at least 8 characters.');
  const d = db(), l = d.leaders.find((x) => x.id === session()?.id); if (!l) throw new Error('Please log in again.');
  l.pw = await hash(pw); l.code = null; save(d); sessionSet(l.id, false);
}
/** Live: emails a reset link. Demo: issues a fresh access code so you can try the flow. */
export async function requestReset(email) {
  const d = db(), l = find(d, email); if (!l) return null;
  l.code = 'HB-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-' + Math.random().toString(36).slice(2, 6).toUpperCase(); save(d);
  return DEMO ? l.code : null;
}
function sessionSet(id, mustSet) { localStorage.setItem(S, JSON.stringify({ id, mustSet, at: Date.now() })); }
export const session = () => { try { return JSON.parse(localStorage.getItem(S)); } catch { return null; } };
export const logout = () => localStorage.removeItem(S);

export function me() { const s = session(); if (!s) return null; const d = db(); const l = d.leaders.find((x) => x.id === s.id); return l ? { ...l, members: d.members.filter((m) => m.ref === l.ref).sort((a, b) => b.joined - a.joined) } : null; }
// Joining a circle requires a digital purchase first, so every member counts.
export const qualified = (members) => members.filter((m) => m.product);

export function requestMeeting() { const d = db(), l = d.leaders.find((x) => x.id === session()?.id); if (l) { l.meeting = 'requested'; save(d); } }

const NAMES = ['Ashley Grant:ebook', 'Brittany Cole:bundle', 'Chantel Ruiz:audio', 'Destiny Park:companion', 'Faith Nolan:ebook', 'Imani Ross:bundle'];
/** Demo only: someone joins and buys through this leader's link. */
export function simulateJoin(ref) {
  const d = db(); const used = new Set(d.members.map((m) => m.first));
  const pick = NAMES.find((x) => !used.has(x.split(' ')[0])) || 'Grace Lee:ebook';
  const [n, p] = pick.split(':'); const [first, last] = n.split(' ');
  d.members.push({ ref, first, last, email: first.toLowerCase() + '@example.com', joined: Date.now(), product: p }); save(d);
}

// ---------- admin (Imani + web team) ----------
export function adminAll() { const d = db(); return d.leaders.map((l) => ({ ...l, members: d.members.filter((m) => m.ref === l.ref) })); }
export function createLeader({ first, last, email, circle, product }) {
  const d = db(); if (find(d, email)) throw new Error('A leader with that email already exists.');
  const r = () => Math.random().toString(36).slice(2, 6).toUpperCase();
  const l = { id: 'L' + (d.leaders.length + 1) + r(), first, last, email, circle, product, ref: (first.slice(0, 3) + r().slice(0, 3)).toUpperCase(),
    code: `HB-${r()}-${r()}`, pw: null, created: Date.now(), meeting: null };
  d.leaders.push(l); save(d); return l;
}
export const byId = (id) => db().leaders.find((l) => l.id === id);

// ---------- personal thank-you link (one link per customer, works on any device) ----------
// Everything the page needs rides in ?t= so the link works before a real backend exists.
const b64u = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
export const PORTAL = 'https://leaders.imanigreen.com';
export const thankYouToken = (l) => b64u(JSON.stringify({ f: l.first, l: l.last, e: l.email, c: l.circle, r: l.ref, k: l.code, p: l.product }));
export const thankYouLink = (l) => `${PORTAL}/thanks.html?t=${thankYouToken(l)}`;
export function readToken(t) {
  try { const o = JSON.parse(unb64u(t)); if (!o.e || !o.r) return null;
    return { first: o.f, last: o.l || '', email: o.e, circle: o.c, ref: o.r, code: o.k, product: o.p || 'bundle' }; } catch { return null; }
}
/** Demo bridge: opening the thank-you link registers the leader in this browser so the login works here. */
export function importLeader(x) {
  const d = db(); if (find(d, x.email)) return;
  d.leaders.push({ id: 'T' + x.ref, ...x, pw: null, created: Date.now(), meeting: null }); save(d);
}
