import { createFileRoute, Link } from "@tanstack/react-router";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { ParoleVisiteur } from "@/components/ParoleVisiteur";
import { HamsterWheel } from "@/components/hamster/HamsterWheel";
import { createSeoHead } from "@/lib/seo";
import type { CSSProperties } from "react";

const ORGANISATION_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.hp-outils.com/#organisation",
      name: "HP Outils",
      url: "https://www.hp-outils.com/",
      slogan: "Des outils pour la vraie vie",
      description:
        "Jeux gratuits, kits PDF, livres, recettes et outils web créés au Québec pour les familles et les petits budgets. Petit fournisseur : prix affichés sans taxe ajoutée.",
      email: "hpoutils.admin@gmail.com",
      founder: { "@id": "https://www.hp-outils.com/#hp" },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Terrebonne",
        addressRegion: "QC",
        addressCountry: "CA",
      },
      areaServed: ["Lanaudière", "Québec", "Canada"],
      sameAs: [
        "https://www.instagram.com/hpoutils/",
        "https://www.facebook.com/hpoutils/",
        "https://www.tiktok.com/@hp2zl",
        "https://youtube.com/@hp-2zl",
      ],
    },
    {
      "@type": "Person",
      "@id": "https://www.hp-outils.com/#hp",
      name: "HP",
      jobTitle: "Créateur — jeux, livres et outils pour la vraie vie",
      worksFor: { "@id": "https://www.hp-outils.com/#organisation" },
      homeLocation: { "@type": "Place", name: "Terrebonne, Lanaudière, Québec" },
    },
  ],
};

export const Route = createFileRoute("/")({
  head: () => ({
    ...createSeoHead({
      title: "HP Outils — Jeux, outils et kits PDF du Québec",
      description:
        "Jeux gratuits, 666 recettes, outils web sans compte et kits PDF à 5 $ CAD — créés à Terrebonne pour les familles et les petits budgets. Aucune taxe ajoutée.",
      path: "/",
      imagePath: "/images/og-accueil.jpg",
    }),
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(ORGANISATION_JSON_LD) },
    ],
  }),
  component: Index,
});

const CATEGORY_TAG_STYLE: CSSProperties = {
  position: "absolute",
  left: 12,
  bottom: 10,
  fontSize: 10.5,
  fontWeight: 900,
  letterSpacing: ".1em",
  textTransform: "uppercase",
  color: "#f0c16d",
  background: "rgba(7,17,27,.55)",
  border: "1px solid rgba(240,193,109,.35)",
  borderRadius: 999,
  padding: "4px 9px",
};

function categoryTile(c1: string, c2: string): CSSProperties {
  return {
    backgroundColor: c2,
    backgroundImage:
      "radial-gradient(circle at 85% 12%, rgba(246,237,221,.22), transparent 46%)," +
      "radial-gradient(rgba(255,255,255,.13) 1px, transparent 1.6px)," +
      "linear-gradient(135deg, " + c1 + ", " + c2 + ")",
    backgroundSize: "auto, 22px 22px, auto",
    boxShadow: "inset 0 0 0 1px rgba(255,255,255,.12), inset 0 -26px 36px rgba(0,0,0,.28)",
  };
}

function Index() {
  return (
    <>
      <section id="sec-accueil" className="editorial-hero hero-banner-image" style={{ backgroundImage: "url(/images/hero-banner-noel.webp)" }}>
        <div className="container">
          <span className="editorial-kicker">HP — créé au Québec</span>
          <h1>Des outils concrets pour la <em>vraie vie</em>.</h1>
          {/* ACCUEIL-SCÈNE (vague 1, 13 déc. 2026, go d'HP « Go vague 1 au
              complet ») : Sir H. Gepeto en vedette dès le premier écran —
              vrai portrait peint déjà au dépôt (tete-144-tuque-noel.png,
              24 Ko, saison des Fêtes), jamais une face SVG plate — et le
              jeu vedette de saison visible et jouable sans défiler.
              VOUS partout, aucun prix, aucun compteur nouveau. */}
          <div className="scene-accueil">
            <div className="scene-gepeto">
              <img src="/hgpto/gepeto/tete-144-tuque-noel.png" alt="Sir H. Gepeto, le gérant du site, avec sa tuque de Noël" width="144" height="144" />
              <p className="scene-bulle">
                Bonjour ! Moi, c'est <strong>Sir H. Gepeto</strong>, le gérant de la place.
                Vous cherchez un outil, un jeu, une recette ? Vous êtes à la bonne porte —
                tout est gratuit ou à petit prix, sans compte.
              </p>
            </div>
            <a className="scene-jeu" href="/apps/caribou-run/caribou-run-fetes-v1.0.html" aria-label="Jouer à Caribou Run, édition des Fêtes">
              <img src="/apps/caribou-run-fetes/entete.jpg" alt="Caribou au nez rouge dans la neige, sapins décorés d'étoiles et de boules" width="640" height="360" loading="eager" />
              <span className="scene-jeu-texte">
                <strong>Le jeu vedette des Fêtes : Caribou Run</strong>
                <span>Ramassez les cadeaux, évitez les loups — parties de 60 secondes, gratuit, sans compte.</span>
                <span className="scene-jeu-bouton">▶ Jouer maintenant</span>
              </span>
            </a>
          </div>
          {/* Bandeau nouveauté DATÉ (vague 1) : un fait, une date, un lien.
              Panne pas panique est en ligne depuis le 9 déc. 2026
              (249644ad) ; retirer ou remplacer ce bandeau à la prochaine
              nouveauté — jamais un bandeau périmé présenté comme nouveau. */}
          <p className="bandeau-nouveau">
            <strong>Nouveau cette semaine</strong> <span>(9 décembre 2026)</span> —
            <a href="/panne-pas-panique">Panne pas panique</a> : les pannes Hydro-Québec
            en direct et quoi faire, gratuit, sans compte, feuille imprimable pour les organismes.
          </p>
          {/* LOT-CARTES-FETES (23 nov. 2026, mot d'HP) : encadré Cartes de
              souhaits — cadre rouge et vert, petite couronne de Noël
              lumineuse, « Carte à souhait : gratuit ». Placé dans le hero,
              JUSTE SOUS LE TITRE, avant les 3 portes : mesuré invisible
              sans défiler à 360 px sous les portes (haut à 807 px pour un
              viewport de 800 px, test lot 23 nov. 23 h). La consigne de
              la mission — visible sans défiler — prime ici sur la règle
              Lot 5 « rien d'autre avant les portes » ; les 3 portes
              gardent leur ordre et leur contenu, juste après l'encadré.
              La page des cartes n'avait aucune entrée depuis le site
              (3 adjoints, PAS VALIDÉE, 23 nov. 2026). Tout l'encadré
              est un lien. */}
          <Link to="/cartes-de-souhaits" className="encadre-cartes-fetes" aria-label="Cartes de souhaits gratuites — voir les cartes">
            <img src="/images/couronne-noel.webp" alt="" aria-hidden="true" width="72" height="72" className="encadre-cartes-couronne" />
            <span className="encadre-cartes-texte">
              <strong>Carte à souhait : gratuit</strong>
              <span>34 cartes, dont 12 cocasses des Fêtes — choisissez, écrivez, copiez le lien.</span>
            </span>
          </Link>
          {/* Lot 5 corrections (texte 2b) : les 3 portes en langage client,
              juste sous le titre, rien d'autre avant — pleine largeur sur
              mobile (1 colonne à 360 px), côte à côte sur ordinateur
              (grille auto-fit). Le paragraphe de présentation suit. */}
          {/* LOT 1 nº 5 (25 nov. 2026) : le libellé nomme les 3 portes
              ci-dessous — aucun chemin ajouté, aucune porte créée. */}
          <p style={{ fontSize: 18, fontWeight: 700, margin: "0 0 12px" }}>Votre problème du moment ? Touchez, on s'en occupe.</p>
          <div className="portes-probleme">
            <a href="/en-cuisine/panier/" className="porte-probleme"><strong>Le mois est long</strong><span>Cuisiner avec ce que vous avez, panier reçu ou frigo presque vide.</span></a>
            <a href="/panne-pas-panique" className="porte-probleme"><strong>Panne ce soir</strong><span>Les pannes en direct et quoi faire, étape par étape.</span></a>
            <Link to="/jeux" className="porte-probleme"><strong>Les enfants s'ennuient</strong><span>Des jeux gratuits, sans compte, sur le téléphone que vous avez.</span></Link>
            {/* LOT 1 nº 5 — ancre <a> et non <Link> : /boite/ est une route-redirect
                (boite.tsx -> /boite/index.html, page statique) ; un <Link>
                navigue côté client vers /boite/index.html, sans route, et
                affiche la 404 du site (vérifié au banc, 25 nov. 2026).
                L'ancre charge le document, comme « Ouvrir la Boîte » L175. */}
            <a href="/boite/" className="porte-probleme"><strong>Un papier à régler</strong><span>La Boîte à outils : démarches, décisions, paperasse, en langage clair.</span></a>
          </div>
          <p className="lead">
            Le reste du mois pour tenir votre budget, La Boîte à outils pour régler une démarche, En cuisine pour cuisiner avec ce que vous avez, jouer sans compte : des outils gratuits, des kits à petit prix et des ateliers, créés à Terrebonne, au Québec.
          </p>
          <p style={{ margin: "28px 0", maxWidth: 700, fontFamily: "Georgia,serif", fontSize: 17, lineHeight: 1.55, color: "#f3d9a4", borderLeft: "3px solid rgba(216,149,50,.7)", paddingLeft: 14 }}>
            Direction humaine, accélérée par l'IA. On le dit toujours.
          </p>
          <p style={{ fontFamily: "Georgia,serif", fontStyle: "italic", fontSize: 17, lineHeight: 1.55, margin: "0 0 28px", maxWidth: 700 }}>
            « J'ai jamais su qui j'étais ni ce que j'aimais. Alors je fais un peu de tout — et j'en ai fait des outils pour la vraie vie. » — HP
          </p>
          {/* Lot 5 corrections (texte 5b.2) : Gepeto présenté comme un
              personnage qui guide — jamais « IA » pour Gepeto. */}
          <p style={{ fontSize: 15, lineHeight: 1.55, margin: "0 0 28px", maxWidth: 700, color: "rgba(255,255,255,.86)" }}>
            Sir H. Gepeto, le gérant du site, un personnage qui vous guide.
          </p>
        </div>
      </section>

      {/* Preuve sociale (lot 7 déc. 2026, audit 56/100 volet B) : compte
          vérifié le 6 déc. 2026 — 13 jeux « Approuvé par un testeur »
          (table APPROBATIONS de jeux.tsx) ; les 3 mentions
          « Créateur : HP » ne comptent pas. Juste sous le hero. */}
      <p style={{ textAlign: "center", fontFamily: "Georgia,serif", fontSize: 17, fontWeight: 700, color: "#8A5A2B", margin: "28px 16px 0" }}>
        13 jeux approuvés par des testeurs
      </p>

      {/* DEUX PORTES (Jour 3, 6 nov. 2026, lot 2) : « Un outil pour moi »
          vers /outils et « Un atelier pour mon groupe » vers /ateliers,
          AU-DESSUS de « Vous cherchez quoi ? », sans remplacer la
          navigation existante ni aucune section de l'accueil, sans toucher
          aux boutons du hero. Même famille visuelle que les cartes
          existantes (three-pillars / pillar-grid / pillar-card) : côte à
          côte sur ordinateur (grille), empilées sous 860 px (règle
          existante de hp.css). La porte outil distingue outils web
          gratuits et kits PDF payants, à part — sinon elle reproduirait
          la confusion « Voir les outils » signalée au Jour 3. Les Jeux
          gardent leur entrée directe, hors des deux portes. */}
      <section id="sec-portes" className="three-pillars" aria-label="Deux portes d'entrée">
        <div className="container">
          <span className="editorial-kicker">Commencez ici</span>
          <h2 className="section-title">Deux autres portes</h2>
          <div className="pillar-grid">
            <article className="pillar-card">
              <h3>Un outil pour moi</h3>
              <p>Outils web gratuits, sans compte, pour le quotidien — et, à part, des kits PDF payants pour les situations de la vraie vie.</p>
              <Link className="pillar-cta" to="/outils">Voir les outils →</Link>
            </article>
            <article className="pillar-card">
              <h3>Un atelier pour mon groupe</h3>
              <p>Pour votre groupe, votre organisme, votre école : des ateliers à Terrebonne et dans Lanaudière — on vient chez vous.</p>
              <Link className="pillar-cta" to="/ateliers">Voir les ateliers →</Link>
            </article>
          </div>
        </div>
      </section>

      {/* Bannière Noël 1 « Idée cadeau » (lot Décor de Noël, 10 nov. 2026) : accueil seulement, en flux. */}
      <div className="banniere-noel" aria-label="Idée cadeau">
        <p><strong>Idée cadeau</strong> — Des outils concrets pour la vraie vie : kits Sans Honte 5 $, livres dès 10 $, tomes dès 5 $.</p>
        <Link to="/sans-honte" className="banniere-noel-cta">Voir les idées cadeaux</Link>
      </div>
      {/* Bannière Noël 2 « Amusez-vous gratuitement » (lot Décor de Noël, 10 nov. 2026) : accueil seulement, en flux.
          Gardée pour les Fêtes (décision du chef, 7 déc. 2026, délégation) :
          doublon de la porte hero, mais contenu saisonnier — retrait au
          démontage du décor de Noël, en janvier. */}
      <div className="banniere-noel" aria-label="Amusez-vous gratuitement">
        <p><strong>Amusez-vous gratuitement</strong> — 57 jeux gratuits, sans compte, et 666 recettes à essayer.</p>
        <Link to="/jeux" className="banniere-noel-cta">Jouer gratuitement</Link>
      </div>

      {/* TU CHERCHES QUOI? */}
      <section id="sec-arbre" className="three-pillars">
        <div className="container">
          <span className="editorial-kicker">Par où commencer</span>
          <h2 className="section-title">Vous cherchez quoi?</h2>
          <div className="pillar-grid">
            <article className="pillar-card">
              <h3>La Boîte à outils</h3>
              <p>9 outils gratuits, sans compte, pour le quotidien : préparer son héritage, trancher une décision, comprendre la paperasse, comparer les prix, préparer un appel difficile, savoir quelle démarche faire, garder ses codes en sécurité, suivre les promesses — qui doit quoi, pour quand — et vérifier avant de payer.</p>
              <a className="pillar-cta" href="/boite/">Ouvrir la Boîte →</a>
            </article>
            <article className="pillar-card">
              <h3>En cuisine</h3>
              <p>666 recettes pour cuisiner avec ce qu'on a sous la main : cherchez par ingrédients, convertissez les températures du four et trouvez quoi faire avec les restes.</p>
              <a className="pillar-cta" href="/en-cuisine/">Ouvrir En cuisine →</a>
            </article>
            {/* Carte Jeux retirée le 7 déc. 2026 (audit 56/100,
                volet B) : doublon de la porte hero JE VEUX JOUER,
                visible sans défiler. /jeux garde son entrée au hero
                et dans la navigation. */}
            {/* LOT-TROUVABILITE-OUTILS (2 déc. 2026, direction HP, appel
                vocal 08 h 21) : l'urgence passe en premier — la liste
                d'urgence gratuite, sans compte, visible dès l'accueil.
                Ancre <a> et non <Link> : /survie-72h est une
                route-redirect (survie-72h.tsx ->
                /outils-web/survie-72h.html, page statique) ; un <Link>
                navigue côté client sans route et affiche la 404 du
                site (même raison que /boite/, LOT 1 nº 5). */}
            <article className="pillar-card">
              <h3>Je dois préparer une urgence</h3>
              <p>Liste d'urgence gratuite, sans compte : Survie 72h — l'eau, la nourriture, la lampe et la radio, et votre plan familial. En cas d'urgence immédiate, composez le 911.</p>
              <a className="pillar-cta" href="/survie-72h">Ouvrir la liste d'urgence →</a>
            </article>
            <article className="pillar-card">
              <h3>Groupes, organismes et commerces</h3>
              <p>Un jeu aux couleurs de votre commerce ou de votre organisme, que vos clients jouent, partagent et retiennent ; des ateliers pour vos groupes, à Terrebonne et dans Lanaudière, on vient chez vous. Jeux à vos couleurs (aperçu gratuit, vente bientôt ouverte), ateliers pour groupes 150 à 290 $, aucune taxe ajoutée.</p>
              <Link className="pillar-cta" to="/jeux-a-votre-image">Voir les jeux à votre image →</Link>
              {/* Lien « Voir les ateliers » retiré le 7 déc. 2026
                  (audit 56/100, volet B) : doublon — la porte ateliers
                  reste « Un atelier pour mon groupe » ci-dessus et la
                  section « Ateliers & conférence » plus bas. */}
            </article>
          </div>
        </div>
      </section>

      <section className="three-pillars">
        <div className="container">
          <span className="editorial-kicker">Découvrez aussi</span>
          <div className="pillar-grid">
            <article className="pillar-card">
              <h3>Les Passeurs</h3>
              <p>Le programme qui tiendra le gratuit debout : 3 $ CAD par mois, inscription par courriel ouverte. Première feuille en préparation. Nous prenons le temps de la valider comme il faut avant de vous l'envoyer; la date sera annoncée ici dès qu'elle sera confirmée. Aucun prélèvement sans confirmation. C'est un abonnement, pas un outil gratuit.</p>
              <Link className="pillar-cta" to="/les-passeurs">Découvrir les Passeurs →</Link>
            </article>
            <article className="pillar-card">
              <h3>Le Passeur de savoir</h3>
              <p>Les trucs et les savoirs de nos grands-parents, recueillis et transmis. Outil gratuit, sans compte — distinct de l'abonnement Les Passeurs.</p>
              <a className="pillar-cta" href="/passeur-de-savoir/">Ouvrir le Passeur →</a>
            </article>
            <article className="pillar-card">
              <h3>Futur simple, le balado</h3>
              <p>L'IA, les PME et le futur, racontés simplement — de nouveaux épisodes quand ils sont prêts.</p>
              <Link className="pillar-cta" to="/balado">Écouter le balado →</Link>
            </article>
          </div>
        </div>
      </section>

      {/* DÉTECTÔT PERMANENT (accueil seulement, 6 nov. 2026, go HP) : installé
          en flux, roue + description côte à côte. Le widget fixe est masqué
          sur l'accueil (voir __root.tsx) pour éviter le doublon. */}
      <section className="collections-strip" aria-label="Détectôt, la roue d'hamster d'HP Outils">
        <div className="container">
          <HamsterWheel permanent />
        </div>
      </section>

      {/* SANS HONTE */}
      <section className="collections-strip">
        <div className="container">
          <span className="editorial-kicker">Collection</span>
          <h2>Collection <em>Sans Honte</em></h2>
          <p className="strip-intro">
             Quinze kits PDF pratiques sur les papiers, le frigo, le logement,
             l'entraide, la fraude et d'autres situations de la vraie vie.
          </p>
          <div className="lead-actions">
             <Link to="/sans-honte" className="btn-primary">Voir les 15 kits Sans Honte</Link>
          </div>
        </div>
      </section>

      {/* LIVRES & PDF */}
      <section className="three-pillars">
        <div className="container">
          <span className="editorial-kicker">Bibliothèque</span>
          <h2 style={{ fontFamily: "Georgia,serif", fontSize: "clamp(32px,4.4vw,48px)", margin: "8px 0 8px", color: "#2a1a12" }}>Livres, PDF &amp; réflexions</h2>
          <p style={{ margin: "0 0 36px", color: "rgba(42,26,18,.7)", fontStyle: "italic", fontSize: 17 }}>Des formats qui se gardent, se prêtent, se relisent.</p>
          <div className="pillar-grid">
            <article className="pillar-card">
              <span className="pillar-num">01</span>
              <h3>Enjeux de l'humanité à l'ère de l'IA</h3>
              <p>Voir clair sur ce qui se joue, sans paniquer ni minimiser. — 15 $ CAD, aucune taxe ajoutée</p>
              <Link to="/pdf/$slug" params={{ slug: "enjeux-humanite" }} className="pillar-cta">Voir le produit →</Link>
            </article>
            <article className="pillar-card">
              <span className="pillar-num">02</span>
              <h3>La faim justifie les moyens</h3>
              <p>Mieux manger avec peu : bases simples, recettes accessibles et réflexes anti-gaspillage. — 10 $ CAD, aucune taxe ajoutée</p>
              <Link to="/pdf/$slug" params={{ slug: "faim-justifie-les-moyens" }} className="pillar-cta">Voir le produit →</Link>
            </article>
            <article className="pillar-card">
              <span className="pillar-num">03</span>
              <h3>Les enfants cuisinent pour faire plaisir</h3>
              <p>Un projet doux pour transmettre le plaisir, pas la performance. — 10 $ CAD, aucune taxe ajoutée</p>
              <Link to="/pdf/$slug" params={{ slug: "enfants-cuisinent" }} className="pillar-cta">Voir le produit →</Link>
            </article>
            <article className="pillar-card">
              <span className="pillar-num">04</span>
              <h3>Horizon Québec</h3>
              <p>Une nouvelle québécoise sur l'amitié, la langue, le Québec et ce qu'on essaie encore de tenir ensemble. — 10 $ CAD, aucune taxe ajoutée</p>
              <Link to="/pdf/$slug" params={{ slug: "horizon-quebec" }} className="pillar-cta">Voir le produit →</Link>
            </article>
          </div>
          <div className="lead-actions" style={{ marginTop: 28 }}>
            <Link to="/livres-pdf" className="btn-primary">Voir livres, PDF &amp; réflexions</Link>
          </div>
        </div>
      </section>

      {/* ATELIERS */}
      <section className="collections-strip">
        <div className="container">
          <span className="editorial-kicker">Ateliers</span>
          <h2>Ateliers &amp; conférence</h2>
          <p className="strip-intro">
            Les ateliers HP prolongent les outils sur le terrain : Édition des Fêtes
            du 1er octobre au 23 décembre (pain maison à domicile, IA sans jargon,
            conférence La faim justifie les moyens), et ateliers pour les groupes
            et les organismes.
          </p>
          <div className="lead-actions">
            <Link to="/ateliers" hash="edition-des-fetes" className="btn-primary">Découvrir l'Édition des Fêtes</Link>
            <Link to="/ateliers" className="btn-primary">Voir les ateliers</Link>
          </div>
        </div>
      </section>

      {/* CONTACT / INFOLETTRE */}
      <section className="collections-strip" style={{ textAlign: "center" }}>
        <div className="container" style={{ maxWidth: 760 }}>
          <h2>Rester <em>proche</em> du projet</h2>
          <p className="strip-intro" style={{ margin: "0 auto 36px" }}>
            Recevoir les nouveaux outils, les contenus utiles, les dates d'ateliers et les prochaines sorties HP.
          </p>
          <NewsletterSignup />
        </div>
      </section>

      {/* PAROLE DE VISITEUSE — juste au-dessus de la zone de vie d'HGPTO */}
      <ParoleVisiteur />

    </>
  );
}
