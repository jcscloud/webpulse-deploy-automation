# webpulse-deploy-automation

**English** · [Français](#-version-française)

One double-click deployment for the websites of **Webpulse**, my small studio building 3D showcase websites for local businesses.
The website itself lives in a private repository; this public repository shows **how it goes live, with no manual steps**.

## The problem

Every update used to be done by hand: zip the website folder, open Cloudflare, drag and drop the zip, wait, check.
It was slow, and nothing prevented publishing a missing image, a file that is too large or, on a demo site, a real client's phone number.

## The solution

```mermaid
flowchart LR
    A[Website edited<br/>in the local folder] --> B[deployer.bat<br/>double-click]
    B --> C{Checks<br/>verifier-site.js}
    C -- problem --> X[Release cancelled<br/>+ list of errors]
    C -- OK --> D[git commit + git push<br/>GitHub backup]
    D --> G[deploy.js<br/>wrangler pages deploy]
    G --> F[Website live<br/>on Cloudflare Pages]
```

1. **`deployer.bat`**: one double-click. It checks the website, shows the changed files, creates a dated commit, backs it up on GitHub, then publishes it on Cloudflare Pages.
2. **`scripts/verifier-site.js`**: quality gate before every release. The release is **blocked** if:
   - a link or an image is broken in an HTML page (`src`, `href`, `srcset`, `poster`);
   - a file exceeds the Cloudflare Pages limit (25 MB per file, 20,000 files);
   - a page contains a "forbidden word" (e.g. a real phone number on a demo site).
3. **`deploy.js`**: publishes the website with **Wrangler**, Cloudflare's command-line tool. Only the files that changed are uploaded.
4. **`installer.bat`**: run once. Installs Wrangler and connects the PC to the Cloudflare account.

## Results

| Before | After |
|---|---|
| Zip + drag and drop for every change | One double-click |
| No checks | Links, images, file sizes and sensitive data checked |
| No history | Every version is a Git commit, easy to roll back |
| Several minutes | Live in about 15 seconds |

Real example: the Webpulse website (≈ 500 files, 28 MB, three.js 3D scenes) is checked in under a second and goes live in about 15 seconds.

```text
▶ Vérification du site
  499 fichiers, 28.2 Mo au total
  Tout est bon, le site peut partir en ligne.

▶ Envoi sur Cloudflare Pages (projet « webpulse-studio », branche main)
✨ Success! Uploaded 212 files (287 already uploaded) (2.05 sec)
✨ Deployment complete!
✔ En ligne en 14 s : https://webpulse3d.com
```

## Usage

Requirements: Windows, [Git](https://git-scm.com), [Node.js](https://nodejs.org), a Cloudflare Pages project, and the website folder as a Git repository.

```cmd
git clone https://github.com/jcscloud/webpulse-deploy-automation.git
cd webpulse-deploy-automation
copy deploy.config.example.json deploy.config.json
installer.bat
```

Fill in `deploy.config.json`:

| Key | Purpose |
|---|---|
| `siteDir` | local website folder (a Git repository) |
| `projectName` | Cloudflare Pages project name |
| `branch` | production branch (`main`) |
| `siteUrl` | public website address |
| `maxFileMB` | maximum size of one file (25 for Cloudflare) |
| `motsInterdits` | texts that must never be published |

Then:

```cmd
deployer.bat                      :: check + commit + push + release
deployer.bat "New contact page"   :: same, with a commit message
npm run verifier                  :: checks only
npm run deploy                    :: release only, without GitHub
node deploy.js --essai            :: dry run: checks, sends nothing
```

`deploy.config.json` is excluded from Git (`.gitignore`): no personal path and no secret is published. The Cloudflare login is stored by Wrangler on the PC, never in this repository.

## Skills used

- **Git / GitHub**: repositories, commits, push, `.gitignore`
- **Continuous deployment**: Git + Cloudflare Pages (Wrangler CLI)
- **Windows scripting** (Batch) and **Node.js** (file system, HTML parsing, exit codes, child processes)
- Automated quality checks before going to production
- Debugging on a real machine (e.g. paths with spaces such as `C:\Program Files`)

## Author

**jcs-cloud** — Webpulse, 3D websites for local businesses.
Contact: [contact.webpulselocal@gmail.com](mailto:contact.webpulselocal@gmail.com) · [LinkedIn](https://www.linkedin.com/in/jeancharles-simeon-8a33361b2/) · MIT license.

---

## 🇫🇷 Version française

Mise en ligne en un double-clic des sites de **Webpulse**, mon agence de sites web 3D pour commerçants.
Le site lui-même reste dans un dépôt privé ; ce dépôt public montre **comment il part en ligne, sans aucune manipulation à la main**.

## Le problème

Au départ, chaque mise à jour se faisait à la main : compresser le dossier du site, ouvrir Cloudflare, glisser le zip, attendre, vérifier.
C'était lent, et rien n'empêchait de mettre en ligne une image manquante, un fichier trop lourd ou, sur un site d'exemple, le vrai numéro de téléphone d'un client.

## La solution

```mermaid
flowchart LR
    A[Modification du site<br/>dans le dossier local] --> B[deployer.bat<br/>double-clic]
    B --> C{Vérifications<br/>verifier-site.js}
    C -- problème --> X[Mise en ligne annulée<br/>+ liste des erreurs]
    C -- OK --> D[git commit + git push<br/>sauvegarde GitHub]
    D --> G[deploy.js<br/>wrangler pages deploy]
    G --> F[Site en ligne<br/>sur Cloudflare Pages]
```

1. **`deployer.bat`** : un double-clic suffit. Il vérifie le site, montre les fichiers modifiés, crée le commit avec la date, sauvegarde sur GitHub puis met le site en ligne sur Cloudflare Pages.
2. **`scripts/verifier-site.js`** : contrôle qualité avant chaque mise en ligne. La mise en ligne est **bloquée** si :
   - un lien ou une image est cassé dans une page HTML (`src`, `href`, `srcset`, `poster`) ;
   - un fichier dépasse la limite de Cloudflare Pages (25 Mo par fichier, 20 000 fichiers) ;
   - une page contient un « mot interdit » (ex. : vrai numéro de téléphone sur un site d'exemple).
3. **`deploy.js`** : met le site en ligne avec **Wrangler**, l'outil en ligne de commande de Cloudflare. Seuls les fichiers modifiés sont envoyés.
4. **`installer.bat`** : à lancer une fois. Installe Wrangler et connecte le PC au compte Cloudflare.

## Résultat

| Avant | Après |
|---|---|
| Zip + glisser-déposer à chaque modification | Un double-clic |
| Aucune vérification | Liens, images, poids et données sensibles contrôlés |
| Pas d'historique | Chaque version est un commit Git, retour arrière possible |
| Plusieurs minutes | En ligne en 15 secondes environ |

Exemple réel : le site Webpulse (≈ 500 fichiers, 28 Mo, scènes 3D three.js) est vérifié en moins d'une seconde et mis en ligne en 15 secondes environ (voir l'extrait plus haut).

## Utilisation

Prérequis : Windows, [Git](https://git-scm.com), [Node.js](https://nodejs.org), un projet Cloudflare Pages, et le dossier du site en dépôt Git.

```cmd
git clone https://github.com/jcscloud/webpulse-deploy-automation.git
cd webpulse-deploy-automation
copy deploy.config.example.json deploy.config.json
installer.bat
```

Remplir `deploy.config.json` :

| Clé | Rôle |
|---|---|
| `siteDir` | dossier local du site (dépôt Git) |
| `projectName` | nom du projet Cloudflare Pages |
| `branch` | branche de production (`main`) |
| `siteUrl` | adresse du site en ligne |
| `maxFileMB` | poids maximum d'un fichier (25 pour Cloudflare) |
| `motsInterdits` | textes qui ne doivent jamais être publiés |

Puis :

```cmd
deployer.bat                         :: vérifie + commit + push + mise en ligne
deployer.bat "Nouvelle page contact" :: idem, avec un message de commit
npm run verifier                     :: vérification seule
npm run deploy                       :: mise en ligne seule, sans GitHub
node deploy.js --essai               :: essai : vérifie sans rien envoyer
```

`deploy.config.json` est exclu de Git (`.gitignore`) : aucun chemin personnel ni secret n'est publié. La connexion à Cloudflare est gardée par Wrangler sur le PC, jamais dans ce dépôt.

## Compétences mises en œuvre

- **Git / GitHub** : dépôts, commits, push, `.gitignore`
- **Déploiement continu** : Git + Cloudflare Pages (Wrangler en ligne de commande)
- **Scripts Windows** (Batch) et **Node.js** (fichiers, analyse HTML, codes de sortie, processus enfants)
- Contrôle qualité automatisé avant mise en production
- Débogage sur une vraie machine (ex. : chemins avec espaces comme `C:\Program Files`)

## Auteur

**jcs-cloud** — Webpulse, sites web 3D pour commerçants.
Contact : [contact.webpulselocal@gmail.com](mailto:contact.webpulselocal@gmail.com) · [LinkedIn](https://www.linkedin.com/in/jeancharles-simeon-8a33361b2/) · Licence MIT.
