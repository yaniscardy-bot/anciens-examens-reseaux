/* Flashcards par chapitre, avec répétition espacée (boîtes de Leitner).
   Swipe à droite / → = je sais · swipe à gauche / ← = je ne sais pas · espace ou clic = retourner la carte.
   Les cartes sont générées depuis les fiches de l'Atlas (N, DEF, CHAPTERS). */
(function(){
"use strict";
const KEY = 'atlas-flash-v1';
const DAY = 86400000;
const INTERVALS = [0, 1, 2, 4, 8, 16, 32];   // jours d'attente selon la boîte
const NEW_PER_SESSION = 20;
let ST = {cards:{}, dir:'q', at:0};          // cards[id] = {b: boîte 0..6, due: timestamp, n: révisions, t: maj}
try { const r = localStorage.getItem(KEY); if (r) ST = Object.assign(ST, JSON.parse(r)); } catch(e) {}
const save = () => { ST.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch(e) {} push(); };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- synchronisation compte (version claude.ai) ---------- */
let DB = null, UID = null, TMR = null, CHAIN = Promise.resolve();
(async () => {
 const cl = window.claude; if (!cl || !cl.use) return;
 try {
  const [db, user] = await Promise.all([cl.use('db'), cl.use('user')]);
  if (!db || !user) return; UID = await user.id(); if (!UID) return; DB = db;
  const snap = await Promise.race([DB.doc('data/users/' + UID + '/flashcards').get(), new Promise((_, r) => setTimeout(() => r(0), 10000))]);
  const v = snap && snap.exists ? snap.data() : null;
  if (v && v.cards) { let ch = false; Object.entries(v.cards).forEach(([id, c]) => { if (!ST.cards[id] || (c.t||0) > (ST.cards[id].t||0)) { ST.cards[id] = c; ch = true; } });
   if (ch) { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch(e) {} if (ROOT && document.contains(ROOT) && !SESSION) draw(); } }
  push();
 } catch(e) {}
})();
function push() { if (!DB) return; clearTimeout(TMR); TMR = setTimeout(() => { const body = {cards: ST.cards, dir: ST.dir, at: Date.now()}; CHAIN = CHAIN.then(() => DB.doc('data/users/' + UID + '/flashcards').set(body)).catch(e => { if (e && e.code === 'invalid_argument') DB = null; }); }, 1500); }

/* ---------- cartes ---------- */
const chapOf = id => CHAPTERS.find(c => c.id === N[id].chap);
const cardsOf = ch => Object.values(N).filter(n => ch === 'all' || n.chap === ch).map(n => n.id);
const st = id => ST.cards[id];
const isNew = id => !st(id);
const isDue = (id, now) => st(id) && st(id).due <= now;
const mastered = id => st(id) && st(id).b >= 4;
function stats(ch) { const now = Date.now(), ids = cardsOf(ch); return {total: ids.length, due: ids.filter(i => isDue(i, now)).length, fresh: ids.filter(isNew).length, ok: ids.filter(mastered).length}; }
function nextDue(ch) { const t = cardsOf(ch).map(i => st(i)?.due).filter(Boolean).sort((a, b) => a - b)[0]; return t; }
const startOfDay = t => { const d = new Date(t); d.setHours(4, 0, 0, 0); return d.getTime(); };
function schedule(id, know) {
 const c = st(id) || {b: 0, due: 0, n: 0};
 if (know) { c.b = Math.min(c.b + 1, INTERVALS.length - 1); c.due = startOfDay(Date.now()) + INTERVALS[c.b] * DAY; }
 else { c.b = 0; c.due = Date.now(); }
 c.n++; c.t = Date.now(); ST.cards[id] = c; save();
}

/* ---------- session ---------- */
let ROOT = null, CH = 'all', SESSION = null;
function buildSession(ch, cram) {
 const now = Date.now(), ids = cardsOf(ch);
 let due = ids.filter(i => isDue(i, now)).sort((a, b) => st(a).due - st(b).due);
 let fresh = ids.filter(isNew).slice(0, NEW_PER_SESSION);
 let q = cram ? ids.slice().sort(() => Math.random() - 0.5) : due.concat(fresh);
 return {queue: q, done: 0, total: q.length, good: 0, bad: 0, flipped: false, again: new Set()};
}
function fmtDate(t) { const d = Math.round((startOfDay(t) - startOfDay(Date.now())) / DAY); return d <= 0 ? 'aujourd’hui' : d === 1 ? 'demain' : `dans ${d} jours`; }

/* ---------- rendu ---------- */
function mount(container) {
 if (window.XFLASH_PRESET) { CH = window.XFLASH_PRESET; window.XFLASH_PRESET = null; SESSION = null; }
 container.innerHTML = `<div class="xf"><div class="xf-head"><div><span class="eyebrow" style="--cc:var(--accent)">Entraînement · répétition espacée</span><h1>Flashcards</h1><p class="lede">Une carte par notion du cours. Retourne la carte, puis glisse-la <b class="xf-ok">à droite si tu sais</b>, <b class="xf-ko">à gauche si tu ne sais pas</b>. Les cartes que tu connais reviennent de plus en plus tard (1, 2, 4, 8, 16, 32 jours), celles que tu rates reviennent tout de suite.</p></div></div><div class="xf-chaps" id="xfChaps"></div><div id="xfMain"></div></div>`;
 ROOT = container.querySelector('.xf');
 draw();
}
function chapChips() {
 const list = [{id:'all', label:'Tout le cours', cc:'var(--accent)'}].concat(CHAPTERS.map(c => ({id:c.id, label:c.num + '. ' + c.short, cc:c.cc})));
 return list.map(c => { const s = stats(c.id); return `<button class="xf-chip${CH === c.id ? ' on' : ''}" data-ch="${c.id}" style="--cc:${c.cc}"><b>${esc(c.label)}</b><span>${s.due ? `<i class="d">${s.due} à revoir</i>` : ''}${s.fresh ? `<i>${s.fresh} nouvelles</i>` : ''}${!s.due && !s.fresh ? '<i class="ok">à jour</i>' : ''}</span><em style="width:${Math.round(s.ok / s.total * 100)}%"></em></button>`; }).join('');
}
function draw() {
 if (!ROOT) return;
 ROOT.querySelector('#xfChaps').innerHTML = chapChips();
 ROOT.classList.toggle('xf-in', !!(SESSION && SESSION.queue.length));
 const m = ROOT.querySelector('#xfMain');
 if (!SESSION) {
  const s = stats(CH), nd = nextDue(CH), label = CH === 'all' ? 'tout le cours' : 'le chapitre ' + chapOf(cardsOf(CH)[0]).num;
  const todo = s.due + Math.min(s.fresh, NEW_PER_SESSION);
  m.innerHTML = `<div class="xf-start"><div class="xf-big">${s.ok}<small> / ${s.total}</small></div><p>cartes maîtrisées pour ${esc(label)} (revues au moins 4 fois de suite sans erreur)</p>
   <div class="xf-bars"><div style="flex:${s.ok || 0.0001};background:var(--ok)"></div><div style="flex:${Math.max(0, s.total - s.ok - s.fresh) || 0.0001};background:#f0a020"></div><div style="flex:${s.fresh || 0.0001};background:var(--line)"></div></div>
   <p class="xf-leg"><span><i style="background:var(--ok)"></i>maîtrisées ${s.ok}</span><span><i style="background:#f0a020"></i>en cours ${Math.max(0, s.total - s.ok - s.fresh)}</span><span><i style="background:var(--line)"></i>jamais vues ${s.fresh}</span></p>
   ${todo ? `<button class="btn primary xf-go" data-start="1">Commencer : ${s.due ? s.due + ' à revoir' : ''}${s.due && s.fresh ? ' + ' : ''}${s.fresh ? Math.min(s.fresh, NEW_PER_SESSION) + ' nouvelles' : ''}</button>` : `<p class="xf-done">Tout est à jour pour ${esc(label)}. Prochaine révision ${nd ? fmtDate(nd) : 'bientôt'}.</p><button class="btn xf-go" data-cram="1">Réviser quand même tout ${CH === 'all' ? 'le cours' : 'le chapitre'}</button>`}
   <div class="xf-opts"><span>Sens des cartes :</span><button class="btn sm${ST.dir === 'q' ? ' primary' : ''}" data-dir="q">notion → définition</button><button class="btn sm${ST.dir === 'r' ? ' primary' : ''}" data-dir="r">définition → notion</button></div>
   <p class="xf-hint">Raccourcis : <kbd>Espace</kbd> retourner · <kbd>→</kbd> je sais · <kbd>←</kbd> je ne sais pas</p></div>`;
  return;
 }
 const S = SESSION;
 if (!S.queue.length) {
  m.innerHTML = `<div class="xf-start"><div class="xf-big">${S.good}<small> réussies</small></div><p>Session terminée : ${S.total} cartes, ${S.bad} ratée${S.bad > 1 ? 's' : ''} (revues jusqu’à ce que tu les saches).</p><p class="xf-done">Les cartes réussies reviendront plus tard, au bon moment. Prochaine révision ${nextDue(CH) ? fmtDate(nextDue(CH)) : 'bientôt'}.</p><button class="btn primary xf-go" data-back="1">Retour aux chapitres</button></div>`;
  return;
 }
 const id = S.queue[0], n = N[id], c = chapOf(id), d = DEF[id] || [n.short, null], box = st(id)?.b ?? 0, next = S.queue[1];
 const q = ST.dir === 'q';
 const front = q ? `<span class="xf-q">Qu’est-ce que c’est ?</span><h2>${esc(n.title)}</h2><span class="xf-tip">Explique-le avec tes mots, puis retourne la carte.</span>`
                 : `<span class="xf-q">Quelle notion ?</span><p class="xf-def">${esc(d[0])}</p><span class="xf-tip">Trouve le nom de la notion, puis retourne la carte.</span>`;
 const fig = window.XFIGS ? window.XFIGS.get(id) : '';
 const figHtml = fig ? `<div class="xf-figwrap">${fig}</div>` : '';
 const backFace = q ? `<span class="xf-q">En bref</span><p class="xf-def">${esc(d[0])}</p>${figHtml}${d[1] ? `<p class="xf-img"><b>En image :</b> ${esc(d[1])}</p>` : ''}<p class="xf-short">${esc(n.short)}</p>`
                    : `<span class="xf-q">La notion</span><h2>${esc(n.title)}</h2>${figHtml}${d[1] ? `<p class="xf-img"><b>En image :</b> ${esc(d[1])}</p>` : ''}<p class="xf-short">${esc(n.short)}</p>`;
 m.innerHTML = `<div class="xf-play"><div class="xf-prog"><span>${S.done} / ${S.total}</span><div><i style="width:${S.total ? S.done / S.total * 100 : 0}%"></i></div><span class="xf-ok">${S.good} ✓</span><span class="xf-ko">${S.bad} ✗</span></div>
  <div class="xf-stage">${next ? `<div class="xf-card xf-under" style="--cc:${chapOf(next).cc}"><div class="xf-face"></div></div>` : ''}
  <div class="xf-card${S.flipped ? ' flipped' : ''}" id="xfCard" style="--cc:${c.cc}" tabindex="0" aria-label="Carte : ${esc(n.title)}">
   <div class="xf-stamp ok">JE SAIS</div><div class="xf-stamp ko">À REVOIR</div>
   <div class="xf-inner"><div class="xf-face xf-front"><div class="xf-tag"><span class="tag" style="--cc:${c.cc}">Ch. ${c.num} · ${esc(c.short)}</span><span class="xf-box" title="Boîte de révision">${'●'.repeat(box)}${'○'.repeat(6 - box)}</span></div>${front}</div>
   <div class="xf-face xf-back"><div class="xf-tag"><span class="tag" style="--cc:${c.cc}">Ch. ${c.num} · ${esc(c.short)}</span><button class="chip" data-open="${id}">Fiche complète</button></div>${backFace}</div></div></div></div>
  <div class="xf-btns"><button class="btn xf-no" data-ans="0">← Je ne sais pas</button><button class="btn" data-flip="1">${S.flipped ? 'Voir la question' : 'Retourner'}</button><button class="btn xf-yes" data-ans="1">Je sais →</button></div>
  <p class="xf-hint">Glisse la carte, ou <kbd>←</kbd> <kbd>Espace</kbd> <kbd>→</kbd> · <button class="xf-link" data-back="1">quitter la session</button></p></div>`;
 bindDrag(m.querySelector('#xfCard'));
}
function answer(know) {
 const S = SESSION; if (!S || !S.queue.length) return;
 const id = S.queue.shift();
 schedule(id, know);
 if (know) { S.good++; S.done++; }
 else { S.bad++; S.again.add(id); S.queue.splice(Math.min(4, S.queue.length), 0, id); }
 S.flipped = false; draw();
}
function flyOut(card, know) {
 const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
 if (reduce || !card) { answer(know); return; }
 card.style.transition = 'transform .28s ease-in, opacity .28s';
 card.style.transform = `translateX(${know ? 900 : -900}px) rotate(${know ? 24 : -24}deg)`; card.style.opacity = '0';
 setTimeout(() => answer(know), 260);
}
function bindDrag(card) {
 if (!card) return;
 let x0 = null, dx = 0, moved = false;
 const ok = card.querySelector('.xf-stamp.ok'), ko = card.querySelector('.xf-stamp.ko');
 card.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; x0 = e.clientX; dx = 0; moved = false; card.setPointerCapture(e.pointerId); card.style.transition = 'none'; });
 card.addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; if (Math.abs(dx) > 6) moved = true; card.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`; ok.style.opacity = Math.max(0, Math.min(1, dx / 110)); ko.style.opacity = Math.max(0, Math.min(1, -dx / 110)); });
 const end = () => { if (x0 === null) return; x0 = null;
  if (dx > 110) return flyOut(card, true);
  if (dx < -110) return flyOut(card, false);
  card.style.transition = 'transform .25s'; card.style.transform = ''; ok.style.opacity = 0; ko.style.opacity = 0;
  if (!moved) { SESSION.flipped = !SESSION.flipped; card.classList.toggle('flipped', SESSION.flipped); const fb = ROOT.querySelector('[data-flip]'); if (fb) fb.textContent = SESSION.flipped ? 'Voir la question' : 'Retourner'; } };
 card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
}
document.addEventListener('click', e => {
 if (!ROOT || !document.contains(ROOT)) return;
 const t = e.target.closest('button'); if (!t || !ROOT.contains(t)) return;
 if (t.dataset.ch) { CH = t.dataset.ch; SESSION = null; draw(); return; }
 if (t.dataset.start) { SESSION = buildSession(CH, false); draw(); return; }
 if (t.dataset.cram) { SESSION = buildSession(CH, true); draw(); return; }
 if (t.dataset.back) { SESSION = null; draw(); return; }
 if (t.dataset.dir) { ST.dir = t.dataset.dir; save(); draw(); return; }
 if (t.dataset.flip) { SESSION.flipped = !SESSION.flipped; draw(); return; }
 if (t.dataset.ans !== undefined) { flyOut(ROOT.querySelector('#xfCard'), t.dataset.ans === '1'); return; }
 if (t.dataset.open && typeof openNotion === 'function') { openNotion(t.dataset.open); return; }
});
document.addEventListener('keydown', e => {
 if (!ROOT || !document.contains(ROOT) || !SESSION || !SESSION.queue.length) return;
 if (e.target.closest && e.target.closest('input, textarea')) return;
 const dr = document.getElementById('drawer'); if (dr && !dr.hidden) return;
 if (e.key === 'ArrowRight') { e.preventDefault(); flyOut(ROOT.querySelector('#xfCard'), true); }
 else if (e.key === 'ArrowLeft') { e.preventDefault(); flyOut(ROOT.querySelector('#xfCard'), false); }
 else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); SESSION.flipped = !SESSION.flipped; const c = ROOT.querySelector('#xfCard'); c.classList.toggle('flipped', SESSION.flipped); const fb = ROOT.querySelector('[data-flip]'); if (fb) fb.textContent = SESSION.flipped ? 'Voir la question' : 'Retourner'; }
});
window.XFLASH = {mount, stats};
})();
