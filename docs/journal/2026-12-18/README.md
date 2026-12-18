# 18 décembre 2026

## 1. Accès de l'app Claude limité à un seul dépôt

L'automatisation des commits passe par l'app GitHub de Claude. Principe du **moindre privilège** : accès accordé à
`webpulse-deploy-automation` uniquement (« Only select repositories »), pas à tout le compte.
La confirmation (sudo mode) est faite par le propriétaire du compte, jamais par l'outil.

![Accès limité à un dépôt](00-github-app-acces-limite.jpg)

## 2. Formulaire de contact Webpulse : « L'envoi n'a pas marché »

**Symptôme.** Le formulaire de devis du site `webpulse-studio.pages.dev` affiche une erreur à l'envoi.

![Formulaire rempli (numéro masqué)](01-formulaire-test.jpg)
![Message d'erreur](02-formulaire-erreur.jpg)

**Diagnostic.**
- Le site envoie les demandes en JSON à l'API AJAX de FormSubmit (`formsubmit.co/ajax/...`).
- Le script affiche l'erreur dès que la réponse n'a pas `success: true`.
- FormSubmit refuse les envois tant que l'adresse de destination n'a pas été **activée** (lien envoyé par e-mail).
- Le premier mail d'activation était arrivé en **spam** et son lien avait expiré.

**Correction.**
1. Nouvel envoi test → FormSubmit renvoie un mail d'activation.
2. Marquer le mail « non-spam », cliquer « ACTIVATE FORM ».
3. Refaire un envoi test : le message de succès doit s'afficher.

**Amélioration prévue.** Remplacer l'adresse e-mail en clair dans l'URL du formulaire par l'identifiant aléatoire
fourni par FormSubmit, pour que les robots ne puissent pas récupérer l'adresse dans le code de la page.

**Leçon.** Toujours tester un formulaire de bout en bout après la mise en ligne, et surveiller le dossier spam
pour les mails de service (activation, vérification).
