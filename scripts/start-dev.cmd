@echo off
setlocal enabledelayedexpansion

echo ============================================
echo   Nutri Fact Analyser — Local Dev Startup
echo ============================================

set ROOT_DIR=%~dp0..
cd /d "%ROOT_DIR%"

if exist ".env" (
    for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
        set "line=%%A"
        if not "!line!"=="" if not "!line:~0,1!"=="#" (
            set "%%A=%%B"
        )
    )
) else (
    echo [WARN] .env file not found. Copy .env.example to .env and set DB_PASSWORD and GEMINI_API_KEY.
)

set MVN_CMD=mvn
if exist "%USERPROFILE%\.m2\wrapper\dists\apache-maven-3.8.4-bin\52ccbt68d252mdldqsfsn03jlf\apache-maven-3.8.4\bin\mvn.cmd" (
    set "MVN_CMD=%USERPROFILE%\.m2\wrapper\dists\apache-maven-3.8.4-bin\52ccbt68d252mdldqsfsn03jlf\apache-maven-3.8.4\bin\mvn.cmd"
)

echo [1/2] Starting Spring Boot Backend on http://localhost:8080 ...
start "NutriFact Backend" cmd /k "cd /d "%ROOT_DIR%\backend" && "%MVN_CMD%" spring-boot:run"

echo [2/2] Starting Vite Frontend on http://localhost:5173 ...
start "NutriFact Frontend" cmd /k "cd /d "%ROOT_DIR%\frontend" && npm run dev"

echo.
echo Application URLs:
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:8080/api/health
echo.
endlocal
