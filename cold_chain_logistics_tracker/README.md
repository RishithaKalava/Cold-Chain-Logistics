# Cold-Chain Logistics Tracker Simulation
### College Final / Semester Project Implementation

A complete web-based simulation and monitoring system for temperature-sensitive cargo (vaccines, insulin, blood plasma, biologics, and frozen food). The system detects temperature excursions, identifies container seal tampering, protects data with authenticated cryptography (**AES-256-GCM** and **HMAC-SHA256**), and provides secure, time-limited customs officer inspection portals.

---

## 1. Quick Start Instructions (Windows Laptop)

### Method A: One-Click Startup (Recommended for Windows)
1. Ensure **Python 3.10+** is installed on your Windows laptop (from [python.org](https://www.python.org/)). *Check "Add Python to PATH" during installation.*
2. Extract the project folder.
3. Double-click the file named **`run_windows.bat`**.
4. The batch script automatically verifies Python, installs dependencies from `requirements.txt`, launches the server on `http://127.0.0.1:5000`, and opens your default browser!

### Method B: Manual Command Line
1. Open Command Prompt (`cmd`) or PowerShell.
2. Navigate to the project directory:
   ```cmd
   cd cold_chain_logistics_tracker
   ```
3. Install required packages:
   ```cmd
   pip install -r requirements.txt
   ```
4. Start the Flask application:
   ```cmd
   python app.py
   ```
5. Open your browser and navigate to:
   ```
   http://127.0.0.1:5000
   ```

*(For macOS / Linux users, run `chmod +x run_unix.sh && ./run_unix.sh`)*

---

## 2. Technology Stack

- **Backend:** Python 3.10+ with Flask (REST API endpoints)
- **Frontend:** HTML5, CSS3, JavaScript (Fetch API, responsive dark-navy theme)
- **Visualization:** Chart.js for real-time temperature and safety threshold charts
- **Cryptography:**
  - `cryptography.hazmat.primitives.ciphers.aead.AESGCM` for **AES-256-GCM** authenticated encryption
  - Python standard library `hmac` + `hashlib.sha256` for **HMAC-SHA256** integrity verification
- **Data Storage:** In-memory stateful simulation with deterministic lifecycle events

---

## 3. Simulated Containers

| Container ID | Product | Permitted Range | Category | Transit Route |
| :--- | :--- | :--- | :--- | :--- |
| **CONT-VAC-8021** | mRNA COVID-19 Vaccine | **-70.0°C to -20.0°C** | Ultra-Cold Vaccine | Mainz (DE) → Singapore (SG) |
| **CONT-INS-4419** | Insulin Glargine | **2.0°C to 8.0°C** | Refrigerated Biologic | Indianapolis (US) → Rotterdam (NL) |
| **CONT-BLD-1092** | Fresh Frozen Plasma | **-25.0°C to -18.0°C** | Frozen Blood Product | Zurich (CH) → Bristol (UK) |
| **CONT-ORG-3108** | Monoclonal Antibodies | **2.0°C to 8.0°C** | Clinical Therapeutics | Cambridge (US) → Tokyo (JP) |
| **CONT-SEA-7734** | Sashimi Bluefin Tuna | **-60.0°C to -50.0°C** | Super-Frozen Perishable | Cape Town (ZA) → Tokyo (JP) |

---

## 4. Security & Cryptographic Demonstrations

### A. Authenticated Encryption with AES-256-GCM
- Uses 256-bit symmetric encryption keys with a 96-bit (12-byte) cryptographic Nonce/IV.
- Generates a 128-bit (16-byte) Authentication Tag.
- **Tampering Demonstration:** Modifying even one bit of the ciphertext or authentication tag causes decryption to throw an authentication error (`CiphertextAuthenticationFailed`).

### B. HMAC-SHA256 Integrity Verification
- Generates cryptographic signatures over the container's sensory and state records.
- Verifies record authenticity without exposing private decryption keys.
- Detects unauthorized database modifications or corrupted records.

### C. Temporary Customs Access Token
- Customs officers generate a time-limited access token (e.g. valid for 60 seconds).
- Exposes an authorized, sanitized manifest view for regulatory clearance without revealing proprietary formulations or internal sensor keys.
- Automatically revokes access when the countdown timer reaches zero.

---

## 5. REST API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `GET /api/shipments` | GET | List all active containers, temperatures, and status |
| `GET /api/shipments/<id>` | GET | Retrieve full telemetry and security data for a container |
| `GET /api/alerts` | GET | Retrieve system alerts, warnings, and incident history |
| `GET /api/history/<id>` | GET | Retrieve temperature history points for Chart.js |
| `POST /api/simulate/excursion` | POST | Trigger temperature breach above or below safe limits |
| `POST /api/simulate/tampering` | POST | Trigger container seal breach and security incident |
| `POST /api/simulate/recover` | POST | Cool down / warm back container to safe target temperature |
| `POST /api/simulate/tick` | POST | Advance real-time simulation sensors |
| `POST /api/security/verify` | POST | Cryptographically verify record integrity and auth tag |
| `POST /api/customs/token` | POST | Generate a temporary, expiring customs access token |
| `GET /api/customs/summary` | GET | Authorized limited manifest (requires `X-Customs-Token`) |

---

## 6. College Viva / Presentation Checklist

1. **Nominal State:** Show the Overview Dashboard with 5 active shipments in nominal green status.
2. **Temperature Excursion:** Click **"Trigger Excursion"** on the Insulin container (`CONT-INS-4419`). Point out how the current temperature jumps to ~12.5°C, turning the card red, generating an alert event in the incident log with a recommended mitigation action, and plotting a breach marker outside the green safe threshold in the chart.
3. **Recovery:** Click **"Recover Container"** to demonstrate automated refrigeration unit recovery.
4. **Physical Tampering:** Click **"Trigger Seal Tampering"** on `CONT-VAC-8021` to demonstrate physical latch sensor violation.
5. **Security & Cryptography:** Navigate to the **Security Lab**. Click **"Test Data Corruption"** to demonstrate that HMAC-SHA256 immediately catches unauthorized payload edits.
6. **Customs Token:** Click **"Generate Officer Token"**, observe the live countdown timer, and show the authorized customs manifest. Wait for expiration or click "Invalidate" to demonstrate HTTP 403 access denial.
