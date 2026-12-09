import { createFileRoute } from "@tanstack/react-router";

/* Panne pas panique — relais serveur des données ouvertes Hydro-Québec.
   Le flux public BIS/AIP v3_0 (pannes.hydroquebec.com) refuse les appels
   directs du navigateur (CORS, vérifié 9 déc. 2026) : ce relais le lit
   côté serveur, normalise, et sert un JSON simple à la page outil.
   Aucune donnée personnelle lue ni stockée. Cache 15 minutes, comme la
   source. En cas d'échec de la source : 502 propre, la page retombe sur
   ses dernières données gardées sur l'appareil, avec leur heure. */

const BASE = "https://pannes.hydroquebec.com/pannes/donnees/v3_0/";

// Causes documentées par Hydro-Québec (jeu « Pannes en cours et
// interruptions planifiées ») : seuls les codes publiés sont traduits ;
// tout autre code reste « non précisée », jamais inventé.
const CAUSES: Record<string, string> = {
  "11": "bris d'équipement",
  "12": "bris d'équipement",
  "13": "bris d'équipement",
  "14": "bris d'équipement",
  "15": "bris d'équipement",
  "58": "bris d'équipement",
  "70": "bris d'équipement",
  "72": "bris d'équipement",
  "73": "bris d'équipement",
  "74": "bris d'équipement",
  "79": "bris d'équipement",
};

type Item = {
  type: "panne" | "planifie";
  lieu?: string;
  codePostal?: string;
  clients: number;
  debut: string;
  retour: string;
  cause: string;
  lat: number | null;
  lon: number | null;
};

function coords(brut: unknown): { lat: number | null; lon: number | null } {
  if (typeof brut !== "string") return { lat: null, lon: null };
  const m = brut.match(/\[(-?[\d.]+),\s*(-?[\d.]+)\]/);
  if (!m) return { lat: null, lon: null };
  return { lon: Number(m[1]), lat: Number(m[2]) };
}

async function flux(versionNom: string, marqueursNom: string): Promise<unknown> {
  const rv = await fetch(BASE + versionNom, { cache: "no-store" });
  if (!rv.ok) throw new Error("version " + rv.status);
  const version = (await rv.text()).match(/\d{14}/)?.[0];
  if (!version) throw new Error("version illisible");
  const rm = await fetch(BASE + marqueursNom + version + ".json", {
    cache: "no-store",
  });
  if (!rm.ok) throw new Error("marqueurs " + rm.status);
  return rm.json();
}

function pannes(brut: unknown): Item[] {
  const arr =
    brut && typeof brut === "object" && Array.isArray((brut as { pannes?: unknown }).pannes)
      ? ((brut as { pannes: unknown[] }).pannes as unknown[][])
      : [];
  return arr.map((m) => ({
    type: "panne" as const,
    clients: Number(m[0]) || 0,
    debut: String(m[1] ?? ""),
    retour: String(m[2] ?? ""),
    cause: CAUSES[String(m[6] ?? "")] ?? "",
    ...coords(m[4]),
  }));
}

function planifiees(brut: unknown): Item[] {
  const arr = Array.isArray(brut) ? (brut as unknown[][]) : [];
  return arr.map((m) => ({
    type: "planifie" as const,
    clients: Number(m[0]) || 0,
    debut: String(m[6] ?? m[2] ?? ""),
    retour: String(m[7] ?? m[3] ?? ""),
    cause: "",
    ...coords(m[15]),
  }));
}

// Noms de lieux : le flux ne donne que des coordonnées. On résout les
// 40 plus gros secteurs par géocodage inverse OpenStreetMap (Nominatim,
// usage léger, cache mémoire du relais) ; le reste affiche honnêtement
// « Secteur non nommé » et la page peut compléter côté navigateur.
const cacheLieux = new Map<string, { lieu: string; codePostal: string }>();

async function nommerLieux(items: Item[]): Promise<Item[]> {
  const gros = [...items]
    .filter((i) => i.lat != null && i.lon != null)
    .sort((a, b) => b.clients - a.clients)
    .slice(0, 40);
  for (const i of gros) {
    const cle = `${i.lat!.toFixed(3)},${i.lon!.toFixed(3)}`;
    const connu = cacheLieux.get(cle);
    if (connu) {
      i.lieu = connu.lieu;
      i.codePostal = connu.codePostal;
      continue;
    }
    try {
      const r = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${i.lat}&lon=${i.lon}&zoom=10&accept-language=fr`,
        { headers: { "User-Agent": "hp-outils.com Panne pas panique" } },
      );
      if (!r.ok) continue;
      const j = (await r.json()) as { address?: Record<string, string> };
      const a = j.address ?? {};
      const lieu = a.city || a.town || a.village || a.municipality || a.county || "";
      const codePostal = (a.postcode ?? "").replace(/\s/g, "");
      if (lieu) {
        i.lieu = lieu;
        i.codePostal = codePostal;
        cacheLieux.set(cle, { lieu, codePostal });
      }
    } catch {
      // Nom non résolu : la page affiche « Secteur non nommé ».
    }
  }
  return items;
}

export const Route = createFileRoute("/api/public/pannes")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const [bis, aip] = await Promise.allSettled([
            flux("bisversion.json", "bismarkers"),
            flux("aipversion.json", "aipmarkers"),
          ]);
          if (bis.status !== "fulfilled" && aip.status !== "fulfilled") {
            return new Response(JSON.stringify({ erreur: "source" }), {
              status: 502,
              headers: { "Content-Type": "application/json" },
            });
          }
          const items = await nommerLieux([
            ...(bis.status === "fulfilled" ? pannes(bis.value) : []),
            ...(aip.status === "fulfilled" ? planifiees(aip.value) : []),
          ]);

          return new Response(
            JSON.stringify({ recu: Date.now(), items }),
            {
              headers: {
                "Content-Type": "application/json",
                "Cache-Control": "public, max-age=900",
              },
            },
          );
        } catch {
          return new Response(JSON.stringify({ erreur: "source" }), {
            status: 502,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
    },
  },
});
