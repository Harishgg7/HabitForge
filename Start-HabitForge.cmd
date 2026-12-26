@echo off
setlocal
cd /d "%~dp0"
title HabitForge - Local server
echo Keep this window open while using HabitForge.
if exist "%ProgramFiles%\nodejs\node.exe" (
  "%ProgramFiles%\nodejs\node.exe" launch.mjs
) else (
  node launch.mjs
)
if errorlevel 1 (
  echo Live server could not start. Opening the offline quest map.
  start "" "%~dp0HabitForge.html"
)
pause
