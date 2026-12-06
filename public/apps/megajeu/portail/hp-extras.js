// hp-extras.js — Modules fun et partage du portail Étincelle (final, 3 déc. 2026).
//
// Source : copie corrigée du fun-partage du 15 nov. 2026
// (`noel-etincelle-chantier2-19nov-2026/correctif-fun-partage/
// fun-partage-15nov-2026-corrige.html`, SHA-256 5866e0e5…), extraite en
// module ES pour le portail. L'original n'est PAS modifié.
//
// Différences par rapport au fichier corrigé (toutes documentées, voir
// RAPPORT.md § fun-partage) :
//  1. CLÉ UNIFIÉE `hp-pont` : l'état fun vit sous `hp-pont.extras`
//     (objets, ponts, défi, série, son, vibration) au lieu de la clé
//     séparée `hp-extras`. La lecture/écriture fait un read-modify-write
//     de l'objet `hp-pont` entier : `visites`, `mondes`, `version` et
//     `positionCourante` sont préservés. Le pont LOT A (`pont-lot-a/`)
//     conserve les clés de niveau supérieur inconnues en lecture
//     (`normaliserV1` étale `brut`) comme en écriture (`fusionner`),
//     donc `extras` survit aux écritures du portail (vérifié en test
//     T-FUN-... : aller-retour par PlayerProgress).
//  2. 7 PONTS : le pont Courrier rejoint TYPES (décision HP 17 nov.
//     Q7). `defiDuJour` tire désormais `TYPES[(h>>>3)%7]` ; les 6
//     portes du tirage (JOUABLES) sont inchangées — F3, T1, B5, F1, F2,
//     F4 ne sont pas dans le tirage du défi (à trancher par HP).
//  3. AUCUN EFFACEMENT : le bouton de remise à zéro du fichier
//     corrigé est supprimé (contrat du portail final : jamais
//     d'effacement). Aucune fonction d'effacement n'est exposée.
//  4. TU PARTOUT : l'invite d'appui long passe à la 2e personne du
//     singulier (« Touche longuement… »). Aucune 2e personne du pluriel
//     dans le module.
//  5. ANIMATIONS < 300 ms (skill design-hp) : pop 340 ms → 240 ms,
//     confettis 650 ms → 280 ms. Un seul moment fort reste la traversée
//     de pont (portail.js) ; pop + confettis sont des micro-effets.
//  6. PARTAGE : repli presse-papiers ajouté (navigator.share →
//     clipboard.writeText → affichage de la carte) ; le texte reste
//     « À toi de jouer » (TU).
//  7. RECORD DE SÉRIE : `meilleureSerie` persistée (record du retour,
//     pilier 5) ; la série elle-même est inchangée.
//  8. SONS : `son` vaut vrai par défaut (réglage absent = sons doux
//     actifs) ; l'AudioContext est créé paresseusement au premier geste
//     (blip), jamais avant, jamais en boucle. L'utilisateur peut couper
//     avec le bouton « Sons doux » (persisté dans `extras.son`).
//  9. BOUTONS ≥ 48 px : le CSS du portail (`portail.css`) impose
//     48 px à tous les boutons ; le module n'impose plus 44 px.
// 10. TESTABLE EN NODE : les fonctions pures (`hash`, `defiDuJourPour`)
//     n'exigent aucun DOM ; `matchMedia` et `document` sont gardés.
//
// Sons : blips WebAudio originaux (sine 440/660 Hz, < 0,1 s), créés au
// premier geste. Aucune requête externe, aucune dépendance.
const K = "hp-pont";
const SOUS_CLE = "extras";
const RM =
  typeof matchMedia === "function" &&
  matchMedia("(prefers-reduced-motion: reduce)").matches;

export const PORTES = [
  ["B1", "Le vieux grenier", "La Poche-Lanterne", "☀"],
  ["B2", "Système d'évaporation", "Un alambic", "⚗"],
  ["B3", "Lettre vintage", "Une chandelle", "✎"],
  ["B4", "Histoire d'I.A.", "Un circuit", "⌘"],
  ["B5", "La fille de la lune", "Un croissant", "☾"],
  ["B6", "Caribou Run", "Un caribou", "❖"],
  ["B7", "Cherche et Trouve", "Une loupe", "⌕"],
  ["F1", "Village du père Noël", "Un bonnet", "❄"],
  ["F2", "Bureau du Facteur doux", "Un timbre", "✉"],
  ["F3", "Atelier de l'an 3120", "Un engrenage", "⚙"],
  ["F4", "Forêt des merveilles", "Une étoile", "★"],
];
export const JOUABLES = ["B1", "B2", "B3", "B4", "B6", "B7"];
export const PONTS = {
  glissade: [
    "Glissade",
    ["Wô, minute! Ça glisse!", "Accroche-toi à ta tuque!", "Pas pire, la descente!"],
  ],
  luge: [
    "Luge",
    ["Slalom! Penche-toi à gauche!", "Pas pire pour une luge!", "Tiens bon, la courbe arrive!"],
  ],
  traineau: [
    "Traîneau",
    ["Les grelots! Toc, toc, toc!", "Ho, ho… doucement!", "Quelle belle route enneigée!"],
  ],
  echelle: [
    "Échelle",
    ["Un barreau à la fois.", "Ne regarde pas en bas!", "Presque rendu en haut."],
  ],
  teleph: [
    "Téléphérique",
    ["Quelle vue sur les montagnes!", "On balance, on balance…", "Le câble tient bon."],
  ],
  train: [
    "Train de bois",
    ["Tchou-tchou! Tout le monde à bord.", "Le train de bois est à l'heure.", "Prochaine station : la suite."],
  ],
  // 7e pont — Courrier (décision HP 17 nov. Q7 : « une lettre emporte
  // Étincelle en enveloppe géante jusqu'au bureau »). La 1re réplique
  // reprend les mots d'HP ; les 2 autres sont dans le ton du module.
  courrier: [
    "Courrier",
    [
      "Une lettre emporte Étincelle en enveloppe géante !",
      "Timbre collé, c'est parti !",
      "Ta lettre file vers le bureau !",
    ],
  ],
};
export const TYPES = Object.keys(PONTS);

// --- Sauvegarde unifiée `hp-pont` (sous-clé `extras`) ---
export function lireBrut() {
  try {
    if (typeof localStorage === "undefined") return {};
    const brut = localStorage.getItem(K);
    if (!brut) return {};
    const parsed = JSON.parse(brut);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}
export function lire() {
  const brut = lireBrut();
  const ex = brut[SOUS_CLE];
  return ex && typeof ex === "object" ? ex : {};
}
export function ecrire(s) {
  try {
    if (typeof localStorage === "undefined") return;
    const brut = lireBrut();
    const courant = brut[SOUS_CLE];
    brut[SOUS_CLE] = {
      ...(courant && typeof courant === "object" ? courant : {}),
      ...(s || {}),
    };
    localStorage.setItem(K, JSON.stringify(brut));
  } catch {
    // Stockage indisponible : le jeu continue, seule la persistance est perdue.
  }
}

const j = (d) =>
  d.getFullYear() +
  "-" +
  String(d.getMonth() + 1).padStart(2, "0") +
  "-" +
  String(d.getDate()).padStart(2, "0");
const auj = () => j(new Date());
const hier = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return j(d);
};
export const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
// Pure et testable : le défi d'un jour donné (AAA-MM-JJ).
export function defiDuJourPour(jour) {
  const h = hash(jour);
  return { porte: JOUABLES[h % 6], pont: TYPES[(h >>> 3) % 7] };
}
export function defiDuJour() {
  return defiDuJourPour(auj());
}

// --- Styles du module (injectés une fois, navigateur seulement) ---
let stylesMontes = false;
export function monterStyles(doc) {
  if (stylesMontes) return;
  stylesMontes = true;
  const d = doc || (typeof document !== "undefined" ? document : null);
  if (!d) return;
  const st = d.createElement("style");
  st.textContent =
    ".hpx-t{position:fixed;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);max-width:88vw;background:#F6E7C6;border:2px solid #C9973F;color:#3b2412;border-radius:14px;padding:10px 14px;font:600 15px system-ui;opacity:0;pointer-events:none;transition:opacity .25s;z-index:99}.hpx-t.on{opacity:1}.hpx-c{position:fixed;width:7px;height:7px;border-radius:2px;pointer-events:none;z-index:99}.hpx-s{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px}.hpx-o{min-height:84px;border:2px solid #8A5A2B;border-radius:12px;background:#F1DDB5;color:#3b2412;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font:600 12px system-ui;text-align:center;padding:4px}.hpx-o b{font:400 28px Georgia,serif;color:#8A5A2B}.hpx-o.v{background:#FAF3E4;border-style:dashed;opacity:.65}.hpx-o.v b{color:#C9973F}@media (prefers-reduced-motion:reduce){.hpx-t{transition:none}}";
  d.head.append(st);
}
if (typeof document !== "undefined") {
  try {
    monterStyles(document);
  } catch {
    // Le style n'est jamais bloquant.
  }
}

let tel = null;
let tim = 0;
let ac = null;
function toast(t) {
  if (typeof document === "undefined") return;
  if (!tel) {
    tel = document.createElement("div");
    tel.className = "hpx-t";
    tel.setAttribute("role", "status");
    tel.setAttribute("aria-live", "polite");
    document.body.append(tel);
  }
  tel.textContent = t;
  tel.classList.add("on");
  clearTimeout(tim);
  tim = setTimeout(() => tel.classList.remove("on"), 2800);
}
function sonActif() {
  return lire().son !== false;
}
export const fx = {
  pop(el) {
    if (RM || !el || !el.animate) return;
    el.animate(
      [{ transform: "scale(.6)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }],
      { duration: 240, easing: "ease-out" }
    );
  },
  confetti(el) {
    if (RM || !el || !el.animate) return;
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 10; i++) {
      const p = document.createElement("i");
      p.className = "hpx-c";
      p.style.left = r.left + r.width / 2 + "px";
      p.style.top = r.top + r.height / 2 + "px";
      p.style.background = ["#C9973F", "#D9A860", "#8A5A2B", "#FAF3E4"][i % 4];
      document.body.append(p);
      const a = (i / 10) * 6.28;
      const d = 40 + Math.random() * 30;
      p.animate(
        [
          { transform: "translate(0,0)", opacity: 1 },
          { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 14}px)`, opacity: 0 },
        ],
        { duration: 280, easing: "ease-out" }
      ).onfinish = () => p.remove();
    }
  },
  blip(f) {
    if (!sonActif()) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.frequency.value = f;
      o.type = "sine";
      g.gain.value = 0.03;
      o.connect(g);
      g.connect(ac.destination);
      o.start();
      o.stop(ac.currentTime + 0.07);
    } catch {
      // Audio indisponible : le jeu continue sans son.
    }
  },
  vib() {
    if (lire().vib !== false && !RM && typeof navigator !== "undefined" && navigator.vibrate)
      navigator.vibrate(12);
  },
};

export function visite(id, el) {
  const p = PORTES.find((x) => x[0] === id);
  if (!p) return null;
  const s = lire();
  s.obj = s.obj || {};
  const nouveau = !s.obj[id];
  if (nouveau) s.obj[id] = auj();
  const d = defiDuJour();
  let msg = nouveau
    ? "Objet ramassé : " + p[2] + " (" + Object.keys(s.obj).length + " sur 11)"
    : "Déjà ramassé : " + p[2];
  if (id === d.porte && !(s.defi && s.defi.date === auj() && s.defi.ok)) {
    s.serie = s.derniere === hier() ? (s.serie || 0) + 1 : 1;
    s.derniere = auj();
    s.defi = { date: auj(), ok: true };
    s.meilleureSerie = Math.max(s.meilleureSerie || 0, s.serie);
    msg += " · Défi réussi, série de " + s.serie + " jour" + (s.serie > 1 ? "s" : "");
  }
  ecrire(s);
  if (nouveau) {
    fx.pop(el);
    fx.confetti(el);
    fx.vib();
    fx.blip(660);
  }
  toast(msg);
  rafraichir();
  return msg;
}

export function pont(type) {
  const p = PONTS[type];
  if (!p) return null;
  const s = lire();
  s.ponts = s.ponts || {};
  s.ponts[type] = (s.ponts[type] || 0) + 1;
  ecrire(s);
  const l = p[1][(s.ponts[type] + hash(type)) % 3];
  toast(p[0] + " : « " + l + " »");
  fx.vib();
  fx.blip(440);
  return l;
}

let zT = null;
let zD = null;
export function table(sel) {
  zT = sel;
  if (typeof document === "undefined") return;
  const z = document.querySelector(sel);
  if (!z) return;
  const s = lire();
  const o = s.obj || {};
  const n = Object.keys(o).length;
  z.innerHTML =
    '<p class="n"><b>' +
    n +
    ' sur 11</b> portes ramassées</p><div class="hpx-s">' +
    PORTES.map(
      (p) =>
        '<div class="hpx-o' +
        (o[p[0]] ? "" : " v") +
        '" data-p="' +
        p[0] +
        '"><b>' +
        (o[p[0]] ? p[3] : "?") +
        "</b>" +
        (o[p[0]] ? p[2] : p[0]) +
        "</div>"
    ).join("") +
    "</div>";
}
export function defi(sel) {
  zD = sel;
  if (typeof document === "undefined") return;
  const z = document.querySelector(sel);
  if (!z) return;
  const d = defiDuJour();
  const p = PORTES.find((x) => x[0] === d.porte);
  const s = lire();
  const ok = s.defi && s.defi.date === auj() && s.defi.ok;
  z.innerHTML =
    "<b>Aujourd'hui :</b> visite « " +
    p[1] +
    " » en passant par le pont « " +
    PONTS[d.pont][0] +
    " ».<br>" +
    (ok ? "✓ Défi réussi. " : "") +
    "Série : " +
    (s.derniere === auj() || s.derniere === hier() ? s.serie || 0 : 0) +
    " jour(s).";
}
export function rafraichir() {
  if (zT) table(zT);
  if (zD) defi(zD);
}

export function carte() {
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 630;
  const g = c.getContext("2d");
  const s = lire();
  const o = s.obj || {};
  const n = Object.keys(o).length;
  g.fillStyle = "#FAF3E4";
  g.fillRect(0, 0, 1200, 630);
  g.strokeStyle = "#8A5A2B";
  g.lineWidth = 22;
  g.strokeRect(11, 11, 1178, 608);
  g.strokeStyle = "#C9973F";
  g.lineWidth = 4;
  g.strokeRect(34, 34, 1132, 562);
  g.fillStyle = "#8A5A2B";
  g.font = "700 54px Georgia,serif";
  g.fillText("L'Étincelle — Fissure", 70, 118);
  const gr = g.createRadialGradient(980, 300, 5, 980, 300, 150);
  gr.addColorStop(0, "rgba(255,214,107,.95)");
  gr.addColorStop(1, "rgba(255,214,107,0)");
  g.fillStyle = gr;
  g.beginPath();
  g.arc(980, 300, 150, 0, 7);
  g.fill();
  g.fillStyle = "#ffd66b";
  g.beginPath();
  g.arc(980, 300, 26, 0, 7);
  g.fill();
  g.fillStyle = "rgba(255,255,255,.85)";
  [[-34, -12], [34, -12]].forEach(([x, y]) => {
    g.beginPath();
    g.ellipse(980 + x, 300 + y, 30, 11, x < 0 ? -0.3 : 0.3, 0, 7);
    g.fill();
  });
  g.fillStyle = "#C0392B";
  g.beginPath();
  g.moveTo(980, 322);
  g.lineTo(962, 346);
  g.lineTo(980, 338);
  g.lineTo(998, 346);
  g.closePath();
  g.fill();
  PORTES.forEach((p, i) => {
    const x = 110 + (i % 4) * 190;
    const y = 210 + Math.floor(i / 4) * 130;
    const v = !!o[p[0]];
    g.beginPath();
    g.arc(x, y, 46, 0, 7);
    if (v) {
      g.fillStyle = "#F1DDB5";
      g.fill();
      g.strokeStyle = "#8A5A2B";
      g.setLineDash([]);
    } else {
      g.strokeStyle = "#C9973F";
      g.setLineDash([6, 6]);
    }
    g.lineWidth = 4;
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = v ? "#8A5A2B" : "#C9973F";
    g.font = "400 42px Georgia,serif";
    g.textAlign = "center";
    g.fillText(v ? p[3] : "?", x, y + 14);
    g.textAlign = "left";
  });
  g.fillStyle = "#8A5A2B";
  g.font = "600 34px Georgia,serif";
  g.fillText(n + " sur 11 portes · " + auj(), 70, 590);
  g.fillStyle = "#C9973F";
  g.font = "700 64px Georgia,serif";
  g.textAlign = "right";
  g.fillText("HP", 1130, 590);
  g.textAlign = "left";
  return c;
}

export async function partager(sel) {
  const c = carte();
  const n = Object.keys(lire().obj || {}).length;
  const url = location.href.split("#")[0];
  const texte =
    "J'ai ramassé " +
    n +
    " objet" +
    (n > 1 ? "s" : "") +
    " sur 11 dans L'Étincelle — Fissure. À toi de jouer :";
  const montrer = () => {
    const z = document.querySelector(sel);
    if (!z) return;
    z.hidden = false;
    z.innerHTML =
      '<p>Touche longuement l\u2019image pour l\u2019enregistrer ou la partager.</p><img alt="Ma carte-souvenir" src="' +
      c.toDataURL("image/png") +
      '"><p class="n">' +
      texte +
      " " +
      url +
      "</p>";
  };
  const copiePresse = async () => {
    try {
      await navigator.clipboard.writeText(texte + " " + url);
      toast("Texte copié — colle-le où tu veux.");
    } catch {
      // Presse-papiers indisponible : on montre quand même la carte.
    }
    montrer();
  };
  c.toBlob(async (b) => {
    try {
      const f = new File([b], "etincelle-souvenir.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f] }))
        await navigator.share({ files: [f], text: texte, url });
      else if (navigator.share) await navigator.share({ text: texte, url });
      else await copiePresse();
    } catch (e) {
      if (e && e.name !== "AbortError") await copiePresse();
    }
  });
}

export function reglages(o) {
  const s = lire();
  Object.assign(s, o);
  ecrire(s);
}

export const HPExtras = {
  visite,
  pont,
  table,
  defi,
  partager,
  carte,
  reglages,
  lire,
  ecrire,
  PORTES,
  PONTS,
  JOUABLES,
  TYPES,
  defiDuJour,
  defiDuJourPour,
};
if (typeof window !== "undefined") window.HPExtras = HPExtras;
