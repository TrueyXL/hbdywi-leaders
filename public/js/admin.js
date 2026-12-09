import * as S from './store.js?v=20261209c';
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const el = document.getElementById('ad');
function render(made) {
  const all = S.adminAll(), bought = all.flatMap((l) => S.qualified(l.members));
  el.innerHTML = `<div class="hello" style="margin-top:30px"><div><span class="eyebrow">Imani + web team</span><h1>Circle leaders</h1>
      <p class="muted" style="margin:0">Members buy a digital product, then join through a leader's link. Each one is tagged with that leader's circle code.</p></div></div>
    <div class="grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:20px">
      ${[['Leaders', all.length], ['Members via links', bought.length], ['Close to unlocking (3–4)', all.filter((l) => { const q = S.qualified(l.members).length; return q >= 3 && q < S.UNLOCK_AT; }).length], ['Meetings unlocked', all.filter((l) => S.qualified(l.members).length >= S.UNLOCK_AT).length]]
        .map(([k, v]) => `<div class="card"><div class="small muted">${k}</div><div style="font:600 40px var(--serif);color:var(--wine)">${v}</div></div>`).join('')}</div>
    ${made ? `<div class="card" style="border:2px solid var(--gold);margin-bottom:20px"><h3>✓ ${esc(made.first)}'s leader account is ready</h3>
      <p>Access code <b style="font-family:monospace;font-size:18px">${made.code}</b> · circle code <b>${made.ref}</b></p>
      <div class="linkbox"><input readonly value="${esc(S.thankYouLink(made))}" aria-label="Thank-you link"><button class="btn gold" type="button" data-copy="${esc(S.thankYouLink(made))}">Copy thank-you link</button></div>
      <p class="small muted" style="margin:0 0 10px">Send this link to ${esc(made.email)}. It has their downloads, invite link and login.</p>
      <a class="btn ghost sm" href="${S.thankYouLink(made)}" target="_blank">Preview thank-you page</a> <a class="btn ghost sm" href="pack.html?id=${made.id}" target="_blank">Welcome pack (PDF)</a></div>` : ''}
    <section class="card"><div style="overflow:auto"><table><thead><tr><th>Leader</th><th>Circle · code</th><th>Members</th><th>Meeting</th><th></th></tr></thead><tbody>
      ${all.map((l) => { const q = S.qualified(l.members).length; return `<tr><td><b>${esc(l.first)} ${esc(l.last)}</b><br><span class="small muted">${esc(l.email)}</span></td>
        <td>${esc(l.circle)}<br><span class="small muted">${l.ref}</span></td><td><b>${q}</b> / ${S.UNLOCK_AT}</td>
        <td>${q >= S.UNLOCK_AT ? `<span class="pill">🔓 Unlocked${l.meeting === 'requested' ? ' · requested' : ''}</span>` : `<span class="pill wait">${S.UNLOCK_AT - q} to go</span>`}</td>
        <td style="white-space:nowrap"><button class="btn gold sm" type="button" data-copy="${esc(S.thankYouLink(l))}">Copy thank-you link</button> <a class="btn ghost sm" href="${S.thankYouLink(l)}" target="_blank">View</a> <a class="btn ghost sm" href="pack.html?id=${l.id}" target="_blank">Pack</a></td></tr>`; }).join('')}</tbody></table></div></section>
    <form class="card" id="nf" style="margin-top:20px;max-width:640px" novalidate><h2>Add a leader</h2>
      <p class="muted small">Do this after Imani gets the "New Accountability Circle" email. It creates their login, access code and invite link.</p>
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:0 14px">
        <div class="field"><label>First name</label><input name="first" required></div><div class="field"><label>Last name</label><input name="last" required></div></div>
      <div class="field"><label>Email</label><input name="email" type="email" required></div>
      <div class="field"><label>Circle name</label><input name="circle" required></div>
      <div class="field"><label>Digital product they bought</label><select name="product">${Object.entries(S.PRODUCTS).filter(([k]) => k !== 'companion').map(([k, p]) => `<option value="${k}">${p.name}</option>`).join('')}</select></div>
      <button class="btn" type="submit">Create leader account</button><div class="msg" id="m"></div></form>`;
  el.querySelectorAll('[data-copy]').forEach((b) => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); } catch {} b.textContent = 'Copied ✓'; });
  document.getElementById('nf').onsubmit = (e) => { e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f));
    if (!d.first.trim() || !d.last.trim() || !f.email.checkValidity() || !d.circle.trim()) { const m = document.getElementById('m'); m.className = 'msg err'; m.textContent = 'Fill in every field.'; return; }
    try { render(S.createLeader({ first: d.first.trim(), last: d.last.trim(), email: d.email.trim(), circle: d.circle.trim(), product: d.product })); scrollTo(0, 0); }
    catch (err) { const m = document.getElementById('m'); m.className = 'msg err'; m.textContent = err.message; } };
}
render();
