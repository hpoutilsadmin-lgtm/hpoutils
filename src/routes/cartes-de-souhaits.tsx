import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { createSeoHead } from "@/lib/seo";
import { envoyerCarte, etatEnvoiCartes } from "@/utils/cartes.functions";
import "./cartes-de-souhaits.css";

/* /cartes-de-souhaits — LOT-CARTES v3 (22 nov. 2026) + LOT-CARTES-FETES (23 nov. 2026).
   Images finales : 34 WebP 800×800 dans public/images/cartes-de-souhaits/
   (10 classiques + 12 cocasses + 12 cocasses des Fêtes), rendues en <img>
   à chargement différé. Les SVG v2 codés ont été supprimés de la route
   (rejetés par HP) : plus aucune chaîne svg, plus d'injection de HTML brut.
   Idées croisées (lot-cartes-22nov-2026/idees-croisees-cartes.md) : sous
   l'aperçu de la carte choisie, quand la carte en a une — libellé exact,
   lien vers la vraie page HP, aucun prix. Aucune idée pour : Bonne année,
   Toilettes, Carnet, Douche, Frigo 2 h, Lundi nuage, Cheminée, Renne,
   Culottes, Sapin-aiguilles, Carottes, Bas, Gui.
   Comportements gardés : tap pour ouvrir une cocasse, une seule ouverte
   à la fois ; partage = lien à copier (?carte=&pour=&message=&de=).
   Les 12 exemples sont repris VERBATIM.
   Aucun prix, aucun paiement.
   LOT-CARTES-FETES : 12 cocasses des Fêtes (Mère Noël, Père Noël, renne
   au nez rouge — textes validés par HP mot pour mot, voir
   lot-cartes-fetes-23nov-2026/TEXTES-FETES-VERBATIM.md) ; arrivée par
   lien partagé : on défile jusqu'à l'aperçu et la cocasse arrive
   ouverte ; choisir une cocasse dans la galerie l'ouvre aussi dans
   l'aperçu ; le lien de la carte se copie par le bouton sous l'aperçu
   (adresse masquée, jamais affichée brute — correctif 26 nov. 2026) ; retour
   à l'accueil répété en bas de page. Vidéo en-tête : Gepeto ouvre une
   boîte (10 s, muette, boucle, affiche fixe si mouvement réduit —
   personnage approuvé par HP 24 nov. 07 h 47, base v4 figée).
   LOT-CARTES-EN-TETE (26 nov. 2026, décision HP 25 nov. 08 h 21 « Les
   deux : légère maintenant, vidéo ensuite ») : en-tête ANIMÉE, légère —
   portrait peint de Gepeto (public/hgpto/tete-pastille.png, vraie tête
   peinte, jamais l'illustration plate), entrée avec 8 étincelles (kit
   HP), hochement doux ±1,5° en boucle, rire au tap sur le portrait
   (gepeto-rire.mp3, 0,9 s, sur le geste seulement, jamais automatique).
   Mouvement réduit respecté : portrait statique, 0 étincelle, 0
   hochement. La vidéo Fêtes reste en place sous le titre, intacte.
   LOT-CARTES-ENVOI-COURRIEL (26 nov. 2026, rebase du 25 nov. sur
   814b132e) : envoi par courriel façon cartes des années 90 — la
   personne écrit le courriel du destinataire, ajoute son petit mot,
   fait envoyer, et c'est tout. Le bouton Envoyer ne s'active que si
   le service répond présent (table carte_envoi_attempts en place) :
   sans lui, il reste désactivé — jamais de bouton présenté comme
   fonctionnel quand l'envoi ne peut pas partir. LOT-NETTOYAGE-CARTES
   (111, 1er déc. 2026) : plus de bandeau d'état ; quand l'envoi n'est
   pas disponible, une seule ligne l'explique. 34 cartes envoyables (22 + 12
   des Fêtes). Plafonds tranchés par HP le 24 nov. : 5 par courriel
   destinataire et par heure, 10 par adresse IP et par heure.
   Au clic sur Envoyer : poudre d'étincelles + petit rire de Gepeto
   (0,9 s, sur le geste seulement, jamais automatique). Arrivée par
   lien partagé : scintillement de bienvenue sur l'aperçu. Le lien à
   copier reste en place, intact. */
export const Route = createFileRoute("/cartes-de-souhaits")({
  validateSearch: (search: Record<string, unknown>): {
    carte?: string;
    pour?: string;
    message?: string;
    de?: string;
  } => ({
    carte: typeof search.carte === "string" ? search.carte : undefined,
    pour: typeof search.pour === "string" ? search.pour : undefined,
    message: typeof search.message === "string" ? search.message : undefined,
    de: typeof search.de === "string" ? search.de : undefined,
  }),
  head: () => ({
    ...createSeoHead({
      title: "Cartes de souhaits — HP Outils",
      description:
        "Choisissez une carte de souhaits originale, écrivez votre message et envoyez-la par courriel ou partagez son lien. Gratuit, sans compte — HP Outils.",
      path: "/cartes-de-souhaits",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Cartes de souhaits",
          description:
            "Choisissez une carte de souhaits originale, écrivez votre message et envoyez-la par courriel ou partagez son lien. Gratuit, sans compte — HP Outils.",
          url: "https://www.hp-outils.com/cartes-de-souhaits",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "CAD" },
        }),
      },
    ],
  }),
  component: Page,
});

type IdeeCroisee = {
  texte: ReactNode;
  lien: "/lire" | "/en-cuisine" | "/les-passeurs" | "/outils" | "/jeux" | "/ateliers";
  lienTexte: string;
};

type Carte = {
  id: string;
  nom: string;
  occasion: string;
  image: string;
  alt: string;
  idee?: IdeeCroisee;
};

type Cocasse = {
  id: string;
  dehors: string;
  dedans: string;
  image: string;
  alt: string;
  idee?: IdeeCroisee;
};

type Exemple = { titre: string; texte: string };

const CARTES: Carte[] = [
  { id:"lys", nom:"Fleur de lys", occasion:"Pensée du jour",
    image:"/images/cartes-de-souhaits/01-lys.webp", alt:"Fleur de lys gravée dans le bois",
    idee:{ texte:"À glisser avec un livre HP, pour dire je pense à toi.", lien:"/lire", lienTexte:"Voir la lecture" } },
  { id:"gateau", nom:"Gâteau d’anniversaire", occasion:"Anniversaire",
    image:"/images/cartes-de-souhaits/02-gateau-anniversaire.webp", alt:"Gâteau d’anniversaire sur l’établi de l’atelier",
    idee:{ texte:<>À offrir avec un gâteau du livre <em>Les enfants cuisinent pour faire plaisir</em>.</>, lien:"/en-cuisine", lienTexte:"Voir les recettes" } },
  { id:"sapin", nom:"Sapin de Noël", occasion:"Noël",
    image:"/images/cartes-de-souhaits/03-sapin-noel.webp", alt:"Sapin de Noël à la fenêtre de l’atelier sous la neige",
    idee:{ texte:"À offrir avec une recette des Fêtes, à cuisiner ensemble.", lien:"/en-cuisine", lienTexte:"Voir les recettes" } },
  { id:"erable", nom:"Feuille d’érable", occasion:"Remerciement",
    image:"/images/cartes-de-souhaits/04-feuille-erable.webp", alt:"Feuille d’érable gravée comme du bois",
    idee:{ texte:"À joindre à un savoir transmis, comme un Passeur.", lien:"/les-passeurs", lienTexte:"Voir les Passeurs" } },
  { id:"soleil", nom:"Soleil levant", occasion:"Encouragement",
    image:"/images/cartes-de-souhaits/05-soleil-levant.webp", alt:"Soleil levant sur les collines et un chemin clair",
    idee:{ texte:"À offrir avec un outil qui aide, de la Boîte à outils.", lien:"/outils", lienTexte:"Voir les outils" } },
  { id:"tasses", nom:"Deux tasses", occasion:"Amitié",
    image:"/images/cartes-de-souhaits/06-deux-tasses.webp", alt:"Deux tasses de café sur l’établi, vapeurs mêlées",
    idee:{ texte:"À envoyer avec une invitation à jouer ensemble.", lien:"/jeux", lienTexte:"Voir les jeux" } },
  { id:"etoiles", nom:"Bonne année", occasion:"Bonne année",
    image:"/images/cartes-de-souhaits/07-bonne-annee.webp", alt:"Feux d’artifice dorés au-dessus du village la nuit" },
  { id:"ruban", nom:"Ruban de fête", occasion:"Félicitations",
    image:"/images/cartes-de-souhaits/08-medaille.webp", alt:"Médaille de bois avec ruban rouge et étoile dorée",
    idee:{ texte:"À joindre à un atelier, pour fêter comme il faut.", lien:"/ateliers", lienTexte:"Voir les ateliers" } },
  { id:"journee", nom:"Bonne journée", occasion:"Bonne journée",
    image:"/images/cartes-de-souhaits/09-jardin.webp", alt:"Soleil à rayons gravés sur le jardin de l’atelier",
    idee:{ texte:"À glisser avec une recette du matin.", lien:"/en-cuisine", lienTexte:"Voir les recettes" } },
  { id:"fleur", nom:"Fleur qui pousse", occasion:"Rétablissement",
    image:"/images/cartes-de-souhaits/10-pousse.webp", alt:"Petite pousse dans un pot sur le rebord de la fenêtre",
    idee:{ texte:"À offrir avec un livre doux, à lire au calme.", lien:"/lire", lienTexte:"Voir la lecture" } },
];

const COCASSES: Cocasse[] = [
  { id:"cocasse-1", dehors:"Je pensais à toi dernièrement…", dedans:"…en attendant que le café passe.",
    image:"/images/cartes-de-souhaits/cocasse-01-cafe.webp", alt:"Tasse de café fumante sur l'établi en bois, lumière du matin" },
  { id:"cocasse-2", dehors:"Tu me manques…", dedans:"comme mon chargeur quand mon téléphone est à 2 %.",
    image:"/images/cartes-de-souhaits/cocasse-02-chargeur.webp", alt:"Téléphone branché à son chargeur, batterie presque vide",
    idee:{ texte:"À envoyer avec une partie de Caribou Run, pour recharger les batteries.", lien:"/jeux", lienTexte:"Voir les jeux" } },
  { id:"cocasse-3", dehors:"Je voulais te dire quelque chose de beau…", dedans:"mais je l'ai oublié en ouvrant la carte.",
    image:"/images/cartes-de-souhaits/cocasse-03-carnet.webp", alt:"Carte ouverte et vide avec un point d’interrogation gravé" },
  { id:"cocasse-4", dehors:"Tu es la plus belle chose qui me soit arrivée…", dedans:"après le café du matin.",
    image:"/images/cartes-de-souhaits/cocasse-04-tasse-endormi.webp", alt:"Tasse de café fumante avec un petit soleil levant derrière",
    idee:{ texte:"À offrir avec une recette de café du matin.", lien:"/en-cuisine", lienTexte:"Voir les recettes" } },
  { id:"cocasse-5", dehors:"Je t'aime plus que tout…", dedans:"sauf le dernier morceau de pizza. Bon, OK, je te le donne. Presque.",
    image:"/images/cartes-de-souhaits/cocasse-05-pizza.webp", alt:"Dernier morceau de pizza dorée sur une planche de bois",
    idee:{ texte:"À offrir avec la recette de pizza, à cuisiner ensemble.", lien:"/en-cuisine", lienTexte:"Voir les recettes" } },
  { id:"cocasse-6", dehors:"J'ai pensé à toi toute la journée…", dedans:"surtout quand j'ai vu qu'il restait du gâteau.",
    image:"/images/cartes-de-souhaits/cocasse-06-frigo-gateau.webp", alt:"Part de gâteau sur une assiette avec une cuillère",
    idee:{ texte:"À offrir avec la recette du gâteau.", lien:"/en-cuisine", lienTexte:"Voir les recettes" } },
  { id:"cocasse-7", dehors:"Tu illumines ma vie…", dedans:"comme la lumière du frigo à 2 h du matin.",
    image:"/images/cartes-de-souhaits/cocasse-07-frigo-2h.webp", alt:"Frigo entrouvert la nuit, lumière dorée dedans et petite lune" },
  { id:"cocasse-8", dehors:"Je te trouve formidable…", dedans:"même quand tu chantes faux sous la douche.",
    image:"/images/cartes-de-souhaits/cocasse-08-douche.webp", alt:"Pomme de douche, gouttes et notes de musique gravées" },
  { id:"cocasse-9", dehors:"J'avais une belle phrase pour toi…", dedans:"je l'ai perdue entre le salon et la cuisine.",
    image:"/images/cartes-de-souhaits/cocasse-09-phrase-perdue.webp", alt:"Petit chemin de pas gravés du salon vers la cuisine",
    idee:{ texte:"À joindre à un mot du Passeur, pour retrouver les mots.", lien:"/les-passeurs", lienTexte:"Voir les Passeurs" } },
  { id:"cocasse-10", dehors:"Tu es mon rayon de soleil…", dedans:"sauf le lundi matin. Le lundi, t'es un nuage, pis c'est correct.",
    image:"/images/cartes-de-souhaits/cocasse-10-lundi-nuage.webp", alt:"Petit nuage brun et or avec un brin de soleil qui dépasse" },
  { id:"cocasse-11", dehors:"Je voulais t'écrire un mot doux…", dedans:"mais le chien a mangé mon crayon. Pis mon mot doux.",
    image:"/images/cartes-de-souhaits/cocasse-11-chien-crayon.webp", alt:"Petit chien en silhouette avec un crayon doré dans la gueule",
    idee:{ texte:"À offrir avec un livre pour enfants, à lire avec un chien.", lien:"/lire", lienTexte:"Voir la lecture" } },
  { id:"cocasse-12", dehors:"Merci d'être dans ma vie…", dedans:"quelqu'un doit bien rire de mes blagues.",
    image:"/images/cartes-de-souhaits/cocasse-12-theatre.webp", alt:"Rideau de scène entrouvert avec une étoile dorée au centre",
    idee:{ texte:"À offrir avec un atelier, pour monter sur scène.", lien:"/ateliers", lienTexte:"Voir les ateliers" } },
];

/* LOT-CARTES-FETES (23 nov. 2026) : 12 cocasses des Fêtes — Mère Noël,
   Père Noël, renne au nez rouge et toute la bande. Textes 100 % originaux,
   TU comme les 12 cocasses existantes, validés par HP mot pour mot
   (TEXTES-FETES-VERBATIM.md). Images : gravure bois brun doré sur crème,
   800×800, WebP < 200 Ko, comme les 22 existantes. */
const COCASSES_FETES: Cocasse[] = [
  { id:"fetes-1", dehors:"Je te souhaite un Noël aussi doux que les biscuits de Mère Noël…", dedans:"mais ne le dis pas à Mère Noël : elle m'a pogné la main dans le pot. J'ai mangé ton biscuit.",
    image:"/images/cartes-de-souhaits/fetes-01-biscuits-mere-noel.webp", alt:"Pot à biscuits de Mère Noël sur l'établi, une main pognée dedans",
    idee:{ texte:"À offrir avec une recette de biscuits, à cuisiner ensemble.", lien:"/en-cuisine", lienTexte:"Voir les recettes" } },
  { id:"fetes-2", dehors:"Tu es le plus beau cadeau sous mon sapin…", dedans:"après le Père Noël, qui est resté pogné dans ma cheminée. On le sort à la Saint-Sylvestre.",
    image:"/images/cartes-de-souhaits/fetes-02-pere-noel-cheminee.webp", alt:"Père Noël pogné dans une cheminée de brique, jambes en l'air dans la neige" },
  { id:"fetes-3", dehors:"Tu illumines mes Fêtes…", dedans:"comme le nez du renne. Sauf que lui, il rougit juste quand il me voit en pyjama.",
    image:"/images/cartes-de-souhaits/fetes-03-renne-nez-rouge.webp", alt:"Renne au nez rouge lumineux dans la forêt enneigée la nuit" },
  { id:"fetes-4", dehors:"Joyeux Noël ! Je t'ai préparé une belle surprise…", dedans:"je t'ai pogné les culottes à l'air devant le sapin. Joyeux Noël pareil !",
    image:"/images/cartes-de-souhaits/fetes-04-culottes-sapin.webp", alt:"Personne en pyjama surprise devant le sapin décoré, vue de dos" },
  { id:"fetes-5", dehors:"J'ai demandé au Père Noël de t'apporter quelque chose de beau…", dedans:"le lutin m'a dit que t'étais sur la liste des tannants. Ça tombe bien, moi aussi.",
    image:"/images/cartes-de-souhaits/fetes-05-liste-tannants.webp", alt:"Petit lutin de Noël tenant une longue liste de tannants",
    idee:{ texte:"À envoyer avec une partie de jeu, pour rire ensemble.", lien:"/jeux", lienTexte:"Voir les jeux" } },
  { id:"fetes-6", dehors:"Tu es la plus belle chose de mon réveillon…", dedans:"après la dinde. Non, attends… avant la dinde. Bon, on partage.",
    image:"/images/cartes-de-souhaits/fetes-06-dinde-reveillon.webp", alt:"Dinde dorée du réveillon sur la table de bois, chandelles allumées",
    idee:{ texte:"À offrir avec une recette du réveillon.", lien:"/en-cuisine", lienTexte:"Voir les recettes" } },
  { id:"fetes-7", dehors:"Notre amour est comme un sapin…", dedans:"il perd ses aiguilles partout dans le salon, pis on l'aime pareil.",
    image:"/images/cartes-de-souhaits/fetes-07-sapin-aiguilles.webp", alt:"Sapin de Noël qui perd ses aiguilles partout dans le salon" },
  { id:"fetes-8", dehors:"Je t'aime comme la bûche de Noël…", dedans:"je te mange un petit bout chaque fois que personne ne regarde.",
    image:"/images/cartes-de-souhaits/fetes-08-buche-noel.webp", alt:"Bûche de Noël au chocolat avec un petit bout mangé, sur une planche de bois",
    idee:{ texte:"À offrir avec la recette de la bûche.", lien:"/en-cuisine", lienTexte:"Voir les recettes" } },
  { id:"fetes-9", dehors:"Je t'ai gardé le plus beau cadeau…", dedans:"le renne a mangé les carottes, le Père Noël a bu le lait, pis il reste juste moi.",
    image:"/images/cartes-de-souhaits/fetes-09-carottes-renne.webp", alt:"Renne qui mange des carottes près de la cheminée, verre de lait vide" },
  { id:"fetes-10", dehors:"Monte dans le traîneau, on part pour Noël…", dedans:"Mère Noël conduit, le Père Noël ronfle, pis le renne connaît le chemin par cœur.",
    image:"/images/cartes-de-souhaits/fetes-10-mere-noel-traineau.webp", alt:"Mère Noël qui conduit le traîneau dans la nuit, Père Noël endormi à côté",
    idee:{ texte:"À envoyer avec une partie de jeu, pour le voyage.", lien:"/jeux", lienTexte:"Voir les jeux" } },
  { id:"fetes-11", dehors:"J'ai mis ton cadeau dans ton bas de Noël…", dedans:"il a passé dans le trou du talon. Il est rendu sous le divan.",
    image:"/images/cartes-de-souhaits/fetes-11-bas-noel.webp", alt:"Bas de Noël troué au talon près de la cheminée, petit cadeau sous le divan" },
  { id:"fetes-12", dehors:"À minuit, je t'embrasse sous le gui…", dedans:"sauf que le gui, c'est le sapin, pis minuit, c'est rendu 2 h du matin.",
    image:"/images/cartes-de-souhaits/fetes-12-gui-minuit.webp", alt:"Branche de gui au-dessus du sapin la nuit, horloge qui indique 2 h du matin" },
];

const EXEMPLES: Exemple[] = [
  { titre:"Pensée du jour", texte:"Je voulais te dire que je pense à toi aujourd'hui. Bonne journée." },
  { titre:"Pensée du jour", texte:"Tu m'as traversé l'esprit ce matin, alors je t'envoie ce petit mot : je pense à toi, et je te souhaite une belle journée." },
  { titre:"Anniversaire", texte:"Joyeux anniversaire ! Que cette nouvelle année t'apporte autant de bonheur que tu en donnes autour de toi." },
  { titre:"Anniversaire", texte:"Un an de plus, et toujours le même sourire. Je te souhaite une journée aussi belle que toi. Joyeux anniversaire !" },
  { titre:"Noël", texte:"Je te souhaite un Noël doux et lumineux, entouré de ceux que tu aimes. Que la nouvelle année t'apporte paix et bonheur." },
  { titre:"Noël", texte:"Sous le sapin, je t'offre ce petit mot : merci d'être là. Joyeux Noël, et que la magie dure toute l'année." },
  { titre:"Remerciement", texte:"Merci pour ton aide, ton temps et ta gentillesse. Tu as fait une vraie différence, et je ne l'oublie pas." },
  { titre:"Remerciement", texte:"Un petit mot pour te dire un grand merci. Ta présence compte plus que tu ne le crois." },
  { titre:"Encouragement", texte:"Je sais que la route est difficile en ce moment, mais tu as déjà traversé bien des tempêtes. Tiens bon, je suis là." },
  { titre:"Encouragement", texte:"Tu as tout ce qu'il faut pour y arriver. Un pas à la fois, et tu verras : la lumière revient toujours." },
  { titre:"Amitié", texte:"Les années passent, mais notre amitié reste. Merci d'être mon ami, aujourd'hui comme hier." },
  { titre:"Amitié", texte:"On ne se voit pas assez souvent, mais sache que tu comptes beaucoup pour moi. À très bientôt, mon ami." }
];

const MESSAGE_DEFAUT = "Je voulais te dire que je pense à toi aujourd'hui. Bonne journée.";
const ORIGINE = "https://www.hp-outils.com";

function Page() {
  const recherche = Route.useSearch();
  const choixInitial = ((): { kind: "classique" | "cocasse" | "fetes"; id: string } => {
    if (typeof recherche.carte === "string") {
      if (CARTES.some((c) => c.id === recherche.carte)) return { kind: "classique", id: recherche.carte };
      if (COCASSES.some((c) => c.id === recherche.carte)) return { kind: "cocasse", id: recherche.carte };
      if (COCASSES_FETES.some((c) => c.id === recherche.carte)) return { kind: "fetes", id: recherche.carte };
    }
    return { kind: "classique", id: CARTES[0].id };
  })();
  const [choix, setChoix] = useState(choixInitial);
  /* Arrivée par lien partagé (?carte= cocasse ou Fêtes) : la carte arrive
     déjà ouverte dans sa galerie ET dans l'aperçu (adjoints 2 et 3, P1/P2) —
     la personne qui reçoit la carte voit sa chute sans chercher. */
  const [cocasseOuverteId, setCocasseOuverteId] = useState<string | null>(choixInitial.kind === "cocasse" ? choixInitial.id : null);
  const [cocasseFetesOuverteId, setCocasseFetesOuverteId] = useState<string | null>(choixInitial.kind === "fetes" ? choixInitial.id : null);
  const [apercuOuvert, setApercuOuvert] = useState(choixInitial.kind !== "classique");
  const apercuRef = useRef<HTMLDivElement | null>(null);
  const [pour, setPour] = useState(recherche.pour !== undefined ? recherche.pour.slice(0, 60) : "");
  const [message, setMessage] = useState(
    recherche.message !== undefined ? recherche.message.slice(0, 400) : MESSAGE_DEFAUT,
  );
  const [de, setDe] = useState(recherche.de !== undefined ? recherche.de.slice(0, 60) : "");
  const [avis, setAvis] = useState("");
  const champMessage = useRef<HTMLTextAreaElement | null>(null);
  const envoyer = useServerFn(envoyerCarte);
  const verifierEnvoi = useServerFn(etatEnvoiCartes);
  const [courriel, setCourriel] = useState("");
  /* « inconnu » = vérification en cours : le bouton Envoyer reste
     désactivé tant qu'on ne sait pas si le service répond présent. */
  const [envoiEtat, setEnvoiEtat] = useState<"inconnu" | "disponible" | "indisponible">("inconnu");
  const [envoiEnCours, setEnvoiEnCours] = useState(false);
  /* Poudre d'étincelles : un compteur de rafales + l'endroit de la
     rafale. Chaque rafale rend 16 étincelles dorées (angles fixes par
     index — pas d'aléatoire au rendu, pas de surprise d'hydratation),
     retirées après 1,1 s. L'endroit évite la double rafale : à
     l'arrivée par lien, les étincelles ne partent que sur l'aperçu ;
     à l'envoi, que sur les boutons. */
  const [rafale, setRafale] = useState(0);
  const [rafaleEndroit, setRafaleEndroit] = useState<"apercu" | "boutons" | null>(null);
  const [arriveeParLien, setArriveeParLien] = useState(false);
  const minuteurRafale = useRef<number | null>(null);

  /* Vidéo en-tête (LOT-CARTES-FETES) : affiche fixe si mouvement réduit.
     État (pas de lecture directe au rendu) pour ne pas casser
     l'hydratation : le serveur rend la vidéo, le client corrige après
     montage. */
  const [prefereMouvementReduit, setPrefereMouvementReduit] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefereMouvementReduit(mq.matches);
    const maj = (e: MediaQueryListEvent) => setPrefereMouvementReduit(e.matches);
    mq.addEventListener("change", maj);
    return () => mq.removeEventListener("change", maj);
  }, []);

  /* Arrivée par lien partagé : on amène la personne directement à son
     aperçu (adjoints 2 et 3, P1/P2) — pas au haut de la page, devant
     deux galeries à défiler. Mouvement réduit respecté. Scintillement
     de bienvenue sur l'aperçu (une rafale d'étincelles). */
  useEffect(() => {
    if (choixInitial.kind !== "classique") {
      const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      apercuRef.current?.scrollIntoView({ behavior: reduit ? "auto" : "smooth", block: "start" });
      setArriveeParLien(true);
      lancerEtincelles("apercu");
    }
    // Une seule fois, à l'arrivée : le choix initial ne change pas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* LOT-CARTES-EN-TETE (26 nov. 2026) : entrée de l'en-tête — une rafale
     de 8 étincelles (kit HP, même motif que les rafales du kit) autour
     du portrait de Gepeto, au montage seulement, jamais en boucle.
     Mouvement réduit : pas de rafale (le portrait apparaît statique). */
  const [entreeHero, setEntreeHero] = useState(false);

  const mouvementReduit = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Petit rire de Gepeto, sur le geste seulement (jamais automatique) :
     si le fichier est absent, pas de son — le portrait fonctionne quand
     même, aucune erreur affichée. */
  const jouerRire = () => {
    try {
      const audio = new Audio("/hgpto/gepeto-rire.mp3");
      audio.volume = 0.9;
      void audio.play().catch(() => {});
    } catch {
      /* Pas de son, pas de drame. */
    }
  };

  const lancerEtincelles = (endroit: "apercu" | "boutons") => {
    if (mouvementReduit()) return;
    setRafaleEndroit(endroit);
    setRafale((n) => n + 1);
    if (minuteurRafale.current !== null) window.clearTimeout(minuteurRafale.current);
    minuteurRafale.current = window.setTimeout(() => { setRafale(0); setRafaleEndroit(null); }, 1100);
  };

  const courrielValide =
    /.+@.+\..+/.test(courriel.trim()) && courriel.trim().length <= 254;

  const envoyerMaCarte = async () => {
    if (envoiEtat !== "disponible" || envoiEnCours || !courrielValide) return;
    setEnvoiEnCours(true);
    try {
      const resultat = await envoyer({
        data: { courriel: courriel.trim(), carte: choix.id, pour, message, de },
      });
      if (resultat.envoye) {
        lancerEtincelles("boutons");
        jouerRire();
        setAvis(
          "Votre carte est partie par courriel ! La personne la recevra avec votre petit mot — et un scintillement de bienvenue en l'ouvrant.",
        );
      } else if (resultat.raison === "trop") {
        setAvis(
          "Doucement — vous avez déjà envoyé plusieurs cartes cette heure-ci. Réessayez dans quelques minutes, ou copiez le lien de votre carte.",
        );
      } else if (resultat.raison === "indisponible") {
        setEnvoiEtat("indisponible");
        setAvis(
          "L'envoi par courriel n'est pas disponible pour le moment — copiez le lien de votre carte pour l'envoyer vous-même.",
        );
      } else {
        setAvis(
          "Votre carte n'a pas pu partir — vérifiez le courriel du destinataire, ou copiez le lien de votre carte.",
        );
      }
    } catch {
      setAvis(
        "Votre carte n'a pas pu partir — vérifiez le courriel du destinataire, ou copiez le lien de votre carte.",
      );
    } finally {
      setEnvoiEnCours(false);
    }
  };

  /* Poudre d'étincelles (16 points dorés, angles fixes) : rendue au-dessus
     des boutons à l'envoi, et sur l'aperçu à l'arrivée par lien partagé. */
  const Etincelles = ({ endroit }: { endroit: "apercu" | "boutons" }) =>
    rafale > 0 && rafaleEndroit === endroit ? (
      <span className="pluie-etincelles" aria-hidden="true" key={rafale}>
        {Array.from({ length: 16 }, (_, i) => (
          <span
            key={i}
            className="etincelle"
            style={
              {
                "--angle": `${i * 22.5}deg`,
                "--distance": `${56 + (i % 4) * 18}px`,
              } as CSSProperties
            }
          />
        ))}
      </span>
    ) : null;

  /* L'envoi est-il branché ? (table carte_envoi_attempts en place).
     Tant que la réponse n'est pas arrivée, le bouton reste désactivé. */
  useEffect(() => {
    let actif = true;
    verifierEnvoi()
      .then((etat) => {
        if (actif) setEnvoiEtat(etat.disponible ? "disponible" : "indisponible");
      })
      .catch(() => {
        if (actif) setEnvoiEtat("indisponible");
      });
    return () => {
      actif = false;
    };
    // Une seule fois, à l'arrivée.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Rafale d'entrée de l'en-tête (une seule fois, 1,1 s). Le CSS fait
     l'entrée du portrait (scale 0.95 → 1, 250 ms ease-out) et le
     hochement en boucle. */
  useEffect(() => {
    if (mouvementReduit()) return;
    setEntreeHero(true);
    const t = window.setTimeout(() => setEntreeHero(false), 1100);
    return () => window.clearTimeout(t);
    // Une seule fois, à l'arrivée.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const estCocasse = choix.kind !== "classique";
  const carteChoisie =
    choix.kind === "classique"
      ? (CARTES.find((c) => c.id === choix.id) ?? CARTES[0])
      : choix.kind === "cocasse"
        ? (COCASSES.find((c) => c.id === choix.id) ?? COCASSES[0])
        : (COCASSES_FETES.find((c) => c.id === choix.id) ?? COCASSES_FETES[0]);
  const cocasseChoisie = estCocasse
    ? (choix.kind === "cocasse"
        ? (COCASSES.find((c) => c.id === choix.id) ?? COCASSES[0])
        : (COCASSES_FETES.find((c) => c.id === choix.id) ?? COCASSES_FETES[0]))
    : null;
  const dehorsChoisi = cocasseChoisie ? cocasseChoisie.dehors : "";
  const dedansChoisi = cocasseChoisie ? cocasseChoisie.dedans : "";
  /* Nom rappelé dans l'aperçu (adjoint 3, P3) : on ne se souvient plus
     toujours de la carte choisie après avoir parcouru les galeries. */
  const nomAffiche =
    choix.kind === "classique"
      ? (CARTES.find((c) => c.id === choix.id) ?? CARTES[0]).nom
      : choix.kind === "cocasse"
        ? "Carte cocasse"
        : "Carte cocasse des Fêtes";

  const choisirClassique = (c: Carte) => {
    setChoix({ kind: "classique", id: c.id });
    setApercuOuvert(false);
  };
  /* Ouvrir une cocasse dans la galerie l'ouvre aussi dans l'aperçu
     (adjoints 1 et 2) : plus besoin de rouvrir la même chute deux fois. */
  const choisirCocasse = (c: Cocasse) => {
    const enTrainDOuvrir = cocasseOuverteId !== c.id;
    setChoix({ kind: "cocasse", id: c.id });
    setCocasseOuverteId(enTrainDOuvrir ? c.id : null);
    /* Une seule cocasse ouverte à la fois, toutes galeries confondues
       (correctif test lot, 23 nov. 23 h) : ouvrir ici referme les Fêtes. */
    setCocasseFetesOuverteId(null);
    if (enTrainDOuvrir) setApercuOuvert(true);
  };
  const choisirFetes = (c: Cocasse) => {
    const enTrainDOuvrir = cocasseFetesOuverteId !== c.id;
    setChoix({ kind: "fetes", id: c.id });
    setCocasseFetesOuverteId(enTrainDOuvrir ? c.id : null);
    /* Une seule cocasse ouverte à la fois, toutes galeries confondues
       (correctif test lot, 23 nov. 23 h) : ouvrir ici referme les classiques. */
    setCocasseOuverteId(null);
    if (enTrainDOuvrir) setApercuOuvert(true);
  };

  const lienCarte = () => {
    const params = new URLSearchParams();
    params.set("carte", choix.id);
    if (pour.trim()) params.set("pour", pour.trim());
    /* Le message est toujours porté, même vide : sans lui, la personne
       qui ouvre le lien verrait le message par défaut au lieu d'un
       aperçu vide (l'aperçu montre le message, jamais le défaut
       quand l'expéditeur l'a effacé). */
    params.set("message", message.trim());
    if (de.trim()) params.set("de", de.trim());
    return ORIGINE + "/cartes-de-souhaits?" + params.toString();
  };

  const copierLien = async () => {
    const lien = lienCarte();
    try {
      await navigator.clipboard.writeText(lien);
      setAvis("Lien copié — collez-le où vous voulez.");
    } catch {
      /* Repli vieux navigateurs : copie par sélection manuelle. */
      const zone = document.createElement("textarea");
      zone.value = lien;
      document.body.appendChild(zone);
      zone.select();
      try {
        document.execCommand("copy");
        setAvis("Lien copié — collez-le où vous voulez.");
      } catch {
        setAvis("La copie automatique n'a pas fonctionné — voici le lien à copier : " + lien);
      }
      document.body.removeChild(zone);
    }
  };

  /* VAGUE 1 (13 déc. 2026, mot d'HP « Et envoie aussi des cartes. Nos
     cartes des Fêtes du site ! ») : l'envoi serveur reste fail-closed
     tant que le service ne répond pas présent (diagnostic au rapport du
     lot). Ces deux gestes-ci ne dépendent d'aucun serveur et marchent
     toujours : le partage natif du téléphone (Messenger, texto…) et
     l'ouverture du courriel de la personne, destinataire + sujet + lien
     déjà remplis. Aucune adresse n'est conservée par le site. */
  const textePartageCarte = () =>
    "Je t'ai préparé une carte de souhaits" +
    (de.trim() ? " — de la part de " + de.trim() : "") +
    " : ouvre-la ici :";
  const partagerCarte = async () => {
    const lien = lienCarte();
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Une carte de souhaits pour toi — HP Outils",
          text: textePartageCarte(),
          url: lien,
        });
        lancerEtincelles("boutons");
      } catch {
        /* Annulation du visiteur : rien à faire. */
      }
      return;
    }
    await copierLien();
  };
  const lienCourrielPersonnel = () => {
    const destinataire = courrielValide ? courriel.trim() : "";
    const sujet = encodeURIComponent("Une carte de souhaits pour toi");
    const corps = encodeURIComponent(
      textePartageCarte() + "\n" + lienCarte() + "\n\n— Envoyée depuis HP Outils, gratuit et sans compte.",
    );
    return "mailto:" + destinataire + "?subject=" + sujet + "&body=" + corps;
  };

  /* Un vrai recommencement repart de zéro (adjoint 3, P4) : les champs
     se vident ET la sélection revient à la première carte, cocasses
     refermées. */
  const recommencer = () => {
    setPour("");
    setMessage("");
    setDe("");
    setCourriel("");
    setAvis("");
    setChoix({ kind: "classique", id: CARTES[0].id });
    setCocasseOuverteId(null);
    setCocasseFetesOuverteId(null);
    setApercuOuvert(false);
  };

  const choisirExemple = (texte: string) => {
    setMessage(texte);
    champMessage.current?.focus();
  };

  const pourAffiche = pour.trim();
  const messageAffiche = message.trim();
  const deAffiche = de.trim();

  return (
    <main className="cartes-souhaits">
      <p>
        <Link to="/">← Retour à l'accueil</Link>
      </p>
      <header className="hero">
        {/* LOT-CARTES-EN-TETE (26 nov. 2026) : le portrait peint de Gepeto
            remplace le médaillon fleur de lys. Le portrait est un bouton
            (84 px, ≥ 48 px) : au tap, le rire de Gepeto (0,9 s, sur le
            geste seulement, jamais automatique). Entrée avec étincelles
            (kit HP, 8 points) + hochement doux en boucle (CSS) ;
            mouvement réduit : portrait statique, 0 étincelle. La figure
            vidéo Fêtes sous le titre reste en place, intacte. */}
        <span className="gepeto-entree">
          {entreeHero ? (
            <span className="pluie-etincelles" aria-hidden="true">
              {Array.from({ length: 8 }, (_, i) => (
                <span
                  key={i}
                  className="etincelle"
                  style={
                    {
                      "--angle": `${i * 45}deg`,
                      "--distance": `${48 + (i % 2) * 14}px`,
                    } as CSSProperties
                  }
                />
              ))}
            </span>
          ) : null}
          <button
            type="button"
            className="gepeto-portrait"
            aria-label="Écouter le rire de Sir H. Gepeto"
            onClick={jouerRire}
          >
            <img className="gepeto-tete" src="/hgpto/tete-pastille.png" alt="" width="224" height="224" />
          </button>
        </span>
        <h1>Cartes de souhaits</h1>
        <p>Choisissez une carte, écrivez votre message, et offrez un petit mot qui fait du bien : voyez l'aperçu, envoyez-la par courriel ou copiez le lien de votre carte pour la partager vous-même.</p>
        {/* LOT-CARTES-FETES — vidéo en-tête : Sir H. Gepeto ouvre une boîte
            (10 s, personnage approuvé par HP 24 nov. 07 h 47, base v4 figée
            — jamais régénéré). Lecture automatique muette en boucle ;
            affiche fixe si mouvement réduit. */}
        <figure className="hero-video">
          {prefereMouvementReduit ? (
            <img className="hero-video-poster" src="/videos/gepeto-ouvre-boite-poster.webp" alt="Sir H. Gepeto ouvre une boîte dans son atelier" />
          ) : (
            <video className="hero-video-lecteur" src="/videos/gepeto-ouvre-boite.mp4" poster="/videos/gepeto-ouvre-boite-poster.webp" autoPlay muted loop playsInline preload="metadata" aria-label="Sir H. Gepeto ouvre une boîte dans son atelier" />
          )}
        </figure>
      </header>

      {/* LOT-NETTOYAGE-CARTES (111, 1er déc. 2026) : plus de bandeau
          d'état — le client n'a pas à savoir si l'envoi est « branché ».
          Quand l'envoi n'est pas disponible, le bouton Envoyer reste
          désactivé et une seule ligne l'explique. */}
      {envoiEtat === "indisponible" ? (
        <p className="note">Pour l'instant, envoyez votre carte avec les boutons « Partager ma carte » ou « Envoyer avec mon courriel » plus bas — ils fonctionnent tout de suite, sans attendre.</p>
      ) : null}

      <section aria-labelledby="titre-choisir">
        <h2 id="titre-choisir">1. Choisissez votre carte</h2>
        <div className="galerie" role="group" aria-label="Galerie des cartes">
          {CARTES.map((c) => (
            <button
              key={c.id}
              type="button"
              className="carte-choix"
              aria-pressed={choix.kind === "classique" && choix.id === c.id ? "true" : "false"}
              onClick={() => choisirClassique(c)}
            >
              <img src={c.image} alt={c.alt} loading="lazy" width="800" height="800" />
              <span className="nom">{c.nom}</span>
              <span className="occasion">{c.occasion}</span>
            </button>
          ))}
        </div>
        <p className="ancre-composeur"><a href="#titre-ecrire">→ Écrire mon message</a></p>
      </section>

      <section aria-labelledby="titre-cocasse">
        <h2 id="titre-cocasse">2. Ou une carte cocasse&nbsp;?</h2>
        <p>Une phrase douce dehors, la chute comique dedans.</p>
        <div className="galerie-cocasse" role="group" aria-label="Galerie des cartes cocasses">
          {COCASSES.map((c) => (
            <button
              key={c.id}
              type="button"
              className="carte-cocasse"
              aria-pressed={choix.kind === "cocasse" && choix.id === c.id ? "true" : "false"}
              aria-expanded={cocasseOuverteId === c.id ? "true" : "false"}
              onClick={() => choisirCocasse(c)}
            >
              <img src={c.image} alt={c.alt} loading="lazy" width="800" height="800" />
              <span className="dehors">{c.dehors}</span>
              <span className="indice-ouvrir">Touchez pour ouvrir</span>
              <span className="dedans"><span className="dedans-texte">{c.dedans}</span></span>
            </button>
          ))}
        </div>
        <p className="ancre-composeur"><a href="#titre-ecrire">→ Écrire mon message</a></p>
      </section>

      {/* LOT-CARTES-FETES : 12 cocasses des Fêtes — Mère Noël, Père Noël,
          renne au nez rouge et toute la bande. Même geste que la section 2 :
          une seule ouverte à la fois, la chute dedans. */}
      <section aria-labelledby="titre-fetes">
        <h2 id="titre-fetes">3. Ou une cocasse des Fêtes&nbsp;?</h2>
        <p>Douze cocasses des Fêtes : une phrase douce dehors, la chute comique dedans. Touchez une carte pour l'ouvrir et la choisir.</p>
        <div className="galerie-cocasse" role="group" aria-label="Galerie des cartes cocasses des Fêtes">
          {COCASSES_FETES.map((c) => (
            <button
              key={c.id}
              type="button"
              className="carte-cocasse"
              aria-pressed={choix.kind === "fetes" && choix.id === c.id ? "true" : "false"}
              aria-expanded={cocasseFetesOuverteId === c.id ? "true" : "false"}
              onClick={() => choisirFetes(c)}
            >
              <img src={c.image} alt={c.alt} loading="lazy" width="800" height="800" />
              <span className="dehors">{c.dehors}</span>
              <span className="indice-ouvrir">Touchez pour ouvrir</span>
              <span className="dedans"><span className="dedans-texte">{c.dedans}</span></span>
            </button>
          ))}
        </div>
        <p className="ancre-composeur"><a href="#titre-ecrire">→ Écrire mon message</a></p>
      </section>

      <section aria-labelledby="titre-ecrire">
        <h2 id="titre-ecrire">4. Écrivez votre message</h2>
        <div className="composeur">
          <div className="panneau">
            <label htmlFor="destinataire">Pour qui est cette carte&nbsp;?</label>
            <input type="text" id="destinataire" maxLength={60} placeholder="Ex. : Marie, mon ami Jean…" value={pour} onChange={(e) => setPour(e.target.value)} />
            <label htmlFor="message">Votre message</label>
            <textarea ref={champMessage} id="message" maxLength={400} placeholder="Écrivez votre petit mot ici…" value={message} onChange={(e) => setMessage(e.target.value)} />
            <p className="compteur"><span>{message.length}</span> / 400 caractères</p>
            <label htmlFor="expediteur">De la part de</label>
            <input type="text" id="expediteur" maxLength={60} placeholder="Ex. : Ton ami, Maman…" value={de} onChange={(e) => setDe(e.target.value)} />
            {/* LOT-CARTES-ENVOI-COURRIEL : le courriel du destinataire — la
                personne écrit à qui elle veut l'envoyer, comme dans les
                années 90. Désactivé tant que l'envoi n'est pas branché.
                L'adresse sert seulement à cet envoi : ni vendue, ni
                ajoutée à une liste. */}
            <label htmlFor="courriel-destinataire">Courriel de la personne qui recevra la carte</label>
            <input
              type="email"
              id="courriel-destinataire"
              name="courriel-destinataire"
              inputMode="email"
              autoComplete="email"
              maxLength={254}
              placeholder="Ex. : marie@exemple.com"
              value={courriel}
              onChange={(e) => setCourriel(e.target.value)}
            />
            <p className="note">Ce courriel sert seulement à envoyer cette carte — il n'est ni vendu, ni ajouté à une liste. Il remplit aussi le bouton « Envoyer avec mon courriel » ci-dessous.</p>
            <h3>Besoin d'inspiration&nbsp;? Touchez un exemple</h3>
            <div className="exemples">
              {EXEMPLES.map((ex, i) => (
                <button key={i} type="button" className="exemple" onClick={() => choisirExemple(ex.texte)}>
                  <span className="titre-ex">{ex.titre}</span>
                  <span className="texte-ex">«&nbsp;{ex.texte}&nbsp;»</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3>Aperçu de votre carte</h3>
            <p className="nom-carte-apercu">Carte : {nomAffiche}</p>
            <div ref={apercuRef} className={"apercu-carte" + (apercuOuvert ? " apercu-ouvert" : "") + (arriveeParLien ? " arrivee-carte" : "")} aria-live="polite">
              {arriveeParLien ? <Etincelles endroit="apercu" /> : null}
              <img src={carteChoisie.image} alt={carteChoisie.alt} loading="lazy" width="800" height="800" />
              <div className="apercu-message">
                {estCocasse ? <p><strong>{dehorsChoisi}</strong></p> : null}
                {pourAffiche ? <p className="pour">Pour {pourAffiche}</p> : null}
                <p>{messageAffiche ? messageAffiche : "Votre message apparaîtra ici…"}</p>
                {deAffiche ? <span className="de">— {deAffiche}</span> : null}
              </div>
              {estCocasse ? (
                <>
                  <button type="button" className="apercu-ouvrir" aria-expanded={apercuOuvert ? "true" : "false"} onClick={() => setApercuOuvert((v) => !v)}>
                    {apercuOuvert ? "Refermer la carte" : "Ouvrir la carte"}
                  </button>
                  <div className="apercu-dedans"><span className="apercu-dedans-texte">{dedansChoisi}</span></div>
                </>
              ) : null}
            </div>
            <div className="boutons">
              {/* LOT-CARTES-ENVOI-COURRIEL : Envoyer ma carte — désactivé tant
                  que l'envoi n'est pas branché, qu'un envoi est en cours,
                  ou que le courriel n'a pas l'air d'un courriel. Au clic :
                  poudre d'étincelles + petit rire de Gepeto. */}
              <button
                type="button"
                className="bouton-principal"
                disabled={envoiEtat !== "disponible" || envoiEnCours || !courrielValide}
                onClick={envoyerMaCarte}
              >
                {envoiEnCours ? "Envoi en cours…" : "Envoyer ma carte"}
              </button>
              <button type="button" className="bouton-principal" onClick={copierLien}>Copier le lien de ma carte</button>
              {/* VAGUE 1 (13 déc. 2026) : partage natif + courriel personnel,
                  toujours actifs — aucun serveur requis. */}
              <button type="button" className="bouton-principal" onClick={partagerCarte}>Partager ma carte</button>
              <a className="bouton bouton-principal" href={lienCourrielPersonnel()}>Envoyer avec mon courriel</a>
              <button type="button" className="bouton-doux" onClick={recommencer}>Recommencer</button>
              <Etincelles endroit="boutons" />
            </div>
            {/* Idée croisée APRÈS les boutons (LOT-CARTES-EPURATION, 24 nov. 2026) :
                rien entre l'aperçu et les gestes — la suggestion ne coupe plus le chemin. */}
            {carteChoisie.idee ? (
              <p className="idee-croisee">
                {carteChoisie.idee.texte} <Link to={carteChoisie.idee.lien}>{carteChoisie.idee.lienTexte}</Link>
              </p>
            ) : null}
            <p className="note" role="status">{avis}</p>
            {/* Plus d'URL brute affichée (correctif 26 nov. 2026) : l'adresse
                encodée (%C3%A9, %27, +) se coupait en plein mot et ne se
                lisait pas. Le lien reste derrière le bouton Copier, qui
                copie toujours l'adresse complète et valide ; la
                confirmation « Lien copié » s'affiche juste au-dessus.
                Collez-le dans un courriel, un texto ou Messenger : la
                personne verra votre carte. Si la copie automatique
                échoue, le message d'avis affiche l'adresse à copier à
                la main — c'est le seul endroit où elle apparaît. */}
          </div>
        </div>
      </section>

      <p>
        <Link to="/">← Retour à l'accueil</Link>
      </p>
    </main>
  );
}
