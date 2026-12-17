@echo off
rem ==========================================================
rem  Mise en ligne du site en un double-clic
rem  1. verifie le site   2. commit avec la date   3. git push (sauvegarde)
rem  4. mise en ligne sur Cloudflare Pages avec Wrangler
rem  Usage : double-clic, ou  deployer.bat "message du commit"
rem ==========================================================
setlocal
chcp 65001 >nul
cd /d "%~dp0"

where git >nul 2>nul || (echo [ERREUR] Git n'est pas installe : https://git-scm.com & goto fin)
where node >nul 2>nul || (echo [ERREUR] Node.js n'est pas installe : https://nodejs.org & goto fin)

for /f "usebackq delims=" %%D in (`node scripts\config.js siteDir`) do set "SITE=%%D"
for /f "usebackq delims=" %%U in (`node scripts\config.js siteUrl`) do set "URL=%%U"
for /f "usebackq delims=" %%B in (`node scripts\config.js branch`) do set "BRANCHE=%%B"

echo.
echo === 1/4  Verification du site ===
node scripts\verifier-site.js || goto fin

cd /d "%SITE%" || (echo [ERREUR] Dossier introuvable : %SITE% & goto fin)
git rev-parse --is-inside-work-tree >nul 2>nul || (echo [ERREUR] %SITE% n'est pas un depot Git & goto fin)

echo === 2/4  Fichiers modifies ===
git add -A
git diff --cached --quiet && (echo Rien de nouveau pour GitHub. & goto cloudflare)
git diff --cached --stat
set "MSG=%~1"
if "%MSG%"=="" set "MSG=Mise a jour du site (%date% %time:~0,5%)"
git commit -q -m "%MSG%" || (echo [ERREUR] Le commit a echoue & goto fin)

echo.
echo === 3/4  Sauvegarde sur GitHub (%BRANCHE%) ===
git push origin %BRANCHE% || (echo [ERREUR] Le push a echoue : connexion internet ou identifiants GitHub ? & goto fin)

echo.
:cloudflare
echo === 4/4  Mise en ligne sur Cloudflare Pages ===
cd /d "%~dp0"
node deploy.js || (echo [ERREUR] Mise en ligne Cloudflare impossible : lance installer.bat une fois & goto fin)

:fin
echo.
pause
