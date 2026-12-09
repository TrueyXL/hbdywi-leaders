import { post, data, sent, props } from './server.mjs';
// Orders now only come from Stripe's webhook, so tests add purchases straight to the Orders sheet.
const NAMES = { ebook: 'Digital Book · Vol 1', audio: 'Audiobook · Vol 1', companion: 'Digital Companion · Vol 1', bundle: 'The Complete Digital Bundle · Vol 1', cohort: 'HBDYWI Guided Cohort' };
const order = (o) => data.Orders.push([new Date(), o.name || '', o.email, NAMES[o.product], '', o.ref || '', 'test', 'Sent']);

const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) process.exitCode = 1; };
// leader starts a circle on the site
let r = post({ type: 'circle', email: 'Terria@Example.com', first: 'Terria', last: 'Bates', circle: "Terria's Circle", ref: 'TERW28', product: 'bundle' });
ok(r.ok && /^HB-/.test(r.code), 'circle created ' + r.code);
const code = r.code;
// leader own order + 2 members (one buys twice) + cohort (doesn't count) + other leader's member
order({ email: 'terria@example.com', name: 'Terria Bates', product: 'bundle', ref: 'TERW28' });
order({ email: 'ann@x.com', name: 'Ann Smith', product: 'ebook', ref: 'terw28' });
order({ email: 'ann@x.com', name: 'Ann Smith', product: 'audio', ref: 'TERW28' });
order({ email: 'bo@x.com', name: 'Bo Lee', product: 'companion', ref: 'TERW28' });
order({ email: 'cy@x.com', name: 'Cy', product: 'cohort', ref: 'TERW28' });
order({ email: 'dee@x.com', name: 'Dee', product: 'ebook', ref: 'OTHER1' });
ok(!post({ type: 'leader', action: 'login', email: 'terria@example.com', secret: 'wrong' }).ok, 'wrong secret rejected');
r = post({ type: 'leader', action: 'login', email: ' TERRIA@example.com ', secret: code.toLowerCase() });
ok(r.ok && r.mustSet && r.me.count === 2, 'code login, mustSet, 2 members: ' + JSON.stringify(r.me.members));
ok(!JSON.stringify(r.me).includes('ann@x.com') && r.me.members.find((m) => m.first === 'Ann').last === 'S.', 'no member emails / last initial only');
const codeSess = r.session;
ok(!post({ type: 'leader', action: 'setpw', session: codeSess, pw: 'short' }).ok, 'short pw rejected');
r = post({ type: 'leader', action: 'setpw', session: codeSess, pw: 'goodpassword1' });
ok(r.ok && r.session, 'password set');
const pwSess = r.session;
ok(data.Circles[1].some((v) => String(v).startsWith('v1$')) && !data.Circles[1].includes('goodpassword1'), 'password hashed in sheet');
ok(post({ type: 'leader', action: 'me', session: codeSess }).error === 'session', 'old code session dead');
ok(!post({ type: 'leader', action: 'login', email: 'terria@example.com', secret: code }).ok, 'used code no longer logs in');
ok(post({ type: 'leader', action: 'login', email: 'terria@example.com', secret: 'goodpassword1' }).ok, 'password login works');
ok(post({ type: 'leader', action: 'me', session: pwSess }).me.count === 2, 'pw session me');
ok(post({ type: 'leader', action: 'me', session: pwSess.slice(0, -2) + 'xx' }).error === 'session', 'tampered session rejected');
ok(!post({ type: 'leader', action: 'meeting', session: pwSess }).ok, 'meeting locked under 5');
['e@x.com', 'f@x.com', 'g@x.com'].forEach((e) => order({ email: e, name: e[0].toUpperCase() + ' Test', product: 'bundle', ref: 'TERW28' }));
let n = sent.length;
r = post({ type: 'leader', action: 'meeting', session: pwSess });
ok(r.ok && r.me.count === 5 && /^Requested/.test(r.me.meeting) && sent.length === n + 1 && sent.at(-1).to === 'imanigreen.info@gmail.com', 'meeting requested + owner emailed');
// reset
n = sent.length;
ok(post({ type: 'leader', action: 'reset', email: 'nobody@x.com' }).ok && sent.length === n, 'reset unknown email: ok, no email');
post({ type: 'leader', action: 'reset', email: 'terria@example.com' });
const newCode = (sent.at(-1).body.match(/HB-[A-Z0-9]{4}-[A-Z0-9]{4}/) || [])[0];
ok(sent.at(-1).to === 'terria@example.com' && newCode, 'reset email with new code ' + newCode);
ok(post({ type: 'leader', action: 'login', email: 'terria@example.com', secret: 'goodpassword1' }).ok, 'old pw still works after reset request');
r = post({ type: 'leader', action: 'login', email: 'terria@example.com', secret: newCode });
ok(r.ok && r.mustSet, 'new code login');
ok(post({ type: 'leader', action: 'setpw', session: r.session, pw: 'another-pass' }).ok, 'set new pw after reset');
ok(post({ type: 'leader', action: 'me', session: pwSess }).error === 'session', 'pw change signs out old sessions');
// admin
n = sent.length;
r = post({ type: 'leader', action: 'admin', key: '' });
ok(!r.ok && props.ADMIN_KEY && sent.length === n + 2, 'admin key created + emailed: ' + r.error);
ok(post({ type: 'leader', action: 'admin', key: 'nope' }).error === 'admin key', 'bad admin key');
r = post({ type: 'leader', action: 'admin', key: props.ADMIN_KEY });
ok(r.ok && r.leaders.length === 1 && r.leaders[0].count === 5 && r.leaders[0].members[0].email, 'admin list');
r = post({ type: 'leader', action: 'admin', key: props.ADMIN_KEY, op: 'create', email: 'new@x.com', first: 'Nia', last: 'Ford', circle: 'Nia Circle', product: 'ebook' });
ok(r.ok && r.leaders.length === 2 && r.made === 'new@x.com' && r.leaders[1].code && /^NIA/.test(r.leaders[1].ref), 'admin create ' + r.leaders[1]?.ref);
ok(post({ type: 'leader', action: 'admin', key: props.ADMIN_KEY, op: 'create', email: 'new@x.com', first: 'Nia', last: 'F', circle: 'x', product: 'ebook' }).error.includes('exists'), 'duplicate rejected');
console.log('Circles header:', data.Circles[0].join(' | '));
