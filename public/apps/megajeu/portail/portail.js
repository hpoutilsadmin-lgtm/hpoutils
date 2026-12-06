// portail.js — FINAL, portail L'Étincelle — Fissure (3 déc. 2026).
// Base : LOT B, étape 7 (19 nov. 2026). Changements finaux :
// - Liens vers les dossiers finaux (../b1-grenier/, …, ../hotel-hi-ha/,
//   ../pont-lueur/) ; F1/F2/F4 branchés ; Hôtel Hi-Ha et Pont Lueur ajoutés.
// - Pont Courrier F1→F2 (7e pont) via fondation/ponts-visuels.js (copie
//   chantier 2, SHA 3df2f638…) ; F3 v4 en tableaux/ (SHA 8c3e5869…).
// - Fun-partage branché (hp-extras.js, clé hp-pont unifiée) : défi du jour,
//   table des 11 objets, carte-souvenir partageable, série + record.
// - Vraie pause (bouton + pause auto onglet caché) ; bouton « Retour à
//   La Lanterne » en haut ; bouton Sons doux ; score en direct (#score).
// - AUCUN EFFACEMENT : le bouton « Effacer ma progression » est supprimé
//   (contrat final : la sauvegarde ne s'efface jamais).
// Orchestration seulement : ordre de montage A → B → C → D, portes, progression.
// Aucun module ME01 n'est réécrit ici : ils sont importés verbatim.
// Décisions appliquées : 6e pont = Train de bois (module ME01-E) ; Q66 option 1
// (silhouette dorée #ffd66b + ruban rouge, officielle) ; Q68 option B
// (atelier-bibliothèque, fenêtre ronde — description approuvée, visuel à dessiner) ;
// bandeau #decor-fetes SOUS la scène (option A) ; fiches B1–B4 approuvées.
// Les jeux B6/B7/B5 sont des pages séparées : le portail les OUVRE (liens relatifs
// workspace), il ne les contient pas et ne les modifie pas.
// Vanilla JS, 0 dépendance, 0 requête externe. ESM — ouvrir par serveur local.
import { fractionsVersPx, appliquerPosition, borner } from "./nuit-mega-jeux-tableaux-7nov-2026/fondation/coords.js";
import { creerGestionnaire, creerScene } from "./nuit-mega-jeux-tableaux-7nov-2026/fondation/gestionnaire.js";
import { creerRegistreWORLDS } from "./nuit-mega-jeux-tableaux-7nov-2026/fondation/worlds.js";
import { appliquerDecisionsQ62 } from "./nuit-mega-jeux-tableaux-7nov-2026/fondation/seed-q62.js";
import { creerTransitions, DUREE_DEPLACEMENT_MS } from "./nuit-mega-jeux-tableaux-7nov-2026/fondation/transitions.js";
import { creerPont as creerPontMecanisme } from "./nuit-mega-jeux-tableaux-7nov-2026/tableaux/pont/pont.js";
import { PONTS, TABLE, creerPontsVisuels } from "./nuit-mega-jeux-tableaux-7nov-2026/fondation/ponts-visuels.js";
import { monterDessins, PLACES, EN_ATTENTE } from "./nuit-mega-jeux-tableaux-7nov-2026/fondation/dessins-fetes.js";
import { monterConsole } from "./nuit-mega-jeux-tableaux-7nov-2026/fondation/poche-lanterne.js";
import { pont as pontSauvegarde } from "./pont-lot-a/pont.js";
import { HPExtras } from "./hp-extras.js";

// --- Données pures (testables en machine, sans DOM) ---
export const NOMS = {
  lanterne: "La Lanterne", Lanterne: "La Lanterne", B1: "B1 — Le vieux grenier", B2: "B2 — Système d'évaporation",
  B3: "B3 — Lettre vintage", B4: "B4 — Histoire d'I.A.", B5: "B5 — La fille de la lune",
  B6: "B6 — Caribou Run — Édition des Fêtes", B7: "B7 — Cherche et Trouve — Édition des Fêtes",
  F1: "F1 — Le village du père Noël", F2: "F2 — Le bureau du Facteur doux",
  F3: "F3 — L'atelier de l'an 3120", F4: "F4 — La forêt des merveilles",
  T1: "T1 — Le saut des années 1990",
  hotel: "Hôtel Hi-Ha", "pont-lueur": "Pont Lueur d'étincelle — La fissure",
};
export const ZONES = {
  lanterne: { x: 0.13, y: 0.23 },
  B1: { x: 0.38, y: 0.18 }, B2: { x: 0.60, y: 0.18 },
  B3: { x: 0.82, y: 0.18 }, B4: { x: 0.38, y: 0.44 },
  B5: { x: 0.13, y: 0.44 }, B6: { x: 0.13, y: 0.70 },
  B7: { x: 0.82, y: 0.70 },
  F1: { x: 0.60, y: 0.44 }, F2: { x: 0.82, y: 0.44 },
  F3: { x: 0.38, y: 0.70 }, F4: { x: 0.60, y: 0.70 },
  // T1 (étape 7) : 4e rangée de la scène, sous F3 — centre de sa case (left 30 %, top 82 %, 16 × 16 %).
  T1: { x: 0.38, y: 0.90 },
  // Hôtel Hi-Ha et Pont Lueur (final, 3 déc. 2026) : 4e rangée, sous F4 et B7.
  hotel: { x: 0.60, y: 0.90 },
  "pont-lueur": { x: 0.82, y: 0.90 },
};
// États des portes (final, 3 déc. 2026) : tout est jouable sauf B5
// (avant-première) ; F1, F2, F4, Hôtel et Pont Lueur pointent vers leurs
// dossiers finaux (constructeurs en parallèle — voir RAPPORT.md).
export const ETATS = {
  lanterne: "hub", B1: "jouable", B2: "jouable",
  B3: "jouable", B4: "jouable",
  B5: "avant-premiere", B6: "jouable", B7: "jouable",
  F1: "jouable", F2: "jouable", F3: "jouable", F4: "jouable",
  T1: "jouable", hotel: "jouable", "pont-lueur": "jouable",
};
export const ID_JEU = { B1: "B1", B2: "B2", B3: "B3", B4: "B4", B5: "lune", B6: "caribou-run-fetes", B7: "cherche-trouve-fetes", F1: "F1", F2: "F2", F3: "F3", F4: "F4", T1: "T1", hotel: "hotel-hi-ha", "pont-lueur": "pont-lueur" };
export const URLS_JEUX = {
  B1: "../b1-grenier/b1-grenier.html",
  B2: "../b2-evaporation/b2-evaporation.html",
  B3: "../b3-lettre/b3-lettre.html",
  B4: "../b4-histoire-ia/b4-histoire-ia.html",
  B5: "../b5-fille-de-la-lune/index.html",
  B6: "../b6-caribou-run-fetes/caribou-run-fetes.html",
  B7: "../b7-cherche-trouve-fetes/cherche-trouve-fetes.html",
  F1: "../f1-village/f1-village-du-pere-noel.html",
  F2: "../f2-facteur/f2-facteur.html",
  F3: "../f3-atelier-3120/f3-atelier-3120.html",
  F4: "../f4-foret/f4-foret-des-merveilles.html",
  T1: "../t1-annees-1990/t1-saut-annees-1990.html",
  hotel: "../hotel-hi-ha/hotel-hi-ha.html",
  "pont-lueur": "../pont-lueur/index.html",
};
export const CONTENUS_B1_B4 = {
  B1: "10 objets concrets d'atelier québécois ; la Poche-Lanterne est la lampe du joueur.",
  B2: "6 recettes réelles sans alcool : 2 sirops (érable, bleuets), chocolat chaud, tisane, jus de pomme, limonade.",
  B3: "Parcours : chandelle → crayon fusain → écriture → pli et timbre → transmission.",
  B4: "19 faits : 10 d'histoire + 5 d'aujourd'hui, vérifiés ; 4 futurs possibles, étiquetés HYPOTHÈSE.",
};
export const HUB_Q68 =
  "Atelier-bibliothèque en bois, fenêtre ronde, table de lecture ; " +
  "la Poche-Lanterne posée sur la table ; 12 portes, une par tableau. " +
  "Visuel à dessiner (Q68, option B).";
export const DESSINS_PLACES = PLACES;
export const DESSINS_EN_ATTENTE = EN_ATTENTE;

export function estJouable(zone) { return ETATS[zone] === "jouable"; }
export function estAvantPremiere(zone) { return ETATS[zone] === "avant-premiere"; }
export function aBoutonJouer(zone) { return estJouable(zone) || estAvantPremiere(zone); }
export function pontPourEtape(de, vers) {
  const etape = TABLE.find((e) => e.de === de && e.vers === vers);
  if (!etape) return { ok: false, raison: "etape-inconnue" };
  return { ok: true, etape: { ...etape }, pont: etape.pont ? { ...PONTS[etape.pont] } : null };
}
export function voyageDepuis(position) {
  return TABLE.filter((e) => e.de === position).map((e) => ({ ...e }));
}
// Enregistre une visite dans la clé unique hp-pont (via le pont LOT A).
// pontObj : objet { lire(), ecrire() } — pontSauvegarde en production, faux save en tests.
export function enregistrerVisite(pontObj, idJeu, urlEntree) {
  const etat = (pontObj && typeof pontObj.lire === "function" && pontObj.lire()) || {};
  const visites = { ...(etat.visites || {}), ...(etat.visited || {}) };
  const visite = { date: new Date().toISOString(), urlEntree };
  visites[idJeu] = visite;
  if (pontObj && typeof pontObj.ecrire === "function") pontObj.ecrire({ ...etat, visited: visites });
  return visite;
}
export function lireProgression(pontObj) {
  const etat = (pontObj && typeof pontObj.lire === "function" && pontObj.lire()) || {};
  return { ...(etat.visites || {}), ...(etat.visited || {}) };
}

// --- Démarrage navigateur (rien n'est touché à l'import : testable en Node) ---
export function demarrerPortail(doc, win) {
  const { registre } = appliquerDecisionsQ62(creerRegistreWORLDS());
  const mouvementReduit = win.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scene = doc.getElementById("scene");
  const elEtincelle = doc.getElementById("etincelle");
  const elGepeto = doc.getElementById("gepeto");
  const elPixel = doc.getElementById("pixel");
  const elEtat = doc.getElementById("etat-etincelle");
  const elPosition = doc.getElementById("position-etincelle");
  const elRes = doc.getElementById("res");
  const elListeVisites = doc.getElementById("liste-visites");
  const elScore = doc.getElementById("score");
  const btnPause = doc.getElementById("btn-pause");
  const btnSon = doc.getElementById("btn-son");
  // Vraie pause (final, 3 déc. 2026) : bloque les nouveaux déplacements et
  // traversées ; la sortie (Retour à La Lanterne) reste toujours possible.
  // Une traversée déjà lancée se termine (2,6–4,2 s) — voir RAPPORT.md.
  let enPause = false;
  function mettrePause(v) {
    enPause = v;
    if (btnPause) {
      btnPause.setAttribute("aria-pressed", v ? "true" : "false");
      btnPause.textContent = v ? "Reprendre" : "Pause";
    }
    try { gestionnaire.definirVisible(!v); } catch { /* jamais bloquant */ }
    if (elRes) elRes.textContent = v ? "En pause — touche Reprendre pour continuer." : "";
  }
  // Score en direct (pilier 4) : objets ramassés sur 11, série du défi du
  // jour et record de série — lus dans hp-pont.extras (module hp-extras.js).
  function majScore() {
    if (!elScore) return;
    let ex = {};
    try { ex = HPExtras.lire() || {}; } catch { /* score par défaut */ }
    const n = Object.keys(ex.obj || {}).length;
    const serie = ex.serie || 0;
    const record = ex.meilleureSerie || 0;
    elScore.textContent =
      "Ton score : " + n + " objet" + (n > 1 ? "s" : "") + " sur 11" +
      " · Série du défi : " + serie + " jour" + (serie > 1 ? "s" : "") +
      " · Record de série : " + record + " jour" + (record > 1 ? "s" : "") +
      (n === 0 ? " — visite un tableau pour ramasser ton premier objet." : n === 11 ? " — bravo, tu as tout ramassé !" : ".");
  }

  // Silhouette officielle Q66 : cœur doré #ffd66b + halo + petit ruban rouge (Q-ME-8).
  function dessinerEtincelle() {
    const c = doc.getElementById("etincelle-canvas");
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 72, 72);
    const halo = ctx.createRadialGradient(36, 36, 2, 36, 36, 34);
    halo.addColorStop(0, "rgba(255, 214, 107, 0.9)");
    halo.addColorStop(1, "rgba(255, 214, 107, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 72, 72);
    ctx.save();
    ctx.translate(36, 38); ctx.scale(1.4, 1.4);
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.bezierCurveTo(-12, -4, -8, -14, 0, -6);
    ctx.bezierCurveTo(8, -14, 12, -4, 0, 8);
    ctx.fillStyle = "#ffd66b";
    ctx.fill();
    ctx.restore();
    // Ruban rouge noué à la base du cœur (Q-ME-8, officiel avec Q66).
    ctx.fillStyle = "#c8102e";
    ctx.beginPath(); ctx.moveTo(36, 50); ctx.lineTo(27, 58); ctx.lineTo(36, 56); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(36, 50); ctx.lineTo(45, 58); ctx.lineTo(36, 56); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(36, 51, 3, 0, Math.PI * 2); ctx.fill();
  }
  function dessinerPixel() {
    const c = doc.getElementById("pixel-canvas");
    const ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 72, 72);
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "#668C78";
    ctx.lineWidth = 2;
    ctx.arc(36, 36, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#f6eddd";
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("?", 36, 43);
  }

  const gestionnaire = creerGestionnaire({
    mouvementReduit,
    durees: { "etincelle:walk": DUREE_DEPLACEMENT_MS, "etincelle:idle": 1000, "pixel:walk": 700 },
    onEtat: (ev) => { if (ev.personnage === "etincelle" && elEtat) elEtat.textContent = ev.etat; },
  });
  const mondeExterieur = creerScene({
    id: "monde-exterieur",
    enter: () => {},
    exit: () => {},
  });
  gestionnaire.attacherScene(mondeExterieur);
  mondeExterieur.entrer();

  const transitions = creerTransitions({
    gestionnaire,
    pont: creerPontMecanisme(),
    mouvementReduit,
  });

  // Progression : reprise de la position courante (hp-pont), sinon La Lanterne.
  // (lireProgression ne renvoie que les visites : la position se lit dans l'état brut.)
  const etatPortail = (pontSauvegarde.lire() || {});
  let positionEtincelle = { ...ZONES.lanterne };
  const positionSauvee = etatPortail.positionCourante;
  if (positionSauvee && ZONES[positionSauvee]) positionEtincelle = { ...ZONES[positionSauvee] };
  let positionCourante = positionSauvee && ZONES[positionSauvee] ? positionSauvee : "lanterne";
  const positionGepeto = { x: 0.13, y: 0.45 };
  const positionPixel = { x: 0.80, y: 0.75 };

  function tailleScene() { return { largeur: scene.clientWidth, hauteur: scene.clientHeight }; }
  function placerTout() {
    const t = tailleScene();
    appliquerPosition(elEtincelle, positionEtincelle, t);
    appliquerPosition(elGepeto, positionGepeto, t);
    appliquerPosition(elPixel, positionPixel, t);
    if (elPosition) elPosition.textContent = `(${positionEtincelle.x.toFixed(2)}, ${positionEtincelle.y.toFixed(2)})`;
  }
  function afficherProgression() {
    if (!elListeVisites) return;
    const visites = lireProgression(pontSauvegarde);
    elListeVisites.innerHTML = "";
    for (const id of ["lanterne", "B1", "B2", "B3", "B4", "B5", "B6", "B7", "F1", "F2", "F3", "F4", "T1", "hotel", "pont-lueur"]) {
      const li = doc.createElement("li");
      const v = visites[id];
      li.textContent = NOMS[id] + (v ? " — visité le " + String(v.date).slice(0, 10) : " — pas encore visité");
      if (v) li.className = "visite";
      elListeVisites.appendChild(li);
    }
    majScore();
  }
  function noterArrivee(zone) {
    positionCourante = zone;
    try {
      const etat = pontSauvegarde.lire() || {};
      const visites = { ...(etat.visites || {}), ...(etat.visited || {}) };
      visites[zone] = { date: new Date().toISOString() };
      pontSauvegarde.ecrire({ ...etat, visited: visites, positionCourante: zone });
    } catch { /* la sauvegarde ne bloque jamais le jeu */ }
    afficherProgression();
  }

  // Déplacement libre (boutons de contrôle) : marche 700 ms, sans pont.
  // Les ponts ne s'appliquent qu'aux étapes du voyage (§ ponts) : un saut direct
  // entre deux zones non voisines est un déplacement, pas une traversée.
  function deplacerEtincelle(vers) {
    if (enPause) return;
    const depart = { ...positionEtincelle };
    const arrivee = borner(ZONES[vers]);
    const duree = mouvementReduit ? 0 : DUREE_DEPLACEMENT_MS;
    const debut = win.performance.now();
    gestionnaire.jouer("etincelle", "walk").then(() => { if (elEtat) elEtat.textContent = "idle"; });
    demarrerBoucleTick();
    if (duree === 0) { positionEtincelle = arrivee; placerTout(); noterArrivee(vers); return; }
    function pas(maintenant) {
      const k = Math.min(1, (maintenant - debut) / duree);
      positionEtincelle = {
        x: depart.x + (arrivee.x - depart.x) * k,
        y: depart.y + (arrivee.y - depart.y) * k,
      };
      placerTout();
      if (k < 1) win.requestAnimationFrame(pas);
      else noterArrivee(vers);
    }
    win.requestAnimationFrame(pas);
  }
  // Le vol B1→B4 (repli, sans pont) : même marche, statut « vole ».
  function volerVers(vers) {
    if (elRes) elRes.textContent = "Étincelle vole vers " + NOMS[vers] + " (pas de pont — repli du voyage).";
    deplacerEtincelle(vers);
  }

  // Ponts visuels (ME01-E, Train de bois inclus) : montés sur #bar / #sens / #dec / #veh / #st.
  let boucleEnCours = false;
  function demarrerBoucleTick() {
    if (boucleEnCours) return;
    boucleEnCours = true;
    (function cadre() {
      gestionnaire.tick();
      if (ponts.busy) win.requestAnimationFrame(cadre);
      else boucleEnCours = false;
    })();
  }
  const ponts = creerPontsVisuels({
    transitions,
    mouvementReduit,
    document: doc,
    onDemarrage: () => demarrerBoucleTick(),
    onResultat: (r) => {
      if (elRes) elRes.textContent = "Dernier résultat : " + JSON.stringify(r);
      if (r.ok) {
        // Arrivée réelle : l'étincelle se pose sur la carte d'arrivée.
        // (La TABLE écrit « Lanterne », le portail écrit « lanterne » : on normalise.)
        let dest = r.sens === "aller" ? r.vers : r.de;
        if (dest === "Lanterne") dest = "lanterne";
        if (ZONES[dest]) { positionEtincelle = { ...ZONES[dest] }; placerTout(); noterArrivee(dest); }
        // Fun-partage : la traversée compte son pont (réplique + compteur).
        try { if (r.pont) HPExtras.pont(r.pont); } catch { /* jamais bloquant */ }
      }
    },
  });
  const montePonts = ponts.mount(doc);

  // Liste des étapes du voyage : toucher une étape la traverse par son pont (ou par le vol).
  const ol = doc.getElementById("etapes");
  const boutonsEtapes = [];
  TABLE.forEach((etape, i) => {
    const li = doc.createElement("li");
    const b = doc.createElement("button");
    b.type = "button";
    b.textContent = (i + 1) + ". " + NOMS[etape.de] + " → " + NOMS[etape.vers] + " — " +
      (etape.pont ? PONTS[etape.pont].nom : "Le vol (pas de pont)");
    b.addEventListener("click", () => {
      if (enPause) {
        if (elRes) elRes.textContent = "En pause — touche Reprendre pour continuer.";
        return;
      }
      const choix = ponts.selectionnerEtape(etape.de, etape.vers);
      if (!choix.ok) return;
      boutonsEtapes.forEach((x) => x.removeAttribute("aria-current"));
      b.setAttribute("aria-current", "true");
      if (!etape.pont) { volerVers(etape.vers); return; }
      ponts.traverserEtape({ de: etape.de, vers: etape.vers });
    });
    boutonsEtapes.push(b);
    li.appendChild(b);
    ol.appendChild(li);
  });
  if (boutonsEtapes[0]) boutonsEtapes[0].setAttribute("aria-current", "true");

  // Contrôles : déplacement libre + retour Lanterne + transport par Gepeto.
  // La pause bloque les déplacements, jamais la sortie vers La Lanterne.
  doc.getElementById("controles").addEventListener("click", (e) => {
    const bouton = e.target.closest("button[data-destination]");
    if (!bouton) return;
    gestionnaire.geste();
    const dest = bouton.dataset.destination;
    if (dest === "lanterne") {
      transitions.retourLanterne().then(() => { positionEtincelle = { ...ZONES.lanterne }; placerTout(); noterArrivee("lanterne"); });
      return;
    }
    if (enPause) {
      if (elRes) elRes.textContent = "En pause — touche Reprendre pour continuer.";
      return;
    }
    deplacerEtincelle(dest);
  });
  const btnTransport = doc.createElement("button");
  btnTransport.type = "button";
  btnTransport.id = "btn-transport";
  btnTransport.textContent = "Gepeto me transporte";
  btnTransport.addEventListener("click", async () => {
    if (enPause) {
      if (elRes) elRes.textContent = "En pause — touche Reprendre pour continuer.";
      return;
    }
    const r = await transitions.transporter();
    if (r.ok) { positionEtincelle = { ...positionGepeto }; placerTout(); }
  });
  doc.getElementById("controles").appendChild(btnTransport);

  // Portes « Jouer » / avant-première : enregistrer la visite AVANT de partir,
  // et ramasser l'objet de la porte (fun-partage, hp-pont.extras).
  for (const zone of ["B1", "B2", "B3", "B4", "B5", "B6", "B7", "F1", "F2", "F3", "F4", "T1", "hotel", "pont-lueur"]) {
    const lien = doc.querySelector(`a.btn-jouer[href="${URLS_JEUX[zone]}"]`);
    if (!lien) continue;
    lien.addEventListener("click", () => {
      enregistrerVisite(pontSauvegarde, ID_JEU[zone], URLS_JEUX[zone]);
      noterArrivee(zone);
      try { HPExtras.visite(zone, lien); } catch { /* jamais bloquant */ }
    });
  }
  // Barre du haut : retour à La Lanterne (sortie toujours possible, même en
  // pause), pause / reprise, sons doux. Partage de la carte-souvenir.
  const btnLanterne = doc.getElementById("btn-lanterne");
  if (btnLanterne) btnLanterne.addEventListener("click", async () => {
    gestionnaire.geste();
    await transitions.retourLanterne();
    positionEtincelle = { ...ZONES.lanterne };
    placerTout();
    noterArrivee("lanterne");
    if (win.scrollTo) win.scrollTo({ top: 0, behavior: mouvementReduit ? "auto" : "smooth" });
  });
  if (btnPause) btnPause.addEventListener("click", () => mettrePause(!enPause));
  function majSon() {
    let on = true;
    try { on = HPExtras.lire().son !== false; } catch { /* sons par défaut */ }
    if (btnSon) {
      btnSon.setAttribute("aria-pressed", on ? "true" : "false");
      btnSon.textContent = on ? "Sons doux : oui" : "Sons doux : non";
    }
  }
  if (btnSon) btnSon.addEventListener("click", () => {
    let on = true;
    try { on = HPExtras.lire().son !== false; } catch { /* sons par défaut */ }
    try { HPExtras.reglages({ son: !on }); } catch { /* jamais bloquant */ }
    majSon();
  });
  const btnPartager = doc.getElementById("btn-partager");
  if (btnPartager) btnPartager.addEventListener("click", () => {
    try { HPExtras.partager("#fun-souvenir"); } catch { /* jamais bloquant */ }
  });

  win.addEventListener("resize", placerTout);
  doc.addEventListener("visibilitychange", () => {
    gestionnaire.definirVisible(!doc.hidden);
    // Pause auto quand l'onglet se cache ; la reprise est manuelle (bouton).
    if (doc.hidden && !enPause) mettrePause(true);
  });

  dessinerEtincelle();
  dessinerPixel();
  placerTout();
  afficherProgression();
  // Fun-partage : défi du jour + table des objets (clé hp-pont unifiée).
  try { HPExtras.table("#fun-table"); } catch { /* jamais bloquant */ }
  try { HPExtras.defi("#fun-defi"); } catch { /* jamais bloquant */ }
  majSon();
  majScore();

  // Montages A → B → C → D, dans cet ordre (Q-ME-9). Décor puis console, en fin de script.
  // Le portail reste utilisable sans le décor ni la console (repli documenté ME01-C/D).
  let monteDessins = { ok: false, raison: "non-tente" };
  let monteConsole = { ok: false, raison: "non-tente" };
  try { monteDessins = monterDessins(doc); } catch { monteDessins = { ok: false, raison: "erreur-montage" }; }
  try { monteConsole = monterConsole(doc); } catch { monteConsole = { ok: false, raison: "erreur-montage" }; }

  return {
    registre, gestionnaire, transitions, ponts, montePonts, monteDessins, monteConsole,
    get positionCourante() { return positionCourante; },
    get positionEtincelle() { return { ...positionEtincelle }; },
    get enPause() { return enPause; },
    mettrePause, majScore,
  };
}

if (typeof document !== "undefined" && typeof window !== "undefined") {
  demarrerPortail(document, window);
}
