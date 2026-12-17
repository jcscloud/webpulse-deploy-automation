// Vérifie un site statique AVANT de le mettre en ligne.
//  1. le dossier existe et contient index.html
//  2. aucun fichier ne dépasse la limite de Cloudflare Pages (25 Mo par fichier)
//  3. aucun lien ou image cassé dans les pages HTML (src / href / poster / srcset)
//  4. aucun mot interdit (ex. : vrai numéro d'un client sur un site d'exemple)
// Code de sortie 1 s'il y a une erreur bloquante, 0 sinon.
const fs = require('fs');
const path = require('path');
const { lireConfig } = require('./config');

const VERT = '\x1b[32m', ROUGE = '\x1b[31m', JAUNE = '\x1b[33m', GRIS = '\x1b[90m', RAZ = '\x1b[0m';
const IGNORES = new Set(['.git', 'node_modules', '.wrangler']);

function lister(dir, base = dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORES.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) lister(p, base, out);
    else if (e.isFile()) out.push({ abs: p, rel: path.relative(base, p).split(path.sep).join('/'), taille: fs.statSync(p).size });
  }
  return out;
}

// liens trouvés dans les attributs HTML
function liens(html) {
  const res = [];
  const re = /\s(?:src|href|poster|data-src)\s*=\s*("([^"]*)"|'([^']*)')/gi;
  let m;
  while ((m = re.exec(html))) res.push(m[2] ?? m[3]);
  const rs = /\ssrcset\s*=\s*("([^"]*)"|'([^']*)')/gi;
  while ((m = rs.exec(html))) (m[2] ?? m[3]).split(',').forEach(x => { const u = x.trim().split(/\s+/)[0]; if (u) res.push(u); });
  return res;
}

function estExterne(u) {
  return !u || /^(https?:|mailto:|tel:|sms:|data:|javascript:|blob:|#|\/\/|\{|\$)/i.test(u) || u.includes('${');
}

function verifier(cfg) {
  const erreurs = [], avertissements = [];
  const dir = cfg.siteDir;
  if (!dir || !fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    erreurs.push(`Dossier du site introuvable : ${dir}  (à régler dans deploy.config.json)`);
    return { erreurs, avertissements, fichiers: [] };
  }
  if (!fs.existsSync(path.join(dir, 'index.html'))) erreurs.push('Pas de index.html à la racine du site.');

  const fichiers = lister(dir);
  const existe = new Set(fichiers.map(f => f.rel.toLowerCase()));
  const max = cfg.maxFileMB * 1024 * 1024;

  for (const f of fichiers) {
    if (f.taille > max) erreurs.push(`Fichier trop lourd pour Cloudflare (${(f.taille / 1048576).toFixed(1)} Mo > ${cfg.maxFileMB} Mo) : ${f.rel}`);
    else if (f.taille > max * 0.6) avertissements.push(`Fichier lourd (${(f.taille / 1048576).toFixed(1)} Mo) : ${f.rel}`);
  }
  if (fichiers.length > 20000) erreurs.push(`Trop de fichiers (${fichiers.length}) : Cloudflare Pages en accepte 20 000.`);

  for (const f of fichiers.filter(f => /\.html?$/i.test(f.rel))) {
    const html = fs.readFileSync(f.abs, 'utf8');
    const dossier = path.posix.dirname(f.rel);
    const vus = new Set();
    for (let u of liens(html)) {
      if (estExterne(u)) continue;
      u = u.split('#')[0].split('?')[0];
      if (!u || vus.has(u)) continue;
      vus.add(u);
      let cible;
      try { cible = decodeURIComponent(u); } catch { cible = u; }
      cible = cible.startsWith('/') ? cible.slice(1) : path.posix.normalize(path.posix.join(dossier === '.' ? '' : dossier, cible));
      if (cible.startsWith('..')) { avertissements.push(`${f.rel} : lien qui sort du site → ${u}`); continue; }
      const c = cible.replace(/\/$/, '').toLowerCase();
      const ok = c === '' || c === '.' || existe.has(c) || existe.has(c + '/index.html') || existe.has(c + '.html');
      if (!ok) erreurs.push(`${f.rel} : lien ou image cassé → ${u}`);
    }
    for (const mot of cfg.motsInterdits) {
      if (mot && html.includes(mot)) erreurs.push(`${f.rel} : contient « ${mot} » (mot interdit dans la config)`);
    }
  }
  return { erreurs, avertissements, fichiers };
}

function main() {
  let cfg;
  try { cfg = lireConfig(); } catch (e) { console.error(ROUGE + e.message + RAZ); process.exit(1); }
  console.log(`\n${GRIS}Vérification du site : ${cfg.siteDir}  (config : ${cfg._fichier})${RAZ}`);
  const { erreurs, avertissements, fichiers } = verifier(cfg);
  const poids = fichiers.reduce((s, f) => s + f.taille, 0);
  avertissements.forEach(a => console.log(`${JAUNE}  ! ${a}${RAZ}`));
  erreurs.forEach(e => console.log(`${ROUGE}  x ${e}${RAZ}`));
  console.log(`  ${fichiers.length} fichiers, ${(poids / 1048576).toFixed(1)} Mo au total`);
  if (erreurs.length) {
    console.log(`${ROUGE}\n${erreurs.length} problème(s) bloquant(s) : mise en ligne annulée.${RAZ}\n`);
    process.exit(1);
  }
  console.log(`${VERT}  Tout est bon, le site peut partir en ligne.${RAZ}\n`);
}

module.exports = { verifier, liens };
if (require.main === module) main();
