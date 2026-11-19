# Odysseo — Page `/liens` (lien unique pour les bios)

> Document d'amélioration à donner à Claude Code dans le dépôt de la plateforme Odysseo.
> Plateforme : https://odysseo-education.vercel.app

## 1. Objectif

Créer une page `/liens` légère, pensée d'abord pour le mobile, qui rassemble tous les liens Odysseo. Cette URL unique remplace le lien dans les bios TikTok et Facebook, où un seul lien est cliquable sur TikTok.

URL finale : `https://odysseo-education.vercel.app/liens`

## 2. Instructions pour Claude Code (à lire en premier)

1. **Inspecte d'abord le dépôt** : framework (Next.js App Router / Pages Router / autre), système de style (Tailwind, CSS modules…), base de données existante (Supabase, Prisma…), composants et couleurs déjà utilisés. **Réutilise l'existant** : mêmes couleurs, police et logo que le reste de la plateforme. N'ajoute pas de nouvelle dépendance sans nécessité.
2. Ne modifie aucune page existante, sauf pour ajouter la route `/liens`.
3. Incrémente la version de la plateforme selon la convention du projet, et ajoute une entrée au changelog s'il en existe un.

## 3. Contenu de la page (de haut en bas)

**En-tête**
- Logo Odysseo (celui déjà présent dans le projet)
- Titre : `Odysseo Education`
- Sous-titre : `Étudier en Chine 🇨🇳 Bourses · Admission · Visa`

**Boutons** (pleine largeur, gros, faciles à toucher, dans cet ordre) :

| # | Libellé | Icône | Destination | ID de suivi |
|---|---------|-------|-------------|-------------|
| 1 | 🎓 Analyse de profil gratuite | — | `/` *(ou la route du formulaire d'analyse : à identifier dans le dépôt)* | `analyse` |
| 2 | 📢 Chaîne WhatsApp : bourses & infos | WhatsApp | `https://whatsapp.com/channel/0029Vb9Aike1CYoOiBhjgL0M` | `chaine` |
| 3 | 👥 Rejoindre le groupe Odysseo | WhatsApp | `https://chat.whatsapp.com/KiK1e7WXWhG98uE9hpCKaO` | `groupe` |
| 4 | 💬 Parler à un conseiller | WhatsApp | `https://wa.me/8613179468571?text=Bonjour%20Odysseo%2C%20je%20viens%20de%20votre%20page%20liens` | `conseiller` |
| 5 | 🤝 Devenir partenaire (gagnez des primes) | — | `[ROUTE_INSCRIPTION_PARTENAIRE]` *(à identifier dans le dépôt)* | `partenaire` |

- Bouton 1 = bouton principal : couleur d'accent de la marque, visuellement dominant.
- Boutons 2 à 4 = style WhatsApp (vert `#25D366` ou couleur de la marque avec l'icône WhatsApp).
- Liens externes : `target="_blank" rel="noopener noreferrer"`.

**Pied de page**
- Liens discrets vers Facebook `https://www.facebook.com/share/1EUkka21iQ/` et TikTok `https://www.tiktok.com/@odysseo.cn`
- `© Odysseo Education`

## 4. Suivi des clics

**Objectif** : savoir quel bouton est cliqué, et depuis quel réseau.

- La page lit un paramètre facultatif `?src=` (valeurs prévues : `tiktok`, `facebook`, `whatsapp`, `autre`). Par défaut : `direct`.
- À chaque clic sur un bouton, envoyer un événement `{ bouton: <ID de suivi>, src: <src>, date }`.
  - **S'il existe déjà une base de données** : créer une table/collection `link_clicks` (id, bouton, src, created_at) et une route API `POST /api/link-click`. Utiliser `navigator.sendBeacon` pour que l'enregistrement ne retarde pas l'ouverture du lien.
  - **Sinon** : utiliser Vercel Web Analytics avec des événements personnalisés (`track('link_click', { bouton, src })`).
- **Si un dashboard équipe existe** : y ajouter une petite carte « Page liens » avec le nombre de clics par bouton et par source, sur 7 jours et sur 30 jours.
- Ne collecter aucune donnée personnelle (pas d'IP stockée en clair).

**Liens à mettre dans les bios** :
- TikTok : `https://odysseo-education.vercel.app/liens?src=tiktok`
- Facebook : `https://odysseo-education.vercel.app/liens?src=facebook`

## 5. Exigences techniques

- Conçue pour le mobile d'abord (largeur de 360 px), contenu centré, largeur max ~480 px sur ordinateur.
- Chargement très rapide : pas d'image lourde, logo optimisé, page statique si possible.
- Métadonnées SEO et de partage :
  - `title` : `Odysseo Education — Liens`
  - `description` : `Étudier en Chine : bourses, admission, visa. Analyse de profil gratuite, chaîne et groupe WhatsApp.`
  - Image Open Graph : réutiliser celle de la plateforme si elle existe.
- Accessibilité : contraste suffisant, boutons d'au moins 48 px de haut, libellés lisibles sans les emojis (`aria-label`).
- Mode sombre : suivre le comportement du reste de la plateforme.

## 6. Critères de validation

- [ ] `/liens` s'affiche correctement sur mobile et sur ordinateur, avec la charte Odysseo.
- [ ] Les 5 boutons ouvrent la bonne destination ; les liens WhatsApp ouvrent l'application sur mobile.
- [ ] Le bouton « Parler à un conseiller » pré-remplit le message.
- [ ] Un clic est enregistré avec le bon `bouton` et le bon `src` (tester `?src=tiktok`).
- [ ] Le temps d'ouverture des liens n'est pas ralenti par le suivi.
- [ ] Aucune page existante n'est modifiée ; la version est incrémentée.

## 7. Éléments à compléter avant de lancer

- `[ROUTE_INSCRIPTION_PARTENAIRE]` : route de la page d'inscription partenaire (Claude Code peut la trouver dans le dépôt)
