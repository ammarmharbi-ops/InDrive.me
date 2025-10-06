@echo off
setlocal EnableExtensions

rem ===== عدّل هذا إلى رابط الريبو الخاص بك =====
set "REMOTE=https://github.com/USER/REPO.git"

rem ===== مساراتك المحلية =====
set "SRC=C:\Users\0\inDrive-me"
set "DST=C:\Users\0\inDrive-repo"

rem 1) استنساخ الريبو الفارغ (أو الموجود بقراءة فقط)
if exist "%DST%" (
  echo Target folder exists: %DST%
) else (
  git clone "%REMOTE%" "%DST%"
  if errorlevel 1 (
    echo Failed to clone remote. Check REMOTE URL.
    exit /b 1
  )
)

rem 2) نسخ ملفات المشروع إلى مجلد الريبو مع استثناءات (لا ننسخ .git و node_modules و .env و قاعدة البيانات)
robocopy "%SRC%" "%DST%" /E /NFL /NDL /NP /NJH /NJS ^
  /XD .git node_modules dist build coverage .cache ^
  /XF .env *.sqlite *.db *.log *.tmp

rem 3) إنشاء .gitignore إن لم يوجد
pushd "%DST%"
if not exist ".gitignore" (
  (
    echo node_modules/
    echo .env
    echo *.sqlite
    echo *.db
    echo *.log
    echo coverage/
    echo dist/
    echo build/
    echo .cache/
  ) > .gitignore
)

rem 4) (اختياري) إنشاء .env.example بدون أسرار حقيقية
if not exist ".env.example" (
  (
    echo NODE_ENV=development
    echo PORT=3000
    echo API_PREFIX=/api/v1
    echo HTTP_BASE=http://localhost:3000
    echo HTTP_CORS_ORIGINS=http://localhost:5173,http://localhost:3000
    echo SOCKET_ORIGINS=http://localhost:5173,http://localhost:3000
    echo SOCKET_URL=http://localhost:3000
    echo JWT_SECRET=__set_me__
    echo JWT_EXPIRES=7d
    echo DB_DIALECT=sqlite
    echo DB_STORAGE=./indrive.sqlite
    echo DB_LOGGING=false
    echo DEFAULT_GEOFENCE_KM=10
    echo TWILIO_ACCOUNT_SID=__set_me__
    echo TWILIO_AUTH_TOKEN=__set_me__
    echo TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
    echo SMTP_HOST=smtp.gmail.com
    echo SMTP_PORT=465
    echo SMTP_SECURE=true
    echo SMTP_USER=__set_me__
    echo SMTP_PASS=__set_me__
    echo MAIL_FROM="InDrive.me ^<indrive.qa@gmail.com^>"
    echo EMAIL_FORCE_SMTP=true
  ) > .env.example
)

rem 5) التزام ودفع
git add .
git commit -m "Bootstrap project (M1 + M2-P1) and configs"
git branch -M main 2>nul
git remote add origin "%REMOTE%" 2>nul
git pull --rebase origin main 2>nul
git push -u origin main

popd
echo Done.
endlocal
