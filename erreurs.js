/* « Mes erreurs 2024 » : bilan de l'examen d'entraînement 2024 de Yanis (13 déc., note 4,0) + un exercice perso par erreur, avec indices ciblés. */
(function(){
"use strict";
const KEY = 'atlas-err24-v1';
let ST = {}; try { ST = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch(e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch(e) {} };
const B = t => `<b style="color:var(--accent)">${t}</b>`, G = t => `<b style="color:var(--ok)">${t}</b>`, R = t => `<b style="color:var(--bad)">${t}</b>`, O = t => `<b style="color:var(--amb)">${t}</b>`;

/* petit dessin de graphe */
function gsvg(nodes, edges, {dir = false, W = 360, H = 260} = {}) {
  const id = 'ar' + Math.random().toString(36).slice(2, 7);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px;display:block;margin:6px auto" role="img"><defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9z" fill="currentColor"/></marker></defs><g style="color:var(--muted)">`;
  edges.forEach(([u, v, w]) => { const [x1, y1] = nodes[u], [x2, y2] = nodes[v], d = Math.hypot(x2 - x1, y2 - y1), r = 19;
    const a = [x1 + (x2 - x1) * r / d, y1 + (y2 - y1) * r / d], b = [x2 - (x2 - x1) * (r + (dir ? 3 : 0)) / d, y2 - (y2 - y1) * (r + (dir ? 3 : 0)) / d];
    s += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="currentColor" stroke-width="1.6" ${dir ? `marker-end="url(#${id})"` : ''}/>`;
    if (w != null) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; s += `<circle cx="${mx}" cy="${my}" r="11" fill="var(--surface)" stroke="var(--line)"/><text x="${mx}" y="${my + 4}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--amb)">${w}</text>`; } });
  s += '</g>';
  Object.entries(nodes).forEach(([k, [x, y]]) => { s += `<circle cx="${x}" cy="${y}" r="18" fill="var(--surface)" stroke="var(--ink)" stroke-width="1.5"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">${k}</text>`; });
  return s + '</svg>';
}
const G_DFS = gsvg({A:[70,45], B:[230,45], C:[230,160], D:[70,160], E:[70,262]}, [['A','B'],['A','D'],['B','C'],['C','A'],['D','C'],['D','E']], {dir: true, W: 320, H: 300});
const G_DIJ = gsvg({S:[50,140], A:[200,40], B:[200,200], C:[350,120], D:[90,290]}, [['S','A',4],['S','B',1],['B','A',2],['A','C',1],['B','C',5],['S','D',5],['B','D',4]], {W: 400, H: 320});
const G_KRU = gsvg({A:[50,70], B:[170,25], C:[170,150], D:[300,150], E:[300,265], F:[420,205]}, [['A','B',1],['B','C',2],['A','C',3],['C','D',2],['D','E',4],['C','E',5],['E','F',1],['D','F',3]], {W: 470, H: 300});
const G_CLO = gsvg({1:[50,60], 2:[160,60], 3:[270,60], 4:[380,60], 5:[160,170], 6:[270,170]}, [['1','2'],['2','3'],['3','4'],['2','5'],['5','6']], {W: 430, H: 220});

/* ---------- les erreurs, de la plus chère à la moins chère ---------- */
const M = [
{id:'dfs', lost:3, q:'Ex. 5.2 · DFS', title:'DFS : temps de découverte / fin',
 wrote:'1: AB 2 BA 3 AD 4 DF 5 FC 6 CB 7 BC 8 CF …',
 pb:`Tu as écrit une ${R('liste d’arêtes avec des retours (BA, BC, CF…)')} au lieu de donner ${B('à chaque sommet son couple d/f')}. Tu as aussi pris des arêtes ${R('à l’envers')} (le graphe est orienté) et redécouvert des sommets déjà vus.`,
 rule:`Une ligne par sommet : ${G('X : d/f')}. Tu entres dans un sommet → d (il devient gris). Tu as fini tous ses voisins → f (noir). On ne suit ${B('que le sens des flèches')} et on ne revisite ${B('jamais')} un sommet gris ou noir. Les temps vont de 1 à 2n.`,
 ex:`Fais le DFS depuis ${B('A')}, listes d’adjacence par ordre alphabétique. Donne d/f de chaque sommet.<br><span class="er-adj">A → B, D · B → C · C → A · D → C, E · E → (rien)</span>${G_DFS}`,
 inputs:[{l:'A', txt:['1/10']},{l:'B', txt:['2/5']},{l:'C', txt:['3/4']},{l:'D', txt:['6/9']},{l:'E', txt:['7/8']}], ph:'d/f',
 hints:[`À l’examen tu avais écrit des paires « AB, BA… ». Ici, écris juste ${B('deux nombres par sommet')} : « 1/10 ».`,
  `En C, la flèche C → A mène à un sommet ${O('gris')} (A n’est pas fini) : on ne le redécouvre pas, C est fini tout de suite. Depuis D, C est déjà ${O('noir')} : on passe directement à E.`],
 sol:['A d=1 → B d=2 → C d=3. C → A : A est gris, on ne fait rien. C fini (4). B fini (5).','Retour en A → D d=6. D → C : noir, ignoré. D → E d=7, E fini (8). D fini (9). A fini (10).',`${G('A 1/10 · B 2/5 · C 3/4 · D 6/9 · E 7/8')}`]},

{id:'bfs', lost:3, q:'Ex. 5.3 · BFS', title:'BFS : la file Q et les distances',
 wrote:'1 AB 2 BA 3 AD 4 DA 5 AE 6 EA 7 DF …',
 pb:`Tu as fait des ${R('allers-retours sur les arêtes')} (AB puis BA), comme en profondeur. BFS ne revient jamais en arrière, et tu n’as donné ${R('ni la file Q, ni les distances')}, alors que c’était demandé.`,
 rule:`File = premier arrivé, premier sorti. À chaque étape : ${B('retirer le 1er de Q')}, ajouter ${B('à la fin')} ses voisins ${G('jamais vus')} avec distance = sa distance + 1, puis ${B('écrire Q')}.`,
 ex:`Même graphe orienté qu’au-dessus, BFS depuis ${B('A')} (ordre alphabétique). Q = {A} au départ. Écris Q après chaque retrait (lettres séparées par des virgules).<br><span class="er-adj">A → B, D · B → C · C → A · D → C, E</span>`,
 inputs:[{l:'Q après avoir retiré A', txt:['B,D']},{l:'Q après avoir retiré B', txt:['D,C']},{l:'Q après avoir retiré D', txt:['C,E']},{l:'Distance de C', num:2},{l:'Distance de E', num:2}], ph:'ex. B, D',
 hints:[`Pas de « AB, BA » cette fois : quand tu retires un sommet, tu ajoutes ${B('tous')} ses voisins pas encore vus ${B('d’un coup')}, à la fin de Q.`,
  `En retirant D, son voisin C est ${O('déjà dans la file')} (ajouté par B) : on ne l’ajoute pas une 2ᵉ fois. Seul E rentre.`],
 sol:['Q={A}. On retire A → B (1), D (1) : Q = {B, D}.','On retire B → C (2) : Q = {D, C}.','On retire D → C déjà vu, E (2) : Q = {C, E}.','On retire C (A déjà vu) → Q = {E}. On retire E → Q = {}.',`${G('Distances : A 0 · B 1 · D 1 · C 2 · E 2')}`]},

{id:'transp', lost:3, q:'Ex. 2.1 et 2.2', title:'Multiplexing et rôle de la checksum (laissés vides)',
 wrote:'(rien écrit, 2 questions vides)',
 pb:`Deux questions de cours ${R('laissées vides')}, soit 3 points perdus sans même essayer. Même une réponse partielle rapporte des points.`,
 rule:`${B('Multiplexing')} (chez l’expéditeur) : prendre les données de plusieurs sockets, ajouter un en-tête avec les ${B('ports')}, tout envoyer sur le même canal. ${B('Demultiplexing')} (chez le destinataire) : lire le ${B('port destination')} et livrer à la bonne socket. ${B('Checksum UDP')} : sert à ${G('détecter')} les erreurs ; ${G('les deux')} la calculent (l’expéditeur la met, le destinataire vérifie).`,
 ex:'Réponds à ces questions de cours.',
 inputs:[{l:'Le démultiplexage se fait chez…', sel:['L’expéditeur','Le destinataire','Le routeur'], a:'Le destinataire'},
  {l:'Pour livrer un segment UDP à la bonne socket, on lit…', sel:['Le port destination','L’adresse MAC','Le numéro de séquence'], a:'Le port destination'},
  {l:'La checksum UDP sert à…', sel:['Corriger les erreurs','Détecter les erreurs','Chiffrer les données'], a:'Détecter les erreurs'},
  {l:'Qui calcule la checksum ?', sel:['Seulement l’expéditeur','Seulement le destinataire','Les deux'], a:'Les deux'}],
 hints:[`Multi = « plusieurs vers un » : ça se passe à l’${B('envoi')}. Dé-multi = l’inverse, à la ${B('réception')}.`,`La checksum ne peut pas réparer : elle dit juste « il y a un problème ». Pour vérifier, le destinataire doit la ${B('recalculer')} lui aussi.`],
 sol:[`Démultiplexage chez le ${G('destinataire')}, grâce au ${G('port destination')}.`,`Checksum : ${G('détecter')} les erreurs, calculée par ${G('les deux')}.`, 'À écrire en 2 phrases à l’examen : « Multiplexing : l’expéditeur rassemble les données de plusieurs sockets, ajoute un en-tête (ports) et les envoie sur le même canal. Demultiplexing : le destinataire lit le port destination et livre chaque segment à la bonne socket. »']},

{id:'qcm', lost:3, q:'Ex. 1 · QCM 6, 11, 12', title:'Les 3 QCM ratés',
 wrote:'Q6 : « DHCP fournit dynamiquement une adresse » · Q11 : « centralité de degré » · Q12 : « clustering = proba sans voisin commun »',
 pb:`Q6 demandait l’affirmation ${R('FAUSSE')} : tu as coché une affirmation vraie. Q11 : PageRank n’est ${R('pas')} le degré. Q12 : le clustering mesure les ${R('triangles')}, c’est-à-dire des voisins ${R('communs')}.`,
 rule:`Souligne « ${B('fausse')} / ${B('correcte')} » dans l’énoncé. ${B('PageRank ≈ Katz')} : vecteur propre + un petit bonus β pour chaque nœud, chaque voisin divisé par son degré sortant. ${B('Clustering global = 3 × triangles / triplets connectés')}, donc proportionnel au nombre de triangles.`,
 ex:'Mêmes notions, nouvelles questions.',
 inputs:[{l:'Laquelle est FAUSSE ?', sel:['DHCP attribue automatiquement une adresse IP','DHCP utilise discover, offer, request, ACK','DHCP sert à configurer les adresses à la main'], a:'DHCP sert à configurer les adresses à la main'},
  {l:'PageRank est une variante de…', sel:['La centralité de degré','La centralité de Katz','La closeness'], a:'La centralité de Katz'},
  {l:'Un coefficient de clustering élevé signifie…', sel:['Beaucoup de triangles (mes voisins se connaissent)','Des nœuds sans voisins communs','Un réseau très grand'], a:'Beaucoup de triangles (mes voisins se connaissent)'}],
 hints:[`Q1 : c’est la même que ton erreur. On cherche ce qui est ${R('faux')}, donc la seule phrase qui contredit « automatique ».`,`Katz = « la somme pondérée de tous les chemins qui arrivent vers moi + un bonus de départ ». PageRank fait pareil, en divisant par le degré sortant.`],
 sol:[`${G('DHCP = automatique')}, donc « configurer à la main » est faux.`,`${G('PageRank ≈ Katz')} (vecteur propre + β, voisins divisés par leur degré sortant).`,`${G('Clustering ∝ triangles')} : la proportion de mes voisins qui sont eux-mêmes reliés.`]},

{id:'delai', lost:2.5, q:'Ex. 3.1 et 3.4', title:'Délais : L/R, store-and-forward et dproc',
 wrote:'3.1 : « 5R1/L + R2/L car circuit switching » · 3.4 : « délai de traitement au départ, important »',
 pb:`Tu as écrit ${R('R/L')} au lieu de ${G('L/R')} : R/L n’est pas un temps. Tu as aussi dit « ${R('circuit switching')} » alors que l’énoncé parlait de ${B('store-and-forward')}, donc de paquets. En 3.4, le délai de traitement se produit à ${R('chaque routeur')}, pas seulement au départ, et il est ${R('très petit')}.`,
 rule:`Temps de transmission = ${G('L / R')} (bits ÷ bits/s = secondes). Paquets + store-and-forward : ${G('n·L/R1 + L/R2')}, car seul le dernier paquet ajoute L/R2. Circuit : ${G('n·L/R_min')}. ${B('dproc')} = lire l’en-tête, vérifier les erreurs, choisir la sortie, à chaque routeur, en général < 1 ms.`,
 ex:`A — S — B, avec S en store-and-forward. L = 2000 bits, R1 = 1 Mbit/s (donc L/R1 = 2 ms), R2 = 4 Mbit/s (donc L/R2 = 0,5 ms). On envoie ${B('4 paquets')}, sans compter la propagation.`,
 inputs:[{l:'Temps total en paquets (ms)', num:8.5},{l:'Temps total si c’était du circuit switching (ms)', num:8},
  {l:'Le délai de traitement dproc se produit…', sel:['Seulement à la source','À chaque routeur traversé','Seulement à la destination'], a:'À chaque routeur traversé'},
  {l:'Son ordre de grandeur', sel:['Microsecondes (< 1 ms)','Quelques secondes'], a:'Microsecondes (< 1 ms)'}],
 hints:[`À l’examen tu avais écrit R/L. Vérifie tes unités : ${B('bits ÷ (bits/s) = s')}. 2000 / 1 000 000 = 0,002 s = 2 ms.`,`Store-and-forward = ${B('paquets')}. A met 4 × 2 ms à tout envoyer, puis le dernier paquet attend encore L/R2 pour sortir de S. Le « + » n’apparaît qu’une fois.`],
 sol:[`Paquets : 4 × 2 + 0,5 = ${G('8,5 ms')}.`,`Circuit : 4 × 2 = ${G('8 ms')} (pas de « + L/R2 », S ne stocke rien).`,`dproc : ${G('à chaque routeur')}, ${G('< 1 ms')}. C’est lire l’en-tête, vérifier les bits et choisir la sortie.`]},

{id:'dij', lost:2, q:'Ex. 6.5 · Dijkstra', title:'Dijkstra : le tableau et l’égalité',
 wrote:'« GA AH GS SB SC BCin GE » (une liste d’arêtes, sans coûts)',
 pb:`Tu as donné ${R('une liste d’arêtes')} au lieu du ${B('tableau étape par étape')} (coût, prédécesseur). Et tu as choisi ${R('S → B')} alors que le coût était ${R('égal')} (5 = 5) : en cas d’égalité, on ${B('garde')} l’ancien prédécesseur.`,
 rule:`Tableau : une ligne par étape, une colonne par nœud avec ${B('(coût, prédécesseur)')}. On fixe le nœud non fixé le plus proche, puis on met à jour ses voisins ${G('seulement si le nouveau coût est STRICTEMENT plus petit')}.`,
 ex:`Dijkstra depuis ${B('S')} sur ce graphe non orienté.${G_DIJ}`,
 inputs:[{l:'Coût de C juste après avoir fixé B', num:6},{l:'Coût final de A', num:3},{l:'Prédécesseur final de A', txt:['b']},{l:'Coût final de C', num:4},{l:'Prédécesseur final de D', txt:['s']}], ph:'lettre',
 hints:[`On fixe d’abord ${B('B')} (coût 1, le plus petit). Depuis B : A = 1 + 2 = 3 < 4, donc on met à jour.`,`D : directement depuis S = 5, via B = 1 + 4 = 5. ${O('Égalité')} : ce n’est pas strictement mieux, donc le prédécesseur reste celui d’avant. C’est exactement ton piège de l’examen.`],
 sol:['Départ : A (4,S) · B (1,S) · D (5,S) · C –.','Fixe B(1) : A → (3,B) · C → (6,B) · D : 1+4 = 5, égalité, on garde (5,S).','Fixe A(3) : C → 3+1 = 4 < 6 → (4,A).','Fixe C(4), puis D(5).',`${G('A 3 (B) · B 1 (S) · C 4 (A) · D 5 (S)')}`]},

{id:'repr', lost:2.16, q:'Ex. 4.1a et 4.1c', title:'Matrice d’adjacence (pas un dessin !)',
 wrote:'4.1a : un dessin du graphe · 4.1c : « le moins de mémoire, c le plus pratique »',
 pb:`On demandait la ${B('matrice')} : tu as rendu ${R('un dessin')}, donc 0 point même si le dessin était juste. En 4.1c, tu n’as pas ${R('justifié')} pourquoi la liste prend moins de mémoire.`,
 rule:`Ligne i : ${G('1')} dans la colonne j si j est dans la liste de i, ${R('0')} sinon, avec des 0 sur la diagonale. Liste d’adjacence : les réseaux sont ${B('creux')}, donc on ne stocke que les arêtes existantes (${G('n + m')} au lieu de ${R('n²')}) et on lit directement les voisins d’un nœud.`,
 ex:`Liste : 1 : {2, 4} · 2 : {1, 3, 4} · 3 : {2} · 4 : {1, 2, 5} · 5 : {4}. Écris chaque ligne de la matrice (5 chiffres).`,
 inputs:[{l:'Ligne 1', txt:['01010']},{l:'Ligne 2', txt:['10110']},{l:'Ligne 3', txt:['01000']},{l:'Ligne 4', txt:['11001']},{l:'Ligne 5', txt:['00010']},
  {l:'Pourquoi préfère-t-on souvent la liste ?', sel:['Elle est plus jolie','Réseau creux : on ne stocke que les arêtes existantes et on lit vite les voisins','Elle marche seulement pour les graphes orientés'], a:'Réseau creux : on ne stocke que les arêtes existantes et on lit vite les voisins'}], ph:'ex. 0 1 0 1 0',
 hints:[`Réponds ${B('au format demandé')} : des lignes de 0 et de 1. Pas de dessin cette fois.`,`Ligne 4 : les voisins sont 1, 2, 5, donc des 1 aux positions 1, 2 et 5 → 1 1 0 0 1. Vérifie que la matrice est ${B('symétrique')}.`],
 sol:['1 : 0 1 0 1 0','2 : 1 0 1 1 0','3 : 0 1 0 0 0','4 : 1 1 0 0 1','5 : 0 0 0 1 0',`Liste : ${G('n + m cases au lieu de n²')} (réseaux creux) et ${G('accès direct aux voisins')}.`]},

{id:'tcp', lost:1.5, q:'Ex. 2.6 · TCP', title:'Diagramme TCP : payload et noms des étapes',
 wrote:'Seq/Ack tous justes, mais pas de payload 0 et pas de noms d’étapes',
 pb:`Tes numéros étaient ${G('parfaits')}. Tu as perdu 1,5 point parce que ${R('les payloads 0 manquaient')} (SYN, ACK, FIN…) et que ${R('les étapes n’étaient pas nommées')}, alors que l’énoncé le demandait.`,
 rule:`Pour ${B('chaque')} flèche : ${B('Seq, Ack, payload')} (0 si pas de données) et ${B('le nom de l’étape')}. SYN et FIN comptent pour 1, un ACK seul pour 0.`,
 ex:`SYN client Seq = 50. Le serveur répond avec Seq = 200. Le client envoie une requête de ${B('15 octets')}, le serveur répond ${B('60 octets')}. Le client acquitte en fermant (FIN+ACK), le serveur ferme (FIN+ACK), puis ACK final.`,
 inputs:[{l:'Ack du SYN+ACK', num:51},{l:'Ack de la réponse du serveur', num:66},{l:'Payload du FIN+ACK client', num:0},{l:'Ack du FIN+ACK client', num:261},{l:'Ack du FIN+ACK serveur', num:67},{l:'Ack de l’ACK final', num:262},
  {l:'Nom de l’étape « Seq=51, 15 octets »', sel:['Confirmation de connexion','Requête du client au serveur','Fermeture de la connexion'], a:'Requête du client au serveur'}],
 hints:[`Le ${B('payload')} d’un FIN+ACK, c’est le nombre d’octets de ${B('données')} qu’il transporte : il n’en a aucun.`,`Ack = Seq de l’autre + ses octets (+1 si SYN ou FIN). Réponse du serveur : 51 + 15 = 66.`],
 sol:['SYN 50/0 (0 o) · SYN+ACK 200/51 (0 o) · ACK 51/201 (0 o) : 3-way handshake.','Requête 51/201 (15 o) · Réponse 201/66 (60 o).','FIN+ACK client 66/261 (0 o) · FIN+ACK serveur 261/67 (0 o) · ACK final 67/262 (0 o).']},

{id:'clo', lost:1.5, q:'Ex. 4.2b · closeness', title:'Closeness : N − 1, pas « somme − 1 »',
 wrote:'« 1+1+2+2+2+2+3 = 13 … 13/13−1 = 13/12 »',
 pb:`La somme 13 était juste, mais tu as divisé par ${R('13 − 1')} : le « − 1 » s’applique au ${B('nombre de nœuds')} (N − 1 = 7). Et tu n’as pas pris ${R('l’inverse')} pour la closeness.`,
 rule:`Distance moyenne ${B('ℓ = somme des distances / (N − 1)')}. Closeness ${G('C = 1/ℓ = (N − 1) / somme')}.`,
 ex:`Calcule ℓ et C du nœud ${B('2')} (6 nœuds).${G_CLO}`,
 inputs:[{l:'Somme des distances depuis 2', num:7},{l:'N − 1', num:5},{l:'Distance moyenne ℓ₂ (fraction)', txt:['7/5','1.4','1,4']},{l:'Closeness C₂ (fraction)', txt:['5/7']}], ph:'ex. 7/5',
 hints:[`Compte les ${B('nœuds')} : il y en a 6, donc N − 1 = 5. Ce n’est ${R('pas')} « 7 − 1 ».`,`C est ${B('l’inverse')} de ℓ : on retourne la fraction.`],
 sol:['Distances depuis 2 : 1→1 · 3→1 · 5→1 · 4→2 · 6→2 → somme = 7.',`ℓ₂ = 7/5 → ${G('C₂ = 5/7')}.`]},

{id:'cks', lost:1, q:'Ex. 2.3 · checksum', title:'Checksum : le wraparound',
 wrote:'« 110011000 → 100110001 → 011001110 » (9 bits)',
 pb:`Tu as ${R('recopié la retenue au bout')} (9 bits) au lieu de l’${B('additionner')} au mot de 8 bits. Une checksum fait toujours ${B('8 bits')} (ou 16).`,
 rule:`Somme → si un 9ᵉ bit sort à gauche : ${O('on l’enlève et on fait + 1')} sur les 8 bits → on ${G('inverse')} tout.`,
 ex:'Payload : <b>10110110</b> et <b>11010011</b>. Trouve la checksum.',
 inputs:[{l:'Somme brute (9 bits)', txt:['110001001']},{l:'Après wraparound (8 bits)', txt:['10001010']},{l:'Checksum (8 bits)', txt:['01110101']}], ph:'bits',
 hints:[`Ton erreur : « 100110001 » fait 9 bits. Le 1 de gauche ${R('ne va pas à la fin')} : tu ${B('l’ajoutes')} (+1) au mot de 8 bits.`,'Vérifie : somme après wraparound + checksum doit donner 11111111.'],
 sol:['10110110 (182) + 11010011 (211) = 1 10001001 (393).','Wraparound : 10001001 + 1 = 10001010.',`Inversion : ${G('01110101')}. Vérif : 10001010 + 01110101 = 11111111 ✓`]},

{id:'kru', lost:1, q:'Ex. 6.6 · Kruskal', title:'Kruskal : les poids, et n − 1 arêtes',
 wrote:'« GA AH BCin BS SC HE GE GS » (8 arêtes, des noms)',
 pb:`On demandait ${B('les poids')} dans l’ordre d’ajout : tu as donné ${R('des noms')}. Et tu as pris ${R('8 arêtes')} pour 8 nœuds, donc forcément un cycle (GE était de trop).`,
 rule:`Trier par poids croissant. Prendre une arête ${G('seulement si elle ne ferme pas de cycle')}. S’arrêter à ${B('n − 1 arêtes')}. Répondre ${B('ce qui est demandé')}.`,
 ex:`Arbre couvrant minimal avec Kruskal.${G_KRU}`,
 inputs:[{l:'Poids dans l’ordre d’ajout (séparés par des virgules)', txt:['1,1,2,2,3']},{l:'Nombre d’arêtes dans l’arbre', num:5},{l:'Coût total', num:9},
  {l:'Première arête rejetée (cycle)', sel:['A–C (3)','D–F (3)','C–D (2)'], a:'A–C (3)'}], ph:'ex. 1, 1, …',
 hints:[`6 nœuds → l’arbre a exactement ${B('5')} arêtes. Si tu en as 6, l’une d’elles fait un cycle.`,`Après A–B, E–F, B–C, C–D : A et C sont ${O('déjà reliés')} (A–B–C), donc A–C (3) ferme un cycle et on la jette.`],
 sol:['Ordre : A–B 1 ✓ · E–F 1 ✓ · B–C 2 ✓ · C–D 2 ✓ · A–C 3 ✗ (cycle) · D–F 3 ✓ → 5 arêtes, on s’arrête.',`${G('Poids : 1, 1, 2, 2, 3 · total 9')}`]},

{id:'cwnd', lost:0.5, q:'Ex. 2.5c · Reno', title:'cwnd : le décalage d’un RTT',
 wrote:'« rtt6 = 17 18 19 20 21 = rtt10 »',
 pb:`Tu as mis la nouvelle valeur (17) ${R('au RTT de la perte')} (RTT 6). La perte est détectée ${B('pendant')} RTT 6, donc la nouvelle cwnd ne commence qu’au ${G('RTT 7')}.`,
 rule:`RTT de la perte = ${O('encore l’ancienne valeur')}. RTT suivant : Reno → ${G('cwnd = ssthresh = cwnd/2')} puis + 1 par RTT. Tahoe → ${G('retour à la fenêtre initiale')} puis slow start.`,
 ex:'cwnd initiale = 1 Ko, ssthresh = 16 Ko. Slow start : 1, 2, 4, 8, 16 (RTT 4), puis 17 (RTT 5), 18 (RTT 6). 3 ACK dupliqués détectés pendant RTT 6.',
 inputs:[{l:'Nouveau ssthresh (Ko)', num:9},{l:'Reno : cwnd au RTT 7', num:9},{l:'Reno : cwnd au RTT 9', num:11},{l:'Tahoe : cwnd au RTT 9', num:4}],
 hints:[`RTT 6 vaut ${O('encore 18')}. Le changement s’écrit au ${B('RTT 7')} : c’est là que tu t’étais décalé.`,'Tahoe : RTT 7 = 1, RTT 8 = 2, RTT 9 = …'],
 sol:['ssthresh = 18 / 2 = 9.',`Reno : RTT 7 = 9, RTT 8 = 10, ${G('RTT 9 = 11')}.`,`Tahoe : RTT 7 = 1, RTT 8 = 2, ${G('RTT 9 = 4')}, RTT 10 = 8.`]},

{id:'pond', lost:0.5, q:'Ex. 6.2 · modèle', title:'Justifier le choix d’un graphe pondéré',
 wrote:'« les chiffres représentent la distance à parcourir pour déneiger »',
 pb:`Tu as ${R('décrit')} les chiffres du dessin sans ${B('justifier')} pourquoi on a besoin d’un graphe pondéré.`,
 rule:`Justifier un modèle = relier une ${B('propriété du réel')} à une ${B('propriété du graphe')} : « les rues ont des ${G('coûts différents')} (longueur, difficulté) qu’un graphe non pondéré ne peut pas représenter ».`,
 ex:'Choisis la meilleure justification à chaque fois.',
 inputs:[{l:'Pourquoi un graphe pondéré pour des rues ?', sel:['Parce qu’il y a des chiffres sur le dessin','Parce que les rues ont des coûts différents qu’un graphe non pondéré ne peut pas exprimer','Parce que les rues sont à sens unique'], a:'Parce que les rues ont des coûts différents qu’un graphe non pondéré ne peut pas exprimer'},
  {l:'Pourquoi un graphe orienté ?', sel:['Parce qu’il y a des rues à sens unique','Parce que les rues sont longues'], a:'Parce qu’il y a des rues à sens unique'}],
 hints:['La justification doit dire ce que le modèle permet de représenter, pas juste ce qui est dessiné.'],
 sol:[`Pondéré ↔ ${G('coûts différents par rue')}. Orienté ↔ ${G('sens uniques')}.`]}
];

/* ---------- vérification ---------- */
const norm = s => String(s).toLowerCase().replace(/[\s{}()\[\],;.\-–]/g, '');
const numOf = s => parseFloat(String(s).replace(',', '.').replace(/[^0-9.\-]/g, ''));
function ok(inp, v) {
  if (inp.sel) return v === inp.a;
  if (inp.num != null) return Math.abs(numOf(v) - inp.num) < 1e-6;
  const n = norm(v); return inp.txt.some(t => { if (/[0-9]\/[0-9]/.test(t) || /^[0-9.,]+$/.test(t)) return String(v).replace(/\s/g, '').replace(',', '.') === t.replace(',', '.') || n === norm(t); return n === norm(t); });
}

let ROOT = null;
function card(m, i) {
  const s = ST[m.id] || {}, a = s.a || {}, hn = s.h || 0;
  const inps = m.inputs.map((inp, j) => { const v = a[j] ?? '', st = s.chk ? (ok(inp, v) ? 'good' : 'bad') : '';
    const f = inp.sel ? `<select data-i="${j}" class="${st}"><option value="">— choisir —</option>${inp.sel.map(o => `<option${o === v ? ' selected' : ''}>${o}</option>`).join('')}</select>`
      : `<input data-i="${j}" class="${st}" value="${String(v).replace(/"/g, '&quot;')}" placeholder="${inp.num != null ? 'nombre' : (inp.ph || m.ph || '')}" autocomplete="off" ${inp.num != null ? 'inputmode="decimal"' : ''}>`;
    return `<label class="er-in"><span>${inp.l}</span>${f}${st ? `<i class="${st}">${st === 'good' ? '✓' : '✗'}</i>` : ''}</label>`; }).join('');
  const done = s.ok;
  return `<article class="er-card${done ? ' er-done' : ''}" id="er-${m.id}">
    <header><span class="er-n">${i + 1}</span><div><h3>${m.title}</h3><small>${m.q}</small></div><span class="er-lost">−${String(m.lost).replace('.', ',')} pt${m.lost > 1 ? 's' : ''}</span>${done ? '<span class="er-ok">✓ compris</span>' : ''}</header>
    <div class="er-why"><div class="er-w"><h5>Ce que tu as écrit</h5><p class="er-quote">${m.wrote}</p></div><div class="er-p"><h5>Ce qui n’allait pas</h5><p>${m.pb}</p></div><div class="er-r"><h5>À retenir</h5><p>${m.rule}</p></div></div>
    <div class="er-ex"><h4>Exercice perso</h4><div class="er-st">${m.ex}</div>
      <form data-er="${m.id}">${inps}
      <div class="er-btns"><button class="x-btn pri" type="submit">Vérifier</button>${m.hints.map((_, k) => `<button class="x-btn" type="button" data-hint="${m.id}" data-k="${k + 1}" ${hn !== k ? 'disabled' : ''}>💡 Indice ${k + 1}</button>`).join('')}<button class="x-btn" type="button" data-solx="${m.id}">${s.sol ? 'Cacher la solution' : 'Voir la solution'}</button></div></form>
      ${s.chk ? `<p class="er-score ${done ? 'good' : 'bad'}">${m.inputs.filter((inp, j) => ok(inp, a[j] ?? '')).length} / ${m.inputs.length} juste${done ? ' : bravo, tu as corrigé cette erreur !' : '. Corrige les ✗ (les indices peuvent t’aider).'}</p>` : ''}
      ${m.hints.slice(0, hn).map((h, k) => `<div class="er-hint"><b>Indice ${k + 1} :</b> ${h}</div>`).join('')}
      ${s.sol ? `<div class="er-sol"><h5>Solution</h5><ol>${m.sol.map(x => `<li>${x}</li>`).join('')}</ol></div>` : ''}
    </div></article>`;
}
function render() {
  if (!ROOT) return; const y = scrollY;
  const nOk = M.filter(m => (ST[m.id] || {}).ok).length, lost = M.reduce((a, m) => a + m.lost, 0), maxL = Math.max(...M.map(m => m.lost));
  ROOT.innerHTML = `<div class="xm-head"><div><span class="eyebrow" style="--cc:var(--bad)">Examen 2024 · 13 décembre</span><h1>Mes erreurs 2024</h1>
    <p class="lede">Ton examen d’entraînement : <b>35,33 / 60 → note 4,0</b>. Voici les <b>${String(+lost.toFixed(2)).replace('.', ',')} points perdus</b>, du plus cher au moins cher. Pour chaque erreur : ce que tu as écrit, le problème, la règle, puis un exercice fait pour toi, avec des indices qui te rappellent ce que tu avais oublié.</p></div></div>
    <div class="er-top"><div class="er-prog"><b>${nOk} / ${M.length}</b><span>erreurs corrigées</span><i><em style="width:${Math.round(nOk / M.length * 100)}%"></em></i></div>
    <div class="er-bars">${M.map(m => `<a href="#erreurs" data-go="er-${m.id}" class="er-bar${(ST[m.id] || {}).ok ? ' done' : ''}"><span>${m.title.split(' :')[0]}</span><i><em style="width:${m.lost / maxL * 100}%"></em></i><b>−${String(m.lost).replace('.', ',')}</b></a>`).join('')}</div></div>
    ${M.map(card).join('')}
    <p class="x-dim" style="font-size:14px">Tes réponses ici restent dans ce navigateur. Quand tu as tout corrigé, refais l’examen 2024 dans l’onglet Examen ⏱ pour voir la différence.</p>`;
  scrollTo(0, y);
}
function readForm(f) { const m = M.find(x => x.id === f.dataset.er), s = ST[m.id] = ST[m.id] || {}; s.a = s.a || {}; f.querySelectorAll('[data-i]').forEach(el => { s.a[el.dataset.i] = el.value; }); return {m, s}; }
document.addEventListener('submit', e => { const f = e.target.closest('form[data-er]'); if (!f || !ROOT || !ROOT.contains(f)) return; e.preventDefault();
  const {m, s} = readForm(f); s.chk = 1; s.ok = m.inputs.every((inp, j) => ok(inp, s.a[j] ?? '')); save(); render(); });
document.addEventListener('click', e => { if (!ROOT || !ROOT.contains(e.target)) return;
  const h = e.target.closest('[data-hint]'); if (h) { const f = h.closest('form'); const {s} = readForm(f); s.h = Math.max(s.h || 0, +h.dataset.k); save(); render(); return; }
  const so = e.target.closest('[data-solx]'); if (so) { const {s} = readForm(so.closest('form')); s.sol = !s.sol; save(); render(); return; }
  const g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); document.getElementById(g.dataset.go)?.scrollIntoView({behavior: 'smooth', block: 'start'}); } });
document.addEventListener('input', e => { const f = e.target.closest && e.target.closest('form[data-er]'); if (!f || !ROOT || !ROOT.contains(f)) return; readForm(f); save(); });

const CSS = `
.er .er-top{display:grid;grid-template-columns:200px 1fr;gap:22px;align-items:start;margin:6px 0 26px}
@media (max-width:720px){.er .er-top{grid-template-columns:1fr}}
.er .er-prog{border:1.5px solid var(--line);border-radius:14px;background:var(--surface);padding:16px;display:flex;flex-direction:column;gap:4px}
.er .er-prog b{font-family:var(--f-display);font-size:40px;line-height:1}
.er .er-prog span{color:var(--muted);font-size:14px}
.er i{font-style:normal}
.er .er-prog i,.er .er-bar i{display:block;height:10px;border-radius:5px;background:var(--surface-2);overflow:hidden}
.er .er-prog em{display:block;height:100%;background:var(--ok)}
.er .er-bars{display:flex;flex-direction:column;gap:5px}
.er .er-bar{display:grid;grid-template-columns:minmax(150px,250px) 1fr 52px;gap:10px;align-items:center;color:var(--ink);text-decoration:none;font-size:14px}
.er .er-bar em{display:block;height:100%;background:var(--bad);border-radius:5px}
.er .er-bar.done em{background:var(--ok)} .er .er-bar.done span{text-decoration:line-through;color:var(--muted)}
.er .er-bar b{text-align:right;font-family:var(--f-mono);font-size:13px;color:var(--bad)}
.er .er-card{border:1.5px solid var(--line);border-radius:16px;background:var(--surface);margin:0 0 22px;overflow:hidden;scroll-margin-top:120px}
.er .er-card.er-done{border-color:var(--ok)}
.er .er-card header{display:flex;align-items:center;gap:12px;padding:14px 18px;border-bottom:1px solid var(--line);flex-wrap:wrap}
.er .er-card h3{margin:0;font-size:19px} .er .er-card header small{color:var(--muted)}
.er .er-n{width:30px;height:30px;border-radius:50%;background:var(--ink);color:var(--surface);display:grid;place-items:center;font-weight:700;flex:none}
.er .er-lost{margin-left:auto;font-weight:700;color:var(--bad);background:var(--ko-bg);padding:3px 10px;border-radius:999px;font-size:14px}
.er .er-ok{font-weight:700;color:var(--ok);background:var(--ok-bg);padding:3px 10px;border-radius:999px;font-size:14px}
.er .er-why{display:grid;grid-template-columns:repeat(3,1fr);gap:0}
@media (max-width:820px){.er .er-why{grid-template-columns:1fr}}
.er .er-why>div{padding:14px 18px;border-bottom:1px solid var(--line)}
.er .er-why h5{margin:0 0 6px;font-size:12px;letter-spacing:.06em;text-transform:uppercase}
.er .er-w{background:var(--ko-bg)} .er .er-w h5{color:var(--bad)}
.er .er-quote{font-family:var(--f-mono);font-size:13.5px;margin:0}
.er .er-p h5{color:var(--amb)} .er .er-r{background:var(--ok-bg)} .er .er-r h5{color:var(--ok)}
.er .er-why p{margin:0;font-size:15px;line-height:1.55}
.er .er-ex{padding:16px 18px}
.er .er-ex h4{margin:0 0 6px;font-size:16px;color:var(--accent)}
.er .er-st{margin-bottom:10px;line-height:1.6}
.er .er-adj{display:inline-block;font-family:var(--f-mono);font-size:13.5px;background:var(--surface-2);padding:3px 8px;border-radius:6px;margin-top:4px}
.er .er-in{display:grid;grid-template-columns:minmax(180px,330px) minmax(120px,1fr) 22px;gap:10px;align-items:center;margin:6px 0}
@media (max-width:620px){.er .er-in{grid-template-columns:1fr 22px}.er .er-in span{grid-column:1/-1}}
.er .er-in input,.er .er-in select{font:inherit;font-size:15px;padding:7px 10px;border:1.5px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);min-width:0;max-width:100%}
.er .er-in .good{border-color:var(--ok);background:var(--ok-bg)} .er .er-in .bad{border-color:var(--bad);background:var(--ko-bg)}
.er .er-in i.good{color:var(--ok);font-weight:700;background:none} .er .er-in i.bad{color:var(--bad);font-weight:700;background:none}
.er .er-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.er .er-score{font-weight:600;margin:10px 0 0} .er .er-score.good{color:var(--ok)} .er .er-score.bad{color:var(--bad)}
.er .er-hint{margin-top:10px;padding:10px 14px;border-radius:10px;background:var(--amb-bg);border-left:4px solid var(--amb)}
.er .er-sol{margin-top:10px;padding:10px 14px;border-radius:10px;background:var(--surface-2)}
.er .er-sol h5{margin:0 0 4px} .er .er-sol ol{margin:0;padding-left:20px}
`;
function mount(main) {
  if (!document.getElementById('er-css')) { const s = document.createElement('style'); s.id = 'er-css'; s.textContent = CSS; document.head.append(s); }
  ROOT = document.createElement('div'); ROOT.className = 'xm er'; main.append(ROOT); render();
}
window.XERR = {mount, modules: M, ok};
})();
