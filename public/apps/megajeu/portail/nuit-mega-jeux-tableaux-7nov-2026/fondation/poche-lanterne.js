// poche-lanterne.js — ME01-D : La Poche-Lanterne, console tenue dans la main (Q-ME-5).
// ESM, 0 dépendance, 0 asset externe, 0 animation imposée.
// Forme : à trancher par HP — 3 formes proposées ici (A recommandée, B et C
// écartées avec raisons). La forme recommandée est prototypée : présence dans
// le cadre du monde extérieur (portail, en attendant LOT B) et dans B1, parmi
// les vieilles consoles. Console inventée, 100 % originale : aucune marque
// existante n'est nommée ni dessinée dans ce fichier (ni dans la page démo,
// ni dans l'hôte) — la console qui remplace la marque des vieilles consoles
// de B1 est une invention, pas une copie.
// Palette bois gravé 3D (standard officiel) : #D9A860, #8A5A2B, #C9973F,
// #FAF3E4, #1E3A5F, #C0392B. Étincelle : #ffd66b (silhouette provisoire, Q66).
// Dessins en aplats uniquement (0 <defs>, 0 dégradé) : aucun id à fusionner,
// aucun conflit avec les defs des dessins (gV/gR/gO/gB/gW, ME01-C).
// Règles : boutons natifs <button> (48 px min), textes ≥ 12,5 px, clavier
// (Entrée/Espace sur les <button> natifs), mouvement réduit : rien à couper
// (aucune animation — ni <animate>, ni @keyframes, ni temporisateur).
// La console ne joue aucun état : ses boutons ◀ ▶ déplacent l'étincelle en
// cliquant les boutons de contrôle existants (#controles) — aucun mécanisme
// nouveau, aucun jeu fini touché. Pixel n'est pas touchée.

// --- Les 3 formes proposées (la recommandée en premier) ---
export const FORMES = [
  {
    id: "A",
    nom: "La Lanterne de poche",
    forme: "lanterne",
    viewBox: "0 0 200 260",
    role: "console tenue par l'anse, vitre ronde où brille l'étincelle",
    decision: "recommandée",
    pourquoi: "Elle dit le nom : c'est une petite lanterne. Elle se tient d'une main par l'anse, elle reprend La Lanterne (le hub, refuge) en format poche, et elle marie le bois gravé (corps) et l'arcade (vitre-écran + 2 boutons). L'écran rond est la vitre de la lanterne.",
  },
  {
    id: "B",
    nom: "La Brique de poche",
    forme: "brique",
    viewBox: "0 0 200 260",
    role: "console rectangulaire façon vieille portable, écran en haut, croix + 2 boutons",
    decision: "écartée",
    pourquoi: "Écartée : sa silhouette (rectangle + écran + croix directionnelle) est trop proche des consoles portables existantes — risque de proximité avec une marque. La croix directionnelle est un motif de marque. Plus lourde visuellement que la lanterne.",
  },
  {
    id: "C",
    nom: "Le Galet",
    forme: "galet",
    viewBox: "0 0 200 260",
    role: "galet ovale tout rond, écran ovale, un seul gros bouton",
    decision: "écartée",
    pourquoi: "Écartée : un seul bouton ne permet pas la navigation ◀ ▶ sans geste supplémentaire, et la forme ne dit ni lanterne ni console — elle pourrait être n'importe quel objet rond.",
  },
];
export const RECOMMANDEE = "A";

// --- Ordre de visite des zones (même ordre que les boutons #controles) ---
export const ORDRE_ZONES = ["lanterne", "B1", "B2", "B3", "B4", "B5", "B6", "B7", "F1", "F2", "F3", "F4"];
export const NOM_ZONE = {
  lanterne: "La Lanterne",
  B1: "B1 — Le vieux grenier",
  B2: "B2 — Système d'évaporation",
  B3: "B3 — Lettre vintage",
  B4: "B4 — Histoire d'I.A.",
  B5: "B5 — La fille de la lune",
  B6: "B6 — Caribou Run — Édition des Fêtes",
  B7: "B7 — Cherche et Trouve — Édition des Fêtes",
  F1: "F1 — Le village du père Noël",
  F2: "F2 — Le bureau du Facteur doux",
  F3: "F3 — L'atelier de l'an 3120",
  F4: "F4 — La forêt des merveilles",
};

// --- Pas de navigation (arithmétique pure, reboucle aux extrémités) ---
export function pasSuivant(indice) {
  return (indice + 1) % ORDRE_ZONES.length;
}
export function pasPrecedent(indice) {
  return (indice - 1 + ORDRE_ZONES.length) % ORDRE_ZONES.length;
}

// --- SVG des 3 formes (dessins originaux, aplats, palette bois gravé) ---
export const SVG = {
  A: `<svg viewBox="0 0 200 260" role="img" aria-label="La Poche-Lanterne, forme lanterne de poche">
<path d="M72 36 Q100 4 128 36" fill="none" stroke="#8A5A2B" stroke-width="7" stroke-linecap="round"/>
<circle cx="72" cy="36" r="5" fill="#8A5A2B"/>
<circle cx="128" cy="36" r="5" fill="#8A5A2B"/>
<rect x="56" y="36" width="88" height="14" rx="5" fill="#8A5A2B"/>
<rect x="50" y="50" width="100" height="128" rx="16" fill="#D9A860" stroke="#8A5A2B" stroke-width="4"/>
<path d="M62 62 Q58 110 62 164" fill="none" stroke="#8A5A2B" stroke-width="2" opacity="0.35"/>
<path d="M138 62 Q142 110 138 164" fill="none" stroke="#8A5A2B" stroke-width="2" opacity="0.35"/>
<rect x="66" y="62" width="68" height="92" rx="30" fill="#FAF3E4" stroke="#8A5A2B" stroke-width="4"/>
<circle cx="100" cy="104" r="26" fill="#ffd66b" opacity="0.25"/>
<circle cx="100" cy="104" r="18" fill="#ffd66b" opacity="0.35"/>
<path d="M100 118 C88 106 92 94 100 102 C108 94 112 106 100 118 Z" fill="#ffd66b"/>
<rect x="50" y="178" width="100" height="16" rx="6" fill="#8A5A2B"/>
<circle cx="78" cy="210" r="14" fill="#C0392B" stroke="#8A5A2B" stroke-width="3"/>
<path d="M83 210 L73 203 L73 217 Z" fill="#FAF3E4"/>
<circle cx="122" cy="210" r="14" fill="#C0392B" stroke="#8A5A2B" stroke-width="3"/>
<path d="M117 210 L127 203 L127 217 Z" fill="#FAF3E4"/>
<circle cx="60" cy="186" r="3" fill="#C9973F"/>
<circle cx="140" cy="186" r="3" fill="#C9973F"/>
<rect x="62" y="228" width="16" height="8" rx="3" fill="#8A5A2B"/>
<rect x="122" y="228" width="16" height="8" rx="3" fill="#8A5A2B"/>
</svg>`,
  B: `<svg viewBox="0 0 200 260" role="img" aria-label="La Poche-Lanterne, forme brique de poche">
<rect x="52" y="18" width="96" height="224" rx="14" fill="#D9A860" stroke="#8A5A2B" stroke-width="4"/>
<rect x="64" y="32" width="72" height="62" rx="6" fill="#1E3A5F" stroke="#8A5A2B" stroke-width="3"/>
<circle cx="100" cy="63" r="14" fill="#ffd66b" opacity="0.3"/>
<path d="M100 72 C92 64 94 56 100 61 C106 56 108 64 100 72 Z" fill="#ffd66b"/>
<circle cx="76" cy="110" r="2.5" fill="#8A5A2B"/>
<circle cx="88" cy="110" r="2.5" fill="#8A5A2B"/>
<circle cx="100" cy="110" r="2.5" fill="#8A5A2B"/>
<circle cx="112" cy="110" r="2.5" fill="#8A5A2B"/>
<circle cx="124" cy="110" r="2.5" fill="#8A5A2B"/>
<circle cx="86" cy="168" r="24" fill="#8A5A2B"/>
<rect x="82" y="150" width="8" height="36" rx="2" fill="#FAF3E4"/>
<rect x="68" y="164" width="36" height="8" rx="2" fill="#FAF3E4"/>
<circle cx="140" cy="156" r="11" fill="#C0392B" stroke="#8A5A2B" stroke-width="3"/>
<circle cx="140" cy="184" r="11" fill="#C9973F" stroke="#8A5A2B" stroke-width="3"/>
<rect x="64" y="214" width="72" height="10" rx="5" fill="#8A5A2B" opacity="0.5"/>
</svg>`,
  C: `<svg viewBox="0 0 200 260" role="img" aria-label="La Poche-Lanterne, forme galet">
<ellipse cx="100" cy="128" rx="72" ry="110" fill="#D9A860" stroke="#8A5A2B" stroke-width="4"/>
<path d="M52 128 Q100 108 148 128" fill="none" stroke="#8A5A2B" stroke-width="2" opacity="0.35"/>
<ellipse cx="100" cy="102" rx="46" ry="52" fill="#FAF3E4" stroke="#8A5A2B" stroke-width="3"/>
<circle cx="100" cy="100" r="24" fill="#ffd66b" opacity="0.25"/>
<circle cx="100" cy="100" r="16" fill="#ffd66b" opacity="0.35"/>
<path d="M100 114 C88 102 92 90 100 98 C108 90 112 102 100 114 Z" fill="#ffd66b"/>
<circle cx="100" cy="202" r="17" fill="#C0392B" stroke="#8A5A2B" stroke-width="3"/>
<circle cx="100" cy="202" r="5" fill="#FAF3E4"/>
</svg>`,
};

// --- Miniatures pour B1 : les vieilles consoles du grenier ---
// Trois silhouettes côte à côte ; la lanterne (recommandée) est la troisième,
// entourée d'or et nommée. Les deux autres sont les formes B et C en petit.
export const MINI_SVG = {
  B: `<svg viewBox="0 0 40 52" role="img" aria-label="Mini brique de poche"><rect x="10" y="4" width="20" height="44" rx="4" fill="#D9A860" stroke="#8A5A2B" stroke-width="1.5"/><rect x="13" y="8" width="14" height="12" rx="2" fill="#1E3A5F"/><circle cx="20" cy="14" r="3" fill="#ffd66b"/><circle cx="17" cy="30" r="3" fill="#8A5A2B"/><circle cx="24" cy="36" r="3" fill="#C0392B"/></svg>`,
  C: `<svg viewBox="0 0 40 52" role="img" aria-label="Mini galet"><ellipse cx="20" cy="26" rx="14" ry="22" fill="#D9A860" stroke="#8A5A2B" stroke-width="1.5"/><ellipse cx="20" cy="20" rx="9" ry="10" fill="#FAF3E4"/><circle cx="20" cy="20" r="3.5" fill="#ffd66b"/><circle cx="20" cy="40" r="4" fill="#C0392B"/></svg>`,
  A: `<svg viewBox="0 0 40 52" role="img" aria-label="Mini lanterne de poche"><path d="M14 8 Q20 2 26 8" fill="none" stroke="#8A5A2B" stroke-width="2"/><rect x="10" y="8" width="20" height="6" rx="2" fill="#8A5A2B"/><rect x="9" y="14" width="22" height="24" rx="4" fill="#D9A860" stroke="#8A5A2B" stroke-width="1.5"/><rect x="13" y="18" width="14" height="14" rx="6" fill="#FAF3E4"/><circle cx="20" cy="25" r="4" fill="#ffd66b"/><circle cx="15" cy="42" r="2.5" fill="#C0392B"/><circle cx="25" cy="42" r="2.5" fill="#C0392B"/></svg>`,
};

// --- CSS scopé (injecté une seule fois) : boutons 48 px, textes ≥ 12,5 px ---
export const CSS_CONSOLE = [
  "#poche-lanterne{padding:12px 16px;background:#07111B;border-top:2px solid #668C78;display:flex;flex-wrap:wrap;gap:16px;align-items:center}",
  "#poche-lanterne figure{margin:0;width:180px;text-align:center}",
  "#poche-lanterne figcaption{font-size:13px;line-height:1.5;margin-top:6px}",
  "#poche-lanterne .pl-boutons{display:flex;gap:8px;flex-wrap:wrap}",
  "#poche-lanterne button{min-height:48px;min-width:48px;padding:10px 14px;font-size:14px;background:#8A5A2B;color:#FAF3E4;border:0;border-radius:8px;font-weight:700;cursor:pointer}",
  "#poche-lanterne .pl-statut{font-size:13px;line-height:1.5}",
  "#vieilles-consoles{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-top:4px}",
  "#vieilles-consoles svg{width:20px;height:26px;flex:none}",
  "#vieilles-consoles .pl-mini-retenue{outline:2px solid #C9973F;outline-offset:1px;border-radius:4px}",
  "#vieilles-consoles .pl-etiquette{font-size:12.5px;line-height:1.3}",
].join("\n");

// --- Montage : portail (#poche-lanterne) + B1 (#vieilles-consoles) ---
// doc : document réel ou document-like (faux DOM des tests).
// Retour : { ok, forme, endroits, zone } ou { ok:false, raison }.
// Gardes : conteneur-absent (rien n'est monté), deja-monte (rien ne change).
export function monterConsole(doc) {
  const section = doc.getElementById("poche-lanterne");
  if (!section) return { ok: false, raison: "conteneur-absent" };
  if (section.getAttribute("data-montee") === "1") return { ok: false, raison: "deja-monte" };

  // CSS une seule fois (style avec id ; absent du faux DOM minimal = on l'ajoute quand même si head existe).
  if (doc.head && !doc.getElementById("style-poche-lanterne")) {
    const style = doc.createElement("style");
    style.id = "style-poche-lanterne";
    style.textContent = CSS_CONSOLE;
    doc.head.appendChild(style);
  }

  // Boutons de contrôle existants (#controles) : on les réutilise tels quels.
  const boutonsHote = {};
  const controles = doc.getElementById("controles");
  if (controles && controles.children) {
    for (let i = 0; i < controles.children.length; i++) {
      const b = controles.children[i];
      const d = b.getAttribute ? b.getAttribute("data-destination") : null;
      if (d) boutonsHote[d] = b;
    }
  }

  // Index courant : on part de La Lanterne ; on se resynchronise à chaque
  // clic sur un bouton de contrôle de l'hôte (le joueur peut les utiliser).
  let indice = 0;
  const statut = doc.createElement("p");
  statut.className = "pl-statut";
  statut.setAttribute("role", "status");
  const direZone = () => {
    statut.textContent = "Console sur : " + NOM_ZONE[ORDRE_ZONES[indice]] + ".";
  };

  const figure = doc.createElement("figure");
  figure.innerHTML =
    SVG[RECOMMANDEE] +
    "<figcaption><b>La Poche-Lanterne</b> — la console que tu tiens dans la main. " +
    "Forme lanterne de poche (recommandée, ME01-D) : bois, vitre, anse, 2 boutons.</figcaption>";
  section.appendChild(figure);

  const rangee = doc.createElement("div");
  rangee.className = "pl-boutons";
  const btnPrec = doc.createElement("button");
  btnPrec.id = "pl-btn-prec";
  btnPrec.type = "button";
  btnPrec.setAttribute("aria-label", "Tableau précédent");
  btnPrec.textContent = "◀ Précédent";
  const btnSuiv = doc.createElement("button");
  btnSuiv.id = "pl-btn-suiv";
  btnSuiv.type = "button";
  btnSuiv.setAttribute("aria-label", "Tableau suivant");
  btnSuiv.textContent = "Suivant ▶";
  rangee.appendChild(btnPrec);
  rangee.appendChild(btnSuiv);
  section.appendChild(rangee);
  section.appendChild(statut);

  const allerVers = (nouvelIndice) => {
    indice = nouvelIndice;
    const code = ORDRE_ZONES[indice];
    const bouton = boutonsHote[code];
    if (bouton && bouton.click) bouton.click();
    direZone();
  };
  btnPrec.addEventListener("click", () => allerVers(pasPrecedent(indice)));
  btnSuiv.addEventListener("click", () => allerVers(pasSuivant(indice)));
  if (controles && controles.addEventListener) {
    controles.addEventListener("click", (e) => {
      let b = e.target;
      while (b && b.tagName !== "BUTTON") b = b.parentNode;
      if (!b) return;
      const dest = b.getAttribute ? b.getAttribute("data-destination") : null;
      if (dest && ORDRE_ZONES.includes(dest)) {
        indice = ORDRE_ZONES.indexOf(dest);
        direZone();
      }
    });
  }
  direZone();

  // B1 : parmi les vieilles consoles du grenier (3 miniatures + étiquette).
  let b1 = false;
  const emplacementB1 = doc.getElementById("vieilles-consoles");
  if (emplacementB1) {
    emplacementB1.innerHTML =
      '<span aria-hidden="true">' + MINI_SVG.B + "</span>" +
      '<span aria-hidden="true">' + MINI_SVG.C + "</span>" +
      '<span class="pl-mini-retenue" aria-hidden="true">' + MINI_SVG.A + "</span>" +
      '<span class="pl-etiquette">Vieilles consoles : dont La Poche-Lanterne (retenue).</span>';
    b1 = true;
  }

  section.setAttribute("data-montee", "1");
  return { ok: true, forme: RECOMMANDEE, endroits: ["portail", b1 ? "B1" : "B1-absent"], zone: ORDRE_ZONES[indice] };
}
