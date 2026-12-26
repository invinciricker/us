// A short round of taps, the same one for both. Like the question on Home, it opens when both have done it.
// The questions, and the ideas that the answers point to, are personal: they come from the database after signing in (content: quick).
//   a round: k its name, t title, o picture, say and more what it is, last what to know before sharing, q questions [text, [[picture, answer], ...]],
//   open one question to write about, fit [idea, kind, points]: for every question one digit per answer.
//   Only for the big one: head another title on Home, tip a line of advice, use [heading, text, button] for copying the other one's answers
import {S, me, pair, name, get, keep} from './store.js';
import {esc, btn, area, card, pjCard, pile, pic, hue, HEX, C, of, R, them, lib, fmt} from './screens.js';
import {words} from './guide.js';
import {still} from './scenes.js';

const TONE = ['mint', 'pink', 'aqua', 'sun', 'lilac', 'red'], MANY = ['', 'One thing', 'Two things', 'Three things'];
const SPOT = [[50, 47, 290, 7], [14, 72, 134, -14], [87, 74, 134, 16]], WIDE = [[27, 30, 200, 9], [74, 26, 190, -8], [28, 74, 190, -11], [74, 72, 200, 12]];
const sets = () => (C(pair()).quick || []).map(q => ({...q, ...(R() ? C('r').quick?.[q.k] : null)}));
const find = k => sets().find(q => q.k === k), saw = q => `saw:q:${pair()}:${q.k}`, slot = q => pair() + ':' + q.k;
const draft = q => (S.ui.taps ||= {})[slot(q)] ||= {i: 0, a: []};
function state(q) {
  const l = of('quick').filter(x => x.k === q.k), mine = l.find(x => x.by === me()), theirs = l.find(x => x.by !== me());
  return {mine, theirs, open: !!mine && !!theirs && !theirs.hid};
}
const said = (q, a, i) => a[i] == null ? null : q.q[i][1][a[i]];

// Up to three ideas that fit the taps, each with the answers behind it. An idea's score is its points for these taps divided by the length
// of all its points, so every idea has the same chance, whether few or many answers point to it. Compared as squares, in whole numbers, so
// that equal is really equal. At most two are of one kind, so there is always something unexpected in it.
export function fits(q, a) {
  const kinds = {};
  return (q.fit || []).map(([id, kind, p], at) => {
    const n = p.split(' ').map((x, i) => a[i] == null ? 0 : +x[a[i]] || 0), sum = n.reduce((s, x) => s + x, 0), all = [...p.replaceAll(' ', '')].reduce((s, x) => s + x * x, 0);
    return {id, kind, at, sum: sum * sum, all, why: n.map((x, i) => [x, i]).filter(x => x[0]).sort((x, y) => y[0] - x[0] || x[1] - y[1]).slice(0, 2).map(x => said(q, a, x[1])[1])};
  }).filter(x => x.sum && lib(x.id)).sort((x, y) => y.sum * x.all - x.sum * y.all || x.at - y.at).filter(x => (kinds[x.kind] = (kinds[x.kind] || 0) + 1) <= 2).slice(0, 3);
}
export const because = x => `You picked ${x.why.map(w => `"${esc(w)}"`).join(' and ')}`;
// only the one they are for sees them
export function three() { if (R()) return []; for (const q of sets()) { const {mine} = state(q); if (mine) return fits(q, mine.a); } return []; }

/* ---------- on the first page ---------- */
// the round that comes before everything else there: one I have not done, or one that both have done and I have not opened yet
const now = () => sets().find(q => { const {mine, open} = state(q); return !mine || (open && !get(saw(q))); });
export const key = () => { const q = now(); return q ? q.k + !!state(q).mine : ''; };
export const title = () => { const q = now(); return !q ? '' : state(q).mine ? 'You have both done it' : words(q.head || q.t); };
const row = l => `<div class="kept one" aria-hidden="true">${l.map(o => `<img src="${pic(o)}" alt="">`).join('')}</div>`;
export function lead() {
  const q = now(); if (!q) return '';
  const {mine, theirs} = state(q);
  if (mine) return `<section class="lead"><p class="say">See what each of you picked, and where you picked the same.</p>${btn('quick:' + q.k, 'Open both answers')}${row(q.q.map((_, i) => said(q, theirs.a, i)?.[0]).filter(Boolean).slice(0, 6))}</section>`;
  return `<section class="lead">${theirs ? `<div class="shut"><i></i><i></i><i></i><b>${them()} has done it. Do yours to open both.</b></div>` : ''}<p class="say">${words(q.say)}</p>${btn('quick:' + q.k, S.ui.taps?.[slot(q)]?.i > 0 ? 'Go on where you stopped' : 'Start')}${row(q.q.slice(0, 6).map(([, c], i) => c[i % c.length][0]))}${[q.more, q.tip].filter(Boolean).map(x => `<p class="soft">${words(x)}</p>`).join('')}</section>`;
}
// lower down, while the other one's answers are not here yet
export const cards = () => sets().map(q => {
  const {mine, theirs, open} = state(q); if (!mine || open) return '';
  if (theirs) return `<section>${card(q.o, 'You have both done it', '<p>It opens as soon as this phone has a connection.</p>', HEX.sun)}</section>`;
  return `<section>${card(q.o, words(q.t), `<p>Yours is in. It opens for both of you when ${them()} has done it too. No rush.</p><div class="row">${three().length ? btn('quick:' + q.k, 'See what to try') : ''}${btn('qedit:' + q.k, 'Change my answers', 'link')}</div>`, HEX.sun)}${q.tip ? `<p class="soft">${words(q.tip)}</p>` : ''}</section>`;
}).join('');
export const link = t => sets().filter(q => state(q).open).map(q => `<section><div>${btn('quick:' + q.k, t || words(q.head || q.t), 'alt')}</div></section>`).join('');
export const past = () => sets().filter(q => state(q).open && get(saw(q))).map(q => `<div>${btn('quick:' + q.k, words(q.t) + ' See both answers', 'link')}</div>`).join('');
export const first = () => sets().slice(0, 1).map(q => [`Tap through "${q.t}"`, !!state(q).mine, 'quick:' + q.k]);
export const news = () => sets().some(q => { const {mine, theirs, open} = state(q); return !!theirs && (!mine || (open && !get(saw(q)))); });
export const beads = () => sets().filter(q => state(q).open).map(q => { const {mine, theirs} = state(q); return [Math.max(mine.at, theirs.at), `You both did "${q.t}"`]; });
const lines = (q, x) => [...q.q.map(([t], i) => said(q, x.a, i) ? `- ${t} ${said(q, x.a, i)[1]}` : '').filter(Boolean), x.t ? `- ${q.open} ${x.t}` : ''].filter(Boolean).join('\n');
export const notes = () => sets().map(q => state(q).mine ? `What I picked in "${q.t}":\n${lines(q, state(q).mine)}` : '').filter(Boolean).join('\n\n');
const forClaude = q => { const {theirs} = state(q), n = name(pair()); return `These are ${n}'s answers to "${q.t}" in our app, from ${fmt(theirs.at)}. Please use them to narrow down the ideas for ${n}.\n\n${lines(q, theirs)}`; };

/* ---------- the round itself, one question at a time ---------- */
export const on = () => !!S.ui.quick && S.ui.quick.p === pair() && !!find(S.ui.quick.k);
export function view() {
  const {k, i} = S.ui.quick, q = find(k), n = q.q.length; if (i > n) return both(q);
  const last = i === n, [t, c] = last ? [q.open, []] : q.q[i], got = draft(q).a[i];
  return {
    tone: TONE[i % TONE.length], flat: true, close: 'qclose', key: `quick ${slot(q)} ${i}`, name: words(q.t),
    hero: `<h1 tabindex="-1" id="g-h">${words(t)}</h1>` + (last ? '' : pile(c.map(([o], x) => [o, ...WIDE[x]]), ' wide')),
    sheet: last ? `<div class="wrap gp">${area('qt-' + k, 'One line is enough. You can also leave it empty.', 4, '', 600)}<p>${words(q.last)}</p><div>${btn('qsend', 'Share my answers')}</div></div>`
      : `<div class="wrap gp"><div class="tiles q" role="group" aria-labelledby="g-h">${c.map(([o, l], x) => `<button type="button" class="tile" id="q-${x}" data-a="qtap:${x}" aria-pressed="${got === x}"><img src="${pic(o)}" alt="">${esc(l)}</button>`).join('')}</div></div>`,
    nav: `${btn('qback', 'Back', 'link', i ? '' : 'disabled')}<ol class="dots" aria-label="Question ${i + 1} of ${n + 1}">${Array.from({length: n + 1}, (_, x) => `<li${x === i ? ' class="on"' : x < i ? ' class="was"' : ''}></li>`).join('')}</ol>${last ? '<span></span>' : btn('qnext', got == null ? 'Skip' : 'Next', got == null ? 'link' : 'go')}`
  };
}

/* ---------- afterwards: where both picked the same, what to try, and the rest side by side ---------- */
const call = q => `What we picked in "${q.t}"`;
function both(q) {
  const {mine, theirs, open} = state(q), t = them(), l = R() ? [] : fits(q, mine.a), ideas = l.length ? MANY[l.length] + ' to try' : '';
  const all = open ? q.q.map(([text], i) => ({text, a: said(q, mine.a, i), b: said(q, theirs.a, i), same: mine.a[i] != null && mine.a[i] === theirs.a[i]})) : [], same = all.filter(x => x.same), rest = all.filter(x => !x.same);
  const one = (who, x) => `<span>${x ? `<img src="${pic(x[0])}" alt="">` : ''}<small>${who}</small><b>${x ? esc(x[1]) : 'Skipped'}</b></span>`;
  const top = [...new Set([...same.map(x => x.a[0]), ...l.map(x => lib(x.id).o), q.o, ...q.q.map(x => x[1][0][0])])].slice(0, 3), parts = [
    open && (same.length ? `<h2>You both picked</h2><ul class="duo">${same.map(x => `<li class="same" style="--c:${hue(x.a[0])}"><img src="${pic(x.a[0])}" alt=""><span><small>${esc(x.text)}</small><b class="xl">${esc(x.a[1])}</b></span></li>`).join('')}</ul>` : '<h2>Not one the same</h2><p>That is a good reason for a call.</p>'),
    ideas && `${open ? `<h2>${ideas}</h2>` : ''}<p class="${open ? 'soft' : 'say'}">From what you picked. ${esc(name('r'))} doesn't see this, and you don't have to choose any of it.</p>${l.map(x => { const p = lib(x.id); return pjCard(p.o, esc(p.n), esc(p.h), because(x), 'qopen:' + x.id, 'f-' + x.id); }).join('')}`,
    R() && open && q.use && `${card('signpost', words(q.use[0]), `<p>${words(q.use[1])}</p><div>${btn('qcopy:' + q.k, words(q.use[2]))}</div>`)}<details><summary>See what will be copied</summary><div class="quote">${esc(forClaude(q))}</div></details>`,
    rest.length && `<h2>${same.length ? 'And here you differ' : 'What each of you picked'}</h2><ul class="duo">${rest.map(x => `<li><h3>${esc(x.text)}</h3><div>${one('You', x.a)}${one(t, x.b)}</div></li>`).join('')}</ul>`,
    open && (mine.t || theirs.t) && `<h2>${esc(q.open)}</h2>${theirs.t ? `<div class="bub"><b>${t}</b>${esc(theirs.t)}</div>` : ''}${mine.t ? `<div class="bub me"><b>You</b>${esc(mine.t)}</div>` : ''}`,
    open ? (of('topic').some(x => x.t === call(q)) ? '<p class="soft">It is on the list for your next call.</p>' : `<div>${btn('qcall:' + q.k, 'Put it on the list for our next call', 'alt')}</div>`) : `<p class="soft">${theirs ? 'Opening...' : `What ${t} picked opens here when ${t} has done it too.`}</p>`
  ];
  return {
    tone: 'sun', close: 'qclose', key: `quick ${slot(q)} end${open}`, name: words(q.t),
    hero: `<h1 tabindex="-1" id="g-h">${ideas && !open ? ideas : `You and ${t}`}</h1>` + pile(top.map((x, i) => [x, ...SPOT[i]])),
    sheet: parts.filter(Boolean).map(x => `<section>${x}</section>`).join(''),
    nav: `${btn('qedit:' + q.k, 'Change mine', 'link')}${btn('qclose', 'Done')}`
  };
}
export function seen() { const u = S.ui.quick, q = find(u.k); if (u.i > q.q.length && state(q).open && !get(saw(q))) keep(saw(q), 1); }

/* ---------- what the buttons do ---------- */
let next = 0;
export const acts = ({v, set, clear, put, drop, toast, ui, rain, copy, open, draw}) => {
  const cur = () => find(ui().quick.k), step = d => { clearTimeout(next); const q = cur(), u = ui().quick; u.i = Math.max(0, Math.min(q.q.length, u.i + d)); draft(q).i = u.i; q.q[u.i + 1]?.[1].forEach(([o]) => { new Image().src = pic(o); }); return 1; };
  return {
    quick(k) { const q = find(k); if (!q) return; ui().quick = {k, p: pair(), i: state(q).mine ? q.q.length + 1 : 0}; if (!state(q).mine) { ui().quick.i = draft(q).i; step(0); } return 1; },
    qtap(x) {
      const u = ui().quick, i = u.i; draft(cur()).a[i] = +x; clearTimeout(next);
      document.querySelectorAll('.tile[id^=q-]').forEach(b => b.setAttribute('aria-pressed', b.id === 'q-' + x));
      next = setTimeout(() => { if (ui().quick === u && u.i === i) draw(step(1)); }, still.matches ? 120 : 420); return 0;
    },
    qnext: () => step(1), qback: () => step(-1), qclose() { clearTimeout(next); ui().quick = null; return 1; },
    qedit(k) { const {mine} = state(find(k)); (ui().taps ||= {})[slot(find(k))] = {i: 0, a: [...mine.a]}; set('qt-' + k, mine.t || ''); ui().quick = {k, p: pair(), i: 0}; return step(0); },
    qsend() {
      const q = cur(), {mine, theirs} = state(q), t = v('qt-' + q.k), d = draft(q), a = q.q.map((_, i) => d.a[i] ?? null);
      if (!t && a.every(x => x === null)) { ui().quick.i = 0; toast('Tap at least one first'); return 1; }
      put('quick', {k: q.k, a, ...(t ? {t} : {})}, mine?.id); delete ui().taps[slot(q)]; clear('qt-' + q.k);
      if (R() && !theirs) { ui().quick = null; toast('Yours is in.'); return 1; }
      ui().quick.i = q.q.length + 1; if (!mine) rain(22); return 1;
    },
    qopen(id) { ui().quick = null; ui().tab = 'proj'; ui().sub = 'lib'; ui().path = []; ui().open = ''; return open('lib,' + id); },
    qcall(k) { const id = put('topic', {t: call(find(k))}); toast('On the list for your next call', () => drop('topic', id)); },
    async qcopy(k) { const ok = await copy(forClaude(find(k))); toast(ok ? 'Copied. Now paste it in your project.' : 'Copying didn\'t work. Open "See what will be copied" and copy it by hand.'); return 0; }
  };
};
