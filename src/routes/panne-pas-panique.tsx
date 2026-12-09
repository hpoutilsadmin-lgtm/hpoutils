// ROUTE DE REDIRECTION — /panne-pas-panique → /outils-web/panne-pas-panique.html
// Même patron que /survie-72h : outil statique sous public/outils-web/,
// adresse courte partageable et SEO, fichier outil à UN seul endroit.
import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { createSeoHead } from "@/lib/seo";

export const Route = createFileRoute("/panne-pas-panique")({
  head: () =>
    createSeoHead({
      title: "Panne pas panique — pannes Hydro-Québec en direct | HP Outils",
      description:
        "Panne de courant au Québec ? Les pannes Hydro-Québec en cours près de chez vous, l'heure de retour estimée et quoi faire maintenant. Gratuit, sans compte, fonctionne hors ligne.",
      path: "/panne-pas-panique",
    }),
  component: Page,
});

function Page() {
  useEffect(() => {
    window.location.replace("/outils-web/panne-pas-panique.html");
  }, []);
  return (
    <section className="subpage-content">
      <div className="container">
        <p>Vous êtes redirigé vers Panne pas panique.</p>
        <p>
          <a href="/outils-web/panne-pas-panique.html">Ouvrir Panne pas panique</a>
        </p>
      </div>
    </section>
  );
}
