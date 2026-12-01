/* Vues : carte d'Internet (accueil), pile de couches, et schémas interactifs de chaque chapitre. */
const DIAGRAMS = {};

/* ---------- icônes d'appareils (dessinées autour de 0,0) ---------- */
function icon(type){
  const st = {fill:'var(--surface)', stroke:'var(--ink)', 'stroke-width':1.6, class:'hl'};
  const g = s('g');
  if (type === 'laptop'){ g.append(s('rect', {...st, x:-15, y:-12, width:30, height:19, rx:2}), s('path', {d:'M-20 9h40l-3 5h-34z', fill:'var(--ink)'})); }
  else if (type === 'phone'){ g.append(s('rect', {...st, x:-8, y:-14, width:16, height:28, rx:3}), s('circle', {cx:0, cy:10, r:1.6, fill:'var(--ink)'})); }
  else if (type === 'server'){ for (let k=0;k<3;k++) g.append(s('rect', {...st, x:-14, y:-16+k*11, width:28, height:10, rx:2})); g.append(s('circle',{cx:8,cy:-11,r:1.6,fill:'var(--c-net)'}), s('circle',{cx:8,cy:0,r:1.6,fill:'var(--c-net)'})); }
  else if (type === 'router'){ g.append(s('ellipse', {...st, cx:0, cy:0, rx:17, ry:11}), s('path', {d:'M-9 -3h7l-2-3M9 3h-7l2 3M-3 4l-4 3M3 -4l4 -3', stroke:'var(--ink)', 'stroke-width':1.5, fill:'none'})); }
  else if (type === 'switch'){ g.append(s('rect', {...st, x:-18, y:-9, width:36, height:18, rx:3}), s('path', {d:'M-11 -3h20l-3-3M11 3h-20l3 3', stroke:'var(--ink)', 'stroke-width':1.4, fill:'none'})); }
  else if (type === 'ap'){ g.append(s('rect', {...st, x:-11, y:0, width:22, height:10, rx:2}), s('path', {d:'M-9 -4a12 12 0 0 1 18 0M-5 -1a6 6 0 0 1 10 0', stroke:'var(--ink)', 'stroke-width':1.5, fill:'none'})); }
  else if (type === 'tower'){ g.append(s('path', {...st, d:'M0 -14 9 14H-9Z'}), s('path', {d:'M-14 -16a18 18 0 0 0 0 16M14 -16a18 18 0 0 1 0 16', stroke:'var(--ink)', 'stroke-width':1.5, fill:'none'})); }
  else if (type === 'box'){ g.append(s('rect', {...st, x:-17, y:-10, width:34, height:20, rx:4}), s('path', {d:'M-8 -10v-6M8 -10v-6', stroke:'var(--ink)', 'stroke-width':1.6}), s('circle',{cx:-8,cy:2,r:1.8,fill:'var(--c-net)'}), s('circle',{cx:0,cy:2,r:1.8,fill:'var(--c-app)'})); }
  else if (type === 'ixp'){ g.append(s('circle', {...st, r:16}), s('text', {y:4, 'text-anchor':'middle', 'font-size':10, 'font-weight':700, class:'mono', text:'IXP'})); }
  else if (type === 'dns'){ g.append(s('rect', {...st, x:-15, y:-13, width:30, height:26, rx:4}), s('text', {y:4, 'text-anchor':'middle', 'font-size':9.5, 'font-weight':700, class:'mono', text:'DNS'})); }
  return g;
}

/* ---------- 0. CARTE D'INTERNET ---------- */
const MAP = {
  zones: [
    {x:16,y:16,w:262,h:178,label:'Réseau mobile (4G/5G)',n:'acces-sans-fil',cc:'var(--c-link)'},
    {x:296,y:16,w:536,h:178,label:'ISP de niveau 1 (tier-1) · cœur du réseau',n:'tier1',cc:'var(--c-net)'},
    {x:850,y:16,w:234,h:178,label:'Hiérarchie DNS',n:'dns-hierarchie',cc:'var(--c-app)'},
    {x:16,y:222,w:262,h:170,label:'ISP d’accès',n:'isp-acces',cc:'var(--c-net)'},
    {x:296,y:222,w:330,h:170,label:'ISP régional',n:'isp-regional',cc:'var(--c-net)'},
    {x:644,y:222,w:140,h:170,label:'Point d’échange',n:'ixp',cc:'var(--c-net)'},
    {x:802,y:222,w:282,h:420,label:'Content provider · data center',n:'content-provider',cc:'var(--c-app)'},
    {x:16,y:420,w:300,h:222,label:'Réseau domestique (extrémité)',n:'reseau-acces',cc:'var(--c-link)'},
    {x:334,y:420,w:450,h:222,label:'Réseau de l’université (unil.ch)',n:'reseau-entreprise',cc:'var(--c-link)'},
  ],
  nodes: [
    {id:'phone2',x:70,y:120,t:'phone',l:'Smartphone',n:'hote'},
    {id:'tower',x:190,y:110,t:'tower',l:'Antenne 4G/5G',n:'acces-sans-fil'},
    {id:'tA',x:430,y:105,t:'router',l:'Routeur ISP A',n:'tier1'},
    {id:'tB',x:700,y:105,t:'router',l:'Routeur ISP B',n:'tier1'},
    {id:'root',x:905,y:105,t:'dns',l:'DNS racine',n:'dns-racine'},
    {id:'tld',x:1025,y:105,t:'dns',l:'DNS TLD .ch',n:'dns-tld'},
    {id:'ispR',x:80,y:305,t:'router',l:'Routeur d’accès',n:'routeur'},
    {id:'dnsl',x:205,y:305,t:'dns',l:'DNS local',n:'dns-local'},
    {id:'r1',x:370,y:305,t:'router',l:'Routeur R1',n:'routeur-archi'},
    {id:'r2',x:545,y:305,t:'router',l:'Routeur R2',n:'forwarding-routing'},
    {id:'ixp',x:714,y:305,t:'ixp',l:'IXP',n:'ixp'},
    {id:'cpR',x:860,y:320,t:'router',l:'Routeur du CP',n:'content-provider'},
    {id:'mailA',x:1000,y:300,t:'server',l:'Serveur mail d’Alice',n:'email'},
    {id:'cdn',x:1000,y:430,t:'server',l:'Serveur CDN (vidéo)',n:'cdn'},
    {id:'dc',x:1000,y:560,t:'server',l:'Serveurs web (data center)',n:'data-center'},
    {id:'laptop',x:80,y:505,t:'laptop',l:'Laptop (client)',n:'hote'},
    {id:'phone',x:80,y:600,t:'phone',l:'Smartphone',n:'hote'},
    {id:'ap',x:180,y:560,t:'ap',l:'Point d’accès WiFi',n:'acces-sans-fil'},
    {id:'box',x:255,y:480,t:'box',l:'Box : NAT + DHCP',n:'nat'},
    {id:'entR',x:420,y:490,t:'router',l:'Routeur de l’uni',n:'routeur'},
    {id:'sw',x:540,y:540,t:'switch',l:'Switch Ethernet',n:'switch'},
    {id:'bob',x:420,y:600,t:'laptop',l:'Poste de Bob',n:'hote'},
    {id:'web',x:670,y:480,t:'server',l:'Serveur www.unil.ch',n:'http'},
    {id:'mailB',x:670,y:590,t:'server',l:'Serveur mail unil',n:'smtp'},
    {id:'auth',x:740,y:530,t:'dns',l:'DNS autoritaire',n:'dns-autoritaire'},
  ],
  links: [
    ['phone2','tower','w','acces-sans-fil'],['tower','tA','','reseau-acces'],['tA','tB','','tier1','peering'],['tB','root','','dns-racine'],['tB','tld','','dns-tld'],
    ['laptop','ap','w','acces-sans-fil'],['phone','ap','w','acces-sans-fil'],['ap','box','','couche-liaison'],['box','ispR','','reseau-acces','lien d’accès'],
    ['ispR','dnsl','','dns-local'],['ispR','r1','','isp-regional'],['r1','r2','','packet-switching'],['r1','tA','','network-of-networks','transit'],
    ['r2','ixp','','ixp'],['ixp','cpR','','ixp','peering'],['tB','cpR','','content-provider'],['r2','entR','','bgp','BGP'],
    ['entR','sw','','couche-liaison'],['sw','bob','','switch'],['sw','web','','switch'],['sw','mailB','','switch'],['sw','auth','','switch'],
    ['cpR','mailA','','data-center'],['cpR','cdn','','cdn'],['cpR','dc','','data-center'],
  ],
};
const LAYER_COL = {app:'var(--c-app)', tr:'var(--c-tr)', net:'var(--c-net)', link:'var(--c-link)', phy:'var(--c-phy)'};
const LAYER_NAME = {app:'Application', tr:'Transport', net:'Réseau', link:'Liaison', phy:'Physique'};
const JOURNEYS = [
 {label:'Ouvrir www.unil.ch', steps:[
  {via:['laptop','box'], back:true, L:['app','net','link'], n:'dhcp', t:'Le laptop rejoint le WiFi et obtient une adresse', x:'Il diffuse un <b>DHCP discover</b> ; la box (serveur DHCP) répond <b>offer</b>, puis <b>request</b> / <b>ack</b>. Il reçoit une IP <b>privée</b> (ex. 192.168.1.23), l’adresse de la passerelle et du DNS local.'},
  {via:['laptop','dnsl'], L:['app','tr','net'], n:'dns-local', t:'Requête DNS au serveur local (UDP, port 53)', x:'Le navigateur a besoin de l’IP de <b>www.unil.ch</b>. Il envoie une requête DNS, en <b>UDP</b>, au serveur DNS local de l’ISP. Au passage, la box applique le <b>NAT</b> : elle remplace l’IP et le port source privés par son IP publique et un nouveau port.'},
  {via:['dnsl','root','dnsl','tld','dnsl','auth','dnsl'], L:['app'], n:'dns-resolution', t:'Résolution itérative : racine → TLD → autoritaire', x:'Le DNS local n’a pas la réponse en cache. La <b>racine</b> le renvoie vers le <b>TLD .ch</b>, qui le renvoie vers le serveur <b>autoritaire</b> de unil.ch, qui donne l’adresse IP. Le DNS local la met en <b>cache</b> (TTL).'},
  {via:['dnsl','laptop'], L:['app'], n:'dns-cache', t:'Réponse DNS au laptop', x:'Le serveur local renvoie l’IP. La box retrouve, grâce à sa <b>table NAT</b>, à quel appareil privé la réponse est destinée.'},
  {via:['laptop','web'], back:true, L:['tr'], n:'handshake', t:'3-way handshake TCP vers le port 443', x:'<b>SYN</b> → <b>SYNACK</b> → <b>ACK</b>. Client et serveur choisissent leurs numéros de séquence initiaux et passent à l’état ESTAB.'},
  {via:['laptop','web'], back:true, L:['app','tr'], n:'tls-handshake', t:'Handshake TLS (HTTPS)', x:'Le serveur envoie son <b>certificat</b> signé par une <b>CA</b> ; le navigateur le vérifie. Ils établissent un secret partagé et en dérivent des <b>clés de session</b> symétriques.'},
  {via:['laptop','web'], L:['app','tr','net','link','phy'], n:'encapsulation', t:'Envoi de la requête GET : encapsulation', x:'<code>GET / HTTP/1.1</code> (message) → + en-tête TCP (<b>segment</b>) → + en-tête IP (<b>datagramme</b>) → + en-tête WiFi/Ethernet (<b>trame</b>) → bits sur le support.'},
  {via:['box','ispR','r1','r2','entR'], L:['net'], n:'forwarding-routing', t:'Traversée du cœur : forwarding à chaque routeur', x:'Chaque routeur lit l’IP de destination, fait un <b>longest prefix match</b> dans sa table de transfert et envoie le paquet sur le bon lien (<b>store-and-forward</b>). Les tables sont calculées par <b>OSPF</b> dans chaque AS et <b>BGP</b> entre les AS.'},
  {via:['r1','r2'], L:['net','phy'], n:'delais', t:'À chaque saut : 4 délais', x:'Traitement + <b>file d’attente</b> (si congestion) + <b>transmission</b> (L/R) + <b>propagation</b> (d/s). Si un buffer est plein, le paquet est <b>perdu</b> et TCP le retransmettra.'},
  {via:['entR','sw','web'], L:['link'], n:'switch', t:'Dans le réseau de l’uni : le switch', x:'Le routeur de l’uni réencapsule le datagramme dans une trame Ethernet ; le <b>switch</b> (couche 2) la livre au serveur web, dans le même sous-réseau.'},
  {via:['web','laptop'], L:['app','tr'], n:'http-reponse', t:'Réponse HTTP 200 OK (+ cookie)', x:'Le serveur renvoie <code>200 OK</code> et la page HTML, éventuellement un <code>Set-cookie</code>. TCP démultiplexe vers la socket du navigateur ; la <b>fenêtre de congestion</b> grandit (slow start). Les objets suivants passent par la même connexion (<b>HTTP persistant</b>).'},
 ]},
 {label:'Envoyer un e-mail à Bob', steps:[
  {via:['laptop','mailA'], L:['app','tr'], n:'smtp', t:'Alice envoie l’e-mail à son serveur', x:'Son agent utilisateur (webmail : HTTP ; client mail : SMTP) envoie le message à <b>son</b> serveur mail, qui le place dans sa <b>file d’envoi</b>.'},
  {via:['mailA','tB','root','tB','tld','tB','cpR','ixp','r2','entR','sw','auth','sw','entR','r2','ixp','cpR','mailA'], L:['app'], n:'dns-rr', t:'Le serveur cherche le serveur mail de unil.ch (DNS MX)', x:'Il demande l’enregistrement <b>MX</b> du domaine unil.ch (puis l’enregistrement <b>A</b> de ce serveur) : la hiérarchie DNS renvoie le nom canonique et l’IP du serveur mail.'},
  {via:['mailA','mailB'], back:true, L:['tr'], n:'handshake', t:'Connexion TCP vers le port 25', x:'Le serveur d’Alice agit comme <b>client SMTP</b> et ouvre une connexion TCP avec le serveur de Bob (<b>serveur SMTP</b>).'},
  {via:['mailA','mailB'], L:['app'], n:'smtp', t:'Transfert SMTP direct', x:'Handshake SMTP, transfert du message (en-têtes To, From, Subject, ligne vide, corps ASCII), clôture. Le serveur de Bob le range dans sa <b>boîte mail</b>.'},
  {via:['bob','mailB'], back:true, L:['app'], n:'imap', t:'Bob lit l’e-mail avec IMAP', x:'Le message reste sur le serveur ; l’agent de Bob le récupère avec <b>IMAP</b> (ou HTTP pour un webmail).'},
 ]},
 {label:'Regarder une vidéo (CDN)', steps:[
  {via:['laptop','dc'], back:true, L:['app'], n:'streaming', t:'Le site renvoie un fichier manifest', x:'La page de la plateforme indique où se trouvent les copies de la vidéo.'},
  {via:['laptop','dnsl'], back:true, L:['app'], n:'dns', t:'Le DNS dirige vers le serveur CDN le plus proche', x:'Le nom du contenu est résolu vers un <b>serveur CDN</b> proche du client (ici placé derrière un IXP : approche <b>bring home</b>).'},
  {via:['cdn','cpR','ixp','r2','r1','ispR','box','laptop'], L:['app','tr'], n:'cdn', t:'La vidéo arrive depuis la copie la plus proche', x:'Moins de liens traversés, pas de transit coûteux par les tier-1, moins de risque de <b>bottleneck</b>. Avec <b>enter deep</b>, le serveur serait directement dans le réseau de l’ISP d’accès.'},
 ]},
];

function graphPath(a, b){
  const adj = {}; MAP.links.forEach(([x,y]) => { (adj[x]=adj[x]||[]).push(y); (adj[y]=adj[y]||[]).push(x); });
  const prev = {[a]:null}, q = [a];
  while (q.length){ const u = q.shift(); if (u === b) break; for (const v of adj[u]||[]) if (!(v in prev)){ prev[v]=u; q.push(v); } }
  const p = []; for (let u=b; u!=null; u=prev[u]) p.unshift(u); return p;
}
function expandVia(via, back){
  let p = [via[0]];
  for (let i=1;i<via.length;i++) p = p.concat(graphPath(via[i-1], via[i]).slice(1));
  if (back) p = p.concat(p.slice(0,-1).reverse());
  return p;
}

function renderHome(main){
  main.append(h('div', {class:'view-head'}, h('div', {},
    h('span', {class:'eyebrow'}, 'Vue d’ensemble'),
    h('h1', {}, 'La carte d’Internet'),
    h('p', {class:'lede'}, 'Tout le cours sur un seul schéma. Cliquez sur une zone, un appareil ou un lien pour ouvrir sa fiche. Lancez un parcours pour suivre un paquet de bout en bout, couche par couche.'))));
  const grid = h('div', {class:'home-grid'});
  const left = h('div', {style:{minWidth:0}});
  const map = h('div', {class:'diagram', style:{'--minw':'860px'}});
  const svgEl = s('svg', {viewBox:'0 0 1100 660', role:'img', 'aria-label':'Carte d’Internet cliquable'});
  const pos = {}; MAP.nodes.forEach(n => pos[n.id] = n);
  MAP.zones.forEach(z => {
    const g = s('g', {'data-n': z.n});
    g.append(s('rect', {class:'hl', x:z.x, y:z.y, width:z.w, height:z.h, rx:12, fill:'var(--surface)', stroke:z.cc, 'stroke-width':1.4, 'stroke-dasharray':'6 4', opacity:.95}));
    g.append(s('text', {x:z.x+12, y:z.y+20, 'font-size':12, 'font-weight':600, fill:z.cc, class:'mono', text:z.label.toUpperCase()}));
    svgEl.append(g);
  });
  const linkEls = {};
  MAP.links.forEach(([a,b,type,n,lab]) => {
    const A = pos[a], B = pos[b];
    const g = s('g', {'data-n':n});
    g.append(s('line', {x1:A.x, y1:A.y, x2:B.x, y2:B.y, stroke:'transparent', 'stroke-width':14}));
    const ln = s('line', {class:'hl', x1:A.x, y1:A.y, x2:B.x, y2:B.y, stroke:'var(--muted)', 'stroke-width':2, 'stroke-dasharray': type==='w' ? '3 5' : null});
    g.append(ln);
    if (lab){ const mx=(A.x+B.x)/2, my=(A.y+B.y)/2; g.append(s('text', {x:mx, y:my-6, 'text-anchor':'middle', 'font-size':10.5, fill:'var(--muted)', class:'mono', text:lab})); }
    svgEl.append(g); linkEls[a+'|'+b] = linkEls[b+'|'+a] = ln;
  });
  const nodeEls = {};
  MAP.nodes.forEach(nd => {
    const g = s('g', {'data-n':nd.n, transform:`translate(${nd.x},${nd.y})`});
    g.append(s('circle', {r:24, fill:'transparent'}));
    g.append(icon(nd.t));
    g.append(s('text', {y:32, 'text-anchor':'middle', 'font-size':11.5, text:nd.l}));
    svgEl.append(g); nodeEls[nd.id] = g;
  });
  const pathEl = s('polyline', {fill:'none', stroke:'var(--accent)', 'stroke-width':4, 'stroke-linecap':'round', 'stroke-linejoin':'round', opacity:0, class:'flowing'});
  const dot = s('circle', {r:7, fill:'var(--accent)', stroke:'var(--surface)', 'stroke-width':2.5, opacity:0});
  svgEl.append(pathEl, dot);
  map.append(svgEl);
  left.append(map, h('div', {class:'legend'},
    ...Object.keys(LAYER_COL).map(k => h('span', {style:{'--cc':LAYER_COL[k]}}, h('i'), 'Couche '+LAYER_NAME[k].toLowerCase())),
    h('span', {}, '— lien filaire'), h('span', {}, '··· lien sans-fil')));
  bindHot(svgEl);

  /* panneau du parcours */
  const side = h('div', {class:'side'});
  const jb = h('section', {class:'block', style:{marginBottom:0}});
  jb.append(h('h2', {}, 'Suivre un paquet'), h('p', {class:'sub'}, 'Chaque étape surligne le chemin sur la carte et indique les couches en jeu.'));
  const jhost = h('div');
  let anim = null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function showPath(ids){
    cancelAnimationFrame(anim);
    const pts = ids.map(id => pos[id]);
    pathEl.setAttribute('points', pts.map(p => p.x+','+p.y).join(' '));
    pathEl.setAttribute('opacity', .55);
    Object.values(nodeEls).forEach(g => g.classList.toggle('lit', false));
    ids.forEach(id => nodeEls[id].classList.add('lit'));
    if (pts.length < 2 || reduce){ dot.setAttribute('opacity', pts.length ? 1 : 0); if (pts[0]){ dot.setAttribute('cx', pts[0].x); dot.setAttribute('cy', pts[0].y);} return; }
    const seg = []; let tot = 0;
    for (let i=1;i<pts.length;i++){ const d = Math.hypot(pts[i].x-pts[i-1].x, pts[i].y-pts[i-1].y); seg.push(d); tot += d; }
    const dur = Math.max(1400, tot*3.2); let t0 = null;
    dot.setAttribute('opacity', 1);
    const tick = ts => {
      if (!t0) t0 = ts; let d = ((ts - t0) % (dur + 700)) / dur * tot; if (d > tot) d = tot;
      let i = 0; while (i < seg.length-1 && d > seg[i]){ d -= seg[i]; i++; }
      const r = seg[i] ? Math.min(1, d/seg[i]) : 0;
      dot.setAttribute('cx', pts[i].x + (pts[i+1].x-pts[i].x)*r); dot.setAttribute('cy', pts[i].y + (pts[i+1].y-pts[i].y)*r);
      anim = requestAnimationFrame(tick);
    };
    anim = requestAnimationFrame(tick);
  }
  function runJourney(j){
    jhost.innerHTML = '';
    const steps = JOURNEYS[j].steps.map(st => ({title:st.t, n:st.n, text:`<div style="margin:6px 0 6px;display:flex;gap:5px;flex-wrap:wrap">${st.L.map(k=>`<span class="tag" style="--cc:${LAYER_COL[k]}">${LAYER_NAME[k]}</span>`).join('')}</div>${st.x}`}));
    stepper(jhost, steps, i => showPath(expandVia(JOURNEYS[j].steps[i].via, JOURNEYS[j].steps[i].back)));
  }
  const seg = h('div', {class:'seg col', role:'group', style:{marginBottom:'6px'}});
  JOURNEYS.forEach((jr, j) => seg.append(h('button', {'aria-pressed': j===0?'true':'false', onclick:e => { seg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false')); e.currentTarget.setAttribute('aria-pressed','true'); runJourney(j); }}, jr.label)));
  jb.append(seg, jhost);
  side.append(jb);
  grid.append(left, side);
  main.append(grid);
  runJourney(0);

  main.append(h('h2', {class:'section-title'}, 'Les chapitres'));
  const chs = h('div', {class:'chapters'});
  chs.append(h('button', {class:'chap', style:{'--cc':'var(--ink)'}, onclick:()=>go('couches')}, h('span', {class:'eyebrow'}, 'Fil rouge'), h('b', {}, 'Le modèle en couches'), h('span', {}, 'Les 5 couches, l’encapsulation et quel appareil implémente quoi.')));
  CHAPTERS.forEach(c => {
    const p = chapterProgress(c.id);
    chs.append(h('button', {class:'chap', style:{'--cc':c.cc}, onclick:()=>go(c.id)}, h('span', {class:'eyebrow'}, 'Chapitre '+c.num), h('b', {}, c.title), h('span', {}, c.lede.split('.')[0]+'.'), h('div', {class:'bar'}, h('i', {style:{width:(p.pct)+'%'}}))));
  });
  chs.append(h('button', {class:'chap', style:{'--cc':'var(--accent)'}, onclick:()=>go('quiz')}, h('span', {class:'eyebrow'}, 'Entraînement'), h('b', {}, 'Quiz'), h('span', {}, 'Questions à choix multiple tirées des examens 2023 et 2024, avec corrigé expliqué.')));
  chs.append(h('button', {class:'chap', style:{'--cc':'var(--accent)'}, onclick:()=>go('flash')}, h('span', {class:'eyebrow'}, 'Flashcards'), h('b', {}, '200 cartes, révision espacée'), h('span', {}, 'Glisse à droite si tu sais, à gauche si tu ne sais pas : chaque carte revient au bon moment.')));
  chs.append(h('button', {class:'chap', style:{'--cc':'var(--ok)'}, onclick:()=>go('e2024')}, h('span', {class:'eyebrow'}, 'Anciens examens'), h('b', {}, 'Examens 2023 et 2024'), h('span', {}, 'Chaque exercice mot pour mot : écris ta réponse, compare avec le corrigé détaillé, examen blanc chronométré.')));
  chs.append(h('button', {class:'chap', style:{'--cc':'var(--ok)'}, onclick:()=>go('carnet')}, h('span', {class:'eyebrow'}, 'Mon carnet'), h('b', {}, 'Mes réponses et corrections'), h('span', {}, 'Tout ce que tu as écrit : tes réponses, tes QCM ratés et tes notes perso.')));
  main.append(chs);
}

/* ---------- PILE DE COUCHES ---------- */
const LAYERS = [
  {k:'app', name:'Application', n:'couche-application', pdu:'message', role:'Applications réseau, interface utilisateur / réseau', protos:[['HTTP','http'],['HTTPS','https'],['SMTP','smtp'],['IMAP','imap'],['DNS','dns'],['FTP','services-transport']], where:'Hôtes uniquement', ch:'application'},
  {k:'tr', name:'Transport', n:'couche-transport', pdu:'segment', role:'Communication logique entre processus (ports)', protos:[['TCP','tcp'],['UDP','udp'],['QUIC','quic'],['TLS (au-dessus)','tls']], where:'Hôtes uniquement', ch:'transport'},
  {k:'net', name:'Réseau', n:'couche-reseau', pdu:'datagramme', role:'Routage d’hôte à hôte à travers les routeurs', protos:[['IP','ip-datagramme'],['ICMP','icmp'],['IPsec','ipsec'],['OSPF','ospf'],['BGP','bgp'],['DHCP*','dhcp'],['NAT','nat']], where:'Hôtes et routeurs', ch:'reseau'},
  {k:'link', name:'Liaison', n:'couche-liaison', pdu:'trame', role:'Transfert entre éléments voisins, sur un lien', protos:[['Ethernet','switch'],['WiFi 802.11','acces-sans-fil']], where:'Hôtes, routeurs, switches'},
  {k:'phy', name:'Physique', n:'couche-physique', pdu:'bits', role:'Transmission brute des bits sur le support', protos:[['Fibre, cuivre, radio','supports']], where:'Partout'},
];
function renderLayers(main){
  main.append(h('div', {class:'view-head'}, h('div', {}, h('span', {class:'eyebrow'}, 'Fil rouge du cours'), h('h1', {}, 'Le modèle en couches'),
    h('p', {class:'lede'}, 'Chaque chapitre du cours correspond à une couche. Cliquez sur une couche pour voir ses protocoles, puis suivez l’encapsulation d’un message à travers un switch et un routeur.'))));
  const g2 = h('div', {class:'grid2'});
  const b1 = block('Les 5 couches du modèle Internet', 'De haut en bas : Application – Transport – Réseau – Liaison – Physique.');
  const list = h('div', {class:'layers'});
  const detail = h('div', {class:'steptext', style:{marginTop:'12px'}});
  LAYERS.forEach((L, i) => {
    const b = h('button', {class:'layer', style:{'--cc':LAYER_COL[L.k]}}, h('div', {}, h('b', {}, (5-i)+'. '+L.name)), h('small', {}, L.role), h('span', {class:'pdu'}, L.pdu));
    b.onclick = () => { list.querySelectorAll('.layer').forEach(x=>x.classList.remove('sel')); b.classList.add('sel');
      detail.innerHTML = `<span class="k">Couche ${5-i} · PDU : ${L.pdu} · ${L.where}</span><b>${L.name}</b><div style="margin:4px 0 8px">${L.role}.</div><div class="rel">${L.protos.map(p=>`<button class="chip" style="--cc:${LAYER_COL[L.k]}" data-open="${p[1]}"><i></i>${p[0]}</button>`).join('')}<button class="chip" data-open="${L.n}"><i></i>Fiche de la couche</button>${L.ch?`<button class="chip" data-go="${L.ch}"><i></i>Ouvrir le chapitre →</button>`:''}</div>${L.k==='net'?'<p class="hint" style="margin-top:6px">* DHCP est techniquement un protocole applicatif (sur UDP) ; le cours le range avec l’adressage IP, au chapitre réseau.</p>':''}`;
      detail.querySelectorAll('[data-open]').forEach(x => x.onclick = () => openNotion(x.dataset.open));
      detail.querySelectorAll('[data-go]').forEach(x => x.onclick = () => go(x.dataset.go));
    };
    list.append(b);
  });
  b1.append(list, detail); list.firstChild.click();
  const b2 = block('Quel appareil implémente quelles couches ?', 'Plus on est au cœur du réseau, moins on remonte dans la pile.');
  b2.append(h('div', {class:'prose', html:`<div class="tablewrap"><table><tr><th>Couche</th><th>Hôte</th><th>Routeur</th><th>Switch</th></tr>
  ${LAYERS.map((L,i)=>`<tr><td><b style="color:${LAYER_COL[L.k]}">${L.name}</b></td><td>✔</td><td>${i>=2?'✔':'—'}</td><td>${i>=3?'✔':'—'}</td></tr>`).join('')}</table></div>
  <p>Les routeurs et switches n’exécutent pas d’applications : c’est ce qui permet de déployer rapidement de nouvelles applications seulement aux extrémités (« end-to-end »).</p>
  <p>Pourquoi des couches ? Une <b>structure explicite</b> et la <b>modularité</b> : changer une couche est transparent pour les autres (analogie du voyage en avion).</p>`}));
  b2.querySelectorAll('table').forEach(t=>t.addEventListener('click',()=>openNotion('modele-internet')));
  g2.append(b1, b2);
  main.append(g2, h('div', {style:{height:'22px'}}));

  /* encapsulation pas à pas */
  const b3 = block('Encapsulation pas à pas', 'Source → switch → routeur → destination. Chaque couche ajoute son en-tête en descendant et le retire en remontant.');
  const W=860, H=330;
  const wrap = h('div', {class:'diagram', style:{'--minw':'640px'}});
  const sv = s('svg', {viewBox:`0 0 ${W} ${H}`});
  const cols = [{x:110,label:'Hôte source',n:5},{x:330,label:'Switch',n:2},{x:530,label:'Routeur',n:3},{x:750,label:'Hôte destination',n:5}];
  const order = ['app','tr','net','link','phy'];
  const cells = {};
  cols.forEach((c,ci) => {
    sv.append(s('text', {x:c.x, y:22, 'text-anchor':'middle', 'font-size':13, 'font-weight':600, text:c.label}));
    order.forEach((k, li) => {
      if (li < 5 - c.n) return;
      const y = 34 + li*44;
      const r = s('rect', {x:c.x-70, y, width:140, height:36, rx:6, fill:'var(--surface)', stroke:LAYER_COL[k], 'stroke-width':1.6});
      sv.append(r, s('text', {x:c.x, y:y+23, 'text-anchor':'middle', 'font-size':12.5, text:LAYER_NAME[k]}));
      cells[ci+'-'+k] = r;
    });
  });
  sv.append(s('line', {x1:40, x2:820, y1:34+4*44+46, y2:34+4*44+46, stroke:'var(--muted)', 'stroke-width':2}));
  sv.append(s('text', {x:430, y:34+4*44+62, 'text-anchor':'middle', 'font-size':11.5, fill:'var(--muted)', text:'support physique'}));
  const pkt = s('g', {transform:'translate(0,300)'}); sv.append(pkt);
  wrap.append(sv); b3.append(wrap);
  const HD = {M:['M','app','message'], Ht:['Ht','tr','en-tête transport'], Hn:['Hn','net','en-tête réseau'], Hl:['Hl','link','en-tête liaison']};
  function drawPkt(parts){
    pkt.innerHTML=''; let x = 430 - parts.length*34;
    parts.forEach(p => { const [lab,k] = HD[p]; const w = p==='M'?110:56;
      pkt.append(s('rect', {x, y:0, width:w-4, height:24, rx:4, fill:LAYER_COL[k], opacity:.9}), s('text', {x:x+(w-4)/2, y:16.5, 'text-anchor':'middle', 'font-size':12, 'font-weight':600, fill:'var(--surface)', class:'mono', text:lab})); x += w; });
  }
  const ES = [
    {c:0,k:'app',p:['M'],t:'L’application crée le message M',x:'Ex. une requête HTTP. Elle le passe à la couche transport via la socket.'},
    {c:0,k:'tr',p:['Ht','M'],t:'Transport : segment = Ht + M',x:'TCP ou UDP ajoute ports source/destination, numéros de séquence, checksum…'},
    {c:0,k:'net',p:['Hn','Ht','M'],t:'Réseau : datagramme = Hn + segment',x:'IP ajoute les adresses IP source et destination, le TTL, le protocole supérieur.'},
    {c:0,k:'link',p:['Hl','Hn','Ht','M'],t:'Liaison : trame = Hl + datagramme',x:'Ethernet ou WiFi ajoute l’adresse du voisin direct sur le lien.'},
    {c:0,k:'phy',p:['Hl','Hn','Ht','M'],t:'Physique : les bits partent sur le support',x:'Signal électrique, lumineux ou radio.'},
    {c:1,k:'link',p:['Hl','Hn','Ht','M'],t:'Le switch remonte jusqu’à la couche liaison',x:'Il lit seulement l’en-tête de liaison Hl pour choisir son port de sortie. Il ne regarde pas l’IP.'},
    {c:2,k:'net',p:['Hn','Ht','M'],t:'Le routeur remonte jusqu’à la couche réseau',x:'Il retire Hl, lit l’IP de destination dans Hn (forwarding, longest prefix match, TTL − 1), puis réencapsule dans une <b>nouvelle trame</b> pour le lien suivant.'},
    {c:3,k:'link',p:['Hl','Hn','Ht','M'],t:'Destination : la trame arrive',x:'La désencapsulation commence : chaque couche retire son en-tête.'},
    {c:3,k:'net',p:['Hn','Ht','M'],t:'Réseau : on retire Hl, on lit Hn',x:'L’IP de destination est bien la mienne : on passe le segment à la couche transport.'},
    {c:3,k:'tr',p:['Ht','M'],t:'Transport : démultiplexage',x:'Le port de destination dans Ht indique à quelle socket livrer le message.'},
    {c:3,k:'app',p:['M'],t:'L’application reçoit M',x:'Le serveur web lit la requête HTTP.'},
  ];
  stepper(b3, ES.map(e=>({title:e.t, text:e.x, n:'encapsulation'})), i => {
    Object.values(cells).forEach(r => { r.setAttribute('fill','var(--surface)'); r.setAttribute('stroke-width',1.6); });
    const c = cells[ES[i].c+'-'+ES[i].k]; if (c){ c.setAttribute('fill','var(--accent-soft)'); c.setAttribute('stroke-width',3.5); }
    drawPkt(ES[i].p);
  });
  main.append(b3);
}

/* ---------- 1. INTRODUCTION ---------- */
DIAGRAMS.intro = function(main){
  /* délais */
  const bd = block('Les 4 sources de délai', 'Cliquez sur chaque partie du trajet d’un paquet entre A et B à travers un routeur.');
  const W=820,H=230; const wrap=h('div',{class:'diagram',style:{'--minw':'560px'}}); const sv=s('svg',{viewBox:`0 0 ${W} ${H}`});
  const info = h('div',{class:'steptext'});
  const D = {
    proc:{t:'d_proc : traitement',x:'Le routeur vérifie les erreurs de bits et détermine le lien de sortie. Typiquement moins d’une milliseconde.',f:'—'},
    queue:{t:'d_queue : file d’attente',x:'Le paquet attend que les paquets devant lui soient transmis. Dépend de la <b>congestion</b> : de 0 à très long, voire perte si le buffer est plein.',f:'variable'},
    trans:{t:'d_trans : transmission',x:'Temps pour pousser tous les bits du paquet sur le lien. Dépend de la taille L et du <b>débit</b> R.',f:'L / R'},
    prop:{t:'d_prop : propagation',x:'Temps pour qu’un bit parcoure le lien. Dépend de la <b>longueur</b> d du lien et de la vitesse s (≈ 2·10⁸ m/s).',f:'d / s'},
  };
  function show(k){ info.innerHTML = `<span class="k">d_nodal = d_proc + d_queue + d_trans + d_prop</span><b>${D[k].t}</b> <code class="mono">${D[k].f}</code><div>${D[k].x}</div>`; sv.querySelectorAll('[data-d]').forEach(g=>g.classList.toggle('active', g.dataset.d===k)); }
  sv.append(s('g',{transform:'translate(70,120)'},icon('laptop')), s('text',{x:70,y:160,'text-anchor':'middle','font-size':12,text:'A'}));
  sv.append(s('g',{transform:'translate(750,120)'},icon('laptop')), s('text',{x:750,y:160,'text-anchor':'middle','font-size':12,text:'B'}));
  sv.append(s('line',{x1:95,y1:120,x2:300,y2:120,stroke:'var(--muted)','stroke-width':2}));
  sv.append(s('line',{x1:470,y1:120,x2:720,y2:120,stroke:'var(--muted)','stroke-width':2}));
  const mkHot=(k,el,lab,lx,ly)=>{ const g=s('g',{'data-d':k,tabindex:0,role:'button',class:'hot'}); g.append(el, s('text',{x:lx,y:ly,'text-anchor':'middle','font-size':12.5,'font-weight':600,class:'mono',text:lab})); g.onclick=()=>show(k); g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show(k);}}; sv.append(g); };
  mkHot('proc', s('circle',{class:'hl',cx:330,cy:120,r:30,fill:'var(--surface)',stroke:'var(--ink)','stroke-width':1.6}), 'd_proc',330,124);
  const q=s('g'); q.append(s('rect',{class:'hl',x:370,y:100,width:90,height:40,rx:4,fill:'var(--surface)',stroke:'var(--ink)','stroke-width':1.6})); for(let i=0;i<4;i++) q.append(s('rect',{x:376+i*20,y:107,width:15,height:26,rx:2,fill:'var(--c-net)',opacity:.7}));
  mkHot('queue', q, 'd_queue', 415, 90);
  const tr=s('g'); tr.append(s('rect',{class:'hl',x:470,y:104,width:60,height:32,rx:4,fill:'var(--accent-soft)',stroke:'var(--ink)','stroke-width':1.6})); for(let i=0;i<5;i++) tr.append(s('line',{x1:478+i*10,y1:110,x2:478+i*10,y2:130,stroke:'var(--accent)','stroke-width':3}));
  mkHot('trans', tr, 'd_trans', 500, 158);
  mkHot('prop', s('line',{class:'hl',x1:540,y1:120,x2:715,y2:120,stroke:'var(--muted)','stroke-width':8,'stroke-opacity':.35}), 'd_prop', 628, 108);
  sv.append(s('text',{x:400,y:205,'text-anchor':'middle','font-size':12,fill:'var(--muted)',text:'routeur : traitement → file d’attente → transmission sur le lien → propagation jusqu’à B'}));
  wrap.append(sv); bd.append(wrap, info, h('div',{class:'controls',style:{marginTop:'10px'}}, h('button',{class:'chip',onclick:()=>openNotion('delais')},'Fiche : les 4 délais'), h('button',{class:'chip',onclick:()=>openNotion('throughput')},'Fiche : throughput et bottleneck')));
  show('trans');

  /* paquets vs circuits : simulation */
  const bp = block('Paquets vs circuits : la simulation du cours', 'Lien de 1 Gb/s ; chaque utilisateur veut 100 Mb/s quand il est actif, et n’est actif que 10 % du temps.');
  const simW=780, simH=200; const sw=h('div',{class:'diagram',style:{'--minw':'520px'}}); const ss=s('svg',{viewBox:`0 0 ${simW} ${simH}`}); sw.append(ss);
  const users=[]; for(let i=0;i<35;i++){ const c=s('circle',{cx:30+(i%7)*34,cy:40+Math.floor(i/7)*30,r:10,fill:'var(--surface-2)',stroke:'var(--line)'}); ss.append(c); users.push(c); }
  ss.append(s('text',{x:132,y:190,'text-anchor':'middle','font-size':12,fill:'var(--muted)',text:'35 utilisateurs (paquets)'}));
  const histX=290; ss.append(s('line',{x1:histX,y1:150,x2:770,y2:150,stroke:'var(--line)'}));
  const capY = 150 - 10*9; ss.append(s('line',{x1:histX,y1:capY,x2:770,y2:capY,stroke:'var(--bad)','stroke-dasharray':'5 4'}), s('text',{x:768,y:capY-5,'text-anchor':'end','font-size':11.5,fill:'var(--bad)',text:'capacité : 10 actifs × 100 Mb/s'}));
  const bars=s('g'); ss.append(bars);
  const readout=h('p',{class:'hint',style:{marginTop:'8px'}});
  let hist=[], over=0, ticks=0, timer=null;
  function tick(){ let k=0; users.forEach(c=>{const on=Math.random()<0.1; if(on)k++; c.setAttribute('fill',on?'var(--accent)':'var(--surface-2)');});
    hist.push(k); if(hist.length>60)hist.shift(); ticks++; if(k>10)over++;
    bars.innerHTML=''; hist.forEach((v,i)=>bars.append(s('rect',{x:histX+4+i*8,y:150-v*9,width:6,height:v*9,fill:v>10?'var(--bad)':'var(--c-net)'})));
    readout.innerHTML=`Instant ${ticks} : <b>${k}</b> actifs. Dépassements de capacité : <b>${over}</b> sur ${ticks} instants (théorie : moins de 0,04 %). En commutation de circuits, on serait limité à <b>10 utilisateurs</b>.`; }
  const run=h('button',{class:'btn sm primary',onclick:()=>{ if(timer){clearInterval(timer);timer=null;run.textContent='▶ Lancer';} else {timer=setInterval(tick,180);run.textContent='⏸ Pause';} }},'▶ Lancer');
  bp.append(sw, h('div',{class:'stepbar'}, run, h('button',{class:'btn sm',onclick:tick},'Un instant'), h('button',{class:'chip',onclick:()=>openNotion('packet-vs-circuit')},'Fiche')), readout);
  tick();
  const obs = new MutationObserver(()=>{ if(!document.body.contains(bp)){ clearInterval(timer); obs.disconnect(); } }); obs.observe(document.getElementById('main'),{childList:true});

  /* network of networks */
  const bn = block('Comment Internet est devenu un « réseau de réseaux »', 'La construction en 5 étapes du cours.');
  const NW=820,NH=300; const nw=h('div',{class:'diagram',style:{'--minw':'560px'}}); const ns=s('svg',{viewBox:`0 0 ${NW} ${NH}`}); nw.append(ns);
  const acc=[]; for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; acc.push({x:410+Math.cos(a)*360,y:160+Math.sin(a)*120}); }
  const layer=n=>{const g=s('g',{'data-stage':n}); ns.append(g); return g;};
  const L0=layer(0),L1=layer(1),L2=layer(2),L3=layer(3),L4=layer(4),L5=layer(5);
  const ISP={g:{x:410,y:160},A:{x:300,y:120},B:{x:520,y:120},C:{x:410,y:215}};
  function box(g,x,y,lab,col,w=86){ g.append(s('rect',{x:x-w/2,y:y-15,width:w,height:30,rx:8,fill:'var(--surface)',stroke:col,'stroke-width':2}), s('text',{x,y:y+4.5,'text-anchor':'middle','font-size':12,'font-weight':600,text:lab})); }
  acc.forEach((p,i)=>{ L0.append(s('circle',{cx:p.x,cy:p.y,r:15,fill:'var(--surface-2)',stroke:'var(--c-link)'}), s('text',{x:p.x,y:p.y+4,'text-anchor':'middle','font-size':9,class:'mono',text:'accès'})); });
  acc.forEach(p=>L1.append(s('line',{x1:p.x,y1:p.y,x2:ISP.g.x,y2:ISP.g.y,stroke:'var(--line)'}))); box(L1,ISP.g.x,ISP.g.y,'ISP global','var(--c-net)',100);
  acc.forEach((p,i)=>{ const t=[ISP.A,ISP.B,ISP.C][i%3]; L2.append(s('line',{x1:p.x,y1:p.y,x2:t.x,y2:t.y,stroke:'var(--line)'})); }); box(L2,ISP.A.x,ISP.A.y,'ISP A','var(--c-net)'); box(L2,ISP.B.x,ISP.B.y,'ISP B','var(--c-net)'); box(L2,ISP.C.x,ISP.C.y,'ISP C','var(--c-net)');
  L3.append(s('line',{x1:ISP.A.x+43,y1:ISP.A.y,x2:ISP.B.x-43,y2:ISP.B.y,stroke:'var(--accent)','stroke-width':2.5,'stroke-dasharray':'6 4'}), s('text',{x:410,y:110,'text-anchor':'middle','font-size':11,fill:'var(--accent)',text:'peering'}));
  L3.append(s('circle',{cx:350,cy:170,r:14,fill:'var(--surface)',stroke:'var(--accent)','stroke-width':2}), s('text',{x:350,y:174,'text-anchor':'middle','font-size':9,'font-weight':700,class:'mono',text:'IXP'}), s('circle',{cx:470,cy:170,r:14,fill:'var(--surface)',stroke:'var(--accent)','stroke-width':2}), s('text',{x:470,y:174,'text-anchor':'middle','font-size':9,'font-weight':700,class:'mono',text:'IXP'}));
  box(L4,170,250,'ISP régional','var(--c-tr)',104); box(L4,650,250,'ISP régional','var(--c-tr)',104);
  box(L5,410,40,'Content provider (Google)','var(--c-app)',190); L5.append(s('line',{x1:410,y1:55,x2:350,y2:156,stroke:'var(--c-app)','stroke-width':2}), s('line',{x1:410,y1:55,x2:470,y2:156,stroke:'var(--c-app)','stroke-width':2}));
  const NS=[
    {t:'Des millions de réseaux d’accès à relier',x:'Relier chacun à tous les autres demanderait O(N²) connexions : impossible.'},
    {t:'1. Un ISP global de transit',x:'Chaque réseau d’accès se connecte à un ISP global.'},
    {t:'2. Des ISP concurrents',x:'Si l’ISP global est rentable, des concurrents apparaissent (ISP A, B, C)…'},
    {t:'3. Peering et IXP',x:'… qui veulent être connectés entre eux : <b>liens de peering</b> et <b>Internet exchange points</b>.'},
    {t:'4. ISP régionaux',x:'Des réseaux régionaux relient les réseaux d’accès aux ISP de niveau 1.'},
    {t:'5. Content provider networks',x:'Google, Microsoft… ont leur propre réseau, proche des utilisateurs, souvent en évitant les tier-1.'},
  ];
  nw.style.marginBottom='0'; bn.append(nw);
  stepper(bn, NS.map(x=>({...x,n:'network-of-networks'})), i => { [L0,L1,L2,L3,L4,L5].forEach((g,j)=>{ let vis = j===0 || j===i || (j>=2 && j<=i && i>=2); if(j===1) vis = i===1; g.setAttribute('opacity', vis?1:0); }); });

  /* gouvernance */
  const bg = block('Qui gouverne Internet ?', 'Cliquez sur un organisme.');
  const ORG = {ISOC:'Internet Society : supervise le développement d’Internet ; autorité morale et technique sur l’IAB et l’ICANN.',ICANN:'Attribue les adresses IP et les noms de domaine de haut niveau (.com, .ch…) ; maintient les serveurs racines du DNS. Longtemps liée au département du commerce américain.',IAB:'Internet Architecture Board : surveille le développement d’Internet (TCP/IP) ; supervise l’IRTF et l’IETF.',IRTF:'Internet Research Task Force : évolution à long terme des protocoles et architectures ; prépare les travaux de l’IETF.',IETF:'Internet Engineering Task Force : spécifie et implémente les nouveaux protocoles TCP/IP ; publie les RFC.',W3C:'World Wide Web Consortium : standards du Web et compatibilité des technologies web.'};
  const gw=h('div',{class:'diagram',style:{'--minw':'520px'}}); const gs=s('svg',{viewBox:'0 0 720 220'}); gw.append(gs);
  const gi=h('div',{class:'steptext'});
  const P={ISOC:[300,40],ICANN:[160,120],IAB:[440,120],IRTF:[360,190],IETF:[520,190],W3C:[630,40]};
  [['ISOC','ICANN'],['ISOC','IAB'],['IAB','IRTF'],['IAB','IETF']].forEach(([a,b])=>gs.append(s('line',{x1:P[a][0],y1:P[a][1],x2:P[b][0],y2:P[b][1],stroke:'var(--line)','stroke-width':2})));
  Object.keys(P).forEach(k=>{ const [x,y]=P[k]; const g=s('g',{class:'hot',tabindex:0,role:'button'}); g.append(s('rect',{class:'hl',x:x-50,y:y-16,width:100,height:32,rx:8,fill:'var(--surface)',stroke:'var(--c-intro)','stroke-width':1.6}), s('text',{x,y:y+5,'text-anchor':'middle','font-size':13,'font-weight':600,class:'mono',text:k}));
    const f=()=>{gi.innerHTML=`<b>${k}</b><div>${ORG[k]}</div>`; gs.querySelectorAll('.hot').forEach(z=>z.classList.remove('active')); g.classList.add('active');}; g.onclick=f; g.onkeydown=e=>{if(e.key==='Enter'){f();}}; gs.append(g); });
  gi.innerHTML='<b>ICANN</b><div>'+ORG.ICANN+'</div>';
  bg.append(gw, gi, h('div',{class:'controls',style:{marginTop:'10px'}}, h('button',{class:'chip',onclick:()=>openNotion('gouvernance')},'Fiche : gouvernance'), h('button',{class:'chip',onclick:()=>openNotion('rfc')},'Fiche : RFC')));

  main.append(h('div',{class:'grid2'}, bd, bp), h('div',{style:{height:'22px'}}), h('div',{class:'grid2'}, bn, bg));
};

/* ---------- 2. APPLICATION ---------- */
DIAGRAMS.application = function(main){
  const b1 = block('Résolution DNS : itérative ou récursive ?', 'engineering.nyu.edu veut l’adresse IP de gaia.cs.umass.edu.');
  const A = [{id:'h',label:'Hôte',n:'hote'},{id:'l',label:'DNS local',n:'dns-local'},{id:'r',label:'Racine',n:'dns-racine'},{id:'t',label:'TLD .edu',n:'dns-tld'},{id:'a',label:'Autoritaire',n:'dns-autoritaire'}];
  scenarios(b1, [
    {label:'Itérative', actors:A, intro:'Chaque serveur répond « je ne sais pas, demande à ce serveur ». C’est le serveur local qui fait le travail.', steps:[
      {from:'h',to:'l',label:'gaia.cs.umass.edu ?',title:'L’hôte interroge son DNS local',text:'Toutes les requêtes passent d’abord par le serveur local (proxy, avec cache).',n:'dns-local'},
      {from:'l',to:'r',label:'gaia.cs.umass.edu ?',title:'Le local demande à la racine',text:'Rien dans le cache : il commence en haut de la hiérarchie.',n:'dns-racine'},
      {from:'r',to:'l',label:'→ demande au TLD .edu',title:'La racine renvoie l’adresse du serveur TLD',text:'Requête itérative : la racine ne cherche pas elle-même.'},
      {from:'l',to:'t',label:'gaia.cs.umass.edu ?',title:'Le local demande au TLD .edu',n:'dns-tld'},
      {from:'t',to:'l',label:'→ demande à dns.cs.umass.edu',title:'Le TLD renvoie le serveur autoritaire'},
      {from:'l',to:'a',label:'gaia.cs.umass.edu ?',title:'Le local demande au serveur autoritaire',n:'dns-autoritaire'},
      {from:'a',to:'l',label:'128.119.245.12',title:'Le serveur autoritaire donne l’IP',text:'C’est l’enregistrement de type A.',n:'dns-rr'},
      {from:'l',to:'l',label:'mise en cache (TTL)',title:'Le serveur local met la réponse en cache',text:'Les prochains hôtes qui demanderont ce nom auront la réponse immédiatement.',n:'dns-cache'},
      {from:'l',to:'h',label:'128.119.245.12',title:'Réponse à l’hôte'},
    ]},
    {label:'Récursive', actors:A, intro:'Chaque serveur contacté va lui-même chercher la réponse auprès du suivant. La charge remonte vers le haut de la hiérarchie.', steps:[
      {from:'h',to:'l',label:'gaia.cs.umass.edu ?',title:'L’hôte interroge son DNS local'},
      {from:'l',to:'r',label:'gaia.cs.umass.edu ?',title:'Le local transmet à la racine'},
      {from:'r',to:'t',label:'gaia.cs.umass.edu ?',title:'La racine contacte elle-même le TLD',text:'C’est la différence avec l’itératif.'},
      {from:'t',to:'a',label:'gaia.cs.umass.edu ?',title:'Le TLD contacte le serveur autoritaire'},
      {from:'a',to:'t',label:'128.119.245.12',title:'La réponse redescend…'},
      {from:'t',to:'r',label:'128.119.245.12',title:'… par le même chemin…'},
      {from:'r',to:'l',label:'128.119.245.12',title:'… jusqu’au local'},
      {from:'l',to:'h',label:'128.119.245.12',title:'Réponse à l’hôte',n:'dns-resolution'},
    ]},
  ]);

  const b2 = block('HTTP : connexions non persistantes vs persistantes', 'Une page = un fichier HTML de base + des objets référencés (ici 1 image).');
  const AH=[{id:'c',label:'Client (navigateur)',n:'client-serveur'},{id:'s',label:'Serveur web',n:'http'}];
  scenarios(b2, [
    {label:'Non persistant', actors:AH, minw:420, width:560, intro:'Une connexion TCP par objet : <b>2 RTT par objet</b>.', steps:[
      {from:'c',to:'s',label:'SYN',k:'objet 1, RTT 1',title:'Ouverture d’une connexion TCP',n:'handshake'},
      {from:'s',to:'c',label:'SYNACK'},
      {from:'c',to:'s',label:'ACK + GET /index.html',k:'objet 1, RTT 2',title:'Requête du fichier HTML de base',n:'http-requete'},
      {from:'s',to:'c',label:'200 OK + HTML',title:'Réponse, puis fermeture',text:'Le navigateur découvre qu’il faut aussi une image.'},
      {from:'c',to:'s',label:'SYN',k:'objet 2, RTT 3',title:'Nouvelle connexion TCP pour l’image !',text:'C’est le coût du non persistant : un handshake de plus par objet.'},
      {from:'s',to:'c',label:'SYNACK'},
      {from:'c',to:'s',label:'ACK + GET /logo.jpg',k:'objet 2, RTT 4'},
      {from:'s',to:'c',label:'200 OK + image',title:'Total : 4 RTT pour 2 objets',n:'http-persistant'},
    ]},
    {label:'Persistant (HTTP/1.1)', actors:AH, minw:420, width:560, intro:'La connexion reste ouverte : <b>~1 RTT par objet</b> après l’ouverture.', steps:[
      {from:'c',to:'s',label:'SYN',k:'RTT 1',title:'Une seule ouverture de connexion'},
      {from:'s',to:'c',label:'SYNACK'},
      {from:'c',to:'s',label:'ACK + GET /index.html',k:'RTT 2'},
      {from:'s',to:'c',label:'200 OK + HTML',text:'Le serveur laisse la connexion ouverte.'},
      {from:'c',to:'s',label:'GET /logo.jpg',k:'RTT 3',title:'Même connexion pour l’image'},
      {from:'s',to:'c',label:'200 OK + image',title:'Total : 3 RTT pour 2 objets',n:'http-persistant'},
    ]},
  ]);

  const b3 = block('Cookies : garder un état sur un protocole sans état', 'L’exemple du cours avec Amazon.');
  seqDiagram(b3, {actors:[{id:'c',label:'Client',n:'hote'},{id:'s',label:'Serveur Amazon',n:'http'},{id:'d',label:'Base backend',n:'cookies'}], width:640, minw:460, steps:[
    {from:'c',to:'s',label:'requête HTTP',title:'Première visite',text:'Le fichier de cookies du client ne contient qu’un cookie eBay.'},
    {from:'s',to:'d',label:'crée l’ID 1678',title:'Le serveur crée un identifiant',text:'Et une entrée dans sa base de données backend.'},
    {from:'s',to:'c',label:'réponse + Set-cookie: 1678',title:'En-tête Set-cookie dans la réponse',text:'Le navigateur ajoute « amazon 1678 » à son fichier de cookies.',n:'cookies'},
    {from:'c',to:'s',label:'requête + Cookie: 1678',k:'une semaine plus tard',title:'Le navigateur renvoie le cookie',text:'Ligne d’en-tête Cookie dans chaque requête suivante.'},
    {from:'s',to:'d',label:'lookup 1678',title:'Action spécifique au cookie',text:'Panier, recommandations, session connectée… ou traçage.'},
    {from:'s',to:'c',label:'réponse personnalisée',title:'Le serveur « se souvient » de l’utilisateur',n:'cookies-tiers'},
  ]});

  const b4 = block('E-mail : Alice écrit à Bob', 'SMTP pousse le message jusqu’au serveur de Bob ; IMAP sert à le lire.');
  seqDiagram(b4, {actors:[{id:'a',label:'Agent d’Alice',n:'email'},{id:'sa',label:'Serveur d’Alice',n:'email'},{id:'sb',label:'Serveur de Bob',n:'email'},{id:'b',label:'Agent de Bob',n:'email'}], steps:[
    {from:'a',to:'sa',label:'SMTP (ou HTTP)',title:'1-2. Alice envoie à son propre serveur',text:'Le message est placé dans la file d’envoi.'},
    {from:'sa',to:'sa',label:'file d’envoi',title:'Le serveur d’Alice devient client SMTP'},
    {from:'sa',to:'sb',label:'TCP :25 (handshake)',title:'3. Connexion TCP vers le port 25 du serveur de Bob',n:'smtp'},
    {from:'sa',to:'sb',label:'SMTP : message',title:'4. Transfert direct du message',text:'Commandes ASCII et codes de réponse, comme HTTP.'},
    {from:'sb',to:'sb',label:'boîte de Bob',title:'5. Le serveur de Bob range le message'},
    {from:'b',to:'sb',label:'IMAP',title:'6. Bob récupère le message',text:'Avec IMAP (le message reste sur le serveur) ou HTTP (webmail).',n:'imap'},
    {from:'sb',to:'b',label:'message'},
  ]});

  const b5 = block('Cache web : hit ou miss', 'Le cache est serveur pour le client et client pour le serveur d’origine.');
  const AC=[{id:'c',label:'Client',n:'hote'},{id:'p',label:'Cache (proxy)',n:'cache-web'},{id:'o',label:'Serveur d’origine',n:'http'}];
  scenarios(b5, [
    {label:'Objet en cache (hit)', actors:AC, width:620, minw:440, steps:[
      {from:'c',to:'p',label:'GET /logo.jpg',title:'Le navigateur envoie tout au cache'},
      {from:'p',to:'p',label:'objet trouvé',title:'Hit : l’objet est en cache'},
      {from:'p',to:'c',label:'200 OK + objet',title:'Réponse rapide, sans toucher au lien d’accès',n:'cache-web'},
    ]},
    {label:'Objet absent (miss)', actors:AC, width:620, minw:440, steps:[
      {from:'c',to:'p',label:'GET /logo.jpg'},
      {from:'p',to:'p',label:'absent',title:'Miss'},
      {from:'p',to:'o',label:'GET /logo.jpg',title:'Le cache agit comme client'},
      {from:'o',to:'p',label:'200 OK + objet'},
      {from:'p',to:'p',label:'stocke une copie',title:'Copie mise en cache pour les suivants'},
      {from:'p',to:'c',label:'200 OK + objet',n:'cache-web'},
    ]},
  ]);

  const b6 = block('Anatomie d’une requête HTTP', 'Cliquez sur une ligne.');
  const lines=[['GET /index.html HTTP/1.1','Ligne de requête : méthode (GET, POST, HEAD, PUT), chemin de l’objet, version.'],['Host: www-net.cs.umass.edu','Nom d’hôte du serveur.'],['User-Agent: Firefox/3.6.10','Le navigateur qui fait la requête.'],['Accept: text/html,application/xhtml+xml','Types de contenu acceptés.'],['Accept-Language: en-us,en;q=0.5','Langues préférées.'],['Connection: keep-alive','Demande une connexion persistante.'],['\\r\\n','Ligne vide (retour chariot + saut de ligne) : fin des en-têtes.']];
  const pre=h('div',{class:'diagram',style:{padding:'10px',fontFamily:'var(--f-mono)',fontSize:'13px'}}); const li=h('div',{class:'steptext'});
  lines.forEach(([l,d],i)=>{ const b=h('button',{style:{display:'block',width:'100%',textAlign:'left',background:'none',border:0,padding:'3px 6px',cursor:'pointer',fontFamily:'inherit',borderRadius:'4px'},onclick:()=>{pre.querySelectorAll('button').forEach(x=>x.style.background='none'); b.style.background='var(--accent-soft)'; li.innerHTML=`<b>${i===0?'Request line':i===lines.length-1?'Fin des en-têtes':'Header line'}</b><div>${d}</div>`;}},l); pre.append(b); });
  li.innerHTML='<span class="hint">Les messages HTTP sont en ASCII, lisibles par un humain.</span>';
  b6.append(pre, li, h('div',{class:'controls',style:{marginTop:'10px'}}, h('button',{class:'chip',onclick:()=>openNotion('http-requete')},'Fiche : requête'), h('button',{class:'chip',onclick:()=>openNotion('http-reponse')},'Fiche : réponse et codes de statut')));

  main.append(b1, h('div',{class:'grid2'}, b2, b3), h('div',{style:{height:'22px'}}), b4, h('div',{class:'grid2'}, b5, b6));
};

/* ---------- 3. TRANSPORT ---------- */
DIAGRAMS.transport = function(main){
  const bh = block('En-têtes TCP et UDP', 'Cliquez sur un champ. L’en-tête UDP tient en 8 octets, celui de TCP en 20 au minimum.');
  const ph = h('div');
  const UDP=[[{n:'port source',b:16,d:'Port du processus expéditeur (pour pouvoir lui répondre).',link:'multiplexing'},{n:'port destination',b:16,d:'Port du processus destinataire : sert au <b>démultiplexage</b> vers la bonne socket.',link:'multiplexing'}],
    [{n:'length',b:16,d:'Longueur du segment UDP en octets, en-tête inclus.'},{n:'checksum',b:16,d:'Détection d’erreurs : complément à 1 de la somme des mots de 16 bits.',link:'checksum'}],
    [{n:'données de l’application (payload)',b:32,data:true,tall:true,d:'Le message de la couche application (ex. une requête DNS).'}]];
  const TCP=[[{n:'port source',b:16,d:'Port de l’expéditeur.',link:'multiplexing'},{n:'port destination',b:16,d:'Port du destinataire (démultiplexage).',link:'multiplexing'}],
    [{n:'sequence number',b:32,d:'Numéro du <b>premier octet</b> du segment dans le flux d’octets (on compte des octets, pas des segments).',link:'seq-ack'}],
    [{n:'acknowledgement number',b:32,d:'Numéro du <b>prochain octet attendu</b> de l’autre côté. ACK cumulatif.',link:'seq-ack'}],
    [{n:'head len',b:4,d:'Longueur de l’en-tête TCP.'},{n:'—',b:4,d:'Non utilisé.'},{n:'C',b:1,d:'Congestion notification (ECN) : approche network-assisted.',link:'congestion-approches'},{n:'E',b:1,d:'Congestion notification (ECN).',link:'congestion-approches'},{n:'U',b:1,d:'Données urgentes.'},{n:'A',b:1,d:'Bit ACK : ce segment contient un acquittement valide.',link:'seq-ack'},{n:'P',b:1,d:'Push.'},{n:'R',b:1,d:'RST : réinitialiser la connexion.',link:'handshake'},{n:'S',b:1,d:'SYN : ouverture de connexion.',link:'handshake'},{n:'F',b:1,d:'FIN : fermeture de connexion.',link:'tcp-fin'},{n:'receive window (rwnd)',b:16,d:'<b>Flow control</b> : nombre d’octets que le destinataire est prêt à accepter (espace libre de son buffer).',link:'flow-control'}],
    [{n:'checksum',b:16,d:'Détection d’erreurs, comme UDP.',link:'checksum'},{n:'urgent data pointer',b:16,d:'Position des données urgentes.'}],
    [{n:'options (longueur variable)',b:32,d:'Options TCP, ex. taille maximale de segment (MSS).'}],
    [{n:'données de l’application (longueur variable)',b:32,data:true,tall:true,d:'Données envoyées par l’application dans la socket TCP.'}]];
  scenarios(bh, [{label:'TCP',rows:TCP},{label:'UDP',rows:UDP}], (host, sc) => packetHeader(host, sc.rows));

  const bc = block('TCP ou UDP ?', null, h('div',{class:'prose',html:N['tcp-vs-udp'].body}));

  const br = block('Transfert de données fiable : rdt2.0 → rdt3.0', 'Chaque version ajoute un mécanisme pour un nouveau type de problème du canal.');
  const AR=[{id:'s',label:'Expéditeur'},{id:'r',label:'Destinataire'}];
  scenarios(br, [
    {label:'rdt2.0 : bit corrompu', actors:AR, width:560, minw:400, steps:[
      {from:'s',to:'r',label:'pkt',title:'Envoi du paquet (stop-and-wait)',text:'L’expéditeur attend la réponse avant d’envoyer autre chose.',n:'rdt2'},
      {from:'r',to:'r',label:'checksum : erreur !',title:'Le destinataire détecte une erreur',n:'checksum'},
      {from:'r',to:'s',label:'NAK',title:'Il répond NAK'},
      {from:'s',to:'r',label:'pkt (retransmis)',title:'L’expéditeur retransmet'},
      {from:'r',to:'s',label:'ACK',title:'Reçu correctement'},
    ]},
    {label:'rdt2.1 : ACK corrompu', actors:AR, width:560, minw:400, steps:[
      {from:'s',to:'r',label:'pkt0',title:'Envoi du paquet de numéro 0'},
      {from:'r',to:'s',label:'ACK (corrompu)',title:'L’ACK arrive corrompu',text:'L’expéditeur ne sait pas si le paquet a été reçu.'},
      {from:'s',to:'r',label:'pkt0 (retransmis)',title:'Dans le doute, il retransmet'},
      {from:'r',to:'r',label:'seq 0 déjà reçu → doublon',title:'Le numéro de séquence révèle le doublon',text:'Le destinataire jette le doublon et renvoie un ACK.',n:'rdt21'},
      {from:'r',to:'s',label:'ACK'},
      {from:'s',to:'r',label:'pkt1',title:'On passe au paquet suivant (numéro 1)'},
    ]},
    {label:'rdt2.2 : sans NAK', actors:AR, width:560, minw:400, steps:[
      {from:'s',to:'r',label:'pkt0'},{from:'r',to:'s',label:'ACK0'},
      {from:'s',to:'r',label:'pkt1',title:'pkt1 arrive corrompu'},
      {from:'r',to:'s',label:'ACK0 (dupliqué)',title:'Au lieu d’un NAK : ACK du dernier paquet bien reçu',text:'Un ACK dupliqué signifie « le suivant n’est pas passé ». C’est ce que fait TCP.',n:'rdt22'},
      {from:'s',to:'r',label:'pkt1 (retransmis)'},{from:'r',to:'s',label:'ACK1'},
    ]},
    {label:'rdt3.0 : perte', actors:AR, width:560, minw:400, steps:[
      {from:'s',to:'r',label:'pkt0'},{from:'r',to:'s',label:'ACK0'},
      {from:'s',to:'r',label:'pkt1',lost:true,title:'pkt1 est perdu',text:'Le destinataire ne peut rien signaler : il n’a rien reçu.'},
      {from:'s',to:'s',label:'timeout ⏱',title:'Le timer expire',n:'rdt3'},
      {from:'s',to:'r',label:'pkt1 (retransmis)',title:'Retransmission'},
      {from:'r',to:'s',label:'ACK1'},
    ]},
  ]);

  const bt = block('Une connexion TCP complète (exercice d’examen 2024)', 'Handshake, requête de 20 octets perdue puis retransmise, réponse de 100 octets, fermeture. Numéros initiaux : client 100, serveur 300.');
  seqDiagram(bt, {actors:[{id:'c',label:'Client'},{id:'s',label:'Serveur'}], width:620, minw:440, gap:44, steps:[
    {from:'c',to:'s',label:'SYN, seq=100',k:'handshake',title:'Demande de connexion du client',text:'Le client choisit son numéro de séquence initial x = 100.',n:'handshake'},
    {from:'s',to:'c',label:'SYNACK, seq=300, ack=101',title:'Acceptation par le serveur',text:'Le serveur choisit y = 300 et acquitte le SYN : ack = x + 1.'},
    {from:'c',to:'s',label:'ACK, seq=101, ack=301',title:'Confirmation du client',text:'Les deux côtés sont en état ESTAB.'},
    {from:'c',to:'s',label:'seq=101, 20 octets',lost:true,k:'données',title:'Requête du client (perdue)'},
    {from:'c',to:'c',label:'timeout ⏱',title:'Timeout côté client',n:'rtt-timeout'},
    {from:'c',to:'s',label:'seq=101, ack=301, 20 octets',title:'Retransmission de la requête',text:'Même numéro de séquence : ce sont les mêmes octets.'},
    {from:'s',to:'c',label:'seq=301, ack=121, 100 octets',title:'Réponse du serveur',text:'ack = 101 + 20 = 121 : prochain octet attendu.',n:'seq-ack'},
    {from:'c',to:'s',label:'FIN, seq=121, ack=401',k:'fermeture',title:'Le client acquitte la réponse et ferme',text:'ack = 301 + 100 = 401. Le FIN consomme un numéro de séquence.',n:'tcp-fin'},
    {from:'s',to:'c',label:'ACK, ack=122',title:'Le serveur acquitte le FIN'},
    {from:'s',to:'c',label:'FIN, seq=401, ack=122',title:'Le serveur ferme à son tour'},
    {from:'c',to:'s',label:'ACK, ack=402',title:'Dernier ACK du client : connexion fermée'},
  ]});

  const bx = block('Scénarios de retransmission TCP', null);
  const AT=[{id:'a',label:'Hôte A'},{id:'b',label:'Hôte B'}];
  scenarios(bx, [
    {label:'ACK perdu', actors:AT, width:560, minw:400, steps:[
      {from:'a',to:'b',label:'seq=92, 8 octets'},{from:'b',to:'a',label:'ACK=100',lost:true,title:'L’ACK est perdu'},
      {from:'a',to:'a',label:'timeout ⏱'},{from:'a',to:'b',label:'seq=92, 8 octets',title:'Retransmission'},
      {from:'b',to:'a',label:'ACK=100',title:'B renvoie l’ACK (il jette le doublon)',n:'tcp-retransmission'}]},
    {label:'Timeout prématuré', actors:AT, width:560, minw:400, steps:[
      {from:'a',to:'b',label:'seq=92, 8 octets'},{from:'a',to:'b',label:'seq=100, 20 octets'},
      {from:'b',to:'a',label:'ACK=100',dash:true,title:'Les ACK sont en retard…'},{from:'a',to:'a',label:'timeout ⏱',title:'… le timer expire trop tôt'},
      {from:'a',to:'b',label:'seq=92, 8 octets',title:'Retransmission inutile'},{from:'b',to:'a',label:'ACK=120',title:'ACK cumulatif : tout est reçu jusqu’à 119',text:'A n’a pas besoin de renvoyer le segment 100.',n:'seq-ack'}]},
    {label:'ACK cumulatif', actors:AT, width:560, minw:400, steps:[
      {from:'a',to:'b',label:'seq=92, 8 octets'},{from:'a',to:'b',label:'seq=100, 20 octets'},
      {from:'b',to:'a',label:'ACK=100',lost:true},{from:'b',to:'a',label:'ACK=120',title:'ACK=120 arrive avant le timeout',text:'Il couvre l’ACK perdu : rien à retransmettre.'},
      {from:'a',to:'b',label:'seq=120, 15 octets',n:'tcp-retransmission'}]},
    {label:'Fast retransmit', actors:AT, width:560, minw:400, steps:[
      {from:'a',to:'b',label:'seq=92'},{from:'a',to:'b',label:'seq=100',lost:true,title:'Le segment 100 est perdu'},
      {from:'a',to:'b',label:'seq=120'},{from:'b',to:'a',label:'ACK=100'},
      {from:'a',to:'b',label:'seq=135'},{from:'b',to:'a',label:'ACK=100 (dup 1)'},
      {from:'a',to:'b',label:'seq=150'},{from:'b',to:'a',label:'ACK=100 (dup 2)'},
      {from:'b',to:'a',label:'ACK=100 (dup 3)',title:'3 ACK dupliqués'},
      {from:'a',to:'b',label:'seq=100 (retransmis)',title:'Retransmission sans attendre le timeout',n:'fast-retransmit'}]},
  ]);

  /* flow control */
  const bf = block('Flow control : le buffer du destinataire', 'Le destinataire annonce rwnd = espace libre ; l’expéditeur ne peut pas avoir plus de rwnd octets non acquittés.');
  const cap=8; let used=3;
  const fw=h('div',{class:'diagram',style:{'--minw':'420px'}}); const fs=s('svg',{viewBox:'0 0 620 150'}); fw.append(fs);
  const fi=h('div',{class:'steptext'});
  function fdraw(msg){ fs.innerHTML='';
    fs.append(s('text',{x:20,y:24,'font-size':12.5,'font-weight':600,text:'RcvBuffer du destinataire'}));
    for(let i=0;i<cap;i++) fs.append(s('rect',{x:20+i*62,y:36,width:56,height:44,rx:5,fill:i<used?'var(--c-tr)':'var(--surface)',stroke:'var(--line)','fill-opacity':i<used?.75:1}));
    fs.append(s('text',{x:20,y:104,'font-size':12,fill:'var(--muted)',text:'données en attente que l’application les lise'}), s('text',{x:520,y:104,'text-anchor':'end','font-size':12.5,'font-weight':600,class:'mono',fill:'var(--accent)',text:'rwnd = '+(cap-used)}));
    fs.append(s('text',{x:20,y:134,'font-size':12.5,text: used===cap ? 'rwnd = 0 : l’expéditeur doit attendre.' : 'L’expéditeur peut encore envoyer '+(cap-used)+' segment(s).'}));
    fi.innerHTML = msg || '<span class="hint">Simulez l’arrivée de segments et la lecture par l’application.</span>'; }
  bf.append(fw, h('div',{class:'stepbar'},
    h('button',{class:'btn sm primary',onclick:()=>{ if(used<cap){used++; fdraw('Un segment arrive et entre dans le buffer : <b>rwnd diminue</b>.');} else fdraw('<b>Bloqué :</b> buffer plein, l’expéditeur a reçu rwnd = 0. Sans flow control, ce segment ferait déborder le buffer.'); }},'Un segment arrive'),
    h('button',{class:'btn sm',onclick:()=>{ if(used>0){used--; fdraw('L’application lit des données dans la socket : <b>rwnd augmente</b>, communiqué dans le prochain en-tête TCP.');} }},'L’application lit'),
    h('button',{class:'chip',onclick:()=>openNotion('flow-control')},'Fiche')), fi);
  fdraw();

  /* cwnd */
  const bw = block('Congestion control : l’évolution de cwnd', 'Slow start jusqu’à ssthresh = 8, puis croissance linéaire ; perte au RTT 7, quand cwnd = 12. Comparez Reno et Tahoe, et le cas du timeout.');
  const ctl=h('div',{class:'seg'}); let mode='reno';
  const cw=h('div',{class:'diagram',style:{'--minw':'520px'}}); const cs=s('svg',{viewBox:'0 0 720 300'}); cw.append(cs);
  const ci=h('div',{class:'steptext'});
  function series(m){ const out=[]; let c=1, th=8; for(let t=0;t<=16;t++){ out.push([t,c,th]);
      if(t===7){ th=Math.floor(c/2); if(m==='reno'){ c=th; } else { c=1; } continue; }
      c = c<th ? Math.min(c*2, th) : c+1; } return out; }
  function cdraw(){ cs.innerHTML=''; const X=t=>60+t*38, Y=v=>260-v*16;
    for(let v=0;v<=14;v+=2){ cs.append(s('line',{x1:60,x2:668,y1:Y(v),y2:Y(v),stroke:'var(--surface-2)'}), s('text',{x:50,y:Y(v)+4,'text-anchor':'end','font-size':11,fill:'var(--muted)',text:v})); }
    for(let t=0;t<=16;t+=2) cs.append(s('text',{x:X(t),y:280,'text-anchor':'middle','font-size':11,fill:'var(--muted)',text:t}));
    cs.append(s('text',{x:364,y:298,'text-anchor':'middle','font-size':11.5,fill:'var(--muted)',text:'RTT'}), s('text',{x:14,y:150,'font-size':11.5,fill:'var(--muted)',transform:'rotate(-90 14 150)','text-anchor':'middle',text:'cwnd (MSS)'}));
    const d=series(mode==='timeout'?'tahoe':mode);
    let pth=''; d.forEach(([t,,th],i)=>{ pth += (i?'L':'M')+X(t)+' '+Y(th); }); cs.append(s('path',{d:pth,fill:'none',stroke:'var(--c-tr)','stroke-width':1.5,'stroke-dasharray':'5 4'}));
    cs.append(s('text',{x:X(1),y:Y(8)-6,'font-size':11,fill:'var(--c-tr)',text:'ssthresh'}));
    const pts=d.map(([t,c])=>X(t)+','+Y(c)).join(' ');
    cs.append(s('polyline',{points:pts,fill:'none',stroke:'var(--accent)','stroke-width':2.5}));
    d.forEach(([t,c])=>cs.append(s('circle',{cx:X(t),cy:Y(c),r:3.5,fill:'var(--accent)'})));
    cs.append(s('text',{x:X(7),y:Y(12)-12,'text-anchor':'middle','font-size':11.5,'font-weight':600,fill:'var(--bad)',text: mode==='timeout'?'timeout':'3 ACK dupliqués'}));
    cs.append(s('rect',{x:X(0),y:22,width:X(3)-X(0),height:18,rx:4,fill:'var(--accent-soft)'}), s('text',{x:X(1.5),y:35,'text-anchor':'middle','font-size':11,text:'slow start'}));
    cs.append(s('rect',{x:X(3),y:22,width:X(7)-X(3),height:18,rx:4,fill:'var(--surface-2)'}), s('text',{x:X(5),y:35,'text-anchor':'middle','font-size':11,text:'congestion avoidance'}));
    const msg={reno:'<b>TCP Reno, 3 ACK dupliqués</b> : ssthresh = 12/2 = 6 et cwnd = 6 ; on repart directement en croissance linéaire (+1 MSS par RTT).',tahoe:'<b>TCP Tahoe, 3 ACK dupliqués</b> : ssthresh = 6 mais cwnd retombe à 1 MSS ; slow start jusqu’à 6, puis linéaire.',timeout:'<b>Timeout (Reno comme Tahoe)</b> : cwnd = 1 MSS et ssthresh = cwnd/2 = 6. Un timeout est un signe de congestion plus grave que 3 ACK dupliqués.'}[mode];
    ci.innerHTML = msg + ' Slow start : cwnd double à chaque RTT (1, 2, 4, 8) ; au-delà de ssthresh : +1 par RTT (AIMD, dents de scie).'; }
  [['reno','Reno : 3 ACK dup.'],['tahoe','Tahoe : 3 ACK dup.'],['timeout','Timeout']].forEach(([k,l],i)=>ctl.append(h('button',{'aria-pressed':i===0?'true':'false',onclick:e=>{ctl.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));e.currentTarget.setAttribute('aria-pressed','true');mode=k;cdraw();}},l)));
  bw.append(h('div',{class:'controls'},ctl, h('button',{class:'chip',onclick:()=>openNotion('tahoe-reno')},'Fiche : Tahoe vs Reno'), h('button',{class:'chip',onclick:()=>openNotion('aimd')},'Fiche : AIMD')), cw, ci);
  cdraw();

  main.append(h('div',{class:'grid2'}, bh, bc), h('div',{style:{height:'22px'}}), br, bt, bx, h('div',{class:'grid2'}, bf, bw));
};

/* ---------- 4. RÉSEAU ---------- */
DIAGRAMS.reseau = function(main){
  /* routeur */
  const br = block('À l’intérieur d’un routeur', 'Cliquez sur chaque composant.');
  const rw=h('div',{class:'diagram',style:{'--minw':'520px'}}); const rs=s('svg',{viewBox:'0 0 760 270'}); rw.append(rs);
  const comp=(x,y,w,hh,lab,n,col)=>{ const g=s('g',{'data-n':n}); g.append(s('rect',{class:'hl',x,y,width:w,height:hh,rx:8,fill:'var(--surface)',stroke:col||'var(--ink)','stroke-width':1.6}), s('text',{x:x+w/2,y:y+hh/2+4.5,'text-anchor':'middle','font-size':12.5,text:lab})); rs.append(g); };
  comp(250,14,260,44,'Processeur de routage (routing)','routeur-archi','var(--c-net)');
  rs.append(s('text',{x:380,y:76,'text-anchor':'middle','font-size':11,fill:'var(--muted)',text:'calcule la table de transfert ↓'}));
  for(let i=0;i<3;i++){ comp(20,90+i*58,180,42,'Port d’entrée '+(i+1),'port-entree'); comp(560,90+i*58,180,42,'Port de sortie '+(i+1),'queuing'); rs.append(s('line',{x1:200,y1:111+i*58,x2:300,y2:150,stroke:'var(--muted)'}), s('line',{x1:460,y1:150,x2:560,y2:111+i*58,stroke:'var(--muted)'})); }
  comp(300,100,160,100,'Switching fabric','routeur-archi','var(--c-net)');
  rs.append(s('text',{x:110,y:268,'text-anchor':'middle','font-size':11,fill:'var(--muted)',text:'lookup + file d’entrée'}), s('text',{x:650,y:268,'text-anchor':'middle','font-size':11,fill:'var(--muted)',text:'file + scheduling'}));
  bindHot(rs); br.append(rw, h('p',{class:'hint',style:{marginTop:'8px'}},'Ports + fabric = forwarding (plan de données, très rapide). Processeur = routing (plan de contrôle).'));

  /* LPM */
  const bl = block('Longest prefix matching', 'Choisissez une adresse de destination : quelle interface ?');
  const T=[['11001000 00010111 00010***  ********',0,21],['11001000 00010111 00011000  ********',1,24],['11001000 00010111 00011***  ********',2,21],['sinon',3,0]];
  const ADDR=['11001000 00010111 00010110 10100001','11001000 00010111 00011000 10101010','11001000 00010111 00011001 00000001'];
  const tb=h('div',{class:'prose'}); const lr=h('div',{class:'steptext'});
  function lpm(a){ const bits=a.replace(/ /g,''); const m=T.map(([p,i,len])=>{ if(!len) return true; const pb=p.replace(/[ *]/g,'').slice(0,len); return bits.startsWith(pb); });
    let best=-1,bl2=-1; T.forEach(([,i,len],j)=>{ if(m[j] && len>bl2){bl2=len;best=j;} });
    tb.innerHTML=`<div class="tablewrap"><table><tr><th>Plage d’adresses de destination</th><th>Préfixe</th><th>Interface</th></tr>${T.map(([p,i,len],j)=>`<tr style="${j===best?'background:var(--accent-soft);font-weight:600':m[j]?'background:var(--surface-2)':''}"><td class="mono">${p}</td><td>${len?'/'+len:'—'}</td><td>${i}${m[j]?(j===best?' ← choisie':' (correspond)'):''}</td></tr>`).join('')}</table></div>`;
    const nm=m.filter((x,j)=>x&&T[j][2]).length;
    lr.innerHTML=`<span class="k mono">${a}</span><b>→ interface ${T[best][1]}</b><div>${nm>1?`${nm} préfixes correspondent : on prend le plus long (/${T[best][2]}).`:nm===1?'Un seul préfixe correspond.':'Aucun préfixe ne correspond : entrée par défaut.'}</div>`; }
  const lseg=h('div',{class:'seg'}); ADDR.forEach((a,i)=>lseg.append(h('button',{'aria-pressed':i===1?'true':'false',class:'mono',onclick:e=>{lseg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));e.currentTarget.setAttribute('aria-pressed','true');lpm(a);}},'…'+a.slice(18))));
  bl.append(h('div',{class:'controls'},lseg), tb, lr, h('div',{class:'controls',style:{marginTop:'10px'}},h('button',{class:'chip',onclick:()=>openNotion('lpm')},'Fiche')));
  lpm(ADDR[1]);

  /* en-têtes IP */
  const bip = block('Datagrammes IPv4 et IPv6', 'Cliquez sur un champ. IPv6 supprime la checksum, les options et la fragmentation dans les routeurs.');
  const V4=[[{n:'ver',b:4,d:'Numéro de version du protocole IP (4).'},{n:'head len',b:4,d:'Longueur de l’en-tête.'},{n:'type of service',b:8,d:'Type de service (priorité, ECN).'},{n:'length',b:16,d:'Longueur totale du datagramme en octets (max 64 Ko, typiquement ≤ 1500).'}],
    [{n:'16-bit identifier',b:16,d:'Identifiant pour la fragmentation / le réassemblage.'},{n:'flgs',b:3,d:'Flags de fragmentation.'},{n:'fragment offset',b:13,d:'Position du fragment.'}],
    [{n:'TTL',b:8,d:'<b>Time to live</b> : nombre de sauts restants, <b>décrémenté à chaque routeur</b>. À 0, le datagramme est jeté (évite les boucles infinies ; utilisé par traceroute).',link:'traceroute'},{n:'upper layer',b:8,d:'Protocole de la couche supérieure à qui livrer le payload (TCP ou UDP).'},{n:'header checksum',b:16,d:'Checksum de l’en-tête, recalculée à chaque routeur (le TTL change).'}],
    [{n:'adresse IP source (32 bits)',b:32,d:'Adresse de l’interface expéditrice.',link:'adresse-ip'}],
    [{n:'adresse IP destination (32 bits)',b:32,d:'Adresse utilisée par chaque routeur pour le <b>forwarding</b>.',link:'lpm'}],
    [{n:'options (s’il y en a)',b:32,d:'Options IPv4 (rarement utilisées).'}],
    [{n:'payload (segment TCP ou UDP)',b:32,data:true,tall:true,d:'Les données : typiquement un segment TCP ou UDP.'}]];
  const V6=[[{n:'ver',b:4,d:'Version (6).'},{n:'priority',b:8,d:'Priorité parmi les datagrammes d’un flux.'},{n:'flow label',b:20,d:'Identifie les datagrammes d’un même « flux ».'}],
    [{n:'payload len',b:16,d:'Longueur des données.'},{n:'next hdr',b:8,d:'En-tête suivant : protocole supérieur ou extension (remplace les options).'},{n:'hop limit',b:8,d:'Équivalent du TTL.'}],
    [{n:'adresse source (128 bits)',b:32,tall:true,d:'Adresse IPv6 de 128 bits.',link:'ipv6'}],
    [{n:'adresse destination (128 bits)',b:32,tall:true,d:'Adresse IPv6 de 128 bits.',link:'ipv6'}],
    [{n:'payload (données)',b:32,data:true,d:'Pas de checksum, pas d’options, pas de fragmentation dans les routeurs.'}]];
  scenarios(bip, [{label:'IPv4',rows:V4},{label:'IPv6',rows:V6}], (host,sc)=>packetHeader(host,sc.rows));

  /* sous-réseaux */
  const bs = block('Sous-réseaux', 'Détacher chaque interface du routeur : chaque îlot restant est un sous-réseau. Survolez ou cliquez.');
  const sw2=h('div',{class:'diagram',style:{'--minw':'500px'}}); const ss2=s('svg',{viewBox:'0 0 700 330',style:'max-width:760px;margin:0 auto'}); sw2.append(ss2);
  const si=h('div',{class:'steptext'});
  const SUB=[{p:'223.1.1.0/24',cx:150,cy:90,hosts:['223.1.1.1','223.1.1.2','223.1.1.3'],ri:'223.1.1.4'},{p:'223.1.2.0/24',cx:560,cy:90,hosts:['223.1.2.1','223.1.2.2'],ri:'223.1.2.9'},{p:'223.1.3.0/24',cx:350,cy:270,hosts:['223.1.3.1','223.1.3.2'],ri:'223.1.3.27'}];
  ss2.append(s('g',{transform:'translate(350,160)'},icon('router')));
  SUB.forEach(sb=>{ const g=s('g',{class:'hot',tabindex:0,role:'button'}); const w=sb.hosts.length*95+40;
    g.append(s('rect',{class:'hl',x:sb.cx-w/2,y:sb.cy-38,width:w,height:76,rx:12,fill:'var(--surface)',stroke:'var(--c-net)','stroke-dasharray':'5 4','stroke-width':1.4}));
    sb.hosts.forEach((ip,i)=>{ const x=sb.cx-w/2+60+i*95; g.append(s('g',{transform:`translate(${x},${sb.cy-6})`},icon('laptop')), s('text',{x,y:sb.cy+26,'text-anchor':'middle','font-size':11,class:'mono',text:ip})); });
    ss2.append(s('line',{x1:sb.cx,y1:sb.cy+(sb.cy<160?38:-38),x2:350,y2:160,stroke:'var(--muted)','stroke-width':1.6}));
    const mx=(sb.cx+350)/2, my=(sb.cy+(sb.cy<160?38:-38)+160)/2; ss2.append(s('text',{x:mx+8,y:my,'font-size':10.5,class:'mono',fill:'var(--c-net)',text:sb.ri}));
    const f=()=>{ si.innerHTML=`<b class="mono">${sb.p}</b><div>Les 24 bits de poids fort (223.1.${sb.p.split('.')[2]}) sont communs : partie sous-réseau. Le dernier octet identifie l’interface (partie hôte). L’interface du routeur dans ce sous-réseau est ${sb.ri}.</div>`; ss2.querySelectorAll('.hot').forEach(z=>z.classList.remove('active')); g.classList.add('active'); };
    g.onclick=f; g.onmouseenter=f; g.onkeydown=e=>{if(e.key==='Enter')f();}; ss2.append(g); });
  si.innerHTML='<span class="hint">Un réseau de 3 sous-réseaux reliés par un routeur (exemple du cours).</span>';
  bs.append(sw2, si, h('div',{class:'controls',style:{marginTop:'10px'}},h('button',{class:'chip',onclick:()=>openNotion('sous-reseau')},'Fiche : sous-réseau'),h('button',{class:'chip',onclick:()=>openNotion('allocation-ip')},'Fiche : allocation des blocs')));

  /* DHCP */
  const bd = block('DHCP : obtenir une adresse', 'Serveur DHCP 223.1.2.5 ; un client arrive sans adresse. Tout est envoyé en broadcast.');
  seqDiagram(bd, {actors:[{id:'c',label:'Client (0.0.0.0)',n:'hote'},{id:'s',label:'Serveur DHCP',n:'dhcp'}], width:600, minw:420, steps:[
    {from:'c',to:'s',label:'DHCP discover',sub:'src 0.0.0.0:68 → 255.255.255.255:67',title:'Discover (optionnel)',text:'« Y a-t-il un serveur DHCP ? » Transaction ID 654.'},
    {from:'s',to:'c',label:'DHCP offer : 223.1.2.4',sub:'durée de vie 3600 s',title:'Offer (optionnel)',text:'« Je suis un serveur DHCP, voici une adresse que tu peux utiliser. »'},
    {from:'c',to:'s',label:'DHCP request : 223.1.2.4',sub:'transaction ID 655',title:'Request',text:'« OK, je voudrais utiliser cette adresse. »'},
    {from:'s',to:'c',label:'DHCP ACK : 223.1.2.4',title:'ACK',text:'« C’est bon, l’adresse est à toi. » Les 2 premières étapes peuvent être sautées si le client réutilise une adresse précédente.',n:'dhcp'},
  ]});

  /* NAT */
  const bn = block('NAT pas à pas', 'Le réseau local 10.0.0.0/24 partage l’adresse publique 138.76.29.7.');
  const nw=h('div',{class:'diagram',style:{'--minw':'560px'}}); const nsv=s('svg',{viewBox:'0 0 800 250'}); nw.append(nsv);
  nsv.append(s('rect',{x:10,y:20,width:260,height:200,rx:12,fill:'var(--surface)',stroke:'var(--c-link)','stroke-dasharray':'6 4'}), s('text',{x:22,y:40,'font-size':11.5,class:'mono',fill:'var(--c-link)',text:'RÉSEAU LOCAL 10.0.0.0/24'}));
  [['10.0.0.1',75],['10.0.0.2',130],['10.0.0.3',185]].forEach(([ip,y])=>nsv.append(s('g',{transform:`translate(70,${y-8})`},icon('laptop')), s('text',{x:110,y:y-2,'font-size':11.5,class:'mono',text:ip})));
  nsv.append(s('g',{transform:'translate(340,125)'},icon('box')), s('text',{x:340,y:160,'text-anchor':'middle','font-size':11.5,class:'mono',text:'138.76.29.7'}), s('text',{x:340,y:96,'text-anchor':'middle','font-size':11.5,'font-weight':600,text:'routeur NAT'}));
  nsv.append(s('g',{transform:'translate(720,125)'},icon('server')), s('text',{x:720,y:160,'text-anchor':'middle','font-size':11.5,class:'mono',text:'128.119.40.186:80'}));
  nsv.append(s('line',{x1:200,y1:125,x2:318,y2:125,stroke:'var(--muted)','stroke-width':2}), s('line',{x1:362,y1:125,x2:695,y2:125,stroke:'var(--muted)','stroke-width':2}));
  const pk=s('g'); nsv.append(pk);
  const tbl=h('div',{class:'prose'});
  const NSTEPS=[
    {x:110,lab:['S: 10.0.0.1, 3345','D: 128.119.40.186, 80'],t:'1. L’hôte 10.0.0.1 envoie un datagramme',x2:'Source privée 10.0.0.1, port 3345 ; destination le serveur web.',tab:false},
    {x:500,lab:['S: 138.76.29.7, 5001','D: 128.119.40.186, 80'],t:'2. Le routeur NAT réécrit la source',x2:'IP source → 138.76.29.7 et port source → 5001 (nouveau). Il note la correspondance dans sa table.',tab:true},
    {x:500,lab:['S: 128.119.40.186, 80','D: 138.76.29.7, 5001'],t:'3. La réponse arrive à l’adresse publique',x2:'Le serveur ne connaît que 138.76.29.7:5001.',tab:true},
    {x:110,lab:['S: 128.119.40.186, 80','D: 10.0.0.1, 3345'],t:'4. Le NAT retraduit la destination',x2:'Il cherche 5001 dans sa table et remplace la destination par 10.0.0.1:3345.',tab:true},
  ];
  bn.append(nw, tbl);
  stepper(bn, NSTEPS.map(x=>({title:x.t,text:x.x2,n:'nat'})), i=>{ const st=NSTEPS[i]; pk.innerHTML=''; pk.append(s('rect',{x:st.x-95,y:178,width:190,height:44,rx:6,fill:'var(--accent-soft)',stroke:'var(--accent)'}), s('text',{x:st.x,y:196,'text-anchor':'middle','font-size':11.5,class:'mono',text:st.lab[0]}), s('text',{x:st.x,y:213,'text-anchor':'middle','font-size':11.5,class:'mono',text:st.lab[1]}));
    tbl.innerHTML=`<div class="tablewrap" style="margin-top:10px"><table><tr><th colspan="2">Table de traduction NAT</th></tr><tr><th>Côté WAN</th><th>Côté LAN</th></tr><tr><td class="mono">${st.tab?'138.76.29.7, 5001':'—'}</td><td class="mono">${st.tab?'10.0.0.1, 3345':'—'}</td></tr></table></div>`; });

  /* Dijkstra */
  const bk = block('Dijkstra pas à pas (link state)', 'Plus courts chemins depuis u, sur le graphe du cours. N’ = nœuds dont le chemin est définitif.');
  const GN={u:[80,170],v:[220,60],w:[420,60],x:[220,280],y:[420,280],z:[560,170]};
  const GE=[['u','v',2],['u','x',1],['u','w',5],['v','x',2],['v','w',3],['x','w',3],['x','y',1],['w','y',1],['w','z',5],['y','z',2]];
  const kw=h('div',{class:'diagram',style:{'--minw':'420px'}}); const ks=s('svg',{viewBox:'0 0 640 340',style:'max-width:660px;margin:0 auto'}); kw.append(ks);
  const kt=h('div',{class:'prose',style:{marginTop:'10px'}});
  const eEl={}, nEl={}, dEl={};
  GE.forEach(([a,b,c])=>{ const [x1,y1]=GN[a],[x2,y2]=GN[b]; const l=s('line',{x1,y1,x2,y2,stroke:'var(--line)','stroke-width':2.5}); ks.append(l); eEl[a+b]=eEl[b+a]=l;
    const mx=(x1+x2)/2, my=(y1+y2)/2; ks.append(s('circle',{cx:mx,cy:my,r:10,fill:'var(--bg)'}), s('text',{x:mx,y:my+4,'text-anchor':'middle','font-size':12,'font-weight':600,class:'mono',text:c})); });
  Object.entries(GN).forEach(([k,[x,y]])=>{ const c=s('circle',{cx:x,cy:y,r:20,fill:'var(--surface)',stroke:'var(--ink)','stroke-width':1.8}); ks.append(c, s('text',{x,y:y+5,'text-anchor':'middle','font-size':15,'font-weight':700,text:k})); nEl[k]=c; dEl[k]=s('text',{x,y:y+(y<170?-28:40),'text-anchor':'middle','font-size':12,class:'mono',fill:'var(--accent)'}); ks.append(dEl[k]); });
  const cost=(a,b)=>{ const e=GE.find(([p,q])=>(p===a&&q===b)||(p===b&&q===a)); return e?e[2]:Infinity; };
  const DS=[]; { const nodes=Object.keys(GN); let Np=['u']; const D={},P={}; nodes.forEach(n=>{ if(n!=='u'){ D[n]=cost('u',n); P[n]=D[n]<Infinity?'u':null; } });
    DS.push({Np:[...Np],D:{...D},P:{...P},add:'u',msg:'Initialisation : D(v) = coût du lien direct depuis u (∞ si pas voisin).'});
    while(Np.length<nodes.length){ let w=null; nodes.filter(n=>!Np.includes(n)).forEach(n=>{ if(w===null||D[n]<=D[w]) w=n; }); Np.push(w); const upd=[];
      nodes.filter(n=>!Np.includes(n)).forEach(n=>{ const c=cost(w,n); if(D[w]+c<D[n]){ D[n]=D[w]+c; P[n]=w; upd.push(n); } });
      DS.push({Np:[...Np],D:{...D},P:{...P},add:w,msg:`On ajoute <b>${w}</b> (D=${D[w]}, plus petit coût hors N’). ${upd.length?'Mise à jour via '+w+' : '+upd.map(n=>`D(${n}) = ${D[n]}`).join(', ')+'.':'Aucune distance n’est améliorée.'}`}); } }
  bk.append(kw, kt);
  stepper(bk, DS.map((d,i)=>({k:'N’ = {'+d.Np.join(',')+'}', title: i===0?'Initialisation':'Itération '+i, text:d.msg+(i===DS.length-1?' <b>Terminé :</b> arbre des plus courts chemins en bleu. Table de transfert de u : v via (u,v), tout le reste via (u,x).':''), n:'dijkstra'})), i=>{
    const d=DS[i]; Object.values(eEl).forEach(l=>{l.setAttribute('stroke','var(--line)');l.setAttribute('stroke-width',2.5);});
    Object.entries(nEl).forEach(([k,c])=>{ c.setAttribute('fill', d.Np.includes(k)?'var(--accent-soft)':'var(--surface)'); c.setAttribute('stroke', k===d.add?'var(--accent)':'var(--ink)'); c.setAttribute('stroke-width', k===d.add?3.5:1.8); dEl[k].textContent = k==='u'?'source':(d.D[k]===Infinity?'∞':d.D[k]+','+d.P[k]); });
    d.Np.forEach(k=>{ if(k!=='u'&&d.P[k]){ const l=eEl[k+d.P[k]]; l.setAttribute('stroke','var(--accent)'); l.setAttribute('stroke-width',4.5);} });
    const cols=['v','w','x','y','z'];
    kt.innerHTML=`<div class="tablewrap"><table><tr><th>Étape</th><th>N’</th>${cols.map(c=>`<th>D(${c}),p(${c})</th>`).join('')}</tr>${DS.slice(0,i+1).map((r,j)=>`<tr${j===i?' style="background:var(--accent-soft)"':''}><td>${j}</td><td class="mono">${r.Np.join('')}</td>${cols.map(c=>`<td class="mono">${r.Np.includes(c)&&DS[j-1]&&DS[j-1].Np.includes(c)?'':r.D[c]===Infinity?'∞':r.D[c]+','+r.P[c]}</td>`).join('')}</tr>`).join('')}</table></div>`;
  });

  /* AS / BGP */
  const ba = block('Systèmes autonomes, OSPF et BGP', 'Cliquez sur un AS, un lien eBGP ou un lien iBGP.');
  const aw=h('div',{class:'diagram',style:{'--minw':'520px'}}); const as=s('svg',{viewBox:'0 0 760 280'}); aw.append(as);
  const ASS=[{n:'AS 1',x:30,r:[['1a',90,90],['1b',180,60],['1c',230,170],['1d',110,200]]},{n:'AS 2',x:280,r:[['2a',330,90],['2b',430,60],['2c',490,150],['2d',380,200]]},{n:'AS 3',x:540,r:[['3a',590,170],['3b',650,60],['3c',700,170],['3d',640,230]]}];
  const R={}; ASS.forEach(a=>a.r.forEach(([id,x,y])=>R[id]=[x,y]));
  ASS.forEach(a=>{ const g=s('g',{'data-n':'as'}); g.append(s('rect',{class:'hl',x:a.x,y:20,width:a.n==='AS 2'?240:200,height:245,rx:16,fill:'var(--surface)',stroke:'var(--c-net)','stroke-width':1.4}), s('text',{x:a.x+14,y:42,'font-size':12,'font-weight':700,class:'mono',fill:'var(--c-net)',text:a.n})); as.append(g); });
  const ib=s('g',{'data-n':'bgp'}); [['1a','1b'],['1b','1c'],['1c','1d'],['1d','1a'],['2a','2b'],['2b','2c'],['2c','2d'],['2d','2a'],['3a','3b'],['3b','3c'],['3c','3d'],['3d','3a']].forEach(([a,b])=>ib.append(s('line',{class:'hl',x1:R[a][0],y1:R[a][1],x2:R[b][0],y2:R[b][1],stroke:'var(--muted)','stroke-width':1.6,'stroke-dasharray':'2 4'}))); as.append(ib);
  const eb=s('g',{'data-n':'bgp'}); [['1c','2a'],['2c','3a']].forEach(([a,b])=>{ eb.append(s('line',{x1:R[a][0],y1:R[a][1],x2:R[b][0],y2:R[b][1],stroke:'transparent','stroke-width':14}), s('line',{class:'hl',x1:R[a][0],y1:R[a][1],x2:R[b][0],y2:R[b][1],stroke:'var(--c-sec)','stroke-width':3})); }); as.append(eb);
  Object.entries(R).forEach(([id,[x,y]])=>{ const gw=['1c','2a','2c','3a'].includes(id); const g=s('g',{'data-n':gw?'as':'ospf',transform:`translate(${x},${y})`}); g.append(icon('router'), s('text',{y:26,'text-anchor':'middle','font-size':11,'font-weight':gw?700:400,class:'mono',text:id+(gw?' (gateway)':'')})); as.append(g); });
  bindHot(as);
  ba.append(aw, h('div',{class:'legend'}, h('span',{style:{'--cc':'var(--c-sec)'}},h('i'),'eBGP entre AS (gateways)'), h('span',{},'··· iBGP / OSPF à l’intérieur d’un AS')), h('div',{class:'controls',style:{marginTop:'10px'}}, h('button',{class:'chip',onclick:()=>openNotion('intra-inter')},'Fiche : pourquoi intra et inter ?'), h('button',{class:'chip',onclick:()=>openNotion('count-infinity')},'Fiche : distance vector et count-to-infinity')));

  main.append(h('div',{class:'grid2'}, br, bl), h('div',{style:{height:'22px'}}), bip, h('div',{class:'grid2'}, bs, bd), h('div',{style:{height:'22px'}}), bn, bk, ba);
};

/* ---------- 5. SÉCURITÉ ---------- */
DIAGRAMS.securite = function(main){
  const bc = block('Atelier de chiffrement classique', 'César (monoalphabétique, décalage fixe), Vigenère (polyalphabétique) et XOR (one-time pad).');
  const mode=h('select',{id:'cmode',class:'btn sm'}, h('option',{value:'cesar'},'César'), h('option',{value:'vig'},'Vigenère'), h('option',{value:'xor'},'XOR (OTP)'));
  const inp=h('input',{id:'cin',value:'tobeornottobe',class:'btn sm',style:{flex:'1 1 160px',fontFamily:'var(--f-mono)'},'aria-label':'Texte en clair'});
  const key=h('input',{id:'ckey',value:'3',class:'btn sm',style:{width:'110px',fontFamily:'var(--f-mono)'},'aria-label':'Clé'});
  const out=h('div',{class:'steptext mono',style:{wordBreak:'break-all'}});
  function enc(){ const m=mode.value, t=inp.value.toLowerCase(), k=key.value.toLowerCase(); let r='', expl='';
    if(m==='cesar'){ const d=((parseInt(k)||0)%26+26)%26; r=t.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-97+d)%26+97)); expl=`Chaque lettre est décalée de ${d}. Une même lettre donne toujours la même lettre chiffrée → cassable par <b>analyse de fréquence</b>.`; }
    else if(m==='vig'){ const kk=k.replace(/[^a-z]/g,'')||'run'; let j=0; r=t.replace(/[a-z]/g,c=>{ const d=kk.charCodeAt(j++%kk.length)-97; return String.fromCharCode((c.charCodeAt(0)-97+d)%26+97); }); expl=`La clé « ${kk} » se répète : chaque position a son propre décalage. Le même « t » ne donne pas toujours la même lettre.`; }
    else { const kk=k||'k'; const bytes=[...t].map((c,i)=>c.charCodeAt(0)^kk.charCodeAt(i%kk.length)); r=bytes.map(b=>b.toString(2).padStart(8,'0')).slice(0,6).join(' ')+(bytes.length>6?' …':''); expl='c = m ⊕ k, et c ⊕ k = m. Avec une clé <b>aléatoire, aussi longue que le message et utilisée une seule fois</b>, le secret est parfait (OTP). Ici la clé se répète : ce n’est plus un vrai OTP.'; }
    out.innerHTML=`<div>${esc(r)}</div><div style="font-family:var(--f-body);margin-top:6px;font-size:14px">${expl}</div>`; }
  [mode,inp,key].forEach(e=>e.addEventListener('input',enc)); mode.addEventListener('change',()=>{ key.value={cesar:'3',vig:'run',xor:'k'}[mode.value]; enc(); });
  bc.append(h('div',{class:'controls'},mode,inp,key), out, h('div',{class:'controls',style:{marginTop:'10px'}},h('button',{class:'chip',onclick:()=>openNotion('substitution')},'Fiche : substitution'),h('button',{class:'chip',onclick:()=>openNotion('vigenere')},'Fiche : Vigenère'),h('button',{class:'chip',onclick:()=>openNotion('otp')},'Fiche : OTP')));
  enc();

  const bk = block('Symétrique ou à clé publique ?', null, h('div',{class:'prose',html:`<div class="tablewrap"><table><tr><th></th><th>Symétrique</th><th>Clé publique</th></tr>
  <tr><td>Clés</td><td>une seule clé K partagée</td><td>K⁺ publique, K⁻ privée</td></tr><tr><td>Exemples</td><td>AES, 3DES, DES, OTP, stream ciphers</td><td>RSA, Diffie-Hellman</td></tr>
  <tr><td>Vitesse</td><td>rapide (AES ~1000-10 000× RSA)</td><td>lent (exponentiation)</td></tr><tr><td>Problème</td><td>se mettre d’accord sur K</td><td>savoir à qui appartient une clé publique (→ CA)</td></tr>
  <tr><td>Usage</td><td>chiffrer les données (clé de session)</td><td>établir la clé de session, signer</td></tr></table></div>
  <p>Pour <b>chiffrer</b> à Bob : clé <b>publique</b> de Bob. Pour <b>signer</b> : sa propre clé <b>privée</b>.</p>`}));
  bk.querySelector('.prose').append(h('div',{class:'rel'}, ...['symetrique','asymetrique','rsa','session-key','block-cipher'].map(id=>h('button',{class:'chip',onclick:()=>openNotion(id)},N[id].title))));

  const ba = block('Protocoles d’authentification ap1.0 → ap5.0', 'Bob veut qu’Alice prouve son identité. Trudy cherche la faille de chaque version.');
  const AA=[{id:'a',label:'Alice'},{id:'t',label:'Trudy',color:'var(--c-sec)'},{id:'b',label:'Bob'}];
  scenarios(ba, [
    {label:'ap1.0', actors:AA, width:620, minw:440, steps:[{from:'a',to:'b',label:'« Je suis Alice »'},{from:'t',to:'b',label:'« Je suis Alice »',title:'Faille : Trudy peut simplement le dire aussi',n:'authentification'}]},
    {label:'ap2.0', actors:AA, width:620, minw:440, steps:[{from:'a',to:'b',label:'IP d’Alice | « Je suis Alice »'},{from:'t',to:'b',label:'IP d’Alice (forgée) | « Je suis Alice »',title:'Faille : spoofing',text:'Trudy crée un paquet avec l’adresse IP d’Alice comme source.',n:'trudy'}]},
    {label:'ap3.0 / 3.1', actors:AA, width:620, minw:440, steps:[{from:'a',to:'b',label:'« Alice » + mot de passe (chiffré)',title:'Alice envoie son mot de passe (même chiffré)'},{from:'t',to:'t',label:'enregistre le paquet',title:'Trudy écoute et enregistre'},{from:'t',to:'b',label:'rejoue le paquet',title:'Faille : playback attack',text:'Pas besoin de déchiffrer : il suffit de rejouer le paquet enregistré.'}]},
    {label:'ap4.0 (nonce)', actors:AA, width:620, minw:440, steps:[{from:'a',to:'b',label:'« Je suis Alice »'},{from:'b',to:'a',label:'nonce R',title:'Bob envoie un nonce, utilisé une seule fois',n:'nonce'},{from:'a',to:'b',label:'K_AB(R)',title:'Alice renvoie R chiffré avec leur clé symétrique',text:'Seule Alice connaît la clé, et R est neuf : Alice est « live ». Pas de rejeu possible. Limite : il faut une clé symétrique partagée.'}]},
    {label:'ap5.0 et MITM', actors:AA, width:620, minw:440, steps:[
      {from:'a',to:'t',label:'« Je suis Alice »',title:'Trudy intercepte',text:'Version à clé publique : Alice renverra K_A⁻(R) et Bob vérifiera avec K_A⁺.'},
      {from:'t',to:'b',label:'« Je suis Alice »'},{from:'b',to:'t',label:'R'},{from:'t',to:'b',label:'K_T⁻(R)',title:'Trudy signe R avec SA clé privée'},
      {from:'b',to:'t',label:'envoie-moi ta clé publique'},{from:'t',to:'b',label:'K_T⁺',title:'… et donne SA clé publique',text:'Bob vérifie K_T⁺(K_T⁻(R)) = R : il croit parler à Alice.'},
      {from:'t',to:'a',label:'relaie vers Alice',title:'Man-in-the-middle',text:'Trudy est au milieu et voit tout. Solution : des certificats signés par une CA.',n:'mitm'}]},
  ]);

  const bs = block('Signature, MAC et certificat', 'Trois outils pour l’intégrité et l’authentification.');
  const AS=[{id:'b',label:'Bob (expéditeur)'},{id:'a',label:'Alice (destinataire)'}];
  scenarios(bs, [
    {label:'Signature numérique', actors:AS, width:600, minw:420, steps:[
      {from:'b',to:'b',label:'calcule H(m)',title:'Bob hache le message',text:'Petit résumé de taille fixe (SHA-2).',n:'hachage'},
      {from:'b',to:'b',label:'signe : K_B⁻(H(m))',title:'Bob chiffre le hash avec sa clé privée'},
      {from:'b',to:'a',label:'m, K_B⁻(H(m))',title:'Envoi du message et de la signature'},
      {from:'a',to:'a',label:'K_B⁺(signature) = H(m) ?',title:'Alice déchiffre la signature avec la clé publique de Bob…'},
      {from:'a',to:'a',label:'compare avec H(m) calculé',title:'… et compare avec le hash qu’elle calcule',text:'Égal → Bob a signé, m n’a pas changé, et Bob ne peut pas le nier (non-répudiation).',n:'signature'}]},
    {label:'MAC', actors:AS, width:600, minw:420, steps:[
      {from:'b',to:'b',label:'MAC = H(m | s)',title:'Bob hache le message concaténé au secret partagé s'},
      {from:'b',to:'a',label:'m, H(m|s)'},
      {from:'a',to:'a',label:'recalcule H(m|s), compare',title:'Alice, qui connaît s, recalcule',text:'Intégrité et authentification, avec de la crypto symétrique. Standard : HMAC.',n:'mac'}]},
    {label:'Certificat (CA)', actors:[{id:'b',label:'Bob'},{id:'ca',label:'CA',n:'ca'},{id:'a',label:'Alice'}], width:640, minw:440, steps:[
      {from:'b',to:'ca',label:'K_B⁺ + preuve d’identité',title:'Bob fait certifier sa clé publique'},
      {from:'ca',to:'b',label:'certificat signé K_CA⁻',title:'La CA signe le certificat avec sa clé privée'},
      {from:'b',to:'a',label:'certificat',title:'Alice obtient le certificat de Bob'},
      {from:'a',to:'a',label:'vérifie avec K_CA⁺',title:'Alice vérifie avec la clé publique de la CA',text:'Elle obtient ainsi une clé publique de Bob digne de confiance : plus de man-in-the-middle.',n:'ca'}]},
  ]);

  const bt = block('TLS : le handshake simplifié (tls-s)', 'Bob = client (navigateur), Alice = serveur web.');
  seqDiagram(bt, {actors:[{id:'b',label:'Bob (client)'},{id:'a',label:'Alice (serveur)'}], width:620, minw:440, gap:42, steps:[
    {from:'b',to:'a',label:'TCP SYN',k:'TCP',title:'D’abord une connexion TCP',n:'handshake'},{from:'a',to:'b',label:'SYNACK'},{from:'b',to:'a',label:'ACK'},
    {from:'b',to:'a',label:'tls hello',k:'handshake TLS',title:'Bob dit bonjour'},
    {from:'a',to:'b',label:'certificat (K_A⁺)',title:'Alice envoie son certificat',text:'Il contient sa clé publique, signée par une CA.'},
    {from:'b',to:'b',label:'vérifie le certificat',title:'Bob vérifie que c’est bien Alice',n:'ca'},
    {from:'b',to:'a',label:'EMS = K_A⁺(MS)',title:'Bob envoie le master secret chiffré',text:'Mode de TLS ≤ 1.2, supprimé en TLS 1.3 (Diffie-Hellman éphémère à la place).',n:'tls-handshake'},
    {from:'a',to:'a',label:'dérive Kc, Mc, Ks, Ms',k:'clés',title:'Les deux dérivent 4 clés du MS',n:'tls-cles'},
    {from:'b',to:'a',label:'Kc( data | MAC )',k:'données',title:'Records chiffrés avec un MAC',n:'tls-records'},
    {from:'b',to:'a',label:'record type=1 (fermeture)',title:'Clôture authentifiée',text:'Contre la truncation attack (un faux TCP FIN).',n:'truncation'},
  ]});

  const bi = block('IPsec : mode transport vs mode tunnel', 'Ce qui est chiffré et authentifié dans chaque mode (protocole ESP).');
  const seg=(lab,w,kind)=>h('div',{style:{flex:`${w} 1 0`,minWidth:'54px',padding:'10px 6px',textAlign:'center',fontFamily:'var(--f-mono)',fontSize:'12px',border:'1px solid var(--line)',background: kind==='enc'?'color-mix(in srgb,var(--c-sec) 22%,var(--surface))':kind==='auth'?'color-mix(in srgb,var(--accent) 14%,var(--surface))':'var(--surface)'}},lab);
  const iv=h('div'); const ib=h('div',{class:'steptext'});
  const IP={transport:{row:[['en-tête IP',2,''],['ESP hdr',1.4,'auth'],['payload',4,'enc'],['ESP trailer',1.4,'enc'],['ESP auth',1.3,'']],t:'Mode transport : seul le payload est chiffré et authentifié. L’en-tête IP d’origine reste visible.'},
    tunnel:{row:[['nouvel en-tête IP',2,''],['ESP hdr (SPI, seq#)',1.6,'auth'],['IP d’origine',1.6,'enc'],['payload',3,'enc'],['ESP trailer',1.4,'enc'],['ESP auth (MAC)',1.5,'']],t:'Mode tunnel : le datagramme entier (avec son en-tête IP) est chiffré et authentifié, puis encapsulé dans un nouveau datagramme. Idéal pour les VPN : entre R1 et R2, Trudy ne voit ni les IP d’origine, ni le protocole, ni les données.'}};
  const iseg=h('div',{class:'seg'}); let im='tunnel';
  function idraw(){ iv.innerHTML=''; const r=h('div',{style:{display:'flex',flexWrap:'wrap',borderRadius:'6px',overflow:'hidden'}}); IP[im].row.forEach(([l,w,k])=>r.append(seg(l,w,k))); iv.append(r, h('div',{class:'legend'},h('span',{style:{'--cc':'color-mix(in srgb,var(--c-sec) 40%,var(--surface))'}},h('i'),'chiffré'),h('span',{style:{'--cc':'color-mix(in srgb,var(--accent) 30%,var(--surface))'}},h('i'),'authentifié (en clair)'),h('span',{},'Tout de ESP hdr à ESP trailer est couvert par le MAC'))); ib.innerHTML=IP[im].t; }
  [['transport','Mode transport'],['tunnel','Mode tunnel']].forEach(([k,l])=>iseg.append(h('button',{'aria-pressed':k===im?'true':'false',onclick:e=>{iseg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));e.currentTarget.setAttribute('aria-pressed','true');im=k;idraw();}},l)));
  bi.append(h('div',{class:'controls'},iseg), iv, ib, h('div',{class:'controls',style:{marginTop:'10px'}},...['ipsec','ah-esp','sa','esp','vpn'].map(id=>h('button',{class:'chip',onclick:()=>openNotion(id)},N[id].title.split(' (')[0].split(' :')[0]))));
  idraw();

  const bl = block('La sécurité couche par couche', null, h('div',{class:'prose',html:`<div class="tablewrap"><table><tr><th>Couche</th><th>Solution du cours</th><th>Ce qu’elle protège</th></tr>
  <tr><td style="color:var(--c-app)"><b>Application</b></td><td>E-mail sécurisé (clé de session + signature)</td><td>un message précis</td></tr>
  <tr><td style="color:var(--c-tr)"><b>Transport</b></td><td>TLS (HTTPS)</td><td>une connexion TCP entre deux processus</td></tr>
  <tr><td style="color:var(--c-net)"><b>Réseau</b></td><td>IPsec (VPN)</td><td>tous les datagrammes entre deux hôtes ou routeurs</td></tr></table></div>`}));
  bl.querySelectorAll('tr').forEach((tr,i)=>{ if(i){ tr.style.cursor='pointer'; tr.onclick=()=>openNotion(['email-securise','tls','ipsec'][i-1]); } });

  main.append(h('div',{class:'grid2'}, bc, bk), h('div',{style:{height:'22px'}}), ba, bs, h('div',{class:'grid2'}, bt, h('div',{class:'stack',style:{marginBottom:0}}, bi, bl)));
};

/* ---------- 6. THÉORIE DES RÉSEAUX ---------- */
function graphMetrics(nodes, adj){
  const n=nodes.length, idx={}; nodes.forEach((v,i)=>idx[v]=i);
  const bfs=src=>{ const d={[src]:0}, sig={[src]:1}, P={}, order=[], q=[src]; while(q.length){ const u=q.shift(); order.push(u); for(const v of adj[u]){ if(!(v in d)){ d[v]=d[u]+1; q.push(v); sig[v]=0; P[v]=[]; } if(d[v]===d[u]+1){ sig[v]+=sig[u]; P[v].push(u); } } } return {d,sig,P,order}; };
  const bet={}; nodes.forEach(v=>bet[v]=0);
  const dist={};
  nodes.forEach(sx=>{ const {d,sig,P,order}=bfs(sx); dist[sx]=d; const delta={}; nodes.forEach(v=>delta[v]=0);
    for(let i=order.length-1;i>=0;i--){ const w=order[i]; for(const v of (P[w]||[])) delta[v]+= sig[v]/sig[w]*(1+delta[w]); if(w!==sx) bet[w]+=delta[w]; } });
  nodes.forEach(v=>bet[v]/=2);
  const clo={}, har={}; nodes.forEach(v=>{ const ds=Object.entries(dist[v]).filter(([k])=>k!==v).map(([,x])=>x); clo[v]= ds.length? ds.length/ds.reduce((a,b)=>a+b,0) : 0; har[v]= ds.reduce((a,b)=>a+1/b,0)/(n-1); });
  const cl={}; let tri=0, trip=0; nodes.forEach(v=>{ const nb=adj[v]; let t=0; for(let i=0;i<nb.length;i++) for(let j=i+1;j<nb.length;j++) if(adj[nb[i]].includes(nb[j])) t++; const pairs=nb.length*(nb.length-1)/2; cl[v]= pairs? t/pairs : 0; tri+=t; trip+=pairs; });
  let x={}; nodes.forEach(v=>x[v]=1); for(let it=0;it<100;it++){ const y={}; let norm=0; nodes.forEach(v=>{ y[v]=adj[v].reduce((a,u)=>a+x[u],0)+x[v]*0.0001; norm=Math.max(norm,y[v]); }); nodes.forEach(v=>y[v]/=norm); x=y; }
  let diam=0; nodes.forEach(a=>Object.values(dist[a]).forEach(d=>diam=Math.max(diam,d)));
  const m=nodes.reduce((a,v)=>a+adj[v].length,0)/2;
  return {bet,clo,har,cl,eig:x,diam,m,C: trip? tri/trip : 0, dist};
}
DIAGRAMS.graphes = function(main){
  const bg = block('Explorateur de graphe', 'Cliquez sur un nœud pour voir ses mesures. Colorez le graphe selon une centralité, ou lancez un parcours BFS ou DFS depuis le nœud choisi.');
  const P={A:[90,90],B:[90,250],C:[210,170],D:[340,170],E:[460,90],F:[460,250],G:[590,170],H:[710,90],I:[710,250],J:[590,320]};
  const E=[['A','B'],['A','C'],['B','C'],['C','D'],['D','E'],['D','F'],['E','F'],['E','G'],['F','G'],['G','H'],['G','I'],['H','I'],['G','J']];
  const nodes=Object.keys(P), adj={}; nodes.forEach(v=>adj[v]=[]); E.forEach(([a,b])=>{adj[a].push(b);adj[b].push(a);}); nodes.forEach(v=>adj[v].sort());
  const M=graphMetrics(nodes,adj);
  const gw=h('div',{class:'diagram',style:{'--minw':'520px'}}); const gs=s('svg',{viewBox:'0 0 800 360',style:'max-width:860px;margin:0 auto'}); gw.append(gs);
  const eEl={}; E.forEach(([a,b])=>{ const l=s('line',{x1:P[a][0],y1:P[a][1],x2:P[b][0],y2:P[b][1],stroke:'var(--line)','stroke-width':2.5}); gs.append(l); eEl[a+b]=eEl[b+a]=l; });
  const nEl={}, lab={};
  nodes.forEach(v=>{ const g=s('g',{class:'hot',tabindex:0,role:'button',transform:`translate(${P[v][0]},${P[v][1]})`}); const c=s('circle',{r:21,fill:'var(--surface)',stroke:'var(--ink)','stroke-width':1.8}); g.append(c, s('text',{y:5.5,'text-anchor':'middle','font-size':15,'font-weight':700,text:v})); lab[v]=s('text',{y:-28,'text-anchor':'middle','font-size':11.5,class:'mono',fill:'var(--accent)'}); g.append(lab[v]); gs.append(g); nEl[v]=c; g.onclick=()=>pick(v); g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(v);}}; });
  const info=h('div',{class:'steptext'});
  const glob=h('p',{class:'hint',style:{marginTop:'8px'}, html:`n = ${nodes.length} nœuds · m = ${M.m} arêtes · degré moyen 2m/n = ${(2*M.m/nodes.length).toFixed(2)} · diamètre = ${M.diam} · clustering global C = 3×triangles / triplets = ${M.C.toFixed(3)}`});
  let cur='D', color='none', timer=null;
  const metr={none:null,deg:v=>adj[v].length,bet:v=>M.bet[v],clo:v=>M.clo[v],eig:v=>M.eig[v],cl:v=>M.cl[v]};
  function paint(){ const f=metr[color]; const vals=f?nodes.map(f):[]; const mx=Math.max(...vals,1e-9), mn=Math.min(...vals,0);
    nodes.forEach(v=>{ const c=nEl[v]; if(f){ const t=(f(v)-mn)/((mx-mn)||1); c.setAttribute('fill',`color-mix(in srgb, var(--c-gr) ${Math.round(12+t*78)}%, var(--surface))`); lab[v].textContent = (color==='deg'?f(v):f(v).toFixed(2)); } else { c.setAttribute('fill','var(--surface)'); lab[v].textContent=''; } c.setAttribute('stroke', v===cur?'var(--accent)':'var(--ink)'); c.setAttribute('stroke-width', v===cur?4:1.8); });
    Object.values(eEl).forEach(l=>{l.setAttribute('stroke','var(--line)');l.setAttribute('stroke-width',2.5);}); }
  function pick(v){ clearInterval(timer); cur=v; paint(); adj[v].forEach(u=>{ eEl[v+u].setAttribute('stroke','var(--accent)'); eEl[v+u].setAttribute('stroke-width',4); });
    const k=adj[v].length, pairs=k*(k-1)/2, t=Math.round(M.cl[v]*pairs);
    info.innerHTML=`<span class="k">Nœud ${v} · voisins {${adj[v].join(', ')}}</span>
    <div class="tablewrap" style="margin-top:6px"><table style="font-size:13.5px"><tr><td>Degré k</td><td class="mono">${k}</td><td>nombre de voisins</td></tr>
    <tr><td>Clustering local</td><td class="mono">${M.cl[v].toFixed(2)}</td><td>${t} triangle(s) / ${pairs} paire(s) de voisins</td></tr>
    <tr><td>Proximité (closeness)</td><td class="mono">${M.clo[v].toFixed(2)}</td><td>1 / distance moyenne aux n−1 autres nœuds (${(1/M.clo[v]).toFixed(2)})</td></tr>
    <tr><td>Intermédiarité</td><td class="mono">${M.bet[v].toFixed(1)}</td><td>somme, sur les paires non ordonnées {s,t} (s,t ≠ ${v}), de la part des plus courts chemins qui passent par ${v}</td></tr>
    <tr><td>Vecteur propre</td><td class="mono">${M.eig[v].toFixed(2)}</td><td>normalisé au maximum = 1</td></tr></table></div>`; }
  function traverse(kind){ clearInterval(timer); color='none'; cseg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed', b.dataset.k==='none'?'true':'false')); paint();
    const order=[], depth={[cur]:0}, parent={}, disc={}, fin={}, qsnap=[]; let tm=0;
    if(kind==='bfs'){ const q=[cur], seen=new Set([cur]); while(q.length){ const u=q.shift(); order.push(u); for(const w of adj[u]) if(!seen.has(w)){ seen.add(w); depth[w]=depth[u]+1; parent[w]=u; q.push(w);} qsnap.push([...q]); } }
    else { const seen=new Set(); const rec=(u,p)=>{ seen.add(u); disc[u]=++tm; order.push(u); if(p) parent[u]=p; for(const w of adj[u]) if(!seen.has(w)) rec(w,u); fin[u]=++tm; }; rec(cur,null); }
    let i=0; info.innerHTML=`<span class="k">${kind==='bfs'?'BFS (file)':'DFS (pile)'} depuis ${cur}</span><b>Ordre de visite :</b> <span class="mono" id="ord"></span>${kind==='bfs'?'<div class="mono" id="qq" style="margin-top:4px"></div>':''}<div class="hint" style="margin-top:4px">${kind==='bfs'?'Les nombres sont les distances depuis la source : BFS calcule les plus courts chemins dans un graphe non pondéré. Q = contenu de la file après avoir traité le nœud.':'Étiquettes « découverte / fin » : le temps de fin est fixé quand tous les voisins du sommet ont été explorés. Voisins pris par ordre alphabétique, comme à l’examen.'}</div>`;
    const ord=info.querySelector('#ord');
    const stepF=()=>{ if(i>=order.length){ clearInterval(timer); return; } const v=order[i++]; nEl[v].setAttribute('fill','color-mix(in srgb, var(--accent) 35%, var(--surface))'); lab[v].textContent = kind==='bfs'? 'd='+depth[v] : disc[v]+'/'+fin[v]; const qq=info.querySelector('#qq'); if(qq) qq.textContent='Q = {'+qsnap[i-1].join(', ')+'}'; if(parent[v]){ eEl[v+parent[v]].setAttribute('stroke','var(--accent)'); eEl[v+parent[v]].setAttribute('stroke-width',4);} ord.textContent=order.slice(0,i).join(' → '); };
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){ while(i<order.length) stepF(); } else { stepF(); timer=setInterval(stepF,650); } }
  const cseg=h('div',{class:'seg'});
  [['none','Aucune'],['deg','Degré'],['cl','Clustering'],['clo','Proximité'],['bet','Intermédiarité'],['eig','Vecteur propre']].forEach(([k,l])=>cseg.append(h('button',{'data-k':k,'aria-pressed':k==='none'?'true':'false',onclick:e=>{cseg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));e.currentTarget.setAttribute('aria-pressed','true');color=k;paint();pick(cur);}},l)));
  bg.append(h('div',{class:'controls'}, h('span',{class:'hint'},'Colorer selon :'), cseg), h('div',{class:'controls'}, h('button',{class:'btn sm primary',onclick:()=>traverse('bfs')},'▶ BFS depuis le nœud choisi'), h('button',{class:'btn sm',onclick:()=>traverse('dfs')},'▶ DFS'), h('span',{class:'hint'},'D est un point de passage obligé entre les deux moitiés : comparez son intermédiarité à son degré.')), gw, glob, info,
    h('div',{class:'controls',style:{marginTop:'10px'}}, ...['centralite','clustering','intermediarite','proximite','bfs'].map(id=>h('button',{class:'chip',onclick:()=>openNotion(id)},N[id].title.split(' (')[0]))));
  pick('D');
  const obs=new MutationObserver(()=>{ if(!document.body.contains(bg)){ clearInterval(timer); obs.disconnect(); } }); obs.observe(document.getElementById('main'),{childList:true});

  /* composantes orientées */
  const bo = block('Composantes d’un réseau orienté', 'Cliquez sur un nœud : son out-component (atteignables), son in-component (qui l’atteignent) et sa SCC = l’intersection.');
  const OP={1:[70,80],2:[200,50],3:[170,170],4:[320,110],5:[450,60],6:[470,180],7:[600,110],8:[330,230]};
  const OE=[[1,2],[2,3],[3,1],[2,4],[4,5],[5,6],[6,4],[6,7],[8,3],[8,6]];
  const ow=h('div',{class:'diagram',style:{'--minw':'440px'}}); const os=s('svg',{viewBox:'0 0 680 280'}); ow.append(os);
  const od=s('defs'); od.append(s('marker',{id:'oa',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:7,markerHeight:7,orient:'auto'},s('path',{d:'M0 0 10 5 0 10z',fill:'var(--muted)'}))); os.append(od);
  OE.forEach(([a,b])=>{ const [x1,y1]=OP[a],[x2,y2]=OP[b]; const L=Math.hypot(x2-x1,y2-y1), ux=(x2-x1)/L, uy=(y2-y1)/L; os.append(s('line',{x1:x1+ux*20,y1:y1+uy*20,x2:x2-ux*22,y2:y2-uy*22,stroke:'var(--muted)','stroke-width':1.8,'marker-end':'url(#oa)'})); });
  const oN={}; Object.entries(OP).forEach(([k,[x,y]])=>{ const g=s('g',{class:'hot',tabindex:0,role:'button'}); const c=s('circle',{cx:x,cy:y,r:19,fill:'var(--surface)',stroke:'var(--ink)','stroke-width':1.8}); g.append(c, s('text',{x,y:y+5,'text-anchor':'middle','font-size':14,'font-weight':700,text:k})); os.append(g); oN[k]=c; g.onclick=()=>opick(k); g.onkeydown=e=>{if(e.key==='Enter')opick(k);}; });
  const oi=h('div',{class:'steptext'});
  const reach=(src,rev)=>{ const seen=new Set([String(src)]), q=[String(src)]; while(q.length){ const u=q.shift(); OE.forEach(([a,b])=>{ const [f,t]=rev?[b,a]:[a,b]; if(String(f)===u && !seen.has(String(t))){ seen.add(String(t)); q.push(String(t)); } }); } return seen; };
  function opick(k){ const out=reach(k,false), inn=reach(k,true); const scc=[...out].filter(x=>inn.has(x));
    Object.entries(oN).forEach(([v,c])=>{ const o=out.has(v), i=inn.has(v); c.setAttribute('fill', o&&i?'color-mix(in srgb, var(--c-gr) 55%, var(--surface))': o?'color-mix(in srgb, var(--accent) 25%, var(--surface))': i?'color-mix(in srgb, var(--c-sec) 22%, var(--surface))':'var(--surface)'); c.setAttribute('stroke-width', v===k?4:1.8); });
    oi.innerHTML=`<b>Nœud ${k}</b><div>Out-component : {${[...out].sort().join(', ')}} · In-component : {${[...inn].sort().join(', ')}}<br><b>SCC = {${scc.sort().join(', ')}}</b>${scc.length>1?' (contient un cycle)':' (seul : aucun cycle ne passe par ce nœud)'}</div>`; }
  bo.append(ow, h('div',{class:'legend'}, h('span',{style:{'--cc':'color-mix(in srgb, var(--accent) 40%, var(--surface))'}},h('i'),'out seulement'), h('span',{style:{'--cc':'color-mix(in srgb, var(--c-sec) 40%, var(--surface))'}},h('i'),'in seulement'), h('span',{style:{'--cc':'color-mix(in srgb, var(--c-gr) 60%, var(--surface))'}},h('i'),'les deux = SCC')), oi, h('p',{class:'hint',style:{marginTop:'8px'}},'Sans tenir compte des flèches, tout est relié : une seule composante faiblement connexe (WCC).'));
  opick('4');

  /* types de graphes */
  const bt = block('Les types de réseaux', 'Cliquez sur une vignette pour ouvrir la fiche.');
  const tg=h('div',{class:'cards'});
  const mini=(id,draw,lab)=>{ const sv=s('svg',{viewBox:'0 0 160 90',style:'width:100%;height:auto'}); const dfs=s('defs'); dfs.append(s('marker',{id:'mk'+id,viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto'},s('path',{d:'M0 0 10 5 0 10z',fill:'var(--ink)'}))); sv.append(dfs); draw(sv,'url(#mk'+id+')'); const b=h('button',{class:'card',style:{'--cc':'var(--c-gr)'},onclick:()=>openNotion(id)}, sv, h('b',{},lab)); tg.append(b); };
  const nd=(sv,x,y,f)=>sv.append(s('circle',{cx:x,cy:y,r:8,fill:f||'var(--surface)',stroke:'var(--ink)','stroke-width':1.5}));
  const ed=(sv,a,b,mk,w)=>{ const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L; sv.append(s('line',{x1:a[0]+ux*8,y1:a[1]+uy*8,x2:b[0]-ux*(mk?10:8),y2:b[1]-uy*(mk?10:8),stroke:'var(--ink)','stroke-width':1.4,'marker-end':mk||null})); if(w) sv.append(s('text',{x:(a[0]+b[0])/2+4,y:(a[1]+b[1])/2-4,'font-size':11,class:'mono',fill:'var(--c-gr)',text:w})); };
  const tri=[[30,70],[80,20],[130,70]];
  mini('graphe',sv=>{ ed(sv,tri[0],tri[1]); ed(sv,tri[1],tri[2]); ed(sv,tri[0],tri[2]); tri.forEach(p=>nd(sv,...p)); },'Non orienté');
  mini('oriente',(sv,mk)=>{ ed(sv,tri[0],tri[1],mk); ed(sv,tri[1],tri[2],mk); ed(sv,tri[2],tri[0],mk); tri.forEach(p=>nd(sv,...p)); },'Orienté');
  mini('pondere',sv=>{ ed(sv,tri[0],tri[1],null,'4'); ed(sv,tri[1],tri[2],null,'2'); ed(sv,tri[0],tri[2],null,'5'); tri.forEach(p=>nd(sv,...p)); },'Pondéré');
  mini('biparti',sv=>{ const top=[[40,20],[80,20],[120,20]], bot=[[60,72],[100,72]]; [[0,0],[1,0],[1,1],[2,1]].forEach(([a,b])=>ed(sv,top[a],bot[b])); top.forEach(p=>nd(sv,...p)); bot.forEach(p=>nd(sv,...p,'var(--c-gr)')); },'Biparti');
  mini('arbre',sv=>{ const p=[[80,15],[45,48],[115,48],[25,80],[65,80],[115,80]]; [[0,1],[0,2],[1,3],[1,4],[2,5]].forEach(([a,b])=>ed(sv,p[a],p[b])); p.forEach(q=>nd(sv,...q)); },'Arbre');
  mini('dag',(sv,mk)=>{ const p=[[25,45],[80,18],[80,72],[135,45]]; [[0,1],[0,2],[1,3],[2,3],[1,2]].forEach(([a,b])=>ed(sv,p[a],p[b],mk)); p.forEach(q=>nd(sv,...q)); },'Acyclique (DAG)');
  bt.append(tg);

  /* réseaux réels */
  const brr = block('Ce que l’on observe dans les réseaux réels', null, h('div',{class:'prose',html:`<div class="tablewrap"><table><tr><th>Réseau</th><th>Composante géante</th><th>Distance moyenne</th><th>Clustering C</th></tr>
  <tr><td>Acteurs de films</td><td>98 %</td><td>3,5</td><td>0,2</td></tr><tr><td>Internet (AS)</td><td>100 %</td><td>3,3</td><td>0,035</td></tr><tr><td>E-mails</td><td>95 %</td><td>5</td><td>0,16</td></tr><tr><td>Réseau électrique</td><td>100 %</td><td>19</td><td>0,1</td></tr><tr><td>Collaborations de physiciens</td><td>—</td><td>—</td><td>0,45</td></tr></table></div>
  <p><b>Petit monde</b> : distances moyennes très faibles. <b>Scale-free</b> : degrés en loi de puissance p<sub>k</sub> ~ k<sup>−γ</sup>, avec des <b>hubs</b>. <b>Clustering</b> élevé dans les réseaux sociaux à cause de la <b>triadic closure</b>.</p>`}));
  brr.querySelector('.prose').append(h('div',{class:'rel'}, ...['giant','small-world','distribution-degres','scale-free','triadic'].map(id=>h('button',{class:'chip',onclick:()=>openNotion(id)},N[id].title))));

  main.append(bg, h('div',{class:'grid2'}, bo, h('div',{class:'stack',style:{marginBottom:0}}, bt, brr)));
};
