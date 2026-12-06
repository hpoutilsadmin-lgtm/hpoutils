// controleur-animation.js — PROPOSITION D (référence testable, non intégrée).
// Contrôleur d'animation framework-agnostique, piloté par configuration (E1).
// Vanilla JS, 0 dépendance, 0 DOM, 0 framework : utilisable depuis React 19
// (E2 : rester en React, pas de Vue 3) via un simple abonnement onEtat.
// 2D d'abord (Bible-6 : 3D envisagée en V5 seulement).
// Nom de travail du moteur : HP WORLD ENGINE (E3, PROVISOIRE — à vérifier
// juridiquement avant publication ou commercialisation, jamais définitif).
// Règle d'or : une animation sans actif réel n'est JAMAIS inventée —
// play() refuse (accepted:false, reason:'animation-manquante') au lieu de
// fabriquer une durée. Les durées viennent de la configuration / des actifs,
// jamais des temporisations de démonstration du prototype (450/850/1350/800 ms).
// L'état d'animation est volatil (jamais persisté) : D4 (partage entre onglets)
// ne s'y applique pas — seule la progression (hp-pont) est persistée.
// D5 : l'hôte peut lire `dernierEtat` / `enCours` pour un affichage discret
// dans la barre HP. D1 : aucun Service Worker ici ; le hors-ligne n'est pas
// revendiqué par ce module.

export const ETATS = [
  "idle", "walk", "run", "jump", "fly", "glide",
  "fall", "talk", "laugh", "react", "sleep", "celebrate",
];

// Priorités proposées (à valider par le chef / HP — pas un canon).
// Plus le nombre est haut, plus l'état préempte les autres.
// fall = sécurité (atterrissage) : seul cancel() l'interrompt.
export const PRIORITES = {
  idle: 1, sleep: 2, celebrate: 3, talk: 4, laugh: 4,
  walk: 5, run: 6, fly: 7, glide: 7, jump: 8, react: 9, fall: 10,
};

// Sous-ensembles par personnage — repris du cahier MINI STUDIO v1.0 §5 et
// Module B (texte seulement, actifs absents : voir ANIMATIONS.md).
// "jeu" (Pixel) et "grognement/gestes" (Gepeto) sont mappés explicitement ;
// un mappage n'est PAS un actif : l'actif reste à produire et à valider.
export const ETATS_PAR_PERSONNAGE = {
  etincelle: ["idle", "walk", "run", "jump", "fly", "glide", "fall", "react", "celebrate"],
  pixel: ["idle", "walk", "run", "sleep", "react", "celebrate"], // jeu -> celebrate, surprise -> react
  gepeto: ["idle", "talk", "laugh", "react", "celebrate"], // grognement -> react, gestes/accueil -> react/celebrate
  "sir-p-gepeto": ["idle", "talk", "react"], // Gardien : distinct de Sir H. ; fiche à créer, actifs absents
};

export function creerControleurAnimation(config = {}) {
  const {
    personnages = ETATS_PAR_PERSONNAGE,
    durees = {}, // {"etincelle:walk": 450} — ms réels de l'actif, jamais inventés
    chargeurs = {}, // {"etincelle:walk": async () => actif} — chargement à la demande
    priorites = PRIORITES,
    mouvementReduit = false,
    maintenant = () => (typeof performance !== "undefined" ? performance.now() : Date.now()),
    onEtat = () => {},
  } = config;

  const charges = new Map(); // clé -> actif (cache, chargement 1 seule fois)
  const journal = []; // erreurs / refus, jamais jetées dans la boucle de jeu
  let courant = null; // { personnage, etat, debut, duree, resolve, ... }
  let enFile = null; // au plus 1 animation en attente
  let enPause = false;
  let pauseDebut = 0;
  let pauseCumulee = 0;

  function cle(personnage, etat) { return personnage + ":" + etat; }
  function dureePour(personnage, etat) {
    if (mouvementReduit) return 0; // mode réduit : changement d'état immédiat
    const d = durees[cle(personnage, etat)];
    return typeof d === "number" && d > 0 ? d : null; // null = actif/durée manquant
  }
  function emettre(personnage, etat, phase) {
    try { onEtat({ personnage, etat, phase, a: maintenant() }); } catch { /* l'hôte ne casse jamais le jeu */ }
  }
  function terminer(resultat) {
    if (!courant) return;
    const c = courant; courant = null;
    emettre(c.personnage, c.etat, resultat.annulee ? "annulee" : "terminee");
    c.resolve(resultat);
    if (enFile) { const suivant = enFile; enFile = null; demarrer(suivant); }
    else emettre(c.personnage, "idle", "repli-sur");
  }

  async function demarrer(demande) {
    const { personnage, etat } = demande;
    const d = dureePour(personnage, etat);
    if (d === null) {
      journal.push({ type: "animation-manquante", personnage, etat });
      demande.resolve({ acceptee: false, raison: "animation-manquante", personnage, etat });
      return;
    }
    const chargeur = chargeurs[cle(personnage, etat)];
    if (chargeur && !charges.has(cle(personnage, etat))) {
      try { charges.set(cle(personnage, etat), await chargeur()); }
      catch (e) {
        journal.push({ type: "chargement-echec", personnage, etat, erreur: String(e && e.message || e) });
        demande.resolve({ acceptee: false, raison: "chargement-echec", personnage, etat });
        return;
      }
    }
    courant = { personnage, etat, debut: maintenant(), duree: d, resolve: demande.resolve, enBoucle: demande.enBoucle === true };
    pauseCumulee = 0;
    emettre(personnage, etat, "demarree");
    if (d === 0) terminer({ acceptee: true, terminee: true, personnage, etat, dureeReelleMs: 0 });
  }

  return {
    get etatCourant() { return courant ? courant.etat : "idle"; },
    get personnageCourant() { return courant ? courant.personnage : null; },
    get enCours() { return courant !== null; },
    get enPause() { return enPause; },
    get dernierEtat() { return courant ? { personnage: courant.personnage, etat: courant.etat } : { personnage: null, etat: "idle" }; },
    get journal() { return [...journal]; },
    get charges() { return [...charges.keys()]; },
    // Exposition D5 : l'hôte lit ceci pour la barre HP, le contrôleur n'affiche rien.
    lirePourBarreHP() { return { etat: this.etatCourant, enCours: this.enCours, enPause }; },

    // Demande de jouer un état. Ne jette jamais : retourne toujours un résultat.
    // Résolu {acceptee:true, terminee|annulee} ou {acceptee:false, raison}.
    jouer(personnage, etat, { enBoucle = false, redemarrer = false } = {}) {
      if (!personnages[personnage] || !personnages[personnage].includes(etat)) {
        journal.push({ type: "etat-non-prevu", personnage, etat });
        return Promise.resolve({ acceptee: false, raison: "etat-non-prevu", personnage, etat });
      }
      if (dureePour(personnage, etat) === null) {
        journal.push({ type: "animation-manquante", personnage, etat });
        return Promise.resolve({ acceptee: false, raison: "animation-manquante", personnage, etat });
      }
      const pNouveau = priorites[etat] ?? 0;
      if (courant) {
        const pCourant = priorites[courant.etat] ?? 0;
        if (courant.etat === etat && courant.personnage === personnage && !redemarrer) {
          return Promise.resolve({ acceptee: false, raison: "deja-en-cours", personnage, etat });
        }
        if (pNouveau <= pCourant) {
          if (!enFile) { // file d'attente : 1 seule place, sinon refus propre
            return new Promise((resolve) => { enFile = { personnage, etat, enBoucle, resolve }; });
          }
          return Promise.resolve({ acceptee: false, raison: "priorite-inferieure", personnage, etat });
        }
        this.annuler("preemptee-par:" + etat); // préemption : l'ancienne est annulée proprement
      }
      return new Promise((resolve) => { demarrer({ personnage, etat, enBoucle, resolve }); });
    },

    // Avance le temps (appelée par la boucle rAF de l'hôte, dt en ms).
    // En pause : le temps est gelé, aucune animation ne progresse.
    tick() {
      if (!courant || enPause) return;
      if (courant.enBoucle) return; // boucle (idle, sleep...) : l'hôte l'arrête par jouer()/annuler()
      const ecoule = maintenant() - courant.debut - pauseCumulee;
      if (ecoule >= courant.duree) {
        terminer({ acceptee: true, terminee: true, personnage: courant.personnage, etat: courant.etat, dureeReelleMs: courant.duree });
      }
    },

    // Annulation propre : retour immédiat à l'état sûr "idle", promesse résolue.
    annuler(raison = "annulee") {
      if (!courant && !enFile) return { acceptee: false, raison: "rien-en-cours" };
      if (enFile) { const f = enFile; enFile = null; f.resolve({ acceptee: false, raison, annulee: true, personnage: f.personnage, etat: f.etat }); }
      if (courant) terminer({ acceptee: true, annulee: true, raison, personnage: courant.personnage, etat: courant.etat });
      return { acceptee: true, annulee: true, raison };
    },

    pause() { if (!enPause) { enPause = true; pauseDebut = maintenant(); } return enPause; },
    reprendre() {
      if (enPause) { pauseCumulee += maintenant() - pauseDebut; enPause = false; }
      return !enPause;
    },
    // Reprise après une scène quittée : on repart de l'état sûr, jamais d'un
    // état figé. L'hôte restaure la PROGRESSION (hp-pont), pas l'animation.
    reprendreScene() { this.annuler("reprise-scene"); return this.etatCourant; },
  };
}
