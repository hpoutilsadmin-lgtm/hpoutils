import { createFileRoute } from "@tanstack/react-router";
import { createSeoHead } from "@/lib/seo";
import { Fragment } from "react";
// S-104 : « Ajouter au panier » retiré du tableau tant que le paiement
// groupé est indisponible — l'achat séparé (« Acheter le PDF ») fonctionne.
// Le champ `panier` des ROWS est gardé pour remettre le bouton quand le
// tunnel sera réparé et testé à 0 $.

export const Route = createFileRoute("/prix")({
  head: () => {
    // ItemList des 15 lignes de prix : Offer pour un prix unique exact,
    // AggregateOffer pour une fourchette exacte (tomes 5-8 $, ateliers
    // 150-290 $, jeux 19-399 $), rien pour les « Bientôt » et pour
    // l'abonnement mensuel/annuel (pas de prix unique à déclarer).
    const items = ROWS.map((r, i) => {
      const firstNumber = r.prix.match(/(\d+(?:[.,]\d+)?)/);
      const item: Record<string, unknown> = {
        "@type":
          r.cat === "Atelier" || r.cat === "Jeu sur mesure" || r.cat === "Passeurs"
            ? "Service"
            : "Product",
        name: r.offre,
        url: `https://www.hp-outils.com${r.href ?? "/prix"}`,
      };
      if (r.cat === "PDF" || r.cat === "Sans Honte") {
        item.offers = {
          "@type": "Offer",
          price: Number(firstNumber?.[1].replace(",", ".") ?? 0).toFixed(2),
          priceCurrency: "CAD",
          availability: "https://schema.org/InStock",
        };
      } else if (r.cat === "À toi l’histoire") {
        item.offers = {
          "@type": "AggregateOffer",
          lowPrice: "5.00",
          highPrice: "8.00",
          priceCurrency: "CAD",
          availability: "https://schema.org/InStock",
        };
      } else if (r.cat === "Atelier") {
        item.offers = {
          "@type": "AggregateOffer",
          lowPrice: "150.00",
          highPrice: "290.00",
          priceCurrency: "CAD",
          availability: "https://schema.org/InStock",
        };
      } else if (r.cat === "Jeu sur mesure") {
        item.offers = {
          "@type": "AggregateOffer",
          lowPrice: "19.00",
          highPrice: "399.00",
          priceCurrency: "CAD",
          availability: "https://schema.org/InStock",
        };
      }
      return { "@type": "ListItem", position: i + 1, item };
    });
    return {
      ...createSeoHead({
        title: "Prix HP — kits, livres, ateliers, sans taxe ajoutée",
        description: "Tous les prix HP : kits Sans Honte 5 $, lot de 10 kits 40 $, livres PDF 10 $ à 15 $, tomes 5 $ à 8 $, ateliers 150 $ à 290 $. Aucune taxe ajoutée.",
        path: "/prix",
      }),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Prix HP",
            itemListElement: items,
          }),
        },
      ],
    };
  },
  component: Page,
});

type Row = { cat: string; offre: string; prix: string; href?: string; label?: string; panier?: string };

const ROWS: Row[] = [
  { cat: "PDF", offre: "La faim justifie les moyens (PDF)", prix: "10 $ CAD, aucune taxe ajoutée", href: "/achat/faim-justifie-les-moyens", label: "Acheter le PDF", panier: "faim_justifie_pdf_10" },
  { cat: "PDF", offre: "Horizon Québec (PDF)", prix: "10 $ CAD, aucune taxe ajoutée", href: "/achat/horizon-quebec", label: "Acheter le PDF", panier: "horizon_quebec_pdf_10" },
  { cat: "PDF", offre: "Enjeux de l’humanité à l’ère de l’IA (PDF)", prix: "15 $ CAD, aucune taxe ajoutée", href: "/achat/enjeux-humanite", label: "Acheter le PDF", panier: "enjeux_humanite_pdf_15" },
  { cat: "PDF", offre: "Les enfants cuisinent pour faire plaisir (PDF)", prix: "10 $ CAD, aucune taxe ajoutée", href: "/achat/enfants-cuisinent", label: "Acheter le PDF", panier: "enfants_cuisinent_pdf_10" },
  { cat: "PDF", offre: "Un petit pas à la fois — le mini cahier (PDF)", prix: "10 $ CAD, aucune taxe ajoutée", href: "/achat/mini-cahier-hyper-potentiel", label: "Acheter le PDF", panier: "hp_hyper_potentiel_cahier_pdf_10" },
  { cat: "Sans Honte", offre: "Kits Sans Honte — 15 titres au choix, un par un (Frigo, Papiers, Fraude, Tenir Debout, Seconde Main, Entraide…)", prix: "5 $ CAD le kit, aucune taxe ajoutée", href: "/sans-honte", label: "Voir les 15 kits" },
  { cat: "Sans Honte", offre: "Bundle Sans Honte — Choisissez 10 kits parmi 15", prix: "40 $ CAD (économie de 10 $ : 50 $ séparément), aucune taxe ajoutée", href: "/achat/sans-honte-collection", label: "Acheter la collection PDF" },
  { cat: "À toi l’histoire", offre: "Tomes « À toi l’histoire » — 11 tomes payants, Tome I à XI, plus La Chasse-Galerie gratuite, standards 5 $ CAD, grands 8 $ CAD, bundle 3 tomes 12 $ CAD", prix: "Gratuit, 5 $ CAD ou 8 $ CAD selon le tome ; bundle 12 $ CAD, aucune taxe ajoutée", href: "/lire", label: "Voir les tomes" },
  { cat: "Crée ton histoire", offre: "Crée TON histoire — créateur d’histoire personnalisée (ce n’est pas la série « À toi l’histoire ») : un prénom, 4 thèmes parmi 8, 2 à 4 fins — Bientôt, vente pas encore ouverte", prix: "Prix prévu : 5 $ CAD, aucune taxe ajoutée", href: "/cree-ton-histoire-a-toi", label: "Voir la fiche (Bientôt)" },
  { cat: "Cuisine", offre: "« Votre cuisine familiale, à vous » — l’outil cuisine de la famille : vos recettes, portions recalculées, liste d’épicerie combinée — Bientôt, vente pas encore ouverte", prix: "Prix prévu : 5 $ CAD, aucune taxe ajoutée", href: "/cuisine-familiale", label: "Voir la fiche (Bientôt)" },
  { cat: "Passeurs", offre: "Passeurs de savoirs — inscription par courriel ouverte, aucun prélèvement sans confirmation", prix: "3 $ CAD/mois · 28 $ CAD/an, aucune taxe ajoutée", href: "/les-passeurs", label: "Voir les Passeurs" },
  { cat: "Atelier", offre: "Ateliers — forfaits groupe", prix: "150 $ à 290 $ CAD selon l’atelier, aucune taxe ajoutée", href: "/ateliers", label: "Voir les ateliers" },
  { cat: "Jeu", offre: "Ton jeu à toi, en 30 secondes — jeu de course personnalisé (prénom + thème), aperçu gratuit jouable (Bientôt — prix prévu, aucun achat possible pour l'instant)", prix: "Prix prévu : 5 $ CAD, aucune taxe ajoutée", href: "/ton-jeu-a-toi", label: "Essayer l'aperçu gratuit" },
  { cat: "Jeu sur mesure", offre: "Jeux à votre image — un jeu aux couleurs de votre commerce (Express 19 $ CAD, Événement 199 $ CAD, Saisonnier 299 $ CAD, Permanent 399 $ CAD, hébergement gratuit l’année 1 puis 29 $ CAD/an, aucune taxe ajoutée — paiement seulement après votre oui explicite, voir la page de l’offre.)", prix: "19 $ à 399 $ CAD selon le niveau, aucune taxe ajoutée", href: "/jeux-a-votre-image", label: "Voir l’offre" },
  { cat: "Outils", offre: "Outils web HP — la Boîte à outils (9 outils), En cuisine, le Passeur de savoir et 8 outils rapides, gratuits, sans compte : Le reste du mois, Ça vaut-tu la peine ?, Le relais, Maintenant, Un petit pas à la fois, Contrat humain-IA, La garde, Panne pas panique", prix: "Gratuit", href: "/outils", label: "Voir les outils" },
];

const BLOCS = [
  { titre: "Livres PDF", lignes: ROWS.slice(0, 5) },
  { titre: "Kits et histoires", lignes: ROWS.slice(5, 10) },
  { titre: "Passeurs et ateliers", lignes: ROWS.slice(10, 12) },
  { titre: "Jeux", lignes: ROWS.slice(12, 14) },
  { titre: "Outils gratuits", lignes: ROWS.slice(14) },
];

// S-103 : les 3 offres « Bientôt » sortent du tableau des prix —
// elles ne sont ni achetables ni gratuites aujourd'hui.
const BIENTOT = ROWS.filter((r) => r.offre.includes("Bientôt"));

function Page() {
  return (
    <>
      <section className="editorial-hero hero-banner-image" style={{ backgroundImage: "url(/images/hero-banner.webp)" }}>
        <div className="container">
          <span className="editorial-kicker">Tarifs HP</span>
          <h1>Des prix <em>clairs</em>, partout pareils.</h1>
          <p className="lead">
            Les prix sont les mêmes partout : sur le site, les visuels
            promotionnels et les formulaires.
          </p>
        </div>
      </section>
      <section className="three-pillars">
        <div className="container">
          <p style={{ fontSize: 16, marginBottom: 12 }}>Acheter = vous payez sur la page suivante. Voir = vous regardez d'abord, sans payer.</p>
      <div className="table-wrap table-prix">
            <table>
              <thead>
                <tr><th>Catégorie</th><th>Offre</th><th>Prix</th><th>Action</th></tr>
              </thead>
              <tbody>
                {BLOCS.map((b) => (
                  <Fragment key={b.titre}>
                    <tr className="prix-section">
                      <td colSpan={4}><strong>{b.titre}</strong></td>
                    </tr>
                    {b.lignes.filter((r) => !r.offre.includes("Bientôt")).map((r) => (
                      <tr key={`${r.cat}-${r.offre}`}>
                        <td data-label="Catégorie">{r.cat}</td><td data-label="Offre">{r.offre}</td><td data-label="Prix">{r.prix}</td>
                        <td data-label="Action">
                          {r.href ? (
                            <a href={r.href} className="prix-action" style={{ minHeight: 48 /* J-3 : 23 → 48 px */ }}>{r.label}</a>
                          ) : (
                            <span>Pas encore en vente</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          {/* S-105 : date limite du prix Express, hors de la cellule. */}
          <p style={{ maxWidth: 760, lineHeight: 1.65, marginTop: 16 }}>
            Express 19 $ — jusqu'au 31 décembre 2026, puis 29 $.
          </p>
          {/* S-103 : offres futures, sous un titre honnête, hors du tableau. */}
          <h2 style={{ marginTop: 24 }}>Bientôt — pas encore en vente</h2>
          <ul>
            {BIENTOT.map((r) => (
              <li key={r.offre} style={{ marginBottom: 8 }}>
                <strong>{r.offre}</strong> — {r.prix}
                {r.href ? (
                  <> — <a href={r.href} style={{ display: "inline-flex", alignItems: "center", minHeight: 48 }}>{r.label?.replace(" (Bientôt)", "")}</a></>
                ) : null}
              </li>
            ))}
          </ul>
          <p style={{ maxWidth: 760, lineHeight: 1.65, marginTop: 16 }}>
            Bundle Sans Honte — Choisissez 10 kits parmi 15, 40 $ CAD, aucune taxe ajoutée. Vous choisissez vos 10 kits, vous payez, vous recevez 10 liens de téléchargement, un par kit choisi, par courriel — chaque kit se télécharge séparément, comme les kits seuls à 5 $ CAD. Le bundle se choisit et se paie sur sa propre page — il ne passe pas par ce panier. Vous recevez : les 10 kits choisis, en PDF, à télécharger sur votre appareil. Durée : vos liens restent récupérables par « Récupérer un achat », avec votre courriel. Si ça ne marche pas : écrivez à la direction humaine, la direction humaine vous répond sous 3 jours ouvrables, lundi à vendredi. Si vous changez d'idée après paiement : les produits numériques ne sont pas remboursables, sauf en cas de panne technique — écrivez-nous, on regarde votre cas un par un.
          </p>
        </div>
      </section>
      <section className="collections-strip">
        <div className="container">
          <span className="editorial-kicker">Découvrez aussi</span>
          <h2>Et le <em>gratuit</em> ?</h2>
          <p className="strip-intro">
            Avant de payer quoi que ce soit, le gratuit d'HP vaut le détour :{" "}
            <a href="/jeux">57 jeux gratuits, sans inscription</a>, et{" "}
            <a href="/balado">Futur simple, le balado sur l'IA</a> — de nouveaux épisodes quand ils sont prêts, gratuit lui aussi.
          </p>
        </div>
      </section>
    </>
  );
}
