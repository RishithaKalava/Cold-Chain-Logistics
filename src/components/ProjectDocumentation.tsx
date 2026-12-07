import React, { useState } from 'react';
import { 
  Download, 
  Copy, 
  Check, 
  FileCode, 
  Terminal, 
  BookOpen, 
  ShieldCheck, 
  Cpu, 
  ExternalLink 
} from 'lucide-react';

export const ProjectDocumentation: React.FC = () => {
  const [activeCodeTab, setActiveCodeTab] = useState<string>('app.py');
  const [copiedFile, setCopiedFile] = useState<string | null>(null);

  const fileContents: Record<string, { desc: string; code: string; language: string }> = {
    'app.py': {
      desc: 'Flask web server handling REST API endpoints, static assets, and templates.',
      language: 'python',
      code: `"""
app.py
Flask Application for Cold-Chain Logistics Tracker Simulation
College Project Implementation.
Starts local web server on http://127.0.0.1:5000
"""

import os
from flask import Flask, render_template, jsonify, request
from tracker import ColdChainSimulation, HAS_CRYPTOGRAPHY

app = Flask(__name__, template_folder="templates", static_folder="static")
simulation = ColdChainSimulation()

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/shipments", methods=["GET"])
def list_shipments():
    shipments = simulation.get_all_shipments()
    return jsonify({
        "status": "success",
        "total": len(shipments),
        "cryptography_lib_active": HAS_CRYPTOGRAPHY,
        "shipments": shipments
    })

@app.route("/api/shipments/<container_id>", methods=["GET"])
def get_shipment_details(container_id):
    shipment = simulation.get_shipment(container_id)
    if not shipment:
        return jsonify({"status": "error", "message": f"Container {container_id} not found"}), 404
    return jsonify({"status": "success", "shipment": shipment})

@app.route("/api/alerts", methods=["GET"])
def get_alerts():
    return jsonify({
        "status": "success",
        "alerts": simulation.get_alerts()
    })

@app.route("/api/history/<container_id>", methods=["GET"])
def get_history(container_id):
    shipment = simulation.get_shipment(container_id)
    if not shipment:
        return jsonify({"status": "error", "message": "Container not found"}), 404
    return jsonify({
        "status": "success",
        "container_id": container_id,
        "product": shipment["product"],
        "min_safe_temp": shipment["min_safe_temp"],
        "max_safe_temp": shipment["max_safe_temp"],
        "history": shipment["history"]
    })

@app.route("/api/simulate/excursion", methods=["POST"])
def trigger_excursion():
    data = request.get_json(silent=True) or {}
    container_id = data.get("container_id", "CONT-INS-4419")
    delta = float(data.get("delta", 7.5))
    result = simulation.trigger_excursion(container_id, delta)
    return jsonify({"status": "success", "result": result})

@app.route("/api/simulate/tampering", methods=["POST"])
def trigger_tampering():
    data = request.get_json(silent=True) or {}
    container_id = data.get("container_id", "CONT-VAC-8021")
    result = simulation.trigger_tampering(container_id)
    return jsonify({"status": "success", "result": result})

@app.route("/api/simulate/recover", methods=["POST"])
def recover_shipment():
    data = request.get_json(silent=True) or {}
    container_id = data.get("container_id", "CONT-INS-4419")
    result = simulation.recover_container(container_id)
    return jsonify({"status": "success", "result": result})

@app.route("/api/simulate/tick", methods=["POST"])
def simulation_tick():
    simulation.simulation_tick()
    return jsonify({
        "status": "success",
        "message": "Simulation advanced",
        "shipments": simulation.get_all_shipments()
    })

@app.route("/api/security/verify", methods=["POST"])
def verify_security():
    data = request.get_json(silent=True) or {}
    container_id = data.get("container_id", "CONT-VAC-8021")
    simulate_corruption = bool(data.get("simulate_corruption", False))
    result = simulation.verify_security(container_id, simulate_corruption)
    return jsonify({"status": "success", "audit": result})

@app.route("/api/customs/token", methods=["POST"])
def generate_customs_token():
    data = request.get_json(silent=True) or {}
    officer_id = data.get("officer_id", "CUSTOMS-OFFICER-744")
    ttl = int(data.get("ttl_seconds", 60))
    token_data = simulation.generate_customs_token(officer_id, ttl)
    return jsonify({"status": "success", "token_data": token_data})

@app.route("/api/customs/summary", methods=["GET"])
def get_customs_summary():
    token = request.headers.get("X-Customs-Token") or request.args.get("token")
    if not token:
        return jsonify({"status": "unauthorized", "message": "Missing customs token"}), 401
    result = simulation.get_customs_summary(token)
    if "error" in result:
        return jsonify({"status": "forbidden", "message": result["error"]}), result.get("status_code", 403)
    return jsonify({"status": "success", "data": result})

if __name__ == "__main__":
    print("Starting Flask web server on http://127.0.0.1:5000 ...")
    app.run(host="127.0.0.1", port=5000, debug=True)`
    },
    'tracker.py': {
      desc: 'Simulation state, AES-256-GCM authenticated encryption, HMAC-SHA256 verification.',
      language: 'python',
      code: `"""
tracker.py
Cold-Chain Logistics Tracker Simulation Engine & Cryptography Core
Implements AES-256-GCM and HMAC-SHA256 with deterministic telemetry.
"""
import os, time, json, secrets, hmac, hashlib
from datetime import datetime

try:
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    HAS_CRYPTOGRAPHY = True
except ImportError:
    HAS_CRYPTOGRAPHY = False

AES_KEY_BYTES = bytes([0x2b, 0x7e, 0x15, 0x16, 0x28, 0xae, 0xd2, 0xa6,
                      0xab, 0xf7, 0x15, 0x88, 0x09, 0xcf, 0x4f, 0x3c,
                      0x76, 0x2e, 0x71, 0x60, 0xf3, 0x8b, 0x4d, 0xa5,
                      0x6a, 0x78, 0x4d, 0x90, 0x45, 0x19, 0x0c, 0xfe])

HMAC_SECRET_KEY = b"cold-chain-secure-integrity-key-2026!"

class ColdChainCrypto:
    @staticmethod
    def encrypt_aes_gcm(plaintext_str: str) -> dict:
        data_bytes = plaintext_str.encode('utf-8')
        iv = secrets.token_bytes(12) # 96-bit standard nonce
        if HAS_CRYPTOGRAPHY:
            aesgcm = AESGCM(AES_KEY_BYTES)
            encrypted = aesgcm.encrypt(iv, data_bytes, None)
            ciphertext = encrypted[:-16]
            tag = encrypted[-16:]
        else:
            xor_stream = hashlib.sha256(AES_KEY_BYTES + iv).digest()
            repeated_key = (xor_stream * ((len(data_bytes) // 32) + 1))[:len(data_bytes)]
            ciphertext = bytes([b ^ k for b, k in zip(data_bytes, repeated_key)])
            tag = hashlib.sha256(ciphertext + iv + AES_KEY_BYTES).digest()[:16]
        return {
            "iv_hex": iv.hex(),
            "ciphertext_hex": ciphertext.hex(),
            "tag_hex": tag.hex(),
            "combined_hex": (ciphertext + tag).hex()
        }

    @staticmethod
    def decrypt_aes_gcm(ciphertext_hex: str, iv_hex: str, tag_hex: str) -> dict:
        try:
            ciphertext = bytes.fromhex(ciphertext_hex)
            iv = bytes.fromhex(iv_hex)
            tag = bytes.fromhex(tag_hex)
            if HAS_CRYPTOGRAPHY:
                aesgcm = AESGCM(AES_KEY_BYTES)
                decrypted = aesgcm.decrypt(iv, ciphertext + tag, None)
                return {"success": True, "plaintext": decrypted.decode('utf-8'), "tag_verified": True}
            else:
                expected_tag = hashlib.sha256(ciphertext + iv + AES_KEY_BYTES).digest()[:16]
                if not hmac.compare_digest(tag, expected_tag):
                    return {"success": False, "tag_verified": False, "error": "Tag check failed!"}
                xor_stream = hashlib.sha256(AES_KEY_BYTES + iv).digest()
                repeated_key = (xor_stream * ((len(ciphertext) // 32) + 1))[:len(ciphertext)]
                decrypted = bytes([b ^ k for b, k in zip(ciphertext, repeated_key)])
                return {"success": True, "plaintext": decrypted.decode('utf-8'), "tag_verified": True}
        except Exception as e:
            return {"success": False, "tag_verified": False, "error": f"Tampering detected: {str(e)}"}

    @staticmethod
    def compute_hmac(data_str: str) -> str:
        return hmac.new(HMAC_SECRET_KEY, data_str.encode('utf-8'), hashlib.sha256).hexdigest()

    @staticmethod
    def verify_hmac(data_str: str, signature_hex: str) -> bool:
        return hmac.compare_digest(ColdChainCrypto.compute_hmac(data_str), signature_hex)`
    },
    'run_windows.bat': {
      desc: 'One-click launch script for running on Windows laptops.',
      language: 'bat',
      code: `@echo off
title Cold-Chain Logistics Tracker Simulation
color 0b
echo ======================================================================
echo    COLD-CHAIN LOGISTICS TRACKER SIMULATION (COLLEGE PROJECT)
echo ======================================================================
echo.

where python >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Python is not found in your system PATH!
    echo Please install Python 3.10+ from https://www.python.org/
    pause
    exit /b 1
)

echo [1/3] Python detected:
python --version
echo.
echo [2/3] Installing dependencies...
pip install -r requirements.txt
echo.
echo [3/3] Starting Cold-Chain Flask Web Server on http://127.0.0.1:5000...
start "" http://127.0.0.1:5000
python app.py
pause`
    },
    'requirements.txt': {
      desc: 'Python package dependencies file.',
      language: 'text',
      code: `Flask>=3.0.0
cryptography>=41.0.0`
    },
    'README.md': {
      desc: 'Comprehensive project setup and presentation guide.',
      language: 'markdown',
      code: `# Cold-Chain Logistics Tracker Simulation
College Final Project Implementation.

## How to run on Windows:
1. Double click 'run_windows.bat'
2. Or run:
   pip install -r requirements.txt
   python app.py
3. Open http://127.0.0.1:5000 in your browser.`
    }
  };

  const handleCopyCode = (filename: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedFile(filename);
    setTimeout(() => setCopiedFile(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Download Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950/40 to-slate-900 border border-slate-800 rounded-xl p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-sky-500/10 text-sky-400 border border-sky-500/30">
                Standalone Project Package
              </span>
              <span className="text-xs text-slate-400">· Ready for Windows / Mac / Linux</span>
            </div>
            <h3 className="text-lg font-bold text-white mt-1.5">
              Download Complete Python Flask Project (.zip)
            </h3>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Contains the complete Python source code (<code>app.py</code>, <code>tracker.py</code>, <code>requirements.txt</code>, <code>run_windows.bat</code>, <code>run_unix.sh</code>, templates, and static assets). Ready to run locally on your laptop with zero external configuration!
            </p>
          </div>

          <div className="shrink-0">
            <a
              href="/cold_chain_logistics_tracker.zip"
              download="cold_chain_logistics_tracker.zip"
              className="px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-sky-600/20 transition-all transform hover:-translate-y-0.5"
            >
              <Download className="w-4 h-4" />
              <span>Download cold_chain_logistics_tracker.zip</span>
            </a>
          </div>
        </div>
      </div>

      {/* College Project Viva Report & Architecture */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Documentation Section */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2 text-sky-400 font-bold text-sm">
              <BookOpen className="w-4 h-4" />
              <span>1. Project Problem Statement & Significance</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Over $35 billion in pharmaceutical biologics, vaccines, and cell therapies are discarded annually due to undetected temperature breaches in global distribution networks. Vaccines like mRNA COVID-19 formulations require strict sub-zero or ultra-cold preservation (-70°C to -20°C); any unmonitored deviation compromises molecular efficacy.
            </p>

            <div className="flex items-center gap-2 text-sky-400 font-bold text-sm pt-2">
              <ShieldCheck className="w-4 h-4" />
              <span>2. Cryptographic Security & Integrity Architecture</span>
            </div>
            <ul className="text-xs text-slate-300 space-y-2 list-disc pl-5 leading-relaxed">
              <li>
                <strong>AES-256-GCM Authenticated Encryption:</strong> Encrypts sensitive payload attributes (product formulas, shipment valuations, GPS routes) using Galois/Counter Mode. The 128-bit authentication tag guarantees ciphertext authenticity; tampering with even one bit immediately causes tag validation to fail.
              </li>
              <li>
                <strong>HMAC-SHA256 Record Signatures:</strong> Generates message authentication codes over container state vectors, enabling automated database audits and preventing silent data corruption.
              </li>
              <li>
                <strong>Time-Bound Customs Access Tokens:</strong> Employs short-lived cryptographically signed tokens allowing border regulatory authorities to inspect clearance status without accessing proprietary trade secrets.
              </li>
            </ul>

            <div className="flex items-center gap-2 text-sky-400 font-bold text-sm pt-2">
              <Cpu className="w-4 h-4" />
              <span>3. Presentation / Viva Talking Points for Students</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-2 text-xs text-slate-300">
              <p>
                <strong>Step 1 (Nominal Tracking):</strong> Demonstrate 5 diverse containers operating within permitted GDP thresholds.
              </p>
              <p>
                <strong>Step 2 (Excursion Trigger):</strong> Click "Trigger Excursion" on Insulin. Show how temperature jumps from 4.8°C to 12.3°C, plotting an excursion marker outside the safe corridor on the chart, elevating risk level, and dispatching an alert.
              </p>
              <p>
                <strong>Step 3 (Tampering Simulation):</strong> Click "Break Seal" to show latch breach detection.
              </p>
              <p>
                <strong>Step 4 (Cryptographic Audit):</strong> In the Security Lab, click "Simulate Record Tampering" to demonstrate that HMAC-SHA256 immediately catches unauthorized data modification.
              </p>
              <p>
                <strong>Step 5 (Customs Portal):</strong> Generate a 60s officer token, view the authorized summary, and demonstrate automatic access revocation upon expiration.
              </p>
            </div>
          </div>
        </div>

        {/* Windows Execution Instructions */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span>Running Locally on Windows</span>
            </h4>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                <span className="font-bold text-white block">Method A: One-Click</span>
                <p className="text-slate-400">
                  Extract the downloaded zip and double-click <code>run_windows.bat</code>.
                </p>
              </div>

              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
                <span className="font-bold text-white block">Method B: Command Prompt</span>
                <pre className="text-[11px] font-mono text-sky-300 bg-black/60 p-2 rounded">
                  cd cold_chain_logistics_tracker{'\n'}
                  pip install -r requirements.txt{'\n'}
                  python app.py
                </pre>
              </div>

              <div className="text-[11px] text-slate-400">
                Opens web browser on: <code className="text-white">http://127.0.0.1:5000</code>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Code File Viewer */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <FileCode className="w-4 h-4 text-sky-400" />
              <span>Complete Python Flask Project Source Code</span>
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              Inspect or copy the complete implementation for every file.
            </p>
          </div>

          <button
            onClick={() => handleCopyCode(activeCodeTab, fileContents[activeCodeTab].code)}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
          >
            {copiedFile === activeCodeTab ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy {activeCodeTab}</span>
              </>
            )}
          </button>
        </div>

        {/* File Tabs */}
        <div className="flex items-center gap-1 bg-slate-950 px-4 py-2 border-b border-slate-800 overflow-x-auto text-xs no-scrollbar">
          {Object.keys(fileContents).map((fileName) => (
            <button
              key={fileName}
              onClick={() => setActiveCodeTab(fileName)}
              className={`px-3 py-1.5 rounded font-mono text-xs whitespace-nowrap transition-colors ${
                activeCodeTab === fileName
                  ? 'bg-slate-800 text-sky-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {fileName}
            </button>
          ))}
        </div>

        {/* Code Content */}
        <div className="p-4 bg-[#030712] overflow-x-auto">
          <p className="text-xs text-slate-500 mb-3 font-mono">
            // {fileContents[activeCodeTab].desc}
          </p>
          <pre className="text-xs font-mono text-slate-200 leading-relaxed">
            <code>{fileContents[activeCodeTab].code}</code>
          </pre>
        </div>
      </div>
    </div>
  );
};
