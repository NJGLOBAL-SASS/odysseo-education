# ODY-14 — Kits partenaires : envoi WhatsApp depuis le dashboard équipe

> Document d'amélioration à donner tel quel à Claude Code, dans le dépôt de la plateforme Odysseo (odysseo-education.vercel.app).
> Les éléments entre `[À VÉRIFIER]` dépendent du code existant : Claude Code doit les confirmer en lisant le dépôt avant de coder.

---

## 1. Objectif

Aujourd'hui, chaque visuel est envoyé à la main à chaque partenaire. Il faut copier-coller le texte, puis demander au partenaire d'ajouter son lien, et beaucoup l'oublient ou laissent « votre lien ».

**Nouveau circuit :**
1. Le designer livre **un seul flyer**.
2. Dans le dashboard équipe, on crée un **kit** : le flyer et un texte modèle contenant des variables.
3. La plateforme génère automatiquement, pour chaque partenaire, son flyer avec **son QR code et son code incrustés**, et son texte avec **son lien déjà inséré**.
4. Depuis la liste des partenaires, un bouton **« Envoyer »** ouvre WhatsApp sur la conversation du partenaire, avec le message déjà rempli. On appuie sur Envoyer, et la plateforme marque le kit « envoyé ».

**Contraintes :**
- Pas d'API WhatsApp : on utilise uniquement les liens `wa.me`.
- Pas de nouvel onglet dans le dashboard partenaire.
- Le partenaire n'a pas besoin de se connecter pour récupérer son kit.

---

## 2. À vérifier dans le code avant de commencer

- `[À VÉRIFIER]` Le modèle **Partenaire** : nom ou prénom, numéro WhatsApp, code unique (format du type `JIRESS-797`), statut (actif ou en attente).
- `[À VÉRIFIER]` La route du lien partenaire (`/r/[code]`) : accepte-t-elle un paramètre `?src=` et l'enregistre-t-elle avec l'étudiant ou le prospect attribué ? **Si ce n'est pas le cas, l'ajouter** : on doit pouvoir savoir quel kit a amené quel prospect.
- `[À VÉRIFIER]` La base de données et le stockage de fichiers déjà utilisés (Supabase, Vercel Blob, autre) : réutiliser les mêmes, sans rien ajouter de nouveau.
- `[À VÉRIFIER]` Le système d'authentification du dashboard équipe : les nouveaux écrans doivent être protégés de la même façon.

---

## 3. Modèle de données

**Kit**
| Champ | Type | Note |
|---|---|---|
| id | uuid | |
| slug | texte unique | ex. `unipardjour-03`, généré depuis le titre |
| titre | texte | interne, ex. « Une université par jour #3 » |
| image_master_url | texte | le flyer d'origine du designer |
| qr_position | enum | `bas-droite` (défaut), `bas-gauche`, `bas-centre`, `haut-droite` |
| texte_modele | texte long | contient les variables (voir §4) |
| statut | enum | `brouillon`, `pret`, `archive` |
| cree_par, cree_le | | |

**KitEnvoi**
| Champ | Type | Note |
|---|---|---|
| kit_id, partenaire_id | | unique ensemble |
| envoye_le | date-heure | |
| envoye_par | membre équipe | |

**KitVue** (facultatif, mais utile) : kit_id, partenaire_id, type (`page_ouverte`, `image_telechargee`, `texte_copie`), date. Il permet de savoir qui a réellement récupéré son kit, pour ne relancer que les autres.

---

## 4. Variables du texte modèle

| Variable | Remplacée par |
|---|---|
| `{PRENOM}` | prénom du partenaire (sinon son nom) |
| `{LIEN}` | `https://odysseo-education.vercel.app/r/{CODE}?src=kit-{slug}` |
| `{CODE}` | code du partenaire |

Le message WhatsApp envoyé au partenaire n'est **pas** le texte modèle seul. Il est construit ainsi :

```
Salut {PRENOM} 👋 Nouveau kit Odysseo prêt à poster !

📥 Ton visuel (avec ton QR code) : {LIEN_KIT}

📝 Texte à copier-coller avec ton image :
———
{texte_modele avec {LIEN} remplacé}
———
Merci de garder le lien tel quel, c'est lui qui t'attribue tes étudiants 🙏
```

`{LIEN_KIT}` = `https://odysseo-education.vercel.app/kit/{slug}/{CODE}`

Si le message encodé dépasse environ 2 000 caractères, afficher un avertissement dans l'écran de création (les liens `wa.me` trop longs peuvent échouer sur certains téléphones).

---

## 5. Génération de l'image personnalisée (sans IA)

**Route :** `GET /api/kit/[slug]/[code]/image.jpg`

1. Charger le flyer d'origine.
2. Générer un QR code qui pointe vers `{LIEN}` du partenaire (bibliothèque `qrcode`, correction d'erreur niveau M, marge blanche incluse).
3. Construire un **badge** : un rectangle blanc aux coins arrondis contenant le QR et, en dessous, le texte `Code : {CODE}` (police de la charte, taille lisible sur téléphone).
   - Largeur du badge : **18 % de la largeur du flyer**, avec un minimum de 220 px.
   - Marge par rapport au bord : 3 % de la largeur.
4. Superposer le badge à la position `qr_position` (bibliothèque `sharp`).
5. Exporter en **JPEG qualité ~82**, largeur maximale 1080 px.
6. **Cache** : stocker le résultat dans le stockage existant au premier appel (chemin `kits/{slug}/{code}.jpg`) et le resservir ensuite. Ajouter des en-têtes de cache longs. Si le flyer d'origine est remplacé, vider les images générées de ce kit.

Partenaire inactif ou code inconnu : renvoyer 404.

**Aperçu WhatsApp (important) :** prévoir une deuxième variante, `og.jpg`, en 1200×630 (le flyer centré sur un fond aux couleurs de la charte) et de **moins de 300 Ko**. Sinon WhatsApp n'affiche pas toujours l'aperçu du lien.

---

## 6. Écrans du dashboard équipe

### 6.1 Liste des kits — `/equipe/kits`
- Tableau avec les colonnes titre, date, statut et compteur **« Envoyés X / Y partenaires actifs »**.
- Bouton **« + Nouveau kit »**.

### 6.2 Création ou modification d'un kit
- Zone de dépôt du flyer (JPG/PNG, 10 Mo maximum).
- Sélecteur de position du QR, avec **aperçu en direct** de l'image générée pour un partenaire exemple.
- Champ texte modèle avec des boutons d'insertion `{PRENOM}`, `{LIEN}`, `{CODE}`.
- Aperçu du message WhatsApp final pour un partenaire exemple, avec un compteur de caractères.
- Boutons « Enregistrer en brouillon » et « Marquer prêt ».

### 6.3 Envoi — `/equipe/kits/[slug]/envoyer`
- Liste des **partenaires actifs** : nom, numéro, statut (✓ envoyé le … / ○ pas envoyé), et éventuellement 👁 « kit ouvert » si KitVue existe.
- Filtres : « Pas encore envoyés » (filtre par défaut), « Tous », ainsi qu'une recherche par nom.
- Pour chaque ligne :
  - **« Envoyer »** ouvre `https://wa.me/{numero}?text={message encodé}` dans un nouvel onglet et crée le KitEnvoi.
  - **« Copier »** copie le message dans le presse-papier. C'est la solution de secours si WhatsApp ne s'ouvre pas.
  - « Annuler l'envoi » retire la coche, en cas d'erreur.
- **Numéros** : normaliser au format international sans `+`, sans espaces et sans `00` initial (ex. `237699123456`). Si le numéro est absent ou invalide, désactiver le bouton et afficher « numéro manquant ».
- Bouton **« Suivant non envoyé »**, pour enchaîner rapidement sur mobile.

---

## 7. Page publique du kit — `/kit/[slug]/[code]`

Cette page est sans connexion et pensée d'abord pour le téléphone.
- En-tête Odysseo (logo et couleurs de la charte).
- Le flyer personnalisé en grand.
- **« 📥 Télécharger l'image »**, qui déclenche un vrai téléchargement (`Content-Disposition: attachment`).
- **« 📋 Copier le texte »** : le texte modèle avec le lien déjà inséré.
- **« 📤 Partager »** : utilise Web Share API avec le fichier image et le texte (fonctionne sur Android et iPhone récents). Si le navigateur ne le permet pas, masquer ce bouton.
- Rappel discret : « Garde le lien dans ton texte, c'est lui qui t'attribue tes étudiants. »
- Balises `og:title`, `og:description` et `og:image` (variante `og.jpg`, URL absolue en https) pour l'aperçu dans WhatsApp.
- `noindex` : la page ne doit pas apparaître sur Google.
- Si KitVue est en place, enregistrer l'ouverture de la page, le téléchargement et la copie.

---

## 8. Consigne pour le designer (à lui transmettre)

> Sur chaque flyer destiné aux partenaires, laisse une **zone libre carrée d'environ 20 % de la largeur** dans le coin choisi (par défaut en bas à droite), sans texte ni élément important. La plateforme y posera automatiquement le QR code et le code du partenaire. Format conseillé : 1080×1350 (portrait) ou 1080×1080.

---

## 9. Hors périmètre (pour plus tard)

- API WhatsApp Business pour envoyer à tous en un seul clic. Cela demande qu'Odysseo soit une entreprise enregistrée et que les modèles de messages soient validés par Meta.
- Onglet « Mes kits » dans le dashboard partenaire.
- Kits vidéo : même principe, mais avec la vidéo sans incrustation et le lien uniquement dans le texte.

---

## 10. Critères de validation

- [ ] Je crée un kit avec un flyer, et l'aperçu montre le QR bien placé sans couvrir le contenu.
- [ ] En scannant le QR d'un partenaire test, on arrive sur `/r/{CODE}?src=kit-{slug}`, et un prospect créé par ce chemin est attribué au bon partenaire **et** au bon kit.
- [ ] Sur téléphone, « Envoyer » ouvre WhatsApp sur la bonne conversation avec le message complet et le lien intact.
- [ ] Dans WhatsApp, le lien du kit affiche l'aperçu du flyer.
- [ ] Sur la page du kit, le téléchargement de l'image fonctionne sur Android et sur iPhone.
- [ ] Le compteur « Envoyés X / Y » se met à jour, et le filtre « Pas encore envoyés » fonctionne.
- [ ] Un partenaire inactif ou un code inventé renvoie une 404.
- [ ] Envoyer le kit à 20 partenaires prend moins de 3 minutes au total.

**Mettre à jour le numéro de version de la plateforme et le journal des changements à la livraison.**
