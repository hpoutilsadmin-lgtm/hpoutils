// dessins-fetes.js — ME01-C : dessins des Fêtes dans le décor du monde extérieur.
// ESM, 0 dépendance, 0 asset externe.
// SVG repris VERBATIM des planches d'HP (extraits par outils/extraire-dessins.py) :
//   dessins-fetes-hp.html (SHA 94802a35…) : D2, D3, D4, D7
//   dessins-fetes-2-hp.html (SHA c629c40d…) : D10, D11
// Dégradés fusionnés : UN SEUL <defs> (gV, gR, gO, gB repris de la planche 1 —
// identiques octet pour octet dans la planche 2, vérifié par le script —
// + gW, nouveau en planche 2). gN (D1) et gG (D6) appartiennent à des dessins
// NON placés : absents ici, ils rejoindront les defs si ces dessins sont placés.
// Règles : animations éteintes par défaut ; bouton Animer (48 px, aria-pressed) ;
// tap/clic sur un dessin = son animation seule ; Entrée/Espace aussi ;
// prefers-reduced-motion coupe tout (Q84). Pixel n'est pas touchée.
// Aucun dessin n'est placé dans un jeu fini : décor du monde extérieur seulement.

// --- Table des placements TRANCHÉS (rien d'autre n'est placé) ---
export const PLACES = [
  { id: "D2", nom: "Sapin décoré", planche: 1, zone: "B6", role: "décor de B6", decision: "E1" },
  { id: "D3", nom: "Cadeau", planche: 1, zone: "B6", role: "ramassage de B6", decision: "E2" },
  { id: "D4", nom: "Boule de Noël", planche: 1, zone: "B7", role: "illustre « Compte 5 lumières »", decision: "Q-ME-3" },
  { id: "D7", nom: "Tuque", planche: 1, zone: "Gepeto", role: "tuque pour Gepeto", decision: "E4" },
  { id: "D10", nom: "Traîneau", planche: 2, zone: "F1", role: "ambiance du pont Traîneau (P3)", decision: "E3" },
  { id: "D11", nom: "Cabane à sucre", planche: 2, zone: "B2", role: "distillerie de B2 — sirops dont l'érable", decision: "Q-ME-4" },
];

// --- Dessins NON placés : propositions non tranchées (P-b/P-c/P-d/P-f, D6).
// Listés ici comme texte seulement — jamais placés, jamais dessinés. ---
export const EN_ATTENTE = [
  { id: "D1", nom: "Bonhomme de neige", proposition: "P-b → F1 (village du père Noël)" },
  { id: "D5", nom: "Flocon", proposition: "P-c → ambiance partagée F1–F4 + B6/B7" },
  { id: "D6", nom: "Glaçon", proposition: "aucune — aucun « ennemi gentil » spécifié" },
  { id: "D8", nom: "Pain d'épice", proposition: "P-f → F1 (maison en pain d'épice ?)" },
  { id: "D9", nom: "Lutin", proposition: "P-d → F3 (atelier) ou F1 (village)" },
];

// --- SVG verbatim des planches (remplis par outils/extraire-dessins.py) ---
const SVG = {
  D2: `<svg viewBox="0 0 200 260" role="img" aria-label="Sapin décoré">
<ellipse cx="100" cy="252" rx="70" ry="7" fill="#000" opacity=".3"/>
<rect x="90" y="214" width="20" height="34" rx="3" fill="#6b4a2b"/>
<path d="M100 96L182 206Q100 222 18 206Z" fill="url(#gV)"/>
<path d="M100 56L166 146Q100 160 34 146Z" fill="url(#gV)"/>
<path d="M100 24L148 92Q100 104 52 92Z" fill="url(#gV)"/>
<path d="M18 206Q100 222 182 206M34 146Q100 160 166 146M52 92Q100 104 148 92" stroke="#0d4a2a" stroke-width="3" fill="none"/>
<g fill="#fff" opacity=".85"><ellipse cx="70" cy="200" rx="14" ry="4"/><ellipse cx="140" cy="198" rx="12" ry="4"/><ellipse cx="82" cy="140" rx="11" ry="3.5"/><ellipse cx="128" cy="138" rx="10" ry="3.5"/><ellipse cx="88" cy="86" rx="8" ry="3"/></g>
<path d="M60 88Q100 106 140 88M44 142Q100 164 156 142M26 202Q100 226 174 202" fill="none" stroke="#ffd66b" stroke-width="2" opacity=".8"/>
<circle class="lum a" cx="80" cy="97" r="4"/><circle class="lum b" cx="100" cy="100" r="4"/><circle class="lum a" cx="120" cy="97" r="4"/>
<circle class="lum b" cx="56" cy="150" r="4"/><circle class="lum a" cx="78" cy="158" r="4"/><circle class="lum b" cx="100" cy="160" r="4"/><circle class="lum a" cx="122" cy="158" r="4"/><circle class="lum b" cx="144" cy="150" r="4"/>
<circle class="lum a" cx="40" cy="207" r="4"/><circle class="lum b" cx="70" cy="216" r="4"/><circle class="lum a" cx="100" cy="218" r="4"/><circle class="lum b" cx="130" cy="216" r="4"/><circle class="lum a" cx="160" cy="207" r="4"/>
<circle cx="88" cy="124" r="7" fill="url(#gR)"/><circle cx="118" cy="132" r="7" fill="url(#gO)"/><circle cx="72" cy="178" r="7" fill="url(#gO)"/><circle cx="130" cy="184" r="7" fill="url(#gR)"/>
<g fill="#fff" opacity=".7"><circle cx="86" cy="122" r="2"/><circle cx="116" cy="130" r="2"/><circle cx="70" cy="176" r="2"/><circle cx="128" cy="182" r="2"/></g>
<polygon class="etoile" points="100,0 106,15 122,15 109,25 114,41 100,31 86,41 91,25 78,15 94,15" fill="url(#gO)" stroke="#c98b00"/>
</svg>`,
  D3: `<svg viewBox="0 0 200 200" role="img" aria-label="Cadeau">
<ellipse cx="100" cy="188" rx="76" ry="9" fill="#000" opacity=".3"/>
<rect x="28" y="92" width="144" height="88" rx="6" fill="url(#gR)"/>
<rect x="22" y="72" width="156" height="30" rx="6" fill="#e0364b"/>
<rect x="88" y="72" width="24" height="108" fill="url(#gO)"/>
<rect x="36" y="104" width="10" height="66" rx="5" fill="#fff" opacity=".18"/>
<g fill="#fff" opacity=".6"><circle cx="56" cy="124" r="3"/><circle cx="68" cy="152" r="3"/><circle cx="140" cy="127" r="3"/><circle cx="150" cy="156" r="3"/></g>
<g class="noeud"><path d="M100 72C70 20 30 40 56 68C70 78 92 76 100 72Z" fill="url(#gO)" stroke="#c98b00" stroke-width="2"/><path d="M100 72C130 20 170 40 144 68C130 78 108 76 100 72Z" fill="url(#gO)" stroke="#c98b00" stroke-width="2"/><circle cx="100" cy="72" r="10" fill="url(#gO)" stroke="#c98b00" stroke-width="2"/></g>
</svg>`,
  D4: `<svg viewBox="0 0 120 170" role="img" aria-label="Boule de Noël">
<g class="swing"><path d="M60 0V28" stroke="#ffd66b" stroke-width="2"/>
<rect x="48" y="28" width="24" height="14" rx="3" fill="url(#gO)" stroke="#c98b00"/>
<path d="M54 28Q60 18 66 28" fill="none" stroke="#c98b00" stroke-width="3"/>
<circle cx="60" cy="98" r="52" fill="url(#gR)"/>
<path d="M9 98Q60 128 111 98M14 76Q60 100 106 76" fill="none" stroke="#ffd66b" stroke-width="5" opacity=".9"/>
<path d="M60 82V118M44 100H76M49 89L71 111M71 89L49 111" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
<ellipse cx="40" cy="68" rx="11" ry="19" fill="#fff" opacity=".4" transform="rotate(25 40 68)"/></g>
</svg>`,
  D7: `<svg viewBox="0 0 160 130" role="img" aria-label="Tuque à pompon">
<path d="M22 84Q24 16 80 16Q136 16 138 84Z" fill="url(#gB)"/>
<path d="M44 84V26M62 84V18M80 84V16M98 84V18M116 84V26" stroke="#17406f" stroke-width="2.5" opacity=".5"/>
<rect x="14" y="78" width="132" height="26" rx="13" fill="#f6f6f6" stroke="#cfd6dc" stroke-width="2"/>
<path d="M34 82V100M52 82V100M70 82V100M88 82V100M106 82V100M124 82V100" stroke="#d0d6dc" stroke-width="2"/>
<text x="80" y="62" text-anchor="middle" font-size="26" fill="#fff">⚜</text>
<g class="pompon"><circle cx="80" cy="14" r="14" fill="#fff" stroke="#cfd6dc" stroke-width="2"/><circle cx="72" cy="8" r="4" fill="#eef4f8"/><circle cx="90" cy="10" r="4" fill="#eef4f8"/><circle cx="82" cy="20" r="4" fill="#eef4f8"/></g>
</svg>`,
  D10: `<svg viewBox="0 0 240 200" role="img" aria-label="Traîneau">
<ellipse cx="124" cy="186" rx="100" ry="8" fill="#000" opacity=".3"/>
<g class="traineau">
<path d="M22 164Q8 152 24 142M30 166H212Q234 166 226 146M60 166V140M176 166V140" stroke="url(#gO)" stroke-width="6" fill="none" stroke-linecap="round"/>
<g><path d="M92 112C84 72 104 52 134 56C164 52 182 78 170 112Z" fill="#a5784a" stroke="#6b4a2b" stroke-width="3"/><path d="M112 58Q134 42 156 58" stroke="#6b4a2b" stroke-width="5" fill="none"/>
<rect x="104" y="36" width="22" height="22" rx="2" fill="url(#gB)"/><path d="M115 36V58M104 47H126" stroke="url(#gO)" stroke-width="4"/>
<rect x="136" y="30" width="22" height="24" rx="2" fill="url(#gV)"/><path d="M147 30V54M136 42H158" stroke="url(#gO)" stroke-width="4"/></g>
<path d="M30 98C28 132 50 148 80 148H196C214 148 222 132 214 98L196 110H64Z" fill="url(#gR)" stroke="#7d0a1e" stroke-width="3"/>
<path d="M14 98C8 86 14 74 26 72" stroke="url(#gO)" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M44 128H206" stroke="url(#gO)" stroke-width="5"/>
</g>
<g fill="#fff" opacity=".8"><circle cx="40" cy="40" r="3"/><circle cx="200" cy="30" r="2.5"/><circle cx="214" cy="70" r="2"/><circle cx="20" cy="90" r="2.5"/></g>
</svg>`,
  D11: `<svg viewBox="0 0 260 220" role="img" aria-label="Cabane à sucre">
<ellipse cx="130" cy="208" rx="122" ry="12" fill="#e9f3fb"/>
<rect x="150" y="48" width="16" height="36" fill="#6b4a2b"/>
<g class="fumee" fill="#dde6ee" opacity=".8"><circle cx="158" cy="38" r="8"/><circle cx="164" cy="24" r="10"/></g>
<rect x="60" y="102" width="120" height="86" fill="url(#gW)" stroke="#5a3719" stroke-width="3"/>
<path d="M60 122H180M60 144H180M60 166H180" stroke="#5a3719" stroke-width="2" opacity=".6"/>
<path d="M46 108L120 50L194 108Z" fill="#6b4a2b" stroke="#4a2f14" stroke-width="3"/>
<path d="M48 108Q120 44 192 108Q170 92 150 100Q120 82 90 100Q68 92 48 108Z" fill="#fff" opacity=".95"/>
<rect x="106" y="140" width="28" height="48" rx="3" fill="#4a2f14"/><circle cx="128" cy="166" r="2.5" fill="#ffd66b"/>
<g class="fenetre"><rect x="72" y="124" width="24" height="22" fill="#ffd66b" stroke="#5a3719" stroke-width="3"/><rect x="144" y="124" width="24" height="22" fill="#ffd66b" stroke="#5a3719" stroke-width="3"/></g>
<path d="M84 124V146M72 135H96M156 124V146M144 135H168" stroke="#5a3719" stroke-width="2"/>
<rect x="209" y="120" width="12" height="88" fill="#5a3719"/>
<g fill="#d9441f"><circle cx="215" cy="102" r="30"/><circle cx="192" cy="116" r="20" fill="#e8631f"/><circle cx="238" cy="116" r="20" fill="#e8631f"/><circle cx="208" cy="90" r="12" fill="#f0852a"/></g>
<path d="M215 134V148" stroke="#9aa3ab" stroke-width="3"/>
<path d="M203 150L207 172H223L227 150Z" fill="#9aa3ab" stroke="#6f7881" stroke-width="2"/><ellipse cx="215" cy="150" rx="12" ry="4" fill="#c7ced4"/>
<ellipse class="goutte" cx="215" cy="152" rx="2.5" ry="4" fill="#ffc83d"/>
</svg>`,
};

// --- UN SEUL <defs> par page hôte : 5 dégradés utilisés, chacun une fois ---
export const DEFS_SVG = `<svg id="defs-dessins-fetes" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="gV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#38b06a"/><stop offset="1" stop-color="#14653a"/></linearGradient><radialGradient id="gR" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#ff7a7a"/><stop offset=".55" stop-color="#c8102e"/><stop offset="1" stop-color="#7d0a1e"/></radialGradient><linearGradient id="gO" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".5" stop-color="#ffc83d"/><stop offset="1" stop-color="#c98b00"/></linearGradient><linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b7bd4"/><stop offset="1" stop-color="#1d4e89"/></linearGradient><linearGradient id="gW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9824f"/><stop offset="1" stop-color="#7a4c26"/></linearGradient></defs></svg>`;

// --- CSS du décor (injecté par monterDessins, une fois par page).
// Portée sous .dessins-fetes : les noms de classes d'animation (etoile, lum…)
// et de keyframes (préfixés d-) restent ceux des sources, sans collision.
export const CSS_DESSINS = `
.dessins-fetes, .dessins-fetes *{box-sizing:border-box}
.dessins-fetes{background:#07111B;border-top:2px solid #668C78;padding:12px 16px 20px}
.dessins-fetes h2{font-size:16px;margin:4px 0 6px}
.dessins-fetes .dessins-note{font-size:13px;opacity:.85;margin:4px 0 10px;line-height:1.5}
.dessins-fetes button{min-height:48px;padding:0 18px;border-radius:12px;border:1px solid #2a3a4a;background:#0f1c2a;color:#f2ecdf;font:inherit;cursor:pointer}
.dessins-fetes button:focus-visible{outline:3px solid #ffd66b;outline-offset:2px}
.dessins-grille{display:flex;flex-wrap:wrap;gap:14px;margin-top:14px}
.dessins-grille figure{margin:0;padding:10px;border:1px solid #22364b;border-radius:12px;background:#0b1824;text-align:center;flex:1 1 140px;max-width:200px;cursor:pointer}
.dessins-grille figure:focus-visible{outline:3px solid #ffd66b;outline-offset:2px}
.dessins-grille svg{width:100%;height:auto;display:block}
.dessins-grille figcaption{font-size:12px;opacity:.85;margin-top:6px;line-height:1.4}
.dessins-fetes .etoile,.dessins-fetes .pompon{transform-box:fill-box;transform-origin:center}
.dessins-fetes .lum.a{fill:#ff5a5a}
.dessins-fetes .lum.b{fill:#6ad1ff}
.dessins-fetes .swing{transform-origin:60px 0}
.dessins-fetes .traineau,.dessins-fetes .fumee,.dessins-fetes .fenetre,.dessins-fetes .goutte{transform-box:fill-box;transform-origin:center}
.dessins-fetes.anim .etoile,.dessins-fetes figure.anim .etoile{animation:dtw 1.4s ease-in-out infinite alternate}
.dessins-fetes.anim .lum,.dessins-fetes figure.anim .lum{animation:dcl 1.6s infinite}
.dessins-fetes.anim .lum.b,.dessins-fetes figure.anim .lum.b{animation-delay:.8s}
.dessins-fetes.anim .swing,.dessins-fetes figure.anim .swing{animation:dsw 2.4s ease-in-out infinite alternate}
.dessins-fetes.anim .pompon,.dessins-fetes figure.anim .pompon{animation:dbob 1.2s ease-in-out infinite alternate}
.dessins-fetes.anim .noeud,.dessins-fetes figure.anim .noeud{animation:dtw 1.8s ease-in-out infinite alternate}
.dessins-fetes.anim .traineau,.dessins-fetes figure.anim .traineau{animation:dbob 1.6s ease-in-out infinite alternate}
.dessins-fetes.anim .fumee,.dessins-fetes figure.anim .fumee{animation:dfum 3s ease-out infinite}
.dessins-fetes.anim .fenetre,.dessins-fetes figure.anim .fenetre{animation:dlum 2s ease-in-out infinite alternate}
.dessins-fetes.anim .goutte,.dessins-fetes figure.anim .goutte{animation:dgt 1.6s ease-in infinite}
@keyframes dtw{to{transform:scale(1.16);opacity:.85}}
@keyframes dcl{50%{opacity:.25}}
@keyframes dsw{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
@keyframes dbob{to{transform:translateY(-3px)}}
@keyframes dfum{from{transform:translateY(0);opacity:.8}to{transform:translateY(-26px);opacity:0}}
@keyframes dlum{to{opacity:.55}}
@keyframes dgt{0%{transform:translateY(0);opacity:1}80%{transform:translateY(22px);opacity:1}100%{transform:translateY(22px);opacity:0}}
@media (prefers-reduced-motion: reduce){.dessins-fetes *{animation:none!important}}
`;

// --- HTML du décor (chaîne ; montée par monterDessins) ---
export function htmlDecor() {
  const figures = PLACES.map((d) =>
    `<figure class="dessin-fete" data-dessin="${d.id}" data-zone="${d.zone}" data-decision="${d.decision}" tabindex="0" role="button" aria-label="${d.nom} — ${d.role}. Toucher pour animer.">${SVG[d.id]}<figcaption><b>${d.nom}</b> — ${d.role} (${d.decision})</figcaption></figure>`
  ).join("\n");
  return `${DEFS_SVG}
<h2>Décor des Fêtes</h2>
<p class="dessins-note">6 dessins tranchés dans le décor du monde extérieur (E1, E2, E3, E4, Q-ME-3, Q-ME-4). Animations éteintes par défaut : bouton Animer, ou toucher un dessin pour animer celui-là seul.</p>
<button id="btn-animer-decor" type="button" aria-pressed="false">Animer le décor</button>
<div class="dessins-grille">
${figures}
</div>`;
}

// --- État d'animation global (mouvement réduit injectable, comme ME01-B) ---
export function creerEtatAnimation({ prefersReduced = false } = {}) {
  const etat = { anime: false, reduit: prefersReduced };
  return {
    etat,
    basculer() {
      if (etat.reduit) return { ok: false, raison: "mouvement-reduit" };
      etat.anime = !etat.anime;
      return { ok: true, anime: etat.anime };
    },
  };
}

// --- Montage : conteneur #decor-fetes, délégation d'événements.
// doc = document (navigateur) ou document-like (tests Node) : getElementById,
// createElement, head.appendChild, classList, addEventListener, closest.
export function monterDessins(doc, opts = {}) {
  const { conteneurId = "decor-fetes", prefersReduced = null } = opts;
  const conteneur = doc.getElementById(conteneurId);
  if (!conteneur) return { ok: false, raison: "conteneur-absent" };
  if (conteneur.getAttribute("data-dessins-monte") === "1") return { ok: false, raison: "deja-monte" };
  const reduit = prefersReduced !== null ? prefersReduced : !!(
    doc.defaultView && doc.defaultView.matchMedia &&
    doc.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (!doc.getElementById("style-dessins-fetes")) {
    const style = doc.createElement("style");
    style.id = "style-dessins-fetes";
    style.textContent = CSS_DESSINS;
    doc.head.appendChild(style);
  }
  conteneur.innerHTML = htmlDecor();
  conteneur.setAttribute("data-dessins-monte", "1");
  conteneur.classList.add("dessins-fetes");
  const anim = creerEtatAnimation({ prefersReduced: reduit });

  conteneur.addEventListener("click", (e) => {
    const cible = e.target && e.target.closest ? e.target.closest("button#btn-animer-decor, figure.dessin-fete") : null;
    if (!cible) return;
    if (cible.tagName === "BUTTON" || (cible.tagName || "").toLowerCase() === "button") {
      const r = anim.basculer();
      if (!r.ok) return;
      conteneur.classList.toggle("anim", r.anime);
      cible.setAttribute("aria-pressed", String(r.anime));
      return;
    }
    if (anim.etat.reduit) return;
    cible.classList.toggle("anim");
  });
  conteneur.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const figure = e.target && e.target.closest ? e.target.closest("figure.dessin-fete") : null;
    if (!figure || anim.etat.reduit) return;
    e.preventDefault();
    figure.classList.toggle("anim");
  });
  return { ok: true, dessins: PLACES.length, reduit };
}
