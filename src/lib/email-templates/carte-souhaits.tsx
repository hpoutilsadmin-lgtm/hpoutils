// Courriel d'envoi d'une carte de souhaits — LOT-CARTES-EN-TETE-ENVOI
// (25 nov. 2026, go HP ; rebase de LOT-CARTES-ENVOI-90S du 24 nov. sur
// la tête 99adb73c, SANS le lot Fêtes : 22 cartes, pas 34).
// Nouveau modèle à enregistrer dans src/lib/email-templates/registry.ts :
//   import { template as carteSouhaits } from './carte-souhaits'
//   'carte-souhaits': carteSouhaits,
//
// Le courriel montre la carte (image), le petit mot de l'expéditeur et un
// bouton « Voir ma carte » vers la page (même lien que le lien à copier :
// ?carte=&pour=&message=&de=). La chute des cocasses (dedans) est dans le
// courriel aussi : c'est la carte au complet qui arrive, pas un résumé.
// Le gabarit ne connaît que les données qu'on lui passe — les textes des
// cartes vivent dans src/routes/cartes-de-souhaits.tsx et dans
// src/utils/cartes.functions.ts (table CARTES_ENVOI, test de dérive dans
// tests/test-lot-envoi-90s.py).
import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Text,
} from '@react-email/components'
import type { TemplateEntry } from './registry'

const SITE_NAME = 'HP Outils'

interface CarteSouhaitsProps {
  carteNom?: string
  carteImage?: string
  dehors?: string
  dedans?: string
  pour?: string
  message?: string
  de?: string
  lienCarte?: string
  siteOrigin?: string
}

const CarteSouhaitsEmail = ({
  carteNom = 'Carte de souhaits',
  carteImage = '',
  dehors = '',
  dedans = '',
  pour = '',
  message = '',
  de = '',
  lienCarte = '',
  siteOrigin = '',
}: CarteSouhaitsProps) => (
  <Html lang="fr" dir="ltr">
    <Head />
    <Preview>
      Quelqu'un vous a envoyé une carte — {SITE_NAME}
    </Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Une carte pour vous</Heading>
        {pour ? (
          <Text style={text}>
            Pour <strong>{pour}</strong>,
          </Text>
        ) : null}
        {carteImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={carteImage} alt={carteNom} width="560" style={imageStyle} />
        ) : null}
        {dehors ? (
          <Text style={text}>
            <em>{dehors}</em>
          </Text>
        ) : null}
        {dedans ? (
          <Text style={text}>
            <em>{dedans}</em>
          </Text>
        ) : null}
        {message ? <Text style={messageStyle}>«&nbsp;{message}&nbsp;»</Text> : null}
        {de ? <Text style={text}>— {de}</Text> : null}
        {lienCarte ? (
          <Text style={text}>
            <a href={lienCarte} style={buttonStyle}>
              Voir ma carte
            </a>
          </Text>
        ) : null}
        <Text style={text}>
          Cette carte vient de {SITE_NAME} — des outils pour la vraie vie.
          Comme dans les années 90 : un petit mot qui fait du bien, sans
          compte, sans complication.
        </Text>
        <Text style={footer}>
          — La direction humaine {SITE_NAME}
          {siteOrigin ? ` — ${siteOrigin}` : ''}
        </Text>
      </Container>
    </Body>
  </Html>
)

export const template = {
  component: CarteSouhaitsEmail,
  subject: (data: Record<string, any>) =>
    data?.de
      ? `Une carte pour vous, de la part de ${data.de} — ${SITE_NAME}`
      : `Une carte de souhaits pour vous — ${SITE_NAME}`,
  displayName: 'Envoi de carte de souhaits',
  previewData: {
    carteNom: 'Carte cocasse',
    carteImage: 'https://www.hp-outils.com/images/cartes-de-souhaits/cocasse-01-cafe.webp',
    dehors: 'Je pensais à toi dernièrement…',
    dedans: '…en attendant que le café passe.',
    pour: 'Marie',
    message: 'Je voulais te dire que je pense à toi aujourd’hui. Bonne journée.',
    de: 'Ton ami',
    lienCarte:
      'https://www.hp-outils.com/cartes-de-souhaits?carte=cocasse-1&pour=Marie&message=Je%20voulais%20te%20dire%20que%20je%20pense%20%C3%A0%20toi%20aujourd%27hui.%20Bonne%20journ%C3%A9e.&de=Ton%20ami',
    siteOrigin: 'https://www.hp-outils.com',
  },
} satisfies TemplateEntry

const main = { backgroundColor: '#FAF3E4', fontFamily: 'Georgia, serif' }
const container = { padding: '24px 28px', maxWidth: 560 }
const h1 = { fontSize: '24px', fontWeight: 'bold', color: '#8A5A2B', margin: '0 0 16px' }
const text = { fontSize: '15px', color: '#2B2118', lineHeight: '1.6', margin: '0 0 16px' }
const messageStyle = {
  fontSize: '17px',
  fontStyle: 'italic' as const,
  color: '#2B2118',
  lineHeight: '1.6',
  margin: '0 0 16px',
}
const imageStyle = {
  display: 'block' as const,
  width: '100%',
  maxWidth: 560,
  height: 'auto',
  borderRadius: '12px',
  margin: '0 0 16px',
}
const buttonStyle = {
  display: 'inline-block' as const,
  backgroundColor: '#C0392B',
  color: '#ffffff',
  fontSize: '16px',
  fontWeight: 'bold' as const,
  padding: '12px 24px',
  borderRadius: '10px',
  textDecoration: 'none',
}
const footer = { fontSize: '12px', color: '#5A4632', margin: '24px 0 0' }
