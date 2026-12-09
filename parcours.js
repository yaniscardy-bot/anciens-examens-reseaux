/* Rattrapage : pour chaque thème d'exercice, Comprendre → Vérifier (mini-exercice) → Exercice d'examen. */
(function(){
"use strict";
const KEY = 'atlas-parcours';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch(e){ return {}; } };
let ST = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch(e){} };
const st = id => (ST[id] = ST[id] || {c:false, v:false, x:{}, a:{}});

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
];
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
function stepsDone(m){ const s = st(m.id); const xd = m.exam.filter(e => s.x[e[1]]).length; return {c:s.c, v:s.v, x:xd === m.exam.length, xd}; }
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
    <div class="pc-ex">${m.exam.map(e => `<div class="pc-exr${s.x[e[1]]?' done':''}"><button class="pc-chk" data-pc-x="${m.id}|${e[1]}" aria-pressed="${!!s.x[e[1]]}" aria-label="Marquer comme fait">${s.x[e[1]]?'✓':''}</button><span><b>${e[2]}</b><small>${e[3]}</small></span><button class="btn small" data-pc-go="${e[0]}|${e[1]}">Ouvrir l’exercice →</button></div>`).join('')}</div>
    ${i < M.length-1 ? `<div class="pc-row"><button class="btn" data-pc-open="${M[i+1].id}">Thème suivant : ${M[i+1].title} →</button></div>` : ''}</div>
  </div>`;
  return h + '</section>';
}

let ROOT = null;
function render(){
  if (!ROOT || !ROOT.isConnected) return;
  const p = pct(), mins = M.reduce((a,m)=>a+m.min,0);
  ROOT.innerHTML = `<div class="view-head"><div><span class="eyebrow">Rattrapage · ${M.length} thèmes · ≈ ${Math.round(mins/60*10)/10} h</span><h1>Comprendre → vérifier → examen</h1>
   <p class="lede">Pour chaque thème : la théorie en 2 minutes avec un schéma, un petit exercice pour vérifier que c’est compris, puis l’exercice d’examen à refaire.</p></div>
   <div><div class="progress"><small>${p} % du parcours</small><div class="bar"><i style="width:${p}%"></i></div></div></div></div>
   <div class="pc-list">${M.map(modHtml).join('')}</div>`;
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
  if (t.dataset.pcX) { const [m, q] = t.dataset.pcX.split('|'); const s = st(m); s.x[q] = !s.x[q]; save(); render(); return; }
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
