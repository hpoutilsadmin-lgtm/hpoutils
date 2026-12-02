import { createHash } from "crypto";
import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { enqueueTransactionalEmail } from "@/lib/email/enqueue.server";

/* Envoi d'une carte de souhaits par courriel — LOT-CARTES-EN-TETE-ENVOI
   (25 nov. 2026, go HP ; rebase de LOT-CARTES-ENVOI-90S du 24 nov. sur
   la tête 99adb73c, SANS le lot Fêtes : 22 cartes, pas 34 — go HP en
   appel vocal : comme les cartes des années 90 —
   la personne choisit sa carte, écrit le courriel du destinataire,
   ajoute son petit mot, fait envoyer, et c'est tout. Pas de compte,
   pas de complication).
   REBASE 26 nov. 2026 (LOT-CARTES-ENVOI-COURRIEL, base 814b132e) : le
   lot Fêtes est désormais déposé dans la tête (34 cartes) — CARTES_ENVOI
   gagne les 12 fetes-* (dehors/dedans/image recopiés VERBATIM de la
   route à la tête), sinon l'envoi refuserait 12 cartes sur 34
   (« carte-inconnue »). La migration 20261124 n'est pas touchée.
   Pile réelle : file d'envoi existante (enqueueTransactionalEmail →
   RPC enqueue_email → file transactional_emails → expéditeur
   hpoutils <noreply@hp-outils.com>) ; garde anti-abus calquée sur
   l'infolettre (newsletter.functions.ts) et les codes cadeaux
   (gift_code_attempts) : table carte_envoi_attempts, hachages SHA-256
   seulement, jamais le courriel en clair. Le courriel du destinataire
   ne sert qu'à cet envoi : il transite par la file existante (journal
   email_send_log, comme pour les livraisons d'achat) et n'est jamais
   ajouté à une liste ni revendu.
   FAIL-CLOSED : sans la table carte_envoi_attempts (migration
   20261124_carte_envoi_attempts.sql, à appliquer par Mélanie AVANT le
   code), l'envoi refuse de partir et la page désactive le bouton.
   cocasse-1 = café (tête), PAS toilettes : la copie du worktree Fêtes
   portait encore l'ancien texte, corrigé ici au rebasage. */

// Plafond TRANCHÉ par HP le 24 nov. 2026 (constantes nommées) : 5 cartes
// par courriel destinataire et par heure, 10 par adresse IP et par heure.
// Même ordre de grandeur que l'infolettre (5 par courriel, 20 par IP).
const MAX_PAR_DESTINATAIRE_HEURE = 5;
const MAX_PAR_IP_HEURE = 10;
const FENETRE_MS = 60 * 60 * 1000;

/* Table de référence des cartes envoyables : id, nom affiché, image,
   chute (cocasses seulement). Les textes dehors/dedans sont recopiés
   VERBATIM de src/routes/cartes-de-souhaits.tsx — le test
   tests/test-lot-envoi-90s.py vérifie la dérive entre les deux fichiers
   (tout écart = échec). Ne jamais modifier un texte ici sans modifier
   la route aussi. */
export const CARTES_ENVOI: Record<
  string,
  { nom: string; image: string; dehors?: string; dedans?: string }
> = {
  "lys": { nom: "Fleur de lys", image: "/images/cartes-de-souhaits/01-lys.webp" },
  "gateau": { nom: "Gâteau d’anniversaire", image: "/images/cartes-de-souhaits/02-gateau-anniversaire.webp" },
  "sapin": { nom: "Sapin de Noël", image: "/images/cartes-de-souhaits/03-sapin-noel.webp" },
  "erable": { nom: "Feuille d’érable", image: "/images/cartes-de-souhaits/04-feuille-erable.webp" },
  "soleil": { nom: "Soleil levant", image: "/images/cartes-de-souhaits/05-soleil-levant.webp" },
  "tasses": { nom: "Deux tasses", image: "/images/cartes-de-souhaits/06-deux-tasses.webp" },
  "etoiles": { nom: "Bonne année", image: "/images/cartes-de-souhaits/07-bonne-annee.webp" },
  "ruban": { nom: "Ruban de fête", image: "/images/cartes-de-souhaits/08-medaille.webp" },
  "journee": { nom: "Bonne journée", image: "/images/cartes-de-souhaits/09-jardin.webp" },
  "fleur": { nom: "Fleur qui pousse", image: "/images/cartes-de-souhaits/10-pousse.webp" },
  "cocasse-1": { nom: "Carte cocasse", image: "/images/cartes-de-souhaits/cocasse-01-cafe.webp", dehors: "Je pensais à toi dernièrement…", dedans: "…en attendant que le café passe." },
  "cocasse-2": { nom: "Carte cocasse", image: "/images/cartes-de-souhaits/cocasse-02-chargeur.webp", dehors: "Tu me manques…", dedans: "comme mon chargeur quand mon téléphone est à 2 %." },
  "cocasse-3": { nom: "Carte cocasse", image: "/images/cartes-de-souhaits/cocasse-03-carnet.webp", dehors: "Je voulais te dire quelque chose de beau…", dedans: "mais je l'ai oublié en ouvrant la carte." },
  "cocasse-4": { nom: "Carte cocasse", image: "/images/cartes-de-souhaits/cocasse-04-tasse-endormi.webp", dehors: "Tu es la plus belle chose qui me soit arrivée…", dedans: "après le café du matin." },
  "cocasse-5": { nom: "Carte cocasse", image: "/images/cartes-de-souhaits/cocasse-05-pizza.webp", dehors: "Je t'aime plus que tout…", dedans: "sauf le dernier morceau de pizza. Bon, OK, je te le donne. Presque." },
  "cocasse-6": { nom: "Carte cocasse", image: "/images/cartes-de-souhaits/cocasse-06-frigo-gateau.webp", dehors: "J'ai pensé à toi toute la journée…", dedans: "surtout quand j'ai vu qu'il restait du gâteau." },
  "cocasse-7": { nom: "Carte cocasse", image: "/images/cartes-de-souhaits/cocasse-07-frigo-2h.webp", dehors: "Tu illumines ma vie…", dedans: "comme la lumière du frigo à 2 h du matin." },
  "cocasse-8": { nom: "Carte cocasse", image: "/images/cartes-de-souhaits/cocasse-08-douche.webp", dehors: "Je te trouve formidable…", dedans: "même quand tu chantes faux sous la douche." },
  "cocasse-9": { nom: "Carte cocasse", image: "/images/cartes-de-souhaits/cocasse-09-phrase-perdue.webp", dehors: "J'avais une belle phrase pour toi…", dedans: "je l'ai perdue entre le salon et la cuisine." },
  "cocasse-10": { nom: "Carte cocasse", image: "/images/cartes-de-souhaits/cocasse-10-lundi-nuage.webp", dehors: "Tu es mon rayon de soleil…", dedans: "sauf le lundi matin. Le lundi, t'es un nuage, pis c'est correct." },
  "cocasse-11": { nom: "Carte cocasse", image: "/images/cartes-de-souhaits/cocasse-11-chien-crayon.webp", dehors: "Je voulais t'écrire un mot doux…", dedans: "mais le chien a mangé mon crayon. Pis mon mot doux." },
  "cocasse-12": { nom: "Carte cocasse", image: "/images/cartes-de-souhaits/cocasse-12-theatre.webp", dehors: "Merci d'être dans ma vie…", dedans: "quelqu'un doit bien rire de mes blagues." },
  /* 26 nov. 2026 (rebase 814b132e) : 12 cocasses des Fêtes, recopiées
     VERBATIM de la route à la tête — mêmes textes, mêmes images. */
  "fetes-1": { nom: "Carte cocasse des Fêtes", image: "/images/cartes-de-souhaits/fetes-01-biscuits-mere-noel.webp", dehors: "Je te souhaite un Noël aussi doux que les biscuits de Mère Noël…", dedans: "mais ne le dis pas à Mère Noël : elle m'a pogné la main dans le pot. J'ai mangé ton biscuit." },
  "fetes-2": { nom: "Carte cocasse des Fêtes", image: "/images/cartes-de-souhaits/fetes-02-pere-noel-cheminee.webp", dehors: "Tu es le plus beau cadeau sous mon sapin…", dedans: "après le Père Noël, qui est resté pogné dans ma cheminée. On le sort à la Saint-Sylvestre." },
  "fetes-3": { nom: "Carte cocasse des Fêtes", image: "/images/cartes-de-souhaits/fetes-03-renne-nez-rouge.webp", dehors: "Tu illumines mes Fêtes…", dedans: "comme le nez du renne. Sauf que lui, il rougit juste quand il me voit en pyjama." },
  "fetes-4": { nom: "Carte cocasse des Fêtes", image: "/images/cartes-de-souhaits/fetes-04-culottes-sapin.webp", dehors: "Joyeux Noël ! Je t'ai préparé une belle surprise…", dedans: "je t'ai pogné les culottes à l'air devant le sapin. Joyeux Noël pareil !" },
  "fetes-5": { nom: "Carte cocasse des Fêtes", image: "/images/cartes-de-souhaits/fetes-05-liste-tannants.webp", dehors: "J'ai demandé au Père Noël de t'apporter quelque chose de beau…", dedans: "le lutin m'a dit que t'étais sur la liste des tannants. Ça tombe bien, moi aussi." },
  "fetes-6": { nom: "Carte cocasse des Fêtes", image: "/images/cartes-de-souhaits/fetes-06-dinde-reveillon.webp", dehors: "Tu es la plus belle chose de mon réveillon…", dedans: "après la dinde. Non, attends… avant la dinde. Bon, on partage." },
  "fetes-7": { nom: "Carte cocasse des Fêtes", image: "/images/cartes-de-souhaits/fetes-07-sapin-aiguilles.webp", dehors: "Notre amour est comme un sapin…", dedans: "il perd ses aiguilles partout dans le salon, pis on l'aime pareil." },
  "fetes-8": { nom: "Carte cocasse des Fêtes", image: "/images/cartes-de-souhaits/fetes-08-buche-noel.webp", dehors: "Je t'aime comme la bûche de Noël…", dedans: "je te mange un petit bout chaque fois que personne ne regarde." },
  "fetes-9": { nom: "Carte cocasse des Fêtes", image: "/images/cartes-de-souhaits/fetes-09-carottes-renne.webp", dehors: "Je t'ai gardé le plus beau cadeau…", dedans: "le renne a mangé les carottes, le Père Noël a bu le lait, pis il reste juste moi." },
  "fetes-10": { nom: "Carte cocasse des Fêtes", image: "/images/cartes-de-souhaits/fetes-10-mere-noel-traineau.webp", dehors: "Monte dans le traîneau, on part pour Noël…", dedans: "Mère Noël conduit, le Père Noël ronfle, pis le renne connaît le chemin par cœur." },
  "fetes-11": { nom: "Carte cocasse des Fêtes", image: "/images/cartes-de-souhaits/fetes-11-bas-noel.webp", dehors: "J'ai mis ton cadeau dans ton bas de Noël…", dedans: "il a passé dans le trou du talon. Il est rendu sous le divan." },
  "fetes-12": { nom: "Carte cocasse des Fêtes", image: "/images/cartes-de-souhaits/fetes-12-gui-minuit.webp", dehors: "À minuit, je t'embrasse sous le gui…", dedans: "sauf que le gui, c'est le sapin, pis minuit, c'est rendu 2 h du matin." },
};

const envoiSchema = z.object({
  courriel: z.string().trim().toLowerCase().email().max(254),
  carte: z.string().regex(/^[a-z0-9-]+$/).max(40),
  pour: z.string().trim().max(60).default(""),
  message: z.string().trim().max(400).default(""),
  de: z.string().trim().max(60).default(""),
});

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

// Origine de confiance locale, même motif que newsletter.functions.ts.
function getTrustedSiteOrigin(): string {
  const raw = process.env.SITE_URL?.trim();
  if (!raw) return "https://www.hp-outils.com";
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.origin;
    }
  } catch {
    console.warn("SITE_URL is invalid; using fallback site origin");
  }
  return "https://www.hp-outils.com";
}

function lienCarte(
  origin: string,
  carte: string,
  pour: string,
  message: string,
  de: string,
): string {
  const params = new URLSearchParams();
  params.set("carte", carte);
  if (pour) params.set("pour", pour);
  params.set("message", message);
  if (de) params.set("de", de);
  return origin + "/cartes-de-souhaits?" + params.toString();
}

/* La page appelle ceci à l'arrivée : si la garde n'est pas en place
   (migration non appliquée), le bouton Envoyer reste désactivé.
   LOT-NETTOYAGE-CARTES (111) : ce test ne prouve que la lecture — il ne
   dit rien de l'écriture, donc il ne promet plus rien au client
   (plus de bandeau « branché »). Jamais de bouton présenté comme
   fonctionnel quand l'envoi ne peut pas partir. */
export const etatEnvoiCartes = createServerFn({ method: "GET" }).handler(
  async () => {
    try {
      const { supabaseExternalAdmin } = await import(
        "@/integrations/supabase/external.server"
      );
      const { error } = await supabaseExternalAdmin
        .from("carte_envoi_attempts")
        .select("id", { count: "exact", head: true })
        .limit(1);
      if (error) {
        // LOT-NETTOYAGE-CARTES (111) : journaliser — sans ce log, un
        // test d'état en échec est invisible côté serveur.
        console.error("carte envoi: test d'état en échec", error);
        return { disponible: false as const };
      }
      return { disponible: true as const };
    } catch (erreur) {
      console.error("carte envoi: test d'état en échec", erreur);
      return { disponible: false as const };
    }
  },
);

export const envoyerCarte = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => envoiSchema.parse(data))
  .handler(async ({ data }) => {
    const carte = CARTES_ENVOI[data.carte];
    if (!carte) {
      return { ok: false as const, disponible: true as const, envoye: false as const, raison: "carte-inconnue" as const };
    }
    const { supabaseExternalAdmin } = await import(
      "@/integrations/supabase/external.server"
    );
    const ip =
      getRequestHeader("cf-connecting-ip") ??
      getRequestHeader("x-forwarded-for")?.split(",")[0]?.trim() ??
      "";
    const emailHash = hash(data.courriel);
    const ipHash = ip ? hash(ip) : null;
    const depuis = new Date(Date.now() - FENETRE_MS).toISOString();

    // Garde anti-abus (fail-closed : toute erreur de lecture = pas d'envoi).
    let emailCount = 0;
    let ipCount = 0;
    try {
      const [parCourriel, parIp] = await Promise.all([
        supabaseExternalAdmin
          .from("carte_envoi_attempts")
          .select("id", { count: "exact", head: true })
          .eq("email_hash", emailHash)
          .gte("created_at", depuis),
        ipHash
          ? supabaseExternalAdmin
              .from("carte_envoi_attempts")
              .select("id", { count: "exact", head: true })
              .eq("ip_hash", ipHash)
              .gte("created_at", depuis)
          : Promise.resolve({ count: 0 }),
      ]);
      // LOT-NETTOYAGE-CARTES (111) : une erreur PostgREST ne lève pas
      // d'exception — elle arrivait ici silencieuse, comptée 0, et
      // l'insertion échouait ensuite sans explication. Fail-closed
      // comme le promet le commentaire ci-dessus : toute erreur de
      // lecture refuse l'envoi, et elle est journalisée.
      if ("error" in parCourriel && parCourriel.error) {
        console.error("carte envoi: lecture des tentatives (courriel) en échec", parCourriel.error);
        return { ok: false as const, disponible: false as const, envoye: false as const, raison: "indisponible" as const };
      }
      if ("error" in parIp && parIp.error) {
        console.error("carte envoi: lecture des tentatives (IP) en échec", parIp.error);
        return { ok: false as const, disponible: false as const, envoye: false as const, raison: "indisponible" as const };
      }
      emailCount = parCourriel.count ?? 0;
      ipCount = parIp.count ?? 0;
    } catch (erreur) {
      console.error("carte envoi: lecture des tentatives en échec", erreur);
      return { ok: false as const, disponible: false as const, envoye: false as const, raison: "indisponible" as const };
    }
    if (emailCount >= MAX_PAR_DESTINATAIRE_HEURE || ipCount >= MAX_PAR_IP_HEURE) {
      return { ok: true as const, disponible: true as const, envoye: false as const, raison: "trop" as const };
    }

    const { error: insertError } = await supabaseExternalAdmin
      .from("carte_envoi_attempts")
      .insert({ email_hash: emailHash, ip_hash: ipHash });
    if (insertError) {
      // LOT-NETTOYAGE-CARTES (111) : journaliser — le 1er déc. 2026,
      // l'envoi a répondu « indisponible » en ligne sans laisser
      // aucune trace côté serveur.
      console.error("carte envoi: insertion de la tentative en échec", insertError);
      return { ok: false as const, disponible: false as const, envoye: false as const, raison: "indisponible" as const };
    }

    const origin = getTrustedSiteOrigin();
    const idempotencyKey =
      "carte-" +
      hash(
        [data.courriel, data.carte, data.message, data.de].join("|"),
      ).slice(0, 16);
    const queued = await enqueueTransactionalEmail({
      templateName: "carte-souhaits",
      recipientEmail: data.courriel,
      idempotencyKey,
      templateData: {
        carteNom: carte.nom,
        carteImage: origin + carte.image,
        dehors: carte.dehors ?? "",
        dedans: carte.dedans ?? "",
        pour: data.pour,
        message: data.message,
        de: data.de,
        lienCarte: lienCarte(origin, data.carte, data.pour, data.message, data.de),
        siteOrigin: origin,
      },
      logMetadata: { carte: data.carte },
    });
    if (!queued) {
      console.error("carte email not queued", data.carte);
      return { ok: true as const, disponible: true as const, envoye: false as const, raison: "echec" as const };
    }
    return { ok: true as const, disponible: true as const, envoye: true as const, raison: "" as const };
  });
