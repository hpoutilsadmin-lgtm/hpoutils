// gestionnaire.js — Gestionnaire UNIQUE de Mega Jeux (fondation, nuit 7 nov. 2026).
// Règle (audit moteur local §5.2) : UN seul gestionnaire d'états de personnages
// (le contrôleur D, adapté sur React) + UN seul gestionnaire de cycle de vie de
// scènes (contrat enter/pause/resume/exit, aligné sur le cycle destroy() de la
// spec 12 modules). HGPTO reste la mascotte du site, pas un gestionnaire.
// Le contrôleur D n'est PAS recopié ici : il est importé de sa source unique
// (nuit-mega-jeux-6nov-2026/D-animations/controleur-animation.js, 169 lignes,
// 72/72 tests). Toute correction du contrôleur se fait là-bas, jamais ici.
// Vanilla JS, 0 dépendance. Tests machine : gestionnaire.test.mjs.
// Nom de travail du moteur : HP WORLD ENGINE (E3, PROVISOIRE — vérification
// juridique avant publication, jamais définitif).

import {
  creerControleurAnimation,
  ETATS,
  PRIORITES,
  ETATS_PAR_PERSONNAGE,
} from "../../nuit-mega-jeux-6nov-2026/D-animations/controleur-animation.js";

export { creerControleurAnimation, ETATS, PRIORITES, ETATS_PAR_PERSONNAGE };

// --- Seuil d'inactivité : DEUX valeurs coexistent aujourd'hui ---
// Démo corrigée : 12 s (idleFor > 12000). HGPTO : 40 s suggestion / 50 s sommeil.
// L'audit recommande un seuil unique avec HGPTO (40/50 s) — mais c'est une
// RECOMMANDATION, pas une décision : le seuil n'est donc PAS fixé ici.
// Il vient de la configuration ; absent = aucune réaction d'inactivité, et le
// journal le consigne (refus d'inventer, comme le contrôleur D).
export const SEUILS_CONNUS = {
  demoCorrigeeMs: 12000,
  hgptoSuggestionMs: 40000,
  hgptoSommeilMs: 50000,
};

// --- Contrat de scène : enter / pause / resume / exit / destroy ---
// Une seule scène active à la fois dans un gestionnaire. Gardes strictes :
// pas de double enter, pas de exit sans enter, destroy() nettoie tout
// (contrôleur annulé, écouteurs retirés, fonctions de nettoyage appelées).
// Le contrat s'aligne sur le cycle de vie avec destroy() de la spec 12 modules.
export function creerScene(definition = {}) {
  const {
    id = "scene-sans-id",
    enter = () => {},
    pause = () => {},
    resume = () => {},
    exit = () => {},
    destroy = () => {},
  } = definition;

  let active = false;
  let enPause = false;
  let detruite = false;
  const nettoyages = [];
  const journal = [];

  function verifierVivante(action) {
    if (detruite) {
      journal.push({ type: "scene-detruite", action });
      return false;
    }
    return true;
  }

  return {
    get id() { return id; },
    get active() { return active; },
    get enPause() { return enPause; },
    get detruite() { return detruite; },
    get journal() { return [...journal]; },

    // Enregistre un nettoyage (retrait d'écouteur, annulation de minuteur...)
    // appelé par destroy(). Modèle : HgptoPont.tsx useEffect cleanup.
    surNettoyage(fn) {
      if (typeof fn === "function") nettoyages.push(fn);
      return this;
    },

    entrer(...args) {
      if (!verifierVivante("entrer")) return { ok: false, raison: "scene-detruite" };
      if (active) {
        journal.push({ type: "double-enter", id });
        return { ok: false, raison: "deja-active" };
      }
      active = true; enPause = false;
      enter(...args);
      return { ok: true };
    },

    mettreEnPause(...args) {
      if (!verifierVivante("pause")) return { ok: false, raison: "scene-detruite" };
      if (!active || enPause) return { ok: false, raison: "pause-impossible" };
      enPause = true;
      pause(...args);
      return { ok: true };
    },

    reprendre(...args) {
      if (!verifierVivante("reprendre")) return { ok: false, raison: "scene-detruite" };
      if (!active || !enPause) return { ok: false, raison: "reprise-impossible" };
      enPause = false;
      resume(...args);
      return { ok: true };
    },

    sortir(...args) {
      if (!verifierVivante("sortir")) return { ok: false, raison: "scene-detruite" };
      if (!active) return { ok: false, raison: "non-active" };
      active = false; enPause = false;
      exit(...args);
      return { ok: true };
    },

    detruire(...args) {
      if (detruite) return { ok: false, raison: "deja-detruite" };
      if (active) this.sortir();
      detruite = true;
      for (const fn of nettoyages) {
        try { fn(); } catch (e) { journal.push({ type: "nettoyage-echec", erreur: String(e && e.message || e) }); }
      }
      destroy(...args);
      return { ok: true };
    },
  };
}

// --- Gestionnaire : contrôleur D + scène active + seuil d'inactivité ---
// Une seule instance par monde. Le gestionnaire ne gère pas les positions
// (c'est coords.js) et ne dessine rien (c'est l'hôte / le rendu).
export function creerGestionnaire(config = {}) {
  const {
    durees = {},
    chargeurs = {},
    personnages = ETATS_PAR_PERSONNAGE,
    mouvementReduit = false,
    maintenant = () => (typeof performance !== "undefined" ? performance.now() : Date.now()),
    // onEtat reçoit UN objet { personnage, etat, phase, a } (signature du
    // contrôleur D : emettre() passe un seul objet, pas deux arguments).
    onEtat = () => {},
    // Seuil d'inactivité en ms. ABSENT par défaut : aucune réaction d'inactivité
    // tant que HP n'a pas tranché entre 12 s (démo) et 40/50 s (HGPTO).
    seuilInactiviteMs = null,
    onInactivite = () => {},
  } = config;

  const controleur = creerControleurAnimation({
    personnages, durees, chargeurs,
    mouvementReduit, maintenant, onEtat,
  });

  let scene = null;
  let dernierGeste = maintenant();
  let inactiviteSignalee = false;
  const journal = [];

  if (seuilInactiviteMs === null) {
    journal.push({
      type: "seuil-inactivite-absent",
      detail: "12 s (démo) ou 40/50 s (HGPTO) : à trancher. Aucune réaction d'inactivité.",
    });
  }

  return {
    get controleur() { return controleur; },
    get scene() { return scene; },
    get journal() { return [...journal, ...controleur.journal]; },

    // Le contrôleur D exposé tel quel (jouer/tick/pause/reprendre/annuler...).
    jouer: (p, e, o) => controleur.jouer(p, e, o),
    tick: () => controleur.tick(),
    annuler: (r) => controleur.annuler(r),

    // Signale un geste du joueur (doigt/souris/clavier) : remet le compteur
    // d'inactivité à zéro. Sans geste, le seuil (s'il est configuré) déclenche
    // onInactivite une seule fois jusqu'au prochain geste.
    geste() {
      dernierGeste = maintenant();
      inactiviteSignalee = false;
    },

    verifierInactivite() {
      if (seuilInactiviteMs === null || inactiviteSignalee) return { inactif: false };
      if (maintenant() - dernierGeste >= seuilInactiviteMs) {
        inactiviteSignalee = true;
        onInactivite({ inactifDepuisMs: maintenant() - dernierGeste });
        return { inactif: true };
      }
      return { inactif: false };
    },

    // Attache une scène au gestionnaire (une seule à la fois).
    attacherScene(nouvelleScene) {
      if (scene && scene.active) {
        journal.push({ type: "scene-deja-active", id: scene.id });
        return { ok: false, raison: "scene-deja-active" };
      }
      scene = nouvelleScene;
      return { ok: true };
    },
    detacherScene() {
      const s = scene;
      scene = null;
      return s;
    },

    // Pause hors écran (Q85, mécanisme prêt, activation = choix de l'hôte) :
    // l'hôte appelle definirVisible(false) quand l'onglet se cache.
    definirVisible(visible) {
      if (visible) controleur.reprendre();
      else controleur.pause();
      return !controleur.enPause;
    },

    // Destruction complète : scène détruite + contrôleur annulé.
    detruire() {
      if (scene) { scene.detruire(); scene = null; }
      controleur.annuler("gestionnaire-detruit");
      return { ok: true };
    },
  };
}

// --- Adaptateur React (patron HgptoPont.tsx) ---
// Usage côté React (documenté, pas exécuté ici — ce module est vanilla) :
//   useEffect(() => {
//     const g = creerGestionnaire({ durees, onEtat: setEtat });
//     const branchement = brancherReact(g, { ajouterEcouteur, retirerEcouteur });
//     branchement.monter();
//     return () => branchement.demonter();   // <-- cleanup useEffect, comme HgptoPont.tsx:46
//   }, []);
// ajouterEcouteur/retirerEcouteur sont les fonctions de l'hôte (par défaut :
// document.addEventListener / removeEventListener quand document existe).
export function brancherReact(gestionnaire, { ajouterEcouteur, retirerEcouteur } = {}) {
  const ajouter = ajouterEcouteur || ((t, f, o) => (typeof document !== "undefined" ? document.addEventListener(t, f, o) : undefined));
  const retirer = retirerEcouteur || ((t, f, o) => (typeof document !== "undefined" ? document.removeEventListener(t, f, o) : undefined));
  const ecouteurs = [];
  let monte = false;

  function surGeste() { gestionnaire.geste(); }

  return {
    get monte() { return monte; },
    monter() {
      if (monte) return { ok: false, raison: "deja-monte" };
      monte = true;
      for (const type of ["pointerdown", "keydown"]) {
        ajouter(type, surGeste, { passive: true });
        ecouteurs.push(type);
      }
      return { ok: true };
    },
    demonter() {
      if (!monte) return { ok: false, raison: "non-monte" };
      monte = false;
      for (const type of ecouteurs) retirer(type, surGeste);
      ecouteurs.length = 0;
      gestionnaire.annuler("adaptateur-react-demonte");
      return { ok: true };
    },
  };
}
