// Lecture de la configuration : deploy.config.json (perso, non publié) sinon l'exemple.
const fs = require('fs');
const path = require('path');

const RACINE = path.join(__dirname, '..');

function lireConfig() {
  const perso = path.join(RACINE, 'deploy.config.json');
  const exemple = path.join(RACINE, 'deploy.config.example.json');
  const fichier = fs.existsSync(perso) ? perso : exemple;
  let cfg;
  try {
    cfg = JSON.parse(fs.readFileSync(fichier, 'utf8'));
  } catch (e) {
    throw new Error(`Configuration illisible (${path.basename(fichier)}) : ${e.message}`);
  }
  // un chemin passé en argument (--site=...) remplace celui de la config
  const arg = process.argv.find(a => a.startsWith('--site='));
  if (arg) cfg.siteDir = arg.slice(7);
  cfg.branch = cfg.branch || 'main';
  cfg.maxFileMB = cfg.maxFileMB || 25;
  cfg.motsInterdits = cfg.motsInterdits || [];
  cfg._fichier = path.basename(fichier);
  return cfg;
}

module.exports = { lireConfig, RACINE };

// utilisé par deployer.bat : `node scripts/config.js siteDir` affiche la valeur
if (require.main === module) {
  const cle = process.argv[2];
  const cfg = lireConfig();
  if (cle) process.stdout.write(String(cfg[cle] ?? ''));
}
