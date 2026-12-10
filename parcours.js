/* Rattrapage : pour chaque thème d'exercice, Comprendre → Vérifier (mini-exercice) → Exercice d'examen. */
(function(){
"use strict";
const KEY = 'atlas-parcours';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch(e){ return {}; } };
let ST = load();
/* 10 déc : Yanis a fait tous les exercices de calcul → modules de calcul validés (une seule fois) */
if (!ST._seed1) { ['delais','cwnd','centr','dfs','dij','kru','sub'].forEach(id => { const s = ST[id] = ST[id] || {x:{}, a:{}}; s.c = true; s.v = true; }); ST._seed1 = 1; try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch(e){} }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch(e){} };
const st = id => (ST[id] = ST[id] || {c:false, v:false, x:{}, a:{}});
/* fait automatiquement si la question a une réponse enregistrée dans « Anciens examens » (compte ou appareil) */
const exS = () => { try { return JSON.parse(localStorage.getItem('anciens-exams-reseaux-v1') || '{}'); } catch(e){ return {}; } };
function answered(q){ const E = exS(), A = Object.assign({}, E.ans||{}), K = Object.keys(A).filter(k => String(A[k]||'').trim()).concat(Object.keys(E.ai||{}), Object.keys(E.mark||{}).filter(k => E.mark[k]));
 const base = q.replace(/[a-z]$/, ''); return K.some(k => k === q || (k.startsWith(base) && /^[a-z]$/.test(k.slice(base.length)))); }
const xd = (s, q) => s.x[q] === false ? false : (!!s.x[q] || answered(q));

/* ---------- petits schémas ---------- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function graph(o){
  const {w=320, hgt=170, nodes, edges, dir=false, hl={}, col='var(--cc)'} = o;
  let s = `<svg viewBox="0 0 ${w} ${hgt}" class="pc-svg" role="img" aria-label="${esc(o.label||'Graphe')}">`;
  if (dir) s += `<defs><marker id="pa${o.mid||''}" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--ink)"/></marker></defs>`;
  edges.forEach(e => {
    const [a,b,wt,cls,off=0] = e, A = nodes[a], B = nodes[b];
    const dx = B[0]-A[0], dy = B[1]-A[1], L = Math.hypot(dx,dy), r = 15;
    const on = hl[a+b] || hl[b+a] || cls === 'hl';
    const attr = `fill="none" stroke="${on?col:'var(--ink)'}" stroke-width="${on?3.2:1.6}" ${cls==='dash'?'stroke-dasharray="5 4"':''} ${dir?`marker-end="url(#pa${o.mid||''})"`:''}`;
    if (off) { const cx = (A[0]+B[0])/2 - dy/L*off, cy = (A[1]+B[1])/2 + dx/L*off;
      const tr = (X,Y,r2) => { const vx = cx-X, vy = cy-Y, l = Math.hypot(vx,vy); return [X+vx/l*r2, Y+vy/l*r2]; };
      const p1 = tr(A[0],A[1],r), p2 = tr(B[0],B[1],r+(dir?2:0));
      s += `<path d="M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}" ${attr}/>`;
    } else {
      const x1 = A[0]+dx/L*r, y1 = A[1]+dy/L*r, x2 = B[0]-dx/L*(r+(dir?2:0)), y2 = B[1]-dy/L*(r+(dir?2:0));
      s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${attr}/>`;
    }
    if (wt != null && wt !== '') { const mx = (A[0]+B[0])/2, my = (A[1]+B[1])/2, nx = -dy/L*11, ny = dx/L*11;
      s += `<rect x="${mx+nx-10}" y="${my+ny-9}" width="20" height="17" rx="5" fill="var(--surface)" stroke="var(--line)"/><text x="${mx+nx}" y="${my+ny+4}" text-anchor="middle" font-size="12" font-weight="600" fill="var(--ink)">${wt}</text>`; }
  });
  Object.entries(nodes).forEach(([k,[x,y,lab]]) => {
    const on = hl[k];
    s += `<circle cx="${x}" cy="${y}" r="15" fill="${on?col:'var(--surface)'}" stroke="${on?col:'var(--ink)'}" stroke-width="1.8"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="13" font-weight="700" fill="${on?'#fff':'var(--ink)'}">${k}</text>`;
    if (lab) s += `<text x="${x}" y="${y+30}" text-anchor="middle" font-size="11" fill="var(--muted)">${lab}</text>`;
  });
  return s + '</svg>';
}
const fig = id => (window.XFIGS && window.XFIGS.has(id)) ? `<div class="pc-fig">${window.XFIGS.get(id)}</div>` : '';
const B = s => `<b class="pc-b">${s}</b>`, G = s => `<b class="pc-g">${s}</b>`, R = s => `<b class="pc-r">${s}</b>`, O = s => `<b class="pc-o">${s}</b>`;
const frac = (a,b) => `<span class="pc-fr"><span>${a}</span><span>${b}</span></span>`;

/* ---------- les modules ---------- */
const M = [
{id:'delais', cc:'var(--c-intro)', min:45, title:'Délais : transmission, propagation, store-and-forward', notion:'delais',
 theory:`<p>Un paquet subit deux délais qui n’ont <b>rien à voir</b> entre eux :</p>
  <ul><li>${B('Transmission')} d<sub>trans</sub> = ${frac('L','R')} : le temps pour <b>pousser tous les bits</b> du paquet sur le lien (L = taille en bits, R = débit en bit/s). Comme une file de voitures qui passe un péage.</li>
  <li>${O('Propagation')} d<sub>prop</sub> = ${frac('d','s')} : le temps pour qu’<b>un bit voyage</b> d’un bout à l’autre du lien (d = longueur, s ≈ 2·10⁸ m/s). Comme la durée du trajet en voiture.</li></ul>
  <p>${G('Store-and-forward')} : un routeur doit recevoir le paquet <b>en entier</b> avant de le renvoyer. Avec plusieurs paquets, il y a du <b>pipelining</b> : pendant que S renvoie le paquet 1, A envoie déjà le paquet 2.</p>
  <ul><li>N paquets, 2 liens de même débit : (N + 1)·L/R.</li><li>N paquets, lien lent R₁ puis lien rapide R₂ : ${B('N·L/R₁ + L/R₂')} (le lien lent impose le rythme, seul le dernier paquet paie L/R₂).</li>
  <li>${O('Circuit switching')} : pas de stockage dans S, circuit au débit du lien le plus lent → N·L/R<sub>min</sub>.</li></ul>`,
 method:['Convertis tout en bits et en bit/s (1 octet = 8 bits, 1 Mbit/s = 10⁶ bit/s).','Calcule d<sub>trans</sub> sur chaque lien.','Store-and-forward : le premier paquet paie tous les liens, puis chaque paquet suivant ajoute le temps du lien le plus lent.','Ajoute d<sub>prop</sub> seulement si l’énoncé ne dit pas de l’ignorer.'],
 figs:['delais'],
 mini:{q:`A envoie <b>3 paquets</b> de L = 2 000 bits à B en passant par le routeur S (store-and-forward). Lien 1 (A→S) : R₁ = 1 Mbit/s. Lien 2 (S→B) : R₂ = 2 Mbit/s. On ignore la propagation, sauf à la dernière question.`,
  svg:graph({w:320,hgt:90,label:'A, S, B en ligne',nodes:{A:[40,40,'émetteur'],S:[160,40,'routeur'],B:[280,40,'récepteur']},edges:[['A','S','R₁'],['S','B','R₂']]}),
  inputs:[
   {l:'d<sub>trans</sub> d’un paquet sur le lien 1', u:'ms', num:2},
   {l:'Temps total pour que les 3 paquets arrivent à B', u:'ms', num:7},
   {l:'Même chose en circuit switching', u:'ms', num:6},
   {l:'d<sub>prop</sub> d’un lien de 600 km (s = 2·10⁸ m/s)', u:'ms', num:3}],
  sol:[`Lien 1 : ${frac('2 000','10⁶')} = ${B('2 ms')}. Lien 2 : ${frac('2 000','2·10⁶')} = 1 ms.`,
   `Le lien 1 est le plus lent : le 3ᵉ paquet a fini d’arriver en S à 3 × 2 = 6 ms, puis S le renvoie en 1 ms → ${G('7 ms')}. Pas d’attente en S, car S renvoie chaque paquet (1 ms) avant que le suivant soit arrivé (2 ms).`,
   `Circuit : débit du lien le plus lent, sans stockage → 3 × 2 = ${G('6 ms')}.`,
   `${frac('600 000 m','2·10⁸ m/s')} = 0,003 s = ${G('3 ms')}.`],
  piege:'Répondre 3 × (2 + 1) = 9 ms : c’est oublier le pipelining.'},
 exam:[['e2023','23-2-4a','2023 · ex. 2.4 (a–c)','5 pts'],['e2024','24-3-1','2024 · ex. 3.1','2 pts'],['e2024','24-3-2','2024 · ex. 3.2','1 pt'],['e2024','24-3-3','2024 · ex. 3.3','1 pt'],['e2024','24-3-4','2024 · ex. 3.4','1 pt']]},

{id:'cwnd', cc:'var(--c-tr)', min:30, title:'Fenêtre de congestion : slow start, Reno et Tahoe', notion:'tahoe-reno',
 theory:`<p>cwnd = combien TCP ose envoyer par RTT. Elle suit trois règles :</p>
  <ul><li>${B('Slow start')} : tant que cwnd &lt; ssthresh, cwnd ${B('double')} à chaque RTT.</li>
  <li>${G('Congestion avoidance')} : dès que cwnd atteint ssthresh, cwnd augmente d’${G('un pas')} par RTT (+1 Ko, +1 MSS…).</li>
  <li>${R('Perte')} : nouveau ssthresh = ${R('cwnd au moment de la perte ÷ 2')}. Ensuite :
   <br>· ${O('Reno')} (3 ACK dupliqués) : cwnd = nouveau ssthresh, puis linéaire.
   <br>· ${O('Tahoe')} : cwnd repart à la ${O('fenêtre initiale')} et refait un slow start jusqu’au nouveau seuil.</li></ul>`,
 method:['Fais un tableau RTT | cwnd | phase.','Double jusqu’au seuil (sans le dépasser), puis +1 pas par RTT.','À la perte : ssthresh = cwnd/2 (la fenêtre courante, pas l’ancien seuil).','Reno repart du nouveau seuil ; Tahoe repart de la fenêtre initiale.'],
 figs:['tahoe-reno'],
 mini:{q:`cwnd initiale = <b>1 Ko</b>, ssthresh = <b>8 Ko</b>, pas = 1 Ko. RTT 0 : cwnd = 1 Ko. Les paquets envoyés au <b>RTT 5</b> sont perdus (3 ACK dupliqués).`,
  inputs:[
   {l:'cwnd au RTT 3', u:'Ko', num:8},
   {l:'cwnd au RTT 5', u:'Ko', num:10},
   {l:'Nouveau ssthresh après la perte', u:'Ko', num:5},
   {l:'Reno : cwnd au RTT 7', u:'Ko', num:6},
   {l:'Tahoe : cwnd au RTT 8', u:'Ko', num:4}],
  sol:[`Slow start : 1 → 2 → 4 → ${B('8')} (RTT 3, on atteint le seuil).`,
   `Linéaire : RTT 4 = 9, RTT 5 = ${B('10 Ko')}.`,
   `Perte avec cwnd = 10 → ssthresh = 10/2 = ${R('5 Ko')}.`,
   `Reno : RTT 6 = 5, RTT 7 = ${G('6 Ko')}.`,
   `Tahoe : RTT 6 = 1, RTT 7 = 2, RTT 8 = ${G('4 Ko')} (encore &lt; 5, donc toujours en slow start).`],
  piege:'Diviser l’ancien seuil (8/2 = 4) au lieu de la fenêtre courante (10/2 = 5).'},
 exam:[['e2024','24-2-5a','2024 · ex. 2.5 (a–d)','4 pts']]},

{id:'centr', cc:'var(--c-gr)', min:60, title:'Centralités : degré, proximité, intermédiarité', notion:'centralite',
 theory:`<ul><li>${B('Degré')} k<sub>i</sub> = nombre de voisins.</li>
  <li>${O('Proximité')} (closeness) : ℓ<sub>i</sub> = ${frac('somme des distances aux autres','n − 1')}, puis ${O('C<sub>i</sub> = 1/ℓ<sub>i</sub>')}. Plus un nœud est près de tout le monde, plus C est grand.</li>
  <li>${G('Intermédiarité')} (betweenness) : ${frac('nb de plus courts chemins qui passent par i','nb total de plus courts chemins')}. Convention de l’examen : un chemin par paire, les chemins où i est une extrémité comptent, et le total vaut ${G('n(n+1)/2')} (chemins vers soi-même compris).</li></ul>`,
 method:['Degré : compte les arêtes de chaque nœud (vérifie : somme des degrés = 2 × nb d’arêtes).','Proximité : distances par BFS, somme, divise par n − 1, inverse.','Intermédiarité : chemins où i est une extrémité (n, i–i compris) + paires de nœuds de branches différentes autour de i ; divise par n(n+1)/2.','Donne les résultats en fraction.'],
 figs:['intermediarite'],
 mini:{q:`Graphe non orienté à 5 nœuds : A–B, B–C, B–D, D–E. On s’intéresse au nœud <b>B</b>.`,
  svg:graph({w:320,hgt:150,label:'A–B, B–C, B–D, D–E',nodes:{A:[50,40],B:[140,75],C:[50,120],D:[220,75],E:[290,75]},edges:[['A','B'],['B','C'],['B','D'],['D','E']],hl:{B:1}}),
  inputs:[
   {l:'Centralité de degré de B', num:3},
   {l:'Somme des distances de B vers les autres', num:5},
   {l:'Centralité de proximité de B (fraction)', num:4/5, ph:'ex. 3/7'},
   {l:'Centralité d’intermédiarité de B (fraction)', num:2/3, ph:'ex. 3/7'}],
  sol:[`B touche A, C, D → ${B('3')}.`,
   `Distances : A = 1, C = 1, D = 1, E = 2 → somme = ${B('5')}.`,
   `ℓ<sub>B</sub> = 5/(5 − 1) = 5/4 → C<sub>B</sub> = ${O('4/5')}.`,
   `Total des chemins = 5 × 6 / 2 = 15. Par B : B en extrémité = 5 (B–A, B–C, B–D, B–E, B–B) ; à travers B : A–C, A–D, A–E, C–D, C–E = 5 (D–E ne passe pas par B). Total 10 → ${frac('10','15')} = ${G('2/3')}.`],
  piege:'Oublier les 5 chemins où B est une extrémité, alors qu’ils sont comptés dans le total n(n+1)/2.'},
 exam:[['e2024','24-4-2a','2024 · ex. 4.2 (a–c)','6 pts'],['e2023','23-7-2a','2023 · ex. 7.2 (a–d)','7 pts']]},

{id:'dfs', cc:'var(--c-gr)', min:60, title:'DFS et BFS : temps de découverte et types d’arêtes', notion:'dfs',
 theory:`<ul><li>${B('BFS')} (largeur) : file d’attente. On visite tous les voisins, puis les voisins des voisins : ${B('niveau par niveau')}.</li>
  <li>${O('DFS')} (profondeur) : pile. On plonge le plus loin possible, puis on revient. Une horloge note la ${O('découverte d')} et la ${O('fin f')} de chaque sommet.</li></ul>
  <p>Types d’arêtes u→v en DFS, selon l’état de v au moment où on regarde l’arête :</p>
  <ul><li>v jamais vu → ${G('arbre')}</li><li>v en cours (ancêtre, pas fini) → ${R('arrière')}</li><li>v fini et d(u) &lt; d(v) (descendant) → ${B('avant')}</li><li>v fini et d(u) &gt; d(v) → ${O('transversale')}</li></ul>`,
 method:['Écris la liste d’adjacence en ordre alphabétique.','DFS : avance toujours vers le premier voisin pas encore vu ; note d en arrivant et f quand tous les voisins sont traités.','Classe chaque arête au moment où tu l’examines (blanc / gris / noir).','BFS : file d’attente, note l’ordre et la distance de chaque sommet.'],
 figs:['dfs'],
 mini:{q:`Graphe <b>orienté</b>, listes d’adjacence en ordre alphabétique : A→B, A→C, A→D, B→C, B→E, C→A, D→C. On part de <b>A</b>.`,
  svg:graph({w:320,hgt:170,dir:true,mid:'d1',label:'Graphe orienté du mini-exercice',nodes:{A:[60,40],B:[170,40],C:[170,135],D:[60,135],E:[280,40]},edges:[['A','B'],['A','C','','',16],['A','D'],['B','C'],['B','E'],['C','A','','',16],['D','C']]}),
  inputs:[
   {l:'Ordre de découverte du DFS', txt:['abced'], ph:'ex. ADBCE'},
   {l:'Temps d/f de E', txt:['5/6'], ph:'ex. 3/8'},
   {l:'Type de l’arête C→A', sel:['arbre','arrière','avant','transversale'], a:'arrière'},
   {l:'Type de l’arête A→C', sel:['arbre','arrière','avant','transversale'], a:'avant'},
   {l:'Type de l’arête D→C', sel:['arbre','arrière','avant','transversale'], a:'transversale'},
   {l:'Ordre de visite du BFS', txt:['abcde'], ph:'ex. ADBCE'}],
  sol:[`DFS : A (1) → B (2) → C (3). C→A : A est en cours → ${R('arrière')}. C fini (4).`,
   `Retour à B → E (5), fini (6). B fini (7). Ordre : ${B('A B C E D')}, donc E = ${B('5/6')}.`,
   `Retour à A : A→C, C est déjà fini et d(A) = 1 &lt; d(C) = 3 → ${B('avant')}. A→D : D (8).`,
   `D→C : C est fini et d(D) = 8 &gt; d(C) = 3 → ${O('transversale')}. D fini (9), A fini (10).`,
   `BFS : A, puis ses voisins B, C, D, puis E (voisin de B) → ${G('A B C D E')}.`],
  piege:'Classer A→C en arbre : C a déjà été découvert par B, donc ce n’est plus une arête d’arbre.'},
 exam:[['e2024','24-5-1','2024 · ex. 5.1','1 pt'],['e2024','24-5-2','2024 · ex. 5.2 (DFS)','3,5 pts'],['e2024','24-5-3','2024 · ex. 5.3 (BFS)','3,5 pts'],['e2023','23-7-3','2023 · ex. 7.3 (DFS)','3 pts']]},

{id:'dij', cc:'var(--c-net)', min:40, title:'Dijkstra : plus courts chemins', notion:'dijkstra',
 theory:`<p>Dijkstra calcule le chemin le moins coûteux d’une source vers tous les nœuds.</p>
  <ol><li>Source à 0, tous les autres à ∞.</li><li>On ${B('fixe')} le nœud non fixé de plus petite distance.</li><li>On ${O('relâche')} ses voisins : si dist(u) + coût(u,v) &lt; dist(v), on met à jour dist(v) et le prédécesseur.</li><li>On recommence jusqu’à ce que tout soit fixé.</li></ol>
  <p>À l’examen, on attend le ${G('tableau')} : une ligne par étape, une colonne « D(v), p(v) » par nœud.</p>`,
 method:['Prépare le tableau : étape | N′ (fixés) | D(v),p(v) pour chaque nœud.','À chaque ligne, entoure la plus petite distance non fixée et ajoute ce nœud à N′.','Mets à jour uniquement les voisins du nœud fixé.','À la fin, remonte les prédécesseurs pour écrire les chemins.'],
 figs:['dijkstra'],
 mini:{q:`Graphe non orienté : S–A 4, S–B 1, B–A 2, A–C 1, B–C 5. Source <b>S</b>.`,
  svg:graph({w:320,hgt:160,label:'Graphe pondéré',nodes:{S:[45,85],A:[165,30],B:[165,135],C:[280,85]},edges:[['S','A',4],['S','B',1],['B','A',2],['A','C',1],['B','C',5]]}),
  inputs:[
   {l:'Ordre dans lequel les nœuds sont fixés', txt:['sbac'], ph:'ex. SACB'},
   {l:'Distance de S à A', num:3},
   {l:'Distance de S à C', num:4},
   {l:'Chemin de S à C', txt:['sbac','s-b-a-c'], ph:'ex. S-A-C'}],
  sol:[`Départ : S = 0. On fixe S → A = 4 (via S), B = 1 (via S).`,
   `On fixe ${B('B')} (1) → A = min(4, 1 + 2) = ${O('3 via B')}, C = 1 + 5 = 6 via B.`,
   `On fixe ${B('A')} (3) → C = min(6, 3 + 1) = ${O('4 via A')}.`,
   `On fixe C (4). Ordre : ${B('S, B, A, C')}. Chemin vers C : ${G('S → B → A → C')} (coût 4).`],
  piege:'Garder A = 4 (lien direct) : le détour par B coûte moins cher.'},
 exam:[['e2023','23-5-1','2023 · ex. 5.1','4 pts'],['e2024','24-6-5','2024 · ex. 6.5','4 pts']]},

{id:'kru', cc:'var(--c-gr)', min:20, title:'Kruskal : arbre couvrant de poids minimal',
 theory:`<p>Kruskal construit l’arbre qui relie ${B('tous')} les nœuds pour le plus petit poids total.</p>
  <ol><li>Trie toutes les arêtes par poids croissant.</li><li>Prends-les dans l’ordre : on ${G('ajoute')} l’arête si elle ne crée ${G('pas de cycle')}, sinon on la ${R('rejette')}.</li><li>On s’arrête à n − 1 arêtes.</li></ol>
  <p>${O('Piège')} : Kruskal ne dépend ${O('d’aucun point de départ')} (c’est Prim qui part d’un nœud). « En partant du garage » ne change rien.</p>`,
 method:['Liste les arêtes triées par poids.','Pour chacune : les deux extrémités sont-elles déjà reliées ? Oui → rejet ; non → ajout.','Écris les poids dans l’ordre d’ajout.','Vérifie : n − 1 arêtes.'],
 figs:[],
 mini:{q:`Même graphe que pour Dijkstra : S–A 4, S–B 1, B–A 2, A–C 1, B–C 5.`,
  svg:graph({w:320,hgt:160,label:'Arbre couvrant minimal',nodes:{S:[45,85],A:[165,30],B:[165,135],C:[280,85]},edges:[['S','A',4,'dash'],['S','B',1,'hl'],['B','A',2,'hl'],['A','C',1,'hl'],['B','C',5,'dash']]}),
  hideSvg:true,
  inputs:[
   {l:'Poids des arêtes dans l’ordre d’ajout', txt:['1,1,2','112'], ph:'ex. 1, 2, 4'},
   {l:'Première arête rejetée', txt:['s-a','a-s','sa','as'], ph:'ex. B-C'},
   {l:'Poids total de l’arbre', num:4}],
  sol:[`Tri : S–B 1, A–C 1, B–A 2, S–A 4, B–C 5.`,
   `On ajoute S–B (1), A–C (1), B–A (2) → ${G('1, 1, 2')}. Les 4 nœuds sont reliés (3 arêtes = n − 1).`,
   `S–A (4) : S et A sont déjà reliés par S–B–A → ${R('rejet')} (cycle). B–C (5) aussi.`,
   `Total : 1 + 1 + 2 = ${B('4')}.`],
  piege:'Faire Dijkstra à la place : Kruskal ne cherche pas des chemins depuis une source.'},
 exam:[['e2023','23-7-4','2023 · ex. 7.4','1 pt'],['e2024','24-6-6','2024 · ex. 6.6','1 pt']]},

{id:'sub', cc:'var(--c-net)', min:30, title:'Sous-réseaux et préfixes IP', notion:'sous-reseau',
 theory:`<p>Un préfixe /x fixe les x premiers bits. Il reste ${B('32 − x bits')} pour les hôtes, soit ${B('2<sup>32−x</sup> adresses')}.</p>
  <ul><li>/24 → 256 · /25 → 128 · /26 → 64 · /27 → 32 · /23 → 512.</li>
  <li>Besoin de k interfaces → ${O('puissance de 2 supérieure ou égale')} → préfixe.</li>
  <li>${G('Alignement')} : un bloc de taille 2ᵐ doit commencer à un multiple de 2ᵐ. On place donc les sous-réseaux ${G('du plus grand au plus petit')}.</li></ul>`,
 method:['Taille du bloc de départ : 2<sup>32−x</sup> adresses, de … à ….','Pour chaque sous-réseau : besoin → puissance de 2 → préfixe.','Place-les du plus grand au plus petit, chacun juste après le précédent.','Écris chaque réponse sous la forme a.b.c.d/x.'],
 figs:['sous-reseau'],
 mini:{q:`Bloc de départ : <b>10.0.4.0/23</b>. Sous-réseau A : 100 interfaces. B : 200 interfaces. C : 30 interfaces.`,
  inputs:[
   {l:'Préfixe de B (juste le /x)', txt:['/24','24'], ph:'ex. /26'},
   {l:'Préfixe de A (juste le /x)', txt:['/25','25'], ph:'ex. /26'},
   {l:'Sous-réseau de A (adresse/x)', txt:['10.0.5.0/25'], ph:'ex. 10.0.4.0/26'},
   {l:'Sous-réseau de C (adresse/x)', txt:['10.0.5.128/27'], ph:'ex. 10.0.4.0/26'}],
  sol:[`/23 → 2⁹ = 512 adresses : 10.0.4.0 à 10.0.5.255.`,
   `B : 200 → 256 = 2⁸ → ${B('/24')}. A : 100 → 128 = 2⁷ → ${B('/25')}. C : 30 → 32 = 2⁵ → /27.`,
   `Le plus grand d’abord : B = 10.0.4.0/24 (4.0 à 4.255). A juste après : ${G('10.0.5.0/25')} (5.0 à 5.127).`,
   `C ensuite : ${G('10.0.5.128/27')} (5.128 à 5.159). Il reste de la place après.`],
  piege:'Placer A (128) avant B (256) : B ne serait plus aligné sur un multiple de 256.'},
 exam:[['e2023','23-5-2','2023 · ex. 5.2','3 pts']]},

{id:'cks', cc:'var(--c-tr)', min:15, title:'Checksum UDP (complément à 1)', notion:'checksum',
 theory:`<p>La checksum sert à ${B('détecter les erreurs')} de bits. Calcul en 3 temps sur des mots de 8 bits (16 à l’examen réel, même logique) :</p>
  <ul><li>${B('1. Additionne')} les mots en binaire.</li>
  <li>${O('2. Wraparound')} : s’il sort une ${O('retenue')} à gauche (9ᵉ bit), tu l’enlèves et tu ${O('ajoutes 1 à droite')}.</li>
  <li>${G('3. Inverse')} chaque bit (complément à 1) → c’est la ${G('checksum')}.</li></ul>
  <p>Vérif du destinataire : somme + checksum = ${G('11111111')}. Un seul 0 → erreur détectée.</p>`,
 method:['Pose l’addition bit par bit, de droite à gauche (1+1 = 0 retenue 1 ; 1+1+1 = 1 retenue 1).','Retenue finale ? Enlève-la et ajoute 1 au résultat.','Inverse tous les bits.','Vérifie : somme + checksum doit donner que des 1.'],
 figs:['checksum'],
 mini:{q:`Payload : <b>10110101</b> et <b>01101100</b>. Trouve la checksum.`,
  inputs:[
   {l:'Somme brute (9 bits, avec la retenue)', txt:['100100001'], ph:'ex. 1xxxxxxxx'},
   {l:'Somme après wraparound (8 bits)', txt:['00100010'], ph:'8 bits'},
   {l:'Checksum (8 bits)', txt:['11011101'], ph:'8 bits'}],
  sol:[`10110101 (181) + 01101100 (108) = ${B('100100001')} (289) → 9 bits, une retenue sort.`,
   `Wraparound : 00100001 + 1 = ${O('00100010')}.`,
   `On inverse chaque bit : ${G('11011101')}.`,
   `Vérif : 00100010 + 11011101 = 11111111 ✓`],
  piege:'Oublier le wraparound, ou rendre la somme sans l’inverser.'},
 exam:[['e2023','23-4-1','2023 · ex. 4.1','2 pts'],['e2024','24-2-3','2024 · ex. 2.3','1,5 pt']]},

{id:'seq', cc:'var(--c-tr)', min:30, title:'Numéros seq / ack TCP', notion:'seq-ack',
 theory:`<p>TCP numérote des ${B('octets')}, pas des paquets.</p>
  <ul><li>${B('Seq')} = numéro du ${B('premier octet')} que j’envoie.</li>
  <li>${G('Ack')} = numéro du ${G('prochain octet que j’attends')} de l’autre = son Seq + ce qu’il m’a envoyé.</li>
  <li>${O('SYN et FIN comptent pour 1')} (comme 1 octet fantôme). Un ACK seul sans données compte pour ${R('0')}.</li>
  <li>Une ${O('retransmission')} est une copie identique (mêmes Seq / Ack).</li></ul>
  <p>Règle magique : ${G('mon prochain Seq = le dernier Ack que l’autre m’a envoyé')}.</p>`,
 method:['Écris les 2 colonnes Client / Serveur et une ligne par segment.','Pour chaque segment : Seq = dernier Ack reçu de l’autre (ou ISN au début).','Ack = Seq de l’autre + ses octets (+1 si SYN ou FIN).','Nomme chaque étape (demande de connexion, requête, réponse, fermeture…).'],
 figs:['tcp-segment','seq-ack','handshake'],
 mini:{q:`SYN client : Seq = 40, Ack = 0. Le serveur choisit Seq = 70. Puis le client envoie 30 octets, le serveur répond avec 200 octets, le client acquitte en fermant (FIN), le serveur ferme à son tour.`,
  inputs:[
   {l:'Ack du SYN+ACK du serveur', num:41},
   {l:'Ack de la réponse du serveur (200 octets)', num:71},
   {l:'Seq du FIN du client', num:71},
   {l:'Ack du FIN du client', num:271},
   {l:'Ack du dernier ACK du client (après le FIN du serveur)', num:272}],
  sol:[`SYN+ACK : Seq = 70, Ack = 40 + 1 = ${G('41')} (le SYN compte pour 1).`,
   `ACK client : Seq = 41, Ack = 71. Requête 30 octets : Seq = 41, Ack = 71 (l’ACK seul n’a rien consommé).`,
   `Réponse serveur : Seq = 71, Ack = 41 + 30 = ${G('71')}.`,
   `FIN client : Seq = ${B('71')}, Ack = 71 + 200 = ${G('271')}. FIN serveur : Seq = 271, Ack = 71 + 1 = 72.`,
   `Dernier ACK client : Seq = 72, Ack = 271 + 1 = ${G('272')}.`],
  piege:'Faire +1 pour un ACK sans données, ou oublier le +1 du SYN / FIN.'},
 exam:[['e2023','23-4-2','2023 · ex. 4.2','5 pts'],['e2024','24-2-6','2024 · ex. 2.6','4,5 pts']]},

{id:'adj', cc:'var(--c-gr)', min:20, title:'Liste et matrice d’adjacence', notion:'matrice-adjacence',
 theory:`<ul><li>${B('Liste d’adjacence')} : pour chaque nœud, la liste de ses voisins. 2 : {1, 3} veut dire 2 est relié à 1 et à 3.</li>
  <li>${B('Matrice')} : case (i, j) = ${G('1')} si i et j sont reliés, ${R('0')} sinon. Dans un graphe ${B('pondéré')}, la case contient le ${B('poids')} (∞ = pas d’arête).</li>
  <li>${O('Matrice symétrique')} (A<sub>ij</sub> = A<sub>ji</sub>) → le graphe ${O('peut être non orienté')}.</li>
  <li>${B('Degré')} d’un nœud = nombre de 1 sur sa ligne. ${B('Nombre d’arêtes')} (non orienté) = somme des degrés ÷ 2.</li>
  <li>Avantage de la liste : ${G('prend moins de place')} quand le graphe a peu d’arêtes (pas de stockage des 0).</li></ul>`,
 method:['Liste → matrice : pour chaque ligne i, mets 1 dans les colonnes de ses voisins.','Matrice → graphe : lis la moitié au-dessus de la diagonale, chaque case non nulle (≠ ∞) = une arête.','Teste la symétrie pour orienté / non orienté.'],
 figs:['matrice-adjacence','liste-adjacence'],
 mini:{q:`Liste d’adjacence : 1 : {2, 3} · 2 : {1, 3, 4} · 3 : {1, 2} · 4 : {2}.`,
  inputs:[
   {l:'Ligne 2 de la matrice (4 chiffres)', txt:['1011'], ph:'ex. 0 1 0 0'},
   {l:'Degré du nœud 2', num:3},
   {l:'Nombre d’arêtes', num:4},
   {l:'La matrice est-elle symétrique ?', sel:['Oui','Non'], a:'Oui'}],
  sol:[`Ligne 2 : voisins 1, 3, 4 → ${G('1 0 1 1')} (0 sur la diagonale, pas de boucle).`,
   `Degré de 2 = nombre de 1 = ${B('3')}.`,
   `Degrés : 2 + 3 + 2 + 1 = 8 → 8 ÷ 2 = ${B('4')} arêtes (1–2, 1–3, 2–3, 2–4).`,
   `Chaque voisin apparaît des deux côtés → ${O('symétrique')} → non orienté.`],
  piege:'Compter chaque arête deux fois (oublier le ÷ 2).'},
 exam:[['e2024','24-4-1a','2024 · ex. 4.1 (a–c)','4 pts'],['e2023','23-7-1','2023 · ex. 7.1','2 pts']]},
];
/* ---------- Théorie : chapitres 1 à 6 ---------- */
const SEL = (l, opts, a) => ({l, sel:opts, a});
M.forEach(m => m.grp = 'Exercices de calcul');
const T = [
{id:'t-intro', grp:'Ch. 1 · Introduction', cc:'var(--c-intro)', min:20, title:'Internet, Web, couches et qui gère quoi', notion:'modele-internet',
 theory:`<ul><li>${B('Internet')} : les nœuds sont des ${B('machines')} (hôtes, routeurs, serveurs), les liens sont ${B('physiques')} (câble, fibre, WiFi).</li>
  <li>${G('Web')} : les nœuds sont des ${G('pages web')}, les liens sont des ${G('hyperliens')}. Le Web est une application qui tourne sur Internet.</li></ul>
  <p>Les ${O('5 couches')} du modèle Internet, de haut en bas : ${O('Application')} (HTTP, DNS, SMTP, FTP) → ${O('Transport')} (TCP, UDP) → ${O('Réseau')} (IP) → ${O('Liaison')} (Ethernet, WiFi) → ${O('Physique')}. Moyen mnémo : « ${B('A')}vant ${B('T')}out, ${B('R')}este ${B('L')}ibre ${B('P')}artout ».</p>
  <ul><li>${R('ICANN')} : attribue les ${R('adresses IP')} et les ${R('noms de domaine de haut niveau')}.</li>
  <li>${B('RFC')} (Request for Comments) : document numéroté publié par l’${B('IETF')} qui décrit une norme d’Internet. Catégories : ${B('standard track')}, ${B('best current practice')} (aussi informational, experimental, historic).</li></ul>`,
 method:['Internet = machines + câbles ; Web = pages + hyperliens.','Couches de haut en bas : A, T, R, L, P.','ICANN = adresses et noms ; IETF = RFC.'],
 figs:['web-vs-internet','modele-internet'],
 mini:{q:'Réponds sans regarder au-dessus.', inputs:[
   SEL('Sur le Web, les nœuds sont…',['des routeurs','des pages web','des câbles'],'des pages web'),
   SEL('La couche juste en dessous d’Application',['Réseau','Transport','Liaison'],'Transport'),
   SEL('UDP fait partie de la couche…',['Application','Transport','Réseau'],'Transport'),
   SEL('Qui attribue les noms de domaine de haut niveau ?',['IETF','ICANN','W3C'],'ICANN'),
   SEL('Qui publie les RFC ?',['ICANN','IETF','ISO'],'IETF')],
  sol:[`Web : pages + hyperliens ; Internet : machines + liens physiques.`,`Application → ${O('Transport')} → Réseau → Liaison → Physique. UDP et TCP sont en Transport.`,`${R('ICANN')} : adresses IP et noms de domaine. ${B('IETF')} : RFC.`],
  piege:'Mettre HTTP ou UDP dans la mauvaise couche : HTTP = application, UDP/TCP = transport.'},
 exam:[['e2023','23-2-1','2023 · ex. 2.1','2 pts'],['e2023','23-2-2','2023 · ex. 2.2 (RFC)','2 pts'],['e2023','23-1-1','2023 · QCM 1 (ICANN)','QCM'],['e2024','24-1-1','2024 · QCM 1 (couches)','QCM'],['e2023','23-1-4','2023 · QCM 4','QCM']]},

{id:'t-switch', grp:'Ch. 1 · Introduction', cc:'var(--c-intro)', min:15, title:'Packet ou circuit switching, et les 4 délais', notion:'packet-vs-circuit',
 theory:`<ul><li>${B('Packet switching')} : les données sont découpées en paquets ; ${B('plusieurs utilisateurs partagent le même lien en même temps')}, à la demande. Rien n’est réservé : il peut y avoir file d’attente et perte, mais c’est efficace.</li>
  <li>${O('Circuit switching')} : des ressources sont ${O('réservées de bout en bout')} pendant toute la communication. ${G('Avantage')} : performance ${G('garantie et constante')}. ${R('Désavantage')} : ressources ${R('gaspillées')} quand personne ne parle.</li></ul>
  <p>Les 4 délais dans un routeur :</p><ul><li>${B('Traitement')} d<sub>proc</sub> : vérifier les erreurs, choisir le lien de sortie (&lt; 1 ms).</li><li>${O('File d’attente')} d<sub>queue</sub> : attendre dans le buffer, dépend de la ${O('congestion')}.</li><li>${G('Transmission')} L/R : dépend de la ${G('taille du paquet et du débit')}.</li><li>${R('Propagation')} d/s : dépend de la ${R('longueur du lien')}.</li></ul>`,
 method:['Partage à la demande = packet ; réservation = circuit.','Associe chaque délai à ce dont il dépend : congestion, taille/débit, distance.'],
 figs:['packet-vs-circuit','delais'],
 mini:{q:'À quoi correspond chaque phrase ?', inputs:[
   SEL('Plusieurs utilisateurs utilisent le même lien en même temps',['packet switching','circuit switching'],'packet switching'),
   SEL('Performance garantie mais ressources gaspillées',['packet switching','circuit switching'],'circuit switching'),
   SEL('Le délai qui dépend de la longueur du lien',['transmission','propagation','file d’attente','traitement'],'propagation'),
   SEL('Le délai qui dépend de la congestion du routeur',['transmission','propagation','file d’attente','traitement'],'file d’attente'),
   SEL('Le délai qui dépend de la taille du paquet et du débit',['transmission','propagation','file d’attente','traitement'],'transmission')],
  sol:[`Partage à la demande → ${B('packet')}. Réservation, garantie, gaspillage → ${O('circuit')}.`,`Longueur → ${R('propagation')} ; congestion → ${O('file d’attente')} ; L et R → ${G('transmission')}.`],
  piege:'Confondre transmission (taille/débit) et propagation (distance).'},
 exam:[['e2023','23-1-2','2023 · QCM 2','QCM'],['e2023','23-1-3','2023 · QCM 3','QCM'],['e2024','24-3-3','2024 · ex. 3.3','1 pt'],['e2024','24-3-4','2024 · ex. 3.4','1 pt']]},

{id:'t-http', grp:'Ch. 2 · Application', cc:'var(--c-app)', min:20, title:'HTTP, web cache et requête à la main', notion:'http',
 theory:`<ul><li>HTTP est ${B('client-serveur')} (pas peer-to-peer) et utilise ${B('TCP')} (port 80 ; HTTPS = port 443 avec TLS).</li>
  <li>HTTP est ${O('stateless')} : le serveur ne garde aucune information sur les requêtes passées (d’où les cookies).</li>
  <li>${G('Non persistant')} : 2 RTT par objet (1 pour ouvrir TCP, 1 pour la requête/réponse) + transmission. ${G('Persistant')} : la connexion reste ouverte, puis 1 RTT par objet.</li>
  <li>${R('Web cache')} (proxy) : répond ${R('sans passer par le serveur d’origine')} → plus rapide, moins de trafic.</li></ul>
  <p>Requête à la main dans le terminal :</p><pre>telnet www.mit.edu 80
GET / HTTP/1.0
Host: www.mit.edu
(ligne vide)</pre>`,
 method:['telnet + nom du serveur + port 80.','Puis la ligne GET, l’en-tête Host, et une ligne vide.'],
 figs:['http-requete','cache-web'],
 mini:{q:'HTTP en 6 questions.', inputs:[
   SEL('HTTP utilise quel protocole de transport ?',['UDP','TCP'],'TCP'),
   SEL('HTTP est…',['stateless (sans état)','stateful (avec état)'],'stateless (sans état)'),
   SEL('Architecture de HTTP',['client-serveur','peer-to-peer'],'client-serveur'),
   {l:'Commande pour ouvrir la connexion vers www.mit.edu', txt:['telnet www.mit.edu 80'], ph:'ex. commande site port'},
   {l:'HTTP non persistant : RTT par objet (sans la transmission)', num:2},
   SEL('Un web cache sert à…',['répondre sans passer par le serveur d’origine','traquer les utilisateurs','traduire les noms en adresses IP'],'répondre sans passer par le serveur d’origine')],
  sol:[`Client-serveur, sur ${B('TCP')}, ${O('stateless')}.`,`${B('telnet www.mit.edu 80')}, puis GET / HTTP/1.0, Host, ligne vide.`,`Non persistant : ${G('2 RTT')} par objet. Cache : ${R('pas besoin du serveur d’origine')}.`],
  piege:'Dire que HTTP est P2P ou qu’il utilise UDP.'},
 exam:[['e2023','23-2-3','2023 · ex. 2.3 (terminal)','2 pts'],['e2023','23-1-5','2023 · QCM 5 (cache)','QCM'],['e2024','24-1-3','2024 · QCM 3 (HTTP)','QCM']]},

{id:'t-dns', grp:'Ch. 2 · Application', cc:'var(--c-app)', min:20, title:'DNS : d’un nom à une adresse IP', notion:'dns-resolution',
 theory:`<p>Le DNS ${B('traduit les noms d’hôte en adresses IP')}. C’est une base ${B('distribuée et hiérarchique')} (pas centralisée), en couche ${B('application')}, sur UDP (port 53).</p>
  <ol><li>Le navigateur demande au ${O('DNS local')} (celui de l’ISP ou de l’université).</li><li>Le DNS local demande à un serveur ${G('racine')} → qui renvoie vers le ${G('TLD .ch')}.</li><li>Le TLD .ch renvoie vers le ${G('serveur autoritaire')} de comparer.ch.</li><li>L’${R('autoritaire')} donne l’adresse IP, qui redescend jusqu’au navigateur.</li></ol>
  <p>Chaque serveur garde les réponses en ${B('cache')} un moment. Le responsable d’un domaine gère son serveur autoritaire : il crée ses ${O('sous-domaines lui-même')}, sans demander à personne.</p>`,
 method:['Navigateur → DNS local → racine → TLD → autoritaire, puis la réponse redescend.','Si un serveur a la réponse en cache, il répond tout de suite.'],
 figs:['dns-hierarchie','dns-resolution'],
 mini:{q:'Résolution de www.comparer.ch.', inputs:[
   SEL('Premier serveur contacté par le DNS local (rien en cache)',['racine','TLD .ch','autoritaire de comparer.ch'],'racine'),
   SEL('Qui connaît l’adresse IP finale ?',['racine','TLD .ch','autoritaire de comparer.ch'],'autoritaire de comparer.ch'),
   SEL('Le DNS est…',['centralisé','distribué et hiérarchique'],'distribué et hiérarchique'),
   SEL('Couche du DNS',['application','transport','réseau'],'application'),
   SEL('Pour créer tech.comparer.ch, tu dois demander à…',['l’ICANN','le TLD .ch','personne'],'personne')],
  sol:[`Ordre : ${O('local')} → ${G('racine')} → ${G('TLD .ch')} → ${R('autoritaire')}.`,`Base ${B('distribuée et hiérarchique')}, couche application.`,`Tu gères l’autoritaire de comparer.ch, donc ${O('personne')} à prévenir.`],
  piege:'Croire que le DNS est une grosse base centralisée, ou qu’il est en couche réseau.'},
 exam:[['e2023','23-3-1a','2023 · ex. 3.1 (a–b)','3 pts'],['e2024','24-1-2','2024 · QCM 2 (DNS)','QCM']]},

{id:'t-cookies', grp:'Ch. 2 · Application', cc:'var(--c-app)', min:15, title:'Cookies internes et cookies tiers', notion:'cookies',
 theory:`<p>HTTP est ${O('stateless')}. Le ${B('cookie')} est un petit identifiant que le navigateur garde et renvoie à chaque requête : le site se « souvient » de toi.</p>
  <ul><li>Le serveur le crée avec l’en-tête ${B('Set-Cookie')} ; le navigateur le renvoie avec l’en-tête ${B('Cookie')}.</li>
  <li>${G('Interne')} (first-party) : déposé par ${G('le site que tu visites')}, pour lui. Ex. : session de login, panier, langue, code postal.</li>
  <li>${R('Tiers')} (third-party) : déposé par ${R('un autre domaine')} (pub, tracker) présent dans la page. Il ${R('te suit sur plusieurs sites')} → publicité ciblée.</li></ul>
  <p>Les cookies ${R('ne protègent pas')} la vie privée.</p>`,
 method:['Qui dépose le cookie : le site visité (interne) ou un autre domaine (tiers) ?','Cookies = solution au fait que HTTP est stateless.'],
 figs:['cookies','cookies-tiers'],
 mini:{q:'Interne ou tiers ?', inputs:[
   SEL('Panier d’achat gardé par amazon.ch sur amazon.ch',['interne','tiers'],'interne'),
   SEL('Une pub qui te suit de site en site',['interne','tiers'],'tiers'),
   SEL('Code postal stocké par ton site pour afficher les magasins proches',['interne','tiers'],'interne'),
   SEL('Propriété de HTTP compensée par les cookies',['stateless','persistant','chiffré'],'stateless'),
   {l:'En-tête que le serveur envoie pour créer un cookie', txt:['set-cookie','setcookie'], ph:'ex. Accept-Language'}],
  sol:[`Déposé par le site visité → ${G('interne')} (panier, code postal). Déposé par un autre domaine qui te suit → ${R('tiers')}.`,`Ils compensent le fait que HTTP est ${O('stateless')}. Création : ${B('Set-Cookie')}.`],
  piege:'Classer le code postal en tiers : c’est ton site qui le dépose pour lui-même.'},
 exam:[['e2023','23-3-2a','2023 · ex. 3.2 (a–d)','6 pts'],['e2023','23-1-6','2023 · QCM 6','QCM']]},

{id:'t-udp', grp:'Ch. 3 · Transport', cc:'var(--c-tr)', min:25, title:'Multiplexing, UDP et checksum', notion:'checksum',
 theory:`<ul><li>${B('Multiplexing')} (chez l’expéditeur) : rassembler les données de plusieurs sockets, ajouter l’en-tête transport (${B('ports')}) et tout envoyer sur le même canal.</li>
  <li>${B('Demultiplexing')} (chez le destinataire) : lire le ${B('port')} pour livrer chaque segment à la bonne socket.</li>
  <li>${O('UDP')} : minimaliste, ${O('best effort')}, sans connexion, sans contrôle de congestion ; mais il a une checksum.</li></ul>
  <p>${G('Checksum')} : 1) additionne les mots en binaire ; 2) si une retenue dépasse à gauche, ${G('rajoute-la à droite')} (wraparound) ; 3) ${G('inverse tous les bits')}. Les ${B('deux')} la calculent : l’expéditeur pour la mettre dans l’en-tête, le destinataire pour vérifier (somme + checksum = que des 1).</p>`,
 method:['Additionne colonne par colonne depuis la droite.','Retenue qui sort → +1 à droite.','Inverse : 0 ↔ 1.'],
 figs:['multiplexing','checksum'],
 mini:{q:`Payload de deux mots de 8 bits : <b>11110000</b> et <b>00011111</b>.`, inputs:[
   {l:'Somme après wraparound (8 bits)', txt:['00010000'], ph:'ex. 01011010'},
   {l:'Checksum', txt:['11101111'], ph:'ex. 10100101'},
   SEL('UDP est…',['best effort et sans connexion','fiable et avec connexion'],'best effort et sans connexion'),
   SEL('Qui calcule la checksum ?',['l’expéditeur seulement','le destinataire seulement','les deux'],'les deux')],
  sol:[`11110000 + 00011111 = ${R('1')} 00001111 : une retenue dépasse.`,`Wraparound : 00001111 + 1 = ${B('00010000')}.`,`Inversion : ${G('11101111')}. Vérif : 00010000 + 11101111 = 11111111 ✓.`],
  piege:'Oublier de rajouter la retenue à droite, ou oublier d’inverser à la fin.'},
 exam:[['e2023','23-4-1','2023 · ex. 4.1 (checksum)','2 pts'],['e2024','24-2-3','2024 · ex. 2.3 (checksum)','1,5 pt'],['e2024','24-2-1','2024 · ex. 2.1 (multiplexing)','2 pts'],['e2024','24-2-2','2024 · ex. 2.2','1 pt'],['e2024','24-1-4','2024 · QCM 4 (UDP)','QCM']]},

{id:'t-tcp', grp:'Ch. 3 · Transport', cc:'var(--c-tr)', min:40, title:'TCP : fiabilité, en-tête et Seq/ACK', notion:'seq-ack',
 theory:`<p>Transfert fiable = ${B('checksum + numéros de séquence + ACKs + retransmissions + timer')} (pas de chiffrement).</p>
  <p>En-tête TCP : port source, port destination, ${O('numéro de séquence')}, ${O('numéro d’ACK')}, flags (SYN, ACK, FIN), receive window, checksum, longueur d’en-tête.</p>
  <ul><li>${O('Seq')} = numéro du ${O('premier octet')} du segment.</li><li>${G('ACK')} = ${G('prochain octet attendu')} = Seq reçu + nombre d’octets reçus.</li>
  <li>Handshake : ${B('SYN')} (seq = x) → ${B('SYN-ACK')} (seq = y, ack = x + 1) → ${B('ACK')} (ack = y + 1). ${R('SYN et FIN comptent pour 1 octet')}.</li>
  <li>Perte : le ${R('timer')} expire → on renvoie le ${R('même Seq')}.</li></ul>`,
 method:['Tiens deux compteurs : celui du client et celui du serveur.','ACK = Seq + octets (SYN/FIN = 1).','Un segment perdu est renvoyé avec le même Seq.'],
 figs:['tcp-segment','seq-ack','handshake'],
 mini:{q:`Le client commence avec seq = <b>100</b>, le serveur avec seq = <b>300</b>. Après le handshake, le client envoie <b>50 octets</b>.`, inputs:[
   {l:'SYN-ACK du serveur : ack =', num:101},
   {l:'ACK final du client (handshake) : ack =', num:301},
   {l:'Seq du segment de données du client', num:101},
   {l:'ACK du serveur pour ces 50 octets', num:151},
   SEL('Éléments d’un transfert fiable',['checksum, seq, ACK, retransmissions, timer','checksum, chiffrement, ACK, timer'],'checksum, seq, ACK, retransmissions, timer')],
  sol:[`SYN (seq 100) compte pour 1 → le serveur attend ${G('101')}.`,`SYN-ACK (seq 300) compte pour 1 → le client répond ack = ${G('301')}.`,`Données : seq = ${O('101')} ; 101 + 50 = ack ${G('151')}.`],
  piege:'Oublier que le SYN consomme 1 : les données commencent à 101, pas à 100.'},
 exam:[['e2023','23-4-2','2023 · ex. 4.2 (échange TCP)','5 pts'],['e2024','24-2-6','2024 · ex. 2.6 (échange TCP)','4,5 pts'],['e2024','24-2-4','2024 · ex. 2.4 (en-tête)','2 pts'],['e2023','23-1-8','2023 · QCM 8','QCM']]},

{id:'t-flow', grp:'Ch. 3 · Transport', cc:'var(--c-tr)', min:15, title:'Flow control, congestion control, slow start', notion:'flow-control',
 theory:`<ul><li>${B('Flow control')} : protéger le ${B('buffer du destinataire')}. Le destinataire met dans chaque segment l’espace encore libre : la ${B('receive window (rwnd)')}. L’expéditeur n’envoie jamais plus de données non acquittées que rwnd.</li>
  <li>${O('Congestion control')} : protéger le ${O('réseau entier')} (les routeurs). C’est l’${O('expéditeur')} qui règle sa fenêtre ${O('cwnd')} (AIMD, slow start).</li>
  <li>${G('Slow start')} : cwnd commence petite (1 MSS) et ${G('double à chaque RTT')} jusqu’au seuil ssthresh ou à la première perte.</li></ul>
  <p>L’expéditeur envoie au plus min(rwnd, cwnd).</p>`,
 method:['Buffer du destinataire → flow control (rwnd).','Réseau / routeurs → congestion control (cwnd).'],
 figs:['flow-control','slow-start'],
 mini:{q:'Flow ou congestion ?', inputs:[
   SEL('Le destinataire annonce « il me reste 4 Ko »',['flow control','congestion control'],'flow control'),
   SEL('Ne pas saturer les routeurs',['flow control','congestion control'],'congestion control'),
   {l:'Nom du champ qui donne l’espace libre du destinataire', txt:['rwnd','receive window','receivewindow'], ph:'ex. cwnd'},
   {l:'Slow start depuis 1 MSS : cwnd après 3 RTT (sans perte)', num:8, u:'MSS'},
   SEL('Qui règle cwnd ?',['l’expéditeur','le destinataire'],'l’expéditeur')],
  sol:[`Buffer du destinataire → ${B('flow control')} avec ${B('rwnd')}.`,`Routeurs → ${O('congestion control')}, cwnd réglée par l’${O('expéditeur')}.`,`1 → 2 → 4 → ${G('8')}.`],
  piege:'Dire que le congestion control protège le buffer du destinataire : ça, c’est le flow control.'},
 exam:[['e2023','23-4-3','2023 · ex. 4.3 (flow control)','2 pts'],['e2023','23-4-4','2023 · ex. 4.4 (slow start)','1 pt'],['e2023','23-1-7','2023 · QCM 7','QCM'],['e2024','24-1-5','2024 · QCM 5','QCM']]},

{id:'t-nat', grp:'Ch. 4 · Réseau', cc:'var(--c-net)', min:20, title:'NAT, DHCP et adresses IP', notion:'nat',
 theory:`<ul><li>${B('IPv4')} = ${B('32 bits')} ; ${B('IPv6')} = ${B('128 bits')}.</li>
  <li>${G('DHCP')} donne ${G('automatiquement')} une adresse IP à un appareil qui rejoint le réseau (la même ou une autre à chaque fois) et permet de réutiliser les adresses. Ce n’est ${R('pas')} une configuration manuelle.</li>
  <li>${O('NAT')} : tout le réseau local partage ${O('une seule IP publique')}. Pour un paquet qui sort, le routeur remplace ${O('l’IP source et le port source')} par (IP publique, nouveau port) et note la correspondance dans sa table. Au retour, il fait l’inverse sur la destination.</li></ul>
  <p>Avantages du NAT : une seule IP de l’ISP, pallie le manque d’IPv4, machines locales invisibles de l’extérieur, adresses locales modifiables sans prévenir personne. ${R('Pas un avantage')} : la vitesse.</p>`,
 method:['Sortie : on change la source (IP + port).','Retour : on change la destination, grâce à la table NAT.'],
 figs:['nat','dhcp'],
 mini:{q:`L’hôte 10.0.0.5 (port 3345) contacte 128.119.40.186:80. IP publique du NAT : <b>138.76.29.7</b> ; le NAT choisit le port <b>5001</b>.`, inputs:[
   {l:'IP source du paquet après le NAT', txt:['138.76.29.7'], ph:'ex. 1.2.3.4'},
   {l:'Port source après le NAT', num:5001},
   {l:'Réponse du serveur : IP destination après le NAT (côté local)', txt:['10.0.0.5'], ph:'ex. 1.2.3.4'},
   SEL('Le NAT rend la transmission plus rapide ?',['oui','non'],'non'),
   SEL('Taille d’une adresse IPv6',['32 bits','64 bits','128 bits'],'128 bits')],
  sol:[`Sortie : source 10.0.0.5:3345 → ${O('138.76.29.7:5001')}.`,`Retour : destination 138.76.29.7:5001 → ${G('10.0.0.5:3345')} (table NAT).`,`Le NAT ne fait ${R('pas')} gagner de temps. IPv6 = ${B('128 bits')}.`],
  piege:'Dire que le NAT change seulement l’IP : il change l’IP source ET le port source.'},
 exam:[['e2023','23-1-9','2023 · QCM 9 (NAT)','QCM'],['e2023','23-1-10','2023 · QCM 10 (NAT)','QCM'],['e2024','24-1-6','2024 · QCM 6 (DHCP)','QCM'],['e2024','24-1-7','2024 · QCM 7 (IP)','QCM']]},

{id:'t-cia', grp:'Ch. 5 · Sécurité', cc:'var(--c-sec)', min:25, title:'Les 4 principes de sécurité, hash ou checksum', notion:'cia',
 theory:`<ul><li>${B('Confidentialité')} : seul le destinataire comprend (chiffrement).</li><li>${G('Authentification')} : prouver qui on est.</li><li>${O('Intégrité')} : le message n’a pas été modifié (hash, MAC, signature).</li><li>${R('Disponibilité')} (accessibilité) : le service et les données restent utilisables (ex. TCP fiable oui, UDP non garanti).</li></ul>
  <p>« Vérifiabilité » ${R('n’est pas')} un principe.</p>
  <p>${B('Hash vs checksum')} : avec une checksum, on peut facilement modifier le message sans changer la somme. Avec un hash cryptographique, trouver un autre message qui a le même hash est ${B('pratiquement impossible')} (résistance aux collisions).</p>
  <p>Dans les scénarios : envoyé ${R('en clair')} → confidentialité non ; clé de session connue d’Alice et Bob seulement → confidentialité oui ; ${O('hash signé')} → intégrité oui ; ${R('UDP')} → disponibilité non ; ${G('TLS')} → les quatre.</p>`,
 method:['Pour chaque scénario : chiffré ? signé ou MAC ? qui a prouvé son identité ? TCP ou UDP ?','Donne deux principes, chacun avec « oui/non » et une raison.'],
 figs:['cia','hachage'],
 mini:{q:'Vérifié ou pas ?', inputs:[
   SEL('Message envoyé en clair sur TCP : confidentialité',['vérifiée','pas vérifiée'],'pas vérifiée'),
   SEL('Chiffré avec une clé de session connue seulement d’Alice et Bob : confidentialité',['vérifiée','pas vérifiée'],'vérifiée'),
   SEL('Alice signe le hash du message avec sa clé privée : intégrité',['vérifiée','pas vérifiée'],'vérifiée'),
   SEL('Envoi par UDP sans retransmission : disponibilité',['garantie','pas garantie'],'pas garantie'),
   SEL('Lequel n’est pas un principe de sécurité ?',['intégrité','vérifiabilité','disponibilité'],'vérifiabilité'),
   SEL('Pourquoi un hash vaut mieux qu’une checksum ?',['trouver un autre message avec le même hash est pratiquement impossible','un hash est plus court','un hash est chiffré'],'trouver un autre message avec le même hash est pratiquement impossible')],
  sol:[`En clair → ${R('pas')} confidentiel ; clé de session partagée → ${B('confidentiel')}.`,`Hash signé → ${O('intégrité')} ; UDP → ${R('pas de disponibilité garantie')}.`,`Les 4 : confidentialité, authentification, intégrité, disponibilité. Hash : ${B('résistance aux collisions')}.`],
  piege:'Dire « intégrité oui » alors qu’il n’y a ni signature ni MAC.'},
 exam:[['e2023','23-6-1','2023 · ex. 6.1','2 pts'],['e2023','23-6-2','2023 · ex. 6.2 (hash)','1 pt'],['e2023','23-6-3a','2023 · ex. 6.3 (a–d, scénarios)','4 pts'],['e2024','24-1-9','2024 · QCM 9','QCM']]},

{id:'t-crypto', grp:'Ch. 5 · Sécurité', cc:'var(--c-sec)', min:20, title:'Symétrique, RSA et signature', notion:'rsa',
 theory:`<ul><li>${B('Symétrique')} : la même clé pour chiffrer et déchiffrer (rapide). ${R('Problème')} : il faut ${R('se mettre d’accord sur une clé partagée')}.</li>
  <li>${O('Asymétrique')} : chacun a une clé ${O('publique')} et une clé ${O('privée')}.</li>
  <li>${G('Confidentialité')} : on chiffre avec la ${G('clé publique du destinataire')} (RSA : c = m<sup>e</sup> mod n). Seul lui déchiffre avec sa clé privée.</li>
  <li>${B('Signature')} : on signe (le hash) avec ${B('sa propre clé privée')} ; tout le monde vérifie avec la clé publique → intégrité + authentification.</li></ul>
  <p>En pratique : RSA sert à échanger une ${O('clé de session')}, puis on chiffre en symétrique. Un ${B('certificat')} (CA) lie une clé publique à une identité. Une substitution monoalphabétique se casse par ${R('analyse de fréquence des lettres')}.</p>`,
 method:['Secret pour Bob → clé publique de Bob.','Prouver que c’est Alice → clé privée d’Alice.'],
 figs:['symetrique','rsa','signature'],
 mini:{q:'Quelle clé ?', inputs:[
   SEL('Alice envoie un secret à Bob : elle chiffre avec…',['la clé publique de Bob','la clé privée de Bob','sa clé privée'],'la clé publique de Bob'),
   SEL('Bob déchiffre avec…',['la clé publique de Bob','la clé privée de Bob','la clé publique d’Alice'],'la clé privée de Bob'),
   SEL('Alice signe un message avec…',['sa clé privée','sa clé publique','la clé publique de Bob'],'sa clé privée'),
   SEL('Principal inconvénient du symétrique',['se mettre d’accord sur une clé partagée','il est plus lent','il fait du calcul exponentiel'],'se mettre d’accord sur une clé partagée'),
   SEL('Une substitution monoalphabétique se casse par…',['analyse de fréquence des lettres','factorisation en nombres premiers','inversion des mots'],'analyse de fréquence des lettres')],
  sol:[`Secret pour Bob → ${G('publique de Bob')} ; Bob ouvre avec sa ${G('privée')}.`,`Signature → ${B('privée d’Alice')}, vérifiée avec sa publique.`,`Symétrique : ${R('partage de la clé')}. Substitution : ${R('fréquence des lettres')}.`],
  piege:'Chiffrer avec sa propre clé privée pour la confidentialité : tout le monde pourrait déchiffrer avec la clé publique.'},
 exam:[['e2023','23-1-11','2023 · QCM 11','QCM'],['e2024','24-1-8','2024 · QCM 8','QCM'],['e2024','24-1-10','2024 · QCM 10 (RSA)','QCM'],['e2023','23-6-3b','2023 · ex. 6.3 (b–c)','4 pts']]},

{id:'t-tls', grp:'Ch. 5 · Sécurité', cc:'var(--c-sec)', min:20, title:'TLS/HTTPS, Wireshark et IPsec', notion:'ipsec',
 theory:`<ul><li>${B('HTTPS')} = HTTP au-dessus de ${B('TLS')} (lui-même sur TCP), port ${B('443')}.</li>
  <li>Handshake TLS : client hello → server hello + ${O('certificat')} (la ${O('clé publique du serveur')}) → échange de clé (ex. ${O('ECDHE')}, Diffie-Hellman sur courbes elliptiques) → clés de session ; ensuite les records sont chiffrés avec un MAC.</li>
  <li>Wireshark : un paquet avec ${G('port source 443')} vient du ${G('serveur')} ; l’IP du serveur est celle associée au port 443.</li>
  <li>${R('IPsec')} (couche réseau) : mode ${R('transport')} = seul le payload est protégé ; mode ${R('tunnel')} = ${R('tout le datagramme')} est chiffré puis mis dans un nouveau datagramme avec un nouvel en-tête IP → idéal pour les ${R('VPN')} (cache les adresses internes, réseau privé entre sites).</li></ul>`,
 method:['Port 443 en source → serveur ; en destination → client.','VPN → mode tunnel, parce qu’il cache aussi l’en-tête interne.'],
 figs:['tls-handshake','ipsec','vpn'],
 mini:{q:'TLS et IPsec.', inputs:[
   SEL('HTTPS repose sur…',['TLS','IPsec','UDP'],'TLS'),
   {l:'Port de HTTPS', num:443},
   SEL('Paquet avec port source 443 : il vient du…',['serveur','client'],'serveur'),
   SEL('Dans son certificat, le serveur envoie…',['sa clé publique','sa clé privée','la clé de session'],'sa clé publique'),
   SEL('Mode IPsec qui chiffre tout le datagramme et ajoute un nouvel en-tête',['transport','tunnel'],'tunnel'),
   SEL('Mode le plus adapté aux VPN',['transport','tunnel'],'tunnel')],
  sol:[`HTTPS = HTTP + ${B('TLS')}, port ${B('443')}. Port source 443 → ${G('serveur')}.`,`Certificat → ${O('clé publique')} du serveur.`,`${R('Tunnel')} : tout le datagramme protégé + nouvel en-tête → VPN.`],
  piege:'Confondre les deux modes : transport protège seulement le payload.'},
 exam:[['e2023','23-6-4','2023 · ex. 6.4 (Wireshark)','4 pts'],['e2023','23-6-5','2023 · ex. 6.5 (IPsec)','2 pts'],['e2023','23-6-6','2023 · ex. 6.6 (VPN)','2 pts'],['e2023','23-1-12','2023 · QCM 12 (HTTPS)','QCM']]},

{id:'t-repr', grp:'Ch. 6 · Graphes', cc:'var(--c-gr)', min:20, title:'Matrice, liste d’adjacence, pondéré, orienté', notion:'matrice-adjacence',
 theory:`<ul><li>${B('Matrice d’adjacence')} A : A[i][j] = 1 s’il y a un lien (ou le poids ; ∞ s’il n’y a pas de lien). Graphe ${B('non orienté')} ⇔ matrice ${B('symétrique')}.</li>
  <li>${G('Liste d’adjacence')} : pour chaque nœud, la liste de ses voisins. Avantage : ${G('moins de place')} (seulement les arêtes qui existent) et voisins trouvés vite.</li>
  <li>${O('Pondéré')} : un coût ou une longueur sur chaque arête. ${O('Orienté')} : sens unique. Non orienté s’il n’y a ${R('aucun sens unique')}.</li></ul>
  <p>Modéliser une ville : ${B('nœuds = intersections')}, ${B('arêtes = rues')}.</p>`,
 method:['Liste → matrice : pour chaque voisin j de i, mets 1 en ligne i, colonne j.','Vérifie la symétrie pour savoir si le graphe est orienté.'],
 figs:['matrice-adjacence','liste-adjacence'],
 mini:{q:`Liste d’adjacence : 1 : {2, 3} · 2 : {1} · 3 : {1, 4} · 4 : {3}.`,
  svg:graph({w:320,hgt:110,label:'1–2, 1–3, 3–4',nodes:{'1':[110,55],'2':[40,55],'3':[190,55],'4':[270,55]},edges:[['1','2'],['1','3'],['3','4']]}),
  inputs:[
   {l:'A[1][3] =', num:1},
   {l:'A[2][4] =', num:0},
   {l:'Degré du nœud 1', num:2},
   SEL('La matrice est symétrique, donc le graphe est…',['non orienté','orienté'],'non orienté'),
   SEL('Avantage de la liste d’adjacence',['moins de place : seulement les arêtes qui existent','accès direct à A[i][j]'],'moins de place : seulement les arêtes qui existent'),
   SEL('Des rues à sens unique demandent un graphe…',['orienté','pondéré'],'orienté')],
  sol:[`1 et 3 sont voisins → ${B('1')} ; 2 et 4 ne le sont pas → ${B('0')}.`,`Nœud 1 : voisins 2 et 3 → degré ${O('2')}.`,`Symétrique → ${B('non orienté')}. Sens unique → ${O('orienté')} ; longueur ou coût → pondéré.`],
  piege:'Confondre pondéré (coût) et orienté (sens unique).'},
 exam:[['e2023','23-7-1','2023 · ex. 7.1 (matrice)','2 pts'],['e2024','24-4-1a','2024 · ex. 4.1 (a–c)','4 pts'],['e2024','24-6-2','2024 · ex. 6.2 (pondéré)','1 pt'],['e2024','24-6-3','2024 · ex. 6.3 (orienté)','1 pt'],['e2024','24-6-4','2024 · ex. 6.4','1 pt']]},

{id:'t-pr', grp:'Ch. 6 · Graphes', cc:'var(--c-gr)', min:15, title:'PageRank, clustering, closures, popularité', notion:'pagerank',
 theory:`<ul><li>${B('PageRank')} est une ${B('mesure de centralité')}, la plus proche de la ${B('centralité de Katz')} : une page est importante si des pages importantes pointent vers elle.</li>
  <li>${O('Intermédiarité')} : combien de fois un nœud est sur le plus court chemin entre deux autres.</li>
  <li>${G('Clustering')} : local = part des paires de voisins qui sont reliées ; global ∝ ${G('nombre de triangles')}. 1 = transitivité parfaite, 0 = ${R('aucun triangle')}.</li>
  <li>${B('Triadic closure')} : deux personnes qui ont un ami commun deviennent amies. ${B('Membership closure')} : rejoindre un groupe dont un ami fait partie.</li>
  <li>Popularité : ${R('loi de puissance')} (quelques nœuds très populaires, beaucoup de nœuds peu connectés).</li></ul>`,
 method:['Relier quelqu’un à une personne → triadic ; à un groupe → membership.','PageRank ≈ Katz ; popularité ≈ loi de puissance.'],
 figs:['pagerank','clustering','triadic'],
 mini:{q:'QCM express.', inputs:[
   SEL('PageRank est le plus proche de la centralité…',['de Katz','de degré','d’intermédiarité'],'de Katz'),
   SEL('Clustering global = 0 signifie…',['aucun triangle','transitivité parfaite'],'aucun triangle'),
   SEL('Trudy rejoint le club de crypto où est son amie',['membership closure','triadic closure'],'membership closure'),
   SEL('Alice et Bob ont un ami commun et deviennent amis',['membership closure','triadic closure'],'triadic closure'),
   SEL('La popularité suit…',['une loi de puissance','une loi normale','une loi de Poisson'],'une loi de puissance')],
  sol:[`PageRank → ${B('Katz')}. Clustering 0 → ${R('aucun triangle')}.`,`Rejoindre un groupe → ${B('membership')} ; ami commun → ${B('triadic')}.`,`Popularité → ${R('loi de puissance')}.`],
  piege:'Inverser triadic et membership closure.'},
 exam:[['e2023','23-1-13','2023 · QCM 13 (closures)','QCM'],['e2023','23-1-14','2023 · QCM 14','QCM'],['e2023','23-1-15','2023 · QCM 15','QCM'],['e2024','24-1-11','2024 · QCM 11','QCM'],['e2024','24-1-12','2024 · QCM 12','QCM'],['e2024','24-1-14','2024 · QCM 14','QCM']]},
];
M.push(...T);
window.XPARC_MODULES = M;

/* ---------- correction des réponses ---------- */
const norm = s => String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[–—−→>]/g,'-').replace(/\s+/g,'').replace(/(ms|ko|kb)$/,'');
function numOf(s){ s = norm(s).replace(',', '.'); const m = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/); if (m) return +m[1] / +m[2]; return s !== '' && isFinite(+s) ? +s : NaN; }
function ok(inp, v){
  if (inp.num != null) return Math.abs(numOf(v) - inp.num) < 1e-6;
  if (inp.sel) return v === inp.a;
  const n = norm(v).replace(/-/g,''), list = inp.txt.map(x => norm(x).replace(/-/g,''));
  return list.includes(n) || list.includes(n.replace(/,/g,''));
}

/* ---------- rendu ---------- */
let OPENM = null;
function stepsDone(m){ const s = st(m.id); const xn = m.exam.filter(e => xd(s, e[1])).length; return {c:s.c || xn === m.exam.length, v:s.v, x:xn === m.exam.length, xd:xn}; }
function pct(){ let n = 0, d = 0; M.forEach(m => { const s = stepsDone(m); d += 3; n += (s.c?1:0) + (s.v?1:0) + (s.x?1:0); }); return Math.round(n/d*100); }

function modHtml(m, i){
  const s = st(m.id), sd = stepsDone(m), open = OPENM === m.id;
  const chip = (on, n, l) => `<span class="pc-chip${on?' on':''}">${on?'✓':n} ${l}</span>`;
  let h = `<section class="pc-mod${open?' open':''}" style="--cc:${m.cc}" id="pc-${m.id}">
   <button class="pc-head" data-pc-open="${m.id}" aria-expanded="${open}"><span class="pc-num">${i+1}</span><span class="pc-ttl"><b>${m.title}</b><small>≈ ${m.min} min · ${m.exam.length} question${m.exam.length>1?'s':''} d’examen</small></span>
   <span class="pc-chips">${chip(sd.c,1,'Comprendre')}${chip(sd.v,2,'Vérifier')}${chip(sd.x,3,'Examen')}</span><span class="pc-car">${open?'−':'+'}</span></button>`;
  if (!open) return h + '</section>';
  h += `<div class="pc-body">
   <div class="pc-step"><h3><span>1</span>Comprendre</h3><div class="pc-th">${m.theory}</div>
    ${m.figs.map(fig).join('')}
    <div class="pc-meth"><b>Méthode à l’examen</b><ol>${m.method.map(x=>`<li>${x}</li>`).join('')}</ol></div>
    <div class="pc-row">${m.notion && window.openNotion ? `<button class="btn" data-pc-notion="${m.notion}">Ouvrir la fiche complète</button>` : ''}<button class="btn${s.c?'':' primary'}" data-pc-c="${m.id}">${s.c?'✓ Compris':'J’ai compris'}</button></div></div>
   <div class="pc-step"><h3><span>2</span>Vérifie que tu as compris</h3><p class="pc-q">${m.mini.q}</p>
    ${m.mini.svg && !m.mini.hideSvg ? `<div class="pc-fig">${m.mini.svg}</div>` : ''}
    ${m.mini.hideSvg ? `<div class="pc-fig">${graph({w:320,hgt:160,label:'Graphe pondéré',nodes:{S:[45,85],A:[165,30],B:[165,135],C:[280,85]},edges:[['S','A',4],['S','B',1],['B','A',2],['A','C',1],['B','C',5]]})}</div>` : ''}
    <form class="pc-form" data-pc-form="${m.id}">${m.mini.inputs.map((inp, j) => {
      const v = s.a[j] ?? '', cls = s.chk ? (ok(inp, v) ? ' good' : ' bad') : '';
      const field = inp.sel ? `<select name="i${j}"><option value="">—</option>${inp.sel.map(o=>`<option${o===v?' selected':''}>${o}</option>`).join('')}</select>`
        : `<input name="i${j}" value="${esc(v)}" autocomplete="off" inputmode="${inp.num!=null?'decimal':'text'}" placeholder="${esc(inp.ph||'')}">`;
      return `<label class="pc-in${cls}"><span>${inp.l}</span><span class="pc-f">${field}${inp.u?`<em>${inp.u}</em>`:''}<i aria-hidden="true"></i></span></label>`; }).join('')}
     <div class="pc-row"><button class="btn primary" type="submit">Vérifier</button><button class="btn" type="button" data-pc-sol="${m.id}">${s.sol?'Masquer la correction':'Voir la correction'}</button>
     ${s.chk ? `<span class="pc-score">${m.mini.inputs.filter((inp,j)=>ok(inp, s.a[j]??'')).length} / ${m.mini.inputs.length} juste${s.v?' · bravo, c’est compris':''}</span>` : ''}</div></form>
    ${s.sol ? `<div class="pc-sol"><b>Correction</b><ol>${m.mini.sol.map(x=>`<li>${x}</li>`).join('')}</ol><p class="pc-piege">⚠ Piège : ${m.mini.piege}</p></div>` : ''}</div>
   <div class="pc-step"><h3><span>3</span>Refais l’exercice d’examen</h3><p class="pc-q">Mêmes notions, mais avec la formulation et le barème de l’examen. Le corrigé reste caché : écris ta réponse, puis clique sur « Corriger ma réponse » ou « Voir la correction sans corriger ».</p>
    <div class="pc-ex">${m.exam.map(e => `<div class="pc-exr${xd(s,e[1])?' done':''}"><button class="pc-chk" data-pc-x="${m.id}|${e[1]}" aria-pressed="${xd(s,e[1])}" aria-label="Marquer comme fait">${xd(s,e[1])?'✓':''}</button><span><b>${e[2]}</b><small>${e[3]}</small></span><button class="btn small" data-pc-go="${e[0]}|${e[1]}">Ouvrir l’exercice →</button></div>`).join('')}</div>
    ${i < M.length-1 ? `<div class="pc-row"><button class="btn" data-pc-open="${M[i+1].id}">Thème suivant : ${M[i+1].title} →</button></div>` : ''}</div>
  </div>`;
  return h + '</section>';
}

let ROOT = null;
function render(){
  if (!ROOT || !ROOT.isConnected) return;
  const p = pct(), mins = M.reduce((a,m)=>a+m.min,0);
  ROOT.innerHTML = `<div class="view-head"><div><span class="eyebrow">Rattrapage · ${M.length} thèmes · ≈ ${Math.round(mins/60*10)/10} h</span><h1>Comprendre → vérifier → examen</h1>
   <p class="lede">Pour chaque thème : la théorie en 2 minutes avec un schéma, un petit exercice pour vérifier que c’est compris, puis l’exercice d’examen à refaire. D’abord les exercices de calcul, puis toute la théorie, chapitre par chapitre.</p></div>
   <div><div class="progress"><small>${p} % du parcours</small><div class="bar"><i style="width:${p}%"></i></div></div></div></div>
   <div class="pc-list">${M.map((m,i)=>(i===0||M[i-1].grp!==m.grp?`<h2 class="pc-grp">${m.grp}</h2>`:'')+modHtml(m,i)).join('')}</div>`;
}
function mount(main){
  ROOT = document.createElement('div'); ROOT.className = 'pc'; main.append(ROOT);
  if (!OPENM) { const nx = M.find(m => { const s = stepsDone(m); return !(s.c && s.v && s.x); }); OPENM = nx ? nx.id : null; }
  render();
}
document.addEventListener('click', e => {
  if (!ROOT || !ROOT.contains(e.target)) return;
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.pcOpen) { OPENM = OPENM === t.dataset.pcOpen && t.classList.contains('pc-head') ? null : t.dataset.pcOpen; render(); const el = document.getElementById('pc-'+t.dataset.pcOpen); if (el && OPENM) el.scrollIntoView({block:'start', behavior:'smooth'}); return; }
  if (t.dataset.pcC) { const s = st(t.dataset.pcC); s.c = !s.c; save(); render(); return; }
  if (t.dataset.pcSol) { const s = st(t.dataset.pcSol); s.sol = !s.sol; save(); render(); return; }
  if (t.dataset.pcGo) { const [ex, q] = t.dataset.pcGo.split('|'); location.hash = ex; let n = 0; const tick = () => { const el = document.getElementById('q-'+q); if (el) el.scrollIntoView({block:'start'}); else if (n++ < 20) setTimeout(tick, 60); }; setTimeout(tick, 60); return; }
  if (t.dataset.pcNotion) { window.openNotion(t.dataset.pcNotion); return; }
  if (t.dataset.pcX) { const [m, q] = t.dataset.pcX.split('|'); const s = st(m); s.x[q] = !xd(s, q); save(); render(); return; }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('[data-pc-form]'); if (!f) return; e.preventDefault();
  const m = M.find(x => x.id === f.dataset.pcForm), s = st(m.id);
  m.mini.inputs.forEach((inp, j) => { s.a[j] = f.elements['i'+j].value; });
  s.chk = true; s.v = m.mini.inputs.every((inp, j) => ok(inp, s.a[j])); if (s.v) s.c = true;
  save(); render();
});
window.XPARC = {mount, modules:M};

const css = document.createElement('style'); css.textContent = `
.pc-list{display:flex;flex-direction:column;gap:12px;margin-top:18px}
.pc-grp{font-family:var(--f-display);font-size:18px;margin:14px 0 2px;color:var(--muted)}.pc-grp:first-child{margin-top:0}
.pc-th pre{background:var(--surface-2);padding:8px 12px;border-radius:8px;font-family:var(--f-mono);font-size:13.5px;overflow:auto}
.pc-mod{background:var(--surface);border:1px solid var(--line);border-left:4px solid var(--cc);border-radius:var(--r);overflow:hidden}
.pc-head{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:none;border:0;padding:14px 16px;cursor:pointer}
.pc-num{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:var(--cc);color:#fff;font-weight:700;font-family:var(--f-display)}
.pc-ttl{flex:1;min-width:0;display:flex;flex-direction:column}.pc-ttl b{font-family:var(--f-display);font-size:16px}.pc-ttl small{color:var(--muted);font-size:12.5px}
.pc-chips{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}
.pc-chip{font-size:11.5px;padding:3px 8px;border-radius:99px;background:var(--surface-2);color:var(--muted);white-space:nowrap}.pc-chip.on{background:color-mix(in srgb,var(--ok) 18%,transparent);color:var(--ok);font-weight:600}
.pc-car{font-size:20px;color:var(--muted);width:18px;text-align:center}
.pc-body{padding:4px 16px 18px;display:flex;flex-direction:column;gap:16px}
.pc-step{border-top:1px solid var(--surface-2);padding-top:14px}
.pc-step h3{display:flex;align-items:center;gap:8px;font-size:15px;margin-bottom:10px}.pc-step h3 span{width:22px;height:22px;border-radius:6px;background:color-mix(in srgb,var(--cc) 20%,transparent);color:var(--cc);display:grid;place-items:center;font-size:13px}
.pc-th ul,.pc-th ol{margin:6px 0;padding-left:20px}.pc-th li{margin:4px 0}.pc-th p{margin:6px 0}
.pc-b{color:var(--accent)}.pc-g{color:var(--ok)}.pc-r{color:var(--bad)}.pc-o{color:var(--c-tr)}
.pc-fr{display:inline-flex;flex-direction:column;vertical-align:middle;text-align:center;font-size:.9em;line-height:1.15;margin:0 2px}.pc-fr span:first-child{border-bottom:1px solid currentColor;padding:0 3px}
.pc-fig{margin:10px 0;padding:8px;border-radius:10px;background:var(--surface-2);border:1px solid var(--line);max-width:520px}.pc-fig svg{display:block;width:100%;height:auto}
.pc-svg text{font-family:var(--f-body)}
.pc-meth{margin-top:10px;padding:10px 14px;border-radius:10px;background:color-mix(in srgb,var(--cc) 9%,transparent);border:1px solid color-mix(in srgb,var(--cc) 30%,transparent)}.pc-meth ol{margin:6px 0 0;padding-left:20px}.pc-meth li{margin:3px 0}
.pc-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px}
.pc-q{margin:0 0 8px;color:var(--ink)}
.pc-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}.pc-form .pc-row{grid-column:1/-1}
.pc-in{display:flex;flex-direction:column;gap:5px;font-size:13.5px}.pc-in>span:first-child{color:var(--muted)}
.pc-f{display:flex;align-items:center;gap:6px;position:relative}.pc-f input,.pc-f select{flex:1;min-width:0;padding:8px 10px;border:1.5px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);font:inherit;font-family:var(--f-mono)}
.pc-f em{font-style:normal;color:var(--muted);font-size:13px}.pc-f i{width:18px;flex:none;font-style:normal;font-weight:700}
.pc-in.good input,.pc-in.good select{border-color:var(--ok)}.pc-in.good i::after{content:'✓';color:var(--ok)}
.pc-in.bad input,.pc-in.bad select{border-color:var(--bad)}.pc-in.bad i::after{content:'✗';color:var(--bad)}
.pc-score{font-size:13.5px;color:var(--muted)}
.pc-sol{margin-top:12px;padding:12px 14px;border-radius:10px;background:var(--surface-2)}.pc-sol ol{margin:6px 0;padding-left:20px}.pc-sol li{margin:5px 0}
.pc-piege{margin-top:8px!important;color:var(--bad);font-size:14px}
.pc-ex{display:flex;flex-direction:column;gap:8px}
.pc-exr{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg)}.pc-exr>span{flex:1;display:flex;flex-direction:column}.pc-exr small{color:var(--muted);font-size:12px}
.pc-exr.done{border-color:color-mix(in srgb,var(--ok) 50%,transparent)}
.pc-chk{width:26px;height:26px;flex:none;border-radius:7px;border:1.5px solid var(--line);background:var(--surface);cursor:pointer;color:var(--ok);font-weight:700}.pc-exr.done .pc-chk{background:var(--ok);border-color:var(--ok);color:#fff}
@media (max-width:640px){.pc-chips{display:none}.pc-head{padding:12px}.pc-body{padding:4px 12px 16px}}
`; document.head.appendChild(css);
})();
