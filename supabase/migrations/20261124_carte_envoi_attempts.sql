-- LOT-CARTES-EN-TETE-ENVOI, 25 nov. 2026 (rebase ENVOI-90S du 24 nov.) —
-- frein anti-abus pour l'envoi de
-- cartes de souhaits par courriel.
--
-- Table des tentatives d'envoi d'une carte, même motif que
-- gift_code_attempts (12 nov. 2026), recovery_attempts et
-- newsletter_signup_attempts : hachage SHA-256 du courriel du
-- destinataire (jamais le courriel en clair), hachage de l'adresse IP
-- de l'expéditeur, horodatage. Limite appliquée dans le code
-- (src/utils/cartes.functions.ts, constantes nommées, tranchées par HP
-- le 24 nov. 2026) :
-- 5 cartes par courriel destinataire et par heure, 10 par IP et par
-- heure. Plafond TRANCHÉ par HP le 24 nov. 2026.
-- Réponse identique dans tous les cas (aucun oracle).
--
-- À appliquer en base live par Mélanie AVANT le code du lot, jamais après
-- (comme les migrations précédentes du lot sécurité). Sans cette table,
-- l'envoi refuse de partir (le bouton reste désactivé sur la page :
-- fail-closed, jamais présenté comme fonctionnel).
-- Idempotente : peut être relancée sans effet si déjà appliquée.
-- Ne supprime rien, n'ajoute qu'une table de journalisation.
-- Aucune adresse courriel en clair n'est conservée ici : le courriel du
-- destinataire ne transite que par la file d'envoi existante
-- (email_send_log / enqueue_email) et n'est jamais stocké par la page.

CREATE TABLE IF NOT EXISTS public.carte_envoi_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email_hash text NOT NULL,
  ip_hash text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_carte_envoi_attempts_email_time
  ON public.carte_envoi_attempts (email_hash, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_carte_envoi_attempts_ip_time
  ON public.carte_envoi_attempts (ip_hash, created_at DESC);

ALTER TABLE public.carte_envoi_attempts ENABLE ROW LEVEL SECURITY;
-- No policies: only service role (which bypasses RLS) reads/writes.
