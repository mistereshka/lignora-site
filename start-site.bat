@echo off
chcp 65001 >NUL
cd /d "%~dp0"
echo Сайт: http://localhost:8080  (закройте окно, чтобы остановить)
start "" http://localhost:8080
python -m http.server 8080 2>NUL || py -m http.server 8080 2>NUL || npx --yes http-server -p 8080 -c-1
pause
