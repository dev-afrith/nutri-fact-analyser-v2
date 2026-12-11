@echo off
echo Stopping Nutri Fact Analyser dev servers...
taskkill /FI "WINDOWTITLE eq NutriFact Backend*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq NutriFact Frontend*" /T /F >nul 2>&1
echo Done.
