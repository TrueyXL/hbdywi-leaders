import * as S from './store.js?v=20261209e';
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const el = document.getElementById('ad');
const when = (t) => (t ? new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—');
const names = (ps) => ps.map((k) => S.PRODUCTS[k]?.name || k).join(' + ');
// Live leaders come from the Circles sheet; their thank-you link is the one emailed to them.
const tyLink = (l) => l.thanks || S.thankYouLink(l);
const packLink = (l) => `pack.html?t=${encodeURIComponent(new URL(tyLink(l)).searchParams.get('t') || S.thankYouToken(l))}`;

function keyView(msg = '') {
  el.innerHTML = `<form class="card" id="kf" style="max-width:480px;margin:40px auto" novalidate><span class="eyebrow">Imani + web team</span><h2>Admin key</h2>
    <p class="muted small">This page shows every leader and their members, so it needs the admin key. It was emailed to imanigreen.info@gmail.com ("Leader admin key"). No key yet? Tap Continue with the box empty and one will be created and emailed.</p>
    <div class="field"><label for="k">Admin key</label><input id="k" autocomplete="off" spellcheck="false"></div>
    <button class="btn block" type="submit">Continue</button><div class="msg ${msg ? 'err' : ''}" id="m">${esc(msg)}</div></form>`;
  document.getElementById('kf').onsubmit = async (e) => { e.preventDefault(); const b = e.target.querySelector('button'); b.disabled = true; b.textContent = 'Checking…';
    try { render(await S.adminAll(document.getElementById('k').value.trim())); } catch (err) { keyView(err.message); } };
}

function render(all, made) {
  const bought = all.reduce((n, l) => n + l.count, 0);
  el.innerHTML = `<div class="hello" style="margin-top:30px"><div><span class="eyebrow">Imani + web team</span><h1>Circle leaders</h1>
      <p class="muted" style="margin:0">Live from the “Imani Green · Website data” sheet. A member = an order whose “Leader ref” is the circle code. To credit someone by hand, add an Orders row with that code.</p></div>
      <div style="display:flex;gap:8px"><button class="btn ghost sm" id="rf">↻ Refresh</button><button class="btn ghost sm" id="lo">Lock</button></div></div>
    <div class="grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:20px">
      ${[['Leaders', all.length], ['Members via links', bought], ['Close to unlocking (3–4)', all.filter((l) => l.count >= 3 && l.count < S.UNLOCK_AT).length], ['Meetings unlocked', all.filter((l) => l.count >= S.UNLOCK_AT).length]]
        .map(([k, v]) => `<div class="card"><div class="small muted">${k}</div><div style="font:600 40px var(--serif);color:var(--wine)">${v}</div></div>`).join('')}</div>
    ${made ? `<div class="card" style="border:2px solid var(--gold);margin-bottom:20px"><h3>✓ ${esc(made.first)}'s leader account is ready</h3>
      <p>Their welcome email (downloads, invite link, access code) was just sent to <b>${esc(made.email)}</b>.</p>
      <p>Access code <b style="font-family:monospace;font-size:18px">${esc(made.code)}</b> · circle code <b>${esc(made.ref)}</b></p>
      <div class="linkbox"><input readonly value="${esc(tyLink(made))}" aria-label="Thank-you link"><button class="btn gold" type="button" data-copy="${esc(tyLink(made))}">Copy thank-you link</button></div>
      <a class="btn ghost sm" href="${esc(tyLink(made))}" target="_blank">Preview thank-you page</a> <a class="btn ghost sm" href="${esc(packLink(made))}" target="_blank">Welcome pack (PDF)</a></div>` : ''}
    <section class="card"><div style="overflow:auto"><table><thead><tr><th>Leader</th><th>Circle · code</th><th>Members</th><th>Meeting</th><th>Login</th><th></th></tr></thead><tbody>
      ${all.length ? all.map((l) => `<tr><td><b>${esc(l.first)} ${esc(l.last)}</b><br><span class="small muted">${esc(l.email)}</span></td>
        <td>${esc(l.circle)}<br><span class="small muted">${esc(l.ref)}</span></td>
        <td><b>${l.count}</b> / ${S.UNLOCK_AT}${l.members.length ? `<details class="small"><summary>who</summary>${l.members.map((m) => `${esc(m.first)} ${esc(m.last)} · ${esc(m.email)} · ${esc(names(m.products))} · ${when(m.joined)}`).join('<br>')}</details>` : ''}</td>
        <td>${l.count >= S.UNLOCK_AT ? `<span class="pill">🔓 ${l.meeting ? esc(l.meeting) : 'Unlocked'}</span>` : `<span class="pill wait">${S.UNLOCK_AT - l.count} to go</span>`}</td>
        <td class="small">${l.code ? `Not yet<br><span class="muted">code ${esc(l.code)}</span>` : `✓ ${when(l.lastLogin)}`}</td>
        <td style="white-space:nowrap"><button class="btn gold sm" type="button" data-copy="${esc(tyLink(l))}">Copy thank-you link</button> <a class="btn ghost sm" href="${esc(tyLink(l))}" target="_blank">View</a> <a class="btn ghost sm" href="${esc(packLink(l))}" target="_blank">Pack</a></td></tr>`).join('')
        : '<tr><td colspan="6" class="muted">No leaders yet. They appear here when someone buys and starts a circle on imanigreen.com, or when you add one below.</td></tr>'}</tbody></table></div></section>
    <form class="card" id="nf" style="margin-top:20px;max-width:640px" novalidate><h2>Add a leader by hand</h2>
      <p class="muted small">Leaders who start a circle on imanigreen.com are added automatically. Use this only for someone who bought another way. It creates their login, access code and invite link, and <b>emails them their welcome email</b>.</p>
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:0 14px">
        <div class="field"><label>First name</label><input name="first" required></div><div class="field"><label>Last name</label><input name="last" required></div></div>
      <div class="field"><label>Email</label><input name="email" type="email" required></div>
      <div class="field"><label>Circle name</label><input name="circle" required></div>
      <div class="field"><label>Digital product they bought</label><select name="product">${Object.entries(S.PRODUCTS).filter(([k]) => k !== 'companion').map(([k, p]) => `<option value="${k}">${p.name}</option>`).join('')}</select></div>
      <button class="btn" type="submit">Create leader + send welcome email</button><div class="msg" id="m"></div></form>`;
  el.querySelectorAll('[data-copy]').forEach((b) => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); } catch {} b.textContent = 'Copied ✓'; });
  document.getElementById('rf').onclick = (e) => { e.target.textContent = 'Refreshing…'; load(); };
  document.getElementById('lo').onclick = () => { S.adminForget(); keyView(); };
  document.getElementById('nf').onsubmit = async (e) => { e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)), m = document.getElementById('m');
    if (!d.first.trim() || !d.last.trim() || !f.email.checkValidity() || !d.email.trim() || !d.circle.trim()) { m.className = 'msg err'; m.textContent = 'Fill in every field.'; return; }
    const b = f.querySelector('button'); b.disabled = true; b.textContent = 'Creating…';
    try { const r = await S.createLeader({ first: d.first.trim(), last: d.last.trim(), email: d.email.trim(), circle: d.circle.trim(), product: d.product }); render(r.leaders, r.made); scrollTo(0, 0); }
    catch (err) { if (err.key) return keyView(err.message); b.disabled = false; b.textContent = 'Create leader + send welcome email'; m.className = 'msg err'; m.textContent = err.message; } };
}

async function load() {
  if (!S.adminKey()) return keyView();
  el.innerHTML = '<p class="muted" style="padding:60px 0;text-align:center">Loading leaders…</p>';
  try { render(await S.adminAll()); } catch (err) { if (err.key) return keyView(err.message); el.innerHTML = `<div class="card" style="margin:40px auto;max-width:480px"><h2>Couldn't load</h2><p class="muted">${esc(err.message)}</p><button class="btn" id="again">Try again</button></div>`; document.getElementById('again').onclick = load; }
}
load();
