import * as S from './store.js?v=20261209e';
const $ = (s, r = document) => r.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = $('#app'), who = $('#who');
const when = (t) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const say = (el, t, k = 'err') => { el.className = 'msg ' + k; el.textContent = t; };
const toast = (t) => { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); };

import { qrSvg } from './qr.js?v=20261209e';

const busy = (btn, on, label) => { if (!btn) return; if (on) { btn.dataset.l = btn.textContent; btn.textContent = label || 'One moment…'; btn.disabled = true; } else { btn.textContent = btn.dataset.l || btn.textContent; btn.disabled = false; } };
const names = (ps) => ps.map((k) => S.PRODUCTS[k]?.name || k).join(' + ');

// ---------- log in ----------
function loginView(note = '') {
  who.innerHTML = '';
  app.innerHTML = `<div class="auth"><div class="side">
      <img src="img/cover.jpg" alt="How Bad Do You Want It? Volume One">
      <span class="eyebrow" style="color:var(--gold)">Accountability Circle leaders</span>
      <h1>Your circle, at a glance.</h1>
      <ul style="margin:0;padding-left:1.2em;color:#f0d9c8">
        <li>See everyone who bought and joined through your link</li><li>See which digital product each member bought</li>
        <li>Unlock a <b style="color:#fff">virtual meeting with Imani</b> at ${S.UNLOCK_AT} members</li><li>Your share link, QR code and welcome pack</li></ul></div>
    <div class="form"><form id="f" novalidate>
      <h2>Leader log in</h2>
      ${note ? `<p class="msg ok">${note}</p>` : '<p class="muted small">First time? Use the <b>access code</b> from your welcome pack. You\'ll choose your own password right after.</p>'}
      <p class="muted small">Bought the Digital Companion? It uses this <b>same email and password</b>.</p>
      <div class="field"><label for="em">Email</label><input id="em" name="email" type="email" autocomplete="username" value="${esc(new URLSearchParams(location.search).get('email') || '')}" required></div>
      <div class="field"><label for="pw">Password or access code</label><input id="pw" name="pw" type="password" autocomplete="current-password" required></div>
      <button class="btn block" type="submit">Log in</button>
      <div class="msg" id="m" aria-live="polite"></div>
      <p class="small"><a href="#" id="forgot">Forgot your password?</a></p>
    </form></div></div>`;
  $('#f').onsubmit = async (e) => { e.preventDefault(); const f = e.target;
    const b = f.querySelector('button'); busy(b, true, 'Logging in…');
    try { const r = await S.login(f.email.value, f.pw.value); r.first ? passwordView(true) : dashboard(r.me); } catch (err) { busy(b, false); say($('#m'), err.message); } };
  $('#forgot').onclick = (e) => { e.preventDefault(); resetView($('#em').value); };
}

function resetView(email = '') {
  app.innerHTML = `<main class="wrap" style="max-width:460px"><form class="card" id="f" novalidate>
    <h2>Reset your password</h2><p class="muted">Enter your leader email. We'll email you a new one-time access code; log in with it and choose a new password.</p>
    <div class="field"><label for="em">Email</label><input id="em" type="email" value="${esc(email)}" required></div>
    <button class="btn block" type="submit">Email me a new code</button><div class="msg" id="m"></div>
    <p class="small"><a href="./">Back to log in</a></p></form></main>`;
  $('#f').onsubmit = async (e) => { e.preventDefault(); const b = e.target.querySelector('button'), em = $('#em').value.trim();
    if (!$('#em').checkValidity() || !em) return say($('#m'), 'Enter your email.');
    busy(b, true, 'Sending…');
    try { await S.requestReset(em); loginView(`If ${esc(em)} belongs to a leader, a new access code is on its way. Check your inbox (and Promotions or Spam).`); $('#em').value = em; }
    catch (err) { busy(b, false); say($('#m'), err.message); } };
}

function passwordView(first) {
  app.innerHTML = `<main class="wrap" style="max-width:480px"><form class="card" id="f" novalidate>
    <span class="eyebrow">${first ? 'Welcome, step 1 of 1' : 'Account'}</span>
    <h2>${first ? 'Choose your own password' : 'Change your password'}</h2>
    <p class="muted">${first ? 'Your access code was a one-time key. Pick a password you\'ll remember; the code stops working after this.' : 'Pick a new password.'}</p>
    <div class="field"><label for="p1">New password</label><input id="p1" type="password" autocomplete="new-password" minlength="8" required></div>
    <div class="field"><label for="p2">Type it again</label><input id="p2" type="password" autocomplete="new-password" required></div>
    <button class="btn gold block" type="submit">Save password</button><div class="msg" id="m"></div>
    ${first ? '' : '<p class="small"><a href="./" id="cancel">Cancel</a></p>'}</form></main>`;
  $('#f').onsubmit = async (e) => { e.preventDefault();
    if ($('#p1').value !== $('#p2').value) return say($('#m'), 'The two passwords don\'t match.');
    const b = e.target.querySelector('button[type=submit]'); busy(b, true, 'Saving…');
    try { const l = await S.setPassword($('#p1').value); toast('Password saved'); dashboard(l); }
    catch (err) { busy(b, false); if (/log in again/i.test(err.message)) return loginView('Your access code was already used. Log in with your password, or tap “Forgot your password?”.'); say($('#m'), err.message); } };
}

// ---------- dashboard ----------
function accessHtml(key) {
  return (S.UNLOCKS[key] || []).map((k) => { const a = S.ACCESS[k]; return `<div class="acc">${a.label ? `<a class="btn gold sm" href="${a.url}" target="_blank" rel="noopener">${a.label}</a>` : '<b>Audiobook</b>'}
    <span class="small muted">${a.hint}${a.guide ? ` <a href="${a.guide}" target="_blank" rel="noopener">How to add it to your phone →</a>` : ''}</span></div>`; }).join('');
}

function dashboard(l) {
  const q = S.qualified(l.members), n = Math.min(q.length, S.UNLOCK_AT), open = q.length >= S.UNLOCK_AT, link = S.shareLink(l), asked = !!l.meeting;
  who.innerHTML = `<span>${esc(l.first)} ${esc(l.last)}</span><button class="btn ghost sm" id="acct">Password</button><button class="btn ghost sm" id="out">Log out</button>`;
  $('#out').onclick = () => { S.logout(); loginView(); }; $('#acct').onclick = () => passwordView(false);
  const p = S.PRODUCTS[l.product] || S.PRODUCTS.bundle;
  app.innerHTML = `<main class="wrap">
    <div class="hello"><div><span class="eyebrow">Accountability Circle</span><h1>${esc(l.circle)}</h1>
      <p class="muted" style="margin:0">Welcome back, ${esc(l.first)}. Circle code <b>${l.ref}</b></p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" id="refresh">↻ Refresh</button><a class="btn ghost" href="pack.html" target="_blank">📦 My welcome pack</a></div></div>

    <section class="card unlock ${open ? 'open' : ''}" aria-live="polite">
      <div class="ring" style="--p:${n / S.UNLOCK_AT * 100}"><div><span><b>${n}</b><br><small>of ${S.UNLOCK_AT}</small></span></div></div>
      <div>${open ? `<span class="eyebrow" style="color:#2b0b10">🔓 Unlocked</span><h2>Your virtual meeting with Imani is unlocked!</h2>
          <p>${q.length} members bought their digital product through your link. ${asked ? `<b>${esc(l.meeting)}.</b> Imani will email you at ${esc(l.email)} to pick a time.` : 'Tap the button and Imani will email you to pick a time for your circle.'}</p>
          ${asked ? '' : '<p style="margin-top:12px"><button class="btn" id="meet">Request my meeting with Imani</button></p>'}<div class="msg" id="mm"></div>`
        : `<span class="eyebrow" style="color:var(--gold)">🔒 Locked · ${S.UNLOCK_AT - n} to go</span><h2>Virtual meeting with Imani</h2>
          <p>When <b>${S.UNLOCK_AT} people</b> buy a digital product and join through your link, your circle unlocks a live virtual meeting with Imani.</p>
          <div class="dots">${Array.from({ length: S.UNLOCK_AT }, (_, i) => `<i class="${i < n ? 'on' : ''}">${i < n ? '✓' : i + 1}</i>`).join('')}</div>`}</div>
    </section>

    <div class="grid" style="margin-top:20px">
      <section class="card share">
        <span class="must">Always share this exact link</span>
        <h2 style="margin-bottom:4px">Your personal invite link</h2>
        <p class="muted" style="margin:0">This link carries your circle code <b>${l.ref}</b>. It's how we know each new member came from <b>you</b>, so they count toward your meeting.</p>
        <div class="linkbox"><input id="lnk" readonly value="${esc(link)}" aria-label="Your invite link"><button class="btn gold" id="copy">Copy</button></div>
        <div class="shrow">
          <a class="btn ghost sm" href="sms:?&body=${encodeURIComponent(`Join my Accountability Circle "${l.circle}" for How Bad Do You Want It? Sign up here: ${link}`)}">Text it</a>
          <a class="btn ghost sm" href="mailto:?subject=${encodeURIComponent('Join ' + l.circle)}&body=${encodeURIComponent(`Join my Accountability Circle for How Bad Do You Want It? here:\n${link}`)}">Email it</a>
          <button class="btn ghost sm hidden" id="nshare">Share…</button></div>
        <div class="qr">${qrSvg(link)}<div><b>Your QR code</b><p class="small muted" style="margin:4px 0 8px">Put it on a slide, flyer or your phone screen at church or the gym. It opens your link.</p>
          <a class="btn ghost sm" id="dlqr" download="circle-${l.ref}-qr.svg">Download QR</a></div></div>
        <div class="why">⚠️ <b>Don't send people to imanigreen.com by itself</b>, or a screenshot of the book. Without your link we can't credit the purchase to your circle.</div>
      </section>

      <section class="card stack">
        <div><span class="eyebrow">What you bought</span>
        <div class="prod" style="margin-top:10px"><img src="img/cover.jpg" alt=""><div><b>${esc(p.name)}</b><div class="muted small">${p.price}${p.note ? ' · ' + esc(p.note) : ''}</div></div></div></div>
        ${accessHtml(l.product)}
      </section>
    </div>

    <section class="card" style="margin-top:20px">
      <div style="display:flex;justify-content:space-between;align-items:end;gap:12px;flex-wrap:wrap"><div><span class="eyebrow">Your circle</span>
        <h2 style="margin:4px 0 0">${q.length} ${q.length === 1 ? 'member' : 'members'}</h2></div>
        <span class="small muted">Members buy a digital product before they can join, so everyone here counts toward the ${S.UNLOCK_AT}. Someone bought without your link? Email Imani and she can add them.</span></div>
      ${q.length ? `<div style="overflow:auto"><table><thead><tr><th>Member</th><th>Joined</th><th>Digital product</th><th></th></tr></thead><tbody>
        ${q.map((m) => `<tr><td><b>${esc(m.first)} ${esc(m.last)}</b></td><td>${when(m.joined)}</td>
          <td>${esc(names(m.products))}</td><td><span class="pill">✓ Counts</span></td></tr>`).join('')}</tbody></table></div>`
        : '<p class="muted">No one yet. Share your link to get started!</p>'}
    </section>
  </main>`;
  $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(link); } catch { $('#lnk').select(); document.execCommand('copy'); } $('#copy').textContent = 'Copied ✓'; };
  if (navigator.share) { const b = $('#nshare'); b.classList.remove('hidden'); b.onclick = () => navigator.share({ title: l.circle, url: link }).catch(() => {}); }
  $('#dlqr').href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent($('.qr svg').outerHTML);
  $('#meet')?.addEventListener('click', async (e) => { busy(e.target, true, 'Sending…');
    try { dashboard(await S.requestMeeting()); toast('Request sent to Imani'); } catch (err) { busy(e.target, false); say($('#mm'), err.message); } });
  $('#refresh').onclick = (e) => { busy(e.target, true, 'Refreshing…'); render(); };
}

async function render() {
  const s = S.session();
  if (!s) return loginView();
  if (!app.innerHTML) app.innerHTML = '<main class="wrap"><p class="muted" style="padding:60px 0;text-align:center">Loading your circle…</p></main>';
  try {
    const l = await S.me();
    if (!l) return loginView('Your session ended. Please log in again.');
    if (S.session()?.mustSet) return passwordView(true);
    dashboard(l);
  } catch (err) {
    app.innerHTML = `<main class="wrap" style="max-width:520px"><div class="card"><h2>We couldn't load your circle</h2><p class="muted">${esc(err.message)}</p><button class="btn" id="again">Try again</button></div></main>`;
    $('#again').onclick = () => { app.innerHTML = ''; render(); };
  }
}
render();
