import * as S from './store.js?v=20261209e';
import { qrSvg } from './qr.js?v=20261209e';
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// ?t= = a leader's personal token (thank-you page, admin); otherwise the logged-in leader.
const qs = new URLSearchParams(location.search), t = qs.get('t');
const el = document.getElementById('pack');
let l = t ? S.readToken(t) : null;
if (!l && !t) { el.innerHTML = '<p class="muted" style="text-align:center;padding:60px 0">Loading your pack…</p>'; l = await S.me().catch(() => null); if (l) l.code = null; }
if (!l) { el.innerHTML = '<main class="wrap"><div class="card"><h2>Please log in first</h2><a class="btn" href="./">Log in</a></div></main>'; }
else {
  const p = S.PRODUCTS[l.product] || S.PRODUCTS.bundle, link = S.shareLink(l), portal = 'https://leaders.imanigreen.com';
  const acc = (S.UNLOCKS[l.product] || []).map((k) => { const a = S.ACCESS[k]; return `<li>${a.label ? `<a href="${a.url}"><b>${a.label}</b></a>` : '<b>Audiobook</b>'}<br><span class="muted">${a.hint}</span></li>`; }).join('');
  el.innerHTML = `<section class="sheet">
    <div class="ph"><img src="img/cover.jpg" alt=""><div><div class="sc">Thank you, ${esc(l.first)}!</div><h1>Your Leader Welcome Pack</h1>
      <p>How Bad Do You Want It? · Volume One<br>Accountability Circle: <b style="color:#fff">${esc(l.circle)}</b> · Circle code <b style="color:var(--gold)">${l.ref}</b></p></div></div>
    <div class="pb">
      <div class="box big"><span class="flag">Use this link every time</span>
        <h2 style="margin-top:8px"><i>1</i>Your personal invite link</h2>
        <div class="lrow">${qrSvg(link)}<div><div class="url">${esc(link)}</div>
          <p style="margin:0;font-size:14.5px">This link is <b>yours alone</b>. It carries your circle code <b>${l.ref}</b>, so every person who joins and buys through it is <b>credited to your circle</b>. Share it by text, email, social media, or show the QR code.</p>
          <p style="margin:8px 0 0;font-size:13.5px;color:var(--red)"><b>Don't</b> send people to imanigreen.com on its own: without your link the purchase can't count for you.</p></div></div></div>
      <div class="two">
        <div class="box"><h2><i>2</i>Your leader login</h2><div class="kv">
          <b>Website</b><span><b style="color:var(--wine)">leaders.imanigreen.com</b></span>
          <b>Email</b><span>${esc(l.email)}</span>
          <b>Access code</b><span><code>${esc(l.code || 'Already used ✓')}</code></span></div>
          <p class="small muted" style="margin:10px 0 0">First log in with the access code, then choose your own password. Forgot it later? Tap <b>Forgot your password?</b> on the login page.</p></div>
        <div class="box"><h2><i>3</i>Your digital product</h2><p style="margin:0 0 6px"><b>${esc(p.name)}</b> · ${p.price}${p.note ? `<br><span class="small muted">${esc(p.note)}</span>` : ''}</p>
          <ul class="steps">${acc}</ul></div>
      </div>
      <div class="box"><h2><i>4</i>Unlock a virtual meeting with Imani</h2>
        <ol class="steps"><li>Share your invite link with the people you want in your circle.</li>
          <li>Each person joins through <b>your link</b> and buys one digital product (Digital Book, Audiobook or the Complete Bundle).</li>
          <li>Watch your count on <b>leaders.imanigreen.com</b>. At <b>${S.UNLOCK_AT} members</b>, your <b>live virtual meeting with Imani</b> unlocks, and you request a time right from your dashboard.</li></ol></div>
    </div>
    <div class="pf"><span>© Imani Green · How Bad Do You Want It?</span><span>Keep this pack: your access code is private.</span></div>
  </section>`;
}
