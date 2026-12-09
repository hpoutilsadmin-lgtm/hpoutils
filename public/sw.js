'use strict';
/* Pack hors ligne HP Outils — service worker.
   Garde la Boite a outils, les outils autonomes, En cuisine, le Passeur
   et 16 applis sur l'appareil pour qu'elles fonctionnent sans internet.
   Cache-first, version hp-hors-ligne-7 (lot Panne pas panique 9 déc. 2026 :
   l'outil pannes Hydro-Québec rejoint le pack hors ligne). Portee : tout le site (/).
   Seuls les fichiers de la liste PACK sont mis en cache ; le reste
   passe par le reseau, et une navigation sans reseau tombe sur
   /hors-ligne.html. Aucune donnee saisie ne quitte l'appareil. */
var V = 'hp-hors-ligne-7';
var PACK = [
  '/manifest.webmanifest',
  '/hors-ligne.html',
  '/boite/index.html',
  /* Lot Boite 24 nov. 2026 : images reelles des 8 outils. */
  '/images/outils/outil-1-heritage.webp',
  '/images/outils/outil-2-decideur.webp',
  '/images/outils/outil-3-paperasse.webp',
  '/images/outils/outil-4-comparateur.webp',
  '/images/outils/outil-5-demeleur.webp',
  '/images/outils/outil-6-demarches.webp',
  '/images/outils/outil-7-coffre.webp',
  '/images/outils/outil-8-relanceur.webp',
  '/boite/assets/manifest.webmanifest',
  '/boite/assets/icon-512.png',
  '/boite/assets/apple-touch-icon.png',
  '/boite/assets/tesseract/tesseract.min.js',
  '/boite/assets/tesseract/worker.min.js',
  '/boite/assets/tesseract/tesseract-core-lstm.wasm.js',
  '/boite/assets/tesseract/tesseract-core-lstm.wasm',
  '/boite/assets/tesseract/fra.traineddata.gz',
  '/boite/assets/qrcode.min.js',
  '/hgpto/hgpto.js',
  '/hgpto/hgpto.css',
  '/hgpto/gepeto/normal.png',
  '/hgpto/gepeto/tete-144.png',
  /* Correctif 11 nov. 2026 : la barre et la face de l'en-tête, servies
     du cache après la 1re visite — sinon le personnage restait un
     rectangle vide à chaque navigation. Les images tuque du moteur
     (normal-tuque-noel.png, vendeur-tuque-noel.png) sont à la tête
     depuis cd6361f : ajoutées au PACK par le lot tuque (Q-T-SW, 11 nov.),
     juste après la face de l'en-tête. */
  '/hgpto/gepeto/tete-144-tuque-noel.png',
  '/hgpto/gepeto/normal-tuque-noel.png',
  '/hgpto/gepeto/vendeur-tuque-noel.png',
  '/barre-haut/barre-haut.js',
  '/barre-haut/barre-haut.css',
  '/images/hp-logo-clean.png',
  '/hgpto/pixel/c-patte-arr.png',
  '/hgpto/pixel/c-patte-av-d.png',
  '/hgpto/pixel/c-patte-av-g.png',
  '/hgpto/pixel/c-queue.png',
  '/hgpto/pixel/c-tete-fiche-curieux.png',
  '/hgpto/pixel/c-tete-fiche-heureux.png',
  '/hgpto/pixel/c-tete-fiche-surpris.png',
  '/hgpto/pixel/c-tete-grognon.png',
  '/hgpto/pixel/c-tete.png',
  '/hgpto/pixel/c-torse.png',
  '/hgpto/pixel/oeil-cyan.png',
  '/hgpto/pixel/oeil-rouge.png',
  '/hgpto/pixel/oreille-d.png',
  '/hgpto/pixel/oreille-g.png',
  '/hgpto/pixel/panneaux.png',
  '/hgpto/pixel/pixel-miaou-distinct-1-doux.mp3',
  '/hgpto/pixel/pixel-miaou-distinct-2-doux.mp3',
  '/hgpto/pixel/pixel-miaou-distinct-3-doux.mp3',
  '/hgpto/pixel/queue-grognon.png',
  '/outils-web/index.html',
  '/outils-web/le-reste-du-mois.html',
  '/outils-web/ca-vaut-tu-la-peine.html',
  '/outils-web/le-relais.html',
  '/outils-web/maintenant.html',
  '/outils-web/panne-pas-panique.html',
  '/compagnon/compagnon.js',
  '/compagnon/compagnon.css',
  '/apps/hp-hyper-potentiel/index.html',
  '/en-cuisine/index.html',
  '/en-cuisine/panier/index.html',
  '/en-cuisine/panier/farine/index.html',
  '/en-cuisine/panier/lait/index.html',
  '/en-cuisine/panier/oeufs/index.html',
  '/en-cuisine/panier/pommes-de-terre/index.html',
  '/en-cuisine/panier/tomates-en-conserve/index.html',
  '/passeur-de-savoir/index.html',
  '/passeur-de-savoir/assets/hero.webp',
  '/passeur-de-savoir/assets/atelier.webp',
  '/apps/hockey-hgpto/hockey-hgpto-v1.0.html',
  '/apps/mineur-hp/mineur-hp-v0.1.html',
  '/apps/slalomeuse/index.html',
  '/apps/slalomeuse/game.js',
  '/apps/votre-ia-parle-t-elle-quebecois/votre-ia-parle-t-elle-quebecois-v1.html',
  '/apps/chevalier-du-fleuve/chevalier-du-fleuve-v2.0.html',
  '/barre/barre-jeu.js',
  '/apps/sur-lherbe/sur-lherbe-v1.0.html',
  /* Lot /jeux + 5 jeux (11 nov. 2026) : les 11 nouveaux jeux
     et leurs en-tetes (les 2 fichiers deja au PACK — mineur-hp
     et hp-hyper-potentiel — ne sont pas dupliques). */
  '/apps/panne-72h/panne-72h-v1.0.html',
  '/apps/boite-a-lunch/boite-a-lunch-v1.0.html',
  '/apps/traversier/traversier-v1.0.html',
  '/apps/quiz-gepeto/quiz-gepeto-v1.0.html',
  '/apps/panne-72h-douce/panne-72h-douce-v1.0.html',
  '/apps/peche-blanche-arcade/peche-blanche-arcade-v1.0.html',
  '/apps/peche-blanche-carnet/peche-blanche-carnet-v1.0.html',
  '/apps/aventures-moteur/aventures-moteur-v1.0.html',
  '/apps/air-bete/air-bete.html',
  '/apps/panne-72h/entete.jpg',
  '/apps/boite-a-lunch/entete.jpg',
  '/apps/traversier/entete.jpg',
  '/apps/quiz-gepeto/entete.jpg',
  '/apps/panne-72h-douce/entete.jpg',
  '/apps/peche-blanche-arcade/entete.jpg',
  '/apps/peche-blanche-carnet/entete.jpg',
  '/apps/aventures-moteur/entete.jpg',
  '/apps/air-bete/entete.jpg',
  '/apps/mineur-hp/entete.jpg',
  '/apps/hp-hyper-potentiel/entete.jpg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(PACK); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x !== V; }).map(function (x) { return caches.delete(x); }));
  }));
  self.clients.claim();
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') { return; }
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) { return; }
  var path = url.pathname;
  /* Une adresse de dossier (/boite/) ouvre son index.html du pack. */
  if (path.slice(-1) === '/') { path = path + 'index.html'; }
  if (PACK.indexOf(path) !== -1) {
    /* Correctif P2 (3 déc. 2026, Méga Audit Inversé nº 13) : si le fichier
       n'est pas en cache ET que le réseau tombe, fetch rejette — sans ce
       .catch, respondWith recevait une promesse rejetée et Firefox
       signalait « Failed to load ... » (sw.js:139). On répond 504 propre. */
    e.respondWith(caches.match(path).then(function (r) {
      return r || fetch(e.request).catch(function () {
        return new Response('', { status: 504, statusText: 'Hors ligne' });
      });
    }));
    return;
  }
  if (e.request.mode === 'navigate') {
    /* Correctif P2 (3 déc. 2026, Méga Audit Inversé nº 13) : si le réseau
       tombe ET que /hors-ligne.html est absent du cache, caches.match
       résolvait undefined et respondWith(undefined) faisait échouer la
       navigation avec « Failed to load ''. A ServiceWorker intercepted
       the request... » (sw.js:145). On sert toujours une vraie réponse. */
    e.respondWith(fetch(e.request).catch(function () {
      return caches.match('/hors-ligne.html').catch(function () {
        return null;
      }).then(function (r) {
        return r || new Response('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Hors ligne — HP Outils</title></head><body><main><h1>Vous êtes hors ligne</h1><p>La page demandée n’a pas pu être chargée et la page hors ligne n’est pas en mémoire sur cet appareil.</p><p><a href="/">Retour à l’accueil</a></p></main></body></html>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      });
    }));
  }
});
