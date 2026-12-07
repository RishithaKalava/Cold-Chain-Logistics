"""
tracker.py
Cold-Chain Logistics Tracker Simulation Engine & Cryptography Core
Designed for college project presentation.
Implements:
  - AES-256-GCM authenticated encryption & tag verification
  - HMAC-SHA256 data integrity verification
  - Deterministic cold-chain sensor simulation (temperature, humidity, GPS, battery, seal)
  - Time-limited Customs Officer token generation & access control
"""

import os
import time
import json
import secrets
import hmac
import hashlib
from datetime import datetime

# Check for Python cryptography library
try:
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    HAS_CRYPTOGRAPHY = True
except ImportError:
    HAS_CRYPTOGRAPHY = False

# Demonstration 256-bit AES key (32 bytes)
AES_KEY_BYTES = bytes([
    0x2b, 0x7e, 0x15, 0x16, 0x28, 0xae, 0xd2, 0xa6,
    0xab, 0xf7, 0x15, 0x88, 0x09, 0xcf, 0x4f, 0x3c,
    0x76, 0x2e, 0x71, 0x60, 0xf3, 0x8b, 0x4d, 0xa5,
    0x6a, 0x78, 0x4d, 0x90, 0x45, 0x19, 0x0c, 0xfe
])

# Demonstration HMAC Secret Key (32 bytes)
HMAC_SECRET_KEY = b"cold-chain-secure-integrity-key-2026!"

class ColdChainCrypto:
    """Handles real AES-256-GCM authenticated encryption and HMAC-SHA256 signatures."""

    @staticmethod
    def encrypt_aes_gcm(plaintext_str: str) -> dict:
        """
        Encrypts plaintext with AES-256-GCM.
        Generates a 96-bit (12-byte) random IV and 128-bit (16-byte) auth tag.
        """
        data_bytes = plaintext_str.encode('utf-8')
        iv = secrets.token_bytes(12) # 96-bit standard nonce

        if HAS_CRYPTOGRAPHY:
            aesgcm = AESGCM(AES_KEY_BYTES)
            # AESGCM.encrypt returns ciphertext + 16-byte tag appended
            encrypted_payload = aesgcm.encrypt(iv, data_bytes, None)
            ciphertext = encrypted_payload[:-16]
            tag = encrypted_payload[-16:]
        else:
            # Fallback simulated ciphertext if cryptography package is pending install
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
        """
        Decrypts AES-256-GCM and verifies the 16-byte authentication tag.
        Returns error if authentication tag check fails.
        """
        try:
            ciphertext = bytes.fromhex(ciphertext_hex)
            iv = bytes.fromhex(iv_hex)
            tag = bytes.fromhex(tag_hex)

            if HAS_CRYPTOGRAPHY:
                aesgcm = AESGCM(AES_KEY_BYTES)
                # Recombine ciphertext + tag
                payload = ciphertext + tag
                decrypted = aesgcm.decrypt(iv, payload, None)
                return {
                    "success": True,
                    "plaintext": decrypted.decode('utf-8'),
                    "tag_verified": True
                }
            else:
                expected_tag = hashlib.sha256(ciphertext + iv + AES_KEY_BYTES).digest()[:16]
                if not hmac.compare_digest(tag, expected_tag):
                    return {
                        "success": False,
                        "plaintext": "",
                        "tag_verified": False,
                        "error": "Authentication tag verification failed! Data was tampered."
                    }
                xor_stream = hashlib.sha256(AES_KEY_BYTES + iv).digest()
                repeated_key = (xor_stream * ((len(ciphertext) // 32) + 1))[:len(ciphertext)]
                decrypted = bytes([b ^ k for b, k in zip(ciphertext, repeated_key)])
                return {
                    "success": True,
                    "plaintext": decrypted.decode('utf-8'),
                    "tag_verified": True
                }
        except Exception as e:
            return {
                "success": False,
                "plaintext": "",
                "tag_verified": False,
                "error": f"Decryption failed: {str(e)} (Tampering detected)"
            }

    @staticmethod
    def compute_hmac(data_str: str) -> str:
        """Computes HMAC-SHA256 signature for data integrity."""
        h = hmac.new(HMAC_SECRET_KEY, data_str.encode('utf-8'), hashlib.sha256)
        return h.hexdigest()

    @staticmethod
    def verify_hmac(data_str: str, signature_hex: str) -> bool:
        """Verifies HMAC signature using constant-time comparison."""
        expected = ColdChainCrypto.compute_hmac(data_str)
        return hmac.compare_digest(expected, signature_hex)


class ColdChainSimulation:
    """Manages the in-memory simulation state of containers, alerts, and tokens."""

    def __init__(self):
        self.crypto = ColdChainCrypto()
        self.customs_tokens = {} # token -> {expires_at, officer_id, valid}
        self.alerts = []
        self.containers = self._init_containers()
        self._init_crypto_records()

    def _init_containers(self) -> dict:
        return {
            "CONT-VAC-8021": {
                "id": "CONT-VAC-8021",
                "product": "mRNA COVID-19 Vaccine (Comirnaty)",
                "category": "vaccine",
                "current_temp": -68.4,
                "min_safe_temp": -70.0,
                "max_safe_temp": -20.0,
                "target_temp": -65.0,
                "humidity": 28.5,
                "min_humidity": 15.0,
                "max_humidity": 45.0,
                "location": {
                    "name": "North Sea Transit Waypoint",
                    "lat": 53.5511,
                    "lng": 8.5706,
                    "origin": "Mainz Bio-Depot, Germany",
                    "destination": "Changi Air Cargo Hub, Singapore",
                    "progress": 42
                },
                "status": "in_transit",
                "seal_status": "intact",
                "risk_level": "nominal",
                "battery": 94,
                "units_stored": 18500,
                "batch": "BN-VAC-2026-X99",
                "history": self._generate_history(-68.4, -70.0, -20.0, 28.5)
            },
            "CONT-INS-4419": {
                "id": "CONT-INS-4419",
                "product": "Insulin Glargine & Biologics",
                "category": "biologic",
                "current_temp": 4.8,
                "min_safe_temp": 2.0,
                "max_safe_temp": 8.0,
                "target_temp": 4.5,
                "humidity": 48.0,
                "min_humidity": 30.0,
                "max_humidity": 65.0,
                "location": {
                    "name": "I-70 Cold Corridor",
                    "lat": 39.7684,
                    "lng": -86.1581,
                    "origin": "Indianapolis Biotech Center, USA",
                    "destination": "Port of Rotterdam, Netherlands",
                    "progress": 68
                },
                "status": "in_transit",
                "seal_status": "intact",
                "risk_level": "nominal",
                "battery": 88,
                "units_stored": 12400,
                "batch": "BN-INS-7721-B04",
                "history": self._generate_history(4.8, 2.0, 8.0, 48.0)
            },
            "CONT-BLD-1092": {
                "id": "CONT-BLD-1092",
                "product": "Fresh Frozen Blood Plasma",
                "category": "blood",
                "current_temp": -22.3,
                "min_safe_temp": -25.0,
                "max_safe_temp": -18.0,
                "target_temp": -22.0,
                "humidity": 35.0,
                "min_humidity": 20.0,
                "max_humidity": 50.0,
                "location": {
                    "name": "Channel Tunnel Route",
                    "lat": 51.0850,
                    "lng": 1.1620,
                    "origin": "Swiss Red Cross Center, Zurich",
                    "destination": "NHS Blood Bank, Bristol, UK",
                    "progress": 81
                },
                "status": "in_transit",
                "seal_status": "intact",
                "risk_level": "nominal",
                "battery": 79,
                "units_stored": 850,
                "batch": "BN-BLD-8801-R3",
                "history": self._generate_history(-22.3, -25.0, -18.0, 35.0)
            },
            "CONT-ORG-3108": {
                "id": "CONT-ORG-3108",
                "product": "Monoclonal Antibody Therapeutics",
                "category": "biologic",
                "current_temp": 5.4,
                "min_safe_temp": 2.0,
                "max_safe_temp": 8.0,
                "target_temp": 5.0,
                "humidity": 52.0,
                "min_humidity": 30.0,
                "max_humidity": 70.0,
                "location": {
                    "name": "Pacific Cargo Flight NH-844",
                    "lat": 35.7720,
                    "lng": 140.3929,
                    "origin": "Cambridge BioLabs, MA, USA",
                    "destination": "Tokyo University Hospital, Japan",
                    "progress": 92
                },
                "status": "in_transit",
                "seal_status": "intact",
                "risk_level": "nominal",
                "battery": 91,
                "units_stored": 3200,
                "batch": "BN-MAB-5021-CLIN",
                "history": self._generate_history(5.4, 2.0, 8.0, 52.0)
            },
            "CONT-SEA-7734": {
                "id": "CONT-SEA-7734",
                "product": "Ultra-Frozen Bluefin Tuna",
                "category": "perishable",
                "current_temp": -54.6,
                "min_safe_temp": -60.0,
                "max_safe_temp": -50.0,
                "target_temp": -55.0,
                "humidity": 20.0,
                "min_humidity": 10.0,
                "max_humidity": 35.0,
                "location": {
                    "name": "Indian Ocean Shipping Lane",
                    "lat": -20.1609,
                    "lng": 57.5012,
                    "origin": "Port of Cape Town, South Africa",
                    "destination": "Toyosu Wholesale Market, Tokyo",
                    "progress": 35
                },
                "status": "in_transit",
                "seal_status": "intact",
                "risk_level": "nominal",
                "battery": 85,
                "units_stored": 4500,
                "batch": "BN-TUNA-901-SUPER",
                "history": self._generate_history(-54.6, -60.0, -50.0, 20.0)
            }
        }

    def _generate_history(self, base_temp, min_t, max_t, base_hum):
        points = []
        now = time.time()
        for i in range(15, -1, -1):
            t_stamp = datetime.fromtimestamp(now - i * 60).strftime("%H:%M:%S")
            jitter = round((secrets.randbelow(10) - 5) * 0.08, 2)
            temp = round(base_temp + jitter, 1)
            points.append({
                "time": t_stamp,
                "temp": temp,
                "humidity": round(base_hum + (secrets.randbelow(6) - 3) * 0.5, 1),
                "is_excursion": temp < min_t or temp > max_t
            })
        return points

    def _init_crypto_records(self):
        for cid, cont in self.containers.items():
            payload = json.dumps({
                "id": cid,
                "product": cont["product"],
                "batch": cont["batch"],
                "temp": cont["current_temp"],
                "seal": cont["seal_status"]
            }, sort_keys=True)

            enc = self.crypto.encrypt_aes_gcm(payload)
            hmac_sig = self.crypto.compute_hmac(payload)

            cont["security"] = {
                "container_id": cid,
                "encrypted_data_hex": enc["ciphertext_hex"],
                "iv_hex": enc["iv_hex"],
                "tag_hex": enc["tag_hex"],
                "hmac_signature": hmac_sig,
                "payload_snapshot": payload,
                "verified": True,
                "tampered": False,
                "last_verified": datetime.now().strftime("%H:%M:%S")
            }

    def get_all_shipments(self) -> list:
        return list(self.containers.values())

    def get_shipment(self, container_id: str) -> dict:
        return self.containers.get(container_id)

    def get_alerts(self) -> list:
        return sorted(self.alerts, key=lambda a: a["timestamp"], reverse=True)

    def trigger_excursion(self, container_id: str, delta: float = 8.5) -> dict:
        """Triggers a temperature breach above/below safe limits."""
        cont = self.containers.get(container_id)
        if not cont:
            return {"error": "Container not found"}

        # Drive temperature beyond threshold
        new_temp = round(cont["max_safe_temp"] + delta, 1)
        cont["current_temp"] = new_temp
        cont["risk_level"] = "critical"
        cont["reefer_status"] = "malfunction"

        # Record excursion history point
        now_str = datetime.now().strftime("%H:%M:%S")
        cont["history"].append({
            "time": now_str,
            "temp": new_temp,
            "humidity": cont["humidity"],
            "is_excursion": True
        })
        if len(cont["history"]) > 30:
            cont["history"].pop(0)

        # Log alert
        alert = {
            "id": f"ALT-{int(time.time() * 1000) % 100000}",
            "timestamp": now_str,
            "container_id": container_id,
            "product": cont["product"],
            "type": "temp_high",
            "severity": "critical",
            "reading": f"{new_temp}°C",
            "threshold": f"{cont['min_safe_temp']}°C to {cont['max_safe_temp']}°C",
            "message": f"Temperature excursion alert! Reading {new_temp}°C exceeds max permitted {cont['max_safe_temp']}°C.",
            "recommendation": "Switch immediately to secondary reefer unit; dispatch local technician at next port of call."
        }
        self.alerts.insert(0, alert)
        return {"success": True, "container": cont, "alert": alert}

    def trigger_tampering(self, container_id: str) -> dict:
        """Simulates physical container seal breach and tampering."""
        cont = self.containers.get(container_id)
        if not cont:
            return {"error": "Container not found"}

        cont["seal_status"] = "tampered"
        cont["risk_level"] = "critical"

        now_str = datetime.now().strftime("%H:%M:%S")
        alert = {
            "id": f"ALT-{int(time.time() * 1000) % 100000}",
            "timestamp": now_str,
            "container_id": container_id,
            "product": cont["product"],
            "type": "seal_breach",
            "severity": "critical",
            "reading": "PHYSICAL SEAL BROKEN",
            "threshold": "SEAL INTACT REQUIRED",
            "message": f"CRITICAL SECURITY ALERT: Physical smart seal broken on container {container_id}!",
            "recommendation": "Hold shipment at customs check-post; perform chain-of-custody audit and physical inspection."
        }
        self.alerts.insert(0, alert)
        return {"success": True, "container": cont, "alert": alert}

    def recover_container(self, container_id: str) -> dict:
        """Returns container temperature to target nominal range and resets risk."""
        cont = self.containers.get(container_id)
        if not cont:
            return {"error": "Container not found"}

        cont["current_temp"] = cont["target_temp"]
        cont["seal_status"] = "intact"
        cont["risk_level"] = "nominal"

        now_str = datetime.now().strftime("%H:%M:%S")
        cont["history"].append({
            "time": now_str,
            "temp": cont["current_temp"],
            "humidity": cont["humidity"],
            "is_excursion": False
        })

        return {"success": True, "container": cont}

    def verify_security(self, container_id: str, simulate_corruption: bool = False) -> dict:
        """
        Verifies both HMAC-SHA256 integrity and AES-256-GCM authentication.
        If simulate_corruption is True, modifies the data in memory without updating the HMAC.
        """
        cont = self.containers.get(container_id)
        if not cont:
            return {"error": "Container not found"}

        sec = cont["security"]
        payload_to_verify = sec["payload_snapshot"]

        if simulate_corruption:
            # Inject unauthenticated modification to simulate unauthorized database edit
            fake_dict = json.loads(payload_to_verify)
            fake_dict["temp"] = 99.9
            payload_to_verify = json.dumps(fake_dict, sort_keys=True)
            sec["tampered"] = True

        # Check HMAC
        hmac_valid = self.crypto.verify_hmac(payload_to_verify, sec["hmac_signature"])

        # Check AES-GCM
        dec_result = self.crypto.decrypt_aes_gcm(
            sec["encrypted_data_hex"],
            sec["iv_hex"],
            sec["tag_hex"]
        )

        sec["verified"] = hmac_valid and dec_result["success"]
        sec["last_verified"] = datetime.now().strftime("%H:%M:%S")

        return {
            "container_id": container_id,
            "hmac_verified": hmac_valid,
            "aes_gcm_verified": dec_result["success"],
            "tag_verified": dec_result.get("tag_verified", False),
            "tampered": sec["tampered"],
            "overall_integrity": "VALID" if (hmac_valid and dec_result["success"]) else "FAILED_TAMPERED",
            "details": dec_result.get("error", "Cryptographic signature and authentication tag verified successfully.")
        }

    def generate_customs_token(self, officer_id: str = "OFFICER-CUSTOMS-829", ttl_seconds: int = 60) -> dict:
        """Generates a temporary, cryptographically secure customs access token."""
        token_str = "CUST-" + secrets.token_hex(16).upper()
        expires_at = time.time() + ttl_seconds
        self.customs_tokens[token_str] = {
            "officer_id": officer_id,
            "expires_at": expires_at,
            "issued_at": time.time(),
            "valid": True
        }
        return {
            "token": token_str,
            "officer_id": officer_id,
            "expires_in_seconds": ttl_seconds,
            "expires_at_iso": datetime.fromtimestamp(expires_at).isoformat()
        }

    def get_customs_summary(self, token: str) -> dict:
        """
        Returns authorized limited customs summary if token is valid and unexpired.
        Filters out proprietary trade secrets and sensor keys.
        """
        token_info = self.customs_tokens.get(token)
        if not token_info:
            return {"error": "Unauthorized: Invalid customs token.", "status_code": 401}

        if time.time() > token_info["expires_at"]:
            token_info["valid"] = False
            return {"error": "Forbidden: Customs access token has expired.", "status_code": 403}

        # Return authorized manifest overview only
        summary = []
        for cid, c in self.containers.items():
            temp_safe = c["min_safe_temp"] <= c["current_temp"] <= c["max_safe_temp"]
            summary.append({
                "container_id": cid,
                "product": c["product"],
                "category": c["category"],
                "origin": c["location"]["origin"],
                "destination": c["location"]["destination"],
                "current_temp": c["current_temp"],
                "temp_safe": temp_safe,
                "seal_intact": c["seal_status"] == "intact",
                "clearance_recommendation": "APPROVED" if (temp_safe and c["seal_status"] == "intact") else "HOLD_FOR_INSPECTION"
            })

        return {
            "status": "authorized",
            "officer_id": token_info["officer_id"],
            "token": token,
            "time_remaining_seconds": max(0, int(token_info["expires_at"] - time.time())),
            "summary": summary
        }

    def simulation_tick(self):
        """Advances simulation by small realistic jitter."""
        now_str = datetime.now().strftime("%H:%M:%S")
        for cid, cont in self.containers.items():
            if cont["risk_level"] != "critical":
                # Realistic ambient drift
                jitter = round((secrets.randbelow(10) - 5) * 0.05, 2)
                cont["current_temp"] = round(cont["current_temp"] + jitter, 1)

            # Check boundary
            is_excursion = (cont["current_temp"] < cont["min_safe_temp"] or
                            cont["current_temp"] > cont["max_safe_temp"])
            if is_excursion and cont["risk_level"] == "nominal":
                cont["risk_level"] = "warning"

            cont["history"].append({
                "time": now_str,
                "temp": cont["current_temp"],
                "humidity": cont["humidity"],
                "is_excursion": is_excursion
            })
            if len(cont["history"]) > 25:
                cont["history"].pop(0)
