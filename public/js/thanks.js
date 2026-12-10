import * as S from './store.js?v=20261209e';
import { qrSvg } from './qr.js?v=20261209e';
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const q = new URLSearchParams(location.search), el = document.getElementById('ty');
// ?t= is the customer's personal link (in their welcome email and on the admin page).
const l = q.get('t') ? S.readToken(q.get('t')) : null;

if (!l) {
  el.innerHTML = `<main class="wrap"><div class="card bad"><h2>This link is incomplete</h2>
    <p>Please open the full link from your thank-you email or text, or contact Imani at <a href="mailto:${S.IMANI}">${S.IMANI}</a>.</p>
    <a class="btn" href="./">Go to the leader login</a></div></main>`;
} else {
  const p = S.PRODUCTS[l.product] || S.PRODUCTS.bundle, has = S.UNLOCKS[l.product] || [], link = S.shareLink(l);
  const loginUrl = `${S.PORTAL}/?email=${encodeURIComponent(l.email)}`;
  const guidePng = S.SITE + '/files/add-ebook-to-your-phone.png', guidePdf = S.SITE + '/files/add-ebook-to-your-phone.pdf';
  const winPng = S.SITE + '/files/add-ebook-to-your-computer.png', winPdf = S.SITE + '/files/add-ebook-to-your-computer.pdf';
  const cards = {
    ebook: `<div class="card prod-c"><span class="tag">Download</span><h3>Digital Book · Vol 1</h3>
      <p class="small" style="margin:0">The full book as an <b>EPUB</b> file, the format reading apps use. Read it on your phone, a Windows PC or a Mac.</p>
      <ol><li>Tap <b>Get the eBook</b> below, then tap the download button on that page.</li>
        <li><b>iPhone:</b> open Files › Downloads, tap the book, then Share › <b>Books</b>.</li>
        <li><b>Android:</b> open Play Books › Library › ⋮ › <b>Upload file</b> and pick the book.</li>
        <li><b>Windows:</b> go to <b>play.google.com/books</b>, sign in, click <b>Upload files</b> and pick the book from Downloads.</li>
        <li><b>Mac:</b> double-click the file and it opens in Apple Books.</li>
        <li>It stays in your library. Download it again anytime from the same link.</li></ol>
      <div class="acts"><a class="btn" href="${S.ACCESS.ebook.url}" target="_blank" rel="noopener">Get the eBook</a>
        <a class="btn ghost sm" href="${guidePng}" target="_blank" rel="noopener">Phone guide (picture)</a><a class="btn ghost sm" href="${guidePdf}" target="_blank" rel="noopener">Phone guide (PDF)</a><a class="btn ghost sm" href="${winPng}" target="_blank" rel="noopener">Windows guide (picture)</a><a class="btn ghost sm" href="${winPdf}" target="_blank" rel="noopener">Windows guide (PDF)</a></div></div>`,
    companion: `<div class="card prod-c"><span class="tag">Open online</span><h3>Digital Companion · Vol 1</h3>
      <p class="small" style="margin:0">Your <b>24-day interactive workbook</b>: one short reflection a day, your answers saved as you go. It's the same journey your circle walks together.</p>
      <ol><li>Tap <b>Open the Companion</b>. Your access is already built into the link.</li>
        <li><b>iPhone:</b> in Safari tap Share › <b>Add to Home Screen</b>.</li>
        <li><b>Android:</b> in Chrome tap ⋮ › <b>Add to Home screen</b>.</li>
        <li>Now it opens like an app. Do one day at a time with your circle.</li></ol>
      <div class="acts"><a class="btn" href="${S.ACCESS.companion.url}" target="_blank" rel="noopener">Open the Companion</a></div></div>`,
    audio: `<div class="card prod-c"><span class="tag">Coming soon</span><h3>Audiobook · Vol 1</h3>
      <p class="small" style="margin:0">The book read aloud, for the car, the gym or a walk. It's <b>included in your order</b> and is <b>still being recorded</b>.</p>
      <ol><li>You don't need to do anything.</li><li>As soon as it's ready, it will be emailed to <b>${esc(l.email)}</b>.</li>
        <li>Thank you for your patience and understanding!</li></ol>
      <div class="acts"><a class="btn ghost sm" href="mailto:${S.IMANI}?subject=${encodeURIComponent('My audiobook · ' + l.first + ' ' + l.last)}">Questions? Email Imani</a></div></div>`,
  };
  const smsBody = `Join my Accountability Circle "${l.circle}" for How Bad Do You Want It? Sign up here: ${link}`;
  el.innerHTML = `
  <div class="hero"><div class="wrap"><img src="img/cover.jpg" alt="How Bad Do You Want It? Volume One"><div>
    <div class="sc">Thank you, ${esc(l.first)}!</div><h1>Your order is confirmed.</h1>
    <p>You bought <b style="color:#fff">${esc(p.name)}</b> and you're now leading your own Accountability Circle, <b style="color:#fff">${esc(l.circle)}</b>. Everything you need is on this page: your downloads, your personal invite link and your leader login. Bookmark it.</p>
    <div class="receipt"><span>Order: <b>${esc(p.name)}</b></span>${p.note ? `<span>${esc(p.note)}</span>` : ''}<span>Circle: <b>${esc(l.circle)}</b></span><span>Circle code: <b>${esc(l.ref)}</b></span></div></div></div></div>
  <nav class="toc" aria-label="On this page"><div class="wrap"><a href="#downloads"><i>1</i>Your downloads</a><a href="#link"><i>2</i>Your invite link</a><a href="#login"><i>3</i>Your leader login</a><a href="#unlock"><i>4</i>Meet Imani at ${S.UNLOCK_AT}</a><a href="#help">Questions</a></div></nav>
  <main class="wrap" style="padding-top:0">
    <section class="blk" id="downloads"><div class="num"><i>1</i><h2>Your digital products</h2></div>
      <p class="lead">${has.length > 1 ? `Your bundle includes ${has.length} products. Start with the book, use the Companion each day, and listen to the audiobook on the go once it's ready.` : 'Here is how to get your product.'}</p>
      <div class="prods">${['ebook', 'companion', 'audio'].filter((k) => has.includes(k)).map((k) => cards[k]).join('')}</div></section>

    <section class="blk" id="link"><div class="num"><i>2</i><h2>Your personal invite link</h2></div>
      <p class="lead">This is your <b>leader link</b>. It works like an affiliate link: it carries your circle code <b>${esc(l.ref)}</b>, so everyone who buys and joins through it is credited to <b>your</b> circle and counts toward your meeting with Imani.</p>
      <div class="card share2"><span class="must" style="display:inline-block;background:var(--red);color:#fff;font:700 11px var(--sans);letter-spacing:.14em;text-transform:uppercase;padding:6px 10px;border-radius:99px">Always share this exact link</span>
        <div class="row"><div>
          <div class="linkbox"><input id="lnk" readonly value="${esc(link)}" aria-label="Your invite link"><button class="btn gold" id="copy">Copy</button></div>
          <div class="shrow"><a class="btn ghost sm" href="sms:?&body=${encodeURIComponent(smsBody)}">Text it</a>
            <a class="btn ghost sm" href="mailto:?subject=${encodeURIComponent('Join ' + l.circle)}&body=${encodeURIComponent(smsBody)}">Email it</a>
            <button class="btn ghost sm hidden" id="nshare">Share…</button><a class="btn ghost sm" id="dlqr" download="circle-${esc(l.ref)}-qr.svg">Download QR code</a></div>
          <p class="small muted" style="margin:14px 0 0">When someone opens your link they see your name and circle, buy their digital product, and are added to your circle automatically.</p></div>
          <div class="center">${qrSvg(link)}<div class="small muted">Scan to open your link</div></div></div>
        <div class="rules"><div class="do"><h4 style="color:var(--ok)">Do</h4><ul><li>Copy and paste this exact link every time</li><li>Put the QR code on flyers, slides or your phone screen</li><li>Pin it in your group chat and social bio</li></ul></div>
          <div class="dont"><h4 style="color:var(--red)">Don't</h4><ul><li>Send people to imanigreen.com on its own</li><li>Retype or shorten the link (the code at the end matters)</li><li>Share a screenshot of the book instead of the link</li></ul></div></div>
        <p class="small" style="margin:12px 0 0">Without your link, we can't tell the purchase came from you, and it won't count toward your ${S.UNLOCK_AT}.</p></div></section>

    <section class="blk" id="login"><div class="num"><i>3</i><h2>Your leader login</h2></div>
      <p class="lead">Your private leader dashboard at <b>leaders.imanigreen.com</b> shows how many people joined through your link, what each one bought, and your progress to the meeting with Imani.</p>
      <div class="card" style="margin-bottom:18px"><h3>Your login details</h3><dl class="creds">
        <dt>Website</dt><dd><a href="${loginUrl}"><b>leaders.imanigreen.com</b></a></dd><dt>Email</dt><dd>${esc(l.email)}</dd>
        <dt>Access code</dt><dd><code>${esc(l.code || 'Already used ✓')}</code><div class="small muted">One-time code for your first log in. It stops working once you set your password; after that, use your password. Keep it private.</div></dd></dl>
        <a class="btn" href="${loginUrl}">Log in now</a></div>
      <div class="flow">
        <div><b>Open the leader site</b><p class="small" style="margin:6px 0 0">Go to <b>leaders.imanigreen.com</b> or tap <b>Log in now</b> above.</p></div>
        <div><b>Enter your email and access code</b><p class="small" style="margin:6px 0 0">Email <b>${esc(l.email)}</b> and in the password box type your code:</p><b class="k">${esc(l.code || '—')}</b></div>
        <div><b>Choose your own password</b><p class="small" style="margin:6px 0 0">You'll be asked to make a password (at least 8 characters). From then on you log in with your email and that password.</p></div>
        <div><b>See your dashboard</b><p class="small" style="margin:6px 0 0">Your member count, who bought what, your invite link and QR, and the button to book Imani once you reach ${S.UNLOCK_AT}.</p></div></div>
      <p class="small muted" style="margin-top:12px">Forgot your password later? Tap <b>Forgot your password?</b> on the login page and we'll email you a new access code.</p></section>

    <section class="blk" id="unlock"><div class="card unl"><div class="num"><i>4</i><h2>Unlock a live meeting with Imani</h2></div>
      <p>When <b style="color:#fff">${S.UNLOCK_AT} people</b> buy a digital product (Digital Book, Audiobook or the Complete Bundle) and join through your link, your circle unlocks a <b style="color:#fff">live virtual meeting with Imani</b>.</p>
      <div class="dots2">${Array.from({ length: S.UNLOCK_AT }, (_, i) => `<i>${i + 1 === S.UNLOCK_AT ? '🔓' : i + 1}</i>`).join('')}</div>
      <ol style="margin:0;padding-left:1.2em"><li>Share your invite link (section 2).</li><li>Each person buys their digital product through it. Members must purchase before they can join.</li>
        <li>Watch your count grow on your dashboard.</li><li>At ${S.UNLOCK_AT}, a gold <b style="color:#fff">Request my meeting</b> button appears. Tap it and Imani emails you to pick a time.</li></ol></div></section>

    <section class="blk faq" id="help"><h2>Questions</h2>
      <details><summary>Where do I find this page again?</summary><p>Bookmark it, or keep the email or text it came in. Your Leader Welcome Pack (below) has the same details on one printable page.</p></details>
      <details><summary>Someone bought without my link. Can it still count?</summary><p>Email Imani with their name and email and she can add them to your circle by hand. To avoid this, always send your exact link.</p></details>
      <details><summary>Can members join before they buy?</summary><p>No. Each member buys a digital product first, then joins your circle. That's why everyone on your dashboard counts.</p></details>
      <details><summary>My eBook won't open on my phone.</summary><p>Follow the <a href="${guidePng}" target="_blank" rel="noopener">phone guide</a>: on iPhone it opens in Apple Books, on Android upload it to Google Play Books.</p></details>
      <details><summary>Can I read the eBook on a Windows computer?</summary><p>Yes. Windows can't open EPUB books on its own, so follow the <a href="${winPng}" target="_blank" rel="noopener">Windows guide</a>: upload the file to Google Play Books in your browser (it syncs to your phone), or install the free Thorium Reader from the Microsoft Store to read offline.</p></details>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px"><a class="btn gold" href="pack.html?t=${encodeURIComponent(q.get('t') || S.thankYouToken(l))}" target="_blank">Open my Leader Welcome Pack (PDF)</a>
        <a class="btn ghost" href="mailto:${S.IMANI}?subject=${encodeURIComponent('Leader question · ' + l.circle)}">Email Imani</a></div></section>
  </main>
  <footer class="foot"><div class="wrap">© Imani Green · How Bad Do You Want It? · Questions: <a href="mailto:${S.IMANI}">${S.IMANI}</a></div></footer>`;
  const $ = (s) => document.querySelector(s);
  $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(link); } catch { $('#lnk').select(); document.execCommand('copy'); } $('#copy').textContent = 'Copied ✓'; };
  if (navigator.share) { const b = $('#nshare'); b.classList.remove('hidden'); b.onclick = () => navigator.share({ title: l.circle, url: link }).catch(() => {}); }
  $('#dlqr').href = URL.createObjectURL(new Blob([qrSvg(link, 8)], { type: 'image/svg+xml' }));
}
