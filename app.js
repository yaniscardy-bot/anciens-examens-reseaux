/* Navigation, fiches (tiroir), recherche, progression. */
const store = {
  get(k, d){ try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} },
};
let DONE = new Set(store.get('atlas-done', []));
function toggleDone(id){ DONE.has(id) ? DONE.delete(id) : DONE.add(id); store.set('atlas-done', [...DONE]); refreshCards(); }
function chapterProgress(ch){ const ids = Object.values(N).filter(n => n.chap === ch).map(n => n.id); const d = ids.filter(i => DONE.has(i)).length; return {done:d, total:ids.length, pct: ids.length ? Math.round(d/ids.length*100) : 0}; }
const chapOf = id => CHAPTERS.find(c => c.id === N[id].chap);

/* ---------- vues et onglets ---------- */
const VIEWS = [{id:'carte', label:'Carte', cc:'var(--ink)'}, {id:'couches', label:'Couches', cc:'var(--ink)'}]
  .concat(CHAPTERS.map(c => ({id:c.id, label:c.num+'. '+c.short, cc:c.cc})))
  .concat([{id:'quiz', label:'Quiz', cc:'var(--accent)'}, {id:'flash', label:'Flashcards', cc:'var(--accent)'}])
  .concat([{id:'parcours', label:'Rattrapage', cc:'var(--bad)'}, {id:'examen', label:'Examen ⏱', cc:'var(--bad)'}, {id:'erreurs', label:'Mes erreurs 2024', cc:'var(--bad)'}])
  .concat([['e2024','Examen 2024'],['e2023','Examen 2023'],['revoir','À revoir'],['methodes','Méthodes'],['carnet','Mon carnet']].map(([id,label]) => ({id, label, cc:'var(--ok)', x:true})));
const mainEl = document.getElementById('main');
const tabsEl = document.getElementById('tabs');
VIEWS.forEach(v => tabsEl.append(h('button', {class:'tab', 'data-v':v.id, style:{'--cc':v.cc}, onclick:() => go(v.id)}, h('span', {class:'dot'}), v.label)));
let current = null;
function go(id){ if (location.hash !== '#'+id) location.hash = id; else render(id); }
function render(id){
  if (!VIEWS.some(v => v.id === id)) id = 'carte';
  current = id;
  tabsEl.querySelectorAll('.tab').forEach(t => { if (t.dataset.v === id){ t.setAttribute('aria-current','page'); t.scrollIntoView({block:'nearest', inline:'nearest'}); } else t.removeAttribute('aria-current'); });
  mainEl.innerHTML = '';
  if (id === 'carte') renderHome(mainEl);
  else if (id === 'couches') renderLayers(mainEl);
  else if (id === 'quiz') renderQuiz(mainEl);
  else if (id === 'flash') { if (window.XFLASH) window.XFLASH.mount(mainEl); else mainEl.append(h('p', {class:'lede'}, 'Les flashcards n’ont pas pu se charger.')); }
  else if (id === 'erreurs') { if (window.XERR) window.XERR.mount(mainEl); }
  else if (id === 'examen') { if (window.XMOCK) window.XMOCK.mount(mainEl); else mainEl.append(h('p', {class:'lede'}, 'L’examen n’a pas pu se charger.')); }
  else if (id === 'parcours') { if (window.XPARC) window.XPARC.mount(mainEl); else mainEl.append(h('p', {class:'lede'}, 'Le parcours n’a pas pu se charger.')); }
  else if (VIEWS.find(v => v.id === id).x) { if (window.XEXAMS) window.XEXAMS.mount(mainEl, id); else mainEl.append(h('p', {class:'lede'}, 'Le module des anciens examens n’a pas pu se charger.')); }
  else renderChapter(mainEl, id);
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => render(location.hash.slice(1)));
document.getElementById('brand').onclick = () => go('carte');

function renderChapter(main, id){
  const c = CHAPTERS.find(x => x.id === id);
  main.style.setProperty('--cc', c.cc);
  const p = chapterProgress(id);
  main.append(h('div', {class:'view-head', style:{'--cc':c.cc}},
    h('div', {}, h('span', {class:'eyebrow'}, `Chapitre ${c.num} · ${c.src}`), h('h1', {}, c.title), h('p', {class:'lede'}, c.lede)),
    h('div', {}, h('div', {class:'progress', id:'chapProg'}, h('small', {}, `${p.done} / ${p.total} fiches maîtrisées`), h('div', {class:'bar'}, h('i', {style:{width:p.pct+'%'}}))),
      h('button', {class:'btn primary', style:{marginTop:'10px'}, onclick:() => { window.XFLASH_PRESET = id; go('flash'); }}, 'Réviser ce chapitre en flashcards'))));
  main.append(h('h2', {class:'section-title'}, 'Schémas interactifs'));
  const dg = h('div'); main.append(dg);
  DIAGRAMS[id](dg);
  main.append(h('h2', {class:'section-title'}, `Toutes les fiches du chapitre (${p.total})`));
  c.groups.forEach(g => {
    const ids = Object.values(N).filter(n => n.chap === id && n.group === g);
    if (!ids.length) return;
    const grid = h('div', {class:'cards'});
    ids.forEach(n => grid.append(card(n)));
    main.append(h('div', {class:'group', style:{'--cc':c.cc}}, h('h3', {}, g), grid));
  });
  const i = CHAPTERS.indexOf(c);
  main.append(h('div', {class:'controls', style:{marginTop:'30px', justifyContent:'space-between'}},
    i > 0 ? h('button', {class:'btn', onclick:() => go(CHAPTERS[i-1].id)}, '← ' + CHAPTERS[i-1].title) : h('span'),
    i < CHAPTERS.length-1 ? h('button', {class:'btn primary', onclick:() => go(CHAPTERS[i+1].id)}, CHAPTERS[i+1].title + ' →') : h('button', {class:'btn primary', onclick:() => go('quiz')}, 'Passer au quiz →')));
}
function card(n){
  const b = h('button', {class:'card'+(DONE.has(n.id)?' done':''), 'data-card':n.id, style:{'--cc': chapOf(n.id).cc}, onclick:() => openNotion(n.id)},
    h('i', {class:'tick', 'aria-hidden':'true'}), h('b', {}, n.title), h('span', {}, n.short));
  return b;
}
function refreshCards(){
  document.querySelectorAll('[data-card]').forEach(b => b.classList.toggle('done', DONE.has(b.dataset.card)));
  const pr = document.getElementById('chapProg');
  if (pr && CHAPTERS.some(c => c.id === current)){ const p = chapterProgress(current); pr.querySelector('small').textContent = `${p.done} / ${p.total} fiches maîtrisées`; pr.querySelector('i').style.width = p.pct+'%'; }
}

/* ---------- tiroir des fiches ---------- */
const drawer = document.getElementById('drawer'), scrim = document.getElementById('scrim');
const dTitle = document.getElementById('dTitle'), dBody = document.getElementById('dBody'), dFoot = document.getElementById('dFoot');
let lastFocus = null, openId = null;
const BACK = {}; Object.values(N).forEach(n => n.rel.forEach(r => { (BACK[r] = BACK[r] || new Set()).add(n.id); }));
function openNotion(id){
  const n = N[id]; if (!n) return;
  if (drawer.hidden) lastFocus = document.activeElement;
  openId = id;
  const c = chapOf(id);
  drawer.style.setProperty('--cc', c.cc);
  dTitle.textContent = n.title;
  const rel = [...new Set([...n.rel, ...(BACK[id] || [])])].filter(r => N[r] && r !== id);
  dBody.innerHTML = '';
  dBody.append(...[
    h('div', {class:'tags'}, h('span', {class:'tag', style:{'--cc':c.cc}}, `Ch. ${c.num} · ${c.short}`), h('span', {class:'tag'}, n.group)),
    DEF[id] ? h('div', {class:'def'}, h('span', {class:'lbl'}, 'En bref'), DEF[id][0], DEF[id][1] ? h('span', {class:'img'}, h('b', {}, 'En image : '), DEF[id][1]) : null) : null,
    (window.XFIGS && window.XFIGS.has(id)) ? h('div', {class:'notion-fig', html: window.XFIGS.get(id)}) : null,
    DEF[id] ? h('h4', {style:{fontFamily:'var(--f-display)', margin:'0 0 8px', fontSize:'14px'}}, 'En détail') : null,
    h('div', {class:'prose', html:n.body}),
    rel.length ? h('h4', {style:{fontFamily:'var(--f-display)', margin:'18px 0 8px', fontSize:'14px'}}, 'Notions liées') : null,
    rel.length ? h('div', {class:'rel'}, ...rel.map(r => h('button', {class:'chip', style:{'--cc':chapOf(r).cc}, onclick:() => openNotion(r)}, h('i'), N[r].title))) : null].filter(Boolean));
  dBody.scrollTop = 0;
  const same = Object.values(N).filter(x => x.chap === n.chap), k = same.indexOf(n);
  const done = h('button', {class:'btn'+(DONE.has(id)?' on':''), onclick:() => { toggleDone(id); done.classList.toggle('on', DONE.has(id)); done.textContent = DONE.has(id) ? '✓ Maîtrisée' : 'Je maîtrise'; }}, DONE.has(id) ? '✓ Maîtrisée' : 'Je maîtrise');
  dFoot.innerHTML = '';
  dFoot.append(done);
  if (current !== n.chap) dFoot.append(h('button', {class:'btn sm', onclick:() => { closeNotion(); go(n.chap); }}, 'Voir le chapitre'));
  dFoot.append(
    h('div', {class:'nav-notion'},
      h('button', {class:'btn sm', disabled: k === 0, 'aria-label':'Fiche précédente', onclick:() => openNotion(same[k-1].id)}, '←'),
      h('button', {class:'btn sm', disabled: k === same.length-1, 'aria-label':'Fiche suivante', onclick:() => openNotion(same[k+1].id)}, '→')));
  drawer.hidden = false; scrim.hidden = false;
  document.getElementById('dClose').focus({preventScroll:true});
}
function closeNotion(){ drawer.hidden = true; scrim.hidden = true; openId = null; if (lastFocus && document.contains(lastFocus)) lastFocus.focus({preventScroll:true}); }
document.getElementById('dClose').onclick = closeNotion;
scrim.onclick = closeNotion;
document.addEventListener('keydown', e => {
  if (e.key === 'Escape'){ if (!resultsEl.hidden){ resultsEl.hidden = true; return; } if (!drawer.hidden) closeNotion(); }
  if (e.key === '/' && !(document.activeElement && (document.activeElement.closest('input, textarea, select, [contenteditable]'))) && !e.metaKey && !e.ctrlKey){ e.preventDefault(); qEl.focus(); }
});

/* ---------- recherche ---------- */
const qEl = document.getElementById('q'), resultsEl = document.getElementById('results');
const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const tmp = document.createElement('div');
const INDEX = Object.values(N).map(n => { tmp.innerHTML = n.body; return {n, t:norm(n.title), s:norm(n.short + ' ' + (DEF[n.id] ? DEF[n.id].join(' ') : '')), b:norm(tmp.textContent)}; });
qEl.addEventListener('input', () => {
  const q = norm(qEl.value.trim());
  if (q.length < 2){ resultsEl.hidden = true; return; }
  const words = q.split(/\s+/);
  const hits = INDEX.map(x => {
    let sc = 0;
    for (const w of words){ const a = x.t.includes(w) ? 10 : 0, b = x.s.includes(w) ? 4 : 0, c = x.b.includes(w) ? 1 : 0; if (!a && !b && !c) return null; sc += a + b + c; }
    if (x.t.startsWith(q)) sc += 8;
    return [sc, x.n];
  }).filter(Boolean).sort((a,b) => b[0]-a[0]).slice(0, 12);
  resultsEl.innerHTML = '';
  if (!hits.length) resultsEl.append(h('div', {style:{padding:'10px 12px', color:'var(--muted)', fontSize:'14px'}}, 'Aucune notion trouvée.'));
  hits.forEach(([, n]) => resultsEl.append(h('button', {onclick:() => { resultsEl.hidden = true; qEl.value = ''; openNotion(n.id); }}, n.title, h('small', {}, `${chapOf(n.id).short} · ${n.short}`))));
  resultsEl.hidden = false;
});
qEl.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown'){ const f = resultsEl.querySelector('button'); if (f){ e.preventDefault(); f.focus(); } }
  if (e.key === 'Enter'){ const f = resultsEl.querySelector('button'); if (f) f.click(); }
});
resultsEl.addEventListener('keydown', e => {
  const b = [...resultsEl.querySelectorAll('button')], i = b.indexOf(document.activeElement);
  if (e.key === 'ArrowDown' && i < b.length-1){ e.preventDefault(); b[i+1].focus(); }
  if (e.key === 'ArrowUp'){ e.preventDefault(); i > 0 ? b[i-1].focus() : qEl.focus(); }
});
document.addEventListener('click', e => { if (!e.target.closest('.search')) resultsEl.hidden = true; });

/* ---------- thème ---------- */
const root = document.documentElement;
const savedTheme = store.get('atlas-theme', null);
if (savedTheme) root.setAttribute('data-theme', savedTheme);
document.getElementById('themeBtn').onclick = () => {
  const dark = root.getAttribute('data-theme') ? root.getAttribute('data-theme') === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const next = dark ? 'light' : 'dark';
  root.setAttribute('data-theme', next); store.set('atlas-theme', next);
};

render(location.hash.slice(1) || 'carte');
