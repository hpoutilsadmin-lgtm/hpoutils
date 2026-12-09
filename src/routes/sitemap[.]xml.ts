import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { PRODUCTS } from "@/lib/products-catalog";
import { GAME_FILES } from "@/lib/jeux-adresses";

const BASE_URL = "https://www.hp-outils.com";
// Chemins statiques — toujours l'URL FINALE qui répond 200 directement,
// jamais une URL qui redirige (règle SEO/SAO, lot 112, 1er déc. 2026) :
// pas de barre oblique finale (307), pas de /outils ni /en-cuisine sans
// /index.html (301). Les pages « Bientôt » et utilitaires (merci,
// confirmer-infolettre, unsubscribe, conditions, commande à clé) n'y
// figurent pas ; /reflexions non plus (301 vers /livres-pdf).
const STATIC_PATHS = [
  "/",
  "/outils/index.html",
  "/jeux",
  "/en-cuisine/index.html",
  "/en-cuisine/panier/index.html",
  "/en-cuisine/panier/lait/index.html",
  "/en-cuisine/panier/oeufs/index.html",
  "/en-cuisine/panier/tomates-en-conserve/index.html",
  "/en-cuisine/panier/farine/index.html",
  "/en-cuisine/panier/pommes-de-terre/index.html",
  "/balado",
  "/confidentialite",
  "/conditions-de-vente",
  "/livres-pdf",
  "/sans-honte",
  "/ateliers",
  "/a-propos",
  "/album",
  "/collaborer",
  "/apercu",
  "/jeux-a-votre-image",
  "/comprendre",
  "/contact",
  "/faq",
  "/prix",
  "/boutique-chevalier",
  "/cadeaux",
  "/cartes-de-souhaits",
  "/univers",
  "/transmettre",
  "/les-passeurs",
  "/lire",
  "/outils/bons-reflexes",
  "/outils/un-petit-pas-a-la-fois",
  "/boite",
  "/passeur-de-savoir",
  "/outils-web/index.html",
  "/outils-web/le-reste-du-mois.html",
  "/outils-web/ca-vaut-tu-la-peine.html",
  "/outils-web/le-relais.html",
  "/outils-web/maintenant.html",
  "/outils-web/contrat-humain-ia.html",
  // Pages de contenu en ligne et liées, ajoutées lot 112 (absentes avant) :
  "/recuperer-achat",
  "/outils-web/la-garde.html",
  "/cree-ton-histoire-a-toi",
  "/ton-jeu-a-toi",
  "/cuisine-familiale",
  "/la-garde",
  "/le-garde",
  "/survie-72h",
  "/panne-pas-panique",
  "/personne-seule",
  "/outils/verifie-avant-de-payer",
];

// Les jeux publics (55) : le sitemap liste l'adresse FINALE du fichier
// courant (src/lib/jeux-adresses.ts, GAME_FILES), qui répond 200
// directement. L'adresse stable /apps/<slug> reste celle qu'on partage
// et qu'on met sur les tuiles /jeux ; elle redirige (301) vers ce
// fichier. « hp-hyper-potentiel » est exclu : ce n'est plus un jeu,
// son adresse stable redirige (301) vers /outils/un-petit-pas-a-la-fois
// (listé dans STATIC_PATHS ci-dessus) — on ne met pas une URL de
// redirection dans le sitemap.
const GAME_PATHS = Object.values(GAME_FILES).filter(
  (fichier) => fichier !== "/outils/un-petit-pas-a-la-fois",
);

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const slugs = Array.from(
          new Set(Object.values(PRODUCTS).map((p) => p.slug).filter(Boolean)),
        );
        // Pages /achat/* exclues volontairement : ce sont des pages d'achat
        // noindex, elles n'ont pas leur place dans le sitemap.
        const dynamicPaths = slugs.map((s) => `/pdf/${s}`);
        const paths = [...STATIC_PATHS, ...GAME_PATHS, ...dynamicPaths];
        const urls = paths.map(
          (p) => `  <url><loc>${BASE_URL}${p}</loc><changefreq>weekly</changefreq></url>`
        ).join("\n");
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
