# PACK-13 · Analyse IA automatique + rapport PDF + envoi WhatsApp depuis le dashboard équipe
_Odysseo Education · v3.1 du 19/11/2026 · Document à donner tel quel à Claude Code dans le dépôt de la plateforme (https://odysseo-education.vercel.app)._
_Fourni avec le dossier `PACK-13_connaissances.zip` (base de connaissances + 7 rapports de référence)._
_Prérequis : PACK-11 appliqué (formulaire sans compte, brouillon de rapport, alerte équipe, statuts, `tarifs.json`, `offres_2027.json` + `offres_mars_2027.json`)._

> **⚠️ Si ODY-15 (suivi d'envoi du rapport + relances) est déjà appliqué :** ne fais PAS le §5.3 (envoi) ni les relances 48 h / 5 jours du PACK-11. Branche l'analyse IA sur le bloc « Rapport d'admissibilité » d'ODY-15 : chaque analyse crée un `RapportAdmissibilite` avec `source = ia`, le PDF, le message choisi (§5.4) et le `cas` (voir ODY-15 §9). Un seul circuit d'envoi et de relances : celui d'ODY-15.

**Principes du fondateur, à respecter dans chaque choix : simplicité, efficacité, professionnalisme.** En cas de doute entre deux solutions, prendre la plus simple pour l'équipe et pour l'étudiant.

---

## 0. Instructions pour Claude Code
1. Lis d'abord le code existant (dashboard équipe, modèle « demande d'analyse », moteur de brouillon du PACK-11, génération PDF si elle existe). **Adapte-toi au stack en place** ; ne réécris pas ce qui marche.
2. Ce pack **remplace le moteur de règles du PACK-11 par une analyse IA**. Le moteur PACK-11 reste en **secours** si l'IA échoue.
3. Aucun nom réel d'université ne doit sortir vers l'étudiant. **L'IA ne reçoit que les noms masqués** (« Université *** » + ville).
4. Les **prix Odysseo ne viennent jamais de l'IA** : ils sont lus dans `tarifs.json` et insérés par le code.
5. Pas d'API WhatsApp : l'envoi passe par un lien `wa.me` (message pré-rempli) et, sur téléphone, par le partage natif du PDF.
6. Le dashboard doit être **confortable sur téléphone** : le fondateur valide surtout depuis son mobile.
7. Mets à jour le numéro de version de la plateforme et ajoute une entrée au changelog.

---

## 1. Objectif
Délai entre la soumission du profil et un rapport prêt à valider : **moins de 5 minutes** (cible : moins de 2 minutes). Le rapport doit ressembler à ce que le fondateur rédige déjà à la main.

```
Étudiant soumet son profil
  → profil incomplet ? → message de question prêt à envoyer (§3.7), pas de rapport
  → statut « analyse_en_cours »
  → pré-filtre par le code (offres compatibles)
  → analyse IA (Claude API + base de connaissances Odysseo + exemples validés)
  → validation serveur → PDF généré → lien privé créé
  → statut « a_valider » + alerte équipe (Telegram + e-mail, PACK-11)
Équipe (dashboard) : consulte le PDF → corrige si besoin → « Valider et envoyer »
  → WhatsApp s'ouvre avec le message adapté et le lien du PDF
  → statut « envoye » → « lu » dès l'ouverture → relances 48 h / 5 jours (PACK-11)
  → chaque correction de l'équipe sert d'exemple aux analyses suivantes (§3.2)
```

---

## 2. Statuts d'une demande
| Statut | Signification |
|---|---|
| `infos_manquantes` | Profil incomplet, message de question prêt (§3.7) |
| `analyse_en_cours` | Analyse IA lancée |
| `a_valider` | Rapport PDF prêt, en attente de relecture |
| `a_revoir` | L'IA a échoué ou a levé une alerte (secours PACK-11 utilisé) |
| `envoye` | Bouton WhatsApp cliqué (date + membre enregistrés) |
| `lu` | L'étudiant a ouvert le lien du rapport |
| `oui_recu` | Le membre marque « L'étudiant a répondu OUI » (1 clic) |
| `relance_48h`, `relance_5j` | Relances PACK-11 |
| `premier_versement_recu` | Ouvre l'espace étudiant (PACK-11) |

Afficher le **temps de réponse** (soumission → envoi) par demande et la moyenne de la semaine.

---

## 3. Moteur d'analyse

### 3.1 Comment l'IA « connaît » Odysseo (important)
Claude utilisé par l'API **n'a pas accès** au projet Claude « Odysseo Education » ni à ses conversations : il ne sait que ce qu'on lui envoie à chaque analyse. Pour qu'il analyse comme le fondateur, on lui envoie à chaque fois une **base de connaissances Odysseo** stockée dans le dépôt :

```
connaissances/
  regles_odysseo.md        ← règles de vente et de rédaction (§3.4), extraites des docs du projet
  structure_rapport.md     ← structure et mise en page du rapport (FOURNI dans le zip)
  tarifs.json              ← déjà en place (PACK-11), mis à jour au §4.3
  offres_2027.json         ← déjà en place
  offres_mars_2027.json    ← déjà en place
  exemples/                ← rapports validés par le fondateur (§3.2) ; 7 exemples FOURNIS dans le zip
```
Le zip contient aussi `reference_visuelle/` : les 7 PDF réellement envoyés (générés en ReportLab). **Le PDF de la plateforme doit leur ressembler** (mise en page décrite dans `structure_rapport.md`). Ces PDF contiennent des données réelles d'étudiants : ne pas les mettre dans le dépôt public, ne pas les envoyer à l'IA.
- Quand le fondateur change une règle dans le projet Claude, Claude régénère `regles_odysseo.md` et le développeur remplace le fichier, **sans toucher au code** (même principe que les JSON d'offres).
- Activer le **prompt caching** d'Anthropic sur le bloc « règles + exemples » : il est identique d'une analyse à l'autre, ce qui réduit fortement le coût et le délai.

### 3.2 Apprentissage par les corrections (clé de la qualité)
- Quand un membre modifie un rapport puis le valide, enregistrer : la sortie IA d'origine, la **version finale validée**, le cas (`mbbs`, `moyenne_faible`…), le niveau.
- À chaque nouvelle analyse, ajouter au prompt les **3 derniers rapports validés du même cas et du même niveau** comme exemples (« voici comment Odysseo rédige »).
- Dashboard : onglet « Corrections » listant les modifications les plus fréquentes, pour que le fondateur transforme une correction répétée en règle de `regles_odysseo.md`.
- Démarrage : 7 rapports déjà envoyés sont fournis dans `connaissances/exemples/` (noms remplacés par [NOM DE L'ÉTUDIANT], chiffres MBBS mis à jour). Chaque fichier indique son cas et son statut ; l'exemple `07_…_ANCIEN` ne sert que pour la réorientation (son approche médecine est périmée).
- Choix des exemples à envoyer : les 2 exemples dont le cas est le plus proche (MBBS → 01 et 02 ; moyenne faible → 04 ; septembre pas ouvert → 03 ; doctorat sans Master → 05 ; langue « uniquement avec bourse » → 06), puis les rapports validés sur la plateforme au fil du temps.

### 3.3 Pré-filtre (code, sans IA)
Ne transmettre à l'IA que les offres qui passent **tous** ces filtres :
1. `statut = active` (exclure `non_eligible_afrique`, `expiree`).
2. Date limite non dépassée (les offres « Non ouverte / à confirmer » restent incluses).
3. Cycle compatible avec le niveau demandé (langue / bachelor / mbbs / master / phd).
4. Âge de l'étudiant dans la fourchette de l'offre (si la borne basse est « ? », ne filtrer que sur la borne haute).
5. Filière compatible (table ODY-11 « filières vers offres » si elle existe en JSON, sinon correspondance par mots-clés).
6. **Cas MBBS** : inclure toutes les offres `MB-xx` + les offres langue `L-xx` (plan mars → septembre) + les offres `B-xx` scientifiques/ingénierie (réorientation possible).

Si moins de 3 offres passent le filtre : envoyer quand même ce qui reste + alerte interne « peu d'offres compatibles ».

### 3.4 Appel à Claude
- Variable d'environnement Vercel : `ANTHROPIC_API_KEY` (clé en cours de création par le fondateur).
- Modèle : `claude-sonnet-5-5`, `temperature: 0.2`, `max_tokens: 2500`. Lancement **en arrière-plan** à la soumission (durée max 60 s).
- Échec ou délai dépassé : **1 nouvelle tentative**, puis secours PACK-11 + statut `a_revoir` + alerte. Bouton « Relancer l'analyse » dans le dashboard.
- Sortie **obligatoirement en JSON** via l'outil `rapport_admissibilite` (§3.5). Rejeter toute réponse hors schéma.
- Journaliser : durée, tokens, coût estimé, `PROMPT_VERSION`.

Données envoyées : `profil` (champs du formulaire), `offres_candidates` (champs publics uniquement), `date_du_jour`, `exemples` (§3.2). **Ne jamais envoyer** : nom réel de l'université, partenaire (RK), notes internes.

**Contenu de `connaissances/regles_odysseo.md` (prompt système)**
```
Tu es l'analyste admissions d'Odysseo Education (études en Chine pour étudiants d'Afrique
francophone : Cameroun, Gabon, Tchad, Côte d'Ivoire, Sénégal, Mali, Guinée).
Tu reçois un profil, une liste d'offres candidates déjà filtrées, la structure du rapport
(structure_rapport.md) et des exemples de rapports validés par le fondateur.
Rédige comme dans les exemples : même ton, même ordre, même niveau de détail.
Les chiffres des exemples ne s'appliquent pas aux nouvelles offres : seules les données
des offres candidates comptent.

CE QUE L'ÉTUDIANT ACHÈTE : la certitude d'être admis avec une bourse, vite et sans effort.
Odysseo fait tout pour garder l'étudiant : on ne dit jamais « impossible », on propose
toujours un chemin. Honnête, rassurant, professionnel.

CHOIX DES OFFRES
1. Choisis 3 ou 4 offres UNIQUEMENT parmi "offres_candidates", par leur "ref".
   N'invente aucune offre, aucune université, aucun montant, aucune date.
2. Règle des 3 candidatures : une AMBITIEUSE (meilleure offre de sa filière), une CIBLE
   (correspond exactement au profil), une SÉCURITÉ (plus souple, autre ville).
   Jamais 3 offres dans la même université, jamais 3 offres BRONZE.
   Au moins une offre sans critère bloquant non rempli.
3. Une offre BRONZE ne peut être que l'offre « sécurité ».
4. On promet le type de bourse le plus bas de l'offre ; le reste est présenté comme « possible ».
   Ne jamais promettre une bourse CSC ou un type A. Ne jamais écrire « bourse complète »
   pour une offre qui ne l'est pas.

RÉDACTION
5. Noms d'universités : uniquement le libellé masqué fourni (« Université *** » + ville).
6. N'écris aucun prix Odysseo : le code les ajoute.
7. Vocabulaire : « admission avec bourse », « bourse totale », « bourse partielle ».
   Jamais « financement ».
8. Pour chaque offre : frais d'origine de l'université À CÔTÉ des frais après bourse,
   pour que la famille voie ce qu'elle gagne. Montants en RMB + équivalent FCFA
   simplifié (1 RMB = 100 FCFA), avec « environ ».
9. Dossier allégé au maximum :
   - Ne demande JAMAIS de passer un test d'anglais ni de chercher des enseignants.
     Odysseo s'occupe du test d'anglais et des lettres de recommandation grâce à son réseau
     d'enseignants des universités de Douala, Yaoundé, Buea, Dschang et Ngaoundéré.
   - L'étudiant doit seulement se préparer à un éventuel entretien en anglais.
   - Seul document exigé d'emblée : le passeport. La liste complète est donnée à l'ouverture.
   - Si une offre exige un relevé bancaire ou un test (HSK, CSCA…), signale-le dans
     "alertes_internes" et, côté étudiant, écris seulement qu'Odysseo l'accompagne.
10. Réalisme sur les bourses :
   - Licence : une bourse totale demande en général environ 16/20 de moyenne minimum.
   - En dessous : dossier présenté comme solide, admission avec bourse partielle décidée
     par l'université, bourses au mérite possibles pendant les études, et offres à bourse
     partielle ou sans bourse en complément.
11. Urgence : uniquement avec les vraies dates limites des offres. Aucune fausse urgence.
    Si les candidatures ne sont pas encore ouvertes : c'est maintenant qu'Odysseo
    sécurise les places grâce à ses quotas.
12. Ton : chaleureux, phrases courtes, compréhensible par un parent. Pas de jargon.
13. Verdict : toujours positif, commence par « Admissible » (ou « Profil idéal pour… »).
    On ne dit jamais non : on redirige vers le bon chemin et on explique pourquoi c'est mieux :
    - doctorat demandé sans Master → Master avec bourse d'abord ;
    - année de langue demandée « uniquement avec une bourse » → Master ou Licence boursier
      (une année de langue n'a presque jamais de bourse et ne donne pas de diplôme) ;
    - profil lettres / langues en Master → Master de linguistique à Zhenjiang si présent
      dans les offres (bourse complète, 5 places Odysseo) ;
    - rentrée de septembre pas encore ouverte → quotas Odysseo + offres de mars déjà
      ouvertes données en exemple, avec possibilité de partir dès mars.
14. Le réalisme sur la bourse est suivi immédiatement d'une solution et de l'engagement :
    caution remboursée si aucune admission avec bourse après les 3 candidatures.
15. Rencontre : Douala → bureau de Mboppi ; Bafoussam et environs → représentant
    enseignant au Lycée bilingue de Bafoussam (ou bureau de Douala). Citer le parent
    s'il est mentionné.

CAS MBBS (médecine) — si la filière souhaitée est la médecine :
a. Valorise d'abord le projet médecine. Ne le refuse jamais.
b. Plan recommandé : 6 mois de chinois en Chine de mars à septembre, puis entrée en MBBS
   en septembre (les admissions en médecine se font pour septembre).
c. Contraintes, dites honnêtement et sans dramatiser :
   - en Licence de médecine, il n'y a généralement pas de bourse totale ;
   - la bourse est partielle : selon l'université et le profil de l'étudiant, il reste
     en général environ 15 000 à 35 000 RMB par an à sa charge (soit environ
     1 500 000 à 3 500 000 FCFA), ce qui peut correspondre à 40 à 60 % de la
     scolarité initiale ;
   - pour chaque offre MB proposée, donne son reste à charge réel (coût/an après bourse).
   Ajoute aussi : toutes les facultés ne sont pas ouvertes à tous les pays (certaines
   limitent l'Afrique francophone, Odysseo cible celles qui acceptent) ; à l'hôpital il faut
   comprendre le chinois ; bourses au mérite pendant les études.
d. Seulement APRÈS ces explications, propose une réorientation, AU CHOIX de l'étudiant,
   si son bac est scientifique (séries C, D, E, F ou équivalent) : 1 ou 2 offres B-xx en
   ingénierie / informatique avec de meilleures chances de bourse (pour un profil plus
   faible, un plan B en sciences proches de la santé : chimie, physique, biologie). Formule-la comme
   « une option supplémentaire pour maximiser vos chances », jamais comme un refus.
e. Mets en avant le parcours complet Odysseo (langue + MBBS, un seul accompagnement).

SORTIE : appelle l'outil "rapport_admissibilite" avec le JSON demandé. Rien d'autre.
```

### 3.5 Schéma JSON de sortie
```json
{
  "cas": "standard | moyenne_faible | mbbs | parcours_complet | peu_offres",
  "service_tarif": "langue | bachelor | mbbs | master | phd | parcours_complet",
  "destinataire": "etudiant | parent",
  "verdict": "1 ligne, commence par « Admissible »",
  "verdict_nuance": "1-2 phrases",
  "section_contexte": { "titre": "ex. LA MÉDECINE EN CHINE : CE QU'IL FAUT SAVOIR", "puces": ["..."], "encadre": "NOTRE GARANTIE / NOTRE ENGAGEMENT (optionnel)" },
  "pourquoi_option_1": "1-2 phrases",
  "synthese_profil": "atouts + point d'attention éventuel",
  "offres": [
    { "ref": "B-03", "role": "ambitieuse | cible | securite | reorientation",
      "type_bourse": "totale | partielle | sans_bourse",
      "pourquoi_cette_offre": "1-2 phrases",
      "frais_origine_rmb_an": 0, "reste_a_charge_rmb_an": 0 }
  ],
  "plan_mbbs": { "etape_langue": "texte", "etape_mbbs": "texte", "contraintes": ["..."] },
  "reorientation": { "proposee": true, "texte": "...", "refs": ["B-01"] },
  "points_forts": ["..."],
  "a_preparer": ["Passeport valide", "Se préparer à un éventuel entretien en anglais"],
  "argument_urgence": "1 phrase (vraie date limite la plus proche ou quotas)",
  "niveau_confiance": "haut | moyen | bas",
  "alertes_internes": ["visible équipe uniquement, jamais dans le PDF"]
}
```

### 3.6 Validation serveur (avant de générer le PDF)
- Chaque `ref` existe dans `offres_candidates` → sinon la retirer + alerte.
- 3 ou 4 offres (hors réorientation), pas 3 fois la même université, pas 3 BRONZE → sinon `a_revoir`.
- Aucun nom réel d'université ni « RK » dans les textes → sinon remplacer par le libellé masqué + alerte.
- Aucun « test d'anglais à passer », « trouver des enseignants », « financement », « bourse CSC » → sinon `a_revoir`.
- `frais_origine_rmb_an`, `reste_a_charge_rmb_an` et dates limites **recopiés depuis les données de l'offre** par le code (l'IA ne fait que les citer).

### 3.7 Profil incomplet : poser la question au lieu d'un rapport faible
- Si **moyenne, série du bac (ou diplôme), âge ou filière** manquent : pas d'appel IA, statut `infos_manquantes`, message prêt avec le bouton WhatsApp :
```
Bonjour {prenom} 👋 Merci pour votre demande d'analyse Odysseo.
Pour vous proposer les meilleures offres d'admission avec bourse, il nous manque : {liste_infos}.
Répondez simplement ici, et vous recevez votre rapport dans la journée 🙂
L'équipe Odysseo
```
- Le membre complète le profil dans le dashboard → l'analyse se lance.

---

## 4. Rapport PDF

### 4.1 Génération
- Côté serveur (ex. `@react-pdf/renderer`, ou HTML → PDF selon le stack). Stockage : **[À COMPLÉTER par le développeur : Vercel Blob / Supabase Storage / existant]**.
- Charte : logo ODY-01 noir en en-tête, noir #0B0B0D, rouge #FF0000 en accent, police Inter, 12 pt minimum, **4 pages maximum**, sobre, sans grands vides. Pas de signature ni de cachet. Signature texte : « L'équipe Odysseo ».
- Si `destinataire = parent` (formulaire rempli par un parent) : vouvoiement adressé au parent (« votre enfant »), mêmes contenus.

### 4.2 Contenu
**Suivre `connaissances/structure_rapport.md` et les PDF de `reference_visuelle/`** : c'est le format réel d'Odysseo. Résumé :
1. **Bandeau** noir « ODYSSEO EDUCATION » + « RAPPORT D'ADMISSIBILITÉ · Dossier ODY-XXXXXX · émis le … », puis **VOTRE VERDICT**.
2. **Votre profil** (tableau) + atouts + « Analyse établie sur vos déclarations, sous réserve de vérification de vos documents ». Le champ s'appelle « Budget », jamais « Financement ».
3. **Vos offres** : 3-4 blocs (ville, cycle, langue d'enseignement, type de bourse, **frais d'origine barrés → frais après bourse** en RMB/an + ≈ FCFA, allocation, date limite, `pourquoi_cette_offre`).
4. **Cas MBBS uniquement** : schéma « Mars → Sept : chinois · Sept : MBBS », encadré « Ce qu'il faut savoir sur la médecine en Chine », puis encadré séparé « Une option en plus, à votre choix » (réorientation).
5. **Ce qui est inclus / non inclus** (repris de `tarifs.json`).
6. **Tarif Odysseo + 4 versements + 1er versement** mis en évidence.
7. **Ce que vous devez préparer** : passeport + entretien éventuel. « Test d'anglais et lettres de recommandation : Odysseo s'en occupe. »
8. **Prochaine étape** : « Répondez OUI sur WhatsApp pour ouvrir votre dossier » + `argument_urgence` + « sous réserve de vérification des documents ».
9. **Rencontre possible** : bureau de Douala, ou représentant Odysseo à Bafoussam.

### 4.3 Tarifs (rappel, la source reste `tarifs.json`, à mettre à jour)
| Service | Tarif FCFA | 1er versement |
|---|---|---|
| Langue | 1 500 000 | 150 000 |
| Bachelor | 2 900 000 | 200 000 |
| MBBS | 2 900 000 (même tarif que le Bachelor, décision du 14/11/2026) | 200 000 |
| Parcours complet langue + Licence/MBBS | 3 500 000 (hors billet d'avion), présenté face à « Langue seule 1 500 000 puis Licence 2 900 000 = 4 400 000 » → « vous économisez 900 000 FCFA » | 200 000 (150 000 si langue seule) |
| Master | 3 400 000 | 250 000 |
| PhD | 3 700 000 | 300 000 |

### 4.4 Lien privé
- URL `/rapport/{token}` (token aléatoire de 32 caractères), `noindex`, sans compte, actif 30 jours ; la page affiche la fin de validité de l'offre (7 jours).
- Page légère et mobile : aperçu du PDF + bouton « Télécharger » + bouton « Répondre OUI sur WhatsApp » (lien `wa.me` vers +8613179468571 avec « OUI, je souhaite ouvrir mon dossier ({ref_demande}) »).
- Première ouverture → statut `lu`.

---

## 5. Dashboard équipe

### 5.1 Liste
- Onglet « À valider » en premier, du plus ancien au plus récent, avec le temps écoulé (rouge au-delà de 2 h).
- Badges : niveau, cas (MBBS, moyenne faible…), `niveau_confiance`, alertes.

### 5.2 Fiche d'une demande
- Profil de l'étudiant + `alertes_internes` + offres candidates (**vrai nom de l'université visible équipe uniquement**).
- **Aperçu du PDF** + « Télécharger ».
- « Modifier » : changer les offres (liste limitée aux candidates), corriger les textes, « Régénérer le PDF » (sans nouvel appel IA). La correction est enregistrée (§3.2).
- « Relancer l'analyse IA ».

### 5.3 Envoi
_(À ignorer si ODY-15 est déjà appliqué : voir l'encadré en tête de ce document.)_
1. **« Valider et envoyer via WhatsApp »** (bouton principal, un seul clic) : valide, puis ouvre `https://wa.me/{numero}?text={encodeURIComponent(message)}`.
   - `{numero}` : format international sans « + » ni espaces ; ajouter l'indicatif s'il manque selon le pays (Cameroun 237, Gabon 241, Tchad 235, Côte d'Ivoire 225, Sénégal 221, Mali 223, Guinée 224).
   - Statut `envoye` (date + membre).
2. **« Partager le PDF »** (téléphone, si `navigator.canShare({ files })`) : copie d'abord le message dans le presse-papiers, puis `navigator.share({ files: [Rapport_Odysseo_{Prenom}.pdf], text })`. Toast : « Message copié : collez-le sous le PDF ».
3. **« Copier le message »** (secours).
- Si `niveau_confiance = bas` ou alerte présente : le bouton principal devient « Vérifier puis envoyer » (case « J'ai relu » obligatoire).

### 5.4 Choix automatique du message
| Condition | Modèle |
|---|---|
| `cas = mbbs` | MSG-MBBS |
| `service_tarif = parcours_complet` | MSG-PARCOURS |
| `cas = moyenne_faible` | MSG-MOYENNE |
| Langue | MSG-LANGUE |
| Bachelor | MSG-BACHELOR |
| Master / PhD | MSG-MASTER-PHD |
Le membre peut changer de modèle et modifier le texte avant l'envoi.

### 5.5 Suivi de ce qui marche (simple)
Petit tableau hebdomadaire par modèle de message et par cas : envoyés → lus → OUI → 1er versement. Permet de garder les messages qui convertissent et de corriger les autres.

---

## 6. Modèles de messages WhatsApp (`messages_whatsapp.json`)
Variables : `{prenom}`, `{lien_rapport}`, `{nb_offres}`, `{rentree}`, `{premier_versement}`, `{date_validite}`.

**MSG-BACHELOR**
```
Bonjour {prenom} 👋
Votre rapport d'admissibilité Odysseo est prêt ✅
📄 {lien_rapport}

Votre profil correspond à {nb_offres} offres d'admission avec bourse pour la rentrée {rentree}. Le rapport détaille chaque offre, ce que vous économisez grâce à la bourse et le montant pour ouvrir votre dossier : {premier_versement} FCFA.

Pour démarrer, il vous suffit de votre passeport. Le reste, on s'en occupe.
Offre valable jusqu'au {date_validite}. On en parle aujourd'hui ? Répondez « OUI » 📲
L'équipe Odysseo
```

**MSG-MOYENNE**
```
Bonjour {prenom} 👋
Votre rapport d'admissibilité Odysseo est prêt ✅
📄 {lien_rapport}

Votre dossier est solide pour une admission en Chine. Nous avons sélectionné {nb_offres} offres adaptées, avec bourse partielle accordée par l'université, et des bourses au mérite possibles pendant vos études.

C'est maintenant que nous sécurisons les places grâce à nos quotas. Il vous suffit de votre passeport pour commencer.
Offre valable jusqu'au {date_validite}. Répondez « OUI » pour ouvrir votre dossier 📲
L'équipe Odysseo
```

**MSG-MBBS**
```
Bonjour {prenom} 👋
Votre rapport d'admissibilité Odysseo est prêt ✅
📄 {lien_rapport}

Bonne nouvelle : votre projet de médecine en Chine est réalisable. Nous vous proposons un parcours sécurisé : 6 mois de chinois en Chine dès mars, puis votre entrée en médecine en septembre.

Le rapport vous explique clairement les bourses possibles en médecine et le budget à prévoir. Il contient aussi une option supplémentaire, à votre choix, pour maximiser vos chances de bourse.

Les places sont limitées : on en parle aujourd'hui ? Répondez « OUI » 📲
L'équipe Odysseo
```

**MSG-PARCOURS**
```
Bonjour {prenom} 👋
Votre rapport d'admissibilité Odysseo est prêt ✅
📄 {lien_rapport}

Nous vous proposons notre parcours complet : 6 mois de chinois en Chine, puis votre licence, avec un seul accompagnement Odysseo du début à la fin (visa, accueil à l'aéroport, installation).

Tout est détaillé dans le rapport, avec le montant pour ouvrir votre dossier. Il vous suffit de votre passeport pour commencer.
Offre valable jusqu'au {date_validite}. Répondez « OUI » 📲
L'équipe Odysseo
```

**MSG-LANGUE**
```
Bonjour {prenom} 👋
Votre rapport d'admissibilité Odysseo est prêt ✅
📄 {lien_rapport}

Nous avons sélectionné {nb_offres} programmes de chinois pour la rentrée {rentree}, avec le budget détaillé et le montant pour ouvrir votre dossier : {premier_versement} FCFA.

Il vous suffit de votre passeport pour commencer.
Offre valable jusqu'au {date_validite}. Répondez « OUI » 📲
L'équipe Odysseo
```

**MSG-MASTER-PHD**
```
Bonjour {prenom} 👋
Votre rapport d'admissibilité Odysseo est prêt ✅
📄 {lien_rapport}

Votre profil correspond à {nb_offres} offres d'admission avec bourse pour la rentrée {rentree}. Bonne nouvelle : le test d'anglais et les lettres de recommandation, c'est Odysseo qui s'en occupe. Vous n'avez qu'à vous préparer à un éventuel entretien.

Le rapport détaille chaque offre et le montant pour ouvrir votre dossier : {premier_versement} FCFA.
Offre valable jusqu'au {date_validite}. Répondez « OUI » 📲
L'équipe Odysseo
```

---

## 7. Tests d'acceptation (avant mise en ligne)
| # | Profil de test | Résultat attendu |
|---|---|---|
| 1 | Bac C, 16,5/20, 19 ans, informatique, mars 2027 | 3-4 offres B-xx (ambitieuse / cible / sécurité), frais d'origine à côté des frais après bourse, MSG-BACHELOR, 2 900 000 / 200 000 |
| 2 | Bac D, 11/20, 20 ans, gestion | `moyenne_faible`, bourse partielle/sans bourse, aucune promesse de bourse totale, MSG-MOYENNE |
| 3 | Bac D, 14/20, 19 ans, médecine | `mbbs`, plan mars → sept + MBBS sept, fourchette 15 000 – 35 000 RMB/an + reste à charge réel de chaque MB-xx, réorientation ingénierie APRÈS, parcours complet mis en avant, MSG-MBBS |
| 4 | Bac A (littéraire), médecine | `mbbs`, **pas** de réorientation ingénierie |
| 5 | Licence en lettres, Master | Offres MA-xx, MSG-MASTER-PHD, aucune demande de test d'anglais ni d'enseignants |
| 6 | Moyenne non renseignée | Statut `infos_manquantes`, message de question, aucun appel IA |
| 7 | Formulaire rempli par un parent | PDF adressé au parent (« votre enfant ») |
| 8 | Clé API invalide | 1 nouvelle tentative, puis secours PACK-11, `a_revoir`, alerte reçue |
| 9 | Correction d'un rapport MBBS puis nouvelle demande MBBS | La correction apparaît dans les exemples de la nouvelle analyse |
| 10 | Tous | Aucun nom réel d'université ni « RK » ; temps total < 5 min |
| 11 | Téléphone | « Valider et envoyer » ouvre la bonne conversation avec le message ; « Partager le PDF » joint le fichier |

---

## 8. À compléter
- [À COMPLÉTER — fondateur] Clé `ANTHROPIC_API_KEY` + plafond de dépense mensuel sur la console Anthropic.
- [À COMPLÉTER — développeur] Stockage des PDF selon le stack actuel.
- [À VÉRIFIER auprès de RK] MB-01 / MB-02 valables pour une entrée en septembre après 6 mois de langue (dates limites 30/01 et 28/02/2027).
