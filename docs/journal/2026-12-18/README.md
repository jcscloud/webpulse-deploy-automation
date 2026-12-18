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

## 3. Résultat : les demandes de devis arrivent directement par e-mail ✅

Après le clic sur « ACTIVATE FORM », FormSubmit confirme que le formulaire du site est actif :

![Formulaire activé](04-formulaire-active.jpg)

Envoi test depuis `webpulse-studio.pages.dev` : la demande (nom, téléphone, commerce, formule, message) arrive
**automatiquement** dans la boîte pro de Webpulse, sans serveur ni back-end à maintenir. Le numéro utilisé est fictif.

![Demande de devis reçue par e-mail](03-devis-recu-par-email.jpg)

**Chaîne complète :** visiteur → formulaire du site (Cloudflare Pages) → requête JSON vers l'API FormSubmit → e-mail
formaté dans la boîte de réception, en quelques secondes.

## 4. Même automatisation pour un site client : Vision-Métal

- Le formulaire et le chatbot de devis du site Vision-Métal envoient les demandes **directement à l'adresse du client**,
  séparément de Webpulse.
- Correctif : si l'envoi échoue, le site n'ouvre plus de force l'application mail du visiteur (cela affichait une page
  vide sur certains ordinateurs) ; il propose à la place un lien « envoyer par e-mail » et le numéro à appeler.
- Activation : un envoi test depuis le vrai site déclenche le mail d'activation, que le client valide une seule fois.
