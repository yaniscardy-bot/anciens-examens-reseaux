/* Composants réutilisables : diagrammes de séquence pas à pas, en-têtes de paquets cliquables, steppers, zones cliquables. */
const SVGNS = 'http://www.w3.org/2000/svg';
function h(tag, attrs, ...kids){
  const e = document.createElement(tag);
  for (const k in (attrs||{})){
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object'){ for (const p in v){ if (v[p] == null) continue; if (p.startsWith('--')) e.style.setProperty(p, v[p]); else e.style[p] = v[p]; } }
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
  return e;
}
function s(tag, attrs, ...kids){
  const e = document.createElementNS(SVGNS, tag);
  for (const k in (attrs||{})){ const v = attrs[k]; if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'text') e.textContent = v; else e.setAttribute(k, v); }
  for (const c of kids.flat()) if (c) e.append(c);
  return e;
}
function esc(t){ return String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }

/* Rend cliquables (souris + clavier) tous les éléments [data-n] d'un conteneur : ouvre la fiche. */
function bindHot(root){
  root.querySelectorAll('[data-n]').forEach(g => {
    g.classList.add('hot');
    if (!g.hasAttribute('tabindex')) g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    const n = N[g.dataset.n];
    if (n && !g.querySelector('title') && g.namespaceURI === SVGNS) g.prepend(s('title', {text: n.title}));
    if (n && g.namespaceURI !== SVGNS) g.setAttribute('aria-label', n.title);
    g.addEventListener('click', ev => { ev.stopPropagation(); openNotion(g.dataset.n); });
    g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); openNotion(g.dataset.n); } });
  });
}

/* Barre de contrôle pas à pas générique. render(i) met à jour le visuel ; steps[i] = {k, title, text}. */
function stepper(host, steps, render, opts={}){
  let i = opts.start ?? 0;
  const txt = h('div', {class:'steptext', 'aria-live':'polite'});
  const prev = h('button', {class:'btn sm', onclick:()=>go(i-1)}, '◀ Précédent');
  const next = h('button', {class:'btn sm primary', onclick:()=>go(i+1)}, 'Suivant ▶');
  const reset = h('button', {class:'btn sm', onclick:()=>go(0)}, 'Recommencer');
  const pips = h('div', {class:'pips'});
  steps.forEach((_, j) => pips.append(h('i', {title:'Étape '+(j+1), onclick:()=>go(j)})));
  const bar = h('div', {class:'stepbar'}, prev, next, reset, pips, h('span', {class:'hint', style:{marginLeft:'auto'}}, ''));
  host.append(txt, bar);
  function go(j){
    i = Math.max(0, Math.min(steps.length-1, j));
    const st = steps[i];
    txt.innerHTML = `<span class="k">Étape ${i+1} / ${steps.length}${st.k ? ' · '+esc(st.k) : ''}</span><b>${st.title||''}</b>${st.text ? '<div>'+st.text+'</div>' : ''}${st.n ? ` <button class="chip" data-open="${st.n}" style="margin-top:6px">Fiche : ${esc(N[st.n]?.title||st.n)}</button>` : ''}`;
    txt.querySelectorAll('[data-open]').forEach(b => b.onclick = () => openNotion(b.dataset.open));
    prev.disabled = i === 0; next.disabled = i === steps.length-1;
    [...pips.children].forEach((p, j) => p.classList.toggle('on', j <= i));
    render(i);
  }
  go(i);
  return { go, get i(){ return i; } };
}

/* Diagramme de séquence : acteurs en colonnes, messages qui apparaissent étape par étape.
   step = {from, to, label, sub, title, text, lost, note, dash, k, n} ; from === to => note sur la ligne de vie. */
function seqDiagram(host, cfg){
  const W = cfg.width || 760, colW = W / cfg.actors.length, top = 58, gap = cfg.gap || 46;
  const H = top + cfg.steps.length * gap + 24;
  const wrap = h('div', {class:'diagram', style:{'--minw': (cfg.minw||560)+'px'}});
  const svgEl = s('svg', {viewBox:`0 0 ${W} ${H}`, role:'img', 'aria-label': cfg.aria || 'Diagramme de séquence', style:`max-width:${Math.round(W*1.05)}px;margin:0 auto`});
  const defs = s('defs');
  const mk = (id, col) => s('marker', {id, viewBox:'0 0 10 10', refX:9, refY:5, markerWidth:7, markerHeight:7, orient:'auto-start-reverse'}, s('path', {d:'M0 0 10 5 0 10z', fill:col}));
  const uid = 'm' + Math.random().toString(36).slice(2, 8);
  defs.append(mk(uid+'a', 'var(--muted)'), mk(uid+'b', 'var(--accent)'));
  svgEl.append(defs);
  const X = {};
  cfg.actors.forEach((a, j) => {
    const x = colW * j + colW/2; X[a.id] = x;
    const g = s('g', a.n ? {'data-n': a.n} : {});
    g.append(s('rect', {class:'hl', x: x-colW/2+8, y:8, width: colW-16, height:34, rx:7, fill:'var(--surface)', stroke: a.color || 'var(--line)', 'stroke-width':1.5}));
    g.append(s('text', {x, y:30, 'text-anchor':'middle', 'font-size':13.5, 'font-weight':600, text:a.label}));
    svgEl.append(g);
    svgEl.append(s('line', {x1:x, x2:x, y1:42, y2:H-8, stroke:'var(--line)', 'stroke-width':1.5, 'stroke-dasharray':'4 4'}));
  });
  const msgs = cfg.steps.map((m, j) => {
    const y = top + j*gap + 14;
    const g = s('g', {opacity:0});
    if (m.from === m.to || m.note){
      const x = X[m.from];
      const tw = Math.min(colW*1.9, Math.max(110, (m.label||'').length*7+20));
      let bx = x - tw/2; bx = Math.max(4, Math.min(W - tw - 4, bx));
      g.append(s('rect', {x:bx, y:y-13, width:tw, height:26, rx:5, fill:'var(--accent-soft)', stroke:'var(--accent)', 'stroke-width':1}));
      g.append(s('text', {x: bx+tw/2, y:y+4.5, 'text-anchor':'middle', 'font-size':12.5, text:m.label}));
    } else {
      const x1 = X[m.from], x2 = X[m.to], dir = Math.sign(x2-x1);
      const end = m.lost ? x1 + (x2-x1)*0.55 : x2 - dir*3;
      const line = s('line', {x1: x1+dir*3, x2: end, y1:y, y2: y + (m.lost ? 0 : 10), stroke:'var(--muted)', 'stroke-width':1.8, 'marker-end': m.lost ? null : `url(#${uid}a)`, 'stroke-dasharray': m.dash ? '5 4' : null, class:'arrow'});
      g.append(line);
      if (m.lost){ g.append(s('text', {x:end+4*dir, y:y+5, 'text-anchor':'middle', 'font-size':17, 'font-weight':700, fill:'var(--bad)', text:'✕'})); }
      const lx = (x1 + (m.lost ? end : x2))/2;
      g.append(s('text', {x:lx, y:y-6, 'text-anchor':'middle', 'font-size':12.5, class:'mono', 'font-weight':500, text:m.label}));
      if (m.sub) g.append(s('text', {x:lx, y:y+21, 'text-anchor':'middle', 'font-size':11, fill:'var(--muted)', text:m.sub}));
    }
    svgEl.append(g);
    return g;
  });
  wrap.append(svgEl);
  host.append(wrap);
  bindHot(svgEl);
  stepper(host, cfg.steps.map(m => ({k:m.k, title:m.title || m.label, text:m.text, n:m.n})), i => {
    msgs.forEach((g, j) => {
      g.setAttribute('opacity', j < i ? 0.55 : j === i ? 1 : 0);
      const ln = g.querySelector('.arrow');
      if (ln){ ln.setAttribute('stroke', j === i ? 'var(--accent)' : 'var(--muted)'); if (!cfg.steps[j].lost) ln.setAttribute('marker-end', `url(#${uid}${j===i?'b':'a'})`); }
    });
  });
}

/* Plusieurs scénarios du même type, choisis par un sélecteur segmenté. */
function scenarios(host, list, builder){
  const seg = h('div', {class:'seg', role:'group'});
  const area = h('div');
  list.forEach((sc, j) => seg.append(h('button', {'aria-pressed': j===0 ? 'true':'false', onclick:e => {
    seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed','false'));
    e.currentTarget.setAttribute('aria-pressed','true'); show(j); }}, sc.label)));
  host.append(h('div', {class:'controls'}, seg), area);
  function show(j){ area.innerHTML = ''; if (list[j].intro) area.append(h('p', {class:'hint', style:{marginBottom:'10px'}, html:list[j].intro})); (builder || seqDiagram)(area, list[j]); }
  show(0);
}

/* En-tête de paquet : lignes de 32 bits, champs cliquables. field = {n:'nom', b:bits, d:'description', data:bool} */
function packetHeader(host, rows, opts={}){
  const wrap = h('div', {style:{overflowX:'auto'}});
  wrap.append(h('div', {class:'ruler'}, h('span', {}, '0'), h('span', {}, '8'), h('span', {}, '16'), h('span', {}, '24'), h('span', {}, '31')));
  const grid = h('div', {class:'pkt'});
  const info = h('div', {class:'pktinfo', 'aria-live':'polite', html: opts.hint || '<span class="hint">Cliquez sur un champ pour voir à quoi il sert.</span>'});
  let sel = null;
  rows.forEach(row => row.forEach(f => {
    const b = h('button', {class: f.data ? 'data' : '', style:{gridColumn:`span ${f.b}`, minHeight: f.tall ? '58px' : null}}, f.n);
    b.onclick = () => {
      if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel');
      info.innerHTML = `<b>${esc(f.n)}</b>${f.bits ? ` <span class="tag">${f.bits}</span>` : ''}<div>${f.d}</div>${f.link ? `<button class="chip" style="margin-top:6px" data-open="${f.link}">Fiche : ${esc(N[f.link].title)}</button>` : ''}`;
      info.querySelectorAll('[data-open]').forEach(x => x.onclick = () => openNotion(x.dataset.open));
    };
    grid.append(b);
  }));
  wrap.append(grid);
  host.append(wrap, info);
}

/* Petit utilitaire : blocs de chapitre. */
function block(title, sub, ...content){
  return h('section', {class:'block'}, h('h2', {}, title), sub ? h('p', {class:'sub', html:sub}) : null, ...content);
}
