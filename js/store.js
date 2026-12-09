// Data layer for the leader portal. LIVE: every call goes to the "Imani Green Website Mail" Apps Script,
// which keeps leaders in the Circles sheet and purchases in the Orders sheet of "Imani Green · Website data".
// A member who buys through a leader's link on imanigreen.com shows up here on any device.
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
if (LOCAL && new URLSearchParams(location.search).get('api')) sessionStorage.setItem('hbl_api', new URLSearchParams(location.search).get('api'));
export const API = (LOCAL && sessionStorage.getItem('hbl_api'))
  || 'https://script.google.com/macros/s/AKfycbyKTVrl9mZz0Q4aVdZZynKaok6oX31zFuGtHAiOkb7nzu_hgPlsljbuCs31DHTmAXLd/exec';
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

async function call(action, data = {}) {
  let r;
  try {
    r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ type: 'leader', action, ...data }) });
  } catch { throw new Error('No connection. Check your internet and try again.'); }
  const j = await r.json().catch(() => null);
  if (!j) throw new Error('Something went wrong. Please try again in a minute.');
  return j;
}
const S = 'hbl_session';
const keep = (j) => { if (j.session) localStorage.setItem(S, JSON.stringify({ t: j.session, mustSet: !!j.mustSet })); return j; };
export const session = () => { try { return JSON.parse(localStorage.getItem(S)); } catch { return null; } };
export const logout = () => localStorage.removeItem(S);
const tok = () => session()?.t;
const need = (j) => { if (j.error === 'session') { logout(); const e = new Error('Please log in again.'); e.session = true; throw e; } if (!j.ok) throw new Error(j.error || 'Something went wrong.'); return j; };

/** Log in with the access code from the welcome pack/email, or with the leader's own password. */
export async function login(email, secret) {
  const j = keep(need(await call('login', { email: String(email).trim(), secret: String(secret).trim() })));
  return { first: j.mustSet, me: j.me };
}
export async function setPassword(pw) {
  if (String(pw).length < 8) throw new Error('Use at least 8 characters.');
  return keep(need(await call('setpw', { session: tok(), pw }))).me;
}
/** Emails the leader a fresh one-time access code. */
export async function requestReset(email) { need(await call('reset', { email: String(email).trim() })); }
/** The logged-in leader + their members, or null when not logged in. */
export async function me() {
  if (!tok()) return null;
  try { return need(await call('me', { session: tok() })).me; } catch (e) { if (e.session) return null; throw e; }
}
// Joining a circle requires a digital purchase first, so every member counts.
export const qualified = (members) => members.filter((m) => m.products?.length);
export async function requestMeeting() { return need(await call('meeting', { session: tok() })).me; }

// ---------- admin (Imani + web team) ----------
const AK = 'hbl_admin';
export const adminKey = () => localStorage.getItem(AK) || '';
export const adminForget = () => localStorage.removeItem(AK);
export async function adminAll(key = adminKey()) {
  const j = await call('admin', { key });
  if (j.error === 'admin key') { adminForget(); throw Object.assign(new Error('That admin key is not right.'), { key: true }); }
  need(j); localStorage.setItem(AK, key); return j.leaders;
}
export async function createLeader(d) {
  const j = await call('admin', { key: adminKey(), op: 'create', ...d });
  if (j.error === 'admin key') { adminForget(); throw Object.assign(new Error('That admin key is not right.'), { key: true }); }
  if (j.error === 'rate') throw new Error('Too many emails to that address this hour. Try again later.');
  need(j); return { leaders: j.leaders, made: j.leaders.find((l) => l.email === j.made) };
}

// ---------- personal thank-you link (one link per customer, works on any device) ----------
// Everything the page needs rides in ?t=, so the page opens instantly without a login.
const b64u = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));
export const PORTAL = 'https://leaders.imanigreen.com';
export const thankYouToken = (l) => b64u(JSON.stringify({ f: l.first, l: l.last, e: l.email, c: l.circle, r: l.ref, k: l.code, p: l.product }));
export const thankYouLink = (l) => `${PORTAL}/thanks.html?t=${thankYouToken(l)}`;
export function readToken(t) {
  try { const o = JSON.parse(unb64u(t)); if (!o.e || !o.r) return null;
    return { first: o.f, last: o.l || '', email: o.e, circle: o.c, ref: o.r, code: o.k, product: o.p || 'bundle' }; } catch { return null; }
}
