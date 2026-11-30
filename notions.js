/* Toutes les notions du cours « Internet et réseaux » (M. Humbert, UNIL/HEC), une fiche par notion. */
const CHAPTERS = [
  { id:'intro', num:1, short:'Introduction', title:'Introduction aux réseaux', cc:'var(--c-intro)', src:'Networks_intro.pdf · Kurose & Ross ch. 1',
    lede:"Ce qu'est un réseau, comment Internet est structuré (extrémité, accès, cœur), d'où viennent les délais, le modèle en 5 couches et qui gouverne Internet.",
    groups:['Réseaux et histoire','Structure d’Internet','Cœur du réseau : commutation','Network of networks','Délais et débit','Modèle en couches','Gouvernance'] },
  { id:'application', num:2, short:'Application', title:'Couche application', cc:'var(--c-app)', src:'Networks_application.pdf · K&R ch. 2',
    lede:"Les applications réseau et leurs architectures, ce qu'elles attendent du transport, puis le Web (HTTP, cookies, cache), l'e-mail (SMTP, IMAP), le DNS et les CDN.",
    groups:['Principes','Web et HTTP','Cookies, traçage et cache','E-mail','DNS','Vidéo et CDN'] },
  { id:'transport', num:3, short:'Transport', title:'Couche transport', cc:'var(--c-tr)', src:'Networks_transport.pdf · K&R ch. 3',
    lede:"Communication logique entre processus : multiplexage, UDP, principes du transfert fiable (rdt), puis TCP en détail : segments, timeout, flow control, connexion et congestion control.",
    groups:['Rôle de la couche transport','UDP','Transfert de données fiable (rdt)','TCP : fonctionnement','TCP : flow control et connexion','TCP : congestion control'] },
  { id:'reseau', num:4, short:'Réseau', title:'Couche réseau', cc:'var(--c-net)', src:'Networks_network.pdf · K&R ch. 4-5',
    lede:"Forwarding et routing, l'intérieur d'un routeur, la neutralité du net, l'adressage IP (sous-réseaux, DHCP, NAT, IPv6) et le routage : Dijkstra, Bellman-Ford, OSPF, BGP.",
    groups:['Fonctions et routeurs','IP : datagrammes et adresses','DHCP, NAT, IPv6','Algorithmes de routage','Routage sur Internet'] },
  { id:'securite', num:5, short:'Sécurité', title:'Sécurité réseau', cc:'var(--c-sec)', src:'Networks_security.pdf · K&R ch. 8',
    lede:"Les objectifs de sécurité, la cryptographie symétrique et à clé publique, l'intégrité et l'authentification, puis la sécurité couche par couche : e-mail, TLS, IPsec.",
    groups:['Principes','Cryptographie symétrique','Cryptographie à clé publique','Intégrité et authentification','E-mail sécurisé (application)','TLS (transport)','IPsec et VPN (réseau)'] },
  { id:'graphes', num:6, short:'Théorie des réseaux', title:'Théorie des réseaux', cc:'var(--c-gr)', src:'Networks_networks1.pdf · Newman',
    lede:"Les réseaux vus comme des graphes : représentations, types de graphes, chemins et composantes, mesures de centralité, clustering, parcours BFS/DFS et propriétés des réseaux réels.",
    groups:['Réseaux d’information et sociaux','Représentation mathématique','Chemins et composantes','Centralité et clustering','Parcours de graphe','Réseaux réels'] },
];

const N = {};
function def(chap, group, id, title, short, body, rel, layer){ N[id] = { id, chap, group, title, short, body, rel: rel || [], layer }; }

/* ================= 1. INTRODUCTION ================= */
let C='intro', G='Réseaux et histoire';
def(C,G,'reseau-def','Réseau (définition)','Ensemble de nœuds reliés par des arêtes : un graphe G(V,E).',`
<p>Un réseau est un <b>ensemble de points reliés entre eux par des lignes</b>. Formellement, c'est un <b>graphe G(V, E)</b> :</p>
<ul><li><b>V</b> = ensemble des <b>nœuds</b> (ou sommets)</li><li><b>E</b> = ensemble des <b>arêtes</b> (ou arcs)</li><li>Les arêtes peuvent porter des <b>poids</b> (distance, coût, débit…)</li></ul>
<p>Cette abstraction sert partout : à modéliser Internet, à calculer des routes (couche réseau), à analyser des réseaux sociaux (chapitre 6).</p>`,['types-reseaux','graphe','routage-graphe']);
def(C,G,'types-reseaux','Types de réseaux','Commerciaux, transport, distribution, sociaux, informatiques, information, biologiques.',`
<p>Pour chaque type, on se demande <b>quels sont les nœuds (V) et les arêtes (E)</b>. Les slides posent la question sans donner la réponse : le tableau ci-dessous propose des réponses.</p>
<div class="tablewrap"><table><tr><th>Réseau</th><th>Nœuds V</th><th>Arêtes E</th></tr>
<tr><td>Commercial</td><td>entreprises, pays</td><td>échanges commerciaux</td></tr>
<tr><td>Transport</td><td>gares, aéroports, carrefours</td><td>lignes, routes, vols</td></tr>
<tr><td>Distribution</td><td>stations, réservoirs</td><td>gazoducs, conduites</td></tr>
<tr><td>Social</td><td>individus</td><td>liens sociaux (amitié, contact)</td></tr>
<tr><td>Informatique (Internet)</td><td>hôtes, routeurs</td><td>liens physiques (fibre, radio…)</td></tr>
<tr><td>Information (Web)</td><td>pages web, articles</td><td>hyperliens, citations</td></tr>
<tr><td>Biologique</td><td>protéines, neurones, gènes</td><td>interactions, synapses</td></tr></table></div>`,['reseau-def','web-vs-internet']);
def(C,G,'web-vs-internet','Web ≠ Internet','Internet = infrastructure physique ; le Web = une application qui tourne dessus.',`
<p><b>Internet</b> est le <b>réseau physique</b> : nœuds = hôtes et routeurs, liens = câbles, fibres, ondes radio.</p>
<p><b>Le Web</b> (WWW) est <b>une application</b> parmi d'autres (e-mail, streaming, P2P…) qui utilise Internet : nœuds = pages web, arêtes = hyperliens (graphe <b>orienté</b>). Il est basé sur HTML, HTTP et les URL (Tim Berners-Lee, CERN, 1991).</p>
<div class="callout exam">« Définissez le réseau Internet en termes de nœuds et de liens. Définissez le réseau Web en termes de nœuds et de liens. » (examen 2023)</div>`,['http','web-graphe','histoire']);
def(C,G,'histoire','Origines d’Internet','De la commutation de paquets (1961) à l’Internet mobile et planétaire.',`
<h4>1961-1972 : premiers concepts</h4><ul><li>1961 : première publication sur la <b>commutation de paquets</b></li><li>1964 : routage robuste par paquets pour les réseaux militaires</li><li>1967 : <b>ARPAnet</b>, premier réseau à commutation de paquets ; 1969 : premier lien UCLA – Stanford Research Institute</li><li>1972 : démo publique d'ARPAnet, premier protocole hôte-à-hôte (NCP), premier programme d'e-mail, 15 nœuds</li></ul>
<h4>1972-1980 : internetworking</h4><ul><li>Plusieurs réseaux coexistent (ARPAnet, ALOHAnet, Cyclades)</li><li>1974 : architecture d'interconnexion de <b>Cerf et Kahn</b> → « network of networks »</li><li>1976 : <b>Ethernet</b> pour les réseaux locaux</li></ul>
<h4>1980-1990 : nouveaux protocoles</h4><ul><li>1983 : déploiement de <b>TCP/IP</b> dans ARPAnet, et création du <b>DNS</b></li><li>1988 : <b>contrôle de congestion</b> pour TCP</li><li>NSFnet, CSnet, BITnet, Minitel</li></ul>
<h4>1990-2000 : explosion du Web</h4><ul><li>1990 : fin d'ARPAnet ; 1991 : annonce du <b>World Wide Web</b> (HTML, HTTP, URL, CERN)</li><li>1994 : Mosaic puis Netscape ; 1996 : Internet Explorer (guerre des navigateurs)</li><li>Applications phares : e-mail, Web, messagerie instantanée, P2P ; 2000-2001 : bulle Internet</li></ul>
<h4>2000-2025 : Internet mobile</h4><ul><li>Smartphones (2007), haut débit, WiFi et 4G/5G, réseaux sociaux, cloud (AWS, Azure…)</li></ul><div class="callout warn">Précisions sur les dates des slides : ARPAnet est <b>conçu</b> en 1967 mais devient opérationnel en 1969 ; le navigateur <b>Mosaic</b> sort en 1993 (Netscape en 1994) ; <b>Internet Explorer 1.0</b> sort en 1995 (la slide indique 1996, l'année d'IE 3 qui lance vraiment la guerre des navigateurs). À l'examen, retenez les dates des slides.</div>`,['web-vs-internet','packet-switching','tcp','dns']);

G='Structure d’Internet';
def(C,G,'internet-def','Qu’est-ce qu’Internet ?','Des milliards d’appareils, des commutateurs de paquets, des liens, des réseaux, et des protocoles partout.',`
<p>Deux façons de décrire Internet :</p>
<h4>1. Ses composants (« nuts and bolts »)</h4>
<ul><li><b>Hôtes</b> (terminaux) : des milliards d'appareils connectés, à l'extrémité du réseau</li><li><b>Commutateurs de paquets</b> : routeurs et switches</li><li><b>Liens de communication</b> : fibre, cuivre, radio, satellite ; leur vitesse = <b>bande passante</b></li><li><b>Réseaux</b> : ensembles d'appareils, de routeurs et de liens gérés par une organisation</li></ul>
<h4>2. Un « réseau de réseaux »</h4>
<p>Des ISP interconnectés. Partout, des <b>protocoles</b> contrôlent l'envoi et la réception (HTTP, TCP, IP, WiFi, Ethernet…), standardisés par l'<b>IETF</b> dans des <b>RFC</b>.</p>`,['edge-access-core','protocole','network-of-networks','rfc']);
def(C,G,'protocole','Protocole','Définit le format et l’ordre des messages échangés, et les actions réalisées à l’envoi ou à la réception.',`
<p class="callout">Un protocole définit le <b>format</b> et l'<b>ordre des messages</b> envoyés et reçus entre des entités communicantes, ainsi que les <b>actions réalisées</b> lors de l'envoi ou de la réception d'un message.</p>
<p>Analogie humaine : « Bonjour » → « Bonjour » → « Avez-vous l'heure ? » → « 2:00 ». En réseau : demande de connexion TCP → réponse → <code>GET http://…</code> → fichier.</p>
<p>Toute communication sur Internet est gouvernée par des protocoles. Ils peuvent être <b>ouverts</b> (RFC : HTTP, SMTP) ou <b>propriétaires</b> (Zoom, WhatsApp).</p>`,['protocole-applicatif','rfc','modele-internet']);
def(C,G,'edge-access-core','Extrémité, accès et cœur','Les trois parties d’Internet : network edge, réseaux d’accès, network core.',`
<ul><li><b>Extrémité du réseau (network edge)</b> : les <b>hôtes</b>, clients et serveurs. Les serveurs sont souvent dans des data centers.</li>
<li><b>Réseaux d'accès et supports de transmission</b> : les liens filaires et sans-fil qui relient les hôtes au premier routeur.</li>
<li><b>Cœur du réseau (network core)</b> : un maillage de <b>routeurs interconnectés</b>, le « réseau de réseaux ».</li></ul>
<p>Sur la carte d'accueil, chaque zone correspond à l'une de ces parties.</p>`,['hote','reseau-acces','coeur','network-of-networks']);
def(C,G,'hote','Hôte (terminal)','Appareil à l’extrémité du réseau qui exécute des applications : client ou serveur.',`
<p>Un <b>hôte</b> (host, end system) est un appareil terminal : ordinateur, smartphone, serveur, objet connecté. Il est à l'<b>extrémité du réseau</b>.</p>
<ul><li>Les hôtes exécutent les <b>applications</b> et implémentent les <b>5 couches</b> (application → physique).</li><li>Les routeurs, eux, s'arrêtent à la couche réseau (3) et les switches à la couche liaison (2).</li><li>Un hôte a typiquement 1-2 interfaces (Ethernet, WiFi), chacune avec une adresse IP.</li></ul>`,['client-serveur','modele-internet','adresse-ip']);
def(C,G,'reseau-acces','Réseaux d’accès','Comment connecter un terminal au premier routeur : résidentiel, institutionnel, mobile.',`
<p>Question : <b>comment relier les terminaux au premier routeur</b> (edge router) ?</p>
<ul><li><b>Accès résidentiels</b> (box internet chez soi)</li><li><b>Accès institutionnels</b> (université, entreprise)</li><li><b>Accès mobiles</b> (WiFi, 4G/5G)</li></ul>
<p>Deux éléments importants : le <b>débit</b> (bits/s) du réseau d'accès et le fait que l'accès soit <b>partagé ou dédié</b>.</p>`,['acces-sans-fil','reseau-entreprise','supports']);
def(C,G,'acces-sans-fil','Accès sans-fil','WLAN (WiFi, ~30 m) ou accès étendu (4G/5G, dizaines de km), via un point d’accès.',`
<p>Un réseau sans-fil <b>partagé</b> connecte les hôtes au routeur via un <b>point d'accès</b> (access point / station de base).</p>
<ul><li><b>Wireless LAN (WLAN)</b> : à l'intérieur d'un bâtiment (~30 m), normes 802.11 b/g/n (<b>WiFi</b>).</li><li><b>Wide-area wireless access</b> : fourni par les opérateurs mobiles (dizaines de km), réseaux <b>4G/5G</b>.</li></ul>`,['reseau-acces','supports','couche-liaison']);
def(C,G,'reseau-entreprise','Réseau d’entreprise','Mélange de filaire (Ethernet) et de sans-fil (WiFi) reliant switches et routeurs.',`
<p>Entreprises, universités, écoles : un <b>mélange de technologies filaires et sans-fil</b> reliant des <b>switches</b> et des <b>routeurs</b>, avec des serveurs internes (mail, web) et un lien vers l'ISP.</p>
<ul><li><b>Ethernet</b> : accès filaire jusqu'à 400 Gbps en théorie (plutôt ~40 Gbps en pratique)</li><li><b>WiFi</b> : 600 Mbps (WiFi 4), 3,5 Gbps (WiFi 5), 9,6 Gbps (WiFi 6)</li></ul>`,['switch','routeur','reseau-acces']);
def(C,G,'supports','Supports de transmission','Guidés (paire torsadée, coaxial, fibre) ou non guidés (ondes radio).',`
<p>Le <b>lien physique</b> est ce qui se trouve entre l'émetteur et le récepteur. Les bits s'y propagent.</p>
<ul><li><b>Supports guidés</b> : paire torsadée, câble coaxial, <b>fibre optique</b></li><li><b>Supports non guidés (sans fil)</b> : ondes radio, spectre électromagnétique : WiFi, cellulaire, satellite</li></ul>
<p>C'est le domaine de la <b>couche physique</b>.</p>`,['couche-physique','acces-sans-fil']);
def(C,G,'switch','Switch (commutateur)','Commutateur de paquets de la couche liaison : relie les appareils d’un même réseau local.',`
<p>Un <b>switch</b> (commutateur Ethernet) relie les appareils d'un même réseau local (LAN). Il implémente les couches <b>physique et liaison</b> (1-2) : il transmet des <b>trames</b> entre voisins sans regarder les adresses IP.</p>
<p>Les interfaces d'un même <b>sous-réseau</b> se joignent via des switches, sans passer par un routeur.</p><div class="callout plus">La couche liaison n'a pas de cours dédié cette année : les slides ne montrent le switch que dans les schémas (réseau d'entreprise, encapsulation). Cette fiche sert à comprendre la carte, pas à apprendre du contenu d'examen.</div>`,['couche-liaison','sous-reseau','routeur','encapsulation']);
def(C,G,'routeur','Routeur','Commutateur de paquets de la couche réseau : transmet les datagrammes de lien en lien vers la destination.',`
<p>Un <b>routeur</b> relie des réseaux (sous-réseaux) entre eux. Il implémente les couches <b>1 à 3</b> (physique, liaison, réseau).</p>
<ul><li>Il examine l'en-tête IP de chaque datagramme qui le traverse.</li><li><b>Forwarding</b> : il envoie le paquet vers le bon lien de sortie grâce à sa <b>table de transfert</b>.</li><li><b>Routing</b> : il participe aux algorithmes de routage qui calculent cette table.</li><li>Il fonctionne en <b>store-and-forward</b> et a des <b>buffers</b> (files d'attente).</li></ul>
<p>Il n'exécute <b>pas</b> d'applications : c'est ce qui permet de déployer rapidement de nouvelles applications seulement aux extrémités.</p>`,['routeur-archi','forwarding-routing','packet-switching','encapsulation']);

G='Cœur du réseau : commutation';
def(C,G,'coeur','Cœur du réseau','Maillage de routeurs interconnectés qui se passent les paquets de lien en lien.',`
<p>Le <b>cœur du réseau</b> est un <b>maillage de routeurs interconnectés</b>. Il fonctionne par <b>commutation de paquets</b> : l'hôte découpe le message en paquets, et chaque routeur les transmet au suivant, à travers chaque lien du chemin entre la source et la destination.</p>
<p>Ses deux fonctions clés : <b>forwarding</b> (local) et <b>routing</b> (global).</p>`,['packet-switching','forwarding-routing','routeur']);
def(C,G,'paquet','Paquets et délai de transmission','L’hôte découpe le message en paquets de L bits, transmis à un débit R : délai L/R.',`
<p>La fonction d'envoi de l'hôte :</p><ol><li>prend le message de l'application ;</li><li>le <b>coupe en petits morceaux</b>, les <b>paquets</b>, de taille <b>L bits</b> ;</li><li>transmet chaque paquet au réseau d'accès à la vitesse de transmission <b>R</b> (= capacité du lien = bande passante).</li></ol>
<span class="formula">délai de transmission = L / R   (bits ÷ bits/s)</span>
<p>C'est le temps nécessaire pour « pousser » tous les bits du paquet sur le lien.</p>`,['packet-switching','delais']);
def(C,G,'packet-switching','Commutation de paquets (store-and-forward)','Le paquet entier doit arriver au routeur avant d’être retransmis sur le lien suivant.',`
<p><b>Packet switching</b> = commutation de paquets. Les paquets voyagent indépendamment, et partagent les liens à la demande.</p>
<p><b>Store-and-forward</b> : le <b>paquet entier</b> doit être arrivé au routeur avant qu'il puisse être transmis sur le lien suivant.</p>
<span class="formula">1 paquet, 2 liens de débit R : délai de bout en bout = 2L/R (sans propagation)</span>
<p>Conséquence : quand plus de trafic arrive qu'il n'en sort, les paquets s'accumulent dans les <b>buffers</b> (file d'attente) et peuvent être <b>perdus</b>.</p>`,['file-perte','circuit-switching','packet-vs-circuit']);
def(C,G,'file-perte','File d’attente et perte de paquets','Si le débit d’arrivée dépasse la capacité du lien de sortie, les paquets attendent, puis sont perdus si le buffer est plein.',`
<p>Si, pendant un certain temps, le <b>débit d'arrivée</b> sur un lien dépasse le <b>débit de transmission</b> de ce lien :</p>
<ul><li>les paquets s'accumulent dans le <b>buffer</b> du routeur (file d'attente → <b>délai d'attente</b>) ;</li><li>si le buffer est plein, les nouveaux paquets sont <b>perdus</b> (dropped).</li></ul>
<p>Un paquet perdu peut être retransmis par le nœud précédent, par l'hôte source (TCP), ou jamais (UDP).</p>`,['delais','congestion','queuing']);
def(C,G,'forwarding-routing','Forwarding vs routing','Forwarding = action locale (lien d’entrée → lien de sortie). Routing = action globale (calcul du chemin).',`
<div class="tablewrap"><table><tr><th></th><th>Forwarding (transfert)</th><th>Routing (routage)</th></tr>
<tr><td>Portée</td><td><b>Locale</b>, dans un routeur</td><td><b>Globale</b>, sur tout le réseau</td></tr>
<tr><td>Rôle</td><td>Envoyer un paquet arrivant vers le bon lien de sortie</td><td>Déterminer les chemins entre source et destination</td></tr>
<tr><td>Outil</td><td>Table de transfert (forwarding table), longest prefix match</td><td>Algorithmes de routage (Dijkstra, Bellman-Ford), protocoles OSPF, BGP</td></tr>
<tr><td>Analogie</td><td>Passer <b>un échangeur</b> d'autoroute</td><td>Planifier <b>tout le voyage</b></td></tr></table></div>
<p>Le routing <b>remplit</b> la table de transfert que le forwarding <b>utilise</b>.</p>`,['lpm','routage-protocole','routeur-archi']);
def(C,G,'circuit-switching','Commutation de circuits (FDM, TDM)','Ressources réservées sur tout le chemin : performance garantie, mais circuit inactif s’il n’est pas utilisé.',`
<p><b>Circuit switching</b> : les ressources sont <b>allouées et réservées</b> tout le long du chemin entre source et destination (ex. téléphonie traditionnelle).</p>
<ul><li>Ressources <b>dédiées, non partagées</b> → performance <b>garantie/constante</b></li><li>Le segment de circuit reste <b>inactif</b> s'il n'est pas utilisé (gaspillage)</li></ul>
<h4>Deux façons de diviser un lien</h4>
<ul><li><b>FDM</b> (Frequency Division Multiplexing) : le spectre est découpé en <b>bandes de fréquence</b> étroites ; chaque circuit a sa bande en permanence.</li><li><b>TDM</b> (Time Division Multiplexing) : le temps est découpé en <b>créneaux</b> ; chaque circuit a un créneau périodique et utilise toute la bande pendant ce créneau.</li></ul><div class="callout exam">« Principal avantage et désavantage du circuit switching ? » (2024) : avantage = performance <b>garantie</b> (ressources dédiées) ; désavantage = ressources <b>gaspillées</b> quand le circuit est inactif, donc moins d'utilisateurs.</div>`,['packet-vs-circuit','packet-switching']);
def(C,G,'packet-vs-circuit','Paquets vs circuits','La commutation de paquets permet à plus d’utilisateurs de partager le réseau.',`
<p>Exemple du cours : un lien à <b>1 Gb/s</b>, chaque utilisateur a besoin de <b>100 Mb/s</b> quand il est actif, et n'est actif que <b>10 % du temps</b>.</p>
<ul><li><b>Circuits</b> : on doit réserver 100 Mb/s par utilisateur → <b>10 utilisateurs</b> maximum.</li><li><b>Paquets</b> : avec <b>35 utilisateurs</b>, la probabilité que plus de 10 soient actifs en même temps est inférieure à 0,0004.</li></ul>
<p>La commutation de paquets est idéale pour le trafic « en rafales » (bursty), mais peut causer congestion, délais et pertes : il faut alors des protocoles de fiabilité et de contrôle de congestion.</p>
<div class="callout exam">« Laquelle de ces propriétés est relative au packet switching ? » → plusieurs utilisateurs peuvent utiliser le même lien en même temps. Les ressources réservées / performance garantie / circuit inactif décrivent le <b>circuit</b> switching.</div>`,['circuit-switching','packet-switching','congestion']);

G='Network of networks';
def(C,G,'network-of-networks','Internet, réseau de réseaux','Comment relier des millions de réseaux d’accès : ISP globaux, IXP, ISP régionaux, content providers.',`
<p>Les hôtes se connectent via des <b>réseaux d'accès</b> (ISP résidentiels, d'entreprise). Ces réseaux doivent être interconnectés pour que n'importe quels hôtes puissent communiquer.</p>
<p>Relier chaque réseau d'accès à tous les autres directement demanderait <b>O(N²)</b> connexions : impossible. La structure s'est construite par étapes :</p>
<ol><li>un <b>ISP global</b> de transit auquel tous les réseaux d'accès se connectent ;</li><li>s'il est rentable, des <b>concurrents</b> apparaissent (ISP A, B, C) ;</li><li>ils s'interconnectent via des <b>liens de peering</b> et des <b>IXP</b> ;</li><li>des <b>ISP régionaux</b> relient les réseaux d'accès aux ISP de niveau 1 ;</li><li>des <b>content provider networks</b> (Google, Microsoft) construisent leur propre réseau, proche des utilisateurs.</li></ol>
<p>Son évolution est guidée par l'<b>économie</b> et les <b>politiques nationales</b> plus que par la performance.</p>`,['tier1','ixp','isp-regional','content-provider','isp-acces']);
def(C,G,'isp-acces','ISP d’accès','Le fournisseur qui connecte directement les clients (maison, entreprise, mobile) à Internet.',`
<p>L'<b>ISP d'accès</b> (FAI, Internet Service Provider) relie les hôtes à Internet : box résidentielle, réseau d'entreprise, réseau mobile.</p>
<ul><li>Il a un <b>serveur DNS local</b> pour ses clients.</li><li>Il reçoit un <b>bloc d'adresses IP</b> d'un ISP plus grand ou d'un registre régional et en distribue des morceaux à ses clients.</li><li>Il est lui-même client d'un ISP régional ou de niveau 1.</li></ul>`,['network-of-networks','dns-local','allocation-ip']);
def(C,G,'isp-regional','ISP régional','Relie les réseaux d’accès d’une région aux ISP de niveau 1.',`
<p>Les <b>ISP régionaux</b> se placent entre les réseaux d'accès et les <b>ISP tier-1</b> : ils agrègent le trafic d'une région et achètent du transit aux grands ISP.</p>`,['network-of-networks','tier1']);
def(C,G,'tier1','ISP de niveau 1 (tier-1)','Petit nombre de très grands réseaux, à couverture nationale et internationale, au « centre » d’Internet.',`
<p>Au « centre » d'Internet, un <b>petit nombre de grands réseaux bien connectés</b> :</p>
<ul><li><b>ISP tier-1</b> (ex. Sprint, AT&amp;T, Orange) : couverture nationale et internationale, interconnectés entre eux (peering).</li></ul>
<p>Chaque ISP est un (ou plusieurs) <b>système autonome (AS)</b> ; le routage entre eux se fait avec <b>BGP</b>.</p>`,['network-of-networks','as','bgp']);
def(C,G,'ixp','IXP (Internet Exchange Point)','Point d’échange où plusieurs ISP s’interconnectent (peering).',`
<p>Un <b>IXP</b> (Internet exchange point) est un lieu physique où plusieurs ISP <b>s'interconnectent</b> pour échanger leur trafic directement.</p>
<ul><li>Un <b>lien de peering</b> relie deux ISP de même niveau, souvent sans paiement.</li><li>Les CDN y placent souvent leurs serveurs (approche <b>bring home</b>).</li></ul>`,['network-of-networks','cdn']);
def(C,G,'content-provider','Content provider network','Réseau privé d’un grand fournisseur de contenu (Google, Facebook) qui relie ses data centers à Internet.',`
<p>Les <b>content provider networks</b> (Google, Microsoft, Facebook) ont leur <b>propre réseau privé</b> qui relie leurs <b>data centers</b> à Internet. Ils sont connectés directement aux ISP régionaux et aux IXP, souvent <b>en évitant les ISP tier-1</b>, pour être plus proches des utilisateurs et payer moins de transit.</p>`,['network-of-networks','cdn','data-center']);
def(C,G,'data-center','Data center','Bâtiment regroupant des milliers de serveurs toujours allumés.',`
<p>Les <b>serveurs</b> (web, mail, vidéo) sont souvent placés dans des <b>data centers</b> pour des raisons de performance : toujours allumés, adresse IP permanente, très bonne connectivité.</p>`,['client-serveur','content-provider']);

G='Délais et débit';
def(C,G,'delais','Les 4 sources de délai','d_nodal = d_proc + d_queue + d_trans + d_prop.',`
<span class="formula">d_nodal = d_proc + d_queue + d_trans + d_prop</span>
<div class="tablewrap"><table><tr><th>Délai</th><th>Ce que c'est</th><th>Dépend de</th></tr>
<tr><td><b>d_proc</b> traitement</td><td>Vérifier les erreurs de bits, déterminer le lien de sortie</td><td>Le routeur ; typiquement &lt; ms</td></tr>
<tr><td><b>d_queue</b> file d'attente</td><td>Attente avant transmission sur le lien de sortie</td><td>La <b>congestion</b> du routeur</td></tr>
<tr><td><b>d_trans</b> transmission</td><td>Pousser les L bits sur le lien : <code>L/R</code></td><td>Taille du paquet L, débit du lien R</td></tr>
<tr><td><b>d_prop</b> propagation</td><td>Temps pour qu'un bit parcoure le lien : <code>d/s</code></td><td><b>Longueur du lien</b> d, vitesse s ≈ 2·10⁸ à 3·10⁸ m/s</td></tr></table></div>
<p>À ne pas confondre : d_trans dépend du <b>débit</b>, d_prop de la <b>distance</b>. Ce sont deux choses très différentes.</p>
<div class="callout exam">« Quelle source de délai dépend de la longueur du lien physique ? » → le délai de <b>propagation</b>.</div>`,['paquet','file-perte','traceroute','throughput']);
def(C,G,'traceroute','Traceroute','Mesure le délai entre la source et chaque routeur du chemin vers la destination.',`
<p>La commande <code>traceroute</code> mesure les délais réels sur Internet. Pour chaque routeur <i>i</i> du chemin :</p>
<ul><li>elle envoie <b>3 paquets</b> (probes) qui atteignent le routeur i ;</li><li>le routeur i renvoie un message à l'expéditeur ;</li><li>l'expéditeur mesure le temps aller-retour.</li></ul>
<p>Un <code>* * *</code> signifie pas de réponse (probe perdue ou routeur qui ne répond pas). Un saut brusque (ex. 22 ms → 104 ms) révèle un <b>lien transocéanique</b> (propagation).</p>`,['delais','ip-datagramme','icmp']);
def(C,G,'throughput','Throughput et bottleneck','Débit de bout en bout (bits/s) ; limité par le lien le plus lent : min{Rs, Rc}.',`
<p>Le <b>throughput</b> est le débit (bits/s) auquel les bits arrivent de la source à la destination : <b>instantané</b> ou <b>moyen</b>.</p>
<span class="formula">throughput moyen = min{ Rs, Rc }</span>
<p>Le <b>bottleneck link</b> (goulot d'étranglement) est le lien du chemin qui contraint le throughput. Le débit d'un tuyau est celui de sa partie la plus étroite.</p>`,['delais','besoins-transport']);

G='Modèle en couches';
def(C,G,'couches','Pourquoi un modèle en couches ?','Structure explicite et modularité : changer une couche ne touche pas les autres.',`
<p>Les réseaux sont complexes (hôtes, routeurs, liens, applications, protocoles, hardware, software). Le modèle en couches :</p>
<ul><li>donne une <b>structure explicite</b> pour identifier les éléments d'un système complexe et leurs relations (<b>modèle de référence</b>) ;</li><li>apporte la <b>modularité</b> : un changement dans le service d'une couche est <b>transparent</b> pour les autres couches.</li></ul>
<p>Analogie du <b>voyage en avion</b> : billet → bagages → portes → décollage → routage de l'avion → atterrissage → portes → bagages → billet. Chaque couche offre un service à la couche du dessus.</p>`,['modele-internet','encapsulation']);
def(C,G,'modele-internet','Le modèle Internet (5 couches)','Application, transport, réseau, liaison, physique.',`
<div class="tablewrap"><table><tr><th>Couche</th><th>Rôle</th><th>Exemples</th><th>Unité (PDU)</th></tr>
<tr><td><b>5. Application</b></td><td>Applications réseau, interface utilisateur / réseau</td><td>HTTP, SMTP, IMAP, FTP, DNS</td><td>message</td></tr>
<tr><td><b>4. Transport</b></td><td>Acheminement et contrôle entre <b>processus</b> source et destination</td><td>TCP, UDP</td><td>segment</td></tr>
<tr><td><b>3. Réseau</b></td><td><b>Routage</b> des datagrammes d'un hôte source à un hôte destination</td><td>IP, protocoles de routage</td><td>datagramme</td></tr>
<tr><td><b>2. Liaison</b></td><td>Transport des données entre éléments <b>voisins</b></td><td>Ethernet, 802.11 (WiFi), PPP</td><td>trame (frame)</td></tr>
<tr><td><b>1. Physique</b></td><td>Transmission brute des <b>bits</b> sur le support</td><td>cuivre, fibre, radio</td><td>bit</td></tr></table></div>
<div class="callout exam">« Quelles sont les couches du modèle Internet (de haut en bas) ? » → Application – transport – réseau – liaison – physique.</div>`,['couche-application','couche-transport','couche-reseau','couche-liaison','couche-physique','encapsulation']);
def(C,G,'couche-application','Couche application (5)','Les applications réseau et leurs protocoles : HTTP, SMTP, IMAP, DNS, FTP.',`
<p>Contient les <b>applications réseau</b> et réalise l'interface entre l'utilisateur et le réseau. PDU : le <b>message</b>. Protocoles : HTTP, SMTP, IMAP, FTP, DNS. Elle n'existe que sur les <b>hôtes</b>.</p><p>Voir le chapitre 2.</p>`,['app-reseau','http','dns','smtp'],'app');
def(C,G,'couche-transport','Couche transport (4)','Communication logique entre processus : TCP, UDP.',`
<p>Achemine et contrôle la transmission entre <b>processus</b> source et destination. PDU : le <b>segment</b>. Protocoles : <b>TCP</b> (fiable) et <b>UDP</b> (best effort). Uniquement sur les hôtes.</p><p>Voir le chapitre 3.</p>`,['transport-role','tcp','udp'],'tr');
def(C,G,'couche-reseau','Couche réseau (3)','Routage des datagrammes d’hôte à hôte : IP et protocoles de routage.',`
<p>Route les paquets de l'<b>hôte</b> source à l'hôte destination. PDU : le <b>datagramme</b>. Protocoles : <b>IP</b>, ICMP, protocoles de routage (OSPF, BGP). Présente sur les hôtes <b>et les routeurs</b>.</p><p>Voir le chapitre 4.</p>`,['reseau-services','ip-datagramme','routage-protocole'],'net');
def(C,G,'couche-liaison','Couche liaison (2)','Transport des données entre éléments voisins : Ethernet, WiFi.',`
<p>Transporte les données entre <b>éléments voisins</b> du réseau (sur un seul lien). PDU : la <b>trame</b> (frame). Protocoles : <b>Ethernet</b>, <b>802.11 (WiFi)</b>, PPP. Présente sur hôtes, routeurs et <b>switches</b>.</p>`,['switch','acces-sans-fil'],'link');
def(C,G,'couche-physique','Couche physique (1)','Transmission brute des bits sur le support.',`
<p>Transmission <b>brute des bits</b> sur le support : signaux électriques, lumineux ou radio. Paire torsadée, coaxial, fibre, radio.</p>`,['supports'],'phy');
def(C,G,'encapsulation','Encapsulation','Chaque couche ajoute son en-tête : message → segment → datagramme → trame.',`
<p>En descendant la pile chez l'expéditeur, chaque couche <b>ajoute son en-tête</b> (header) devant les données reçues de la couche du dessus :</p>
<span class="formula">M → [Ht|M] segment → [Hn|Ht|M] datagramme → [Hl|Hn|Ht|M] trame</span>
<p>Chez le destinataire, chaque couche <b>retire</b> son en-tête (désencapsulation) et passe le reste à la couche du dessus.</p>
<ul><li>Un <b>switch</b> ne remonte que jusqu'à la couche liaison (il lit Hl).</li><li>Un <b>routeur</b> remonte jusqu'à la couche réseau (il lit Hn), puis réencapsule dans une nouvelle trame.</li></ul>`,['modele-internet','switch','routeur']);

G='Gouvernance';
def(C,G,'gouvernance','Gouvernance d’Internet','ISOC, ICANN, IAB, IRTF, IETF, W3C : qui fait quoi.',`
<div class="tablewrap"><table><tr><th>Organisme</th><th>Rôle</th></tr>
<tr><td><b>ISOC</b> Internet Society</td><td>Supervise le développement d'Internet ; autorité morale et technique sur l'IAB et l'ICANN</td></tr>
<tr><td><b>ICANN</b></td><td>Attribue les <b>adresses IP</b> et les <b>noms de domaine</b> de haut niveau (.com, .ch…) ; maintient les <b>serveurs racines</b> du DNS</td></tr>
<tr><td><b>IAB</b> Internet Architecture Board</td><td>Surveille le développement d'Internet (TCP/IP) ; supervise l'IRTF et l'IETF (créé par la DARPA)</td></tr>
<tr><td><b>IRTF</b> Research Task Force</td><td>Prévoit l'évolution à <b>long terme</b> ; prépare les travaux de l'IETF</td></tr>
<tr><td><b>IETF</b> Engineering Task Force</td><td>Établit les spécifications des nouveaux protocoles TCP/IP ; produit les normes : les <b>RFC</b></td></tr>
<tr><td><b>W3C</b></td><td>Développe les <b>standards du Web</b> et leur compatibilité</td></tr></table></div>
<div class="callout exam">« De quoi l'ICANN est responsable ? » → l'attribution des adresses IP et des noms de domaine de haut niveau.</div>`,['icann','rfc']);
def(C,G,'icann','ICANN et enjeux politiques','Chaque État voit son domaine national comme une marque de souveraineté ; l’ICANN s’est émancipée du gouvernement américain.',`
<ul><li>Chaque État voit dans son domaine géographique (.ch, .fr…) une manifestation de sa <b>souveraineté</b> (.eu obtenu en 2005 ; le domaine du Zaïre a été supprimé après le changement de nom du pays).</li><li>L'ICANN était liée au <b>département du commerce américain</b> dès sa création (1998).</li><li>Années 2010 : pression mondiale (Chine, Inde, Russie) pour son indépendance ; 2013 : l'ICANN demande son affranchissement ; 2014 : l'administration Obama annonce ne pas renouveler le contrat.</li></ul>
<p>L'ICANN alloue les blocs d'adresses IP aux <b>5 registres régionaux</b> (RIPE pour l'Europe).</p><div class="callout warn">Deux coquilles dans la slide : le Zaïre avait le domaine <code>.zr</code> (supprimé en 2001), <code>.za</code> est l'Afrique du Sud et existe toujours ; la slide parle aussi de la Croatie et de « .cr », mais <code>.cr</code> est le Costa Rica (la Croatie a <code>.hr</code>).</div><div class="callout plus">La transition de l'ICANN hors de la tutelle américaine s'est achevée en octobre 2016.</div>`,['gouvernance','allocation-ip','dns-racine']);
def(C,G,'rfc','RFC (Request for Comments)','Documents numérotés décrivant les spécifications techniques d’Internet, produits par l’IETF.',`
<p>Série numérotée (~9000 selon la slide, plus de 9500 aujourd'hui) de documents décrivant les <b>spécifications techniques</b> d'Internet. Ex. RFC 760 = première version d'IP ; RFC 5321 = SMTP ; RFC 8446 = TLS 1.3.</p>
<ul><li><b>Standard-track</b> : normes officielles de l'IETF (proposed, draft, Internet standard)</li><li><b>Best current practices</b> : recommandations d'implémentation</li><li><b>Informational, experimental</b></li><li><b>Historic</b> : anciens standards, plus valides</li></ul><div class="callout exam">« Qu'est-ce qu'un RFC ? Donnez deux catégories de RFC. » (examen 2023) : standard track, best current practices, informational, experimental, historic.</div>`,['gouvernance','protocole']);

/* ================= 2. APPLICATION ================= */
C='application'; G='Principes';
def(C,G,'app-reseau','Application réseau','Programme qui s’exécute sur différents hôtes et communique via le réseau, uniquement aux extrémités.',`
<p>Une application réseau est un <b>programme</b> qui s'exécute sur <b>différents hôtes</b> qui communiquent entre eux via le réseau (ex. navigateur ↔ serveur web).</p>
<p>Pas besoin d'écrire du code pour le cœur du réseau : <b>routeurs et switches n'exécutent pas d'applications</b>. Ce design simple permet de développer et déployer rapidement des applications très variées.</p>
<p>Exemples : Web, e-mail, chat, streaming, P2P, VoIP, visioconférence.</p>`,['client-serveur','p2p','couche-application']);
def(C,G,'client-serveur','Architecture client-serveur','Un serveur toujours allumé à IP fixe ; des clients intermittents qui ne se parlent pas entre eux.',`
<ul><li><b>Serveur</b> : hôte <b>toujours allumé</b> (always-on), <b>adresse IP permanente</b>, souvent dans un data center.</li><li><b>Client</b> : contacte le serveur, peut être connecté de façon <b>intermittente</b>, peut avoir une IP <b>dynamique</b>, et ne communique <b>pas directement</b> avec les autres clients.</li></ul>
<p>Exemples : <b>HTTP</b>, <b>IMAP</b>, <b>FTP</b>.</p>
<div class="callout exam">« HTTP est basé sur une architecture peer-to-peer » est <b>faux</b> : HTTP est client-serveur.</div>`,['p2p','http','processus']);
def(C,G,'p2p','Architecture peer-to-peer (P2P)','Pas de serveur toujours allumé : les pairs se demandent et se rendent des services.',`
<ul><li><b>Pas de serveur toujours allumé</b>.</li><li>Les hôtes (<b>pairs</b>, peers) communiquent <b>directement</b> entre eux.</li><li>Chaque pair <b>demande</b> un service aux autres et en <b>fournit</b> en retour : capacité qui grandit avec le nombre de pairs (self-scalability).</li></ul>
<p>Exemple : partage de fichiers <b>BitTorrent</b>. Les pairs sont connectés de façon intermittente et changent d'adresse IP : gestion complexe.</p>`,['client-serveur']);
def(C,G,'processus','Processus client et serveur','Processus = programme qui s’exécute ; le client initie, le serveur attend.',`
<p>Un <b>processus</b> est un programme exécuté par un hôte.</p><ul><li>Sur le même hôte, deux processus communiquent par <b>communication inter-processus</b> (gérée par l'OS).</li><li>Sur deux hôtes différents, ils échangent des <b>messages</b> via le réseau.</li></ul>
<p><b>Processus client</b> = celui qui <b>initie</b> la communication ; <b>processus serveur</b> = celui qui <b>attend d'être contacté</b>. (Même en P2P, chaque échange a un côté client et un côté serveur.)</p>`,['socket','client-serveur']);
def(C,G,'socket','Socket','Interface (la « porte ») entre le processus applicatif et la couche transport.',`
<p>Une <b>socket</b> est l'<b>interface entre la couche application et la couche transport</b>. Le processus envoie et reçoit ses messages via sa socket.</p>
<p>Analogie de la <b>porte</b> : le processus expéditeur pousse le message hors de la porte, et compte sur l'infrastructure de transport pour le livrer à la socket du processus destinataire. Il y a <b>2 sockets</b>, une de chaque côté.</p>
<p>Au-dessus de la socket, c'est le <b>développeur</b> qui contrôle ; en dessous, c'est l'<b>OS</b>.</p>`,['adressage-processus','multiplexing']);
def(C,G,'adressage-processus','Adresse IP + numéro de port','Identifier un processus demande l’adresse IP de l’hôte et le numéro de port.',`
<p>Pour recevoir des messages, un processus a besoin d'un <b>identifiant</b>. L'adresse IP de l'hôte (32 bits en IPv4, 128 en IPv6) <b>ne suffit pas</b> : plusieurs processus tournent sur le même hôte.</p>
<span class="formula">identifiant = adresse IP + numéro de port</span>
<p>Ports connus : <b>80</b> HTTP, <b>443</b> HTTPS, <b>25</b> SMTP, <b>53</b> DNS. Ex. : serveur web unil.ch = 130.119.245.12, port 443.</p>`,['adresse-ip','multiplexing','socket']);
def(C,G,'besoins-transport','Ce que les applications attendent du transport','Fiabilité, throughput, latence, sécurité. Applications « élastiques » vs sensibles au débit.',`
<ul><li><b>Transfert fiable</b> : 100 % requis (transfert de fichiers, transactions web) ou pertes tolérées (audio).</li><li><b>Throughput</b> : certaines applications ont besoin d'un débit minimum (streaming, multimédia) ; les <b>applications élastiques</b> utilisent ce qui est disponible (e-mail, fichiers, web).</li><li><b>Latence</b> : faible délai requis pour la téléphonie Internet et les jeux en ligne.</li><li><b>Sécurité</b> : chiffrement, intégrité, confidentialité.</li></ul>
<div class="tablewrap"><table><tr><th>Application</th><th>Pertes</th><th>Throughput</th><th>Temps critique</th></tr>
<tr><td>Fichiers, e-mail, Web</td><td>non</td><td>élastique</td><td>non</td></tr>
<tr><td>Audio/vidéo temps réel</td><td>tolérant</td><td>audio 0,5-10 Mbps, vidéo Mbps+</td><td>oui, 10s de ms</td></tr>
<tr><td>Streaming</td><td>tolérant</td><td>idem</td><td>oui, quelques s</td></tr>
<tr><td>Jeux en ligne</td><td>tolérant</td><td>Mbps+</td><td>oui, 10s de ms</td></tr>
<tr><td>Message texte</td><td>non</td><td>élastique</td><td>oui et non</td></tr></table></div>`,['services-transport','throughput']);
def(C,G,'services-transport','Services TCP et UDP pour les applications','TCP : fiable, flow et congestion control, orienté connexion. UDP : aucune garantie.',`
<div class="tablewrap"><table><tr><th>TCP</th><th>UDP</th></tr>
<tr><td>Transport <b>fiable</b> entre processus<br><b>Flow control</b> : ne pas surcharger le destinataire<br><b>Congestion control</b> : ralentir si le réseau est surchargé<br><b>Orienté connexion</b><br>Pas de garantie de débit, de temps ni de sécurité</td><td>Aucune garantie que le message arrive<br>Pas de flow control, de congestion control, de garantie de temps ou de débit, de sécurité<br><b>Aucune connexion</b></td></tr></table></div>
<div class="tablewrap"><table><tr><th>Application</th><th>Protocole applicatif</th><th>Transport</th></tr>
<tr><td>Fichiers</td><td>FTP</td><td>TCP</td></tr><tr><td>E-mail</td><td>SMTP</td><td>TCP</td></tr><tr><td>Web</td><td>HTTP 1.1</td><td>TCP</td></tr>
<tr><td>Téléphonie Internet</td><td>SIP, RTP, propriétaire</td><td>TCP ou UDP</td></tr><tr><td>Streaming</td><td>HTTP</td><td>TCP</td></tr><tr><td>Jeux</td><td>propriétaire</td><td>UDP ou TCP</td></tr><tr><td>Noms de domaine</td><td>DNS</td><td><b>UDP</b></td></tr></table></div>`,['tcp','udp','tcp-vs-udp']);
def(C,G,'protocole-applicatif','Protocole applicatif','Définit types, syntaxe et sémantique des messages, et les règles d’échange. Ouvert ou propriétaire.',`
<p>Un protocole de la couche application définit :</p><ul><li>les <b>types</b> de messages (requête, réponse) ;</li><li>leur <b>syntaxe</b> (champs, séparateurs) ;</li><li>leur <b>sémantique</b> (signification) ;</li><li>les <b>règles</b> : quand et comment envoyer et répondre.</li></ul>
<p><b>Protocoles ouverts</b> : définis dans des RFC, accessibles à tous (HTTP, SMTP). <b>Propriétaires</b> : non publics (Zoom, WhatsApp, Teams).</p>`,['protocole','rfc']);

G='Web et HTTP';
def(C,G,'web-objets','Page web, objets et URL','Une page = un fichier HTML de base + des objets référencés, chacun adressable par une URL.',`
<p>Une <b>page web</b> est faite d'<b>objets</b> (fichier HTML, image JPEG, audio…), chacun pouvant être sur un serveur différent. Elle comprend un <b>fichier HTML de base</b> qui référence les autres objets.</p>
<p>Chaque objet est adressable par une <b>URL</b> : <code>www.someschool.edu/someDept/pic.gif</code> = <b>nom d'hôte</b> + <b>chemin</b>.</p>`,['http','web-vs-internet']);
def(C,G,'http','HTTP','Protocole applicatif du Web : client/serveur, au-dessus de TCP, sans état (stateless).',`
<p><b>HTTP</b> (HyperText Transfer Protocol) est le protocole de la couche application du Web.</p>
<ul><li>Modèle <b>client/serveur</b> : le navigateur demande, reçoit et affiche des objets ; le serveur web envoie des objets en réponse.</li><li>Utilise <b>TCP</b> (sauf HTTP/3, sur QUIC/UDP) : le client ouvre une connexion TCP vers le port <b>80</b> (ou <b>443</b> en HTTPS), le serveur l'accepte, ils échangent des messages HTTP, puis la connexion est fermée.</li><li>HTTP est <b>stateless</b> : le serveur ne garde <b>aucune information</b> sur les requêtes passées du client. (D'où les cookies.)</li></ul>`,['https','http-persistant','http-requete','cookies','tcp']);
def(C,G,'https','HTTPS','HTTP au-dessus d’une couche de transport sécurisée, TLS.',`
<p><b>HTTPS</b> est la variante sécurisée de HTTP : <b>le même protocole HTTP</b>, mais au-dessus de <b>TLS</b> (Transport Layer Security), port <b>443</b>.</p><p>TLS apporte confidentialité, intégrité et authentification du serveur.</p>`,['tls','http']);
def(C,G,'http-persistant','Connexions persistantes vs non persistantes','Non persistant : 1 objet par connexion TCP, 2 RTT par objet. Persistant (HTTP/1.1) : 1 RTT par objet.',`
<h4>Non persistant</h4><p>Une connexion TCP ouverte, <b>au plus un objet</b> envoyé, connexion fermée. Plusieurs objets = plusieurs connexions.</p>
<ul><li><b>2 RTT par objet</b> : 1 RTT pour établir la connexion TCP + 1 RTT pour la requête/réponse (+ temps de transmission du fichier)</li><li>Surcharge de l'OS pour chaque connexion</li><li>Les navigateurs ouvrent souvent plusieurs connexions en parallèle</li></ul>
<h4>Persistant (HTTP/1.1)</h4><p>Le serveur <b>laisse la connexion ouverte</b> après sa réponse ; les messages suivants entre le même client et serveur passent par la même connexion. Le client envoie ses requêtes dès qu'il voit un objet référencé : environ <b>1 RTT par objet</b>.</p>`,['http','handshake']);
def(C,G,'http-requete','Message de requête HTTP','Texte ASCII : ligne de requête (GET, POST, HEAD, PUT), lignes d’en-tête, ligne vide, corps.',`
<span class="formula">GET /index.html HTTP/1.1\\r\\nHost: www-net.cs.umass.edu\\r\\n…\\r\\n\\r\\n</span>
<ul><li><b>Ligne de requête</b> : méthode, chemin, version</li><li><b>Lignes d'en-tête</b> : Host, User-Agent, Accept, Accept-Language, Connection: keep-alive…</li><li>Une <b>ligne vide</b> (\\r\\n) indique la fin des en-têtes</li></ul>
<h4>Méthodes</h4><ul><li><b>GET</b> : demander un objet ; peut aussi envoyer des données dans l'URL après un <code>?</code> (<code>animalsearch?monkeys&amp;banana</code>)</li><li><b>POST</b> : envoyer des données saisies par l'utilisateur dans le corps (formulaire, recherche)</li><li><b>HEAD</b> : comme GET mais sans le corps (débogage)</li><li><b>PUT</b> : téléverser un nouvel objet sur le serveur</li></ul>`,['http','http-reponse']);
def(C,G,'http-reponse','Réponse HTTP et codes de statut','Ligne de statut (200 OK, 301, 400, 404, 50X), en-têtes, puis les données.',`
<p>Une réponse commence par la <b>ligne de statut</b> (<code>HTTP/1.1 200 OK</code>), puis des en-têtes (Date, Server, Last-Modified, Content-Length, Content-Type…), une ligne vide, puis les <b>données</b> (ex. le fichier HTML).</p>
<ul><li><b>200 OK</b> : succès, objet dans le message</li><li><b>301 Moved Permanently</b> : objet déplacé, nouvelle adresse dans le champ Location</li><li><b>400 Bad Request</b> : requête non comprise</li><li><b>404 Not Found</b> : document introuvable</li><li><b>50X</b> : erreur du serveur</li></ul>`,['http-requete']);

G='Cookies, traçage et cache';
def(C,G,'cookies','Cookies','Garder un état entre des transactions HTTP sans état : 4 composants.',`
<p>HTTP est sans état, mais un site veut souvent <b>identifier ses utilisateurs</b> (accès restreint, contenu personnalisé). Les cookies permettent de garder un <b>état</b> entre les transactions.</p>
<h4>4 composants</h4><ol><li>une ligne d'en-tête <code>Set-cookie</code> dans la <b>réponse</b> HTTP ;</li><li>une ligne <code>Cookie</code> dans les <b>requêtes suivantes</b> ;</li><li>un <b>fichier de cookies</b> sur la machine de l'utilisateur, géré par le navigateur ;</li><li>une <b>base de données backend</b> sur le site.</li></ol>
<p>Usages : panier, session connectée, recommandations… mais aussi <b>traçage</b>.</p><div class="callout exam">À quelle propriété de HTTP les cookies (internes) permettent-ils de pallier ? Au fait que HTTP est <b>stateless</b> (corrigé 2023).</div>
<div class="callout exam">« À quoi les cookies ne servent-ils pas ? » → à protéger la vie privée des utilisateurs.</div>`,['cookies-tiers','fingerprinting','http']);
def(C,G,'cookies-tiers','Cookies first-party et third-party','First-party : posés par le site visité. Third-party : par un autre domaine (annonceur) pour suivre l’utilisateur.',`
<ul><li><b>First-party</b> : posés par le <b>site visité</b> ; généralement légitimes (panier, webmail, session).</li><li><b>Third-party</b> : posés par un <b>domaine différent</b>, souvent un annonceur ; ils permettent de <b>suivre l'utilisateur à travers plusieurs sites</b>.</li></ul>
<p>Safari et Firefox les bloquent par défaut ; Chrome a renoncé à les supprimer en 2024.</p><div class="callout exam">Un site stocke le code postal de l'utilisateur (après le lui avoir demandé) pour favoriser les fournisseurs proches : c'est un cookie <b>interne</b> (first-party), posé par le site pour lui-même afin d'améliorer l'expérience. Un cookie <b>tiers</b> sert à traquer l'utilisateur sur différents sites, typiquement pour la publicité ciblée (corrigé 2023).</div>
<p><b>Cadre légal</b> : la directive <b>ePrivacy</b> (2009) impose un consentement préalable et actif (<b>opt-in</b>) pour les cookies non essentiels ; le <b>RGPD</b> (2018) a renforcé ce standard.</p>`,['cookies','fingerprinting']);
def(C,G,'fingerprinting','Fingerprinting','Identifier un appareil par ses caractéristiques techniques, sans rien stocker : indétectable et non supprimable.',`
<p>Au lieu de stocker un identifiant (cookie), le <b>fingerprinting</b> <b>déduit</b> un identifiant unique des caractéristiques de l'appareil et du navigateur : résolution d'écran, polices installées, version du navigateur, fuseau horaire, plugins… (device, browser, canvas fingerprinting).</p>
<p>Comme <b>rien n'est stocké</b> localement, l'utilisateur ne peut rien bloquer ni supprimer : technique particulièrement problématique pour la vie privée.</p>`,['cookies-tiers']);
def(C,G,'cache-web','Cache web (proxy)','Satisfaire les requêtes sans passer par le serveur d’origine ; à la fois client et serveur.',`
<p>Objectif : <b>satisfaire les requêtes du client sans passer par le serveur d'origine</b>. Le navigateur envoie ses requêtes au cache :</p>
<ul><li>objet en cache → le cache le renvoie directement ;</li><li>sinon → il le demande au serveur d'origine, le met en cache, puis le renvoie.</li></ul>
<p>Le cache est <b>serveur</b> pour le client et <b>client</b> pour le serveur d'origine.</p>
<h4>Utilité</h4><ul><li>Réduit le <b>temps de réponse</b> (le cache est plus proche)</li><li>Réduit le trafic sur le <b>lien d'accès</b> de l'institution</li><li>Réduit le trafic web global</li></ul>
<p><b>Expiration</b> : un serveur peut fixer une date d'expiration courte pour recevoir plus de requêtes directement : plus de charge, mais plus d'informations sur les utilisateurs.</p>
<div class="callout exam">« Quel est l'objectif d'un cache de contenu ? » → satisfaire les requêtes client sans passer par le serveur d'origine.</div>`,['http','cdn','dns-cache']);

G='E-mail';
def(C,G,'email','E-mail : architecture','3 éléments : agents utilisateurs, serveurs mail, SMTP.',`
<ul><li><b>Agent utilisateur</b> (user agent) : le lecteur de courrier (Outlook, Apple Mail, Gmail).</li><li><b>Serveurs mail</b> : chacun a des <b>boîtes mail</b> (messages reçus) et une <b>file de messages</b> à envoyer.</li><li><b>SMTP</b> : protocole entre serveurs mail pour envoyer les e-mails. Le serveur qui envoie est le <b>client SMTP</b>, celui qui reçoit le <b>serveur SMTP</b>.</li></ul>`,['smtp','imap','format-mail']);
def(C,G,'smtp','SMTP','Transfert fiable des e-mails sur TCP, port 25, directement entre serveur d’envoi et serveur de réception.',`
<p><b>SMTP</b> (RFC 5321) utilise <b>TCP</b>, <b>port 25</b>, pour transférer un e-mail de façon fiable, <b>directement</b> du serveur d'envoi au serveur de réception.</p>
<p>3 phases : <b>handshaking</b>, <b>transfert</b> des messages, <b>clôture</b>. Interaction commande/réponse comme HTTP : commandes en texte ASCII, réponses = code de statut + phrase.</p>
<h4>Alice envoie un e-mail à Bob</h4><ol><li>Alice écrit à bob@unil.ch avec son agent utilisateur ;</li><li>l'agent l'envoie à <b>son</b> serveur mail, qui le met dans sa file d'envoi ;</li><li>le client SMTP ouvre une connexion TCP avec le serveur mail de Bob ;</li><li>il envoie le message via cette connexion ;</li><li>le serveur de Bob le place dans la boîte de Bob ;</li><li>Bob le lit avec son agent (via IMAP ou HTTP).</li></ol>`,['email','imap','tcp']);
def(C,G,'format-mail','Format d’un e-mail','RFC 5322 : lignes d’en-tête (To, From, Subject), ligne vide, corps ASCII.',`
<p>SMTP est le protocole d'échange (comme HTTP) ; <b>RFC 5322</b> définit la syntaxe du message lui-même (comme HTML) : des <b>lignes d'en-tête</b> (To:, From:, Subject:), une <b>ligne vide</b>, puis le <b>corps</b> en caractères ASCII.</p>`,['smtp']);
def(C,G,'imap','Protocoles d’accès : IMAP et HTTP','SMTP envoie jusqu’au serveur du destinataire ; IMAP (ou HTTP pour un webmail) sert à récupérer.',`
<ul><li><b>SMTP</b> : envoi et stockage jusqu'au serveur du destinataire.</li><li><b>IMAP</b> (Internet Mail Access Protocol) : les messages restent sur le serveur ; IMAP permet de les récupérer, les effacer, gérer des dossiers.</li><li><b>HTTP</b> : Gmail, Hotmail offrent une interface web au-dessus de SMTP (envoi) et IMAP (récupération).</li></ul>`,['smtp','email']);

G='DNS';
def(C,G,'dns','DNS (Domain Name System)','Annuaire distribué qui traduit les noms d’hôtes en adresses IP ; protocole applicatif sur UDP, port 53.',`
<p>Les humains utilisent des <b>noms d'hôtes</b> (www.google.com), les machines des <b>adresses IP</b>. Le DNS est l'annuaire qui les relie.</p>
<ul><li>Une <b>base de données distribuée</b>, organisée en <b>hiérarchie</b> de serveurs DNS ;</li><li>un <b>protocole de la couche application</b> qui permet aux hôtes d'interroger cette base ;</li><li>il utilise <b>UDP</b>, <b>port 53</b>.</li></ul><div class="callout plus">En réalité, le DNS utilise aussi TCP (port 53) pour les réponses trop grandes et les transferts de zone entre serveurs. Pour le cours et l'examen, la réponse attendue est UDP.</div>
<div class="callout exam">Le DNS <b>traduit les noms d'hôte en adresses IP</b>. Il n'utilise pas TCP, n'est pas centralisé, n'est pas un protocole de la couche réseau, et peut utiliser des requêtes récursives.</div>`,['dns-services','dns-hierarchie','dns-resolution','udp']);
def(C,G,'dns-services','Services du DNS','Traduction nom → IP, alias d’hôtes, alias de serveurs mail, répartition de charge.',`
<ul><li><b>Traduction</b> nom d'hôte → adresse IP</li><li><b>Host aliasing</b> : un alias simple pour un nom canonique compliqué ; le DNS donne le nom canonique</li><li><b>Mail server aliasing</b> : même idée pour les serveurs mail</li><li><b>Distribution de charge</b> (load balancing) : serveurs web répliqués, plusieurs IP pour un même nom, distribuées en <b>round-robin</b> (tourniquet)</li></ul>`,['dns','dns-rr']);
def(C,G,'dns-hierarchie','Pourquoi un DNS distribué et hiérarchique ?','Un DNS centralisé serait un point de défaillance unique, trop chargé, trop loin, impossible à maintenir.',`
<h4>Problèmes d'un DNS centralisé</h4><ul><li><b>Single point of failure</b> : s'il tombe, tout Internet tombe</li><li><b>Volume de trafic</b> : impossible de gérer toutes les requêtes</li><li><b>Base distante</b> : loin de la plupart des clients → délai</li><li><b>Maintenance</b> : mises à jour trop fréquentes pour un seul serveur</li></ul>
<h4>La hiérarchie</h4><p><b>Racine</b> → <b>TLD</b> (.com, .org, .ch) → <b>autoritaires</b> (amazon.com, unil.ch). Pour www.amazon.com : le client demande à la racine le serveur .com, puis au serveur .com celui d'amazon.com, puis à celui-ci l'IP de www.amazon.com.</p>`,['dns-racine','dns-tld','dns-autoritaire','dns-local']);
def(C,G,'dns-racine','Serveurs racines','Donnent les adresses des serveurs TLD ; 13 serveurs logiques, ~2000 instances, gérés sous l’égide de l’ICANN.',`
<p>Les <b>root name servers</b> sont en haut de la hiérarchie : ils fournissent les <b>adresses IP des serveurs TLD</b>.</p><p><b>13 serveurs racines</b> logiques dans le monde, chacun répliqué (~2000 instances). L'<b>ICANN</b> gère le domaine racine. Grâce au cache, ils sont peu sollicités.</p>`,['dns-hierarchie','dns-tld','icann']);
def(C,G,'dns-tld','Serveurs TLD','Responsables des domaines de premier niveau (.com, .org, .ch…) ; donnent les adresses des serveurs autoritaires.',`
<p>Les serveurs <b>Top-Level Domain</b> gèrent les domaines de premier niveau : génériques (.com, .org, .net, .edu) et nationaux (.ch, .fr). Ils fournissent les <b>adresses IP des serveurs autoritaires</b>.</p>`,['dns-racine','dns-autoritaire']);
def(C,G,'dns-autoritaire','Serveur autoritaire','Serveur propre à une organisation, qui donne les IP de ses noms d’hôtes.',`
<p>L'<b>authoritative server</b> est celui de l'organisation (ex. dns.unil.ch) : il fournit les <b>adresses IP correspondant à ses noms d'hôtes</b>. Géré par l'organisation elle-même ou par un fournisseur. La plupart des universités et grandes entreprises gèrent le leur.</p><div class="callout exam">Vous possédez comparer.ch et voulez créer tech.comparer.ch : à qui demander l'autorisation ? <b>À personne</b> : le propriétaire du domaine gère lui-même ses sous-domaines sur son serveur autoritaire (corrigé 2023).</div>`,['dns-tld','dns-rr']);
def(C,G,'dns-local','Serveur DNS local et DNS public','Pas dans la hiérarchie : le serveur par défaut de l’ISP, qui relaie les requêtes et garde un cache.',`
<ul><li><b>Ne fait pas partie de la hiérarchie</b>. Chaque ISP en a un (default name server).</li><li>Les requêtes DNS d'un hôte vont <b>d'abord à son serveur local</b>, qui agit comme <b>proxy</b> et les transmet à la hiérarchie.</li><li>Il garde un <b>cache</b> des paires nom-IP récentes (qui peuvent être périmées).</li></ul>
<p><b>DNS publics</b> : Google 8.8.8.8, Cloudflare 1.1.1.1 : utiles pour contourner un DNS local lent, défaillant ou menteur.</p>`,['dns-resolution','dns-cache','dns-hijacking']);
def(C,G,'dns-resolution','Requête itérative vs récursive','Itérative : « je ne sais pas, demande à ce serveur ». Récursive : le serveur contacté va lui-même chercher la réponse.',`
<ul><li><b>Itérative</b> : le serveur contacté répond avec l'adresse du <b>prochain serveur à contacter</b>. Le serveur local fait lui-même racine → TLD → autoritaire.</li><li><b>Récursive</b> : le serveur contacté <b>contacte lui-même</b> le suivant dans la hiérarchie et renvoie la réponse finale. La charge remonte vers le haut de la hiérarchie.</li></ul>
<p>En pratique : la requête hôte → serveur local est récursive, et le serveur local procède en itératif (complément). Le schéma interactif du chapitre montre les deux.</p><div class="callout exam">Étapes d'une requête récursive (corrigé 2023) : navigateur → DNS local → racine → TLD → autoritaire, puis la réponse redescend autoritaire → TLD → racine → local → navigateur. Si un serveur a déjà la réponse à jour en cache, il la renvoie directement.</div>`,['dns-local','dns-hierarchie']);
def(C,G,'dns-cache','Cache DNS et TTL','Tout serveur DNS met en cache ce qu’il apprend, pour une durée TTL.',`
<p>Quand un serveur DNS apprend une correspondance nom ↔ IP, il la <b>met en cache</b>, retirée après une durée <b>TTL</b> (time to live).</p>
<p>Les adresses des serveurs TLD sont généralement en cache dans les serveurs locaux → les <b>serveurs racines sont peu sollicités</b>.</p>
<p>Exemple : apple.unil.ch demande rts.ch à dns.unil.ch ; ensuite kiwi.unil.ch demande aussi rts.ch → dns.unil.ch répond <b>directement</b>, sans contacter d'autre serveur.</p>`,['dns-local','cache-web']);
def(C,G,'dns-rr','Resource records (A, CNAME, NS, MX)','La base DNS stocke des enregistrements (name, value, type, ttl).',`
<div class="tablewrap"><table><tr><th>Type</th><th>name</th><th>value</th></tr>
<tr><td><b>A</b></td><td>nom d'hôte</td><td>adresse IP</td></tr>
<tr><td><b>CNAME</b></td><td>alias</td><td>nom canonique (réel)</td></tr>
<tr><td><b>NS</b></td><td>domaine</td><td>nom d'hôte du serveur autoritaire du domaine</td></tr>
<tr><td><b>MX</b></td><td>alias du serveur mail</td><td>nom canonique du serveur mail</td></tr></table></div>`,['dns','dns-services']);
def(C,G,'dns-hijacking','DNS hijacking (DNS menteur)','Altérer volontairement les réponses DNS, typiquement pour bloquer des sites.',`
<p>Le <b>DNS hijacking</b> manipule l'espace des noms : altération délibérée des informations DNS avant leur transmission au client (<b>DNS menteur</b>), au niveau des serveurs des ISP ou des serveurs ouverts.</p>
<p>Exemple en France : les autorités ont contraint les ISP à bloquer thepiratebay.org en renvoyant <code>127.0.0.1</code> (localhost) au lieu de la vraie IP. Question posée : est-ce une entrave à la <b>neutralité du net</b> ?</p>`,['dns-local','neutralite']);

G='Vidéo et CDN';
def(C,G,'streaming','Streaming vidéo','65-80 % du trafic mondial ; un seul data center géant serait une mauvaise solution.',`
<p>Le streaming vidéo représente <b>65 à 80 % du trafic</b> mondial. Défis : haut débit (plusieurs Mbps) et des millions d'utilisateurs simultanés.</p>
<p><b>Solution naïve</b> : un seul data center massif. Problèmes :</p><ul><li><b>single point of failure</b> ;</li><li>clients lointains : beaucoup de liens et d'ISP, risque d'un lien trop lent ;</li><li>vidéos populaires envoyées des milliers de fois : <b>gâchis de bande passante</b> et transit payé plusieurs fois.</li></ul>`,['cdn']);
def(C,G,'cdn','CDN (Content Distribution Network)','Stocker des copies du contenu dans des serveurs distribués : enter deep ou bring home.',`
<p>Un <b>CDN</b> stocke des <b>copies du contenu</b> dans de nombreux nœuds géographiquement distribués. L'abonné est dirigé vers la <b>copie la plus proche</b> (ou une autre si le chemin est congestionné).</p>
<div class="tablewrap"><table><tr><th>Enter deep</th><th>Bring home</th></tr>
<tr><td>Serveurs CDN <b>dans les réseaux d'accès</b> des ISP, très proches des utilisateurs (Akamai, Netflix Open Connect)</td><td><b>Quelques grands clusters</b> proches mais hors des réseaux d'accès, typiquement aux <b>IXP</b> (Netflix, Cloudflare)</td></tr>
<tr><td>+ délai faible, débit élevé<br>− très distribué : gestion et maintenance difficiles</td><td>+ moins de maintenance<br>− potentiellement plus de délai, débit plus faible</td></tr></table></div>`,['streaming','ixp','cache-web','content-provider']);

/* ================= 3. TRANSPORT ================= */
C='transport'; G='Rôle de la couche transport';
def(C,G,'transport-role','Rôle de la couche transport','Communication logique entre processus ; l’expéditeur découpe en segments, le destinataire réassemble.',`
<p>La couche transport fournit une <b>communication logique entre des processus</b> applicatifs sur des hôtes différents. Elle n'agit qu'<b>aux extrémités</b> (terminaux).</p>
<ul><li><b>Expéditeur</b> : reçoit un message de l'application, remplit les champs d'en-tête, crée le <b>segment</b>, le passe à la couche réseau.</li><li><b>Destinataire</b> : reçoit le segment de la couche réseau, vérifie l'en-tête, extrait le message et le <b>démultiplexe</b> vers la bonne socket.</li></ul>
<p>Deux protocoles : <b>TCP</b> et <b>UDP</b>. Services <b>non disponibles</b> : garantie de délai et de bande passante.</p>`,['transport-vs-reseau','multiplexing','tcp-vs-udp']);
def(C,G,'transport-vs-reseau','Transport vs réseau (analogie des maisons)','Réseau : entre hôtes. Transport : entre processus.',`
<p>12 enfants dans la maison d'Ann écrivent aux 12 enfants de la maison de Bill :</p>
<ul><li><b>hôtes</b> = maisons ; <b>processus</b> = enfants ; <b>messages</b> = lettres dans des enveloppes ;</li><li><b>protocole de transport</b> = Ann et Bill, qui collectent et distribuent le courrier à leurs frères et sœurs ;</li><li><b>protocole réseau</b> = le service postal.</li></ul>
<p>La couche <b>réseau</b> = communication logique entre <b>hôtes</b> ; la couche <b>transport</b> = entre <b>processus</b>. Le transport s'appuie sur les services du réseau et les améliore.</p>`,['transport-role','reseau-services']);
def(C,G,'multiplexing','Multiplexing / demultiplexing','L’expéditeur rassemble les données de plusieurs sockets ; le destinataire livre chaque segment à la bonne socket grâce aux ports.',`
<ul><li><b>Multiplexing</b> (expéditeur) : gérer les données venant de <b>plusieurs sockets</b> et ajouter l'en-tête transport (ports).</li><li><b>Demultiplexing</b> (destinataire) : utiliser l'en-tête pour <b>livrer chaque segment reçu à la bonne socket</b>.</li></ul>
<p>Comment ? Chaque datagramme IP porte des <b>adresses IP</b> source et destination ; chaque segment porte des <b>numéros de port</b> source et destination. L'hôte utilise <b>IP + ports</b> pour choisir la socket.</p>
<div class="callout exam">« Expliquez en quoi consistent le multiplexing et le demultiplexing. » (examen 2024, 2 points)</div>`,['socket','adressage-processus','udp-segment']);
def(C,G,'tcp-vs-udp','TCP vs UDP','TCP : fiable, ordonné, connexion, flow et congestion control. UDP : best effort, sans connexion.',`
<div class="tablewrap"><table><tr><th></th><th>TCP</th><th>UDP</th></tr>
<tr><td>Fiabilité</td><td>Fiable, livraison <b>dans l'ordre</b></td><td>Non fiable, ordre non garanti (<b>best effort</b>)</td></tr>
<tr><td>Connexion</td><td>Orienté connexion (3-way handshake)</td><td>Sans connexion</td></tr>
<tr><td>Flow control</td><td>Oui (rwnd)</td><td>Non</td></tr>
<tr><td>Congestion control</td><td>Oui (cwnd, AIMD)</td><td>Non</td></tr>
<tr><td>En-tête</td><td>20 octets minimum (complément)</td><td>8 octets (4 champs de 16 bits)</td></tr>
<tr><td>Usages</td><td>Web, e-mail, fichiers</td><td>DNS, SNMP, multimédia, HTTP/3</td></tr></table></div>`,['tcp','udp']);

G='UDP';
def(C,G,'udp','UDP (User Datagram Protocol)','Protocole minimaliste « best effort » : pas de connexion, pas de contrôle, juste ports + checksum.',`
<p>UDP (RFC 768) est le protocole de transport minimaliste. Ses segments peuvent être <b>perdus</b> ou <b>livrés dans le désordre</b> : « send and hope for the best ».</p>
<ul><li><b>Sans connexion</b> : pas de handshake, chaque segment est traité indépendamment.</li><li>À part le <b>multiplexage</b> et la <b>vérification d'erreurs</b> (checksum), UDP n'ajoute rien à IP.</li></ul>
<h4>Pourquoi UDP ?</h4><ul><li>Pas d'établissement de connexion → <b>pas de délai d'un RTT</b></li><li>Simple : <b>pas d'état</b> de connexion</li><li>Petit en-tête</li><li><b>Pas de contrôle de congestion</b> : il peut aller aussi vite que voulu et fonctionner malgré la congestion</li></ul>
<h4>Utilisé par</h4><p>Multimédia (VoIP, visio, streaming : tolérant aux pertes, sensible au débit), <b>DNS</b>, <b>SNMP</b>, <b>HTTP/3 (QUIC)</b>. Si on veut de la fiabilité sur UDP, on ajoute contrôle d'erreurs et de congestion <b>dans la couche application</b>.</p>
<div class="callout exam">UDP = « un protocole de transport minimaliste basé sur le best effort ». Il <b>utilise</b> une checksum.</div>`,['udp-segment','checksum','quic','tcp-vs-udp']);
def(C,G,'udp-segment','Segment UDP','4 champs de 16 bits : port source, port destination, longueur, checksum ; puis les données.',`
<p>En-tête de <b>8 octets</b> : port source, port destination, <b>length</b> (longueur du segment en octets, en-tête inclus), <b>checksum</b>. Puis le payload (message applicatif).</p><p>Voir le schéma cliquable dans ce chapitre.</p>`,['udp','checksum']);
def(C,G,'checksum','Checksum UDP','Détection d’erreurs : somme en complément à 1 des mots de 16 bits ; protection assez faible.',`
<p>Objectif : <b>détecter</b> les erreurs (bits inversés) dans le segment transmis. Pas de correction. Optionnelle en IPv4, obligatoire en IPv6.</p>
<ul><li><b>Expéditeur</b> : traite le segment comme une suite de mots de 16 bits, les additionne (une retenue qui dépasse est <b>réinjectée</b> : wraparound), puis prend le <b>complément à 1</b> ; il place le résultat dans le champ checksum.</li><li><b>Destinataire</b> : recalcule la checksum et compare. Différente → <b>erreur détectée</b>. Égale → pas d'erreur détectée (mais il peut quand même y en avoir).</li></ul>
<p><b>Protection faible</b> : si des bits changent de façon à se compenser (ex. un 0→1 et un 1→0 dans la même colonne de deux mots), la somme ne change pas.</p>
<div class="callout exam">« Quelle est la fonction de la checksum UDP et qui est chargé de son calcul ? » → détection d'erreurs ; calculée par l'expéditeur, recalculée et vérifiée par le destinataire.</div>`,['udp','rdt2']);
def(C,G,'quic','HTTP/3 et QUIC','HTTP/3 tourne sur QUIC, qui intègre TLS et la fiabilité au-dessus d’UDP.',`
<p><b>HTTP/3</b> n'utilise pas TCP : il passe par <b>QUIC</b>, un protocole construit <b>au-dessus d'UDP</b>, qui ajoute en couche applicative la fiabilité, le contrôle de congestion et intègre <b>TLS</b>.</p>
<p>Comparaison : HTTP/1.0 sur TCP ; HTTP/2 + TLS sur TCP ; HTTP/3 sur QUIC (avec TLS) sur UDP.</p>`,['udp','tls','http']);

G='Transfert de données fiable (rdt)';
def(C,G,'rdt','Principes du transfert de données fiable','Offrir l’abstraction d’un canal fiable au-dessus d’un canal non fiable.',`
<p>L'application voit un <b>canal fiable</b> ; en réalité, le transport utilise un <b>canal non fiable</b> (le réseau). La complexité du protocole rdt dépend du canal : perte ? corruption ? réordonnancement ?</p>
<p>Difficulté : l'expéditeur et le destinataire <b>ne connaissent pas l'état de l'autre</b> (ex. le message a-t-il été reçu ?) → ils doivent se le communiquer <b>par messages</b>.</p>
<p>On construit le protocole par étapes (transfert unidirectionnel, contrôle dans les deux sens) :</p>
<div class="tablewrap"><table><tr><th>Version</th><th>Canal</th><th>Ajout</th></tr>
<tr><td>rdt1.0</td><td>parfaitement fiable</td><td>rien à faire</td></tr>
<tr><td>rdt2.0</td><td>erreurs de bits</td><td>checksum + ACK/NAK + retransmission (stop-and-wait)</td></tr>
<tr><td>rdt2.1</td><td>+ ACK/NAK corrompus</td><td>numéros de séquence</td></tr>
<tr><td>rdt2.2</td><td>idem</td><td>ACK seulement (ACK dupliqué = NAK) — <b>approche de TCP</b></td></tr>
<tr><td>rdt3.0</td><td>erreurs <b>et pertes</b></td><td>timer et retransmission sur timeout</td></tr></table></div>
<div class="callout exam">Éléments du transfert fiable : <b>checksum, sequence numbers, ACKs, retransmissions, timer</b> (pas de chiffrement).</div>`,['rdt1','rdt2','rdt21','rdt22','rdt3']);
def(C,G,'rdt1','rdt1.0 : canal fiable','Aucune perte ni corruption : l’expéditeur envoie, le destinataire reçoit, pas de feedback.',`
<p>Cas le plus simple : canal <b>parfaitement fiable</b> (pas de perte, de corruption, de duplication, de réordonnancement). L'expéditeur envoie, les données arrivent ; <b>pas besoin de feedback</b>.</p>`,['rdt','rdt2']);
def(C,G,'rdt2','rdt2.0 : erreurs de bits','Détection par checksum ; le destinataire répond ACK ou NAK ; protocole stop-and-wait.',`
<p>Le canal peut <b>inverser des bits</b> (composants physiques).</p><ul><li><b>Détection</b> : checksum.</li><li><b>ACK</b> (accusé de réception) : « reçu correctement ».</li><li><b>NAK</b> : « reçu avec des erreurs » → l'expéditeur <b>retransmet</b>.</li><li><b>Stop-and-wait</b> : l'expéditeur envoie un paquet puis attend la réponse.</li></ul>
<p>Comme dans une conversation : « Pardon, tu peux répéter ? »</p>`,['rdt21','checksum']);
def(C,G,'rdt21','rdt2.1 : numéros de séquence','Et si l’ACK/NAK est corrompu ? On numérote les paquets pour détecter les doublons.',`
<p><b>Problème de rdt2.0</b> : si l'ACK/NAK est <b>corrompu</b>, l'expéditeur ne sait pas ce qui s'est passé. Retransmettre risque de créer des <b>doublons</b>.</p>
<p><b>Solution</b> : ajouter un <b>numéro de séquence</b> à chaque paquet. Le destinataire vérifie le numéro pour savoir si c'est un nouveau paquet ou une retransmission (à jeter).</p>`,['rdt2','rdt22','seq-ack']);
def(C,G,'rdt22','rdt2.2 : sans NAK','Au lieu d’un NAK, on renvoie un ACK pour le dernier paquet bien reçu. TCP fait ainsi.',`
<p>Même fonctionnalité que rdt2.1, avec <b>uniquement des ACK</b> : au lieu d'un NAK, le destinataire envoie un ACK pour le <b>dernier paquet bien reçu</b>, avec son numéro de séquence.</p>
<p>Un <b>ACK dupliqué</b> (2 ACK pour le même paquet) signifie que le paquet suivant n'a pas été bien reçu → l'expéditeur renvoie le paquet courant. <b>TCP utilise cette approche</b>.</p>`,['rdt21','fast-retransmit']);
def(C,G,'rdt3','rdt3.0 : erreurs et pertes','L’expéditeur attend l’ACK pendant un certain temps (timer) et retransmet au timeout.',`
<p>Le canal peut aussi <b>perdre</b> des paquets (données ou ACK). Comment détecter une perte et y remédier ?</p>
<p>Approche : l'expéditeur attend l'ACK pendant un <b>temps raisonnable</b> (un <b>timer</b>, compte à rebours) et <b>retransmet</b> s'il ne l'a pas reçu.</p>
<p>Si le paquet ou l'ACK était juste <b>retardé</b>, la retransmission crée un doublon, mais les <b>numéros de séquence</b> le gèrent.</p>`,['rdt22','rtt-timeout']);

G='TCP : fonctionnement';
def(C,G,'tcp','TCP (Transmission Control Protocol)','Fiable et ordonné, orienté connexion, full-duplex, point à point, avec flow et congestion control.',`
<ul><li><b>Fiable</b>, segments livrés <b>dans l'ordre</b> (flux d'octets)</li><li><b>Orienté connexion</b> : handshake avant de communiquer</li><li><b>Full-duplex</b> : données de A vers B et de B vers A sur la même connexion</li><li><b>Point-to-point</b> : toujours un seul expéditeur et un seul destinataire</li><li><b>Flow control</b> : l'expéditeur ne submerge pas le destinataire</li><li><b>Congestion control</b> : l'expéditeur ne sature pas le réseau</li></ul>`,['tcp-segment','seq-ack','flow-control','congestion','handshake']);
def(C,G,'tcp-segment','Segment TCP','Ports, numéro de séquence, numéro d’ACK, flags (SYN, ACK, FIN, RST, C/E), rwnd, checksum, options.',`
<ul><li><b>Ports</b> source et destination (16 bits chacun)</li><li><b>Sequence number</b> : numéro du 1er octet du segment dans le flux (on compte des <b>octets</b>, pas des segments)</li><li><b>Acknowledgement number</b> : numéro du prochain octet attendu</li><li><b>Header length</b></li><li><b>Flags</b> : C, E (notification de congestion), <b>A</b> (c'est un ACK), <b>R</b>ST, <b>S</b>YN, <b>F</b>IN (gestion de la connexion)</li><li><b>Receive window (rwnd)</b> : flow control, nombre d'octets que le destinataire accepte</li><li><b>Checksum</b>, pointeur urgent, <b>options</b>, puis les données</li></ul>
<div class="callout exam">« Listez 4 éléments que l'on peut trouver dans un en-tête TCP. » (examen 2024)</div>`,['seq-ack','flow-control','handshake']);
def(C,G,'seq-ack','Numéros de séquence et d’ACK','Seq = numéro du premier octet du segment ; ACK = numéro du prochain octet attendu (ACK cumulatif).',`
<ul><li><b>Sequence number</b> : numéro, dans le flux d'octets, du <b>premier octet</b> du segment.</li><li><b>Acknowledgement number</b> : numéro de séquence du <b>prochain octet attendu</b> de l'autre côté. L'ACK est <b>cumulatif</b> : ACK=120 confirme tout jusqu'à l'octet 119.</li></ul>
<p>Exemple (echo de « C ») : A envoie <code>Seq=42, ACK=79, data='C'</code> ; B répond <code>Seq=79, ACK=43, data='C'</code> ; A confirme <code>Seq=43, ACK=80</code>.</p>
<p>Segments reçus hors ordre : TCP ne précise pas quoi en faire, c'est un choix d'implémentation.</p>`,['tcp-segment','tcp-retransmission']);
def(C,G,'rtt-timeout','RTT et timeout','EstimatedRTT = moyenne mobile exponentielle ; TimeoutInterval = EstimatedRTT + 4·DevRTT.',`
<p>Le timeout doit être <b>plus long que le RTT</b>, mais le RTT varie. Trop court → retransmissions inutiles ; trop long → réaction lente aux pertes.</p>
<p><b>SampleRTT</b> = temps entre l'envoi d'un segment et son ACK. Il varie, donc on le lisse :</p>
<span class="formula">EstimatedRTT = (1−α)·EstimatedRTT + α·SampleRTT   (α = 0,125)</span>
<p>(moyenne mobile exponentielle : l'influence des anciennes mesures décroît exponentiellement). Puis une marge de sécurité proportionnelle à la variabilité :</p>
<span class="formula">DevRTT = (1−β)·DevRTT + β·|SampleRTT − EstimatedRTT|   (β = 0,25)</span>
<span class="formula">TimeoutInterval = EstimatedRTT + 4·DevRTT</span>`,['rdt3','tcp-sender']);
def(C,G,'tcp-sender','Événements de l’expéditeur TCP','Données de l’application, timeout, ACK reçu : un seul timer, pour le plus vieux segment non acquitté.',`
<ol><li><b>Données reçues de l'application</b> : créer un segment avec un numéro de séquence ; démarrer le timer s'il ne tourne pas déjà (le timer concerne le <b>plus vieux segment non acquitté</b>, durée TimeoutInterval).</li><li><b>Timeout</b> : retransmettre le segment qui l'a causé, redémarrer le timer.</li><li><b>ACK reçu</b> : s'il acquitte des segments pas encore acquittés, mettre à jour, et redémarrer le timer s'il reste des segments en attente.</li></ol>`,['rtt-timeout','tcp-retransmission']);
def(C,G,'tcp-retransmission','Scénarios de retransmission','ACK perdu, timeout prématuré, ACK cumulatif qui couvre un ACK perdu.',`
<ul><li><b>ACK perdu</b> : A envoie Seq=92 (8 octets), l'ACK=100 est perdu → timeout → A retransmet Seq=92 ; B renvoie ACK=100.</li><li><b>Timeout prématuré</b> : A envoie 92 et 100 ; les ACK arrivent trop tard → A retransmet 92 ; B répond ACK=120 (cumulatif) et A n'a pas à renvoyer 100.</li><li><b>ACK cumulatif</b> : ACK=100 perdu, mais ACK=120 arrive avant le timeout → il couvre l'ACK perdu, rien à retransmettre.</li></ul>`,['seq-ack','fast-retransmit']);
def(C,G,'fast-retransmit','Fast retransmit','3 ACK dupliqués → retransmettre le segment manquant sans attendre le timeout.',`
<p>Si l'expéditeur reçoit <b>3 ACK supplémentaires pour les mêmes données</b> (« triple duplicate ACKs »), il renvoie le segment non acquitté de plus petit numéro <b>sans attendre le timeout</b>.</p>
<p>Logique : 3 ACK dupliqués = 3 segments sont arrivés <b>après</b> un segment manquant → ce segment est probablement perdu.</p>`,['rdt22','tahoe-reno']);

G='TCP : flow control et connexion';
def(C,G,'flow-control','Flow control (contrôle de flux)','Le destinataire annonce l’espace libre de son buffer (rwnd) ; l’expéditeur ne dépasse pas cette valeur.',`
<p>Problème : la couche réseau peut livrer des données <b>plus vite</b> que l'application ne les retire du buffer de la socket.</p>
<p class="callout"><b>Flow control</b> : le <b>destinataire contrôle l'expéditeur</b>, pour que celui-ci ne fasse pas déborder le buffer du destinataire en envoyant trop, trop vite.</p>
<ul><li>Le destinataire annonce l'espace libre de son buffer dans le champ <b>rwnd</b> de l'en-tête TCP (taille totale RcvBuffer fixée par les options de la socket).</li><li>L'expéditeur limite ses données <b>non acquittées</b> à rwnd → le buffer ne déborde jamais.</li></ul>`,['congestion','tcp-segment']);
def(C,G,'handshake','3-way handshake','SYN (seq=x) → SYNACK (seq=y, ack=x+1) → ACK (ack=y+1).',`
<p>Avant d'échanger des données, client et serveur « se serrent la main » : ils s'accordent pour établir la connexion et sur ses paramètres (numéros de séquence initiaux, taille des buffers).</p>
<ol><li><b>SYN</b> : le client choisit un numéro initial x et envoie <code>SYN=1, Seq=x</code> (état SYN SENT).</li><li><b>SYNACK</b> : le serveur choisit y et répond <code>SYN=1, Seq=y, ACK=1, ACKnum=x+1</code> (état SYN RCVD).</li><li><b>ACK</b> : le client répond <code>ACK=1, ACKnum=y+1</code> (peut déjà contenir des données). Les deux passent à ESTAB.</li></ol>
<p>Analogie de l'escalade : « Tu m'assures ? » – « Je t'assure. » – « Je grimpe. »</p>`,['tcp-fin','seq-ack']);
def(C,G,'tcp-fin','Fermeture d’une connexion TCP','Chaque côté envoie un FIN et répond aux FIN par un ACK.',`
<p>Client et serveur ferment <b>chacun de leur côté</b> :</p><ul><li>envoi d'un segment avec <b>FIN = 1</b> ;</li><li>réponse à un FIN reçu par un <b>ACK</b> (qui peut être combiné avec son propre FIN) ;</li><li>les échanges de FIN peuvent être simultanés.</li></ul>`,['handshake','truncation']);

G='TCP : congestion control';
def(C,G,'congestion','Congestion','Trop de sources envoient trop de données trop vite pour le réseau : longs délais et pertes.',`
<p>Congestion = <b>trop de sources envoient trop de données trop rapidement</b> pour que le réseau puisse les traiter. Manifestations :</p><ul><li><b>longs délais</b> (files d'attente dans les routeurs) ;</li><li><b>pertes de paquets</b> (débordement des buffers).</li></ul>
<div class="tablewrap"><table><tr><th>Flow control</th><th>Congestion control</th></tr><tr><td>1 expéditeur trop rapide pour <b>1 destinataire</b></td><td>Trop d'expéditeurs pour <b>le réseau</b></td></tr><tr><td>Variable rwnd (fixée par le destinataire)</td><td>Variable cwnd (estimée par l'expéditeur)</td></tr></table></div>
<div class="callout exam">« À quoi sert le contrôle de congestion ? » → à ne pas saturer le <b>réseau entier</b>. Ne pas saturer le buffer du destinataire = flow control.</div>`,['congestion-approches','aimd','flow-control']);
def(C,G,'congestion-approches','End-to-end vs network-assisted','TCP déduit la congestion des pertes et des délais ; sinon, les routeurs peuvent la signaler (ECN).',`
<ul><li><b>End-to-end</b> : <b>pas de feedback explicite</b> du réseau ; la congestion est <b>déduite</b> des délais et pertes observés. C'est l'approche de <b>TCP</b>.</li><li><b>Network-assisted</b> : les <b>routeurs</b> donnent un feedback direct aux hôtes (niveau de congestion, voire débit à utiliser). Protocoles ECN, DCTCP, L4S (bits C et E de l'en-tête TCP).</li></ul>`,['congestion','aimd']);
def(C,G,'aimd','AIMD','Additive Increase (+1 MSS par RTT), Multiplicative Decrease (÷2 à chaque perte) : dents de scie.',`
<p>Idée : augmenter la vitesse d'envoi jusqu'à une perte, puis la diminuer.</p>
<ul><li><b>Additive Increase</b> : +<b>1 MSS</b> (taille max de segment) à chaque RTT jusqu'à une perte.</li><li><b>Multiplicative Decrease</b> : <b>÷2</b> à chaque perte.</li></ul>
<p>Résultat : un comportement en <b>dents de scie</b> qui <b>sonde</b> la bande passante disponible. Pourquoi AIMD ? Algorithme <b>distribué et asynchrone</b> qui a prouvé sa capacité à réduire la congestion du réseau entier et sa <b>stabilité</b>.</p>`,['cwnd','slow-start','tahoe-reno']);
def(C,G,'cwnd','Fenêtre de congestion (cwnd)','L’expéditeur limite ses octets en vol : LastByteSent − LastByteAcked ≤ cwnd.',`
<span class="formula">LastByteSent − LastByteAcked ≤ cwnd</span>
<p><b>cwnd</b> est ajustée dynamiquement selon la congestion perçue. Débit approximatif ≈ cwnd / RTT octets/s. (En pratique la fenêtre effective est min(cwnd, rwnd).)</p>`,['aimd','flow-control']);
def(C,G,'slow-start','Slow start','Au début, cwnd = 1 MSS puis double à chaque RTT (+1 MSS par ACK) : croissance exponentielle.',`
<ul><li>Au début de la connexion : <b>cwnd = 1 MSS</b> (en pratique 10 MSS).</li><li><b>Double à chaque RTT</b> (concrètement : +1 MSS pour chaque ACK reçu).</li><li>Le débit initial est lent mais <b>augmente exponentiellement</b> jusqu'à la première perte ou jusqu'à ssthresh.</li></ul>`,['ssthresh','aimd']);
def(C,G,'ssthresh','ssthresh et congestion avoidance','Quand cwnd atteint ssthresh, on passe de l’exponentiel au linéaire. À la perte, ssthresh = cwnd/2.',`
<p>Quand la croissance exponentielle doit-elle devenir linéaire ? Quand cwnd atteint <b>la moitié de sa valeur avant la dernière perte</b>.</p>
<p>Implémentation : variable <b>ssthresh</b>. En cas de perte, <b>ssthresh = cwnd/2</b> (valeur juste avant la perte). Au-delà de ssthresh : <b>congestion avoidance</b>, +1 MSS par RTT (additive increase).</p>`,['slow-start','tahoe-reno']);
def(C,G,'tahoe-reno','TCP Tahoe vs TCP Reno','Timeout : cwnd = 1 MSS pour les deux. 3 ACK dupliqués : Tahoe → 1 MSS, Reno → moitié.',`
<div class="tablewrap"><table><tr><th>Événement</th><th>TCP Tahoe</th><th>TCP Reno</th></tr>
<tr><td><b>Timeout</b></td><td>cwnd = 1 MSS, slow start</td><td>cwnd = 1 MSS, slow start</td></tr>
<tr><td><b>3 ACK dupliqués</b></td><td>cwnd = 1 MSS, slow start</td><td>cwnd <b>÷ 2</b> (= ssthresh), puis croissance linéaire (fast recovery)</td></tr></table></div>
<p>Dans les deux cas, ssthresh = cwnd/2 au moment de la perte. Reno est moins brutal car 3 ACK dupliqués montrent que le réseau livre encore des segments.</p><div class="callout plus">Le livre de Kurose &amp; Ross précise qu'en Reno, cwnd = ssthresh + 3 MSS (fast recovery). Les slides du cours simplifient à « réduite de moitié » : utilisez la version des slides à l'examen.</div>
<div class="callout exam">Exercice type : compléter l'évolution de cwnd RTT par RTT avec slow start, puis après une perte, en Reno et en Tahoe.</div>`,['ssthresh','fast-retransmit','aimd']);

/* ================= 4. RÉSEAU ================= */
C='reseau'; G='Fonctions et routeurs';
def(C,G,'reseau-services','Services de la couche réseau','Transporter un segment d’hôte à hôte ; présente dans chaque hôte et chaque routeur.',`
<ul><li><b>Expéditeur</b> : encapsule le segment dans un <b>datagramme</b> et le passe à la couche liaison.</li><li><b>Destinataire</b> : extrait le segment et le livre à la couche transport.</li><li>Les protocoles réseau sont présents dans <b>chaque appareil</b> : hôtes <b>et routeurs</b>.</li><li>Les <b>routeurs</b> examinent l'en-tête de chaque datagramme et le transmettent d'un port d'entrée à un port de sortie, le long du chemin.</li></ul>
<p>Deux fonctions clés : <b>forwarding</b> et <b>routing</b>.</p>`,['forwarding-routing','ip-datagramme','routeur']);
def(C,G,'routeur-archi','Architecture d’un routeur','Ports d’entrée, switching fabric, ports de sortie, processeur de routage.',`
<ul><li><b>Ports d'entrée</b> : terminaison de ligne (physique), protocole de liaison (ex. Ethernet), puis <b>recherche</b> dans la table de transfert et file d'attente.</li><li><b>Switching fabric</b> : relie les ports d'entrée aux ports de sortie.</li><li><b>Ports de sortie</b> : file d'attente (buffer), scheduling, liaison, ligne.</li><li><b>Processeur de routage</b> : exécute les protocoles de routage et calcule la table de transfert (plan de contrôle).</li></ul>
<p>Les ports et la fabric font le <b>forwarding</b> (plan de données, très rapide) ; le processeur fait le <b>routing</b>.</p>`,['port-entree','queuing','scheduling','lpm']);
def(C,G,'port-entree','Port d’entrée (decentralized switching)','Avec l’en-tête, chercher le port de sortie dans la table de transfert stockée dans le port.',`
<p>Couche physique (réception des bits) → couche liaison (ex. Ethernet) → <b>lookup</b> : en utilisant les valeurs de l'en-tête, chercher le port de sortie dans la <b>forwarding table</b> stockée dans la mémoire du port d'entrée (<b>decentralized switching</b>).</p>
<p><b>Input port queuing</b> : si les datagrammes arrivent plus vite que la switching fabric ne peut les transférer.</p>`,['lpm','queuing']);
def(C,G,'lpm','Longest prefix matching','Choisir l’entrée de la table dont le préfixe correspondant à l’adresse de destination est le plus long.',`
<p>La table de transfert associe des <b>plages d'adresses</b> (préfixes) à des interfaces de sortie.</p>
<p class="callout">Pour une adresse de destination, on utilise le <b>préfixe le plus long</b> qui correspond à cette adresse.</p>
<p>Exemple : <code>11001000 00010111 00010***</code> → 0, <code>11001000 00010111 00011000</code> → 1, <code>11001000 00010111 00011***</code> → 2, sinon → 3. L'adresse <code>…00011000 10101010</code> correspond aux entrées 1 et 2 ; la 1 (24 bits) est plus longue que la 2 (21 bits) → <b>interface 1</b>.</p>`,['sous-reseau','forwarding-routing']);
def(C,G,'queuing','Files d’attente (entrée et sortie)','Fabric plus lente que les entrées → file en entrée ; fabric plus rapide que le lien → file en sortie.',`
<ul><li><b>En entrée</b> : si la switch fabric est plus lente que les ports d'entrée → délai et <b>perte par input buffer overflow</b>.</li><li><b>En sortie</b> : si les datagrammes arrivent de la fabric plus vite que le débit du lien → délai et <b>perte par output buffer overflow</b>.</li></ul>
<p>En sortie, il faut une <b>discipline de scheduling</b> (quel datagramme envoyer) et une <b>drop policy</b> (lequel jeter si le buffer est plein).</p>`,['scheduling','file-perte']);
def(C,G,'scheduling','Packet scheduling','FIFO, priorité, round robin, weighted fair queuing (WFQ).',`
<ul><li><b>FIFO</b> (FCFS) : dans l'ordre d'arrivée.</li><li><b>Priority</b> : trafic classé par priorité (selon n'importe quel champ d'en-tête) ; on vide d'abord la file prioritaire (ex. VoIP avant e-mail).</li><li><b>Round robin</b> : trafic classé, on <b>alterne</b> entre les classes.</li><li><b>Weighted fair queuing (WFQ)</b> : round robin généralisé ; chaque classe i a un poids w<sub>i</sub> et reçoit un service <b>proportionnel</b> à ce poids.</li></ul>`,['queuing','neutralite']);
def(C,G,'neutralite','Neutralité du net','Ne pas bloquer, ralentir ou prioriser contre paiement selon le contenu ; cadre légal variable selon les pays.',`
<p>La neutralité du net concerne des <b>mécanismes techniques</b> (scheduling, gestion des buffers) et des <b>principes économiques et sociaux</b> (liberté d'expression, innovation, concurrence), protégés par un <b>cadre légal</b> qui varie selon les pays.</p>
<h4>Règles américaines de 2015</h4><ul><li><b>No blocking</b> : pas de blocage de contenus légaux</li><li><b>No throttling</b> : pas de ralentissement selon le contenu, l'application ou le service</li><li><b>No paid prioritization</b> : pas de priorisation payante</li></ul>
<p>Il n'y a plus de règles fédérales aujourd'hui (seulement certains États : Californie, Colorado). En Suisse : voir l'OFCOM.</p><div class="callout plus">Historique : règles adoptées en 2015, abrogées en 2017, rétablies par la FCC en 2024 puis annulées par une cour d'appel fédérale en janvier 2025.</div>`,['scheduling','dns-hijacking']);

G='IP : datagrammes et adresses';
def(C,G,'ip-datagramme','Datagramme IPv4','En-tête : version, longueur, TTL, protocole supérieur, checksum, adresses source et destination…',`
<ul><li><b>Version</b>, <b>header length</b>, <b>type of service</b>, <b>longueur totale</b> (max 64 Ko, typiquement ≤ 1500 octets)</li><li><b>Identifiant 16 bits</b>, <b>flags</b>, <b>fragment offset</b> (fragmentation et réassemblage)</li><li><b>TTL</b> (time to live) : nombre de sauts restants, <b>décrémenté à chaque routeur</b> ; à 0, le paquet est jeté</li><li><b>Upper layer</b> : protocole de la couche supérieure (TCP ou UDP)</li><li><b>Header checksum</b></li><li><b>Adresse IP source</b> et <b>destination</b> (32 bits chacune), options, puis le payload (segment TCP/UDP)</li></ul>
<p>La couche réseau d'Internet comprend : <b>IP</b> (format, adressage, conventions), les <b>protocoles de routage</b> (OSPF, BGP) et <b>ICMP</b>.</p>`,['adresse-ip','icmp','ipv6']);
def(C,G,'icmp','ICMP','Protocole de signalisation des erreurs et des routeurs, utilisé par traceroute.',`
<p><b>ICMP</b> fait partie de la couche réseau : il sert au <b>signalement d'erreurs</b> et à la « signalisation » des routeurs (ex. TTL expiré, destination injoignable). <code>traceroute</code> et <code>ping</code> l'utilisent.</p>`,['ip-datagramme','traceroute']);
def(C,G,'adresse-ip','Adresse IP et interface','Identifiant de 32 bits associé à chaque interface d’un hôte ou d’un routeur.',`
<p>Une <b>adresse IP</b> (IPv4) est un identifiant de <b>32 bits</b> associé à chaque <b>interface</b> d'un hôte ou d'un routeur. Une <b>interface</b> est la connexion entre un appareil et un lien physique : un hôte en a 1-2, un routeur plusieurs.</p>
<span class="formula">223.1.1.1 = 11011111 00000001 00000001 00000001</span>
<p>Notation <b>décimale pointée</b> : 4 octets. Les interfaces Ethernet se relient par des switches, les interfaces WiFi par une station de base.</p>
<div class="callout exam">IPv4 = <b>32 bits</b>, IPv6 = <b>128 bits</b>.</div>`,['sous-reseau','ipv6','dhcp']);
def(C,G,'sous-reseau','Sous-réseau (subnet) et masque','Interfaces qui se joignent sans routeur ; elles partagent les bits de poids fort (partie sous-réseau, /24).',`
<p>Un <b>sous-réseau</b> = des interfaces qui peuvent s'atteindre physiquement <b>sans passer par un routeur</b>.</p>
<p>Une adresse IP a deux parties :</p><ul><li><b>partie sous-réseau</b> : bits de poids fort, identiques dans tout le sous-réseau ; leur nombre est le <b>masque</b> (ex. <code>/24</code>) ;</li><li><b>partie hôte</b> : les bits de poids faible restants.</li></ul>
<p>Ex. <code>223.1.1.0/24</code> : les 24 premiers bits identifient le sous-réseau.</p>
<p><b>Recette</b> : détacher chaque interface de son hôte ou routeur ; chaque îlot isolé qui reste est un sous-réseau. (Les liens point-à-point entre routeurs sont aussi des sous-réseaux.)</p>`,['adresse-ip','lpm','allocation-ip']);
def(C,G,'allocation-ip','Allocation des blocs d’adresses','L’ICANN alloue via 5 registres régionaux (RIPE en Europe) ; un ISP découpe son bloc pour ses clients.',`
<p><b>Un réseau</b> reçoit une portion de l'espace d'adresses de son ISP. Ex. bloc ISP <code>200.23.16.0/20</code> découpé en 8 blocs <code>/23</code> pour 8 organisations (200.23.16.0/23, 200.23.18.0/23… 200.23.30.0/23).</p>
<p><b>Un ISP</b> reçoit ses blocs de l'<b>ICANN</b>, qui passe par <b>5 registres régionaux</b> (RIPE pour l'Europe), puis des registres locaux.</p>
<p>L'ICANN a alloué le dernier bloc IPv4 aux registres en <b>2011</b>. Solutions à la pénurie : <b>NAT</b> et <b>IPv6</b>.</p>`,['nat','ipv6','icann']);

G='DHCP, NAT, IPv6';
def(C,G,'dhcp','DHCP','Obtenir une adresse IP automatiquement : discover → offer → request → ack.',`
<p>Un hôte obtient son adresse IP soit <b>manuellement</b> (administrateur), soit par <b>DHCP</b> (Dynamic Host Configuration Protocol), automatiquement (plug-and-play).</p>
<ul><li>L'hôte peut recevoir la <b>même</b> adresse à chaque fois, ou une adresse <b>temporaire différente</b> ;</li><li>permet la <b>réutilisation</b> d'adresses.</li></ul>
<h4>4 messages (en broadcast 255.255.255.255, ports 67/68)</h4><ol><li><b>DHCP discover</b> (optionnel) : « y a-t-il un serveur DHCP ? » (source 0.0.0.0)</li><li><b>DHCP offer</b> (optionnel) : « voici une adresse que tu peux utiliser » (+ durée de bail)</li><li><b>DHCP request</b> : « je voudrais cette adresse »</li><li><b>DHCP ack</b> : « c'est bon, elle est à toi »</li></ol>
<p>Les 2 premières étapes peuvent être sautées si le client se souvient d'une adresse précédemment allouée (RFC 2131).</p>
<div class="callout exam">DHCP n'est <b>pas</b> utilisé pour configurer <b>manuellement</b> les adresses.</div>`,['adresse-ip','nat']);
def(C,G,'nat','NAT (Network Address Translation)','Tout le réseau local partage une seule IP publique ; le routeur réécrit IP et port source et garde une table.',`
<p>Tous les appareils du réseau local partagent <b>une seule adresse IPv4</b> vis-à-vis de l'extérieur. Ils utilisent des adresses <b>privées</b> (ex. <code>10.0.0.0/24</code>) valables seulement localement.</p>
<h4>Fonctionnement du routeur NAT</h4><ul><li><b>Sortant</b> : remplace (IP source, port source) par (IP NAT, nouveau port) ;</li><li>stocke chaque correspondance dans la <b>table de traduction NAT</b> ;</li><li><b>Entrant</b> : remplace (IP NAT, port) de destination par (IP privée, port) d'origine trouvés dans la table.</li></ul>
<h4>Avantages</h4><ul><li>Une seule adresse IP de l'ISP pour tous les appareils</li><li>Changer les adresses locales sans prévenir l'extérieur</li><li><b>Sécurité</b> : les appareils internes ne sont pas directement adressables</li><li>Pallie le manque d'adresses IPv4</li></ul>
<h4>Controverse</h4><p>Les routeurs ne devraient traiter que jusqu'à la couche 3 ; le NAT viole le principe de bout en bout (des nœuds modifient adresses et ports) ; les ports devraient identifier des processus, pas des hôtes. Mais il reste très utilisé (maison, entreprises, 4G/5G).</p>
<div class="callout exam">Un NAT modifie l'<b>adresse IP source et le numéro de port source</b> des paquets sortants. Il ne réduit <b>pas</b> le temps de transmission.</div>`,['dhcp','allocation-ip','ipv6']);
def(C,G,'ipv6','IPv6','Adresses de 128 bits ; en-tête simplifié : pas de checksum, pas d’options, pas de fragmentation dans les routeurs.',`
<p>Adresses de <b>128 bits</b> (ex. 2001:620:610:600:18a9:fdbf:8fa:dbbf). En-tête de taille fixe : version, priorité, <b>flow label</b>, longueur du payload, next header, <b>hop limit</b>, adresses source et destination.</p>
<h4>Supprimé par rapport à IPv4</h4><ul><li><b>Pas de checksum</b> (traitement plus rapide dans les routeurs)</li><li><b>Pas d'options</b> (via « next header »)</li><li><b>Pas de fragmentation/réassemblage</b> dans les routeurs</li></ul>
<p><b>Adoption lente</b> : ~50 % des clients de Google en IPv6, après ~30 ans. Changer la couche réseau implique de mettre à jour tous les routeurs, alors que la couche application a évolué énormément entre-temps.</p>`,['ip-datagramme','nat']);

G='Algorithmes de routage';
def(C,G,'routage-protocole','Protocole de routage','Trouver de « bons » chemins (moins coûteux, plus rapides, moins congestionnés) à travers les routeurs.',`
<p>Objectif : déterminer de <b>bons chemins</b> des hôtes expéditeurs aux destinataires à travers un réseau de routeurs. « Bon » = <b>moins coûteux</b>, plus rapide, moins congestionné. C'est l'un des 10 grands défis du réseau.</p>`,['routage-graphe','classification-routage']);
def(C,G,'routage-graphe','Abstraction en graphe','G = (N, E) : routeurs = nœuds, liens = arêtes, c(a,b) = coût défini par l’opérateur.',`
<p>Graphe <b>G = (N, E)</b> : N = routeurs {u, v, w, x, y, z}, E = liens. <b>c<sub>a,b</sub></b> = coût du lien direct entre a et b (∞ s'ils ne sont pas voisins). Le coût est défini par l'opérateur : toujours 1, ou lié au débit, à la longueur, à la congestion.</p>`,['dijkstra','bellman-ford','graphe']);
def(C,G,'classification-routage','Classification des algorithmes','Global (link state) vs décentralisé (distance vector) ; statique vs dynamique.',`
<div class="tablewrap"><table><tr><th>Global</th><th>Décentralisé</th></tr>
<tr><td>Tous les routeurs connaissent <b>toute la topologie</b> et tous les coûts</td><td>Chaque routeur ne connaît au départ que les coûts vers ses <b>voisins directs</b> ; calcul itératif par échanges avec eux</td></tr>
<tr><td>Algorithmes <b>link state</b> (Dijkstra)</td><td>Algorithmes <b>distance vector</b> (Bellman-Ford)</td></tr></table></div>
<p><b>Statique</b> : routes qui changent rarement. <b>Dynamique</b> : routes qui changent plus souvent (mises à jour périodiques ou en réponse à un changement).</p>`,['dijkstra','distance-vector']);
def(C,G,'dijkstra','Algorithme de Dijkstra (link state)','Centralisé et itératif : après k itérations, la source connaît le plus court chemin vers k destinations.',`
<ul><li><b>Centralisé</b> : topologie et coûts connus de tous.</li><li>Calcule les plus courts chemins d'une <b>source</b> vers tous les autres nœuds → donne la <b>table de transfert</b> de ce nœud.</li><li><b>Itératif</b> : après k itérations, on connaît le plus court chemin vers k destinations.</li></ul>
<p>Notation : D(v) = coût estimé du chemin vers v ; p(v) = prédécesseur sur ce chemin ; N' = nœuds dont le chemin est définitif.</p>
<span class="formula">à chaque étape : ajouter à N' le nœud w (hors N') de D(w) minimal, puis D(v) = min( D(v), D(w) + c(w,v) )</span>
<p>Utilisez le pas-à-pas interactif du chapitre pour suivre l'exemple du cours.</p><div class="callout exam">Convention du tableau à l'examen 2023 : « - » si le nœud n'est pas encore atteint, case <b>vide</b> s'il est déjà définitif et que son coût ne peut plus être amélioré ; noter (coût, nœud précédent) et le nœud visité à chaque étape.</div>`,['oscillations','ospf','bellman-ford']);
def(C,G,'oscillations','Oscillations de Dijkstra','Si les coûts dépendent du trafic, les routes peuvent osciller.',`
<p>Si les coûts des liens <b>dépendent du volume de trafic</b>, les routes peuvent <b>osciller</b> : tout le monde bascule sur le chemin le moins chargé, qui devient chargé, donc tout le monde rebascule…</p>`,['dijkstra']);
def(C,G,'bellman-ford','Équation de Bellman-Ford','Dx(y) = min sur les voisins v de { c(x,v) + Dv(y) }.',`
<span class="formula">D_x(y) = min_v { c(x,v) + D_v(y) }   (min sur tous les voisins v de x)</span>
<p>Le coût du meilleur chemin de x à y = le minimum, sur tous les voisins v, du coût pour aller à v plus le meilleur coût de v à y. Le voisin qui atteint le minimum est le <b>prochain saut</b>.</p>
<p>Exemple du cours : D<sub>v</sub>(z)=5, D<sub>x</sub>(z)=3, D<sub>w</sub>(z)=3 → D<sub>u</sub>(z) = min{2+5, 1+3, 5+3} = <b>4</b>, via x.</p>`,['distance-vector','dijkstra']);
def(C,G,'distance-vector','Algorithme distance vector','Chaque nœud envoie son vecteur de distances à ses voisins et se met à jour avec Bellman-Ford.',`
<ul><li>Chaque nœud envoie régulièrement son <b>vecteur de distances</b> (DV) à ses <b>voisins</b>.</li><li>Quand x reçoit un DV, il met à jour le sien avec Bellman-Ford ; les estimations <b>convergent</b> vers les vrais coûts minimaux.</li></ul>
<h4>Propriétés</h4><ul><li><b>Itératif, asynchrone</b> : chaque itération est causée par un changement de coût local ou un message d'un voisin.</li><li><b>Distribué, self-stopping</b> : un nœud ne notifie ses voisins <b>que si son DV change</b> ; pas de notification → pas d'action.</li></ul>`,['bellman-ford','count-infinity']);
def(C,G,'count-infinity','Changements de coût : count-to-infinity','Les bonnes nouvelles voyagent vite, les mauvaises lentement ; solution partielle : poisoned reverse.',`
<ul><li><b>Baisse de coût</b> : « good news travels fast ». y détecte le changement, met à jour son DV, prévient ses voisins ; z met à jour et prévient ; y n'a plus de changement, c'est fini.</li><li><b>Forte hausse de coût</b> : « bad news travels slow ». Les nœuds se renvoient de vieilles estimations et les coûts augmentent pas à pas : problème du <b>comptage jusqu'à l'infini</b>.</li></ul>
<p><b>Solution partielle</b> : <b>poisoned reverse</b> (si z passe par y pour atteindre x, il annonce à y une distance infinie vers x).</p>`,['distance-vector']);

G='Routage sur Internet';
def(C,G,'as','Systèmes autonomes (AS)','Routeurs regroupés en AS : routage intra-AS (OSPF) et inter-AS (BGP), reliés par des gateway routers.',`
<p>Hypothèses irréalistes jusqu'ici : routeurs identiques, réseau « plat ». Deux raisons :</p><ul><li><b>Échelle</b> : des milliards d'hôtes, on ne peut pas tout stocker, et DV ne convergerait jamais.</li><li><b>Autonomie administrative</b> : chaque ISP veut contrôler le routage chez lui.</li></ul>
<p>Solution : regrouper les routeurs en <b>systèmes autonomes (AS)</b>.</p><ul><li><b>Intra-AS</b> : routage dans un AS ; tous ses routeurs utilisent le même protocole (OSPF, RIP, EIGRP).</li><li><b>Inter-AS</b> : routage entre AS (BGP).</li><li><b>Gateway router</b> : à la frontière de l'AS, relié aux routeurs d'autres AS ; il fait l'inter-domaine et l'intra-domaine.</li></ul>`,['ospf','bgp','intra-inter']);
def(C,G,'ospf','OSPF (Open Shortest Path First)','Protocole intra-AS link state : chaque routeur diffuse ses liens et calcule ses routes avec Dijkstra.',`
<ul><li><b>Open</b> : disponible publiquement.</li><li>Basé sur un algorithme <b>link state</b> : chaque routeur <b>diffuse</b> (broadcast) ses informations de liens à <b>tous</b> les routeurs de l'AS.</li><li>Coûts définis par l'administrateur (tous à 1, selon le débit, le délai…).</li><li>Chaque routeur connaît la <b>topologie complète</b> et calcule sa table avec <b>Dijkstra</b>.</li><li><b>Sécurité</b> : les messages OSPF peuvent être authentifiés (optionnel).</li></ul>`,['dijkstra','as']);
def(C,G,'bgp','BGP (Border Gateway Protocol)','LE protocole inter-AS : annoncer quels sous-réseaux on peut atteindre ; eBGP entre AS, iBGP dans l’AS.',`
<p>BGP est <b>le</b> protocole de routage <b>inter-AS</b>, l'un des plus importants d'Internet : il relie des dizaines de milliers d'AS. Il permet à chaque sous-réseau d'<b>annoncer son existence</b> et les destinations qu'il peut atteindre.</p>
<ul><li><b>eBGP</b> : obtenir les informations d'accessibilité des sous-réseaux auprès des <b>AS voisins</b>.</li><li><b>iBGP</b> : <b>propager</b> ces informations à tous les routeurs <b>internes</b> de l'AS.</li></ul>
<p>Les <b>gateway routers</b> utilisent eBGP et iBGP.</p>`,['as','intra-inter','tier1']);
def(C,G,'intra-inter','Pourquoi séparer intra-AS et inter-AS ?','Politique, échelle, performance.',`
<div class="tablewrap"><table><tr><th></th><th>Inter-AS</th><th>Intra-AS</th></tr>
<tr><td>Politique</td><td>Contrôler quel trafic passe par quel AS ; plusieurs administrations</td><td>Une seule administration : peu d'enjeux politiques</td></tr>
<tr><td>Échelle</td><td>Point crucial : router vers un très grand nombre de réseaux</td><td>On peut toujours couper un AS en deux</td></tr>
<tr><td>Performance</td><td>La <b>politique domine</b> la performance</td><td>Peut se concentrer sur la <b>performance</b></td></tr></table></div>`,['as','bgp','ospf']);

/* ================= 5. SÉCURITÉ ================= */
C='securite'; G='Principes';
def(C,G,'cia','Principes de sécurité réseau','Confidentialité, authentification, intégrité, disponibilité.',`
<ul><li><b>Confidentialité</b> : seuls l'expéditeur et le destinataire comprennent le message (chiffrement / déchiffrement).</li><li><b>Authentification</b> : chacun veut être sûr de l'<b>identité</b> de l'autre.</li><li><b>Intégrité</b> : le message n'a pas été <b>altéré</b> (volontairement ou par accident).</li><li><b>Accessibilité et disponibilité</b> : les services doivent rester accessibles aux utilisateurs.</li></ul>
<div class="callout exam">« Lequel n'est pas un principe de sécurité réseau ? » → la <b>vérifiabilité</b>.</div><div class="callout exam">Exercice type (2023) : pour un scénario, dire quels principes sont vérifiés. Ex. message signé « Alice » sur TCP sans TLS : confidentialité non (en clair), authentification non (spoofing), intégrité non (pas de hash), accessibilité oui (TCP livre le message). Sur UDP : accessibilité non (best effort). Avec TLS : les quatre oui.</div>`,['trudy','crypto-langage']);
def(C,G,'trudy','Alice, Bob et Trudy','Alice et Bob veulent communiquer en sécurité ; Trudy peut écouter, modifier, usurper, bloquer.',`
<p><b>Alice et Bob</b> peuvent être des personnes (e-mail), un client et un serveur web (e-commerce, banque en ligne), des routeurs qui échangent des tables de routage…</p>
<h4>Trudy (l'intruse) peut</h4><ul><li><b>intercepter</b> (écouter) les messages ;</li><li>activement <b>insérer</b> ou <b>modifier</b> des messages ;</li><li>modifier l'adresse source d'un paquet : <b>usurpation d'identité</b> (spoofing) ;</li><li>empêcher les autres d'utiliser le service : <b>déni de service</b> (DoS).</li></ul>`,['cia','mitm']);
def(C,G,'crypto-langage','Le langage de la cryptographie','Texte en clair m, clé K, texte chiffré K(m) ; m = K_B(K_A(m)).',`
<ul><li><b>m</b> : message en clair (plaintext)</li><li><b>K<sub>A</sub>(m)</b> : message chiffré (ciphertext) avec la clé K<sub>A</sub></li><li>Déchiffrement : <code>m = K_B(K_A(m))</code></li></ul>
<p>Les algorithmes sont <b>publics</b> ; seules les <b>clés</b> sont secrètes.</p>`,['symetrique','asymetrique','attaques-crypto']);
def(C,G,'attaques-crypto','Casser un chiffrement','Ciphertext-only (force brute, statistiques), known-plaintext, chosen-plaintext.',`
<ul><li><b>Ciphertext-only</b> : Trudy n'a que le texte chiffré ; deux approches : <b>force brute</b> (tester toutes les clés) ou <b>analyse statistique</b> (fréquence des lettres).</li><li><b>Known-plaintext</b> : elle a un texte en clair et son chiffré correspondant.</li><li><b>Chosen-plaintext</b> : elle obtient le chiffré d'un texte en clair qu'elle a choisi.</li></ul>
<div class="callout exam">Un chiffrement par substitution monoalphabétique se casse par <b>analyse de la fréquence des lettres</b>.</div>`,['substitution','crypto-langage']);

G='Cryptographie symétrique';
def(C,G,'symetrique','Cryptographie à clé symétrique','Alice et Bob partagent la même clé K ; problème : comment se mettre d’accord sur cette clé ?',`
<p>Alice et Bob <b>partagent la même clé</b> K pour chiffrer et déchiffrer.</p>
<p><b>Problème clé</b> : comment se mettre d'accord sur la valeur de K sans qu'un attaquant l'apprenne ?</p>
<div class="callout exam">Principal désavantage du symétrique : l'expéditeur et le destinataire doivent <b>se mettre d'accord sur une même clé partagée</b>.</div>`,['substitution','block-cipher','asymetrique','session-key']);
def(C,G,'substitution','Substitution monoalphabétique (César)','Remplacer chaque lettre par une autre selon une table fixe.',`
<p>On substitue chaque lettre par une autre. La clé est le <b>mapping des 26 lettres</b> vers 26 lettres (ex. <code>abc…</code> → <code>mnb…</code> : « bob. i love you. alice » → « nkn. s gktc wky. mgsbc »). Le <b>code de César</b> est un cas particulier (décalage fixe).</p>
<p>Faiblesse : une lettre donne toujours la même lettre chiffrée → <b>analyse de fréquence</b>.</p>`,['vigenere','attaques-crypto']);
def(C,G,'vigenere','Substitution polyalphabétique (Vigenère)','Chaque lettre est décalée selon une clé qui se répète : différentes lettres, différents décalages.',`
<p>On remplace différentes lettres avec <b>différentes clés</b> (décalages). <b>Chiffre de Vigenère</b> (XVIe siècle) : la clé « run » répétée sous le texte donne le décalage de chaque lettre.</p>
<p><code>tobeornottobe…</code> + clé <code>runrunrun…</code> → <code>kiovieeigkiov…</code>. Plus robuste, mais la <b>répétition de la clé</b> reste exploitable. Solution : une clé aussi longue que le message (OTP).</p>`,['substitution','otp']);
def(C,G,'otp','One-time pad (masque jetable)','Clé aléatoire aussi longue que le message, XOR, utilisée une fois : secret parfait, mais peu pratique.',`
<p>Vernam (1917) : une clé <b>aussi longue que le message</b>, combinée par <b>XOR</b> (⊕) :</p>
<span class="formula">E_k(m) = m ⊕ k        D_k(c) = c ⊕ k</span>
<p>XOR : 0⊕0=0, 0⊕1=1, 1⊕0=1, 1⊕1=0.</p>
<p>OTP offre un <b>secret parfait</b> (perfect secrecy). <b>Problème</b> : la clé doit être aussi longue que le message et partagée à l'avance → trop coûteux, réservé au trafic diplomatique (téléphone rouge Moscou-Washington).</p>`,['stream-cipher','vigenere']);
def(C,G,'stream-cipher','Stream cipher','Un générateur pseudo-aléatoire étend une petite clé k et un IV en un flux aussi long que voulu, puis XOR.',`
<p>Pour éviter une clé aussi longue que le message : un <b>générateur pseudo-aléatoire</b> produit, à partir d'une <b>clé de taille fixe k</b> et d'un <b>vecteur d'initialisation (IV)</b>, un flux <code>stream(k, IV)</code> de longueur arbitraire.</p>
<span class="formula">E_k(m) = m ⊕ stream(k, IV)</span>`,['otp','block-cipher']);
def(C,G,'block-cipher','Block cipher (DES, 3DES, AES)','Chiffrer des blocs de taille fixe avec une clé de taille fixe.',`
<p>On découpe le message en <b>blocs de taille fixe</b>, chiffrés avec une petite clé de taille fixe.</p>
<div class="tablewrap"><table><tr><th>Algorithme</th><th>Bloc</th><th>Clé</th><th>Statut</th></tr>
<tr><td><b>DES</b> (1977, NIST)</td><td>64 bits</td><td>56 bits</td><td>clé trop petite → force brute</td></tr>
<tr><td><b>3DES</b></td><td>64 bits</td><td>112 ou 168 bits</td><td>plus sûr ; interdit par le NIST depuis 2024</td></tr>
<tr><td><b>AES</b> (2001, NIST)</td><td>128 bits</td><td>128, 192 ou 256 bits</td><td>standard actuel</td></tr></table></div>`,['stream-cipher','symetrique']);

G='Cryptographie à clé publique';
def(C,G,'asymetrique','Cryptographie à clé publique','Diffie-Hellman 1976 : une clé publique connue de tous, une clé privée connue du seul propriétaire.',`
<p>Approche radicalement différente (Diffie et Hellman, 1976), basée sur des <b>primitives mathématiques</b>. L'expéditeur et le destinataire <b>ne partagent pas</b> la même clé :</p>
<ul><li><b>clé publique K<sub>B</sub><sup>+</sup></b> connue de tous ;</li><li><b>clé privée K<sub>B</sub><sup>−</sup></b> connue seulement de Bob.</li></ul>
<span class="formula">m = K_B⁻( K_B⁺(m) )</span>
<p>Deux contraintes : il faut K<sup>−</sup>(K<sup>+</sup>(m)) = m, et il doit être <b>impossible de calculer la clé privée</b> à partir de la clé publique. Algorithme célèbre : <b>RSA</b>.</p>`,['rsa','session-key','signature']);
def(C,G,'rsa','RSA','Clés à partir de deux grands nombres premiers ; c = mᵉ mod n, m = cᵈ mod n ; sécurité = difficulté de factoriser n.',`
<p>Un message binaire est un <b>nombre entier</b> (10010001 = 145) : chiffrer un message = chiffrer un nombre. Arithmétique modulaire : <code>x mod n</code> = reste de la division de x par n.</p>
<h4>Création des clés</h4><ol><li>choisir deux grands premiers <b>p, q</b> (ex. 1024 bits) ;</li><li>calculer <b>n = pq</b> et <b>z = (p−1)(q−1)</b> ;</li><li>choisir <b>e</b> &lt; n sans facteur commun avec z ;</li><li>choisir <b>d</b> tel que <b>ed mod z = 1</b> ;</li><li>clé publique <b>(n, e)</b>, clé privée <b>(n, d)</b>.</li></ol>
<span class="formula">chiffrer : c = mᵉ mod n        déchiffrer : m = cᵈ mod n</span>
<p>Sécurité : difficulté de <b>factoriser</b> un très grand n en p et q.</p>
<div class="callout exam">Pour la confidentialité en RSA : calculer l'<b>exponentielle du message avec la clé publique</b> (modulo n).</div>`,['asymetrique','session-key']);
def(C,G,'session-key','Symétrique vs asymétrique : clé de session','RSA est 1000 à 10 000 fois plus lent qu’AES : on l’utilise pour établir une clé symétrique de session.',`
<p>RSA (exponentiation) est très coûteux : <b>AES est ~1000 à 10 000 fois plus rapide</b>. En pratique :</p>
<ul><li>la cryptographie à clé publique sert à <b>établir la connexion</b> et une <b>clé symétrique de session</b> ;</li><li>la clé de session chiffre ensuite les <b>données</b>.</li></ul>
<p>Alternative : établir directement une clé partagée avec l'<b>échange de clés de Diffie-Hellman</b>.</p>`,['symetrique','asymetrique','email-securise','tls']);

G='Intégrité et authentification';
def(C,G,'authentification','Protocoles d’authentification ap1.0 à ap5.0','Comment Bob s’assure que c’est bien Alice : chaque version corrige la faille de la précédente.',`
<div class="tablewrap"><table><tr><th>Protocole</th><th>Alice envoie</th><th>Faille</th></tr>
<tr><td>ap1.0</td><td>« Je suis Alice »</td><td>N'importe qui peut le dire</td></tr>
<tr><td>ap2.0</td><td>+ son adresse IP</td><td><b>Spoofing</b> : Trudy forge un paquet avec l'IP d'Alice</td></tr>
<tr><td>ap3.0</td><td>+ son mot de passe</td><td><b>Playback attack</b> : Trudy enregistre et rejoue le paquet</td></tr>
<tr><td>ap3.1</td><td>+ mot de passe <b>chiffré</b></td><td>Playback toujours possible</td></tr>
<tr><td>ap4.0</td><td>Bob envoie un <b>nonce R</b> ; Alice renvoie K<sub>A-B</sub>(R)</td><td>Nécessite une clé symétrique partagée</td></tr>
<tr><td>ap5.0</td><td>Nonce + clé publique : Alice renvoie K<sub>A</sub><sup>−</sup>(R)</td><td><b>Man-in-the-middle</b> : Trudy donne sa propre clé publique</td></tr></table></div>
<p>Le pas-à-pas du chapitre rejoue chaque version.</p>`,['nonce','mitm','ca']);
def(C,G,'nonce','Nonce','Nombre utilisé une seule fois, qui prouve qu’Alice est « live » et empêche le rejeu.',`
<p>Un <b>nonce</b> (number used once) est un nombre que Bob n'utilise <b>qu'une seule fois</b>. Il l'envoie à Alice, qui doit le renvoyer chiffré : ça prouve qu'Alice est « <b>live</b> », et un vieil enregistrement ne sert à rien (contre la <b>playback attack</b>).</p>`,['authentification']);
def(C,G,'mitm','Attaque man-in-the-middle','Trudy s’interpose et se fait passer pour Bob auprès d’Alice et pour Alice auprès de Bob.',`
<p>Dans ap5.0, quand Bob demande la clé publique d'Alice, Trudy intercepte et envoie <b>sa propre clé publique</b>. Elle se place entre les deux, déchiffre et rechiffre tout, sans être détectée.</p>
<p>Le problème vient de ce que Bob ne peut pas vérifier <b>à qui appartient</b> une clé publique → solution : les <b>certificats</b> signés par une <b>autorité de certification (CA)</b>.</p>`,['ca','authentification']);
def(C,G,'signature','Signature numérique','Bob signe avec sa clé privée ; tout le monde vérifie avec sa clé publique : authenticité, intégrité, non-répudiation.',`
<p>Analogue numérique d'une signature manuscrite : <b>vérifiable</b> et <b>non falsifiable</b>.</p>
<ul><li>Bob signe m en chiffrant avec sa <b>clé privée</b> : K<sub>B</sub><sup>−</sup>(m).</li><li>Alice vérifie avec la <b>clé publique</b> de Bob : K<sub>B</sub><sup>+</sup>(K<sub>B</sub><sup>−</sup>(m)) = m ?</li></ul>
<p>Si oui : c'est <b>Bob</b> qui a signé (personne d'autre), il a signé <b>m et pas m'</b> (intégrité), et Alice peut le prouver devant un tribunal (<b>non-répudiation</b>).</p>
<p>En pratique, on signe le <b>hash</b> du message (moins coûteux) : Bob envoie m et K<sub>B</sub><sup>−</sup>(H(m)) ; Alice compare H(m) avec K<sub>B</sub><sup>+</sup>(signature).</p>`,['hachage','ca','mac']);
def(C,G,'hachage','Fonction de hachage','Empreinte de taille fixe, facile à calculer, impossible à inverser et résistante aux collisions.',`
<p>Une fonction de hachage <b>H(m)</b> produit une <b>empreinte</b> (digest) de longueur fixe, petite et facile à calculer.</p>
<ul><li><b>Sens unique</b> : étant donné x, il est « impossible » de trouver m tel que H(m) = x.</li><li><b>Résistance aux collisions</b> : important pour les signatures.</li></ul>
<div class="tablewrap"><table><tr><th>Algorithme</th><th>Taille</th><th>Statut</th></tr><tr><td>MD5 (1991)</td><td>128 bits</td><td>pas assez sûr</td></tr><tr><td>SHA-1</td><td>160 bits</td><td>pas assez sûr</td></tr><tr><td>SHA-2</td><td>256, 384, 512 bits</td><td>bonne sécurité, standard dominant</td></tr><tr><td>SHA-3 (2015)</td><td>224, 256, 384, 512 bits</td><td>nouveau standard</td></tr></table></div><div class="callout exam">Pourquoi un hash garantit mieux l'intégrité qu'une checksum ? Il est facile de modifier un message sans changer sa checksum, alors que c'est quasi impossible avec une fonction de hachage (corrigé 2023).</div>`,['signature','mac']);
def(C,G,'ca','Autorité de certification (CA)','Lie une clé publique à une identité, en signant un certificat avec sa clé privée.',`
<p>Une <b>CA</b> lie une <b>clé publique</b> à une <b>entité</b> (personne, site web, routeur). Elle vérifie l'identité de l'entité, puis crée un <b>certificat</b> (clé publique + informations d'identité) <b>signé avec la clé privée de la CA</b>.</p>
<p>Pour obtenir la clé publique de Bob, Alice récupère son certificat et le vérifie avec la <b>clé publique de la CA</b> (intégrée aux navigateurs). Cela empêche le man-in-the-middle.</p>`,['signature','mitm','tls-handshake']);
def(C,G,'mac','MAC (Message Authentication Code)','Intégrité et authentification avec un secret partagé s : MAC = H(m|s).',`
<p>Comme une signature, mais avec de la <b>cryptographie symétrique</b> (un secret partagé <b>s</b>), donc moins coûteux.</p>
<ol><li>Bob concatène s à m et calcule <b>H(m|s)</b> : c'est le MAC.</li><li>Il envoie <b>(m, H(m|s))</b>.</li><li>Alice, qui connaît s, recalcule H(m|s) et compare. Égal → message intact et venant de Bob.</li></ol>
<p>Standard populaire : <b>HMAC</b> (avec SHA-2). Pas de non-répudiation (Alice connaît aussi s).</p>`,['hachage','signature','tls-records']);

G='E-mail sécurisé (application)';
def(C,G,'email-securise','E-mail sécurisé : confidentialité, intégrité, authentification','Clé de session pour le contenu, clé publique de Bob pour la clé de session, clé privée d’Alice pour signer.',`
<h4>Confidentialité</h4><p>Alice génère une <b>clé symétrique K<sub>S</sub></b>, chiffre m avec K<sub>S</sub>, chiffre K<sub>S</sub> avec la <b>clé publique de Bob</b>, envoie K<sub>S</sub>(m) et K<sub>B</sub><sup>+</sup>(K<sub>S</sub>). Bob récupère K<sub>S</sub> avec sa clé privée, puis m.</p>
<h4>Intégrité et authentification</h4><p>Alice <b>signe le hash</b> de m avec sa <b>clé privée</b> et envoie m + K<sub>A</sub><sup>−</sup>(H(m)).</p>
<h4>Les trois à la fois</h4><p>Alice signe, puis chiffre le tout (m + signature) avec K<sub>S</sub>, et chiffre K<sub>S</sub> avec la clé publique de Bob. Elle utilise <b>3 clés</b> : sa clé privée, la clé publique de Bob et une clé symétrique.</p>`,['session-key','signature']);

G='TLS (transport)';
def(C,G,'tls','TLS (Transport Layer Security)','Au-dessus de TCP : confidentialité (symétrique), intégrité (hash/MAC), authentification du serveur (clé publique).',`
<p>Protocole de sécurité déployé <b>au-dessus de la couche transport</b>, supporté par tous les navigateurs : c'est le S de <b>HTTPS</b>.</p>
<ul><li><b>Confidentialité</b> : cryptographie <b>symétrique</b></li><li><b>Intégrité</b> : <b>hachage</b> (MAC)</li><li><b>Authentification</b> du serveur : cryptographie à <b>clé publique</b> (certificats)</li></ul>
<p>Histoire : SSL (1994, obsolète en 2015) → TLS 1.0 (1999) → <b>TLS 1.3</b> (2018, RFC 8446). TLS offre une API utilisable par n'importe quelle application.</p>
<p>4 phases (protocole simplifié tls-s) : <b>handshake</b>, <b>dérivation des clés</b>, <b>transfert de données</b> (records + MAC), <b>clôture</b>.</p>`,['tls-handshake','tls-cles','tls-records','truncation','tls13','https']);
def(C,G,'tls-handshake','Handshake TLS (tls-s)','Après la connexion TCP : hello, certificat d’Alice, Bob envoie le master secret chiffré.',`
<ol><li>Bob (client) établit une <b>connexion TCP</b> avec Alice (SYN, SYNACK, ACK).</li><li>Bob envoie un <b>hello</b>.</li><li>Alice répond avec son <b>certificat</b> (sa clé publique).</li><li>Bob <b>vérifie</b> le certificat : c'est bien Alice.</li><li>Bob envoie un <b>master secret</b> (MS) chiffré avec la clé publique d'Alice : EMS = K<sub>A</sub><sup>+</sup>(MS).</li></ol>
<p>Envoyer le MS chiffré par RSA, c'est ce que faisait TLS ≤ 1.2 ; ce mode est <b>supprimé dans TLS 1.3</b>.</p><div class="callout exam">Capture Wireshark (2023) : le serveur répond depuis le port <b>443</b> (TLS/HTTPS) ; le <b>certificat contient la clé publique du serveur</b> ; la clé symétrique est générée par <b>Diffie-Hellman sur courbes elliptiques</b> (ECDHE).</div>`,['tls-cles','ca','tls13']);
def(C,G,'tls-cles','Dérivation des clés TLS','Du master secret, on dérive 4 clés : Kc, Mc, Ks, Ms.',`
<p>Mauvaise pratique d'utiliser la même clé pour plusieurs fonctions → <b>clés différentes</b> pour chaque direction et pour chiffrement / intégrité :</p>
<ul><li><b>K<sub>c</sub></b> : chiffrement client → serveur</li><li><b>M<sub>c</sub></b> : MAC client → serveur</li><li><b>K<sub>s</sub></b> : chiffrement serveur → client</li><li><b>M<sub>s</sub></b> : MAC serveur → client</li></ul>
<p>TLS 1.3 : chiffrement authentifié (<b>AEAD</b>) → <b>une clé par direction</b>, sans clé MAC séparée.</p>`,['tls-handshake','tls-records']);
def(C,G,'tls-records','Records TLS','Le flux TCP est découpé en records, chacun avec son MAC, puis chiffré avec Kc.',`
<p>TCP envoie un <b>flux d'octets</b>. Où mettre le MAC ? On ne veut pas attendre la fin de la session pour vérifier l'intégrité.</p>
<p>Solution : couper le flux en <b>records</b>. Chaque record reçoit un <b>MAC</b> (clé M<sub>c</sub>), puis <code>record + MAC</code> est <b>chiffré</b> avec K<sub>c</sub> et passé à TCP. Le destinataire vérifie chaque record dès son arrivée.</p>
<span class="formula">[ length | type | K_c( data | MAC ) ]</span>`,['tls-cles','truncation','mac']);
def(C,G,'truncation','Truncation attack','Un faux TCP FIN coupe la session ; solution : un champ type dans chaque record.',`
<p>Si la session TLS se termine par un simple <b>TCP FIN</b>, un attaquant peut forger un faux FIN : Alice croit avoir tout reçu alors qu'elle n'a qu'une partie des données.</p>
<p>Solution : un champ <b>type</b> dans chaque record : <b>0</b> = données, <b>1</b> = clôture. La fin est alors authentifiée par le MAC.</p>`,['tls-records','tcp-fin']);
def(C,G,'tls13','TLS ≤ 1.2 vs TLS 1.3','TLS 1.3 : Diffie-Hellman éphémère (forward secrecy), 1 RTT, AEAD, 5 suites modernes.',`
<div class="tablewrap"><table><tr><th></th><th>tls-s / TLS ≤ 1.2</th><th>TLS 1.3 (RFC 8446)</th></tr>
<tr><td>Échange de clé</td><td>MS chiffré avec la clé publique RSA du serveur</td><td><b>(EC)DHE éphémère</b> ; le certificat sert seulement à <b>signer</b></td></tr>
<tr><td>Si la clé privée du serveur fuit plus tard</td><td>toutes les sessions enregistrées sont déchiffrables</td><td>sessions passées protégées : <b>forward secrecy</b></td></tr>
<tr><td>Handshake</td><td>2 RTT</td><td><b>1 RTT</b> (0-RTT en reprise)</td></tr>
<tr><td>Chiffrement + intégrité</td><td>HMAC puis chiffrement → 4 clés</td><td><b>AEAD</b> (AES-GCM, ChaCha20-Poly1305) → 1 clé par direction</td></tr>
<tr><td>Algorithmes</td><td>nombreux, certains faibles (RC4…)</td><td>5 suites seulement, toutes modernes</td></tr></table></div>`,['tls','tls-handshake']);

G='IPsec et VPN (réseau)';
def(C,G,'vpn','VPN (Virtual Private Network)','Un réseau privé virtuel construit sur Internet, sécurisé par IPsec.',`
<p>Une institution présente dans plusieurs régions veut son propre réseau IP sécurisé et confidentiel. Au lieu de déployer un vrai réseau privé (coûteux), elle crée un <b>VPN</b> par-dessus <b>Internet</b>.</p>
<p><b>IPsec</b> sécurise le trafic entre les LAN des différents sites et les utilisateurs à distance.</p>`,['ipsec']);
def(C,G,'ipsec','IPsec : modes transport et tunnel','Confidentialité, authentification et intégrité au niveau des datagrammes.',`
<p>IPsec sécurise <b>au niveau du datagramme</b> (couche réseau), pour le trafic utilisateur et de contrôle (BGP, DNS).</p>
<ul><li><b>Mode transport</b> : seul le <b>payload</b> du datagramme est chiffré et authentifié.</li><li><b>Mode tunnel</b> : le <b>datagramme entier</b> est chiffré et authentifié, puis encapsulé dans un <b>nouveau datagramme</b> avec un nouvel en-tête IP. Plus adapté aux <b>VPN</b>.</li></ul>`,['ah-esp','sa','esp','vpn']);
def(C,G,'ah-esp','AH vs ESP','AH : authentification et intégrité, sans confidentialité. ESP : les trois ; plus utilisé.',`
<ul><li><b>AH</b> (Authentication Header) : authentification de la source, intégrité. <b>Pas de confidentialité</b>.</li><li><b>ESP</b> (Encapsulating Security Payload) : authentification, intégrité <b>et confidentialité</b>. <b>Plus utilisé</b>.</li></ul>`,['ipsec','esp']);
def(C,G,'sa','Security Association (SA)','Connexion logique unidirectionnelle établie avant l’envoi ; IP est sans connexion, IPsec est orienté connexion.',`
<p>Avant d'envoyer, une <b>SA</b> est établie de l'expéditeur vers le destinataire (<b>unidirectionnelle</b>). Chaque entité garde un état sur la SA. IP est sans connexion, mais <b>IPsec est orienté connexion</b>.</p>
<p>R1 stocke : un identifiant 32 bits, le <b>SPI</b> (security parameter index) ; les interfaces d'origine et de destination ; le type de chiffrement et sa clé ; le type de vérification d'intégrité et la clé d'authentification.</p>`,['ipsec','esp']);
def(C,G,'esp','Datagramme ESP (mode tunnel) et sécurité obtenue','Nouvel en-tête IP | en-tête ESP | [IP d’origine + payload + trailer] chiffré | ESP auth.',`
<span class="formula">new IP hdr | ESP hdr (SPI, seq#) | chiffré[ orig IP hdr | payload | ESP trailer ] | ESP auth (MAC)</span>
<ul><li><b>ESP trailer</b> : padding pour les block ciphers, next header</li><li><b>ESP header</b> : SPI, <b>numéro de séquence</b> (contre le rejeu)</li><li><b>ESP auth</b> : MAC avec une clé secrète partagée</li></ul>
<h4>Actions de R1</h4><p>Ajouter le trailer, chiffrer selon la SA, ajouter l'en-tête ESP, calculer et ajouter le MAC, ajouter un nouvel en-tête IP.</p>
<h4>Si Trudy est entre R1 et R2</h4><ul><li>elle ne voit ni les données, ni les IP d'origine, ni le protocole transport ou applicatif ;</li><li>elle ne peut pas modifier des bits (MAC), ni se faire passer pour R1, ni rejouer (numéros de séquence).</li></ul>`,['ipsec','sa','mac']);

/* ================= 6. THÉORIE DES RÉSEAUX ================= */
C='graphes'; G='Réseaux d’information et sociaux';
def(C,G,'reseaux-information','Réseaux d’information','Objets de données liés entre eux : Web, citations, recommandations, e-mails, réseaux sociaux en ligne.',`
<p>Un <b>réseau d'information</b> relie des objets de données d'une certaine manière : le <b>Web</b>, les <b>réseaux de citations</b>, les <b>systèmes de recommandation</b>, les réseaux d'e-mails, les réseaux sociaux en ligne, les blogs.</p>`,['web-graphe','reseaux-sociaux']);
def(C,G,'web-graphe','Le Web comme graphe et les crawlers','Nœuds = pages, arêtes = hyperliens (orienté) ; exploré par des crawlers en BFS.',`
<p>Le Web : <b>nœuds = pages</b>, <b>arêtes = hyperliens</b>. C'est un réseau <b>orienté</b> de milliards de pages, avec de nombreux cycles.</p>
<p>Un <b>crawler</b> parcourt automatiquement le Web : lit une page, trouve tous ses liens, stocke les URL, en <b>BFS</b>, en ignorant les pages déjà visitées.</p>
<p>Aucun crawler ne trouve tout : sites qui bloquent les crawlers, pages générées dynamiquement, et pages <b>non atteignables</b> (graphe orienté).</p>`,['bfs','oriente','web-vs-internet']);
def(C,G,'reseaux-sociaux','Réseaux sociaux et small world','Nœuds = individus ; l’expérience de Milgram (1967) : « six degrés de séparation ».',`
<p><b>Nœuds = individus</b>, <b>arêtes = liens sociaux</b>, pas seulement en ligne (ex. réseau d'acteurs de la Société des Nations).</p>
<h4>Phénomène du petit monde</h4><p>Expérience de <b>Milgram</b> (1967, puis Travers &amp; Milgram 1969) : 296 personnes (Nebraska, Boston) doivent faire parvenir une lettre à une cible (un financier près de Boston) en la confiant à une connaissance. Résultat : environ <b>six degrés de séparation</b>.</p><div class="callout plus">Chiffres de l'étude de 1969 : seules 64 des 296 lettres sont arrivées, en passant en moyenne par environ 5 intermédiaires (≈ 6 « pas »). L'expression « six degrés de séparation » est venue plus tard.</div>`,['small-world','plus-court-chemin','triadic']);

G='Représentation mathématique';
def(C,G,'graphe','Graphe G = (V, E)','Réseau = graphe : un ensemble de nœuds V et un ensemble d’arêtes E.',`
<p>En mathématiques, un réseau est un <b>graphe G = (V, E)</b> : V = nœuds (sommets), E = arêtes (liens).</p>`,['matrice-adjacence','reseau-def']);
def(C,G,'matrice-adjacence','Matrice d’adjacence','Matrice A de taille n×n : Aij = 1 s’il y a une arête entre i et j.',`
<p>Représentation mathématique fondamentale : <b>A<sub>ij</sub> = 1</b> s'il y a une arête entre i et j, 0 sinon.</p>
<ul><li>Réseau <b>non orienté</b> : A est <b>symétrique</b>.</li><li>Réseau <b>orienté</b> : A<sub>ij</sub> = 1 s'il y a un arc de j vers i (convention du livre de Newman, utilisé par le cours ; beaucoup d'autres sources font l'inverse) : plus symétrique.</li><li>Réseau <b>pondéré</b> : A<sub>ij</sub> = poids de l'arête.</li></ul>`,['liste-adjacence','degre']);
def(C,G,'liste-adjacence','Liste d’adjacence','Pour chaque nœud, la liste de ses voisins : plus efficace pour les réseaux creux.',`
<p>Alternative à la matrice : pour chaque nœud, la <b>liste de ses voisins</b>.</p>
<span class="formula">1: {2, 5}   2: {1, 3, 4}   3: {2, 4, 5, 6}   4: {2, 3}   5: {1, 3}   6: {3}</span>
<p>Plus efficace en <b>espace</b> et pour chercher les voisins dans les réseaux <b>creux</b> (peu denses), donc plus utilisée en pratique.</p><div class="callout exam">« Quel est l'avantage de représenter un réseau par sa liste d'adjacence ? » (2024) : moins d'espace de stockage et recherche des voisins plus rapide pour les réseaux creux. On peut aussi demander de passer de la liste à la matrice d'adjacence et de dessiner le réseau.</div>`,['matrice-adjacence','bfs']);
def(C,G,'pondere','Réseau pondéré','Des poids sur les arêtes (coût, distance, débit).',`
<p>Les arêtes portent des <b>poids</b> : utile pour les réseaux informatiques (coût des liens pour le routage), les réseaux de transport, etc.</p><div class="callout exam">Exercice du chasse-neige (2024) : nœuds = intersections, arêtes = rues. <b>Pondéré</b> car les rues ont des longueurs et des difficultés différentes ; <b>orienté</b> s'il y a des sens uniques ; <b>non orienté</b> si toutes les rues sont à double sens et coûtent pareil dans les deux sens.</div>`,['routage-graphe','matrice-adjacence']);
def(C,G,'oriente','Réseau orienté','Arêtes à sens unique (arcs) : Web, citations, followers.',`
<p>Les arêtes ont une <b>direction</b> (arcs). Utile pour modéliser le Web, les citations, les followers.</p>`,['degre-oriente','dag','composantes']);
def(C,G,'dag','Réseau acyclique (DAG)','Réseau orienté sans cycle ; test : retirer itérativement les nœuds sans arête sortante.',`
<p>Un <b>cycle</b> (en orienté) est une boucle fermée dont toutes les flèches vont dans le même sens. Un réseau orienté <b>sans cycle</b> est <b>acyclique</b> (DAG, directed acyclic graph). Ex. réseau de citations (on cite des articles plus anciens) ; le Web, lui, a beaucoup de cycles.</p>
<h4>Algorithme pour tester</h4><ol><li>Trouver un nœud <b>sans arête sortante</b>.</li><li>S'il n'en existe pas → le réseau est <b>cyclique</b>. Sinon, retirer ce nœud et ses arêtes entrantes.</li><li>Si tous les nœuds ont été retirés → <b>acyclique</b>. Sinon, retour à l'étape 1.</li></ol>`,['oriente','arbre']);
def(C,G,'biparti','Réseau biparti','Deux types de nœuds, arêtes seulement entre types différents ; matrice d’incidence g×n.',`
<p>Deux types de nœuds (ex. <b>personnes</b> et <b>groupes</b>), arêtes <b>seulement entre nœuds de types différents</b>. Utile pour représenter l'<b>appartenance</b> à des groupes (acteurs ↔ films, membres ↔ clubs).</p>
<p>Représenté par une <b>matrice d'incidence</b> de taille g × n (g groupes, n personnes).</p>`,['graphe']);
def(C,G,'arbre','Arbre et forêt','Réseau connecté non orienté sans boucle : un seul chemin entre chaque paire de nœuds.',`
<p>Un <b>arbre</b> est un réseau <b>connecté</b>, <b>non orienté</b>, <b>sans boucle</b>. Il y a <b>un seul chemin</b> entre chaque paire de nœuds. Si toutes les composantes d'un réseau sont des arbres → une <b>forêt</b>.</p>
<p>Exemple : l'arbre des plus courts chemins de Dijkstra, ou la hiérarchie DNS.</p>`,['dag','composantes']);
def(C,G,'degre','Degré','Nombre d’arêtes d’un nœud ; Σ degrés = 2m ; degré moyen c = 2m/n.',`
<p>Le <b>degré k<sub>i</sub></b> d'un nœud i = nombre d'arêtes connectées à i (en réseau social : son nombre d'amis).</p>
<span class="formula">k_i = Σ_j A_ij        Σ_i k_i = 2m        c = 2m / n</span>
<p>Chaque arête a 2 extrémités, donc la somme des degrés vaut 2 fois le nombre d'arêtes m. Le degré moyen c d'un réseau non orienté est 2m/n.</p>`,['degre-oriente','centralite-degre','distribution-degres']);
def(C,G,'degre-oriente','Degrés dans un réseau orienté','Degré entrant (arcs qui arrivent) et sortant (arcs qui partent).',`
<ul><li><b>Degré entrant</b> (in-degree) : nombre d'arcs qui ont ce nœud pour <b>cible</b>.</li><li><b>Degré sortant</b> (out-degree) : nombre d'arcs qui ont ce nœud pour <b>origine</b>.</li></ul>
<span class="formula">m = Σ k_in = Σ k_out        c_in = c_out = m / n</span>`,['degre','oriente']);

G='Chemins et composantes';
def(C,G,'marche-chemin','Marche et chemin','Marche = suite de nœuds reliés ; chemin = marche sans revisiter de nœud ; longueur = nombre d’arêtes.',`
<ul><li><b>Marche</b> (walk) : séquence de nœuds connectés par des arêtes (en orienté, chaque arc dans son sens).</li><li><b>Chemin</b> (path) : marche qui <b>ne s'intersecte pas</b> (pas de nœud ni d'arête revisité).</li><li><b>Longueur</b> (nombre de hops) : nombre d'arêtes traversées.</li></ul>`,['plus-court-chemin']);
def(C,G,'plus-court-chemin','Plus court chemin et diamètre','Chemin avec le moins d’arêtes ; diamètre = plus long des plus courts chemins.',`
<ul><li><b>Plus court chemin</b> : chemin avec le plus petit nombre d'arêtes ; sa longueur = <b>plus courte distance</b>. Pas forcément unique, et n'existe pas entre nœuds déconnectés.</li><li><b>Diamètre</b> : longueur du <b>plus long des plus courts chemins</b> (parmi les paires connectées).</li></ul>
<p>Applications : small world, performance entre deux hôtes Internet.</p>`,['marche-chemin','bfs','small-world','proximite']);
def(C,G,'composantes','Composantes (WCC, SCC)','Parties déconnectées d’un réseau ; en orienté : faiblement ou fortement connexes.',`
<p>Un réseau peut avoir plusieurs <b>composantes</b> déconnectées : aucun chemin entre deux nœuds de composantes différentes.</p>
<h4>En réseau orienté</h4><ul><li><b>WCC</b> (weakly connected) : on <b>ignore la direction</b> des arcs.</li><li><b>SCC</b> (strongly connected) : on la prend en compte. A et B sont fortement connectés s'il y a un chemin de A à B <b>et</b> de B à A. SCC = sous-ensemble <b>maximal</b> où c'est vrai pour chaque paire. Toute SCC de plus d'un nœud contient au moins un <b>cycle</b>.</li></ul>`,['in-out','giant']);
def(C,G,'in-out','Out-component et in-component','Nœuds atteignables depuis A / nœuds qui peuvent atteindre A ; SCC(A) = leur intersection.',`
<ul><li><b>Out-component</b> de A : nœuds <b>atteignables depuis A</b> par des chemins orientés (dépend du nœud de départ).</li><li><b>In-component</b> de A : nœuds qui <b>peuvent atteindre A</b>.</li></ul>
<p class="callout">SCC de A = <b>out-component ∩ in-component</b> de A.</p>`,['composantes']);

G='Centralité et clustering';
def(C,G,'centralite','Centralité : vue d’ensemble','Mesures de l’importance d’un nœud : degré, vecteur propre, Katz, PageRank, proximité, intermédiarité.',`
<p>Les mesures de centralité quantifient l'<b>importance</b> d'un nœud : personnes influentes, nœuds clés d'Internet ou d'une ville, foyers d'infection. Développées d'abord pour l'analyse des réseaux sociaux.</p>
<div class="tablewrap"><table><tr><th>Mesure</th><th>Idée</th></tr>
<tr><td>Degré</td><td>nombre de voisins</td></tr><tr><td>Vecteur propre</td><td>être connecté à des nœuds importants</td></tr><tr><td>Katz</td><td>vecteur propre + centralité « gratuite »</td></tr><tr><td>PageRank</td><td>Katz, divisé par le degré sortant de chaque voisin</td></tr><tr><td>Proximité</td><td>être proche de tous les autres</td></tr><tr><td>Intermédiarité</td><td>être sur les plus courts chemins des autres</td></tr></table></div>
<p>Explorez-les sur le graphe interactif de ce chapitre.</p><div class="callout plus">Dans les slides, les formules sont des images. Celles des fiches suivantes sont celles du livre de Newman, sur lequel le cours est basé, avec la même notation.</div>`,['centralite-degre','vecteur-propre','katz','pagerank','proximite','intermediarite']);
def(C,G,'centralite-degre','Centralité de degré','La plus simple : le degré (entrant ou sortant selon le cas).',`
<p>Mesure la plus simple : le <b>degré</b> du nœud (entrant ou sortant en orienté).</p><ul><li>Réseau social : beaucoup d'amis ou de followers → plus d'influence.</li><li>Recherche : le <b>nombre de citations</b> d'un article (degré entrant du réseau de citations) mesure son impact.</li></ul>`,['degre','vecteur-propre']);
def(C,G,'vecteur-propre','Centralité de vecteur propre','Score proportionnel à la somme des scores des voisins : x est vecteur propre de A.',`
<p>Le score d'un nœud est <b>proportionnel à la somme des scores de ses voisins</b> : être connecté à des nœuds importants rend important.</p>
<span class="formula">x_i = κ⁻¹ Σ_j A_ij x_j     ⇔     A·x = κ·x</span>
<p>x est donc un <b>vecteur propre</b> de la matrice d'adjacence (celui de la plus grande valeur propre κ). Problème en orienté : un nœud de degré entrant nul a un score nul, qu'il transmet nul aux autres.</p>`,['katz','centralite-degre']);
def(C,G,'katz','Centralité de Katz','Comme le vecteur propre, plus une petite centralité « gratuite » pour chaque nœud.',`
<p>Comme la centralité de vecteur propre, avec en plus un petit montant de <b>centralité gratuite</b> β pour chaque nœud, quelle que soit sa position :</p>
<span class="formula">x_i = α Σ_j A_ij x_j + β</span>
<p>Même un nœud de degré entrant 0 a une centralité qu'il peut transmettre.</p>`,['vecteur-propre','pagerank']);
def(C,G,'pagerank','PageRank','Katz où la centralité transmise est divisée par le degré sortant : algorithme de Google.',`
<p><b>Problème de Katz</b> : un nœud très central qui pointe vers un million d'autres leur donne à tous une grande centralité (ex. un vendeur référencé par Amazon mérite-t-il une centralité élevée ?).</p>
<p><b>PageRank</b> résout ça : la centralité qu'un nœud transmet est <b>divisée par son degré sortant</b>.</p>
<span class="formula">x_i = α Σ_j A_ij x_j / k_j_out + β</span>
<p>C'est l'algorithme de <b>Google Search</b> pour estimer l'importance des pages web.</p>
<div class="callout exam">PageRank est une mesure de <b>centralité</b>, la plus proche de la <b>centralité de Katz</b>.</div>`,['katz','web-graphe']);
def(C,G,'proximite','Centralité de proximité (closeness)','Inverse de la distance moyenne d’un nœud à tous les autres ; version harmonique si plusieurs composantes.',`
<span class="formula">ℓ_i = (1/n) Σ_j d_ij        C_i = 1 / ℓ_i</span>
<p>ℓ<sub>i</sub> = distance minimale <b>moyenne</b> de i à tous les autres. Plus elle est petite, plus i est central. Ex. réseau d'acteurs : Christopher Lee a la plus grande proximité (0,41) grâce à plus de 200 films.</p>
<h4>Problème : plusieurs composantes</h4><p>Des distances infinies donnent C<sub>i</sub> = 0. Moyenner seulement dans la composante favorise les petites composantes. Solution : la <b>moyenne harmonique</b> (moyenne des inverses des distances, 1/∞ = 0) :</p>
<span class="formula">C_i = (1/(n−1)) Σ_{j≠i} 1/d_ij</span>`,['plus-court-chemin','intermediarite']);
def(C,G,'intermediarite','Centralité d’intermédiarité (betweenness)','Nombre de fois où un nœud est sur un plus court chemin entre deux autres.',`
<span class="formula">x_i = Σ_{s,t} n_st^i / g_st</span>
<p>n<sub>st</sub><sup>i</sup> = nombre de plus courts chemins entre s et t qui passent par i ; g<sub>st</sub> = nombre total de plus courts chemins entre s et t.</p>
<p>Attention aux <b>conventions</b> : dans le livre de Newman, la somme porte sur toutes les paires, y compris s = t et les chemins dont i est une extrémité. L'indice de l'examen 2024 (« le nombre total de plus courts chemins est n(n+1)/2 ») suit cette convention. Beaucoup d'autres sources, et l'explorateur de ce site, excluent les paires où i est une extrémité. Suivez la convention de l'énoncé.</p><p>Les nœuds à forte intermédiarité contrôlent le <b>flux d'information</b> : ils peuvent lire les messages qui passent, ou se faire payer pour les transmettre.</p>
<div class="callout exam">Elle mesure « le nombre de fois où un nœud est un point de passage le long du chemin le plus court entre deux autres nœuds ».</div>`,['proximite','plus-court-chemin']);
def(C,G,'clustering','Coefficient de clustering','Probabilité que deux voisins d’un même nœud soient connectés : C = 3·triangles / triplets connectés.',`
<p>Mesure la <b>transitivité</b> : « les amis de mes amis sont-ils mes amis ? ». C'est la probabilité que deux nœuds soient connectés <b>sachant qu'ils ont un voisin en commun</b> = fraction des chemins de longueur 2 qui sont fermés.</p>
<span class="formula">C = 3 × (nombre de triangles) / (nombre de triplets connectés)</span>
<ul><li>C = 1 → transitivité parfaite ; C = 0 → aucun triangle</li><li>Réseaux sociaux : 0,1 à 0,2 ; Internet (AS) : 0,035 ; physiciens : 0,45</li></ul>
<span class="formula">local : C_i = (triangles contenant i) / (paires de voisins distincts de i)</span>
<p>Les nœuds de grand degré ont souvent un clustering local plus faible (C<sub>i</sub> ∝ k<sup>−0,75</sup> ou k<sup>−1</sup>).</p>
<div class="callout exam">Le clustering global est <b>proportionnel au nombre de triangles</b>. C=1 = transitivité parfaite (et pas « aucun triangle »).</div>`,['triadic','degre']);
def(C,G,'triadic','Triadic closure','Une triade ouverte se ferme : deux nœuds qui ont un voisin commun finissent par se connecter.',`
<p>Une <b>triade ouverte</b> (A–B et B–C, mais pas A–C) se <b>ferme</b> par l'ajout de l'arête A–C, créant un triangle. Ex. deux chercheurs commencent à collaborer par l'intermédiaire d'un troisième.</p>
<p>C'est pourquoi le clustering des réseaux sociaux est <b>bien plus grand</b> que dans un réseau aléatoire (physiciens : 0,45 au lieu de 0,0023 si aléatoire). Il peut aussi être plus petit (Internet : 0,035 au lieu de 0,84) ou similaire (Web).</p>
<div class="callout exam">Si deux personnes qui ont un ami commun deviennent amies, c'est un cas de <b>triadic closure</b>.</div>`,['clustering','reseaux-sociaux']);

G='Parcours de graphe';
def(C,G,'bfs','BFS (parcours en largeur)','Explorer la source, puis ses voisins, puis les voisins des voisins… avec une file : donne les distances.',`
<p><b>Breadth-first search</b> explore un nœud source, puis ses successeurs, puis les successeurs non explorés des successeurs…</p>
<ol><li>Mettre la source dans la <b>file</b> ;</li><li>retirer le nœud du début de la file ;</li><li>mettre tous ses voisins <b>non explorés</b> dans la file ;</li><li>si la file n'est pas vide, retour à 2.</li></ol>
<p>BFS calcule les <b>distances</b> de tous les nœuds depuis la source dans un graphe <b>non pondéré</b> (orienté ou non). Utilisé par les crawlers web.</p>`,['dfs','plus-court-chemin','web-graphe']);
def(C,G,'dfs','DFS (parcours en profondeur)','Suivre chaque chemin jusqu’à un cul-de-sac avant de revenir en arrière (pile).',`
<p><b>Depth-first search</b> explore chaque chemin <b>jusqu'au bout</b> (cul-de-sac) avant de revenir en arrière (pile / récursion).</p><p>Application simple : déterminer s'il existe un chemin d'un sommet à un autre.</p><div class="callout exam">« Principale différence entre BFS et DFS ? » (2024) : BFS explore <b>par niveaux</b> (tous les voisins d'abord, avec une file), DFS va <b>le plus loin possible</b> le long d'un chemin avant de revenir en arrière (pile). L'exercice demande aussi d'annoter chaque sommet avec son temps de <b>découverte</b> et de <b>fin</b> (quand tous ses voisins ont été explorés), en parcourant les listes d'adjacence par ordre alphabétique.</div>`,['bfs']);

G='Réseaux réels';
def(C,G,'giant','Composante géante','Une composante qui contient la plupart du réseau (souvent plus de 90 %).',`
<p>Les réseaux réels ont presque toujours une <b>composante géante</b> qui contient plus de 50 %, souvent plus de 90 % des nœuds : acteurs 98 %, Internet 100 %, réseau électrique 100 %, e-mails 95 %, protéines 69 %.</p>
<p>En orienté : généralement une grande WCC, une grande SCC et beaucoup de petites. Plus grande SCC du Web : 28 % (2000), ~50 % (2012).</p>`,['composantes']);
def(C,G,'small-world','Effet petit monde','La distance moyenne entre nœuds est petite (environ 3 à 5), même dans d’immenses réseaux.',`
<p>La <b>distance moyenne</b> entre nœuds est remarquablement petite : acteurs 3,5 ; Internet 3,3 ; e-mails 5 ; P2P 4,3. Exception : réseau électrique, 19 (réseau géographique).</p>`,['reseaux-sociaux','plus-court-chemin']);
def(C,G,'distribution-degres','Distribution des degrés et hubs','p_k = fraction des nœuds de degré k ; la plupart ont un petit degré, quelques hubs en ont énormément.',`
<p><b>p<sub>k</sub></b> = fraction des nœuds de degré k = probabilité qu'un nœud pris au hasard ait le degré k. Ex. : p₁ = 1/6, p₂ = 3/6, p₃ = 1/6, p₄ = 1/6.</p>
<p>Internet (AS) : la plupart des nœuds ont un degré 1 ou 2, mais une <b>longue queue</b> de nœuds de très grand degré, les <b>hubs</b> (un AS de degré 2407 est relié à 12 % du réseau).</p>`,['scale-free','degre']);
def(C,G,'scale-free','Réseaux sans échelle (scale-free)','Les degrés suivent une loi de puissance p_k ~ k^(−γ), avec γ entre 2 et 3.',`
<span class="formula">p_k ~ k^(−γ)    (γ généralement entre 2 et 3)</span>
<p>Un <b>scale-free network</b> a une distribution des degrés en <b>loi de puissance</b> (aussi appelée distribution de Pareto ou loi de Zipf). Très courant : Web, réseaux sociaux, acteurs. Pas forcément vraie pour les petits k.</p>
<p>Les centralités de vecteur propre et d'intermédiarité suivent aussi environ une loi de puissance ; la <b>proximité non</b> (bornée entre ~1/log n et 1, distribution irrégulière).</p>
<div class="callout exam">Examen 2024 : la <b>loi de puissance</b> sert à modéliser le phénomène de popularité.</div><div class="callout warn">La notion de « popularité » venait du cours 7 (applications de la théorie des réseaux), qui n'a pas eu lieu cette année. Ce qui est dans vos slides : les degrés des réseaux scale-free suivent une loi de puissance.</div>`,['distribution-degres']);

/* Liens transversaux utiles */
N['reseau-def'].rel.push('graphe');
