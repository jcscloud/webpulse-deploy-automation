// Met le site en ligne sur Cloudflare Pages avec Wrangler (appelé par deployer.bat, ou seul : npm run deploy).
//   1. vérifie le site (scripts/verifier-site.js) : rien ne part s'il y a une erreur
//   2. lance `wrangler pages deploy` (n'envoie que les fichiers qui ont changé)
// Première fois : installer.bat (npm install + connexion au compte Cloudflare).
// Option : --essai = vérifie sans rien envoyer.
const { spawnSync } = require('child_process');
const path = require('path');
const { lireConfig } = require('./scripts/config');

const cfg = lireConfig();
const etape = t => console.log(`\n\x1b[36m▶ ${t}\x1b[0m`);
// node est lancé directement : son chemin peut contenir des espaces (C:\Program Files)
const lancer = (cmd, args) => spawnSync(cmd, args, { stdio: 'inherit' });

etape('Vérification du site');
const v = lancer(process.execPath, [path.join(__dirname, 'scripts', 'verifier-site.js'), ...process.argv.slice(2)]);
if (v.status !== 0) process.exit(1);

if (process.argv.includes('--essai')) { console.log('Mode essai : rien n\'a été envoyé.'); process.exit(0); }

etape(`Envoi sur Cloudflare Pages (projet « ${cfg.projectName} », branche ${cfg.branch})`);
const debut = Date.now();
const cmd = `npx wrangler pages deploy "${cfg.siteDir}" --project-name=${cfg.projectName} --branch=${cfg.branch} --commit-dirty=true`;
const d = spawnSync(cmd, { stdio: 'inherit', shell: true });
if (d.status !== 0) {
  console.log('\n\x1b[31mÉchec de l\'envoi. As-tu fait `npx wrangler login` ?\x1b[0m');
  process.exit(1);
}
console.log(`\n\x1b[32m✔ En ligne en ${Math.round((Date.now() - debut) / 1000)} s : ${cfg.siteUrl}\x1b[0m  (Ctrl + F5 pour vider le cache)\n`);
