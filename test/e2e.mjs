import { spawn } from 'node:child_process'; import fs from 'node:fs';
const API = 'http://localhost:8801', WEB = 'http://localhost:8797';
const j = (u, o) => fetch(API + u, { method: 'POST', body: JSON.stringify(o) }).then((r) => r.json());
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// seed: leader + 3 members
const c = await j('/_seed', { type: 'circle', email: 'jas@example.com', first: 'Jasmine', last: 'Carter', circle: 'Morning Movers', ref: 'JAS7K2', product: 'bundle' });
for (const [e, n, p] of [['a@x.com', 'Ashley Grant', 'ebook'], ['b@x.com', 'Brit Cole', 'bundle'], ['c@x.com', 'Chan Ruiz', 'audio']]) await j('/_seed', { type: 'order', email: e, name: n, product: p, ref: 'JAS7K2' });
const prof = fs.mkdtempSync('/private/tmp/claude-502/s/086761478575/scratchpad/lt/prof');
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=9333', '--user-data-dir=' + prof, '--window-size=1280,900', 'about:blank']);
await sleep(2500);
const t = (await (await fetch('http://localhost:9333/json')).json()).find((x) => x.type === 'page');
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {}; const logs = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d); delete pend[d.id]; }
  if (d.method === 'Runtime.exceptionThrown') logs.push('EXC ' + JSON.stringify(d.params.exceptionDetails).slice(0, 300));
  if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') logs.push('ERR ' + d.params.args.map((a) => a.value || a.description).join(' ')); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (x) => (await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result?.result?.value;
const go = async (u) => { await send('Page.navigate', { url: u }); await sleep(1500); };
const shot = async (n) => { const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(n, Buffer.from(r.result.data, 'base64')); };
const waitFor = async (sel, ms = 6000) => { for (let i = 0; i < ms / 100; i++) { if (await ev(`!!document.querySelector(${JSON.stringify(sel)})`)) return true; await sleep(100); } return false; };
const fill = (sel, v) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); e.value=${JSON.stringify(v)}; return 1})()`);
const click = (sel) => ev(`document.querySelector(${JSON.stringify(sel)}).click()`);
const ok = (c, m) => console.log((c ? 'PASS ' : 'FAIL ') + m);
await send('Page.enable'); await send('Runtime.enable');
await go(WEB + '/?api=' + encodeURIComponent(API) + '&email=jas@example.com');
ok(await waitFor('#f #pw'), 'login form');
ok(!(await ev('document.body.innerText')).includes('Demo'), 'no demo text');
await fill('#pw', 'HB-XXXX-YYYY'); await click('#f button'); await sleep(800);
ok(/don't match/.test(await ev('document.querySelector("#m").textContent')), 'wrong code msg');
await fill('#pw', c.code); await click('#f button');
ok(await waitFor('#p1'), 'set password screen');
await fill('#p1', 'mypassword9'); await fill('#p2', 'mypassword9'); await click('#f button[type=submit]');
ok(await waitFor('.unlock'), 'dashboard');
let txt = await ev('document.body.innerText');
ok(/3\s*members/.test(txt) && txt.includes('Ashley G.') && txt.includes('Morning Movers'), 'shows 3 real members');
await shot('dash.png');
// two more buy on "another device" → refresh
for (const [e, n] of [['d@x.com', 'Dana Price'], ['f@x.com', 'Faith Nolan']]) await j('/_seed', { type: 'order', email: e, name: n, product: 'ebook', ref: 'JAS7K2' });
await click('#refresh'); await sleep(1200);
ok(await waitFor('#meet'), 'unlocked at 5 after refresh');
await click('#meet'); await sleep(1200);
txt = await ev('document.body.innerText'); ok(/Requested/.test(txt) && !(await ev('!!document.querySelector("#meet")')), 'meeting requested');
await shot('dash5.png');
// reload keeps session; pack page
await go(WEB + '/'); ok(await waitFor('.unlock'), 'session persists on reload');
await go(WEB + '/pack.html'); await sleep(800); ok((await ev('document.body.innerText')).includes('Morning Movers'), 'pack for logged-in leader');
// logout + password login + forgot
await go(WEB + '/'); await waitFor('#out'); await click('#out'); await waitFor('#f #pw');
await fill('#em', 'jas@example.com'); await fill('#pw', 'mypassword9'); await click('#f button'); ok(await waitFor('.unlock'), 'password login');
await click('#out'); await waitFor('#forgot'); await fill('#em', 'jas@example.com'); await click('#forgot'); await waitFor('#f button');
await click('#f button'); await sleep(1000);
ok(/new access code is on its way/.test(await ev('document.body.innerText')), 'forgot flow msg');
// thank-you page from token
const st = await (await fetch(API + '/_state')).json();
const ty = st.data.Circles[1][8]; const tyLocal = ty.replace('https://leaders.imanigreen.com', WEB);
await go(tyLocal); await sleep(800); ok((await ev('document.body.innerText')).includes('Your order is confirmed'), 'thank-you page');
// admin
await go(WEB + '/admin.html'); ok(await waitFor('#kf'), 'admin key gate');
await click('#kf button'); await sleep(1000); ok(/emailed/.test(await ev('document.body.innerText')), 'admin key created msg');
const key = (await (await fetch(API + '/_state')).json()).props.ADMIN_KEY;
await fill('#k', key); await click('#kf button'); ok(await waitFor('#nf'), 'admin loads');
txt = await ev('document.body.innerText'); ok(txt.includes('Jasmine Carter') && /5\s*\/\s*5/.test(txt), 'admin shows leader 5/5');
await fill('#nf [name=first]', 'Nia'); await fill('#nf [name=last]', 'Ford'); await fill('#nf [name=email]', 'nia@x.com'); await fill('#nf [name=circle]', 'Nia Crew');
await click('#nf button'); await sleep(1200); ok((await ev('document.body.innerText')).includes("Nia's leader account is ready"), 'admin create');
await shot('admin.png');
const sent = (await (await fetch(API + '/_state')).json()).sent.map((m) => m.to + ' | ' + m.subject);
console.log(sent.join('\n')); console.log('console errors:', logs);
ch.kill(); process.exit(0);
