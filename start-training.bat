@echo off
title FT Optix Training
echo.
echo   Starting FT Optix Training environment...
echo.
cd /d "D:\github\optix-training-quiz"
start "" "D:\FTOptix\docs\training\index.html"
start "" http://localhost:8000
node server.js
