"""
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
    """Serves the main dashboard user interface."""
    return render_template("index.html")

@app.route("/api/shipments", methods=["GET"])
def list_shipments():
    """Returns all tracked containers and their live statuses."""
    shipments = simulation.get_all_shipments()
    return jsonify({
        "status": "success",
        "total": len(shipments),
        "cryptography_lib_active": HAS_CRYPTOGRAPHY,
        "shipments": shipments
    })

@app.route("/api/shipments/<container_id>", methods=["GET"])
def get_shipment_details(container_id):
    """Returns deep telemetry and security details for a single container."""
    shipment = simulation.get_shipment(container_id)
    if not shipment:
        return jsonify({"status": "error", "message": f"Container {container_id} not found"}), 404
    return jsonify({"status": "success", "shipment": shipment})

@app.route("/api/alerts", methods=["GET"])
def get_alerts():
    """Returns all active and historical alerts."""
    return jsonify({
        "status": "success",
        "alerts": simulation.get_alerts()
    })

@app.route("/api/history/<container_id>", methods=["GET"])
def get_history(container_id):
    """Returns temperature and humidity history for charting."""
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
    """Triggers an out-of-range temperature breach."""
    data = request.get_json(silent=True) or {}
    container_id = data.get("container_id", "CONT-INS-4419")
    delta = float(data.get("delta", 7.5))

    result = simulation.trigger_excursion(container_id, delta)
    if "error" in result:
        return jsonify({"status": "error", "message": result["error"]}), 400
    return jsonify({"status": "success", "result": result})

@app.route("/api/simulate/tampering", methods=["POST"])
def trigger_tampering():
    """Triggers container seal breach and tampering alert."""
    data = request.get_json(silent=True) or {}
    container_id = data.get("container_id", "CONT-VAC-8021")

    result = simulation.trigger_tampering(container_id)
    if "error" in result:
        return jsonify({"status": "error", "message": result["error"]}), 400
    return jsonify({"status": "success", "result": result})

@app.route("/api/simulate/recover", methods=["POST"])
def recover_shipment():
    """Recovers a container to its nominal operating state."""
    data = request.get_json(silent=True) or {}
    container_id = data.get("container_id", "CONT-INS-4419")

    result = simulation.recover_container(container_id)
    if "error" in result:
        return jsonify({"status": "error", "message": result["error"]}), 400
    return jsonify({"status": "success", "result": result})

@app.route("/api/simulate/tick", methods=["POST"])
def simulation_tick():
    """Advances simulation sensors by one step."""
    simulation.simulation_tick()
    return jsonify({
        "status": "success",
        "message": "Simulation advanced",
        "shipments": simulation.get_all_shipments()
    })

@app.route("/api/security/verify", methods=["POST"])
def verify_security():
    """Verifies HMAC-SHA256 signature and AES-256-GCM authentication tag."""
    data = request.get_json(silent=True) or {}
    container_id = data.get("container_id", "CONT-VAC-8021")
    simulate_corruption = bool(data.get("simulate_corruption", False))

    result = simulation.verify_security(container_id, simulate_corruption)
    if "error" in result:
        return jsonify({"status": "error", "message": result["error"]}), 400
    return jsonify({"status": "success", "audit": result})

@app.route("/api/customs/token", methods=["POST"])
def generate_customs_token():
    """Generates an expiring temporary access token for authorized customs officers."""
    data = request.get_json(silent=True) or {}
    officer_id = data.get("officer_id", "CUSTOMS-OFFICER-744")
    ttl = int(data.get("ttl_seconds", 60))

    token_data = simulation.generate_customs_token(officer_id, ttl)
    return jsonify({
        "status": "success",
        "message": f"Temporary access token generated for {officer_id}. Valid for {ttl} seconds.",
        "token_data": token_data
    })

@app.route("/api/customs/summary", methods=["GET"])
def get_customs_summary():
    """Returns sanitized customs manifest summary with token validation."""
    token = request.headers.get("X-Customs-Token") or request.args.get("token")
    if not token:
        return jsonify({
            "status": "unauthorized",
            "message": "Missing customs authorization token. Provide X-Customs-Token header or ?token="
        }), 401

    result = simulation.get_customs_summary(token)
    if "error" in result:
        return jsonify({
            "status": "forbidden",
            "message": result["error"]
        }), result.get("status_code", 403)

    return jsonify({
        "status": "success",
        "data": result
    })

if __name__ == "__main__":
    print("=" * 65)
    print("Cold-Chain Logistics Tracker Simulation - College Project")
    print(f"AES-256-GCM Cryptography active: {HAS_CRYPTOGRAPHY}")
    print("Starting Flask web server on http://127.0.0.1:5000 ...")
    print("=" * 65)
    app.run(host="127.0.0.1", port=5000, debug=True)
