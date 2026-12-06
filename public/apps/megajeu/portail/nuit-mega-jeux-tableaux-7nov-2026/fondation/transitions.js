// transitions.js — Transitions entre zones de Mega Jeux (fondation, nuit 7 nov. 2026).
// Ce qui est orchestré ici (audit moteur local §6, restes à faire) :
// entrée/sortie de tableau, retour à la Lanterne, transport par Gepeto,
// poursuite de Pixel avec collision. Tout passe par le gestionnaire unique
// (contrôleur D : états walk/idle) et par le système de coordonnées unique
// (fractions 0–1, jamais de px direct). Les traversées entre mondes passent
// par le pont (tableaux/pont/pont.js, module vérifié 16/16, md5 recoupé).
// Règles sourcées, rien d'inventé :
//  - durée de déplacement 700 ms = moveTo() de la démo corrigée ; 0 ms si
//    mouvement réduit (contrôleur D, Q84) ;
//  - porte de B fermée sans clé, fissure de retour ouverte (pont-1-fichier) ;
//  - Pixel essaie d'attraper Étincelle sans jamais bloquer le parcours
//    (DOSSIER-CENTRAL §3, CONFIRMÉ) : elle s'arrête à distance de collision,
//    elle ne chevauche jamais Étincelle ;
//  - retour vers la Lanterne impossible aujourd'hui sans Q68 (DB-07) : la
//    fonction retourLanterne() existe comme mécanisme, sa DESTINATION
//    (la Lanterne comme lieu) reste à définir — elle retourne au hub tel
//    que le registre le déclare (id "lanterne", conception).
// Ce module n'affiche rien : l'hôte rend les positions (coords.js) et les
// états (gestionnaire). Vanilla JS, 0 dépendance. Tests machine :
// transitions.test.mjs.
// Nom de travail du moteur : HP WORLD ENGINE (E3, PROVISOIRE — vérification
// juridique avant publication, jamais définitif).

import { borner, distanceFractions } from "./coords.js";
import { creerPont, PONT } from "../tableaux/pont/pont.js";

export { creerPont, PONT };

// Durée d'un déplacement, en ms. 700 = démo corrigée (moveTo 700 ms).
// Mouvement réduit (Q84) : 0 ms — le déplacement est instantané, l'état
// walk est quand même joué (contrôleur D : durée 0 = fin immédiate).
export const DUREE_DEPLACEMENT_MS = 700;
export function dureeTransition({ mouvementReduit = false, dureeMs = DUREE_DEPLACEMENT_MS } = {}) {
  return mouvementReduit ? 0 : dureeMs;
}

// Interpolation pure entre deux positions (fractions 0–1). k = 0 (départ)
// à 1 (arrivée). L'hôte l'appelle à chaque image ; le rendu passe par
// coords.appliquerPosition(). Aucun px ici.
export function interpoler(de, vers, k) {
  const t = k < 0 ? 0 : k > 1 ? 1 : k;
  return borner({
    x: de.x + (vers.x - de.x) * t,
    y: de.y + (vers.y - de.y) * t,
  });
}

// Collision entre deux personnages (fractions). Rayon par défaut 0,05
// (environ 5 % de la plus petite dimension de scène — valeur de prototype,
// à ajuster au doigt ; la fonction accepte n'importe quel rayon).
export const RAYON_COLLISION_DEFAUT = 0.05;
export function collision(a, b, rayon = RAYON_COLLISION_DEFAUT) {
  return distanceFractions(a, b) < rayon;
}

// Un pas de poursuite : Pixel avance vers Étincelle de `pas` fractions,
// mais s'arrête à `rayon` d'elle — elle n'entre jamais en collision et ne
// bloque jamais le parcours (canon). Retourne { position, attrapee } :
// attrapee = true seulement si Étincelle ne bouge plus et Pixel est déjà
// à distance de collision (elle « essaie », elle ne réussit pas par le
// déplacement : c'est Étincelle qui s'éloigne en voltigeant).
export function pasPoursuite(posPixel, posEtincelle, pas, rayon = RAYON_COLLISION_DEFAUT) {
  const d = distanceFractions(posPixel, posEtincelle);
  if (d <= rayon) return { position: { ...posPixel }, attrapee: true };
  if (d <= 0) return { position: { ...posPixel }, attrapee: false };
  const avance = Math.min(pas, d - rayon);
  const k = avance / d;
  return {
    position: borner({
      x: posPixel.x + (posEtincelle.x - posPixel.x) * k,
      y: posPixel.y + (posEtincelle.y - posPixel.y) * k,
    }),
    attrapee: false,
  };
}

// --- Orchestrateur : gestionnaire + pont ---
export function creerTransitions(config = {}) {
  const {
    gestionnaire = null, // creerGestionnaire() — obligatoire pour jouer des états
    pont = null,         // creerPont() — obligatoire pour les traversées entre mondes
    mouvementReduit = false,
    dureeMs = DUREE_DEPLACEMENT_MS,
  } = config;

  function duree() {
    return dureeTransition({ mouvementReduit, dureeMs });
  }

  return {
    get dureeMs() { return duree(); },
    get mouvementReduit() { return mouvementReduit; },

    // Entrée dans un tableau par le pont (traversée A -> B).
    // Refus propre si la porte de B est fermée (sans clé) ou si une
    // traversée est déjà en cours — raisons du module pont, jamais inventées.
    async entrerViaPont({ de = "A", vers = "B", avecCle } = {}) {
      if (!pont) return { ok: false, dureeMs: 0, raison: "pont-absent" };
      if (gestionnaire) {
        const marche = await gestionnaire.jouer("etincelle", "walk");
        if (!marche.acceptee) return { ok: false, dureeMs: 0, raison: marche.raison };
      }
      return pont.traverser({ de, vers, avecCle, mouvementReduit });
    },

    // Sortie d'un tableau par le pont (retour B -> A, fissure ouverte).
    async sortirViaPont({ de = "B", vers = "A", avecCle } = {}) {
      if (!pont) return { ok: false, dureeMs: 0, raison: "pont-absent" };
      if (gestionnaire) {
        const marche = await gestionnaire.jouer("etincelle", "walk");
        if (!marche.acceptee) return { ok: false, dureeMs: 0, raison: marche.raison };
      }
      return pont.traverser({ de, vers, avecCle, mouvementReduit });
    },

    // Retour à la Lanterne (hub). Mécanisme prêt ; la Lanterne comme lieu
    // reste à définir (Q68, DB-07) : la destination est l'id "lanterne"
    // du registre, pas un lieu dessiné. L'hôte déplace Étincelle vers la
    // position du hub pendant que l'état walk est joué.
    async retourLanterne({ onProgression = null } = {}) {
      if (!gestionnaire) return { ok: false, dureeMs: 0, raison: "gestionnaire-absent" };
      const d = duree();
      const promesse = gestionnaire.jouer("etincelle", "walk");
      if (onProgression && d > 0) onProgression(0);
      const marche = await promesse;
      if (!marche.acceptee) return { ok: false, dureeMs: 0, raison: marche.raison };
      if (onProgression) onProgression(1);
      return { ok: true, dureeMs: d, raison: null, destination: "lanterne" };
    },

    // Transport : Sir H. Gepeto transporte Étincelle. Deux limites du
    // contrôleur D, vérifiées par les tests (pas devinées) :
    //  - Gepeto n'a PAS d'état walk (idle/talk/laugh/react/celebrate) ;
    //  - le contrôleur ne joue qu'UNE animation à la fois (courant unique,
    //    file 1 place) : deux états simultanés sont impossibles — le second
    //    serait mis en file et jouerait APRÈS le premier (1400 ms au lieu
    //    de 700). Le transport joue donc UN seul état : gepeto:react
    //    (gestes/accueil — il porte, il gesticule), pendant que l'hôte
    //    déplace les DEUX positions ensemble. Étincelle est portée :
    //    sa position suit celle de Gepeto, sans état joué.
    // Un transport à deux états simultanés exigerait un second contrôleur
    // ou une modification du contrôleur D (à re-vérifier 72/72) — point
    // technique ouvert, pas une décision d'HP.
    async transporter({ onProgression = null } = {}) {
      if (!gestionnaire) return { ok: false, dureeMs: 0, raison: "gestionnaire-absent" };
      const d = duree();
      if (onProgression && d > 0) onProgression(0);
      const gesteGepeto = await gestionnaire.jouer("gepeto", "react");
      if (!gesteGepeto.acceptee) return { ok: false, dureeMs: 0, raison: gesteGepeto.raison };
      if (onProgression) onProgression(1);
      return { ok: true, dureeMs: d, raison: null, porte: "etincelle", par: "gepeto" };
    },
  };
}
