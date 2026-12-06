// worlds.js — Registre WORLDS de Mega Jeux (fondation, nuit 7 nov. 2026).
// LE registre manquant (audit lecture seule §3 ; FICHE-Q62 §4) : « à créer, pas
// à déduire ». Il fait foi des 11 tableaux : hub Lanterne + 7 base + 4 festifs.
// RÈGLE ABSOLUE : aucun nom n'est inventé ici. Les 11 noms sont null tant que HP
// ne les a pas donnés (Q62 — tranchée 10 nov. 2026, 11/11 : LOT-Q62-PREPARATION.md §7). Toute inscription (nom ou placement) exige une
// provenance { par: "HP", ... } : le registre enregistre les décisions d'HP,
// il ne les prend pas.
// Le registre ne persiste rien lui-même (aucun localStorage ici) : la clé de
// sauvegarde unique est Q74, non tranchée. Il est en mémoire ; l'hôte décide
// où le conserver quand Q74 sera tranchée.
// Vanilla JS, 0 dépendance. Tests machine : worlds.test.mjs.
// Nom de travail du moteur : HP WORLD ENGINE (E3, PROVISOIRE — vérification
// juridique avant publication, jamais définitif).

export const HUB = {
  id: "lanterne",
  type: "hub",
  // Rôle confirmé (cahier MINI STUDIO §2.1 ; DOSSIER-CENTRAL §3) : refuge
  // d'Étincelle, lieu de retour et de lecture. Tout le reste (visuel, route,
  // comportement, contenu de lecture) est à définir — Q68.
  nom: "La Lanterne",
  role: "refuge-retour-lecture",
  statut: "conception",
};

export const EMPACEMENTS = [
  { id: "B1", type: "base", description: "Univers permanent" },
  { id: "B2", type: "base", description: "Univers permanent" },
  { id: "B3", type: "base", description: "Univers permanent" },
  { id: "B4", type: "base", description: "Univers permanent" },
  { id: "B5", type: "base", description: "Univers permanent" },
  { id: "B6", type: "base", description: "Univers permanent" },
  { id: "B7", type: "base", description: "Univers permanent" },
  { id: "F1", type: "fete", description: "Univers saisonnier" },
  { id: "F2", type: "fete", description: "Univers saisonnier" },
  { id: "F3", type: "fete", description: "Univers saisonnier" },
  { id: "F4", type: "fete", description: "Univers saisonnier" },
];

// Contenus connus, hors grille (aucun emplacement assigné — FICHE-Q62 §3).
// Statuts sourcés, jamais déduits. "introuvable" ne peut pas être placé.
export const CONTENUS_CONNUS = {
  lune: {
    id: "lune", type: "tableau", statut: "prototype",
    decision: "HP 6 nov. 12 h 58 : devient un tableau — placé en B5 (HP, 10 nov. 14 h 02)",
  },
  "caribou-run": {
    id: "caribou-run", type: "tableau", statut: "construit",
    decision: "Jeu live v1.1, à raccorder par adaptateur, jamais réécrit",
  },
  "cherche-trouve": {
    id: "cherche-trouve", type: "tableau", statut: "construit",
    decision: "Jeu live v1.1, à raccorder par adaptateur, jamais réécrit",
  },
  "caribou-run-fetes": {
    id: "caribou-run-fetes", type: "tableau", statut: "conception",
    decision: "Édition des Fêtes de Caribou Run décidée par HP (10 nov. 14 h 03) : nez rouge, sapins, cadeaux, loups — à construire ; original live v1.1 jamais réécrit",
  },
  "cherche-trouve-fetes": {
    id: "cherche-trouve-fetes", type: "tableau", statut: "conception",
    decision: "Édition des Fêtes de Cherche et Trouve décidée par HP (10 nov. 14 h 06) : chocolat chaud, décoration, lumières dehors — à construire ; original live v1.1 jamais réécrit",
  },
  noel: {
    id: "noel", type: "tableau", statut: "conception",
    decision: "Facteur + VRAIES cartes virtuelles — F2, Le bureau du Facteur doux (HP, 10 nov. 13 h 17) ; contenu non placé (à construire, Q63 répondue pour le facteur)",
  },
  frontieres: {
    id: "frontieres", type: "tableau", statut: "introuvable",
    decision: "« Les frontières du possible » (X12) : 0 fichier — Q64 avant tout placement",
  },
  "pont-fissure": {
    id: "pont-fissure", type: "pont", statut: "prototype",
    decision: "Pont entre jeux, projet distinct « Lueur d'étincelle » — pas un tableau",
  },
};

export function creerRegistreWORLDS() {
  const slots = {};
  for (const e of EMPACEMENTS) {
    slots[e.id] = {
      id: e.id, type: e.type, description: e.description,
      nom: null, // NOM À VENIR — null tant que HP n'a pas nommé (Q62).
      contenuId: null,
      provenance: null,
    };
  }
  const placements = {}; // contenuId -> emplacementId
  const journal = [];

  function provenanceExigee(provenance, action) {
    if (!provenance || provenance.par !== "HP") {
      journal.push({ type: "provenance-manquante", action, detail: "seul HP nomme et place (Q62)" });
      return false;
    }
    return true;
  }

  return {
    get hub() { return { ...HUB }; },
    get journal() { return [...journal]; },

    lire() {
      return {
        hub: { ...HUB },
        slots: Object.values(slots).map((s) => ({ ...s })),
        placements: { ...placements },
      };
    },

    compter() {
      const tous = Object.values(slots);
      return {
        total: tous.length,
        nommes: tous.filter((s) => s.nom !== null).length,
        vides: tous.filter((s) => s.contenuId === null).length,
        occupes: tous.filter((s) => s.contenuId !== null).length,
        base: tous.filter((s) => s.type === "base").length,
        fete: tous.filter((s) => s.type === "fete").length,
      };
    },

    // Nomme un emplacement. Exige la provenance HP. Refuse un nom vide.
    nommer(emplacementId, nom, provenance) {
      const slot = slots[emplacementId];
      if (!slot) return { ok: false, raison: "emplacement-inconnu" };
      if (!provenanceExigee(provenance, "nommer")) return { ok: false, raison: "provenance-manquante" };
      if (typeof nom !== "string" || nom.trim() === "") return { ok: false, raison: "nom-vide" };
      slot.nom = nom.trim();
      slot.provenance = { ...provenance };
      return { ok: true };
    },

    // Place un contenu dans un emplacement. Exige la provenance HP.
    // Refuse : emplacement/contenu inconnu, emplacement occupé, contenu déjà
    // placé, contenu introuvable (Frontières), pont dans un emplacement
    // (un pont n'est pas un tableau). Avertit (journal, sans refuser) quand
    // le placement contredit un fait établi : Noël hors F (Q63), Lune en
    // fête sans que ce soit dit (TABLEAUX.md §5.3).
    placer(contenuId, emplacementId, provenance) {
      const slot = slots[emplacementId];
      if (!slot) return { ok: false, raison: "emplacement-inconnu" };
      const contenu = CONTENUS_CONNUS[contenuId];
      if (!contenu) return { ok: false, raison: "contenu-inconnu" };
      if (!provenanceExigee(provenance, "placer")) return { ok: false, raison: "provenance-manquante" };
      if (slot.contenuId !== null) return { ok: false, raison: "emplacement-occupe" };
      if (placements[contenuId]) return { ok: false, raison: "contenu-deja-place" };
      if (contenu.statut === "introuvable") return { ok: false, raison: "contenu-introuvable" };
      if (contenu.type === "pont") return { ok: false, raison: "pont-pas-tableau" };
      if (contenuId === "noel" && slot.type !== "fete") {
        journal.push({ type: "avertissement", action: "placer", detail: "Noël placé hors F : Q63 dit qu'il est un des F1–F4" });
      }
      if (contenuId === "lune" && slot.type === "fete") {
        journal.push({ type: "avertissement", action: "placer", detail: "Lune placée en fête : un ciel étoilé n'est pas une fête sans décision" });
      }
      slot.contenuId = contenuId;
      slot.provenance = { ...provenance };
      placements[contenuId] = emplacementId;
      return { ok: true };
    },

    // Retire le contenu d'un emplacement (le contenu redevient non placé).
    retirer(emplacementId, provenance) {
      const slot = slots[emplacementId];
      if (!slot) return { ok: false, raison: "emplacement-inconnu" };
      if (!provenanceExigee(provenance, "retirer")) return { ok: false, raison: "provenance-manquante" };
      if (slot.contenuId === null) return { ok: false, raison: "emplacement-vide" };
      delete placements[slot.contenuId];
      slot.contenuId = null;
      return { ok: true };
    },
  };
}
