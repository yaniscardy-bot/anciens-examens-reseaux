/* Examen d'entraînement : copie vierge, chrono, aucune correction pendant l'épreuve ; à la fin note /6 + correction de chaque question ; on peut recommencer. */
(function(){
"use strict";
const KEY = 'atlas-mock-v1';
let M = {cur: null, hist: []};
try { const r = localStorage.getItem(KEY); if (r) M = Object.assign(M, JSON.parse(r)); } catch(e) {}
let ROOT = null, timerId = null, DB = null, UID = null, TMR = null, CHAIN = Promise.resolve(), GRADING = false;
const A = () => window.XEXAMS && window.XEXAMS.api;
const DUR = 7200000; // 2 h par examen

function save(sync = true) {
  try { localStorage.setItem(KEY, JSON.stringify(M)); } catch(e) {}
  if (sync) push();
}
function push() { if (!DB) return; clearTimeout(TMR); TMR = setTimeout(() => { const body = {cur: M.cur, hist: M.hist, at: Date.now()}; M.at = body.at; try { localStorage.setItem(KEY, JSON.stringify(M)); } catch(e) {} CHAIN = CHAIN.then(() => DB.doc('data/users/' + UID + '/mock').set(body)).catch(e => { if (e && e.code === 'invalid_argument') DB = null; }); }, 1200); }
(async () => {
  const cl = window.claude; if (!cl || !cl.use) return;
  try {
    const [db, user] = await Promise.all([cl.use('db'), cl.use('user')]);
    if (!db || !user) return; UID = await user.id(); if (!UID) return; DB = db;
    const snap = await Promise.race([DB.doc('data/users/' + UID + '/mock').get(), new Promise((_, r) => setTimeout(() => r(0), 10000))]);
    const v = snap && snap.exists ? snap.data() : null;
    if (v && (v.at || 0) > (M.at || 0)) { M = {cur: v.cur || null, hist: v.hist || [], at: v.at}; save(false); if (ROOT && document.contains(ROOT)) render(); }
    else push();
  } catch(e) {}
})();

/* ---------- helpers ---------- */
const exOf = id => A().EXAMS.find(e => e.id === id);
const qsOf = exam => A().allQs(exam).filter(q => !q.hp);
const hasImg = id => !!(window.XIMG && XIMG.has('mk:' + id));
const answered = (c, id) => !!((c.ans[id]||'').trim() || hasImg(id));
const fmt = ms => { const s = Math.max(0, Math.round(ms/1000)); return `${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`; };
const elapsed = c => (c.end || Date.now()) - c.start - (c.pausedMs || 0) - (c.paused ? (c.end || Date.now()) - c.paused : 0);
const note6 = (got, tot) => Math.round((1 + 5 * got / tot) * 4) / 4;
const noteCls = n => n >= 4 ? 'mk-ok' : n >= 3.5 ? 'mk-mid' : 'mk-ko';
const fr = n => String(+(+n).toFixed(2)).replace('.', ',');
const today = () => new Date().toLocaleDateString('fr-CH', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'});

function scoreOf(c, exam) {
  const P = A().points(exam); let got = 0, tot = 0, pending = 0; const per = {};
  qsOf(exam).forEach(q => { const max = P[q.id] || 0; tot += max; let g = 0;
    if (q.kind === 'qcm') g = c.qcm[q.id] === q.a ? max : 0;
    else { const r = c.res[q.id]; if (r && r.pts != null) g = r.pts; else if (answered(c, q.id)) pending++; }
    got += g; const k = q.ex.n; per[k] = per[k] || {t: q.ex.title, got: 0, max: 0}; per[k].got += g; per[k].max += max; });
  return {got, tot, pending, per, note: note6(got, tot)};
}

/* ---------- vues ---------- */
function render() {
  if (!ROOT) return; clearInterval(timerId);
  if (!A()) { ROOT.innerHTML = '<p class="lede">Le module des examens n’a pas pu se charger.</p>'; return; }
  const c = M.cur;
  if (!c) viewStart(); else if (!c.done) viewRun(); else viewResult();
  A().flush();
}

function viewStart() {
  const card = (ids, t, sub) => { const best = M.hist.filter(h => h.exams.join() === ids.join()); const last = best[0];
    return `<button class="mk-card" data-mk-start="${ids.join(',')}"><b>${t}</b><small>${sub}</small>${last ? `<span class="mk-last">Dernière note : <b class="${noteCls(last.note)}">${fr(last.note)}</b> · meilleure : <b>${fr(Math.max(...best.map(h => h.note)))}</b> · ${best.length} essai${best.length > 1 ? 's' : ''}</span>` : '<span class="mk-last">Jamais fait</span>'}</button>`; };
  const tot = id => fr(qsOf(exOf(id)).reduce((a, q) => a + (A().points(exOf(id))[q.id] || 0), 0));
  ROOT.innerHTML = `<div class="xm-head"><div><span class="eyebrow" style="--cc:var(--bad)">Conditions réelles</span><h1>Examen d’entraînement</h1>
    <p class="lede">Copie vierge, chrono de 2 h, aucune correction pendant l’épreuve. Quand tu rends ta copie, Claude corrige tout : tu vois ta note sur 6 et la correction de chaque question. Tu peux recommencer autant de fois que tu veux (tes réponses d’entraînement dans les autres onglets ne sont pas touchées).</p></div></div>
    <div class="mk-cards">${card(['e2024'], 'Examen 2024', `2 h · ${tot('e2024')} points au programme`)}${card(['e2023'], 'Examen 2023', `2 h · ${tot('e2023')} points au programme`)}${card(['e2024','e2023'], 'Les deux à la suite', '4 h · 2024 puis 2023, une note par examen')}</div>
    ${M.hist.length ? `<h2 class="mk-h2">Mes essais</h2><table class="mk-tab"><thead><tr><th>Date</th><th>Examen</th><th>Points</th><th>Note</th><th>Temps</th></tr></thead><tbody>${M.hist.map(h => h.parts.map((p, k) => `<tr><td>${k ? '' : h.date}</td><td>${p.year}</td><td>${fr(p.got)} / ${fr(p.tot)}</td><td><b class="${noteCls(p.note)}">${fr(p.note)}</b></td><td>${k ? '' : fmt(h.time)}</td></tr>`).join('')).join('')}</tbody></table>` : ''}
    <p class="x-dim" style="font-size:14px;margin-top:18px">Note = 1 + 5 × points / total, arrondie au quart. Le cours 7 (hors programme) est retiré.</p>`;
}

function qRun(q, c, pts) {
  const A_ = A();
  let h = `<article class="x-q" id="mq-${q.id}"><div class="qh"><b>${A_.label(q)}</b><span class="pts">${fr(pts)} pt${pts > 1 ? 's' : ''}</span><span class="x-chip">${A_.CH[q.chap] || ''}</span></div>`;
  h += `<div class="enonce">${q.q}${q.fig && A_.FIG[q.fig] ? `<div class="fig">${A_.FIG[q.fig]()}</div>` : ''}</div>`;
  if (q.kind === 'qcm') {
    const ch = c.qcm[q.id];
    h += `<div class="x-opts">${q.o.map((o, j) => `<button class="x-opt${ch === j ? ' picked' : ''}" data-mk-q="${q.id}" data-j="${j}" aria-pressed="${ch === j}"><span class="l">${'ABCDE'[j]}</span><span>${o}</span></button>`).join('')}</div>`;
  } else {
    const v = c.ans[q.id] || '', rows = Math.max(4, Math.min(16, v.split('\n').length + 2));
    h += `<div class="ans"><label for="ma-${q.id}">Ma réponse</label><textarea id="ma-${q.id}" data-mk-ans="${q.id}" rows="${rows}" placeholder="Écris comme sur ta copie : calculs, tableau, justification…">${A_.esc(v)}</textarea>${window.XIMG ? XIMG.zone('mk:' + q.id) : ''}</div>`;
  }
  return h + '</article>';
}

function viewRun() {
  const c = M.cur, total = DUR * c.exams.length;
  const done = c.exams.reduce((a, id) => a + qsOf(exOf(id)).filter(q => q.kind === 'qcm' ? c.qcm[q.id] !== undefined : answered(c, q.id)).length, 0);
  const all = c.exams.reduce((a, id) => a + qsOf(exOf(id)).length, 0);
  let h = `<div class="timer mk-timer"><span class="t" id="mk-tm">${fmt(total - elapsed(c))}</span><span>${c.exams.map(id => 'Examen ' + exOf(id).year).join(' + ')} · <span id="mk-prog">${done} / ${all}</span> réponses</span><button class="x-btn" data-mk-pause="1" style="margin-left:auto">${c.paused ? '▶ Reprendre' : '⏸ Pause'}</button><button class="x-btn pri" data-mk-submit="1">Rendre ma copie</button><button class="x-btn" data-mk-quit="1">Abandonner</button></div>`;
  if (c.paused) { ROOT.innerHTML = h + `<div class="mk-pause"><b>⏸ En pause</b><p>Le chrono est arrêté et ta copie est cachée. Elle est enregistrée.</p><button class="x-btn pri" data-mk-pause="1">▶ Reprendre l’examen</button></div>`; return; }
  c.exams.forEach(id => { const exam = exOf(id), P = A().points(exam);
    if (c.exams.length > 1) h += `<h2 class="mk-exh">Examen ${exam.year}</h2>`;
    exam.exercises.forEach(ex => { const qs = ex.qs.filter(q => !q.hp); if (!qs.length) return;
      h += `<section class="ex"><header><h3>Exercice ${ex.n} · ${ex.title}</h3><span class="pts">${fr(qs.reduce((a, q) => a + (P[q.id]||0), 0))} points</span></header>${ex.intro ? `<p class="intro">${ex.intro}</p>` : ''}${qs.map(q => qRun({...q, ex}, c, P[q.id] || 0)).join('')}</section>`; }); });
  h += `<div class="reveal" style="margin:30px 0"><button class="x-btn pri" data-mk-submit="1">Rendre ma copie</button></div>`;
  ROOT.innerHTML = h;
  const up = () => { const el = document.getElementById('mk-tm'); if (!el || !M.cur || M.cur.done) { clearInterval(timerId); return; } if (M.cur.paused) return; const left = total - elapsed(M.cur); el.textContent = fmt(left); el.classList.toggle('low', left < 600000); if (left <= 0) submit(); };
  up(); timerId = setInterval(up, 1000);
}

function verdictChip(r, max) {
  if (!r) return `<span class="mk-v mk-pend">pas encore corrigé</span>`;
  const cls = r.v === 'juste' ? 'mk-ok' : r.v === 'partiel' ? 'mk-mid' : 'mk-ko';
  const lab = {juste: 'Juste', partiel: 'Partiel', faux: 'Faux', vide: 'Pas répondu'}[r.v] || r.v;
  return `<span class="mk-v ${cls}">${lab} · ${fr(r.pts)} / ${fr(max)}</span>`;
}
function qResult(q, c, max) {
  const A_ = A();
  let h = `<article class="x-q mk-res" id="mq-${q.id}"><div class="qh"><b>${A_.label(q)}</b>`;
  if (q.kind === 'qcm') {
    const ch = c.qcm[q.id], ok = ch === q.a;
    h += `<span class="mk-v ${ok ? 'mk-ok' : ch === undefined ? 'mk-ko' : 'mk-ko'}">${ok ? 'Juste' : ch === undefined ? 'Pas répondu' : 'Faux'} · ${ok ? fr(max) : 0} / ${fr(max)}</span></div>`;
    h += `<div class="enonce">${q.q}${q.fig && A_.FIG[q.fig] ? `<div class="fig">${A_.FIG[q.fig]()}</div>` : ''}</div>`;
    h += `<div class="x-opts">${q.o.map((o, j) => `<div class="x-opt ${j === q.a ? 'x-right' : j === ch ? 'x-wrong' : ''}"><span class="l">${'ABCDE'[j]}</span><span>${o}${(j === q.a || j === ch) && q.why ? `<span class="why">${q.why[j]}</span>` : ''}</span></div>`).join('')}</div>`;
    if (q.tip) h += `<div class="tip"><b>À retenir :</b> ${q.tip}</div>`;
    return h + '</article>';
  }
  const r = c.res[q.id];
  h += verdictChip(r, max) + `</div>`;
  h += `<details class="mk-en"><summary>Énoncé</summary><div class="enonce">${q.q}${q.fig && A_.FIG[q.fig] ? `<div class="fig">${A_.FIG[q.fig]()}</div>` : ''}</div></details>`;
  h += `<div class="box b-st"><h5>Ma réponse</h5><div class="pre">${A_.esc(c.ans[q.id] || '') || (hasImg(q.id) ? '' : '<span class="x-dim">vide</span>')}</div>${window.XIMG ? XIMG.view('mk:' + q.id) : ''}</div>`;
  if (r && r.v !== 'vide') {
    h += `<div class="box b-ai"><h5>Correction de ma copie</h5>${r.resume ? `<p>${A_.esc(r.resume)}</p>` : ''}`;
    if (r.err && r.err.length) h += `<ul>${r.err.map(x => `<li>${x.e ? `« ${A_.esc(x.e)} » : ` : ''}${A_.esc(x.p)}${x.c ? ` → <b>${A_.esc(x.c)}</b>` : ''}</li>`).join('')}</ul>`;
    if (r.ret) h += `<p><b>À retenir :</b> ${A_.esc(r.ret)}</p>`;
    h += `</div>`;
  }
  if (r && r.self) h += `<p class="x-dim" style="font-size:14px">Note donnée par toi.</p>`;
  if (!r || r.self || r.err0) h += `<div class="selfm"><span>${r && r.err0 ? A_.esc(r.err0) + ' ' : ''}Note-toi :</span>${[[1,'Juste'],[.5,'Partiel'],[0,'Faux']].map(([v, l]) => `<button class="x-btn" data-mk-grade="${q.id}" data-v="${v}">${l} (${fr(v * max)})</button>`).join('')}</div>`;
  h += `<details class="mk-cor"${r && r.v !== 'juste' ? ' open' : ''}><summary>Correction complète</summary>${A_.corrHTML(q)}</details>`;
  return h + '</article>';
}

function viewResult() {
  const c = M.cur, parts = c.exams.map(id => ({exam: exOf(id), s: scoreOf(c, exOf(id))}));
  const pending = parts.reduce((a, p) => a + p.s.pending, 0);
  let h = `<div class="mk-top">${parts.map(({exam, s}) => `<div class="mk-note"><small>Examen ${exam.year}</small><b class="${noteCls(s.note)}">${fr(s.note)}</b><span>${fr(s.got)} / ${fr(s.tot)} points</span></div>`).join('')}
    <div class="mk-side"><p>Temps : <b>${fmt(Math.min(elapsed(c), DUR * c.exams.length))}</b></p>
    ${GRADING ? `<p class="pulse" id="mk-st">${c.st || 'Claude corrige ta copie…'}</p>` : pending ? `<p>${pending} réponse${pending > 1 ? 's' : ''} pas encore corrigée${pending > 1 ? 's' : ''}.</p><button class="x-btn pri" data-mk-grade-all="1">Corriger avec Claude</button>` : '<p>Copie entièrement corrigée.</p>'}
    <div class="mk-btns"><button class="x-btn pri" data-mk-again="${c.exams.join(',')}">Recommencer cet examen</button><button class="x-btn" data-mk-home="1">Choisir un autre examen</button></div></div></div>`;
  parts.forEach(({exam, s}) => {
    h += `<h2 class="mk-h2">Examen ${exam.year} · détail par exercice</h2><div class="mk-bars">${Object.entries(s.per).map(([n, x]) => { const r = x.max ? x.got / x.max : 0; return `<a class="mk-bar" href="#examen" data-mk-jump="mx-${exam.id}-${n}"><span>Ex. ${n} · ${x.t.split(' (')[0]}</span><i><em style="width:${Math.round(r * 100)}%;background:${r >= .67 ? 'var(--ok)' : r >= .4 ? 'var(--amb)' : 'var(--bad)'}"></em></i><b>${fr(x.got)} / ${fr(x.max)}</b></a>`; }).join('')}</div>`;
  });
  parts.forEach(({exam}) => { const P = A().points(exam);
    exam.exercises.forEach(ex => { const qs = ex.qs.filter(q => !q.hp); if (!qs.length) return;
      h += `<section class="ex" id="mx-${exam.id}-${ex.n}"><header><h3>${c.exams.length > 1 ? exam.year + ' · ' : ''}Exercice ${ex.n} · ${ex.title}</h3></header>${qs.map(q => qResult({...q, ex}, c, P[q.id] || 0)).join('')}</section>`; }); });
  ROOT.innerHTML = h;
}

/* ---------- correction ---------- */
async function gradeOne(q, exam, max) {
  const c = M.cur, A_ = A(), ans = (c.ans[q.id] || '').trim(), IM = window.XIMG ? XIMG.blobs('mk:' + q.id) : [];
  if (!ans && !IM.length) { c.res[q.id] = {v: 'vide', pts: 0}; return; }
  const prompt = `Tu corriges la copie d'examen de Yanis (« Internet et réseaux », HEC Lausanne, Prof. Humbert, examen ${exam.year}) passé en conditions réelles. Note comme le professeur : exigeant, juste, au barème. Français, tutoiement, concis.

QUESTION : ${A_.plain(q.q)}
BARÈME : ${+max.toFixed(2)} point(s)
CORRIGÉ DE RÉFÉRENCE (vérifié) :
Principe : ${A_.plain(q.principe)}
Démarche : ${A_.plain((q.steps || []).join('<br>'))}
Réponse attendue : ${A_.plain(q.answer)}
${q.official ? 'Note : ' + A_.plain(q.official) + '\n' : ''}Pièges : ${A_.plain(q.pieges)}

RÉPONSE DE YANIS :
<<<
${ans || '(pas de texte)'}
>>>${IM.length ? `\n+ ${IM.length} capture(s) d'écran jointe(s) (schéma, graphe ou calcul dessiné) : elles font partie de sa réponse, lis-les et note-les aussi.` : ''}

Réponds UNIQUEMENT en JSON : {"verdict":"juste"|"partiel"|"faux","points":nombre entre 0 et ${+max.toFixed(2)} (multiples de 0,5 ou proportion du barème),"resume":"une phrase de bilan","erreurs":[{"ecrit":"citation courte de sa réponse ou vide","probleme":"ce qui ne va pas","correction":"ce qu'il fallait écrire"}],"a_retenir":"une règle courte"}`;
  try {
    const r = await A_.askJSON(prompt, IM);
    const v = ['juste','partiel','faux'].includes(r.verdict) ? r.verdict : 'partiel';
    c.res[q.id] = {v, pts: Math.max(0, Math.min(max, +r.points || 0)), resume: String(r.resume || ''), err: (r.erreurs || []).slice(0, 6).map(x => ({e: String(x.ecrit || ''), p: String(x.probleme || ''), c: String(x.correction || '')})), ret: String(r.a_retenir || '')};
  } catch(e) { throw e; }
}
async function gradeAll() {
  if (GRADING || !M.cur) return; GRADING = true; const c = M.cur;
  const todo = []; c.exams.forEach(id => { const exam = exOf(id), P = A().points(exam); qsOf(exam).forEach(q => { if (q.kind !== 'qcm' && (!c.res[q.id] || c.res[q.id].err0)) todo.push({q, exam, max: P[q.id] || 0}); }); });
  let k = 0, fatal = null; c.st = `Claude corrige ta copie : 0 / ${todo.length}…`; render();
  const worker = async () => { while (todo.length && !fatal) { const t = todo.shift();
    try { await gradeOne(t.q, t.exam, t.max); } catch(e) { if (e && (e.code === 'none' || e.code === 'not_granted')) { fatal = A().errMsg(e); } else c.res[t.q.id] = {v: 'partiel', pts: null, err0: 'Correction automatique impossible pour cette question.'}; }
    k++; c.st = `Claude corrige ta copie : ${k} / ${k + todo.length}…`; const el = document.getElementById('mk-st'); if (el) el.textContent = c.st; save(false); } };
  await Promise.all([worker(), worker(), worker()]);
  GRADING = false; delete c.st;
  if (fatal) c.fatal = fatal;
  finalize(); save(); render();
  if (fatal) { const el = ROOT && ROOT.querySelector('.mk-side'); if (el) el.insertAdjacentHTML('afterbegin', `<p class="mk-ko">${A().esc(fatal)} Tu peux te noter toi-même avec les boutons sous chaque question.</p>`); }
}
function finalize() {
  const c = M.cur; if (!c || !c.done) return;
  const parts = c.exams.map(id => { const exam = exOf(id), s = scoreOf(c, exam); return {year: exam.year, got: s.got, tot: s.tot, note: s.note}; });
  const entry = {id: c.start, date: c.date, exams: c.exams, time: Math.min(elapsed(c), DUR * c.exams.length), parts, note: parts[0].note};
  const i = M.hist.findIndex(h => h.id === c.start); if (i >= 0) M.hist[i] = entry; else M.hist.unshift(entry);
  M.hist = M.hist.slice(0, 30);
}
function submit() {
  const c = M.cur; if (!c || c.done) return;
  if (c.paused) { c.pausedMs = (c.pausedMs || 0) + Date.now() - c.paused; c.paused = 0; } c.done = true; c.end = Date.now(); c.date = today(); finalize(); save(); window.scrollTo(0, 0); gradeAll();
}
function start(ids) { if (window.XIMG) XIMG.clear('mk:'); M.cur = {exams: ids, start: Date.now(), done: false, ans: {}, qcm: {}, res: {}}; save(); render(); window.scrollTo(0, 0); }

/* ---------- interactions ---------- */
document.addEventListener('click', e => {
  if (!ROOT || !ROOT.contains(e.target)) return;
  const t = e.target.closest('button, a'); if (!t) return; const d = t.dataset;
  if (d.mkStart) return start(d.mkStart.split(','));
  if (d.mkAgain) { if (GRADING) return; return start(d.mkAgain.split(',')); }
  if (d.mkHome) { if (GRADING) return; M.cur = null; save(); render(); window.scrollTo(0, 0); return; }
  if (d.mkQuit) { if (!confirmQuit(t)) return; if (window.XIMG) XIMG.clear('mk:'); M.cur = null; save(); render(); return; }
  if (d.mkSubmit) { if (t.dataset.sure !== '1') { t.dataset.sure = '1'; t.textContent = 'Sûr ? Clique encore pour rendre'; setTimeout(() => { if (t.isConnected) { t.dataset.sure = ''; t.textContent = 'Rendre ma copie'; } }, 4000); return; } return submit(); }
  if (d.mkQ) { const c = M.cur; c.qcm[d.mkQ] = +d.j; save(); t.parentElement.querySelectorAll('.x-opt').forEach(b => { const on = b === t; b.classList.toggle('picked', on); b.setAttribute('aria-pressed', on); }); prog(); return; }
  if (d.mkPause) { const c = M.cur; if (!c || c.done) return; if (c.paused) { c.pausedMs = (c.pausedMs || 0) + Date.now() - c.paused; c.paused = 0; } else c.paused = Date.now(); save(); const y = scrollY; render(); scrollTo(0, c.paused ? 0 : y); return; }
  if (d.mkGradeAll) return gradeAll();
  if (d.mkGrade) { const c = M.cur, id = d.mkGrade, v = +d.v; const exam = c.exams.map(exOf).find(ex => A().allQs(ex).some(q => q.id === id)); const max = A().points(exam)[id] || 0;
    c.res[id] = Object.assign({}, c.res[id] || {}, {v: v === 1 ? 'juste' : v ? 'partiel' : 'faux', pts: v * max, self: true}); delete c.res[id].err0; finalize(); save(); const y = scrollY; render(); scrollTo(0, y); return; }
  if (d.mkJump) { e.preventDefault(); document.getElementById(d.mkJump)?.scrollIntoView({behavior: 'smooth'}); return; }
});
function confirmQuit(t) { if (t.dataset.sure === '1') return true; t.dataset.sure = '1'; t.textContent = 'Sûr ? Ta copie sera effacée'; setTimeout(() => { if (t.isConnected) { t.dataset.sure = ''; t.textContent = 'Abandonner'; } }, 4000); return false; }
function prog() { const c = M.cur, el = document.getElementById('mk-prog'); if (!el || !c) return; const n = c.exams.reduce((a, id) => a + qsOf(exOf(id)).filter(q => q.kind === 'qcm' ? c.qcm[q.id] !== undefined : answered(c, q.id)).length, 0); el.textContent = el.textContent.replace(/^\d+/, n); }
let ITMR = null;
document.addEventListener('ximg-change', e => { if (String(e.detail).startsWith('mk:')) prog(); });
document.addEventListener('input', e => {
  const t = e.target; if (!ROOT || !ROOT.contains(t) || !t.dataset.mkAns || !M.cur) return;
  M.cur.ans[t.dataset.mkAns] = t.value; try { localStorage.setItem(KEY, JSON.stringify(M)); } catch(err) {}
  clearTimeout(ITMR); ITMR = setTimeout(() => { push(); prog(); }, 800);
});

function mount(main) {
  const css = document.getElementById('mk-css');
  if (!css) { const s = document.createElement('style'); s.id = 'mk-css'; s.textContent = CSS; document.head.append(s); }
  ROOT = document.createElement('div'); ROOT.className = 'xm mk'; main.append(ROOT);
  render();
  if (A() && M.cur && M.cur.done && !GRADING && !M.cur.fatal && M.cur.exams.some(id => scoreOf(M.cur, exOf(id)).pending)) gradeAll();
}
const CSS = `
.mk .mk-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;margin:8px 0 26px}
.mk .mk-card{text-align:left;display:flex;flex-direction:column;gap:6px;padding:18px;border:1.5px solid var(--line);border-radius:14px;background:var(--surface);cursor:pointer;font:inherit;color:var(--ink)}
.mk .mk-card:hover{border-color:var(--accent);box-shadow:0 4px 16px color-mix(in srgb,var(--accent) 18%,transparent)}
.mk .mk-card b{font-family:var(--f-display);font-size:22px}
.mk .mk-card small{color:var(--muted)}
.mk .mk-last{font-size:14px;color:var(--muted);margin-top:6px}
.mk .mk-h2{font-size:20px;margin:28px 0 10px}
.mk .mk-exh{font-size:26px;margin:34px 0 4px;padding-top:12px;border-top:3px solid var(--ink)}
.mk .mk-tab{border-collapse:collapse;width:100%;max-width:640px;font-size:15px}
.mk .mk-tab th,.mk .mk-tab td{text-align:left;padding:7px 10px;border-bottom:1px solid var(--line)}
.mk .mk-ok{color:var(--ok)} .mk .mk-mid{color:var(--amb)} .mk .mk-ko{color:var(--bad)}
.mk .mk-top{display:flex;flex-wrap:wrap;gap:16px;align-items:stretch;margin:6px 0 10px}
.mk .mk-note{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:170px;padding:16px 22px;border:1.5px solid var(--line);border-radius:16px;background:var(--surface)}
.mk .mk-note small{color:var(--muted);font-size:14px}
.mk .mk-note b{font-family:var(--f-display);font-size:58px;line-height:1.05}
.mk .mk-note span{font-size:14px;color:var(--muted)}
.mk .mk-side{flex:1 1 280px;display:flex;flex-direction:column;justify-content:center;gap:6px}
.mk .mk-btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:6px}
.mk .mk-bars{display:flex;flex-direction:column;gap:6px;max-width:760px}
.mk .mk-bar{display:grid;grid-template-columns:minmax(150px,260px) 1fr 90px;gap:12px;align-items:center;color:var(--ink);text-decoration:none;font-size:14px;padding:4px 0}
.mk .mk-bar i{display:block;height:12px;border-radius:6px;background:var(--surface-2);overflow:hidden}
.mk .mk-bar em{display:block;height:100%;border-radius:6px}
.mk .mk-bar b{text-align:right;font-family:var(--f-mono);font-size:14px}
.mk .mk-v{margin-left:auto;font-weight:700;font-size:14px;padding:3px 10px;border-radius:999px;background:var(--surface-2)}
.mk .mk-v.mk-ok{background:var(--ok-bg)} .mk .mk-v.mk-ko{background:var(--ko-bg)} .mk .mk-v.mk-mid{background:var(--amb-bg)} .mk .mk-pend{color:var(--muted)}
.mk details summary{cursor:pointer;font-weight:600;color:var(--accent);margin:8px 0}
.mk .mk-en .enonce{margin-top:6px}
.mk .x-opt.picked{border-color:var(--accent);background:var(--accent-soft)}
.mk .mk-pause{margin:40px auto;max-width:460px;text-align:center;padding:34px 24px;border:1.5px dashed var(--line);border-radius:16px;background:var(--surface)}
.mk .mk-pause b{font-family:var(--f-display);font-size:30px;display:block}
.mk .b-ai ul{margin:6px 0;padding-left:20px}
`;
window.XMOCK = {mount};
})();
