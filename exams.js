/* Anciens examens : réponses, correction personnalisée par Claude, examen blanc, carnet. Monté dans les onglets de l’Atlas. */
(function(){
"use strict";
const EXAMS = window.X_EXAMS;
/* ================= état ================= */
const KEY = 'anciens-exams-reseaux-v1';
let S = {mark:{}, qcm:{}, hp:false, focus:'e2024', blanc:null, ans:{}, ai:{}, notes:{}, qai:{}, at:{}, stAt:0};
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch(e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) {} };
['ans','ai','notes','qai','at'].forEach(k => { if (!S[k]) S[k] = {}; });
const BUSY = {}, AIERR = {};
/* ---------- synchronisation compte (db) + Claude (sample) ---------- */
let DB = null, UID = null, SAMPLE, SYNC = 'local';
const READY = (async () => {
 const cl = window.claude; if (!cl || !cl.use) { SAMPLE = null; return; }
 try {
  const [db, user, sample] = await Promise.all([cl.use('db'), cl.use('user'), cl.use('sample')]);
  SAMPLE = sample || null;
  if (db && user) { UID = await user.id(); if (UID) DB = db; }
 } catch(e) { SAMPLE = SAMPLE || null; }
 if (!DB) { refreshSync(); return; }
 try {
  const snap = await Promise.race([DB.collection('data/users/' + UID).get(), new Promise((_, r) => setTimeout(() => r({code:'timeout'}), 10000))]);
  let changed = false;
  snap.docs.forEach(d => { const v = d.data() || {};
   if (d.id === 'mock' || d.id === 'flashcards') return;
   if (d.id === 'state') { if ((v.at||0) > (S.stAt||0)) { ['mark','qcm','hp','blanc'].forEach(k => { if (v[k] !== undefined) S[k] = v[k]; }); S.stAt = v.at; changed = true; } return; }
   if ((v.at||0) > (S.at[d.id]||0)) { ['ans','ai','notes','qai'].forEach(k => { if (v[k] !== undefined && v[k] !== null) S[k][d.id] = v[k]; else delete S[k][d.id]; }); S.at[d.id] = v.at; changed = true; } });
  SYNC = 'compte';
  // envoie au compte ce qui n'existe qu'ici
  Object.keys(S.at).forEach(id => { if (!snap.docs.some(d => d.id === id)) pushQ(id); });
  if (changed) { save(); render(); } refreshSync();
 } catch(e) { SYNC = 'local'; refreshSync(); }
})();
const CHAINS = {}, TIMERS = {};
function writeDoc(id, body) { if (!DB) return; CHAINS[id] = (CHAINS[id] || Promise.resolve()).then(() => DB.collection('data/users/' + UID).doc(id).set(body)).catch(e => { if (e && e.code === 'invalid_argument') { DB = null; SYNC = 'local'; refreshSync(); } }); }
function pushQ(id) { S.at[id] = S.at[id] || Date.now(); clearTimeout(TIMERS[id]); TIMERS[id] = setTimeout(() => writeDoc(id, {ans: S.ans[id] ?? null, ai: S.ai[id] ?? null, notes: S.notes[id] ?? null, qai: S.qai[id] ?? null, at: S.at[id]}), 1000); }
function pushState() { S.stAt = Date.now(); save(); clearTimeout(TIMERS.state); TIMERS.state = setTimeout(() => writeDoc('state', {mark: S.mark, qcm: S.qcm, hp: S.hp, blanc: S.blanc, at: S.stAt}), 1200); }
const touch = id => { S.at[id] = Date.now(); save(); pushQ(id); };
function refreshSync() { document.querySelectorAll('[data-sync]').forEach(el => el.textContent = SYNC === 'compte' ? 'Enregistré sur ton compte (tous tes appareils)' : 'Enregistré dans ce navigateur'); }
const OPEN = {};
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= fiches « lettres » des formules ================= */
const FORM = {
 dtrans:{t:'Délai de transmission', f:'d<sub>trans</sub> = L / R', l:[['L','taille du paquet, en bits','c’est la quantité à « pousser » sur le câble : plus le paquet est gros, plus c’est long'],['R','débit du lien, en bits/s','la vitesse à laquelle le lien avale les bits'],['d<sub>trans</sub>','temps pour mettre tout le paquet sur le lien','indépendant de la distance']]},
 dprop:{t:'Délai de propagation', f:'d<sub>prop</sub> = d / s', l:[['d','longueur du lien, en mètres','le chemin que chaque bit doit parcourir'],['s','vitesse de propagation (≈ 2·10⁸ m/s)','≈ 2/3 de la vitesse de la lumière dans le cuivre ou la fibre'],['d<sub>prop</sub>','temps de voyage d’un bit','indépendant de la taille du paquet']]},
 dtotal:{t:'Délai de bout en bout (store-and-forward)', f:'Σ (L/R<sub>i</sub> + d<sub>i</sub>/s)', l:[['L/R<sub>i</sub>','transmission sur le lien i','le routeur stocke le paquet entier puis le retransmet : un délai de transmission par lien'],['d<sub>i</sub>/s','propagation sur le lien i','un voyage par lien'],['i','numéro du lien','ici 2 liens : A–S et S–B']]},
 saf:{t:'N paquets, deux liens, store-and-forward', f:'T = N·L/R<sub>1</sub> + L/R<sub>2</sub>', l:[['N','nombre de paquets (ici 5)','ils partent à la suite sur le lien 1'],['L/R<sub>1</sub>','temps d’un paquet sur le lien lent','le lien 1 est le goulot : il fixe le rythme'],['L/R<sub>2</sub>','temps du dernier paquet sur le lien rapide','seul le dernier paquet ajoute ce temps : les autres sont « cachés » derrière le lien lent']]},
 circuit:{t:'Circuit switching', f:'T = N·L / R<sub>min</sub>', l:[['N·L','tous les bits à envoyer','pas de découpage store-and-forward : les bits traversent S sans être stockés'],['R<sub>min</sub>','débit du circuit = lien le plus lent','ici R1']]},
 sum:{t:'Somme des distances', f:'Σ<sub>j</sub> d<sub>ij</sub>', l:[['d<sub>ij</sub>','distance (nombre d’arêtes) de i à j','obtenue par BFS'],['Σ','on additionne pour tous les autres nœuds j','groupe les nœuds par distance : 6×1 + 2×2 + …']]},
 closeness:{t:'Centralité de proximité', f:'ℓ<sub>i</sub> = Σ d<sub>ij</sub> / (n − 1) ; C<sub>i</sub> = 1 / ℓ<sub>i</sub>', l:[['ℓ<sub>i</sub>','distance moyenne de i aux autres','petite = i est proche de tout le monde'],['n − 1','nombre d’autres nœuds','on exclut i lui-même (diviser par n est aussi accepté)'],['C<sub>i</sub>','closeness','on inverse pour que « plus grand = plus central »']]},
 npaths:{t:'Nombre total de plus courts chemins (convention du cours)', f:'n(n + 1) / 2', l:[['n','nombre de nœuds','un chemin par paire non ordonnée + un chemin de chaque nœud vers lui-même'],['n(n+1)/2','= n + (n−1) + … + 1','somme des entiers de 1 à n']]},
 betw:{t:'Centralité d’intermédiarité', f:'x<sub>i</sub> = (chemins passant par i) / (total des chemins)', l:[['chemins passant par i','plus courts chemins dont i fait partie','convention du cours : extrémités et chemin i→i compris'],['total','n(n+1)/2','même convention au dénominateur'],['g<sub>st</sub>','nombre de plus courts chemins entre s et t','s’il y en a plusieurs, la définition de Newman partage : n<sup>i</sup><sub>st</sub>/g<sub>st</sub>']]},
 subnet:{t:'Taille d’un sous-réseau', f:'/x → 2<sup>32 − x</sup> adresses', l:[['x','longueur du préfixe (bits fixés)','les x premiers bits identifient le sous-réseau'],['32 − x','bits libres pour les hôtes','IPv4 = 32 bits'],['2<sup>32−x</sup>','nombre d’adresses','toujours une puissance de 2 : on arrondit le besoin au-dessus']]},
 cwnd_ss:{t:'Slow start', f:'cwnd ← 2 × cwnd (par RTT)', l:[['cwnd','fenêtre de congestion','quantité de données non acquittées que l’expéditeur s’autorise'],['× 2','+1 MSS par ACK reçu','tous les segments d’une fenêtre sont acquittés en 1 RTT, donc la fenêtre double'],['seuil','tant que cwnd < ssthresh','au seuil, on passe en linéaire']]},
 cwnd_ca:{t:'Congestion avoidance (AI)', f:'cwnd ← cwnd + pas (par RTT)', l:[['pas','ici 1 Ko (1 MSS en général)','augmentation additive prudente près de la capacité du réseau'],['cwnd','fenêtre de congestion','croît linéairement jusqu’à la prochaine perte']]},
 ssthresh:{t:'Réaction à une perte (MD)', f:'ssthresh ← cwnd / 2', l:[['cwnd','fenêtre au moment de la perte','la perte signale qu’on a dépassé la capacité'],['/ 2','diminution multiplicative','Reno repart de ssthresh, Tahoe repart de la fenêtre initiale']]},
};
const ficheHTML = el => {
 const d = FORM[el.dataset.f]; if (!d) return '';
 return `<h6>${d.t}</h6><div class="ff">${d.f}</div><div class="lt">${d.l.map(x=>`<b>${x[0]}</b><div>${x[1]}<small>${x[2]}</small></div>`).join('')}</div>${el.dataset.note?`<div class="nt"><b>Pour cette ligne :</b> ${esc(el.dataset.note)}</div>`:''}`;
};

/* ================= graphes ================= */
let gid = 0;
function gsvg(G, o = {}) {
 const id = 'g' + (++gid), N = G.nodes, r = G.r || 20;
 const box = n => N[n].w ? {hw:N[n].w/2, hh:(N[n].h||30)/2} : null;
 const trim = (p, q, n, extra) => {
  const dx = q[0]-p[0], dy = q[1]-p[1], L = Math.hypot(dx,dy)||1, ux = dx/L, uy = dy/L, b = box(n);
  const s = b ? Math.min(b.hw/Math.max(Math.abs(ux),1e-6), b.hh/Math.max(Math.abs(uy),1e-6)) : r;
  return [p[0]+ux*(s+extra), p[1]+uy*(s+extra)];
 };
 let edges = '', labels = '';
 (G.edges||[]).forEach(e => {
  const [u, v, w, opt = {}] = e, k = u+'-'+v;
  const cls = (o.ec && (o.ec[k] || (!opt.dir && o.ec[v+'-'+u]))) || '';
  const P = [N[u].x, N[u].y], Q = [N[v].x, N[v].y];
  let c = null;
  if (opt.bend) { const mx=(P[0]+Q[0])/2, my=(P[1]+Q[1])/2, dx=Q[0]-P[0], dy=Q[1]-P[1], L=Math.hypot(dx,dy); c=[mx - dy/L*opt.bend, my + dx/L*opt.bend]; }
  const a = trim(P, c||Q, u, 1), b = trim(Q, c||P, v, opt.dir ? 4 : 1);
  const d = c ? `M${a[0]},${a[1]} Q${c[0]},${c[1]} ${b[0]},${b[1]}` : `M${a[0]},${a[1]} L${b[0]},${b[1]}`;
  const mk = opt.dir ? ` marker-end="url(#${id}-${cls.split(' ')[0]||'def'})"` : '';
  edges += `<path class="g-e ${cls}" d="${d}"${mk}/>`;
  if (w !== undefined && w !== null && w !== '') {
   const m = c ? [0.25*P[0]+0.5*c[0]+0.25*Q[0], 0.25*P[1]+0.5*c[1]+0.25*Q[1]] : [(P[0]+Q[0])/2+(opt.lx||0), (P[1]+Q[1])/2+(opt.ly||0)];
   labels += `<text class="g-w" x="${m[0]}" y="${m[1]}">${w}</text>`;
  }
 });
 let nodes = '';
 Object.keys(N).forEach(n => {
  const p = N[n], cls = (o.nc && o.nc[n]) || '';
  const tc = /\b(vis|grey)\b/.test(cls) ? 'inv' : /\bcur\b/.test(cls) ? 'dk' : /\bblack\b/.test(cls) ? 'invb' : '';
  nodes += p.w ? `<rect class="g-n ${cls}" x="${p.x-p.w/2}" y="${p.y-(p.h||30)/2}" width="${p.w}" height="${p.h||30}" rx="6"/>` : `<circle class="g-n ${cls}" cx="${p.x}" cy="${p.y}" r="${r}"/>`;
  nodes += `<text class="g-t ${tc}" x="${p.x}" y="${p.y}">${p.label||n}</text>`;
  if (o.badge && o.badge[n] !== undefined && o.badge[n] !== '') {
   const bp = p.bp || [0, -(p.w ? (p.h||30)/2 : r) - 11];
   nodes += `<text class="g-b" x="${p.x+bp[0]}" y="${p.y+bp[1]}">${o.badge[n]}</text>`;
  }
 });
 const mk = ['def','tree','back','cross','fwd','x-hot','rej','dim'].map(c => `<marker id="${id}-${c}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="mk ${c}" d="M0,0 L10,5 L0,10 z"/></marker>`).join('');
 return `<svg viewBox="0 0 ${G.W} ${G.H}" width="${G.W}" role="img" aria-label="${esc(o.aria||'Graphe')}"><defs>${mk}</defs>${edges}${labels}${nodes}${o.extra||''}</svg>`;
}
const GR = {
 dij23:{W:680,H:400,r:22,nodes:{R1:{x:240,y:42},R2:{x:340,y:118},R3:{x:200,y:200},R7:{x:480,y:200},R4:{x:100,y:300},R5:{x:290,y:300},R6:{x:470,y:300},R8:{x:610,y:300}},
  edges:[['R1','R2',3],['R2','R3',3],['R2','R7',9],['R3','R7',2],['R3','R4',12],['R3','R5',7],['R7','R6',2],['R7','R8',5],['R4','R5',4],['R5','R6',5],['R6','R8',8],['R4','R6',1,{bend:-70}]]},
 dij24:{W:680,H:360,nodes:{G:{x:590,y:48,w:150,h:34,label:'Garage'},E:{x:330,y:48,w:84,label:'École'},H:{x:80,y:48,w:96,label:'Hôpital'},A:{x:80,y:150,w:44,label:'A',bp:[-38,0]},Ci:{x:330,y:240,w:96,label:'Cinéma'},B:{x:520,y:240,w:44,label:'B',bp:[34,-12]},C:{x:330,y:322,w:44,label:'C',bp:[-38,0]},S:{x:590,y:322,w:140,label:'Supermarché',bp:[0,27]}},
  edges:[['H','E',3],['E','G',4],['G','A',1,{ly:12}],['H','A',2],['A','Ci',7],['Ci','B',2],['Ci','C',5],['C','S',3],['B','S',2],['G','B',5],['G','S',3,{lx:14}]]},
 dfs23:{W:720,H:240,r:20,nodes:{B:{x:60,y:56},F:{x:60,y:190},C:{x:230,y:124},A:{x:370,y:46},G:{x:370,y:196},D:{x:510,y:124},H:{x:590,y:200},E:{x:670,y:116}},
  edges:[['A','C',,{dir:1}],['A','D',,{dir:1}],['B','C',,{dir:1}],['C','F',,{dir:1}],['C','G',,{dir:1}],['F','B',,{dir:1}],['D','E',,{dir:1}],['D','G',,{dir:1}],['D','H',,{dir:1}],['H','E',,{dir:1}]]},
 dfs24:{W:540,H:350,r:20,nodes:{A:{x:250,y:46,bp:[30,-14]},B:{x:140,y:128},E:{x:340,y:128},G:{x:470,y:128},C:{x:60,y:220},D:{x:250,y:220,bp:[34,0]},F:{x:250,y:312,bp:[34,4]}},
  edges:[['A','B',,{dir:1}],['A','D',,{dir:1}],['A','E',,{dir:1}],['C','B',,{dir:1}],['C','D',,{dir:1}],['D','F',,{dir:1}],['E','G',,{dir:1}],['F','C',,{dir:1,bend:-60}],['F','G',,{dir:1,bend:90}]]},
 kru23:{W:440,H:330,r:20,nodes:{g:{x:70,y:46},h:{x:220,y:46},i:{x:370,y:46},d:{x:70,y:166},e:{x:220,y:166},f:{x:370,y:166},a:{x:70,y:286},b:{x:220,y:286},c:{x:370,y:286}},
  edges:[['g','h',9],['h','i',10],['g','d',14],['h','e',15],['i','f',12],['d','e',2],['e','f',6],['d','a',5],['e','b',3],['f','c',8],['a','b',4],['b','c',7]]},
 club:{W:380,H:220,r:30,nodes:{K:{x:96,y:46,w:150,h:46,label:'Club de crypto'},T:{x:300,y:60,label:'Trudy'},Al:{x:80,y:172,label:'Alice'},Bo:{x:262,y:172,label:'Bob'}},edges:[['K','Al'],['K','Bo'],['T','Bo']]},
 mat23:{W:420,H:300,r:20,nodes:{1:{x:130,y:50},2:{x:310,y:50},3:{x:80,y:180},4:{x:370,y:180},5:{x:250,y:270}},edges:[[1,2,19],[1,3,7],[2,3,5],[2,4,14,{lx:12}],[2,5,22,{lx:-14}],[3,4,12]]},
 star23:{W:680,H:300,r:18,nodes:{A:{x:200,y:36},B:{x:92,y:72},C:{x:56,y:150},D:{x:92,y:228},E:{x:200,y:262},F:{x:200,y:150},G:{x:335,y:118},H:{x:335,y:32},I:{x:470,y:150},J:{x:470,y:40},K:{x:584,y:74},L:{x:620,y:150},M:{x:584,y:228},N:{x:470,y:262}},
  edges:[['F','A'],['F','B'],['F','C'],['F','D'],['F','E'],['F','G'],['G','H'],['G','I'],['I','J'],['I','K'],['I','L'],['I','M'],['I','N']]},
 g8:{W:500,H:340,r:20,nodes:{1:{x:190,y:40},8:{x:310,y:40},2:{x:110,y:112},7:{x:390,y:112},3:{x:110,y:222},6:{x:390,y:222},4:{x:190,y:296},5:{x:310,y:296}},
  edges:[[1,2],[1,5],[2,8],[2,3],[8,7],[7,3],[7,6],[3,6],[3,4],[4,5],[5,6]]},
 adj24:{W:520,H:210,r:18,nodes:{1:{x:40,y:105},2:{x:110,y:105},3:{x:180,y:105},4:{x:255,y:105,bp:[22,-18]},5:{x:255,y:182},9:{x:255,y:30},6:{x:330,y:105},7:{x:405,y:105},8:{x:480,y:105}},edges:[[1,2],[2,3],[3,4],[4,5],[4,9],[4,6],[6,7],[7,8]]},
};
const bfs = (G, s) => { const adj = {}; Object.keys(G.nodes).forEach(n => adj[n]=[]); G.edges.forEach(([u,v]) => {adj[u].push(String(v)); adj[v].push(String(u));}); const d = {[s]:0}, q=[String(s)]; while(q.length){const u=q.shift(); adj[u].forEach(v=>{if(d[v]===undefined){d[v]=d[u]+1;q.push(v);}});} return d; };

/* ================= figures statiques ================= */
const linkSVG = (labA, lab1, lab2) => `<svg viewBox="0 0 620 130" width="620" role="img" aria-label="A relié à S puis à B">
 <rect x="20" y="48" width="70" height="44" rx="6" class="g-n"/><text class="g-t" x="55" y="70">A</text>
 <rect x="275" y="38" width="70" height="64" rx="6" class="g-n vis"/><text class="g-t inv" x="310" y="70">S</text>
 <rect x="530" y="48" width="70" height="44" rx="6" class="g-n"/><text class="g-t" x="565" y="70">B</text>
 <path class="g-e" d="M90,70 H275"/><path class="g-e" d="M345,70 H530"/>
 <text class="g-w" x="182" y="44">${lab1[0]}</text><text class="g-w" x="182" y="98">${lab1[1]}</text>
 <text class="g-w" x="438" y="44">${lab2[0]}</text><text class="g-w" x="438" y="98">${lab2[1]}</text>
 <text class="g-w" x="310" y="122">store-and-forward</text></svg>`;
const FIG = {
 dij23g: () => gsvg(GR.dij23, {aria:'Réseau de routeurs R1 à R8 avec coûts'}),
 dij24g: () => gsvg(GR.dij24, {aria:'Plan de la ville avec coûts des rues'}),
 dfs23g: () => gsvg(GR.dfs23, {aria:'Graphe orienté A à H'}),
 dfs24g: () => gsvg(GR.dfs24, {aria:'Graphe orienté A à G'}),
 kru23g: () => gsvg(GR.kru23, {aria:'Graphe pondéré de 9 nœuds'}),
 club: () => gsvg(GR.club, {aria:'Club de cryptographie, Alice, Bob, Trudy'}),
 asb: () => linkSVG('', ['d1 = 1000 km','R1 = 2 Mbps'], ['d2 = 500 km','R2 = 4 Mbps']),
 asb24: () => linkSVG('', ['R1',''], ['R2','']),
 matrix23: () => gsvg(GR.mat23, {aria:'Graphe pondéré de la matrice A'}),
 star23: () => gsvg(GR.star23, {nc:{F:'x-src'}, aria:'Graphe en double étoile'}),
 star23d: () => { const d = bfs(GR.star23,'F'); return gsvg(GR.star23, {nc:{F:'vis'}, badge:Object.fromEntries(Object.entries(d).filter(([k])=>k!=='F').map(([k,v])=>[k,'d='+v])), aria:'Distances depuis F'}); },
 g8: () => gsvg(GR.g8, {nc:{4:'x-src'}, aria:'Graphe à 8 nœuds'}),
 g8d: () => { const d = bfs(GR.g8,'4'); return gsvg(GR.g8, {nc:{4:'vis'}, badge:Object.fromEntries(Object.entries(d).filter(([k])=>k!=='4').map(([k,v])=>[k,'d='+v])), aria:'Distances depuis 4'}); },
 adj24: () => gsvg(GR.adj24, {aria:'Graphe de la liste d’adjacence'}),
 tcphdr: () => `<div class="tw"><table aria-label="En-tête TCP"><tr><th colspan="2">0 ← 32 bits → 31</th></tr>
  <tr><td>Port source (16)</td><td>Port destination (16)</td></tr><tr><td colspan="2"><b class="bl">Numéro de séquence (32)</b></td></tr><tr><td colspan="2"><b class="bl">Numéro d’acquittement (32)</b></td></tr>
  <tr><td>Long. en-tête · flags (SYN, ACK, FIN, RST…)</td><td>Receive window (16)</td></tr><tr><td>Checksum (16)</td><td>Pointeur urgent (16)</td></tr><tr><td colspan="2" class="x-dim">Options · Données</td></tr></table></div>`,
 wireshark: () => `<div class="ws"><table><tr><th>No.</th><th>Time</th><th>Source</th><th>Destination</th><th>Protocol</th><th>Length</th><th>Info</th></tr>
  <tr><td>28</td><td>3.094108</td><td>192.168.1.245</td><td>128.119.240.84</td><td>TLSv1.2</td><td>583</td><td>Client Hello</td></tr>
  <tr><td>32</td><td>3.172673</td><td>128.119.240.84</td><td>192.168.1.245</td><td>TLSv1.2</td><td>1514</td><td>Server Hello</td></tr>
  <tr class="x-sel"><td>37</td><td>3.174259</td><td>128.119.240.84</td><td>192.168.1.245</td><td>TLSv1.2</td><td>1294</td><td>Certificate, Server Key Exchange, Server Hello Done</td></tr>
  <tr><td>39</td><td>3.185548</td><td>192.168.1.245</td><td>128.119.240.84</td><td>TLSv1.2</td><td>192</td><td>Client Key Exchange, Change Cipher Spec, Encrypted Handshake</td></tr>
  <tr><td>40</td><td>3.267472</td><td>128.119.240.84</td><td>192.168.1.245</td><td>TLSv1.2</td><td>340</td><td>New Session Ticket, Change Cipher Spec, Encrypted Handshake</td></tr>
  <tr><td>41</td><td>3.267670</td><td>192.168.1.245</td><td>128.119.240.84</td><td>TLSv1.2</td><td>970</td><td>Application Data</td></tr></table>
  <div class="det">Internet Protocol Version 4, <b>Src: 128.119.240.84</b>, Dst: 192.168.1.245
Transmission Control Protocol, <b>Src Port: 443</b>, Dst Port: 51146, Seq: 4097, Ack: 518, Len: 1228
Transport Layer Security
  TLSv1.2 Record Layer: Handshake Protocol: <b>Certificate</b>
    Handshake Type: Certificate (11) · Certificates Length: 4895
Transport Layer Security
  TLSv1.2 Record Layer: Handshake Protocol: Server Key Exchange
    Handshake Type: Server Key Exchange (12)
    <b>EC Diffie-Hellman Server Params</b>
  TLSv1.2 Record Layer: Handshake Protocol: Server Hello Done</div></div><p class="x-dim" style="font-size:13px;margin:6px 0 0">Capture recopiée de l’énoncé (paquet 37 sélectionné).</p>`,
};

/* ================= widgets interactifs ================= */
let wid = 0, INITS = [];
const W = name => { const id = 'w' + (++wid); INITS.push(() => { const el = document.getElementById(id); if (el && WID[name]) WID[name](el); }); return `<div class="wid" id="${id}"></div>`; };
const flush = () => { const f = INITS; INITS = []; f.forEach(fn => { try { fn(); } catch(e) { console.error(e); } }); };
function stepper(el, n, draw, title) {
 let i = 0;
 el.innerHTML = `<h5>${title}</h5><div class="sv"></div><div class="ctr"><button class="x-btn" data-a="p">◀ Précédent</button><button class="x-btn pri" data-a="n">Suivant ▶</button><button class="x-btn" data-a="e">Tout afficher</button><button class="x-btn" data-a="r">Recommencer</button><span class="stp"></span></div>`;
 const sv = el.querySelector('.sv'), st = el.querySelector('.stp');
 const go = k => { i = Math.max(0, Math.min(n-1, k)); sv.innerHTML = draw(i); st.textContent = `Étape ${i+1} / ${n}`; el.querySelector('[data-a=p]').disabled = i===0; el.querySelector('[data-a=n]').disabled = i===n-1; };
 el.querySelector('.ctr').addEventListener('click', e => { const a = e.target.closest('button')?.dataset.a; if (!a) return; go(a==='p'?i-1:a==='n'?i+1:a==='e'?n-1:0); });
 el.tabIndex = 0; el.addEventListener('keydown', e => { if (e.key==='ArrowRight') go(i+1); if (e.key==='ArrowLeft') go(i-1); });
 go(0);
}
/* --- Dijkstra --- */
function dijkstra(G, src, order) {
 const adj = {}; Object.keys(G.nodes).forEach(n => adj[n]=[]);
 G.edges.forEach(([u,v,w]) => { adj[u].push([v,w]); adj[v].push([u,w]); });
 const dist = {[src]:0}, prev = {[src]:null}, vis = [], steps = [];
 while (vis.length < order.length) {
  const cand = order.filter(n => !vis.includes(n) && dist[n] !== undefined); if (!cand.length) break;
  const u = cand.reduce((a,b) => dist[b] < dist[a] ? b : a);
  vis.push(u); const ch = [];
  adj[u].forEach(([v,w]) => { if (vis.includes(v)) return; const nd = dist[u]+w; if (dist[v]===undefined || nd < dist[v]) { ch.push({v, from: dist[v]===undefined ? null : [dist[v],prev[v]], to:[nd,u], w}); dist[v]=nd; prev[v]=u; } else ch.push({v, kept:true, nd, w}); });
  steps.push({u, d:dist[u], vis:[...vis], dist:{...dist}, prev:{...prev}, ch});
 }
 return steps;
}
function dijWidget(el, G, src, order, names) {
 const steps = dijkstra(G, src, order), rows = order.filter(n => n !== src), nm = n => names[n] || n;
 stepper(el, steps.length, i => {
  const s = steps[i];
  const ec = {}; s.vis.forEach(n => { if (s.prev[n]) ec[s.prev[n]+'-'+n] = 'x-hot'; });
  const nc = {}; s.vis.forEach(n => nc[n] = 'vis'); nc[s.u] = 'cur';
  const badge = {}; Object.keys(s.dist).forEach(n => { if (!s.vis.includes(n)) badge[n] = s.dist[n]; else badge[n] = s.dist[n]; });
  let tab = `<div class="tw"><table><tr><th>Dest.</th>${steps.map((_,j)=>`<th>Étape ${j+1}</th>`).join('')}</tr>`;
  rows.forEach(n => {
   tab += `<tr><th>${nm(n)}</th>`;
   steps.forEach((t,j) => {
    if (j > i) { tab += '<td></td>'; return; }
    if (t.vis.includes(n)) { tab += '<td></td>'; return; }
    const unvis = order.filter(m => !t.vis.includes(m) && t.dist[m] !== undefined);
    const next = steps[j+1] && steps[j+1].u === n;
    const changed = t.ch.some(c => c.v === n && !c.kept);
    const v = t.dist[n] === undefined ? '-' : `(${t.dist[n]}, ${nm(t.prev[n])})`;
    tab += `<td class="${j===i && changed ? 'nw' : next ? 'vis' : ''}">${v}</td>`;
   });
   tab += '</tr>';
  });
  tab += `<tr><th>Visité</th>${steps.map((t,j)=>`<td class="${j===i?'vis':''}">${j<=i?nm(t.u):''}</td>`).join('')}</tr></table></div>`;
  const upd = s.ch.filter(c=>!c.kept), kept = s.ch.filter(c=>c.kept);
  const ex = `<b>Étape ${i+1} : on visite ${nm(s.u)}</b> (coût ${s.d}${s.prev[s.u]?`, via ${nm(s.prev[s.u])}`:''}, c’est le plus petit coût non visité). `
   + (upd.length ? 'Mises à jour : ' + upd.map(c => `${nm(c.v)} ${c.from ? `(${c.from[0]}) → <b class="ok">${s.d} + ${c.w} = ${c.to[0]}</b>` : `<b class="ok">= ${s.d} + ${c.w} = ${c.to[0]}</b>`}`).join(' ; ') + '. ' : '')
   + (kept.length ? 'Pas d’amélioration : ' + kept.map(c => `${nm(c.v)} (${s.d} + ${c.w} = ${c.nd} ≥ ${s.dist[c.v]})`).join(' ; ') + '.' : (upd.length ? '' : 'Aucun voisin non visité à mettre à jour.'));
  return `<div class="fig">${gsvg(G, {nc, ec, badge, aria:'Dijkstra étape '+(i+1)})}</div><div class="x-expl">${ex}</div>${tab}<p class="x-dim" style="font-size:13px;margin:6px 0 0">Bleu foncé : visité · orange : visité à cette étape · nombre au-dessus : coût actuel · cellule verte : valeur améliorée · cellule bleue : le plus petit coût, visité à l’étape suivante.</p>`;
 }, 'Dijkstra pas à pas (flèches du clavier possibles)');
}
/* --- DFS --- */
function dfsEvents(G) {
 const out = {}; Object.keys(G.nodes).forEach(n => out[n]=[]); G.edges.forEach(([u,v]) => out[u].push(v)); Object.values(out).forEach(a => a.sort());
 const ev = [], d = {}, f = {}; let t = 0;
 const visit = (u, par) => { d[u] = ++t; ev.push({k:'d', u, t, par});
  out[u].forEach(v => { let c; if (d[v]===undefined) { ev.push({k:'e', u, v, c:'tree'}); visit(v, u); return; } c = f[v]===undefined ? 'back' : d[u] < d[v] ? 'fwd' : 'cross'; ev.push({k:'e', u, v, c}); });
  f[u] = ++t; ev.push({k:'f', u, t}); };
 Object.keys(G.nodes).sort().forEach(n => { if (d[n]===undefined) visit(n, null); });
 return ev;
}
const CLS = {tree:'arbre', back:'arrière', fwd:'avant', cross:'transversale'};
function dfsWidget(el, G) {
 const ev = dfsEvents(G);
 stepper(el, ev.length, i => {
  const d = {}, f = {}, ec = {}, stack = []; let last;
  for (let j = 0; j <= i; j++) { const e = ev[j]; last = e;
   if (e.k==='d') { d[e.u]=e.t; stack.push(e.u); } else if (e.k==='f') { f[e.u]=e.t; stack.pop(); } else ec[e.u+'-'+e.v] = e.c; }
  const nc = {}; Object.keys(d).forEach(n => nc[n] = f[n]!==undefined ? 'black' : 'grey'); if (last.k!=='e') nc[last.u] = 'cur';
  if (last.k==='e') ec[last.u+'-'+last.v] += ' x-hot';
  const badge = {}; Object.keys(d).forEach(n => badge[n] = d[n] + '/' + (f[n] ?? '·'));
  const ex = last.k==='d' ? `<b>Temps ${last.t} : découverte de ${last.u}</b>${last.par?` (depuis ${last.par})`:' (départ)'} → ${last.u} devient gris.` :
   last.k==='f' ? `<b>Temps ${last.t} : fin de ${last.u}</b> : tous ses successeurs sont explorés → noir.` :
   `<b>Arête ${last.u}→${last.v}</b> : ${last.c==='tree' ? `${last.v} est blanc (jamais vu) → <b class="ok">arbre</b>, on y descend.` : last.c==='back' ? `${last.v} est gris (en cours, ancêtre de ${last.u}) → <b class="ko">arrière</b>.` : last.c==='fwd' ? `${last.v} est noir et descendant de ${last.u} → <b class="or">avant</b>.` : `${last.v} est noir et a été découvert avant ${last.u} (pas un descendant) → <b class="or">transversale</b>.`}`;
  return `<div class="fig">${gsvg(G, {nc, ec, badge, aria:'DFS étape '+(i+1)})}</div><div class="x-expl">${ex}<br><span class="x-dim">Pile d’appels : ${stack.join(' → ') || 'vide'}</span></div><p class="leg"><span><i style="background:var(--ok)"></i>arbre</span><span><i style="background:var(--ko)"></i>arrière</span><span><i style="background:var(--amb)"></i>avant / transversale</span><span><i style="background:#9aa0b4"></i>gris = en cours</span><span><i style="background:var(--ink)"></i>noir = fini</span></p>`;
 }, 'DFS pas à pas : temps découverte / fin');
}
/* --- BFS --- */
function bfsWidget(el, G, s) {
 const out = {}; Object.keys(G.nodes).forEach(n => out[n]=[]); G.edges.forEach(([u,v]) => out[u].push(v)); Object.values(out).forEach(a => a.sort());
 const steps = [{q:[s], d:{[s]:0}, u:null, add:[]}]; const d = {[s]:0}, q = [s];
 while (q.length) { const u = q.shift(), add = []; out[u].forEach(v => { if (d[v]===undefined) { d[v]=d[u]+1; q.push(v); add.push(v); } }); steps.push({q:[...q], d:{...d}, u, add}); }
 stepper(el, steps.length, i => {
  const st = steps[i], nc = {}; Object.keys(st.d).forEach(n => nc[n] = st.q.includes(n) ? 'grey' : 'black'); if (st.u) nc[st.u] = 'cur'; if (i===0) nc[s]='grey';
  const ec = {}; for (let j=1;j<=i;j++) steps[j].add.forEach(v => ec[steps[j].u+'-'+v] = 'tree');
  const badge = {}; Object.keys(st.d).forEach(n => badge[n] = st.d[n]);
  const ex = i===0 ? '<b>Départ</b> : d(A) = 0, on met A dans la file.' : `<b>On retire ${st.u}</b> de la tête de la file. ${st.add.length ? `Nouveaux nœuds : ${st.add.map(v=>`${v} (d = ${st.d[v]})`).join(', ')}, ajoutés en queue.` : 'Aucun successeur jamais vu.'}`;
  return `<div class="fig">${gsvg(G, {nc, ec, badge, aria:'BFS étape '+(i+1)})}</div><div class="x-expl">${ex}<br><b>Q = {${st.q.join(', ')}}</b></div>`;
 }, 'BFS pas à pas : file Q et distances');
}
/* --- Kruskal --- */
function kruWidget(el, G, names = {}) {
 const E = [...G.edges].map(e => ({u:String(e[0]), v:String(e[1]), w:e[2]})).sort((a,b) => a.w - b.w);
 const par = {}; const find = x => { while (par[x] && par[x] !== x) x = par[x]; return x; };
 const st = []; let acc = 0; const n = Object.keys(G.nodes).length;
 E.forEach(e => { if (acc >= n-1) { st.push({...e, ok:false, why:'arbre déjà complet'}); return; } const a = find(e.u), b = find(e.v); if (a !== b) { par[a] = b; acc++; st.push({...e, ok:true}); } else st.push({...e, ok:false, why:'cycle'}); });
 const nm = x => names[x] || x;
 stepper(el, st.length, i => {
  const ec = {}; st.forEach((e,j) => { if (j>i) return; ec[e.u+'-'+e.v] = e.ok ? 'tree' : 'rej'; }); ec[st[i].u+'-'+st[i].v] += ' x-hot';
  const sum = st.slice(0,i+1).filter(e=>e.ok).reduce((a,e)=>a+e.w,0);
  const list = st.map((e,j) => `<span class="x-chip" style="${j>i?'opacity:.4':''}${j<=i?(e.ok?';background:var(--ok-bg);color:var(--ok)':';background:var(--ko-bg);color:var(--ko);text-decoration:line-through'):''}">${e.w} · ${nm(e.u)}–${nm(e.v)}</span>`).join(' ');
  const e = st[i];
  return `<div class="fig">${gsvg(G, {ec, aria:'Kruskal étape '+(i+1)})}</div><div class="x-expl"><b>Arête ${nm(e.u)}–${nm(e.v)} (poids ${e.w})</b> : ${e.ok ? '<b class="ok">ajoutée</b>, ses deux extrémités n’étaient pas encore reliées.' : `<b class="ko">rejetée</b> (${e.why === 'cycle' ? 'ses extrémités sont déjà reliées : elle créerait un cycle' : e.why}).`} Poids de l’arbre : ${sum}.</div><p style="margin:8px 0 0;line-height:2">${list}</p>`;
 }, 'Kruskal pas à pas : arêtes triées par poids');
}
/* --- TCP --- */
function tcpWidget(el, M) {
 stepper(el, M.length, i => {
  const W = 780, cx = 200, sx = 540, top = 46, dy = 54, H = top + M.length*dy + 20;
  let g = `<rect x="${cx-55}" y="6" width="110" height="30" rx="4" class="g-n"/><text class="g-t" x="${cx}" y="21">Client</text><rect x="${sx-55}" y="6" width="110" height="30" rx="4" class="g-n"/><text class="g-t" x="${sx}" y="21">Serveur</text>`;
  g += `<path class="g-e" d="M${cx},36 V${H-6}"/><path class="g-e" d="M${sx},36 V${H-6}"/>`;
  M.forEach((m, j) => { if (j > i) return;
   const y1 = top + j*dy + 6, y2 = y1 + 30, c2s = m.d==='cs', x1 = c2s ? cx : sx, x2 = c2s ? sx : cx;
   const xe = m.lost ? x1 + (x2-x1)*0.85 : x2, ye = m.lost ? y1 + (y2-y1)*0.85 : y2, cls = j===i ? 'x-hot' : '';
   g += `<path class="g-e ${cls} ${m.lost?'back':''}" d="M${x1},${y1} L${xe},${ye}" ${m.lost?'':`marker-end="url(#tcpm-${j===i?'x-hot':'def'})"`}/>`;
   if (m.lost) g += `<text x="${xe}" y="${ye}" class="g-t" style="fill:var(--ko);font-size:24px;font-weight:700">✕</text>`;
   const mx = (cx+sx)/2, my = (y1+y2)/2;
   g += `<text class="g-w" x="${mx}" y="${my-12}" style="font-weight:700${j===i?';fill:var(--blue)':''}">${m.f}${m.n?`, ${m.n} octets`:''}</text><text class="g-w mono" x="${mx}" y="${my+9}">Seq=${m.s}, Ack=${m.a}</text>`;
   g += `<text class="g-w" x="${c2s ? cx-10 : sx+10}" y="${y1+8}" style="text-anchor:${c2s?'end':'start'};font-size:12.5px;fill:var(--mute)">${m.lab}</text>`;
  });
  const mk = c => `<marker id="tcpm-${c}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="mk ${c}" d="M0,0 L10,5 L0,10 z"/></marker>`;
  return `<div class="fig"><svg viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="Diagramme TCP"><defs>${mk('def')}${mk('x-hot')}</defs>${g}</svg></div><div class="x-expl"><b>${M[i].lab}</b> : ${M[i].why}</div>`;
 }, 'Diagramme TCP pas à pas : chaque segment et son calcul');
}
const TCP23 = [
 {d:'cs',f:'SYN',s:23,a:0,lab:'Demande de connexion',why:'Le client choisit son numéro initial : 23 (donné). Le SYN consomme un numéro : son prochain octet sera 24.'},
 {d:'sc',f:'SYN+ACK',s:101,a:24,lab:'Accepte + demande la connexion',why:'Le serveur choisit son numéro initial 101. Ack = 23 + 1 = <b>24</b> : « j’attends ton octet 24 ».'},
 {d:'cs',f:'ACK',s:24,a:102,lab:'Accepte la connexion',why:'Seq = 24. Ack = 101 + 1 = <b>102</b> (le SYN du serveur consomme 1). Pas de données : le seq n’avance pas.'},
 {d:'cs',f:'ACK',s:24,a:102,n:50,lab:'Requête de 50 octets',why:'Toujours Seq = <b>24</b> : l’ACK précédent n’a rien consommé. Il envoie les octets 24 à 73 → prochain = 74.'},
 {d:'sc',f:'ACK',s:102,a:74,n:400,lost:true,lab:'Réponse 400 octets',why:'Seq = 102. Ack = 24 + 50 = <b>74</b>. Ce segment est <b class="ko">perdu</b> : le client ne reçoit rien et son timer finit par expirer.'},
 {d:'cs',f:'ACK',s:24,a:102,n:50,lab:'Refait la même demande',why:'Timeout → retransmission <b>identique</b> : Seq = 24, Ack = 102, 50 octets. Les compteurs n’ont pas bougé.'},
 {d:'sc',f:'ACK',s:102,a:74,n:400,lab:'Répond avec 400 octets',why:'Même réponse : Seq = 102, Ack = 74. Octets 102 à 501 → prochain octet serveur = <b>502</b>.'},
 {d:'cs',f:'FIN+ACK',s:74,a:502,lab:'Acquitte + ferme',why:'Seq = 74. Ack = 102 + 400 = <b>502</b>. Le FIN consomme 1 → prochain octet client = 75.'},
 {d:'sc',f:'FIN+ACK',s:502,a:75,lab:'Ferme + acquitte le FIN',why:'Seq = 502. Ack = 74 + 1 = <b>75</b>.'},
 {d:'cs',f:'ACK',s:75,a:503,lab:'Acquitte la fermeture',why:'Seq = 75. Ack = 502 + 1 = <b>503</b>. Connexion fermée des deux côtés.'}];
const TCP24 = [
 {d:'cs',f:'SYN',s:12,a:0,lab:'Demande de connexion',why:'Numéro initial du client : 12. Prochain octet client = 13.'},
 {d:'sc',f:'SYN+ACK',s:10,a:13,lab:'Accepte + demande la connexion',why:'Numéro initial du serveur : 10 (donné). Ack = 12 + 1 = <b>13</b>.'},
 {d:'cs',f:'ACK',s:13,a:11,lab:'Accepte la connexion',why:'Seq = 13, Ack = 10 + 1 = <b>11</b>. Pas de données.'},
 {d:'cs',f:'ACK',s:13,a:11,n:20,lost:true,lab:'Requête de 20 octets',why:'Seq = <b>13</b> (l’ACK n’a rien consommé), 20 octets (13 à 32). Ce segment est <b class="ko">perdu</b>.'},
 {d:'cs',f:'ACK',s:13,a:11,n:20,lab:'Refait la même demande',why:'Après le timeout : segment identique, Seq = 13, Ack = 11.'},
 {d:'sc',f:'ACK',s:11,a:33,n:100,lab:'Répond avec 100 octets',why:'Seq = 11. Ack = 13 + 20 = <b>33</b>. Octets 11 à 110 → prochain octet serveur = 111.'},
 {d:'cs',f:'FIN+ACK',s:33,a:111,lab:'Acquitte + ferme',why:'Seq = 33, Ack = 11 + 100 = <b>111</b>. Le FIN consomme 1 → 34.'},
 {d:'sc',f:'FIN+ACK',s:111,a:34,lab:'Ferme + acquitte le FIN',why:'Seq = 111, Ack = 33 + 1 = <b>34</b>.'},
 {d:'cs',f:'ACK',s:34,a:112,lab:'Acquitte la fermeture',why:'Seq = 34, Ack = 111 + 1 = <b>112</b>.'}];
/* --- checksum --- */
function cksWidget(el, a, b) {
 const A = a.split('').map(Number), B = b.split('').map(Number), cin = Array(8).fill(0), sum = Array(9).fill(0);
 let c = 0; for (let k = 7; k >= 0; k--) { cin[k] = c; const t = A[k] + B[k] + c; sum[k+1] = t % 2; c = t > 1 ? 1 : 0; } sum[0] = c;
 const fin = ((parseInt(sum.slice(1).join(''), 2) + sum[0]) & 255).toString(2).padStart(8, '0'), ck = fin.split('').map(x => x === '1' ? '0' : '1').join('');
 const row = (lab, cells, cls = '') => `<span class="lab">${lab}</span>${cells.map(x => `<span class="${cls}">${x}</span>`).join('')}`;
 el.innerHTML = `<h5>Addition binaire colonne par colonne</h5><div class="bits">
  ${row('retenues', ['', ...cin.map(x => x ? '1' : '')], 'c')}
  ${row('mot 1', ['', ...A])}${row('mot 2', ['+', ...B])}<span></span><span class="hr"></span>
  <span class="lab">somme (9 bits)</span><span class="w">${sum[0]}</span>${sum.slice(1).map(x => `<span>${x}</span>`).join('')}
  <span class="lab">wraparound</span>${Array(8).fill('<span></span>').join('')}<span class="w">+${sum[0]}</span>
  <span></span><span class="hr"></span>
  ${row('somme finale', ['', ...fin.split('')], 'r')}${row('checksum (inversée)', ['', ...ck.split('')], 'k')}
 </div><div class="x-expl">La retenue qui sort à gauche (<b class="ko">${sum[0]}</b>) n’est pas jetée : on la <b>rajoute à droite</b>. Puis on inverse chaque bit (complément à 1). Vérification : ${fin} + ${ck} = <b class="ok">11111111</b>.</div>`;
}
/* --- cwnd --- */
function cwndWidget(el) {
 el.innerHTML = `<h5>Évolution de cwnd (Ko) par RTT</h5><div class="fig" style="min-height:320px;position:relative"><svg style="position:absolute;inset:0;width:100%;height:100%" role="img" aria-label="Courbe de cwnd Reno et Tahoe"></svg></div><p class="leg"><span><i style="background:var(--ink)"></i>commun (slow start puis linéaire)</span><span><i style="background:var(--blue)"></i>Reno après la perte</span><span><i style="background:var(--amb)"></i>Tahoe après la perte</span><span><i style="background:var(--ko)"></i>ssthresh</span></p>`;
 const s = el.querySelector('svg');
 const common = [2,4,8,16,32,33,34], reno = [34,17,18,19,20], tahoe = [34,2,4,8,16];
 const draw = () => { const W = s.clientWidth, H = s.clientHeight; if (!W) return; const ml = 42, mr = 18, mt = 22, mb = 34, x = r => ml + r*(W-ml-mr)/10, y = v => mt + (1 - v/36)*(H-mt-mb), sm = W < 520;
  let g = ''; [0,8,16,24,32].forEach(v => g += `<line x1="${ml}" x2="${W-mr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${ml-8}" y="${y(v)+4}" style="text-anchor:end;font-size:12px;fill:var(--mute)">${v}</text>`);
  for (let r = 0; r <= 10; r += sm ? 2 : 1) g += `<text x="${x(r)}" y="${H-12}" style="text-anchor:middle;font-size:12px;fill:var(--mute)">${r}</text>`;
  g += `<text x="${W-mr}" y="${H-0}" style="text-anchor:end;font-size:12px;fill:var(--mute)">RTT</text>`;
  g += `<path d="M${x(0)},${y(32)} H${x(6)}" stroke="var(--ko)" stroke-dasharray="5 4" fill="none"/><path d="M${x(6)},${y(17)} H${x(10)}" stroke="var(--ko)" stroke-dasharray="5 4" fill="none"/><text x="${x(0.1)}" y="${y(32)-6}" style="font-size:12px;fill:var(--ko)">ssthresh 32</text><text x="${x(10)}" y="${y(17)+16}" style="text-anchor:end;font-size:12px;fill:var(--ko)">ssthresh 17</text>`;
  const line = (pts, r0, col, dash) => `<polyline fill="none" stroke="${col}" stroke-width="3" ${dash?'stroke-dasharray="7 5"':''} points="${pts.map((v,k)=>`${x(r0+k)},${y(v)}`).join(' ')}"/>` + pts.map((v,k)=>`<circle cx="${x(r0+k)}" cy="${y(v)}" r="4.5" fill="${col}"/>`).join('');
  g += line(common, 0, 'var(--ink)') + line(reno, 6, 'var(--blue)') + line(tahoe, 6, 'var(--amb)', 1);
  common.forEach((v,k) => { if (!sm || k%2===0 || k>=4) g += `<text x="${x(k)}" y="${y(v)-10}" style="text-anchor:middle;font-size:12px;font-weight:700">${v}</text>`; });
  reno.slice(1).forEach((v,k) => g += `<text x="${x(7+k)}" y="${y(v)-10}" style="text-anchor:middle;font-size:12px;font-weight:700;fill:var(--blue)">${v}</text>`);
  tahoe.slice(1).forEach((v,k) => g += `<text x="${x(7+k)+ (k===0?12:0)}" y="${y(v)+18}" style="text-anchor:middle;font-size:12px;font-weight:700;fill:var(--amb)">${v}</text>`);
  g += `<text x="${x(6)}" y="${y(34)-22}" style="text-anchor:middle;font-size:12px;font-weight:700;fill:var(--ko)">perte</text>`;
  s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.innerHTML = g; };
 const ro = new ResizeObserver(draw); ro.observe(s); draw();
}
/* --- store-and-forward, 5 paquets --- */
function safWidget(el) {
 el.innerHTML = `<h5>Frise temporelle (unité : L/R1)</h5><label style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:15px">R2 / R1 = <b class="mono" id="kv">2</b><input id="kr" type="range" min="1.25" max="4" step="0.25" value="2" style="flex:1;min-width:160px;accent-color:var(--blue)"></label><div class="fig" style="min-height:220px;position:relative"><svg style="position:absolute;inset:0;width:100%;height:100%" role="img" aria-label="Frise des 5 paquets"></svg></div><div class="x-expl" id="kt"></div>`;
 const s = el.querySelector('svg'), kr = el.querySelector('#kr');
 const draw = () => { const k = +kr.value, W = s.clientWidth, H = s.clientHeight; if (!W) return; el.querySelector('#kv').textContent = String(k).replace('.',',');
  const fr2 = v => v.toFixed(2).replace('.',',');
  const T = 5 + 1/k, ml = W < 520 ? 70 : 110, mr = 16, x = t => ml + t*(W-ml-mr)/6, rows = [44, 104, 168];
  let g = ['Lien 1 (A→S)','Lien 2 (S→B)','Circuit'].map((l,j)=>`<text x="${ml-10}" y="${rows[j]+5}" style="text-anchor:end;font-size:13px;font-weight:600">${W<520?l.split(' ')[0]+' '+(l.split(' ')[1]||''):l}</text>`).join('');
  for (let t = 0; t <= 6; t++) g += `<line x1="${x(t)}" x2="${x(t)}" y1="20" y2="${H-20}" stroke="var(--line)"/><text x="${x(t)}" y="${H-4}" style="text-anchor:middle;font-size:12px;fill:var(--mute)">${t}</text>`;
  let free = 0; for (let p = 0; p < 5; p++) { g += `<rect x="${x(p)+1}" y="${rows[0]-14}" width="${x(1)-x(0)-2}" height="28" rx="4" fill="var(--blue-deep)"/><text x="${x(p+0.5)}" y="${rows[0]+5}" style="text-anchor:middle;font-size:13px;fill:#fff;stroke:none;font-weight:700">P${p+1}</text>`;
   const st = Math.max(p+1, free); free = st + 1/k; g += `<rect x="${x(st)+1}" y="${rows[1]-14}" width="${Math.max(2,x(1/k)-x(0)-2)}" height="28" rx="4" fill="var(--ok)"/>${x(1/k)-x(0)>26?`<text x="${x(st+0.5/k)}" y="${rows[1]+5}" style="text-anchor:middle;font-size:12px;fill:#fff;stroke:none;font-weight:700">P${p+1}</text>`:''}`; }
  g += `<rect x="${x(0)+1}" y="${rows[2]-14}" width="${x(5)-x(0)-2}" height="28" rx="4" fill="var(--amb)"/><text x="${x(2.5)}" y="${rows[2]+5}" style="text-anchor:middle;font-size:13px;fill:#fff;stroke:none;font-weight:700">5L/R1</text>`;
  g += `<line x1="${x(T)}" x2="${x(T)}" y1="20" y2="${rows[1]+20}" stroke="var(--ko)" stroke-width="2"/><text x="${x(T)}" y="16" style="text-anchor:middle;font-size:12px;font-weight:700;fill:var(--ko)">T = ${fr2(T)}</text>`;
  s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.innerHTML = g;
  el.querySelector('#kt').innerHTML = `Chaque paquet occupe le lien 2 pendant 1/${String(k).replace('.',',')} = ${fr2(1/k)} &lt; 1 : S a toujours fini avant l’arrivée du paquet suivant, <b>aucune file d’attente</b>. T = 5·L/R1 + L/R2 = (5 + ${fr2(1/k)})·L/R1 = <b class="ok">${fr2(T)}·L/R1</b>. En circuit switching : 5·L/R1.`; };
 kr.addEventListener('input', draw); const ro = new ResizeObserver(draw); ro.observe(s); draw();
}
const WID = {
 dij23: el => dijWidget(el, GR.dij23, 'R2', ['R2','R1','R3','R4','R5','R6','R7','R8'], {}),
 dij24: el => dijWidget(el, GR.dij24, 'G', ['G','A','H','S','E','B','C','Ci'], {G:'Garage',A:'A',H:'Hôpital',S:'Supermarché',E:'École',B:'B',C:'C',Ci:'Cinéma'}),
 dfs23: el => dfsWidget(el, GR.dfs23), dfs24: el => dfsWidget(el, GR.dfs24), bfs24: el => bfsWidget(el, GR.dfs24, 'A'),
 kru23: el => kruWidget(el, GR.kru23), kru24: el => kruWidget(el, GR.dij24, {G:'Garage',H:'Hôpital',S:'Supermarché',E:'École',Ci:'Cinéma'}),
 tcp23: el => tcpWidget(el, TCP23), tcp24: el => tcpWidget(el, TCP24),
 cks23: el => cksWidget(el, '01011001', '11001111'), cks24: el => cksWidget(el, '10011001', '11111111'),
 cwnd24: cwndWidget, saf24: safWidget,
 delay23: el => { const P = [['L/R1 · transmission lien 1',0.8,'var(--amb)'],['d1/s · propagation lien 1',5,'var(--blue-deep)'],['L/R2 · transmission lien 2',0.4,'#c77a00'],['d2/s · propagation lien 2',2.5,'#4b57e0']];
  el.innerHTML = `<h5>Les 4 délais à l’échelle (total 8,7 ms)</h5><div class="x-bar">${P.map(p=>`<div style="width:${p[1]/8.7*100}%;background:${p[2]}">${p[1]>=2?String(p[1]).replace('.',',')+' ms':''}</div>`).join('')}</div><p class="leg">${P.map(p=>`<span><i style="background:${p[2]}"></i>${p[0]} : <b>${String(p[1]).replace('.',',')} ms</b></span>`).join('')}</p><div class="x-expl">La propagation (7,5 ms) pèse 86 % du total : sur 1500 km, c’est la distance qui coûte, pas la taille du paquet.</div>`; },
 subnet23: el => { const P = [['A · 103.55.232.0/24',256,'var(--blue-deep)'],['B · 103.55.233.0/25',128,'var(--ok)'],['C · 103.55.233.128/26',64,'var(--amb)'],['libre · 233.192/26',64,'#9aa0b4']];
  el.innerHTML = `<h5>Découpage du bloc 103.55.232.0/23 (512 adresses)</h5><div class="x-bar" style="height:54px">${P.map(p=>`<div style="width:${p[1]/512*100}%;background:${p[2]}">${p[1]}</div>`).join('')}</div><div style="display:flex;justify-content:space-between;font-size:12.5px;color:var(--mute);margin-top:4px" class="mono"><span>232.0</span><span>233.0</span><span>233.128</span><span>233.255</span></div><p class="leg">${P.map(p=>`<span><i style="background:${p[2]}"></i>${p[0]}</span>`).join('')}</p><div class="x-expl">Du plus grand au plus petit : chaque bloc démarre sur un multiple de sa taille (233.0 pour un bloc de 128, 233.128 pour un bloc de 64), donc tout reste aligné.</div>`; },
 dnsRec: el => { el.innerHTML = `<h5>Requête récursive : les 8 messages</h5><div class="fig">${gsvg({W:640,H:250,nodes:{H:{x:80,y:200,w:110,label:'Navigateur'},L:{x:250,y:200,w:110,label:'DNS local'},R:{x:250,y:50,w:110,label:'Racine'},T:{x:440,y:50,w:110,label:'TLD .ch'},A:{x:540,y:200,w:170,label:'Autoritaire comparer.ch'}},edges:[['H','L','1 → · ← 8'],['L','R','2 ↑ · ↓ 7',{lx:-44}],['R','T','3 → · ← 6',{ly:-16}],['T','A','4 ↓ · ↑ 5',{lx:48}]]},{nc:{A:'vis'},aria:'Chaîne DNS récursive'})}</div><div class="x-expl">Aller (1–4) : chaque serveur transmet la question au suivant. Retour (5–8) : l’adresse IP remonte la même chaîne. En <b>itératif</b>, au contraire, le DNS local interrogerait lui-même racine, TLD puis autoritaire.</div>`; },
 ipsec: el => { el.innerHTML = `<h5>Ce qui est chiffré (en bleu)</h5><b style="font-size:14px">Mode transport</b><div class="pk"><span>En-tête IP d’origine</span><span>ESP</span><span class="enc">TCP/UDP + données</span><span class="enc">trailer ESP</span><span>auth</span></div><b style="font-size:14px">Mode tunnel</b><div class="pk"><span class="new">Nouvel en-tête IP</span><span>ESP</span><span class="enc">En-tête IP d’origine + TCP/UDP + données</span><span class="enc">trailer ESP</span><span>auth</span></div><div class="x-expl">En tunnel, même les adresses internes et le protocole sont cachés : seuls les routeurs d’entrée et de sortie du tunnel apparaissent.</div>`; },
};

/* ================= points ================= */
function points(exam) {
 const P = {};
 exam.exercises.forEach(ex => { let grp = null;
  ex.qs.forEach((q, k) => {
   if (q.hp) { P[q.id] = 0; return; }
   if (q.kind === 'qcm') { P[q.id] = 1; return; }
   if (typeof q.pts === 'number') { P[q.id] = q.pts; grp = null; return; }
   if (typeof q.pts === 'string') { const tot = parseFloat(q.pts); const mem = [q.id]; for (let j = k+1; j < ex.qs.length && ex.qs[j].pts === undefined && !ex.qs[j].hp; j++) mem.push(ex.qs[j].id); grp = {tot, mem}; mem.forEach(m => P[m] = tot / mem.length); return; }
   if (P[q.id] === undefined) P[q.id] = 0;
  }); });
 return P;
}
const allQs = exam => exam.exercises.flatMap(ex => ex.qs.map(q => ({...q, ex})));
const isMastered = q => S.mark[q.id] === 'ok' || (S.mark[q.id] !== 'rev' && ((q.kind === 'qcm' && S.qcm[q.id] === q.a) || (S.ai[q.id] && S.ai[q.id].verdict === 'juste')));
const needsReview = q => S.mark[q.id] === 'rev' || (q.kind === 'qcm' && S.qcm[q.id] !== undefined && S.qcm[q.id] !== q.a && S.mark[q.id] !== 'ok');

/* ================= rendu d’une question ================= */
const label = q => { const p = q.id.split('-'); return q.kind === 'qcm' ? `Question ${p[2]}` : `Question ${p[2]}${p[3]||''}`; };
const CH = {intro:'Ch. 1 · Introduction', app:'Ch. 2 · Application', transport:'Ch. 3 · Transport', reseau:'Ch. 4 · Réseau', secu:'Ch. 5 · Sécurité', graphes:'Ch. 6 · Graphes', hp:'Cours 7'};
function qCard(q, mode, pts) {
 const m = S.mark[q.id], exam = mode === 'blanc-run';
 let h = `<article class="x-q${q.hp?' hp':''}" id="q-${q.id}"><div class="qh"><b>${label(q)}</b>${pts!==undefined && !q.hp ? `<span class="pts">${+pts.toFixed(2)} pt${pts>1?'s':''}</span>` : ''}<span class="x-chip">${CH[q.chap]||''}</span>${q.hp?'<span class="x-chip hpb">Hors programme · cours 7</span>':''}${m==='ok'?'<span class="x-chip m-ok">Maîtrisé</span>':m==='rev'?'<span class="x-chip m-rev">À revoir</span>':''}</div>`;
 h += `<div class="enonce">${q.q}${q.fig ? `<div class="fig">${FIG[q.fig]()}</div>` : ''}</div>`;
 if (q.kind === 'qcm') {
  const ch = S.qcm[q.id], shown = ch !== undefined && !exam;
  h += `<div class="x-opts" data-q="${q.id}">${q.o.map((o,j) => `<button class="x-opt ${shown ? (j===q.a?'x-right':j===ch?'x-wrong':'') : (exam && ch===j?'picked':'')}" data-j="${j}" ${shown?'disabled':''} aria-pressed="${ch===j}"><span class="l">${'ABCDE'[j]}</span><span>${o}${shown?`<span class="why">${q.why[j]}</span>`:''}</span></button>`).join('')}</div>`;
  if (shown && q.tip) h += `<div class="tip"><b>À retenir :</b> ${q.tip}</div>`;
  if (shown && ch !== q.a) h += qcmWhyBox(q);
  if (shown) h += `<div class="reveal"><button class="x-btn" data-reset="${q.id}">Refaire la question</button></div>`;
 } else {
  h += ansBox(q);
  if (!exam) {
   const has = (S.ans[q.id]||'').trim() || (window.XIMG && XIMG.has('ex:' + q.id)), open = OPEN[q.id] || mode === 'blanc-done' || S.ai[q.id];
   h += `<div class="reveal"><button class="x-btn pri" data-correct="${q.id}" ${has && !BUSY[q.id] ? '' : 'disabled'}>${S.ai[q.id] ? 'Recorriger ma réponse' : 'Corriger ma réponse'}</button>${open ? '' : `<button class="x-btn" data-open="${q.id}">Voir la correction sans corriger</button>`}</div>`;
   const ab = aiBox(q, pts); if (ab) h += `<div class="corr">${ab}</div>`;
   if (open) h += corrHTML(q) + `<div class="corr">${notesBox(q)}</div>`;
  }
 }
 if (!exam) h += `<div class="selfm"><span>Mon niveau :</span><button class="x-btn k-ok" data-mark="ok" data-id="${q.id}" aria-pressed="${m==='ok'}">Je maîtrise</button><button class="x-btn k-rev" data-mark="rev" data-id="${q.id}" aria-pressed="${m==='rev'}">À revoir</button>${mode==='blanc-done' && q.kind!=='qcm' && !q.hp ? gradeBtns(q, pts) : ''}</div>`;
 return h + '</article>';
}
const VERD = {juste:['Juste','v-ok'], partiel:['Partiel','v-mid'], faux:['Faux','v-ko']};
function ansBox(q) {
 const id = q.id, v = S.ans[id] || '', rows = Math.max(4, Math.min(16, v.split('\n').length + 2));
 return `<div class="ans"><label for="a-${id}">Ma réponse</label><textarea id="a-${id}" data-ans="${id}" rows="${rows}" placeholder="Écris ta réponse comme sur ta copie : calculs, tableau, justification en une phrase…">${esc(v)}</textarea>${window.XIMG ? XIMG.zone('ex:' + id) : ''}<span class="savest" data-st="${id}">${v ? (SYNC==='compte' ? 'Enregistré sur ton compte' : 'Enregistré dans ce navigateur') : ''}</span></div>`;
}
function aiBox(q, pts) {
 const id = q.id;
 if (BUSY[id]) return `<div class="box b-ai"><h5>Ma correction personnalisée</h5><p class="pulse">Claude lit ta réponse et la compare au corrigé vérifié…</p></div>`;
 if (AIERR[id]) return `<div class="box b-of"><h5>Correction personnalisée indisponible</h5>${esc(AIERR[id])}</div>`;
 const r = S.ai[id]; if (!r) return '';
 const [vl, vc] = VERD[r.verdict] || VERD.partiel, max = r.max ?? pts;
 const changed = r.forAns !== undefined && r.forAns !== (S.ans[id]||'');
 let h = `<div class="box b-ai"><h5>Ma correction personnalisée <span class="x-chip ${vc}">${vl}${max ? ` · ${+(+r.points||0).toFixed(2)} / ${+(+max).toFixed(2)} pt` : ''}</span></h5>`;
 if (changed) h += `<p class="x-dim" style="margin:0 0 6px">Tu as modifié ta réponse depuis cette correction : clique sur « Recorriger ».</p>`;
 if (r.resume) h += `<p style="margin:0 0 8px">${esc(r.resume)}</p>`;
 if (r.bien && r.bien.length) h += `<div class="aisec"><b class="ok">Ce qui est juste</b><ul>${r.bien.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`;
 if (r.erreurs && r.erreurs.length) h += `<div class="aisec"><b class="ko">Pourquoi c’est faux</b>${r.erreurs.map(e=>`<div class="err">${e.ecrit?`<div class="quote">Tu as écrit : « ${esc(e.ecrit)} »</div>`:''}<div><b>Problème :</b> ${esc(e.probleme||'')}</div><div><b class="ok">Il fallait :</b> ${esc(e.correction||'')}</div></div>`).join('')}</div>`;
 if (r.reponse_corrigee) h += `<div class="aisec"><b class="ok">Ma réponse corrigée</b><div class="pre fixed">${esc(r.reponse_corrigee)}</div></div>`;
 if (r.theorie) h += `<div class="aisec"><b class="bl">Théorie personnalisée</b><p class="pre" style="margin:4px 0 0">${esc(r.theorie)}</p></div>`;
 if (r.a_retenir) h += `<div class="aisec"><b class="or">À retenir</b><p style="margin:4px 0 0">${esc(r.a_retenir)}</p></div>`;
 return h + `<p class="x-dim" style="font-size:13px;margin:8px 0 0">Correction générée par Claude à partir du corrigé vérifié ci-dessous${r.date ? ', le ' + esc(r.date) : ''}.</p></div>`;
}
function notesBox(q) { const v = S.notes[q.id] || '';
 return `<div class="ans notes"><label for="n-${q.id}">Mes notes perso : ma correction, ma théorie, ce que je retiens</label><textarea id="n-${q.id}" data-notes="${q.id}" rows="3" placeholder="Ex. : j’ai oublié le wraparound → toujours rajouter la retenue à droite.">${esc(v)}</textarea></div>`; }
function qcmWhyBox(q) {
 const id = q.id, r = S.qai[id];
 let h = `<div class="box b-ai" style="margin:0 16px 14px"><h5>Pourquoi je me suis trompé ?</h5>`;
 if (BUSY[id]) return h + `<p class="pulse">Claude analyse ton choix…</p></div>`;
 if (r) return h + `<p style="margin:0 0 6px">${esc(r.pourquoi||'')}</p>${r.theorie?`<div class="aisec"><b class="bl">Théorie personnalisée</b><p class="pre" style="margin:4px 0 0">${esc(r.theorie)}</p></div>`:''}${r.a_retenir?`<div class="aisec"><b class="or">À retenir</b><p style="margin:4px 0 0">${esc(r.a_retenir)}</p></div>`:''}</div>` + notesBox(q).replace('class="ans notes"','class="ans notes" style="margin:0 16px 14px"');
 return h + `<label for="w-${id}" style="font-size:14px;color:var(--mute)">Pourquoi as-tu choisi cette réponse ? (facultatif, ça rend l’explication plus précise)</label><textarea id="w-${id}" data-why="${id}" rows="2" class="wta">${esc(S.ans[id]||'')}</textarea><div class="ctr"><button class="x-btn pri" data-qexp="${id}">Expliquer mon erreur</button></div>${AIERR[id]?`<p class="ko" style="margin:6px 0 0">${esc(AIERR[id])}</p>`:''}</div>`;
}
const plain = html => { const d = document.createElement('div'); d.innerHTML = String(html||'').replace(/<li>/g,'\n- ').replace(/<br\s*\/?>/g,'\n').replace(/<\/(p|div|pre|tr)>/g,'\n'); return d.textContent.replace(/\n{3,}/g,'\n\n').trim(); };
const findQ = id => { for (const e of EXAMS) { const q = allQs(e).find(x => x.id === id); if (q) return {q, e}; } return {}; };
async function askJSON(prompt, images) {
 await READY;
 if (!SAMPLE) throw {code:'none', message:'La correction par Claude ne fonctionne que sur la page publiée, ouverte depuis claude.ai. Compare ta réponse avec la correction ci-dessous.'};
 let out;
 const opts = {modelTier:'default'};
 if (images && images.length) { try { const L = SAMPLE.limits ? await SAMPLE.limits() : null; if (L && L.images) opts.images = images.slice(0, typeof L.images === 'number' ? L.images : 8); } catch(e) {} }
 try { out = await SAMPLE.json(prompt, opts); }
 catch(e) { if (e && (e.code === 'not_granted' || e.code === 'rate_limited')) throw e; const r = await SAMPLE(prompt, opts); const m = (r.text||'').match(/\{[\s\S]*\}/); out = JSON.parse(m ? m[0] : r.text); }
 if (typeof out === 'string') { const m = out.match(/\{[\s\S]*\}/); out = JSON.parse(m ? m[0] : out); }
 return out;
}
const errMsg = e => e && e.code === 'not_granted' ? 'Tu as refusé l’accès à Claude pour cette page. Recharge la page et accepte pour activer la correction personnalisée.' : e && e.code === 'rate_limited' ? 'Trop de corrections d’un coup : attends une minute puis réessaie.' : (e && e.message) || 'La correction n’a pas pu être générée. Réessaie dans un instant.';
const today = () => new Date().toLocaleDateString('fr-CH', {day:'numeric', month:'long', hour:'2-digit', minute:'2-digit'});
async function correct(id, quiet) {
 const {q, e} = findQ(id); if (!q) return; const ans = (S.ans[id]||'').trim(), IM = window.XIMG ? XIMG.blobs('ex:' + id) : []; if (!ans && !IM.length) return;
 const max = points(e)[id] || 0;
 BUSY[id] = true; delete AIERR[id]; OPEN[id] = true; if (!quiet) rerenderQ(id);
 const prompt = `Tu es le correcteur de l'examen « Internet et réseaux » (HEC Lausanne, Prof. Mathias Humbert ; références Kurose & Ross et Newman). Tu corriges la réponse d'un étudiant (Yanis) à une question d'un ancien examen (${e.year}). Sois exigeant mais bienveillant, précis et concret, en français, en le tutoyant. Base-toi sur le CORRIGÉ DE RÉFÉRENCE ci-dessous : il a été vérifié et, s'il signale une erreur du corrigé officiel, c'est la version vérifiée qui fait foi. Accepte une formulation différente si le fond est juste. À l'examen, chaque réponse doit être justifiée par une phrase courte : signale une justification manquante. Reste dans le cours.

QUESTION (énoncé exact) :
${plain(q.q)}

BARÈME : ${max ? +max.toFixed(2) + ' point(s)' : 'non noté (hors programme)'}

CORRIGÉ DE RÉFÉRENCE :
Principe : ${plain(q.principe)}
Démarche : ${plain((q.steps||[]).join('<br>'))}
Réponse attendue : ${plain(q.answer)}
${q.official ? 'Note sur le corrigé officiel : ' + plain(q.official) + '\n' : ''}Pièges fréquents : ${plain(q.pieges)}

RÉPONSE DE L'ÉTUDIANT :
<<<
${ans || '(pas de texte)'}
>>>${IM.length ? `\n+ ${IM.length} capture(s) d'écran jointe(s) (schéma, graphe ou calcul dessiné) : elles font partie de sa réponse, lis-les et corrige-les aussi.` : ''}

Réponds UNIQUEMENT avec un objet JSON, sans texte autour, de la forme :
{"verdict":"juste" | "partiel" | "faux",
 "points": nombre entre 0 et ${max || 1} (pas de 0,25),
 "resume": "une phrase de bilan",
 "bien": ["ce qui est juste dans SA réponse", ...],
 "erreurs": [{"ecrit": "citation courte de ce qu'il a écrit (ou vide si c'est un oubli)", "probleme": "pourquoi c'est faux ou incomplet", "correction": "ce qu'il fallait écrire"}],
 "reponse_corrigee": "SA réponse réécrite correctement, comme il devrait la rendre à l'examen, en gardant sa structure quand c'est possible (calculs ligne par ligne)",
 "theorie": "la théorie expliquée en ciblant SON erreur précise : 3 à 6 phrases, avec une image ou un exemple concret",
 "a_retenir": "une règle courte à retenir pour ne plus refaire l'erreur"}
Si la réponse est entièrement juste, "erreurs" est vide et "theorie" approfondit le point clé.`;
 try {
  const r = await askJSON(prompt, IM);
  const v = ['juste','partiel','faux'].includes(r.verdict) ? r.verdict : 'partiel';
  const pt = Math.max(0, Math.min(max || 1, +r.points || 0));
  S.ai[id] = {verdict: v, points: pt, max, resume: String(r.resume||''), bien: (r.bien||[]).map(String).slice(0,8), erreurs: (r.erreurs||[]).slice(0,8).map(x=>({ecrit:String(x.ecrit||''), probleme:String(x.probleme||''), correction:String(x.correction||'')})), reponse_corrigee: String(r.reponse_corrigee||''), theorie: String(r.theorie||''), a_retenir: String(r.a_retenir||''), forAns: S.ans[id]||'', date: today()};
  touch(id);
  if (S.blanc && S.blanc.done && S.blanc.exam === e.id && max) { S.blanc.grades[id] = Math.round(pt / max * 100) / 100; pushState(); }
 } catch(err) { AIERR[id] = errMsg(err); }
 BUSY[id] = false; if (!quiet) rerenderQ(id);
}
async function explainQcm(id) {
 const {q} = findQ(id); const ch = S.qcm[id]; if (!q || ch === undefined) return;
 BUSY[id] = true; delete AIERR[id]; rerenderQ(id);
 const L = 'ABCDE';
 const prompt = `Tu es tuteur pour l'examen « Internet et réseaux » (HEC Lausanne, Prof. Humbert, Kurose & Ross). Un étudiant (Yanis) s'est trompé à ce QCM. Explique-lui, en français et en le tutoyant, pourquoi son choix était tentant et pourquoi il est faux, puis la théorie qui permet de trouver la bonne réponse.

QUESTION : ${plain(q.q)}
OPTIONS :
${q.o.map((o,j)=>`${L[j]}. ${plain(o)} — ${plain(q.why[j])}`).join('\n')}
BONNE RÉPONSE : ${L[q.a]}
SON CHOIX : ${L[ch]}
SON RAISONNEMENT : ${(S.ans[id]||'').trim() || '(non précisé)'}

Réponds UNIQUEMENT en JSON : {"pourquoi":"2 à 4 phrases sur SON erreur précise","theorie":"3 à 5 phrases de théorie ciblée, avec un exemple","a_retenir":"une règle courte"}`;
 try { const r = await askJSON(prompt); S.qai[id] = {pourquoi:String(r.pourquoi||''), theorie:String(r.theorie||''), a_retenir:String(r.a_retenir||''), date: today()}; touch(id); }
 catch(err) { AIERR[id] = errMsg(err); }
 BUSY[id] = false; rerenderQ(id);
}
async function correctAll(examId) {
 const exam = EXAMS.find(x => x.id === examId); const ids = allQs(exam).filter(q => !q.hp && q.kind !== 'qcm' && (S.ans[q.id]||'').trim()).map(q => q.id);
 const bar = $('#allst'); let k = 0;
 for (const id of ids) { k++; if (bar) bar.textContent = `Correction ${k} / ${ids.length}…`; await correct(id, true); if (AIERR[id] && /accès|page publiée/.test(AIERR[id])) break; }
 render(); const b2 = $('#allst'); if (b2) b2.textContent = ids.length ? 'Copie corrigée : vérifie les notes proposées, tu peux les changer.' : 'Aucune réponse écrite à corriger.';
}
function gradeBtns(q, pts) { const g = S.blanc.grades[q.id]; return `<span style="margin-left:auto">Ma note${g!==undefined?` : <b>${+(g*pts).toFixed(2)} / ${+pts.toFixed(2)}</b>`:''}</span>${[[1,'Juste'],[.5,'Partiel'],[0,'Faux']].map(([v,l])=>`<button class="x-btn" data-grade="${v}" data-id="${q.id}" aria-pressed="${g===v}" style="${g===v?'background:var(--ink);color:var(--bg)':''}">${l} (${+(v*pts).toFixed(2)})</button>`).join('')}`; }
function corrHTML(q) {
 let h = '<div class="corr">';
 if (q.principe) h += `<div class="box b-pr"><h5>Principe théorique : pourquoi on fait ça</h5>${q.principe}</div>`;
 if (q.widget) h += W(q.widget);
 if (q.steps && q.steps.length) h += `<div class="box b-st"><h5>Démarche</h5><ol>${q.steps.map(s=>`<li>${s}</li>`).join('')}</ol></div>`;
 h += `<div class="box b-an"><h5>Réponse</h5>${q.answer}</div>`;
 if (q.official) h += `<div class="box b-of"><h5>Attention au corrigé officiel</h5>${q.official}</div>`;
 if (q.pieges) h += `<div class="box b-pi"><h5>Pièges</h5>${q.pieges}</div>`;
 if (q.ecrire) h += `<div class="box b-ec"><h5>À écrire à l’examen</h5>${q.ecrire}</div>`;
 return h + '</div>';
}

/* ================= vues ================= */
let main = null, side = null, XR = 'e2024';
const hpToggle = () => `<label class="tog"><input type="checkbox" id="hpT" ${S.hp?'checked':''}> Afficher les questions hors programme (cours 7)</label>`;
function exerciseHTML(ex, mode, P) {
 const qs = ex.qs.filter(q => S.hp || !q.hp); if (!qs.length) return '';
 const prog = ex.qs.filter(q=>!q.hp).reduce((a,q)=>a+(P[q.id]||0),0);
 let h = `<section class="ex" id="${mode==='blanc-run'||mode==='blanc-done'?'b':''}ex-${ex.n}"><header><h3>Exercice ${ex.n} · ${ex.title}</h3><span class="pts">${ex.pts} points${prog!==ex.pts?` · ${+prog.toFixed(1)} au programme`:''}</span></header>`;
 if (ex.intro) h += `<p class="intro">${ex.intro}</p>`;
 if (ex.method && mode !== 'blanc-run') h += `<div class="method"><h4>Méthode en ${ex.method.length} étapes</h4><ol>${ex.method.map(m=>`<li>${m}</li>`).join('')}</ol></div>`;
 return h + qs.map(q => qCard(q, mode, P[q.id])).join('') + '</section>';
}
function examTotals(exam) { const P = points(exam); return {P, tot: Object.values(P).reduce((a,b)=>a+b,0)}; }
function viewExam(exam) {
 S.focus = exam.id; save();
 const {P, tot} = examTotals(exam);
 side.innerHTML = exam.exercises.map(ex => `<a href="#${exam.id}" data-jump="ex-${ex.n}">Ex. ${ex.n} · ${ex.title.split(' (')[0]}<small>${ex.pts} pts</small></a>`).join('') + hpToggle();
 main.innerHTML = `<div class="examhead"><p>${exam.date} · ${exam.dur} · ${exam.total} points au total, dont ${+tot.toFixed(1)} au programme · ${exam.rules}</p></div>` + exam.exercises.map(ex => exerciseHTML(ex, 'rev', P)).join('');
}
function viewBlanc() {
 const b = S.blanc;
 if (!b) {
  side.innerHTML = hpToggle();
  main.innerHTML = `<div class="examhead"><p>Conditions réelles : 2 heures, sans documents ni calculatrice.</p></div><p style="max-width:66ch">Choisis un examen. Les corrections sont cachées et les QCM ne sont pas corrigés pendant le chrono. Écris tes réponses directement dans les cases (elles sont enregistrées), puis clique sur <b>Rendre ma copie</b> : Claude peut corriger toute ta copie et te proposer une note, avec la correction détaillée de chaque question. Les questions du cours 7 sont retirées du barème.</p><div class="blancsel">${EXAMS.map(e=>`<button class="x-btn pri" data-blanc="${e.id}">Commencer l’examen ${e.year}<br><small style="font-weight:400">${+examTotals(e).tot.toFixed(1)} points · 2 h</small></button>`).join('')}</div>`;
  return;
 }
 const exam = EXAMS.find(e => e.id === b.exam), {P, tot} = examTotals(exam);
 side.innerHTML = exam.exercises.map(ex => `<a href="#blanc" data-jump="bex-${ex.n}">Ex. ${ex.n}<small>${ex.pts} pts</small></a>`).join('');
 if (!b.done) {
  main.innerHTML = `<div class="timer"><span class="t" id="tm">2:00:00</span><span>Examen ${exam.year} en cours</span><button class="x-btn pri" data-submit="1" style="margin-left:auto">Rendre ma copie</button><button class="x-btn" data-quit="1">Abandonner</button></div>` + exam.exercises.map(ex => exerciseHTML({...ex, qs: ex.qs.filter(q=>!q.hp)}, 'blanc-run', P)).join('') + `<div class="reveal" style="margin:30px 0"><button class="x-btn pri" data-submit="1">Rendre ma copie</button></div>`;
  tick();
 } else {
  const qs = allQs(exam).filter(q => !q.hp);
  const got = qs.reduce((a,q) => a + (q.kind==='qcm' ? (S.qcm[q.id]===q.a ? 1 : 0) : (b.grades[q.id]||0) * P[q.id]), 0);
  const graded = qs.filter(q => q.kind!=='qcm').every(q => b.grades[q.id] !== undefined);
  const note = Math.round((1 + 5*got/tot) * 4) / 4;
  main.innerHTML = `<div class="timer"><span class="t">${+got.toFixed(2)} / ${+tot.toFixed(1)}</span><span>${graded ? `Note estimée : <b>${note.toFixed(2)} / 6</b>` : 'Attribue-toi les points des questions ouvertes pour obtenir ta note.'} · temps : ${fmt(Math.min(b.end - b.start, 7200000))}</span><button class="x-btn pri" data-call="${exam.id}" style="margin-left:auto">Corriger toute ma copie avec Claude</button><button class="x-btn" data-quit="1">Nouvel examen blanc</button><span id="allst" class="x-dim" style="flex-basis:100%;font-size:14px">Claude corrige chaque réponse écrite et propose une note ; tu peux la changer avec les boutons Juste / Partiel / Faux.</span></div>` + exam.exercises.map(ex => exerciseHTML({...ex, qs: ex.qs.filter(q=>!q.hp)}, 'blanc-done', P)).join('');
 }
}
const fmt = ms => { const s = Math.max(0, Math.round(ms/1000)); return `${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`; };
let timerId = null;
function tick() { clearInterval(timerId); const up = () => { const el = $('#tm'); if (!el || !S.blanc || S.blanc.done) { clearInterval(timerId); return; } const left = 7200000 - (Date.now() - S.blanc.start); el.textContent = fmt(left); el.classList.toggle('low', left < 600000); if (left <= 0) submit(); }; up(); timerId = setInterval(up, 1000); }
function submit() { if (!S.blanc) return; S.blanc.done = true; S.blanc.end = Date.now(); save(); render(); window.scrollTo(0,0); }
function viewRevoir() {
 side.innerHTML = hpToggle();
 const list = EXAMS.flatMap(e => allQs(e).map(q => ({q, e}))).filter(({q}) => needsReview(q) && (S.hp || !q.hp));
 main.innerHTML = `<div class="examhead"><p>Les questions marquées « À revoir » et les QCM ratés. ${list.length} question${list.length>1?'s':''}.</p></div>` + (list.length ? list.map(({q,e}) => `<p class="x-dim" style="margin:26px 0 -12px;font-size:14px">Examen ${e.year} · Exercice ${q.ex.n} · ${q.ex.title}</p>` + qCard(q, 'rev', points(e)[q.id])).join('') : `<div class="empty">Rien à revoir pour l’instant. Réponds aux QCM ou marque des questions « À revoir » dans les examens : elles apparaîtront ici.</div>`);
}
function viewMethodes() {
 side.innerHTML = '<a href="#methodes" data-jump="mm">Méthodes</a><a href="#methodes" data-jump="ff">Formules</a>';
 const ms = EXAMS.flatMap(e => e.exercises.filter(x => x.method && x.chap !== 'mix').map(x => ({x, e})));
 main.innerHTML = `<div class="examhead" id="mm"><p>La fiche de la dernière heure : toutes les méthodes des anciens examens et les formules à connaître par cœur.</p></div><div class="mgrid">${ms.map(({x,e}) => `<div class="method"><h4>${x.title} · ${e.year}</h4><ol>${x.method.map(m=>`<li>${m}</li>`).join('')}</ol></div>`).join('')}</div><h3 id="ff" style="font-size:28px;margin-top:40px">Formules</h3><div class="fgrid">${Object.values(FORM).map(f => `<div class="fcard"><h6>${f.t}</h6><div class="ff">${f.f}</div><p>${f.l.map(l=>`<b>${l[0]}</b> : ${l[1]}`).join(' · ')}</p></div>`).join('')}</div>`;
}

function carnetItems() {
 return EXAMS.flatMap(e => allQs(e).map(q => ({q, e}))).filter(({q}) => (S.ans[q.id]||'').trim() || S.ai[q.id] || (S.notes[q.id]||'').trim() || S.qai[q.id] || (q.kind==='qcm' && S.qcm[q.id] !== undefined && S.qcm[q.id] !== q.a));
}
const statusOf = q => q.kind === 'qcm' ? (S.qcm[q.id] === q.a ? 'juste' : S.qcm[q.id] !== undefined ? 'faux' : 'nc') : S.ai[q.id] ? S.ai[q.id].verdict : 'nc';
let CF = 'all';
function viewCarnet() {
 side.innerHTML = ['all','faux','partiel','juste','nc'].map(k => `<a href="#carnet" data-cf="${k}" style="${CF===k?'background:var(--blue-bg);font-weight:600':''}">${({all:'Tout',faux:'Faux',partiel:'Partiel',juste:'Juste',nc:'Pas encore corrigé'})[k]}<small>${k==='all'?carnetItems().length:carnetItems().filter(({q})=>statusOf(q)===k).length}</small></a>`).join('');
 const items = carnetItems(), n = s => items.filter(({q}) => statusOf(q) === s).length;
 const shown = items.filter(({q}) => CF === 'all' || statusOf(q) === CF);
 const tot = items.length || 1;
 let h = `<div class="examhead"><p>Tout ce que tu as écrit et corrigé : tes réponses, pourquoi c’était faux, tes réponses corrigées, ta théorie personnalisée et tes notes. <span data-sync></span>.</p></div>`;
 h += `<div class="cstats"><div class="x-bar" style="height:38px">${[['juste','var(--ok)'],['partiel','var(--amb)'],['faux','var(--ko)'],['nc','#9aa0b4']].map(([k,c])=>n(k)?`<div style="width:${n(k)/tot*100}%;background:${c}">${n(k)}</div>`:'').join('') || '<div style="width:100%;background:#9aa0b4">vide</div>'}</div><p class="leg"><span><i style="background:var(--ok)"></i>juste ${n('juste')}</span><span><i style="background:var(--amb)"></i>partiel ${n('partiel')}</span><span><i style="background:var(--ko)"></i>faux ${n('faux')}</span><span><i style="background:#9aa0b4"></i>pas encore corrigé ${n('nc')}</span></p><div class="ctr"><button class="x-btn" data-copy="1">Copier mon carnet</button><span class="x-dim" id="cpst" style="font-size:14px"></span></div></div>`;
 if (!items.length) h += `<div class="empty">Ton carnet est vide. Écris une réponse dans une question d’examen (onglets 2024 et 2023, ou en examen blanc), puis clique sur « Corriger ma réponse » : la question, ta réponse et ta correction personnalisée apparaîtront ici.</div>`;
 h += shown.map(({q, e}) => {
  const st = statusOf(q), [vl, vc] = VERD[st] || ['Pas encore corrigé', ''];
  let c = `<article class="x-q" id="c-${q.id}"><div class="qh"><b>Examen ${e.year} · Ex. ${q.ex.n} · ${label(q)}</b><span class="x-chip">${CH[q.chap]||''}</span><span class="x-chip ${vc}">${vl}</span><button class="x-btn" data-goto="${e.id}|${q.id}" style="margin-left:auto;min-height:36px;padding:4px 10px;font-size:13px">Ouvrir la question</button></div>`;
  c += `<details class="enonce"><summary>Énoncé</summary>${q.q}</details><div class="corr">`;
  if (q.kind === 'qcm') {
   const ch = S.qcm[q.id];
   c += `<div class="box b-st"><h5>Mon choix</h5>${ch!==undefined?`<b class="${ch===q.a?'ok':'ko'}">${'ABCDE'[ch]}. ${q.o[ch]}</b>`:'pas répondu'}${ch!==q.a?`<br>Bonne réponse : <b class="ok">${'ABCDE'[q.a]}. ${q.o[q.a]}</b><br><span class="x-dim">${q.why[q.a]}</span>`:''}${(S.ans[q.id]||'').trim()?`<br><span class="x-dim">Mon raisonnement : ${esc(S.ans[q.id])}</span>`:''}</div>`;
   const r = S.qai[q.id]; if (r) c += `<div class="box b-ai"><h5>Pourquoi je me suis trompé</h5><p style="margin:0">${esc(r.pourquoi)}</p>${r.theorie?`<div class="aisec"><b class="bl">Théorie personnalisée</b><p class="pre" style="margin:4px 0 0">${esc(r.theorie)}</p></div>`:''}${r.a_retenir?`<div class="aisec"><b class="or">À retenir</b><p style="margin:4px 0 0">${esc(r.a_retenir)}</p></div>`:''}</div>`;
  } else {
   c += `<div class="box b-st"><h5>Ma réponse</h5><div class="pre">${esc(S.ans[q.id]||'') || '<span class="x-dim">vide</span>'}</div></div>`;
   c += S.ai[q.id] ? aiBox(q, points(e)[q.id]) : (S.ans[q.id]||'').trim() ? `<div class="reveal" style="margin:0"><button class="x-btn pri" data-correct="${q.id}" ${BUSY[q.id]?'disabled':''}>${BUSY[q.id]?'Correction en cours…':'Corriger ma réponse'}</button></div>${AIERR[q.id]?`<p class="ko">${esc(AIERR[q.id])}</p>`:''}` : '';
   c += `<details class="box b-an"><summary><b>Réponse attendue (corrigé vérifié)</b></summary><div style="margin-top:6px">${q.answer}</div></details>`;
  }
  c += notesBox(q) + '</div></article>';
  return c;
 }).join('');
 main.innerHTML = h; refreshSync();
}
function carnetText() {
 return carnetItems().map(({q, e}) => { const r = S.ai[q.id], qa = S.qai[q.id];
  let t = `■ Examen ${e.year} · Ex. ${q.ex.n} · ${label(q)} [${(VERD[statusOf(q)]||['non corrigé'])[0]}]\nÉnoncé : ${plain(q.q)}\n`;
  if (q.kind === 'qcm') t += `Mon choix : ${'ABCDE'[S.qcm[q.id]] ?? '-'} · Bonne réponse : ${'ABCDE'[q.a]}\n` + (qa ? `Pourquoi je me suis trompé : ${qa.pourquoi}\nThéorie : ${qa.theorie}\nÀ retenir : ${qa.a_retenir}\n` : '');
  else { t += `Ma réponse : ${S.ans[q.id]||''}\n`; if (r) t += `Bilan : ${r.resume}\n` + r.erreurs.map(x => `Erreur : « ${x.ecrit} » → ${x.probleme} → ${x.correction}`).join('\n') + `\nRéponse corrigée : ${r.reponse_corrigee}\nThéorie personnalisée : ${r.theorie}\nÀ retenir : ${r.a_retenir}\n`; }
  if ((S.notes[q.id]||'').trim()) t += `Mes notes : ${S.notes[q.id]}\n`;
  return t; }).join('\n');
}

/* ================= grille d’évaluation (en-tête) ================= */
function sheet() {
 const r = XR;
 const exam = EXAMS.find(e => e.id === (r==='blanc' && S.blanc ? S.blanc.exam : r)) || EXAMS.find(e => e.id === S.focus) || EXAMS[0];
 const blancDone = r==='blanc' && S.blanc && S.blanc.done, P = points(exam);
 let tot = 0, got = 0;
 $('#cells').innerHTML = exam.exercises.map(ex => {
  const qs = ex.qs.filter(q => !q.hp), max = qs.reduce((a,q)=>a+P[q.id],0);
  const v = blancDone ? qs.reduce((a,q)=>a+(q.kind==='qcm'?(S.qcm[q.id]===q.a?1:0):(S.blanc.grades[q.id]||0)*P[q.id]),0) : qs.filter(isMastered).reduce((a,q)=>a+P[q.id],0);
  tot += max; got += v;
  return `<button class="cell" data-cell="ex-${ex.n}"><b>Ex. ${ex.n}</b><span>${+v.toFixed(1)} / ${+max.toFixed(1)}</span><i style="width:${max?v/max*100:0}%"></i></button>`;
 }).join('');
 $('#sheetTot').textContent = `${+got.toFixed(1)} / ${+tot.toFixed(1)}`;
 $('#sheetTitle').textContent = `Examen ${exam.year} · réservé à l’évaluation`;
 $('#sheetSub').textContent = blancDone ? 'Points de ton examen blanc, hors cours 7.' : 'Points maîtrisés : QCM réussis + questions marquées « Je maîtrise » (hors cours 7). Clique sur un exercice pour y aller.';
}

/* ================= routeur ================= */
function render() {
 if (!main || !document.contains(main)) return;
 const r = XR;
 const exam = EXAMS.find(e => e.id === r);
 if (exam) viewExam(exam); else if (r === 'blanc') viewBlanc(); else if (r === 'revoir') viewRevoir(); else if (r === 'methodes') viewMethodes(); else if (r === 'carnet') viewCarnet(); else viewExam(EXAMS[0]);
 flush(); sheet();
}
let PENDING = null;
const HEADS = {e2024:['Examen 2024','Énoncés mot pour mot, réponse à écrire, correction personnalisée par Claude.'], e2023:['Examen 2023','Énoncés mot pour mot, réponse à écrire, correction personnalisée par Claude.'], blanc:['Examen blanc','2 heures, conditions réelles, puis correction de toute ta copie.'], revoir:['À revoir','Les questions ratées et celles que tu as marquées.'], methodes:['Méthodes et formules','La fiche de la dernière heure.'], carnet:['Mon carnet','Tes réponses, tes erreurs, tes corrections et ta théorie personnalisée.']};
function mount(container, route) {
 XR = route; const hd = document.querySelector('header.top'); if (hd) container.style.setProperty('--xtop', hd.offsetHeight + 'px');
 container.innerHTML = `<div class="xm"><div class="xm-head"><div><span class="eyebrow" style="--cc:var(--accent)">Anciens examens · janvier 2023 et 2024</span><h1>${HEADS[route][0]}</h1><p class="lede">${HEADS[route][1]} Le cours 7 est masqué (hors programme). <span data-sync></span>.</p></div><div class="sheet" aria-live="polite"><h2><span id="sheetTitle"></span><span class="x-score" id="sheetTot"></span></h2><div class="cells" id="cells"></div><p class="sub" id="sheetSub"></p></div></div><div class="xm-wrap"><aside class="x-side" id="side"></aside><div id="xmain"></div></div></div>`;
 main = container.querySelector('#xmain'); side = container.querySelector('#side');
 render(); refreshSync();
 if (PENDING) { const id = PENDING; PENDING = null; setTimeout(() => document.getElementById(id)?.scrollIntoView(), 40); }
}
window.XEXAMS = {mount, routes: Object.keys(HEADS), api: {EXAMS, FIG, points, allQs, askJSON, plain, esc, corrHTML, flush, errMsg, label, CH}};

/* ================= interactions ================= */
const rerenderQ = id => {
 if (XR === 'carnet') { const y = scrollY; render(); scrollTo(0, y); return; }
 const el = document.getElementById('q-' + id); if (!el) { render(); return; }
 const r = XR, b = S.blanc;
 const mode = r === 'blanc' ? (b && b.done ? 'blanc-done' : 'blanc-run') : 'rev';
 const exam = EXAMS.find(e => allQs(e).some(q => q.id === id)), q = allQs(exam).find(q => q.id === id);
 const tmp = document.createElement('div'); tmp.innerHTML = qCard(q, mode, points(exam)[id]); el.replaceWith(tmp.firstElementChild); flush(); sheet();
};
document.addEventListener('click', e => {
 const t = e.target.closest('.xm button, .xm a, .xm .calc'); if (!t) return;
 if (t.matches('.x-opt')) { const id = t.parentElement.dataset.q; S.qcm[id] = +t.dataset.j; pushState(); rerenderQ(id); return; }
 if (t.dataset.reset) { delete S.qcm[t.dataset.reset]; delete S.qai[t.dataset.reset]; touch(t.dataset.reset); pushState(); rerenderQ(t.dataset.reset); return; }
 if (t.dataset.open) { OPEN[t.dataset.open] = true; rerenderQ(t.dataset.open); return; }
 if (t.dataset.correct) { correct(t.dataset.correct); return; }
 if (t.dataset.qexp) { explainQcm(t.dataset.qexp); return; }
 if (t.dataset.call) { t.disabled = true; correctAll(t.dataset.call); return; }
 if (t.dataset.cf) { e.preventDefault(); CF = t.dataset.cf; render(); return; }
 if (t.dataset.goto) { const [ex, id] = t.dataset.goto.split('|'); OPEN[id] = true; PENDING = 'q-' + id; if (XR === ex && location.hash.slice(1) === ex) { render(); document.getElementById(PENDING)?.scrollIntoView(); PENDING = null; } else location.hash = ex; return; }
 if (t.dataset.copy) { const st = $('#cpst'); try { navigator.clipboard.writeText(carnetText()).then(() => { if (st) st.textContent = 'Copié dans le presse-papiers.'; }, () => { if (st) st.textContent = 'Copie refusée par le navigateur.'; }); } catch(err) { if (st) st.textContent = 'Copie impossible ici.'; } return; }
 if (t.dataset.mark) { const id = t.dataset.id; S.mark[id] = S.mark[id] === t.dataset.mark ? undefined : t.dataset.mark; pushState(); rerenderQ(id); return; }
 if (t.dataset.grade !== undefined) { S.blanc.grades[t.dataset.id] = +t.dataset.grade; pushState(); render(); return; }
 if (t.dataset.blanc) { S.blanc = {exam: t.dataset.blanc, start: Date.now(), done: false, grades: {}}; EXAMS.find(x=>x.id===t.dataset.blanc).exercises.forEach(ex=>ex.qs.forEach(q=>{ if (q.kind==='qcm') delete S.qcm[q.id]; })); save(); render(); return; }
 if (t.dataset.submit) { submit(); return; }
 if (t.dataset.quit) { S.blanc = null; pushState(); render(); return; }
 if (t.dataset.jump || t.dataset.cell) { e.preventDefault(); const id = t.dataset.jump || t.dataset.cell; const r = XR; const el = document.getElementById(id) || document.getElementById('b'+id); if (!el && t.dataset.cell && !EXAMS.some(x=>x.id===r)) { PENDING = id; location.hash = S.focus; return; } el?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); return; }
 if (t.matches('.calc') && innerWidth <= 900) { const nx = t.nextElementSibling; if (nx && nx.classList.contains('inl')) { nx.remove(); t.classList.remove('act'); } else { const d = document.createElement('div'); d.className = 'inl'; d.innerHTML = ficheHTML(t); t.after(d); t.classList.add('act'); } }
});
document.addEventListener('change', e => { if (e.target.id === 'hpT') { S.hp = e.target.checked; pushState(); render(); } });
document.addEventListener('ximg-change', e => { const k = e.detail || ''; if (!k.startsWith('ex:')) return; const id = k.slice(3); document.querySelectorAll(`[data-correct="${id}"]`).forEach(b => { if (!BUSY[id]) b.disabled = !((S.ans[id]||'').trim() || XIMG.has(k)); }); });
document.addEventListener('input', e => { const t = e.target; const id = t.dataset.ans || t.dataset.notes || t.dataset.why; if (!id) return;
 const k = t.dataset.ans ? 'ans' : t.dataset.notes ? 'notes' : 'why';
 if (k === 'why') { S.ans[id] = t.value; } else S[k][id] = t.value;
 touch(id); const st = document.querySelector(`[data-st="${id}"]`); if (st) st.textContent = 'Enregistrement…'; clearTimeout(TIMERS['st'+id]); TIMERS['st'+id] = setTimeout(() => { if (st) st.textContent = SYNC === 'compte' ? 'Enregistré sur ton compte' : 'Enregistré dans ce navigateur'; }, 1100);
 const cb = document.querySelector(`[data-correct="${id}"]`); if (cb && k === 'ans') cb.disabled = !t.value.trim(); });
const fiche = $('#fiche');
const showF = el => { if (innerWidth <= 900) return; const h = ficheHTML(el); if (!h) return; fiche.innerHTML = h; fiche.classList.add('on'); const r = el.getBoundingClientRect(), fh = fiche.offsetHeight; fiche.style.top = Math.max(12, Math.min(innerHeight - fh - 12, r.top + r.height/2 - fh/2)) + 'px'; document.querySelectorAll('.calc.act').forEach(c=>c.classList.remove('act')); el.classList.add('act'); };
const hideF = () => { fiche.classList.remove('on'); document.querySelectorAll('.calc.act').forEach(c=>c.classList.remove('act')); };
document.addEventListener('mouseover', e => { const c = e.target.closest('.calc'); if (c) showF(c); });
document.addEventListener('mouseout', e => { const c = e.target.closest('.calc'); if (c && !c.contains(e.relatedTarget)) hideF(); });
document.addEventListener('focusin', e => { const c = e.target.closest('.calc'); if (c) showF(c); });
document.addEventListener('focusout', e => { if (e.target.closest('.calc')) hideF(); });
window.addEventListener('scroll', hideF, {passive:true});

})();
