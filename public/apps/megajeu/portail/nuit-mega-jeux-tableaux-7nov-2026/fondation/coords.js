// coords.js — Système de coordonnées UNIQUE de Mega Jeux (fondation, nuit 7 nov. 2026).
// Règle adoptée (audit moteur local §5.1, recommandation) : positions logiques en
// FRACTIONS de scène (0–1), appliquées uniquement par `transform: translate3d(px, px, 0)`
// avec left:0; top:0. Jamais de left/top en px, jamais de vw/vh, jamais de position
// horizontale seule. Les 4 systèmes existants s'y ramènent par les convertisseurs
// ci-dessous (preuve par tests : coords.test.mjs).
// Vanilla JS, 0 dépendance, 0 DOM obligatoire (les fonctions pures marchent en Node ;
// appliquerPosition() accepte un faux élément { style: {} } pour les tests).
// Nom de travail du moteur : HP WORLD ENGINE (E3, PROVISOIRE — vérification juridique
// avant publication, jamais définitif).

// Borne une fraction dans [0, 1]. Hors scène = ramené au bord, jamais jeté.
export function bornerFraction(v) {
  if (typeof v !== "number" || Number.isNaN(v)) return 0;
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function borner(position) {
  return { x: bornerFraction(position.x), y: bornerFraction(position.y) };
}

// Fractions (0–1) -> px dans une scène de taille donnée. Le seul sens autorisé
// pour passer du logique à l'écran.
export function fractionsVersPx(position, taille) {
  const p = borner(position);
  return {
    x: p.x * taille.largeur,
    y: p.y * taille.hauteur,
  };
}

// px -> fractions (0–1). Utilisé pour les entrées pointeur et les conversions.
export function pxVersFractions(point, taille) {
  if (!taille || taille.largeur <= 0 || taille.hauteur <= 0) return null;
  return borner({ x: point.x / taille.largeur, y: point.y / taille.hauteur });
}

// Chaîne transform exacte à appliquer. Jamais de left/top.
export function transformPour(position, taille) {
  const px = fractionsVersPx(position, taille);
  return `translate3d(${px.x}px, ${px.y}px, 0)`;
}

// Applique la position à un élément : TOUCHE UNIQUEMENT transform.
// Ne touche jamais à left/top (preuve : le test vérifie que style.left et
// style.top restent intacts). Retourne la chaîne appliquée.
export function appliquerPosition(element, position, taille) {
  const t = transformPour(position, taille);
  if (element && element.style) element.style.transform = t;
  return t;
}

// --- Convertisseurs : preuve que les 4 systèmes existants s'y ramènent ---

// 1. Démo corrigée : déjà des fractions (0–1). Identité (documentée, pas devinée).
export function depuisDemoCorrigee(position) {
  return borner(position);
}

// 2. Pont canvas 480×320 (pont-1-fichier.html) : px canvas -> fractions.
// La conversion du pointeur du pont ((e.clientX-r.left)/r.width*480) aboutit ici.
export function depuisCanvasPont(point) {
  return borner({ x: point.x / 480, y: point.y / 320 });
}
export function versCanvasPont(position) {
  const p = borner(position);
  return { x: p.x * 480, y: p.y * 320 };
}

// 3. coquille-avance.js (erreur E5) : left/top en px -> fractions.
// Prend la taille du conteneur : sans elle, aucune conversion n'est possible
// (refus propre, pas de valeur inventée).
export function depuisLeftTopPx(point, taille) {
  if (!taille || taille.largeur <= 0 || taille.hauteur <= 0) return null;
  return pxVersFractions(point, taille);
}

// 4. HGPTO : position horizontale seule (x le long d'une zone de vie).
// Une coordonnée x seule ne fait pas une position de monde : y doit être
// fourni par l'appelant. Sans yFixe : refus propre, pas de 0,5 inventé.
export function depuisHgptoX(x, yFixe) {
  if (typeof yFixe !== "number" || Number.isNaN(yFixe)) return null;
  return borner({ x, y: yFixe });
}

// Pointeur (clientX/clientY + rectangle de la scène) -> fractions.
// Le seul point d'entrée des gestes doigt/souris.
export function depuisPointeur(clientX, clientY, rect) {
  if (!rect || rect.width <= 0 || rect.height <= 0) return null;
  return borner({
    x: (clientX - rect.left) / rect.width,
    y: (clientY - rect.top) / rect.height,
  });
}

// Distance entre deux positions, en fractions (0 = même point, ~1.41 = coins
// opposés). Sert à la poursuite (collision Pixel / Étincelle) et au guidage
// (rayon 60 px du pont-site -> converti par l'appelant en fractions).
export function distanceFractions(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

// Rayon en px -> rayon en fractions (selon la plus petite dimension, pour
// rester circulaire à l'écran quelle que soit la forme de la scène).
export function rayonPxVersFractions(rayonPx, taille) {
  const min = Math.min(taille.largeur, taille.hauteur);
  if (min <= 0) return null;
  return rayonPx / min;
}
