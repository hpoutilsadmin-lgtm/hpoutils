import type { ComponentType } from 'react'

export interface TemplateEntry {
  component: ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  displayName?: string
  previewData?: Record<string, any>
  /** Fixed recipient — overrides caller-provided recipientEmail when set. */
  to?: string
}

/**
 * Template registry — maps template names to their React Email components.
 * Import and register new templates here after creating them in this directory.
 *
 * Example:
 *   import { template as welcomeTemplate } from './welcome'
 *   // then add to TEMPLATES: 'welcome': welcomeTemplate
 */
import { template as purchaseRecovery } from './purchase-recovery'
import { template as purchaseDelivery } from './purchase-delivery'
import { template as tomeDelivery } from './tome-delivery'
import { template as giftDelivery } from './gift-delivery'
import { template as passeursBienvenue } from './passeurs-bienvenue'
// Alerte interne jeu sur mesure payé (LOT-ALERTE-EXPRESS, 22 nov. 2026) :
// destinataire fixe hpoutils.admin@gmail.com, jamais l'acheteur.
import { template as customGameAlert } from './custom-game-alert'
// Double confirmation infolettre (§3.2 — lot sécurité 2, appliqué
// 12 nov. 2026, décision HP Q-S2-2 : OUI).
import { template as newsletterConfirmation } from './newsletter-confirmation'
// Envoi de carte de souhaits (LOT-CARTES-ENVOI-COURRIEL, 26 nov. 2026,
// rebase du 25 nov. sur 814b132e) :
// courriel au destinataire choisi par l'expéditeur, avec la carte.
import { template as carteSouhaits } from './carte-souhaits'

export const TEMPLATES: Record<string, TemplateEntry> = {
  'purchase-recovery': purchaseRecovery,
  'purchase-delivery': purchaseDelivery,
  'tome-delivery': tomeDelivery,
  'gift-delivery': giftDelivery,
  'passeurs-bienvenue': passeursBienvenue,
  'newsletter-confirmation': newsletterConfirmation,
  'custom-game-alert': customGameAlert,
  'carte-souhaits': carteSouhaits,
}
