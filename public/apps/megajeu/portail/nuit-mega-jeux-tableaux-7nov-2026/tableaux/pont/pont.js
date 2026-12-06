// pont.js — module du pont « Lueur d'étincelle — La fissure ».
// Pont entre jeux (projet distinct « Lueur d'étincelle », registre entrée 52).
// Ce n'est PAS un tableau du portail : type "pont", nom null, emplacement null.
// Source unique vérifiée : pont-1-fichier.html (9 122 o, 71 lignes,
// md5 88da6a701a8ca8a5d9d7f97b08732bd1, identique dans ses 3 copies).
// Règles reprises du fichier lu, rien d'inventé :
//  - traversée 700 ms, 200 ms si mouvement réduit (Pont.traverser) ;
//  - clé à (300, 120), rayon de capture 30 px (JeuA) ;
//  - porte de B fermée sans clé, ouverte avec clé (JeuB : porteOuverte = P.aCle) ;
//  - sauvegarde localStorage, clé "lueur-pont-v1", champs {monde, aCle, finiB, traversees} ;
//  - canvas 480 × 320 ; pointeur converti en coordonnées canvas
//    ((e.clientX - r.left) / r.width * 480, idem en y avec * 320).
// La migration vers la clé unique hp-pont est À TRANCHER (Q74) : ce module
// ne migre rien, il lit/écrit "lueur-pont-v1" comme le fichier.
// ESM, 0 dépendance, 0 DOM. Tests machine Node seulement (pont.test.mjs).

export const PONT = {
  id: "pont-fissure",
  type: "pont",
  nom: null,
  emplacement: null,
  statut: "prototype",
  source: {
    fichier: "pont-1-fichier.html",
    octets: 9122,
    md5: "88da6a701a8ca8a5d9d7f97b08732bd1",
  },
  traversee: { dureeMs: 700, dureeReduiteMs: 200 },
  mecanique: {
    cle: { x: 300, y: 120, rayonPx: 30 },
    porte: { fermeeSansCle: true },
    canvas: { largeur: 480, hauteur: 320 },
  },
  sauvegarde: {
    cle: "lueur-pont-v1",
    champs: ["monde", "aCle", "finiB", "traversees"],
  },
  migrationCleUnique: "à trancher (Q74) — ne pas migrer ici",
};

// Conversion pointeur -> coordonnées canvas (formule du fichier, JeuA.pointer
// et coquille-avance.js) : fraction 0-1 puis mise à l'échelle du canvas.
//   x = ((clientX - rect.left) / rect.width) * 480
//   y = ((clientY - rect.top) / rect.height) * 320
export function pointeurVersCanvas(clientX, clientY, rect) {
  return {
    x: ((clientX - rect.left) / rect.width) * PONT.mecanique.canvas.largeur,
    y: ((clientY - rect.top) / rect.height) * PONT.mecanique.canvas.hauteur,
  };
}

// Fraction 0-1 -> px canvas (même conversion, sans rect).
export function fractionVersCanvas(fx, fy) {
  return {
    x: fx * PONT.mecanique.canvas.largeur,
    y: fy * PONT.mecanique.canvas.hauteur,
  };
}

// La clé est-elle ramassée à cette position canvas ? (JeuA : distance < 30 px.)
export function cleRamassable(x, y) {
  const c = PONT.mecanique.cle;
  return Math.hypot(x - c.x, y - c.y) < c.rayonPx;
}

const DEFAUT_ATTENDRE = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export function creerPont(config = {}) {
  const {
    dureeMs = PONT.traversee.dureeMs,
    dureeReduiteMs = PONT.traversee.dureeReduiteMs,
    stockage = null, // objet {getItem, setItem, removeItem} ou null (mémoire seule)
    attendre = DEFAUT_ATTENDRE, // injectable : horloge de test, aucune attente réelle
    etatInitial = null,
  } = config;
  const CLE = PONT.sauvegarde.cle;

  let etat = etatInitial
    ? { ...etatInitial }
    : { monde: "A", aCle: false, finiB: false, traversees: 0 };
  let memoire = null; // repli mémoire quand aucun stockage n'est branché
  let enCours = false;

  function sauver() {
    const s = JSON.stringify(etat);
    try {
      if (stockage) stockage.setItem(CLE, s);
      else memoire = s;
    } catch {
      // Comme le fichier : l'échec de sauvegarde ne bloque jamais le jeu.
    }
    return s;
  }

  function charger() {
    try {
      const brut = stockage ? stockage.getItem(CLE) : memoire;
      const s = brut ? JSON.parse(brut) : null;
      if (s) {
        etat = {
          monde: s.monde || "A",
          aCle: !!s.aCle,
          finiB: !!s.finiB,
          traversees: s.traversees || 0,
        };
      }
    } catch {
      // Comme le fichier : sauvegarde illisible = état par défaut, jamais d'erreur.
    }
    return { ...etat };
  }

  // Traversée du pont.
  // Règles du fichier :
  //  - la fissure (A <-> B) est ouverte : A -> B et B -> A passent toujours ;
  //  - la porte de B est fermée sans clé (JeuB : porteOuverte = P.aCle ;
  //    zone porte : x > 410 et y > 210) : quitter B autrement que par la
  //    fissure de retour vers A exige la clé — refus propre sinon ;
  //  - durée 200 ms si mouvement réduit, 700 ms sinon ; les durées viennent
  //    de la config (défaut 700/200 du fichier), jamais inventées ;
  //  - une traversée déjà en cours refuse la seconde (Pont.enCours).
  // Retour : Promise<{ ok, dureeMs, raison }>.
  //   ok=false, dureeMs=0, raison="porte-fermee" | "deja-en-cours".
  //   ok=true, dureeMs=durée appliquée, raison=null.
  async function traverser({ de, vers, avecCle, mouvementReduit = false } = {}) {
    if (enCours) return { ok: false, dureeMs: 0, raison: "deja-en-cours" };
    const mondeDepart = de || etat.monde;
    const aCle = avecCle === undefined ? etat.aCle : !!avecCle;
    // Porte de B : fermée sans clé. Le retour B -> A passe par la fissure
    // de gauche (x < 40, y > 200) et reste ouvert ; toute autre sortie de B
    // passe par la porte et exige la clé.
    if (mondeDepart === "B" && vers !== "A" && !aCle) {
      return { ok: false, dureeMs: 0, raison: "porte-fermee" };
    }
    enCours = true;
    try {
      const duree = mouvementReduit ? dureeReduiteMs : dureeMs;
      await attendre(duree);
      etat.monde = vers;
      etat.traversees += 1;
      if (aCle) etat.aCle = true;
      sauver();
      return { ok: true, dureeMs: duree, raison: null };
    } finally {
      enCours = false;
    }
  }

  return {
    pont: PONT,
    traverser,
    lireEtat: () => ({ ...etat }),
    sauver,
    charger,
    effacer() {
      try {
        if (stockage) stockage.removeItem(CLE);
        else memoire = null;
      } catch {
        // Comme le fichier : l'échec d'effacement ne bloque jamais le jeu.
      }
      etat = { monde: "A", aCle: false, finiB: false, traversees: 0 };
    },
  };
}
