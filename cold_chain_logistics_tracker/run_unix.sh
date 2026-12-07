#!/usr/bin/env bash
# run_unix.sh - Launch script for macOS / Linux
echo "======================================================================"
echo "   COLD-CHAIN LOGISTICS TRACKER SIMULATION (COLLEGE PROJECT)"
echo "======================================================================"

if ! command -v python3 &> /dev/null; then
    echo "[ERROR] python3 is not installed or not in PATH."
    exit 1
fi

echo "[1/3] Python detected: $(python3 --version)"
echo "[2/3] Installing dependencies..."
pip3 install -r requirements.txt || pip install -r requirements.txt

echo "[3/3] Starting Cold-Chain Flask Web Server on http://127.0.0.1:5000..."
python3 app.py
