// ponts-visuels.js — Ponts visuels de L'Étincelle (ME01-B, 12 nov. 2026 ;
// 6e pont proposé, ME01-E, 13 nov. 2026 — COPIE de travail, jamais le
// module vérifié de ME01-B).
// Les 5 ponts d'HP branchés sur le mécanisme existant (transitions.js +
// pont-fissure), PLUS le 6e pont proposé (Train de bois, non hivernal,
// pour les transitions permanentes B1–B5 — voir DECISION-6E-PONT-13nov-2026.md).
// ESM, 0 dépendance, 0 asset externe, 0 DOM obligatoire :
// le module fonctionne sans navigateur (horloge injectable, échantillonneur
// de chemin en math pure) et se monte sur un document réel ou document-like.
//
// Sources (lues, jamais modifiées) :
//  - les 5 ponts : workspace/mega-jeux-ambiance-fetes-11nov-2026/
//    ponts-entre-cartes-hp.html (7 308 o, SHA-256 8262bd0a…) — nom, d, dur,
//    ease, f/b/r, décor SVG et véhicule SVG repris EXACTEMENT ; seule la
//    silhouette partagée `SP` reçoit le ruban rouge (Q-ME-8, ci-dessous).
//  - la table : PROPOSITION-TABLE-PONTS-HISTOIRE-12nov-2026.md, approuvée
//    par HP le 12 nov. 16 h 26 (Q-ME-1 = A) — 9 étapes approuvées + 3
//    étapes proposées (ME01-E, Train de bois), voir TABLE.
//  - le mécanisme : fondation/transitions.js — creerTransitions() ;
//    la traversée visuelle habille entrerViaPont / sortirViaPont, qui
//    jouent le walk de l'étincelle puis traversent la fissure générique
//    A↔B (700 ms, 200 ms en mouvement réduit).
//
// Décisions appliquées (HP, 12 nov. 2026) :
//  - Q-ME-8 : la silhouette dorée provisoire #ffd66b garde sa forme et
//    reçoit un petit ruban rouge des Fêtes (nœud #c8102e), défini UNE fois
//    dans le groupe étincelle partagé SP — présent sur les 7 véhicules
//    (5 d'HP + le Train de bois proposé + le Courrier provisoire).
//    Q66 (apparence officielle) n'est pas tranchée : rien d'autre n'est
//    inventé.
//  - Q84 : mouvement réduit → durée visuelle 0, position finale atteinte,
//    statut annoncé, mécanisme appelé avec mouvementReduit (200 ms).
//
// 6e pont PROPOSÉ (ME01-E, 13 nov. 2026 — décision d'HP en attente, voir
// DECISION-6E-PONT-13nov-2026.md) : « Train de bois » (id `train`,
// 3 000 ms). Petit train-jouet en bois du grenier, à vapeur, lanterne en
// phare avant : le bois colle au grenier (B1) et à la cabane à sucre de B2,
// la vapeur colle à l'évaporation (B2), le wagon porte la lettre (B3),
// la voie en bois et les rivets de laiton collent à l'histoire de l'IA
// (B4, le train suit sa voie comme une suite de faits, un par un).
// AUCUN sapin, AUCUNE neige : décor non hivernal (bois + laiton + vapeur).
// Le ruban rouge Q-ME-8 est repris (SP partagé, 1× par véhicule).
// Entrées de table proposées : B1→B2, B2→B3, B3→B4 en Train de bois.
// Le vol B1→B4 (pont null, refus `vol-sans-pont`) RESTE le repli : si HP
// refuse le pont, la table approuvée s'applique telle quelle.
//
// 7e pont — PONT COURRIER (chantier 2, 19 nov. 2026 — décision HP
// 17 nov. 10 h 08, DECISIONS-F2 Q7 : « une lettre emporte Étincelle
// en enveloppe géante jusqu'au bureau »). MÉCANISME SEULEMENT, sur
// cette copie : l'entrée `courrier` existe dans PONTS et la table
// F1→F2 pointe dessus. VISUEL DÉDIÉ À VENIR : l'enveloppe géante
// n'existe pas encore (pas réaliste ce soir) et aucun nouveau véhicule
// n'est dessiné ici — voir l'entrée `courrier` (replis explicites :
// d/rail et décor repris du Traîneau, véhicule = étincelle seule).
//
// Règles de branchement (ce module ne touche à aucun fichier existant) :
//  - traverserEtape({de, vers}) cherche l'étape dans TABLE (ordre aller).
//    Le pont de l'étape vient de TABLE, sauf `pont` explicite (choix libre
//    d'un bouton de pont, comme la page source).
//  - B1→B4 est le VOL : pont null — la traversée retourne
//    {ok:false, raison:"vol-sans-pont"} sans rien démarrer (ni mécanisme,
//    ni animation). Le vol n'est pas un pont : il n'a ni décor ni durée.
//  - Sens : chaque pont va dans les deux sens (bouton Sens). L'Échelle
//    est le seul pont à sens retour par défaut (retour:true) : la choisir
//    bascule en retour ; re-choisir un autre pont remet le sens selon le
//    bouton Sens (pas de sens retour collé). Un tap Sens APRÈS le choix
//    de l'Échelle permet de la traverser en aller : la règle du retour
//    par défaut ne s'applique qu'au choix, jamais contre un tap explicite.
//  - Aller : transitions.entrerViaPont({de:"A", vers:"B"}) ;
//    retour : transitions.sortirViaPont({de:"B", vers:"A"}). Les codes
//    tableaux (Lanterne, B1…) restent dans la couche visuelle ; la fissure
//    mécanisme reste A↔B. La porte fermée sans clé ne peut pas se produire
//    ici (aller part de A, retour arrive en A — la fissure est ouverte) ;
//    elle est documentée, pas testée comme un cas atteignable.
//  - Refus du mécanisme (pont-absent, marche refusée, deja-en-cours,
//    porte-fermee) : AUCUNE animation visuelle ne démarre et la raison est
//    retournée. Les refus immédiats sont détectés par une porte de
//    microtâches avant le premier cadre ; un refus tardif (traversée
//    étrangère du même pont pendant la marche) annule le visuel en cours
//    et remet le véhicule au départ — cas résiduel, voir limites.
//  - Garde busy : une seule traversée à la fois. Tout appel pendant une
//    traversée retourne {ok:false, raison:"deja-en-cours"} sans rien changer.
//  - Un seul état joué à la fois : la traversée ne joue que l'état walk
//    de l'étincelle, via le mécanisme. Jamais d'état Gepeto/Pixel ici.
//    Pixel ne bloque jamais : ce module ne touche pas à la poursuite.
//  - La promesse de traverserEtape se résout quand l'animation visuelle
//    se termine ET que le mécanisme a répondu ok. Résultat :
//    {ok, pont, de, vers, sens, dureeMsVisuelle, dureeMsMecanisme, raison}.
//
// Testabilité Node SANS navigateur :
//  - horloge injectable {maintenant, attendre, raf} (défauts :
//    performance.now / setTimeout / requestAnimationFrame).
//  - échantillonneur de chemin Bézier cubique intégré (math pure, pas de
//    getTotalLength, déterministe, DOM-free) ; les 5 rails sont
//    pré-calculés à la création (32 subdivisions par segment).
//  - mount() accepte un document-like injecté (querySelector /
//    createElement) : le testeur monte le module avec un faux DOM. Contrat
//    minimal des éléments : textContent, innerHTML, setAttribute,
//    getAttribute, append/appendChild, onclick. mount() retourne les
//    poignées (boutons, bouton Sens, statut) pour piloter sans vrai DOM.
//  - L'hôte conduit le gestionnaire (tick) : en navigateur, la page démo
//    fait tourner une boucle rAF tant que busy est vrai (voir
//    ponts-visuels.html, onDemarrage) ; en Node, le testeur appelle
//    gestionnaire.tick() entre les images.
//
// Limites honnêtes :
//  - Le module ne connaît que les 12 étapes de TABLE : toute autre paire
//    retourne {ok:false, raison:"etape-inconnue"} (ex. F4→Lanterne, qui
//    passe par le bouton Sens sur un pont choisi, pas par une étape).
//  - La marche (walk, 700 ms) est jouée par le mécanisme AVANT la fissure
//    (700 ms) : le mécanisme complet dure ~1 400 ms ; le visuel (2 600 à
//    4 200 ms) est plus long et domine la promesse, sauf en mouvement
//    réduit (visuel 0 ms, mécanisme 200 ms).
//  - Le rail de l'Échelle est "M95 100L265 420" (A→B), comme dans la page
//    source (son dec() met rail("M95 100L265 420") alors que son d va de
//    B vers A) : l'échantillonnage se fait toujours dans le sens A→B.
//  - Écart relevé vs le résumé de la préparation §1 : le véhicule du
//    Traîneau dans le code source n'a qu'UN cadeau (bleu #1d4e89) ; le
//    résumé disait 2 (bleu + vert). Le code fait foi : 1 cadeau, repris tel quel.

// --- Points fixes de la scène (source) ---
export const POINT_A = { x: 95, y: 100 };
export const POINT_B = { x: 265, y: 420 };

// --- Silhouette partagée de l'étincelle (source + ruban rouge Q-ME-8) ---
// Le ruban est défini UNE fois ici : il apparaît sur les 7 véhicules.
// Petit nœud rouge #c8102e au-dessus de la silhouette dorée #ffd66b.
const SP =
  '<g><circle r="15" fill="url(#hal)"/><circle r="5" fill="#ffd66b"/>' +
  '<ellipse cx="-7" cy="-3" rx="6" ry="2.4" fill="#fff" opacity=".7"/>' +
  '<ellipse cx="7" cy="-3" rx="6" ry="2.4" fill="#fff" opacity=".7"/>' +
  '<g fill="#c8102e"><path d="M-1 -13 L-8 -18 L-8 -9 Z"/><path d="M1 -13 L8 -18 L8 -9 Z"/>' +
  '<circle cx="0" cy="-13" r="2.2"/></g></g>';

// --- Bâtisseurs de décor (source, purs bâtisseurs de chaînes) ---
const route = (d, a, b, w) =>
  '<path d="' + d + '" fill="none" stroke="' + a + '" stroke-width="' + (w + 8) + '" stroke-linecap="round"/>' +
  '<path d="' + d + '" fill="none" stroke="' + b + '" stroke-width="' + w + '" stroke-linecap="round"/>';
const rail = (d) => '<path id="rail" d="' + d + '" fill="none" stroke="none"/>';
const arb = (p) =>
  p.map(([x, y]) => '<path d="M' + x + ' ' + y + 'l-9 20h18zM' + x + ' ' + (y - 12) + 'l-7 16h14z" fill="#14653a"/>').join("");
function echelleDecor() {
  const S = [95, 100], E = [265, 420];
  const dx = E[0] - S[0], dy = E[1] - S[1], L = Math.hypot(dx, dy);
  const ux = dx / L, uy = dy / L, nx = -uy * 13, ny = ux * 13;
  let s = '<g stroke="#a5784a" stroke-linecap="round">' +
    '<line x1="' + (S[0] + nx) + '" y1="' + (S[1] + ny) + '" x2="' + (E[0] + nx) + '" y2="' + (E[1] + ny) + '" stroke-width="6"/>' +
    '<line x1="' + (S[0] - nx) + '" y1="' + (S[1] - ny) + '" x2="' + (E[0] - nx) + '" y2="' + (E[1] - ny) + '" stroke-width="6"/>';
  for (let t = 20; t < L - 10; t += 24) {
    const x = S[0] + ux * t, y = S[1] + uy * t;
    s += '<line x1="' + (x + nx) + '" y1="' + (y + ny) + '" x2="' + (x - nx) + '" y2="' + (y - ny) + '" stroke-width="4"/>';
  }
  return s + '</g>';
}
const smoothstep = (t) => t * t * (3 - 2 * t);

// --- Les 5 ponts (source, EXACT : nom, d, dur, ease, f/b/r, décor, véhicule)
//       + le 6e pont proposé (train, ME01-E)
//       + le 7e pont provisoire (courrier, chantier 2, 19 nov. 2026) ---
export const PONTS = {
  glissade: {
    id: "glissade", nom: "Glissade",
    d: "M95 100C95 220 265 300 265 420",
    rail: "M95 100C95 220 265 300 265 420",
    dur: 2600, ease: (t) => 0.3 * t + 0.7 * t * t, f: 10, b: 1, r: 8,
    dec() {
      return route(this.d, "#2f86b8", "#cfeaff", 22) +
        '<path d="' + this.d + '" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 14" stroke-linecap="round"/>' +
        arb([[40, 200], [330, 250], [60, 330], [320, 150]]) + rail(this.d);
    },
    veh: '<ellipse cy="10" rx="18" ry="5" fill="#ffc83d"/><g transform="translate(0 -4)">' + SP + '</g>',
  },
  luge: {
    id: "luge", nom: "Luge",
    d: "M95 100C20 170 170 200 120 260C70 320 250 340 265 420",
    rail: "M95 100C20 170 170 200 120 260C70 320 250 340 265 420",
    dur: 3200, ease: smoothstep, f: 14, b: 2, r: 12,
    dec() {
      return route(this.d, "#8fb6d4", "#f4f9fd", 20) +
        arb([[300, 170], [40, 260], [300, 330], [190, 320]]) + rail(this.d);
    },
    veh: '<path d="M-22 16Q-30 16-28 8M-22 16H24Q32 16 30 8" stroke="#c98b00" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<rect x="-18" y="4" width="38" height="8" rx="3" fill="#c8102e"/><g transform="translate(0 -6)">' + SP + '</g>',
  },
  traineau: {
    id: "traineau", nom: "Traîneau",
    d: "M95 100C95 180 120 220 180 250C240 280 265 330 265 420",
    rail: "M95 100C95 180 120 220 180 250C240 280 265 330 265 420",
    dur: 3400, ease: smoothstep, f: 22, b: 4, r: 5,
    dec() {
      return route(this.d, "#b7d3ea", "#eaf4fb", 26) +
        '<path d="' + this.d + '" transform="translate(-6 0)" fill="none" stroke="#b7d3ea" stroke-width="2"/>' +
        '<path d="' + this.d + '" transform="translate(6 0)" fill="none" stroke="#b7d3ea" stroke-width="2"/>' +
        arb([[40, 230], [320, 200], [70, 360], [320, 320]]) + rail(this.d);
    },
    // 1 seul cadeau dans le code source (bleu #1d4e89) — voir limites en tête.
    veh: '<path d="M-30 18Q-38 16-34 8M-30 20H30Q40 20 36 8" stroke="#ffc83d" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M-28 2C-28 14-18 18-6 18H26C34 18 36 10 32 2L26 8H-18Z" fill="#c8102e"/>' +
      '<rect x="-6" y="-10" width="14" height="12" fill="#1d4e89"/><g transform="translate(-14 -10)">' + SP + '</g>',
  },
  echelle: {
    id: "echelle", nom: "Échelle",
    d: "M265 420L95 100",
    rail: "M95 100L265 420",
    dur: 3600, ease: (t) => t, f: 60, b: 3, r: 4, retour: true,
    dec() { return echelleDecor() + rail("M95 100L265 420") + arb([[40, 250], [320, 230]]); },
    veh: '<g transform="translate(0 -4)">' + SP + '</g>',
  },
  teleph: {
    id: "teleph", nom: "Téléphérique",
    d: "M95 100L265 420",
    rail: "M95 100L265 420",
    dur: 4200, ease: smoothstep, f: 6, b: 1.5, r: 7,
    dec() {
      return '<line x1="95" y1="100" x2="265" y2="420" stroke="#9aa3ab" stroke-width="3"/>' +
        [0.33, 0.66].map((t) => {
          const x = 95 + 170 * t, y = 100 + 320 * t;
          return '<path d="M' + x + ' ' + y + 'l-10 40h20z" fill="#6f7881"/>';
        }).join("") + arb([[40, 300], [320, 200]]) + rail(this.d);
    },
    veh: '<line y2="22" stroke="#9aa3ab" stroke-width="3"/>' +
      '<rect x="-22" y="22" width="44" height="32" rx="7" fill="#c8102e"/>' +
      '<rect x="-16" y="28" width="32" height="18" rx="3" fill="#bfe6ff" opacity=".85"/>' +
      '<g transform="translate(0 38)">' + SP + '</g>',
  },
  // 6e pont PROPOSÉ (ME01-E) — Train de bois, non hivernal : voie en bois
  // (2 tons, comme l'échelle), filets de laiton, 4 rivets ; AUCUN sapin,
  // AUCUNE neige. Locomotive-jouet en bois : chaudière, cheminée à vapeur,
  // cabine, phare-lanterne doré ; l'étincelle conduit (SP, ruban rouge).
  train: {
    id: "train", nom: "Train de bois",
    d: "M95 100C140 180 180 230 210 300C230 350 250 390 265 420",
    rail: "M95 100C140 180 180 230 210 300C230 350 250 390 265 420",
    dur: 3000, ease: smoothstep, f: 12, b: 2, r: 6,
    dec() {
      return route(this.d, "#6b4423", "#a5784a", 18) +
        '<path d="' + this.d + '" fill="none" stroke="#ffd66b" stroke-width="2" stroke-dasharray="2 12" stroke-linecap="round" opacity=".8"/>' +
        [[125, 150], [158, 204], [200, 275], [239, 368]].map(([x, y]) =>
          '<circle cx="' + x + '" cy="' + y + '" r="3" fill="#c98b00"/>').join("") +
        rail(this.d);
    },
    veh: '<line x1="-14" y1="14" x2="14" y2="14" stroke="#3a2a1a" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="-14" cy="14" r="6" fill="#3a2a1a"/><circle cx="14" cy="14" r="6" fill="#3a2a1a"/>' +
      '<circle cx="-14" cy="14" r="2" fill="#c98b00"/><circle cx="14" cy="14" r="2" fill="#c98b00"/>' +
      '<rect x="-24" y="-4" width="38" height="14" rx="7" fill="#a5784a" stroke="#7a4c26" stroke-width="2"/>' +
      '<rect x="-22" y="-16" width="6" height="12" fill="#7a4c26"/>' +
      '<circle cx="-19" cy="-22" r="4" fill="#fff" opacity=".6"/><circle cx="-16" cy="-29" r="3" fill="#fff" opacity=".5"/>' +
      '<rect x="14" y="-16" width="16" height="26" rx="3" fill="#7a4c26"/>' +
      '<rect x="17" y="-12" width="10" height="8" rx="2" fill="#bfe6ff" opacity=".85"/>' +
      '<circle cx="-27" cy="-2" r="4" fill="#ffd66b" stroke="#c98b00" stroke-width="2"/>' +
      '<g transform="translate(22 -24)">' + SP + '</g>',
  },
  // 7e pont — PONT COURRIER (chantier 2, 19 nov. 2026 ; décision HP
  // 17 nov. 10 h 08, DECISIONS-F2 Q7 : « une lettre emporte Étincelle
  // en enveloppe géante jusqu'au bureau »).
  // PROVISOIRE — VISUEL DÉDIÉ À VENIR : l'enveloppe géante n'existe
  // pas encore et aucun nouveau véhicule n'est dessiné ici. Replis
  // explicites, primitives déjà présentes dans ce fichier uniquement :
  //  - d / rail : repris VERBATIM du Traîneau (l'ancienne route F1→F2),
  //    donc même géométrie, même échantillonneur, même trajet ;
  //  - dec() : délégué au décor du Traîneau (route + sapins de la même
  //    route) via PONTS.traineau.dec.call(this) — this.d identique ;
  //  - veh : étincelle seule (SP, ruban rouge Q-ME-8), comme l'Échelle —
  //    aucun véhicule dessiné, en attendant l'enveloppe géante ;
  //  - f / b / r : repris du Traîneau (22 / 4 / 5), même mouvement ;
  //  - dur 3800 ms : dans la plage des autres ponts (2600–4200 ms),
  //    valeur unique (aucun autre pont à 3800 ms).
  // Mécanisme seulement : la traversée F1→F2 (aller comme retour) passe
  // par ce pont ; le Traîneau garde B7→F1.
  courrier: {
    id: "courrier", nom: "Courrier",
    d: "M95 100C95 180 120 220 180 250C240 280 265 330 265 420",
    rail: "M95 100C95 180 120 220 180 250C240 280 265 330 265 420",
    dur: 3800, ease: smoothstep, f: 22, b: 4, r: 5,
    dec() { return PONTS.traineau.dec.call(this); },
    veh: '<g transform="translate(0 -4)">' + SP + '</g>',
  },
};

// --- Table du voyage approuvé (Q-ME-1 = A, HP 12 nov. 16 h 26) ---
// 12 étapes, ordre aller. pont:null = le VOL (B1→B4, pas de pont).
// ME01-E (proposé, décision HP en attente) : B1→B2, B2→B3, B3→B4 en Train
// de bois. L'entrée vol B1→B4 est CONSERVÉE telle quelle : c'est le repli
// si HP refuse le 6e pont (le vol reste alors la transition permanente).
// Chantier 2 (19 nov. 2026, décision HP 17 nov. Q7) : F1→F2 passe du
// Traîneau au pont Courrier ; le Traîneau garde B7→F1.
// Le retour F4→La Lanterne n'est pas une étape : chaque pont va dans les
// deux sens (bouton Sens), l'échelle redescend par défaut.
export const TABLE = [
  { de: "Lanterne", vers: "B1", pont: "echelle" },
  { de: "B1", vers: "B2", pont: "train" },
  { de: "B2", vers: "B3", pont: "train" },
  { de: "B3", vers: "B4", pont: "train" },
  { de: "B1", vers: "B4", pont: null, vol: true },
  { de: "B4", vers: "B5", pont: "teleph" },
  { de: "B5", vers: "B6", pont: "glissade" },
  { de: "B6", vers: "B7", pont: "luge" },
  { de: "B7", vers: "F1", pont: "traineau" },
  { de: "F1", vers: "F2", pont: "courrier" },
  { de: "F2", vers: "F3", pont: "teleph" },
  { de: "F3", vers: "F4", pont: "luge" },
];

// --- CSS du module : boutons natifs, hauteur tactile ≥ 48 px (standard HP) ---
export const CSS_PONTS_VISUELS =
  "/* Ponts visuels (ME01-B) : boutons natifs, hauteur tactile >= 48 px. */\n" +
  "#bar button{min-height:48px}\n" +
  "#sens{min-height:48px}\n" +
  ".ponts-etapes button{min-height:48px}\n";

// --- Échantillonneur de chemin Bézier cubique (math pure, DOM-free) ---
const SOUS_DIVISIONS = 32;
function pointCubique(seg, t) {
  const u = 1 - t;
  return {
    x: u * u * u * seg.p0.x + 3 * u * u * t * seg.p1.x + 3 * u * t * t * seg.p2.x + t * t * t * seg.p3.x,
    y: u * u * u * seg.p0.y + 3 * u * u * t * seg.p1.y + 3 * u * t * t * seg.p2.y + t * t * t * seg.p3.y,
  };
}
function analyserChemin(d) {
  const segments = [];
  const re = /([MLC])\s*([^MLC]*)/g;
  let m;
  let courant = null;
  while ((m = re.exec(d)) !== null) {
    const nums = (m[2].match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
    if (m[1] === "M") {
      courant = { x: nums[0], y: nums[1] };
    } else if (m[1] === "L") {
      const p = { x: nums[0], y: nums[1] };
      if (courant) {
        segments.push({
          p0: { ...courant },
          p1: { x: courant.x + (p.x - courant.x) / 3, y: courant.y + (p.y - courant.y) / 3 },
          p2: { x: courant.x + 2 * (p.x - courant.x) / 3, y: courant.y + 2 * (p.y - courant.y) / 3 },
          p3: p,
        });
      }
      courant = p;
    } else if (m[1] === "C") {
      for (let i = 0; i + 5 < nums.length; i += 6) {
        const p1 = { x: nums[i], y: nums[i + 1] };
        const p2 = { x: nums[i + 2], y: nums[i + 3] };
        const p3 = { x: nums[i + 4], y: nums[i + 5] };
        if (courant) segments.push({ p0: { ...courant }, p1, p2, p3 });
        courant = p3;
      }
    }
  }
  return segments;
}
// Crée un échantillonneur pour un chemin (d) : { longueur, point(u) }.
// u = 0 (départ) à 1 (arrivée), le long du chemin (longueur d'arc).
export function creerEchantillonneur(d) {
  const segments = analyserChemin(d);
  if (segments.length === 0) return { longueur: 0, point: () => ({ ...POINT_A }) };
  const tables = segments.map((seg) => {
    const pts = [seg.p0];
    let longueur = 0;
    let prev = seg.p0;
    for (let i = 1; i <= SOUS_DIVISIONS; i++) {
      const p = pointCubique(seg, i / SOUS_DIVISIONS);
      longueur += Math.hypot(p.x - prev.x, p.y - prev.y);
      pts.push(p);
      prev = p;
    }
    return { pts, longueur };
  });
  const longueurTotale = tables.reduce((s, t) => s + t.longueur, 0);
  function point(u) {
    const cible = Math.min(1, Math.max(0, u)) * longueurTotale;
    let acc = 0;
    for (let s = 0; s < tables.length; s++) {
      const t = tables[s];
      if (cible <= acc + t.longueur || s === tables.length - 1) {
        const reste = cible - acc;
        let l = 0;
        for (let i = 1; i < t.pts.length; i++) {
          const a = t.pts[i - 1], b = t.pts[i];
          const dl = Math.hypot(b.x - a.x, b.y - a.y);
          if (l + dl >= reste) {
            const k = dl === 0 ? 0 : (reste - l) / dl;
            return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
          }
          l += dl;
        }
        return { ...t.pts[t.pts.length - 1] };
      }
      acc += t.longueur;
    }
    const dernier = tables[tables.length - 1];
    return { ...dernier.pts[dernier.pts.length - 1] };
  }
  return { longueur: longueurTotale, point };
}
export function longueurChemin(d) { return creerEchantillonneur(d).longueur; }
export function echantillonnerChemin(d, u) { return creerEchantillonneur(d).point(u); }

function detecterMouvementReduit() {
  try {
    if (typeof matchMedia !== "undefined") return !!matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch { /* pas de matchMedia : mouvement normal */ }
  return false;
}

// --- Fabrique du module ---
export function creerPontsVisuels(config = {}) {
  const {
    transitions = null, // creerTransitions({gestionnaire, pont, mouvementReduit})
    mouvementReduit = detecterMouvementReduit(),
    horloge = {},
    document: docOption = null,
    onDemarrage = () => {}, // appelée quand une traversée démarre (busy=true)
    onResultat = () => {},  // appelée avec chaque résultat de traverserEtape
  } = config;

  const maintenant = horloge.maintenant ||
    (() => (typeof performance !== "undefined" ? performance.now() : Date.now()));
  const raf = horloge.raf ||
    (typeof requestAnimationFrame !== "undefined"
      ? (cb) => requestAnimationFrame(cb)
      : (cb) => setTimeout(() => cb(maintenant()), 16));
  const attendre = horloge.attendre || ((ms) => new Promise((res) => setTimeout(res, ms)));

  // Rails pré-calculés (A→B), un échantillonneur par pont.
  const echantillonneurs = {};
  for (const id of Object.keys(PONTS)) echantillonneurs[id] = creerEchantillonneur(PONTS[id].rail);

  let busy = false;
  let sensBouton = false; // état du bouton Sens (préférence persistante)
  let sensRetour = false; // sens effectif (bouton Sens, sauf Échelle qui force retour)
  let sensExplicite = false; // vrai si Sens a été tapé depuis le dernier choix de pont
  let pontCourant = "glissade";
  let etapeCourante = TABLE[0];
  let statutTexte = "";
  let positionVehicule = { ...POINT_A, rotation: 0 };
  let dernierResultat = null;
  let monte = false;
  let refs = { bar: null, sens: null, dec: null, veh: null, st: null };
  let boutons = {};

  function definirStatut(texte) {
    statutTexte = texte;
    if (refs.st) refs.st.textContent = texte;
  }
  function placerVehicule(x, y, rotation) {
    positionVehicule = { x, y, rotation };
    if (refs.veh) refs.veh.setAttribute("transform", "translate(" + x + " " + y + ") rotate(" + rotation + ")");
  }
  function majSens() {
    if (refs.sens) {
      refs.sens.textContent = "Sens : " + (sensRetour ? "retour (B → A)" : "aller (A → B)");
      refs.sens.setAttribute("aria-pressed", sensRetour ? "true" : "false");
    }
  }
  // Montre le décor + véhicule d'un pont, véhicule au point de départ du sens.
  function montrer(pontId) {
    const pont = PONTS[pontId];
    if (!pont) return;
    pontCourant = pontId;
    if (refs.dec) refs.dec.innerHTML = pont.dec();
    if (refs.veh) refs.veh.innerHTML = pont.veh;
    const dep = sensRetour ? POINT_B : POINT_A;
    placerVehicule(dep.x, dep.y, 0);
  }
  // Règle du sens (source + T-ME-6) : l'Échelle force le retour ; sinon le
  // sens suit le bouton Sens (pas de sens retour collé).
  function appliquerRegleSens(pontId) {
    sensRetour = PONTS[pontId] && PONTS[pontId].retour === true ? true : sensBouton;
    majSens();
  }
  function notifierResultat(r) {
    dernierResultat = r;
    try { onResultat(r); } catch { /* l'hôte ne casse jamais le jeu */ }
  }
  function refus(raison, extra = {}) {
    const r = {
      ok: false, pont: extra.pont || null, de: extra.de || null, vers: extra.vers || null,
      sens: sensRetour ? "retour" : "aller", dureeMsVisuelle: 0, dureeMsMecanisme: 0, raison,
    };
    notifierResultat(r);
    return r;
  }

  // Animation visuelle d'un pont (boucle rAF, ou immédiate si réduit).
  // Retourne { promesse, annuler } ; la promesse se résout {ok} à la fin.
  function animerVisuel(pontDef, sens, dureeMs) {
    let resolu = false;
    let _resolve = null;
    const promesse = new Promise((resolve) => { _resolve = resolve; });
    function terminer(resultat) {
      if (resolu) return;
      resolu = true;
      _resolve(resultat);
    }
    const echant = echantillonneurs[pontDef.id];
    function image(t) {
      const e = pontDef.ease(t);
      const u = sens === "retour" ? 1 - e : e;
      const q = echant.point(u);
      placerVehicule(q.x, q.y + Math.sin(t * pontDef.f) * pontDef.b, Math.sin(t * pontDef.f * 0.7) * pontDef.r);
    }
    if (dureeMs === 0) {
      image(1); // mouvement réduit : position finale, sans attendre
      terminer({ ok: true });
    } else {
      const t0 = maintenant();
      const cadre = (now) => {
        if (resolu) return;
        const t = Math.min(1, (now - t0) / dureeMs);
        image(t);
        if (t < 1) raf(cadre);
        else terminer({ ok: true });
      };
      raf(cadre);
    }
    return {
      promesse,
      annuler() {
        if (resolu) return;
        const dep = sens === "aller" ? POINT_A : POINT_B;
        placerVehicule(dep.x, dep.y, 0);
        terminer({ ok: false, raison: "annulee" });
      },
    };
  }

  const api = {
    get busy() { return busy; },
    get sens() { return sensRetour ? "retour" : "aller"; },
    get sensBouton() { return sensBouton; },
    get pontCourant() { return pontCourant; },
    get etapeCourante() { return { ...etapeCourante }; },
    get statut() { return statutTexte; },
    get positionVehicule() { return { ...positionVehicule }; },
    get dernierResultat() { return dernierResultat ? { ...dernierResultat } : null; },
    get mouvementReduit() { return mouvementReduit; },
    get monte() { return monte; },

    // Point d'un rail (A→B) à la fraction u — exposé pour les tests.
    echantillonner(pontId, u) {
      const echant = echantillonneurs[pontId];
      return echant ? echant.point(u) : null;
    },
    longueurRail(pontId) {
      const echant = echantillonneurs[pontId];
      return echant ? echant.longueur : null;
    },

    // Choisit un pont (décor + véhicule + règle du sens). Ne traverse pas.
    // Refusé pendant une traversée (garde busy, comme basculerSens et
    // traverserEtape) : rien ne change — ni sens, ni décor, ni véhicule.
    choisirPont(pontId) {
      if (busy) return { ok: false, raison: "deja-en-cours" };
      if (!PONTS[pontId]) return { ok: false, raison: "pont-inconnu" };
      appliquerRegleSens(pontId);
      sensExplicite = false;
      montrer(pontId);
      return { ok: true, pont: pontId, sens: sensRetour ? "retour" : "aller" };
    },

    // Bascule le bouton Sens (aller ↔ retour). Refusé pendant une traversée.
    basculerSens() {
      if (busy) return { ok: false, raison: "deja-en-cours" };
      sensBouton = !sensRetour;
      sensRetour = sensBouton;
      sensExplicite = true;
      majSens();
      montrer(pontCourant);
      return { ok: true, sens: sensRetour ? "retour" : "aller" };
    },

    // Sélectionne une étape du voyage (et son pont, sauf le vol).
    // Refusée pendant une traversée (garde busy) : ni étape, ni sens,
    // ni décor ne changent.
    selectionnerEtape(de, vers) {
      if (busy) return { ok: false, raison: "deja-en-cours" };
      const etape = TABLE.find((e) => e.de === de && e.vers === vers);
      if (!etape) return { ok: false, raison: "etape-inconnue" };
      etapeCourante = etape;
      if (etape.pont) { appliquerRegleSens(etape.pont); sensExplicite = false; montrer(etape.pont); }
      return { ok: true, etape: { ...etape }, sens: sensRetour ? "retour" : "aller" };
    },

    // Traversée d'une étape du voyage, branchée sur le mécanisme.
    async traverserEtape({ de, vers, pont: pontChoisi, avecCle } = {}) {
      if (busy) return refus("deja-en-cours", { de, vers });
      const etape = TABLE.find((e) => e.de === de && e.vers === vers);
      if (!etape) return refus("etape-inconnue", { de, vers });
      if (etape.pont === null) return refus("vol-sans-pont", { de, vers }); // le vol : pas de pont
      const pontId = pontChoisi || etape.pont;
      const pontDef = PONTS[pontId];
      if (!pontDef) return refus("pont-inconnu", { de, vers });
      if (!transitions) return refus("pont-absent", { pont: pontId, de, vers });

      // La règle du sens s'applique au CHOIX du pont (choisirPont /
      // selectionnerEtape) et, à la traversée, seulement si Sens n'a pas
      // été tapé explicitement depuis : un tap Sens après le choix de
      // l'Échelle permet de la traverser en aller (pas de retour collé).
      if (!sensExplicite) appliquerRegleSens(pontId);
      const sens = sensRetour ? "retour" : "aller";
      const codeDest = sens === "aller" ? vers : de;
      const dureeMsVisuelle = mouvementReduit ? 0 : pontDef.dur;
      const statutAvant = statutTexte;

      busy = true;
      etapeCourante = etape;
      montrer(pontId);
      definirStatut(pontDef.nom + " : " + (sens === "retour" ? "retour vers la carte " + codeDest + "…" : "vers la carte " + codeDest + "…"));
      try { onDemarrage({ pont: pontId, de, vers, sens }); } catch { /* l'hôte ne casse jamais le jeu */ }

      // Mécanisme (fissure générique A↔B) : démarre maintenant, en parallèle
      // du visuel — mais les refus immédiats (pont-absent, marche refusée)
      // doivent empêcher le visuel de démarrer : porte de microtâches.
      let mecaRegle = null;
      const mecaPromesse = (sens === "aller"
        ? transitions.entrerViaPont({ de: "A", vers: "B", avecCle })
        : transitions.sortirViaPont({ de: "B", vers: "A", avecCle })
      ).then((r) => { mecaRegle = r; return r; });
      await attendre(0);
      await attendre(0);
      await attendre(0);
      if (mecaRegle && !mecaRegle.ok) {
        busy = false;
        definirStatut(statutAvant);
        const r = {
          ok: false, pont: pontId, de, vers, sens,
          dureeMsVisuelle: 0, dureeMsMecanisme: mecaRegle.dureeMs || 0, raison: mecaRegle.raison,
        };
        notifierResultat(r);
        return r;
      }

      const visuel = animerVisuel(pontDef, sens, dureeMsVisuelle);
      // Refus tardif : le visuel s'arrête dès que le mécanisme refuse
      // (le véhicule revient au départ, rien n'est joué).
      const mecaSurveillee = mecaPromesse.then((r) => { if (!r.ok) visuel.annuler(); return r; });
      const [visuelResultat, mecaResultat] = await Promise.all([visuel.promesse, mecaSurveillee]);
      if (!mecaResultat.ok) {
        busy = false;
        definirStatut(statutAvant);
        const r = {
          ok: false, pont: pontId, de, vers, sens,
          dureeMsVisuelle: 0, dureeMsMecanisme: mecaResultat.dureeMs || 0, raison: mecaResultat.raison,
        };
        notifierResultat(r);
        return r;
      }
      // Le visuel a terminé (ou a été annulé après un ok mécanisme : impossible
      // ici — on ne l'annule que sur refus) : position finale + statut arrivé.
      void visuelResultat;
      const fin = sens === "aller" ? POINT_B : POINT_A;
      placerVehicule(fin.x, fin.y, 0);
      definirStatut(pontDef.nom + " : arrivé à la carte " + codeDest + ".");
      busy = false;
      const r = {
        ok: true, pont: pontId, de, vers, sens,
        dureeMsVisuelle, dureeMsMecanisme: mecaResultat.dureeMs || 0, raison: null,
      };
      notifierResultat(r);
      return r;
    },

    // Monte les boutons + la scène dans un document (réel ou document-like).
    // Cherche #bar, #sens, #dec, #veh, #st (mêmes ids que la page source).
    mount(docLike = null) {
      const doc = docLike || docOption || (typeof document !== "undefined" ? document : null);
      if (!doc || typeof doc.querySelector !== "function") return { ok: false, raison: "document-absent" };
      if (monte) return { ok: false, raison: "deja-monte" };
      refs = {
        bar: doc.querySelector("#bar"),
        sens: doc.querySelector("#sens"),
        dec: doc.querySelector("#dec"),
        veh: doc.querySelector("#veh"),
        st: doc.querySelector("#st"),
      };
      // CSS du module (boutons ≥ 48 px), injecté une fois si possible.
      let cssInjecte = false;
      try {
        if (doc.head && typeof doc.createElement === "function") {
          const style = doc.createElement("style");
          style.setAttribute("data-ponts-visuels", "");
          style.textContent = CSS_PONTS_VISUELS;
          if (typeof doc.head.appendChild === "function") { doc.head.appendChild(style); cssInjecte = true; }
          else if (typeof doc.head.append === "function") { doc.head.append(style); cssInjecte = true; }
        }
      } catch { /* CSS non injecté : les boutons restent fonctionnels */ }
      // Boutons de pont (natifs <button>, un par pont).
      boutons = {};
      if (refs.bar && typeof doc.createElement === "function") {
        for (const id of Object.keys(PONTS)) {
          const b = doc.createElement("button");
          b.type = "button";
          b.textContent = PONTS[id].nom;
          b.onclick = () => {
            const choix = api.choisirPont(id);
            if (!choix.ok) return;
            api.traverserEtape({ de: etapeCourante.de, vers: etapeCourante.vers, pont: id });
          };
          if (typeof refs.bar.appendChild === "function") refs.bar.appendChild(b);
          else if (typeof refs.bar.append === "function") refs.bar.append(b);
          boutons[id] = b;
        }
      }
      if (refs.sens) refs.sens.onclick = () => { api.basculerSens(); };
      monte = true;
      majSens();
      montrer(pontCourant);
      return {
        ok: true, cssInjecte, boutons: { ...boutons },
        elementsTrouves: {
          bar: !!refs.bar, sens: !!refs.sens, dec: !!refs.dec, veh: !!refs.veh, st: !!refs.st,
        },
      };
    },
  };
  return api;
}
