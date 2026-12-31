@echo off
rem A lancer UNE fois : installe Wrangler et connecte ce PC a ton compte Cloudflare
setlocal
chcp 65001 >nul
cd /d "%~dp0"
echo Installation de Wrangler (outil Cloudflare)...
call npm install --no-fund --no-audit || (echo [ERREUR] npm install a echoue & goto fin)
echo.
echo Une page Cloudflare va s'ouvrir dans ton navigateur : clique sur "Allow" / "Autoriser".
call npx wrangler login
echo.
call npx wrangler whoami
:fin
echo.
pause
