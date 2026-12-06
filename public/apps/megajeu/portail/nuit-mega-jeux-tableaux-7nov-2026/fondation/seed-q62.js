// seed-q62.js — Applique les décisions Q62 d'HP (10 nov. 2026) au registre WORLDS.
// Go d'HP donné le 10 nov. 2026, 14 h 18 — appliqué.
// Les noms sont ceux d'HP, recopiés exactement (LOT-Q62-PREPARATION.md §7).
// Vanilla JS, 0 dépendance. Le registre reste en mémoire : ce seed doit être
// appelé par l'hôte (portail) à chaque création du registre, tant qu'aucune
// persistance (Q74, clé hp-pont) n'est branchée.
import { creerRegistreWORLDS } from "./worlds.js";

export const PROVENANCE_HP_Q62 = { par: "HP", date: "2026-11-10", moyen: "tap" };

export const NOMS_Q62 = [
  ["B1", "Le vieux grenier"],
  ["B2", "Système d'évaporation"],
  ["B3", "Lettre vintage"],
  ["B4", "Histoire d'I.A."],
  ["B5", "La fille de la lune"],
  ["B6", "Caribou Run — Édition des Fêtes"],
  ["B7", "Cherche et Trouve — Édition des Fêtes"],
  ["F1", "Le village du père Noël"],
  ["F2", "Le bureau du Facteur doux"],
  ["F3", "L'atelier de l'an 3120"],
  ["F4", "La forêt des merveilles"],
];

export const PLACEMENTS_Q62 = [
  ["lune", "B5"],
  ["caribou-run-fetes", "B6"],
  ["cherche-trouve-fetes", "B7"],
];

export function appliquerDecisionsQ62(registre = creerRegistreWORLDS(), provenance = PROVENANCE_HP_Q62) {
  const resultats = [];
  for (const [id, nom] of NOMS_Q62) {
    resultats.push({ action: "nommer", id, ...registre.nommer(id, nom, provenance) });
  }
  for (const [contenuId, emplacementId] of PLACEMENTS_Q62) {
    resultats.push({ action: "placer", contenuId, emplacementId, ...registre.placer(contenuId, emplacementId, provenance) });
  }
  return { registre, resultats };
}
