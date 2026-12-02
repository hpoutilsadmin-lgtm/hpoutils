/* Adresses stables des jeux (vagues 0-1, 23 oct. 2026 — item nº 4
   de la liste des 10 améliorations).

   Chaque jeu a UNE adresse stable : /apps/<slug> — celle qu'on
   partage et qu'on met sur les tuiles /jeux. Le sitemap, lui, liste
   l'adresse finale du fichier courant (200 direct, jamais de
   redirection — règle SEO/SAO, lot 112, 1er déc. 2026).
   La route /apps/$slug redirige (301) vers le fichier courant
   ci-dessous. Quand un jeu change de version, on met à jour LA
   ligne d'ici : tous les liens déjà partagés continuent de
   marcher. Les anciens fichiers restent joignables en direct.

   Source des fichiers courants : les tuiles de src/routes/jeux.tsx
   (vérifié le 23 oct. 2026 contre public/apps/).

   Exception (lot corrections audit, 18 nov. 2026) : « Un petit pas à
   la fois » n'est plus un jeu — sa tuile est retirée de /jeux et son
   URL officielle est /outils/un-petit-pas-a-la-fois. La clé
   « hp-hyper-potentiel » est conservée ici avec cette URL comme
   valeur : la route /apps/$slug la redirige donc en 301 vers l'outil
   officiel, au lieu du fichier. Le fichier de l'outil lui-même
   (/apps/hp-hyper-potentiel/index.html) reste en ligne et joignable
   en direct : c'est lui que le bouton « Lancer l'outil » de la page
   officielle ouvre, et que le service worker met en cache. */

export const GAME_FILES: Record<string, string> = {
  "releve": "/apps/releve/releve-chapitre-1-v1.0.html",
  "la-banque": "/apps/la-banque/la-banque-v1.1.html",
  "bons-reflexes": "/apps/bons-reflexes/index.html",
  "mysteres-du-nord": "/apps/mysteres-du-nord/myst-res-du-nord-v1.2.html",
  "100-en-30-jours": "/apps/100-en-30-jours/100-en-30-jours-v1.2.html",
  "caribou-run": "/apps/caribou-run/caribou-run-v1.1.html",
  "caribou-run-fetes": "/apps/caribou-run/caribou-run-fetes-v1.0.html",
  "cherche-trouve-la-vraie-vie": "/apps/cherche-trouve-la-vraie-vie/cherche-trouve-la-vraie-vie-v1.1.html",
  "cherche-trouve-fetes": "/apps/cherche-trouve-la-vraie-vie/cherche-trouve-fetes-v1.0.html",
  "devine-l-humeur": "/apps/devine-l-humeur/devine-l-humeur-v1.1.html",
  "la-spirale-asmr": "/apps/la-spirale-asmr/la-spirale-asmr-v1.1.html",
  "poutine-panic": "/apps/poutine-panic/poutine-panic-v1.1.html",
  "retromania": "/apps/retromania/retromania-v1.1.html",
  "sirop-clicker": "/apps/sirop-clicker/sirop-clicker-v1.1.html",
  "mots-de-chez-nous": "/apps/mots-de-chez-nous/mots-de-chez-nous-v1.0.html",
  "memoire-des-cantons": "/apps/memoire-des-cantons/memoire-des-cantons-v1.0.html",
  "tir-de-boules-de-neige": "/apps/tir-de-boules-de-neige/tir-de-boules-de-neige-v2.0.html",
  "ado-odieux-adieu": "/apps/ado-odieux-adieu/ado-odieux-adieu-v1.0.html",
  "couleuvre-du-quebec": "/apps/couleuvre-du-quebec/couleuvre-du-quebec-v1.0.html",
  "fusion-sirop": "/apps/fusion-sirop/fusion-sirop-v1.0.html",
  "trio-des-elements": "/apps/trio-des-elements/trio-des-elements-v1.0.html",
  "bernache-express": "/apps/bernache-express/bernache-express-v1.0.html",
  "le-bonhomme-pendu": "/apps/le-bonhomme-pendu/le-bonhomme-pendu-v1.0.html",
  "montgolfiere": "/apps/montgolfiere/montgolfiere-v1.0.html",
  "pop-ballons": "/apps/pop-ballons/pop-ballons-v1.0.html",
  "2-verites-1-mensonge": "/apps/2-verites-1-mensonge/2-verites-1-mensonge-v2.0.html",
  "chat-attaque": "/apps/chat-attaque/chat-attaque-v1.2.html",
  "nord-2087": "/apps/nord-2087/nord-2087-v1.1.html",
  "igloo": "/apps/igloo/igloo-v1.0.html",
  "chevalier-du-fleuve": "/apps/chevalier-du-fleuve/chevalier-du-fleuve-v2.0.html",
  "hockey-hgpto": "/apps/hockey-hgpto/hockey-hgpto-v1.0.html",
  "que-vois-tu": "/apps/que-vois-tu/que-vois-tu-v2.0.html",
  "tapinoue": "/apps/tapinoue/tapinoue-v2.0.html",
  "ton-chum-frotte-son-char": "/apps/ton-chum-frotte-son-char/ton-chum-frotte-son-char-v2.0.html",
  "conception-de-molecules-3d": "/apps/conception-de-molecules-3d/conception-de-molecules-3d-v2.0.html",
  "hydro-electricite": "/apps/hydro-electricite/hydro-electricite-v1.1.html",
  "anxiete-le-jeu": "/apps/anxiete-le-jeu/anxiete-le-jeu-v1.1.html",
  "votre-ia-parle-t-elle-quebecois": "/apps/votre-ia-parle-t-elle-quebecois/votre-ia-parle-t-elle-quebecois-v1.html",
  "slalomeuse": "/apps/slalomeuse/index.html",
  "sur-lherbe": "/apps/sur-lherbe/sur-lherbe-v1.0.html",
  "pete-et-repete": "/apps/pete-et-repete/pete-et-repete-v1.0.html",
  "hommes-prehistoriques": "/apps/hommes-prehistoriques/hommes-prehistoriques-v1.0.html",
  "bataille-aura-magic": "/apps/bataille-aura-magic/bataille-aura-magic-v1.0.html",
  "mini-jeux": "/apps/mini-jeux/mini-jeux-hp.html",
  "air-bete": "/apps/air-bete/air-bete.html",
  "mineur-hp": "/apps/mineur-hp/mineur-hp-v0.1.html",
  /* Plus un jeu : adresse stable redirigée (301) vers l'outil
     officiel — voir l'en-tête de ce fichier. */
  "hp-hyper-potentiel": "/outils/un-petit-pas-a-la-fois",
  "panne-72h": "/apps/panne-72h/panne-72h-v1.0.html",
  "boite-a-lunch": "/apps/boite-a-lunch/boite-a-lunch-v1.0.html",
  "traversier": "/apps/traversier/traversier-v1.0.html",
  "quiz-gepeto": "/apps/quiz-gepeto/quiz-gepeto-v1.0.html",
  "panne-72h-douce": "/apps/panne-72h-douce/panne-72h-douce-v1.0.html",
  "peche-blanche-arcade": "/apps/peche-blanche-arcade/peche-blanche-arcade-v1.0.html",
  "peche-blanche-carnet": "/apps/peche-blanche-carnet/peche-blanche-carnet-v1.0.html",
  "aventures-moteur": "/apps/aventures-moteur/aventures-moteur-v1.0.html",
  "t1-le-saut-des-annees-1990": "/apps/t1-le-saut-des-annees-1990/t1-le-saut-des-annees-1990-niveau.html",
};

/** Adresse stable (partageable) d'un jeu, ex. « /apps/caribou-run ». */
export function adresseStableJeu(slug: string): string {
  return `/apps/${slug}`;
}

/** Slug d'un jeu depuis le chemin de son fichier, ex.
    « /apps/caribou-run/caribou-run-v1.1.html » → « caribou-run ». */
export function slugDepuisFichier(file: string): string {
  return file.split("/")[2] ?? "";
}
