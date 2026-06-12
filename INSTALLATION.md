# FichesBac Premium — Guide d'installation

Ce guide couvre la mise en place complète du générateur IA payant.
Compte environ **1h30** la première fois. Chaque étape est à faire **une seule fois**.

⚠️ **Avant de commencer** : pour encaisser des abonnements en France, il te faut
un statut **auto-entrepreneur** (gratuit, sur autoentrepreneur.urssaf.fr,
~15 min). Stripe te demandera ton SIRET. Vérifie aussi que ton contrat
d'apprentissage n'interdit pas l'activité secondaire (rare, mais relis la
clause d'exclusivité si tu en as une).

---

## Étape 1 — Supabase (comptes utilisateurs + base de données)

1. Va sur supabase.com → crée un projet (plan gratuit, région `eu-west` ou autre région UE)
2. Dans **SQL Editor**, colle et exécute le contenu de `supabase-schema.sql`
3. Dans **Authentication → Providers**, vérifie que **Email** est activé
   (le mode "magic link" est inclus par défaut)
4. Dans **Authentication → URL Configuration**, mets l'URL de ton site
   (ex. `https://fiches-bac.vercel.app`) dans *Site URL* et dans
   *Redirect URLs* ajoute `https://fiches-bac.vercel.app/premium.html`
5. Note ces 3 valeurs (**Settings → API**) :
   - `Project URL`            → ce sera `SUPABASE_URL`
   - `anon public key`        → ce sera `SUPABASE_ANON_KEY` (publique, va dans premium.html)
   - `service_role key`       → ce sera `SUPABASE_SERVICE_ROLE_KEY`
     ⚠️ **secrète** : uniquement dans Vercel, jamais dans le code du site

## Étape 2 — Configurer premium.html

Ouvre `premium.html` et remplace en bas du fichier :
```js
var SUPABASE_URL = 'https://REMPLACER.supabase.co';      // → ton Project URL
var SUPABASE_ANON_KEY = 'REMPLACER_PAR_LA_CLE_ANON';     // → ta clé anon
```
(Ces deux valeurs sont conçues pour être publiques — la sécurité est assurée
par les politiques RLS de la base, pas par le secret de ces clés.)

## Étape 3 — Clé API Anthropic (le moteur IA)

1. console.anthropic.com → crée un compte → **API Keys** → nouvelle clé
2. Mets un petit crédit (5-10 $) et surtout **configure une limite de
   dépense mensuelle** (Settings → Limits) : c'est ton filet de sécurité
3. Coût réel : le générateur utilise Claude Haiku ≈ **1 centime par fiche**.
   Avec la limite de 20 fiches/jour/abonné, un abonné très actif te coûte
   ~6 €/mois maximum en théorie, ~0,50-1 € en pratique. À 2,99 €/mois tu es
   rentable dès l'usage normal ; surveille les premiers mois.

## Étape 4 — Stripe (paiements)

1. stripe.com → crée ton compte (SIRET demandé pour activer les paiements réels)
2. **Catalogue produits** → nouveau produit :
   - Nom : « FichesBac Premium »
   - Tarif : récurrent, 2,99 €/mois
   - Note le **Price ID** (commence par `price_…`) → ce sera `STRIPE_PRICE_ID`
3. **Développeurs → Clés API** : note la **clé secrète** (`sk_…`)
   → ce sera `STRIPE_SECRET_KEY`
4. Le webhook se configure à l'étape 6 (il faut d'abord l'URL du site)

💡 Stripe a un **mode test** complet (cartes fictives type 4242 4242 4242 4242).
Fais TOUT le parcours en mode test avant de passer en mode réel.

## Étape 5 — Déployer sur Vercel

1. Pousse tout le dossier sur GitHub
2. vercel.com → Import du repo → Deploy (Vercel détecte `api/` automatiquement)
3. **Settings → Environment Variables**, ajoute :

   | Nom | Valeur |
   |---|---|
   | `SUPABASE_URL` | ton Project URL |
   | `SUPABASE_SERVICE_ROLE_KEY` | ta clé service_role |
   | `ANTHROPIC_API_KEY` | ta clé Anthropic |
   | `STRIPE_SECRET_KEY` | ta clé secrète Stripe |
   | `STRIPE_PRICE_ID` | ton Price ID |
   | `STRIPE_WEBHOOK_SECRET` | (étape 6) |

4. Redéploie après avoir ajouté les variables

## Étape 6 — Webhook Stripe (active les abonnements automatiquement)

1. Stripe → **Développeurs → Webhooks** → Ajouter un endpoint
2. URL : `https://TON-SITE.vercel.app/api/stripe-webhook`
3. Événements à écouter :
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. Note le **Signing secret** (`whsec_…`) → ajoute-le dans Vercel comme
   `STRIPE_WEBHOOK_SECRET`, puis redéploie

## Étape 7 — Test de bout en bout (mode test Stripe)

1. Ouvre `/premium.html` → entre ton e-mail → clique sur le lien reçu
2. Clique sur « S'abonner » → paie avec la carte test `4242 4242 4242 4242`
   (date future, CVC quelconque)
3. Retour sur le site → recharge → le générateur doit être débloqué
4. Colle un cours, génère, imprime. Si tout marche : passe Stripe en mode réel.

## Obligations légales (ne saute pas cette partie)

- **Mentions légales** + **CGV** sur le site (obligatoires dès qu'on vend)
- **Droit de rétractation** : pour un service numérique consommé immédiatement,
  fais cocher une case « je demande l'exécution immédiate et renonce à mon
  droit de rétractation » au moment de l'achat (à ajouter dans Stripe Checkout :
  option « consentement » ou dans tes CGV)
- **Déclaration URSSAF** du chiffre d'affaires (mensuelle ou trimestrielle)
- RGPD : tu stockes des e-mails → ajoute une page « Confidentialité » simple

Je peux te rédiger les mentions légales, CGV et page confidentialité —
demande-les-moi quand le site est en ligne.

## Récap des coûts

| Poste | Coût |
|---|---|
| Vercel, Supabase, GitHub | 0 € (plans gratuits largement suffisants) |
| Domaine .fr (optionnel) | ~7 €/an |
| API Anthropic | ~1 centime/fiche générée |
| Stripe | 1,5 % + 0,25 € par paiement (≈ 0,29 € sur 2,99 €) |
| Statut auto-entrepreneur | 0 € à la création, ~12,3 % de cotisations sur le CA |

**Sur un abonné à 2,99 €/mois : ~2,30 € net pour toi** après Stripe,
cotisations et coût IA moyen.
