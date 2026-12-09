// Local stand-in for the Apps Script web app: runs the real Code.gs with an in-memory spreadsheet.
import fs from 'node:fs'; import crypto from 'node:crypto'; import http from 'node:http';
const src = fs.readFileSync(process.env.HOME + '/Downloads/HBDYWI-MAIL/Code.gs', 'utf8');
const sent = [], props = { SHEET_ID: 'x' }, cache = {};
const HEADS = { Leads: [], Orders: ['Date','Name','Email','Product','Price','Leader ref','Flow','Order email'],
  Circles: ['Date','Leader','Email','Circle','Circle code','Access code','Bought','Invite link','Thank-you page'], Log: ['Date','Kind','What','Detail'], Accounts: ['Created','Name','Email','Password','Access code','Last login','Companion'] };
HEADS.Leads = ['Date','Name','Email','Source','Consent','It','Waiting','Blocker','Fire','Recommendation','Ref','Step','LastSent','Purchased','Unsubscribed'];
const data = Object.fromEntries(Object.entries(HEADS).map(([k, h]) => [k, [h.slice()]]));
const sheet = (n) => { const d = data[n]; const sh = {
  appendRow: (r) => { d.push(r.slice()); return sh; },
  getDataRange: () => ({ getValues: () => d.map((r) => { const w = Math.max(...d.map((x) => x.length)); return Array.from({ length: w }, (_, i) => r[i] ?? ''); }) }),
  getLastColumn: () => Math.max(...d.map((x) => x.length)), getLastRow: () => d.length,
  getRange: (row, col, nr = 1, nc = 1) => { const rg = {
    getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => (d[row - 1 + i] || [])[col - 1 + j] ?? '')),
    setValue: (v) => { (d[row - 1] = d[row - 1] || [])[col - 1] = v; return rg; }, setFontWeight: () => rg, setBackground: () => rg, setValues() {} }; return rg; },
  setFrozenRows() {} }; return sh; };
const g = {
  MailApp: { sendEmail: (o) => sent.push(o) },
  SpreadsheetApp: { openById: () => ({ getSheetByName: sheet, getUrl: () => 'x' }) },
  CacheService: { getScriptCache: () => ({ get: (k) => cache[k] || null, put: (k, v) => (cache[k] = v) }) },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  ContentService: { createTextOutput: (s) => ({ setMimeType: () => s }), MimeType: { JSON: 1 } },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] || null, setProperty: (k, v) => (props[k] = v) }) },
  ScriptApp: { getService: () => ({ getUrl: () => 'https://script.google.com/x/exec' }) },
  HtmlService: { createHtmlOutput: (s) => ({ setTitle: () => s }) },
  Utilities: { Charset: { UTF_8: 1 },
    computeHmacSha256Signature: (msg, key) => [...crypto.createHmac('sha256', key).update(msg, 'utf8').digest()].map((b) => (b > 127 ? b - 256 : b)),
    base64EncodeWebSafe: (s) => { const b = Buffer.from(typeof s === 'string' ? s : Buffer.from(s.map((x) => x & 255))); return b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_'); },
    base64DecodeWebSafe: (s) => [...Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64')].map((b) => (b > 127 ? b - 256 : b)),
    newBlob: (bytes) => ({ getDataAsString: () => Buffer.from(bytes.map((x) => x & 255)).toString('utf8') }),
    formatDate: (d) => d.toDateString().slice(4), getUuid: () => crypto.randomUUID() },
};
const names = Object.keys(g);
const run = new Function(...names, src + '; return { doPost };')(...names.map((n) => g[n]));
const post = (o) => JSON.parse(run.doPost({ postData: { contents: JSON.stringify(o) } }));
export { post, data, sent, props };
if (process.argv[2] === 'serve') {
  http.createServer((req, res) => {
    const h = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
    if (req.method === 'OPTIONS') { res.writeHead(204, h); return res.end(); }
    if (req.url === '/_state') { res.writeHead(200, h); return res.end(JSON.stringify({ data, sent: sent.map((m) => ({ to: m.to, subject: m.subject, body: m.body })), props })); }
    let b = ''; req.on('data', (c) => (b += c)); req.on('end', () => {
      if (req.url === '/_seed') { const o = JSON.parse(b); res.writeHead(200, h);
        // Orders only come from Stripe's webhook now, so seeded purchases go straight into the Orders sheet.
        if (o.type === 'order') { const N = { ebook: 'Digital Book · Vol 1', audio: 'Audiobook · Vol 1', companion: 'Digital Companion · Vol 1', bundle: 'The Complete Digital Bundle · Vol 1', cohort: 'HBDYWI Guided Cohort' };
          data.Orders.push([new Date(), o.name || '', o.email, N[o.product], '', o.ref || '', 'test', 'Sent']); return res.end('{"ok":true}'); }
        return res.end(JSON.stringify(post(o))); }
      res.writeHead(200, h); res.end(JSON.stringify(post(JSON.parse(b || '{}')))); });
  }).listen(8801, () => console.log('api on 8801'));
}
