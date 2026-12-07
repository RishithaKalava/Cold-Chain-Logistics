@echo off
title Cold-Chain Logistics Tracker Simulation
color 0b
echo ======================================================================
echo    COLD-CHAIN LOGISTICS TRACKER SIMULATION (COLLEGE PROJECT)
echo ======================================================================
echo.

where python >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Python is not found in your system PATH!
    echo Please install Python 3.10 or newer from https://www.python.org/
    echo Make sure to check "Add Python to PATH" during installation.
    pause
    exit /b 1
)

echo [1/3] Python detected:
python --version
echo.

echo [2/3] Installing required packages from requirements.txt...
pip install -r requirements.txt
if %ERRORLEVEL% neq 0 (
    echo [WARNING] Some dependencies failed to install via pip.
    echo The tracker includes built-in fallback modes. Proceeding...
)

echo.
echo [3/3] Starting Cold-Chain Flask Web Server on http://127.0.0.1:5000...
echo Opening browser in 3 seconds...
start "" http://127.0.0.1:5000

echo.
echo Server is running. Press CTRL+C in this terminal to stop the server.
echo.
python app.py
pause
