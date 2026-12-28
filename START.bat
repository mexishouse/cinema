@echo off
cd /d "%~dp0"
start "" http://localhost:8000/
py cinema.py || python cinema.py
pause
