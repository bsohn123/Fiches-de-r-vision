# FichesBac — Guide de lancement

## Ce que contient ce dossier

```
fiches-bac/
├── index.html                                  → page d'accueil
├── css/style.css                               → style commun (identité "surligneur")
└── fiches/svt-cycles-de-milankovitch.html      → 1ère fiche + modèle pour les suivantes
```

## Étape 1 — Mettre le site en ligne (gratuit, 10 minutes)

**Option recommandée : GitHub Pages**
1. Crée un repo public sur GitHub (ex. `fiches-bac`)
2. Pousse ces fichiers dedans
3. Settings → Pages → Source : branche `main`, dossier `/ (root)`
4. Ton site est en ligne sur `https://tonpseudo.github.io/fiches-bac/`

**Option Vercel** : importe le repo sur vercel.com, déploiement automatique.

**Nom de domaine (optionnel mais recommandé pour le SEO)** : un `.fr` coûte
~7€/an chez OVH ou Gandi. C'est le seul coût du projet. Remplace
`VOTRE-DOMAINE.fr` dans les balises `canonical` et `og:` de chaque page.

## Étape 2 — Référencement (à faire une fois en ligne)

1. **Google Search Console** : ajoute ton site, soumets le sitemap
2. Crée un fichier `sitemap.xml` (demande-moi, je le génère quand tu auras
   plusieurs fiches)
3. Chaque fiche doit viser **une requête précise** que tape un lycéen :
   - "cycles de milankovitch fiche" ✓ (fait)
   - "1989 tournant fiche révision"
   - "mobilité sociale fiche SES terminale"
4. Titre de page = la requête + "fiche de révision" + "Terminale"

## Étape 3 — Rythme de production

- **Objectif : 2-3 fiches/semaine** → ~20 fiches au bout de 2 mois
- On les rédige ensemble : tu me donnes le chapitre, je sors la fiche au
  format du modèle, tu relis et publies
- Priorité aux chapitres avec le plus de recherches : grand oral, philo
  (notions), histoire (1989, guerre froide), SES (mobilité sociale)

## Étape 4 — Monétisation (pas avant ~3 mois / ~1000 visites/mois)

1. **Publicité** : AdSense d'abord (accessible), puis Ezoic dès 10 000
   visites/mois (paye 2-4× mieux)
2. **Produit payant** (à ~6 mois) : pack PDF "toutes les fiches" 8€ sur Gumroad,
   lien en bas de chaque fiche

## Calendrier réaliste

| Mois | Action | Revenus |
|------|--------|---------|
| 1-2  | 15-20 fiches, Search Console, domaine | 0€ |
| 3-4  | Le SEO commence à indexer, AdSense | 0-10€ |
| 5-6  | Pic de trafic (révisions du Bac mai-juin) | 20-80€ |
| 7+   | Pack PDF Gumroad + trafic récurrent | variable |

⚠️ Le trafic Bac est **saisonnier** : énorme de mars à juin, faible l'été.
Lancer maintenant (juin) = parfait pour être indexé avant la rentrée et
prêt pour le rush de l'an prochain.
