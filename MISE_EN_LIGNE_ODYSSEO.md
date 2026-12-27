# Mettre en ligne les améliorations d'Odysseo

Préparé le 27/12/2026. Contenu : lots 0 à 4, délai de réponse de 24 h.
**Respectez l'ordre : la base d'abord, le code ensuite.** Prévoyez un moment calme, sans envoi de dossier en cours.

## Étape 1 · Sauvegarder la base (vous)
1. Ouvrez le compte où la base **d'Odysseo** est hébergée. Attention : pas celle d'Audy.
2. Créez une sauvegarde (« backup », « snapshot » ou « branch » selon l'hébergeur).
3. Vérifiez qu'elle apparaît dans la liste, avec l'heure du jour.

Sans sauvegarde visible, arrêtez-vous ici.

## Étape 2 · Mettre la base à niveau (vous)
1. Dans le même compte, ouvrez l'éditeur SQL (« SQL Editor » ou « Query »).
2. Copiez **tout** le fichier `prisma/sql/odysseo_mise_en_ligne.sql` et lancez-le une fois.
3. Lisez la dernière ligne : la colonne `resultat` doit afficher **OK**.

| Vous voyez | Que faire |
|---|---|
| `OK` | Passez à l'étape 3 |
| `C'est la base d'Audy` ou `Ce n'est pas la base du site` | Mauvaise base. Rien n'a été modifié : ouvrez la bonne et recommencez |
| `lock timeout` | La base était occupée. Rien n'a été modifié : relancez une minute plus tard |
| `À VÉRIFIER` ou une autre erreur | Ne publiez pas. Copiez le message à Claude |

Le site actuel continue de fonctionner normalement après cette étape. Vous pouvez publier plus tard.

## Étape 3 · Publier le code (Claude, avec votre accord)
Écrivez : « La base affiche OK, publie Odysseo sur main ». La branche `claude/odysseo-lots-1-4-f95e97` est alors fusionnée dans `main`, et le site et le tableau de bord se mettent à jour après quelques minutes.

Ne réglez pas `EFFACEMENT_AUTO` : sans lui, rien n'est effacé automatiquement.

## Étape 4 · Contrôler en ligne
- [ ] L'accueil, « À propos » et « Contact » s'ouvrent, et le site annonce 24 h.
- [ ] Un dossier d'essai à votre nom est accepté et reçoit une référence comme ODY-1001.
- [ ] Il apparaît dans le tableau de bord, avec une tranche A, B ou C.
- [ ] L'alerte arrive à l'équipe, et l'e-mail de confirmation arrive au candidat.
- [ ] Un ancien dossier s'ouvre normalement.
- [ ] Un lien partenaire `/r/CODE` mène au formulaire.
- [ ] Dans Paramètres, les destinataires des alertes sont les bons.

## En cas de problème : revenir en arrière
Chez l'hébergeur du site (Vercel), ouvrez « Deployments », choisissez la version précédente, puis « Rollback ».
**Ne touchez pas à la base** : l'ancienne version fonctionne avec la base mise à niveau, et les dossiers reçus entre-temps sont conservés.
Ne restaurez la sauvegarde que si des données sont abîmées : elle effacerait les dossiers reçus depuis.

## Plus tard, sans urgence
- Import du catalogue des offres dans la base, après vérification des dates de mars 2027. En attendant, le site garde son catalogue actuel.
- Audy n'est pas concerné. Sa base demandera les scripts des lots 1 et 3 avant de recevoir ce code.

## Ce qui a été testé
Sur une base locale au schéma de la version en ligne, avec 200 dossiers fictifs :
- les données existantes sont identiques avant et après, et le script peut être relancé sans effet ;
- la base obtenue correspond exactement à ce que le nouveau code attend ;
- le script refuse une base contenant des dossiers d'Audy ;
- nouvelle version, retour à l'ancienne, puis nouvelle version : formulaire et tableau de bord fonctionnent à chaque fois.

Non testé : la vraie base, les vrais envois d'e-mails, WhatsApp et notifications.
