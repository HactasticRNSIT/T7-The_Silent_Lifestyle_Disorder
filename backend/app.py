"""
HealthSense AI Backend — Flask-SocketIO Server
Single source of truth for all physiological telemetry and the Digital Twin.
"""

import threading
import time

from flask import Flask, request, jsonify
from flask_socketio import SocketIO
from flask_cors import CORS

from health_logic import PhysiologicNarrative, BASELINES

# ─── App init ─────────────────────────────────────────────────────────────────
app = Flask(__name__)
app.config["SECRET_KEY"] = "healthsense-secret-2026"

CORS(app, resources={r"/*": {"origins": "*"}})
socketio = SocketIO(app, cors_allowed_origins="*", async_mode="threading")

# ─── Global Digital Twin (one instance per server) ───────────────────────────
engine      = PhysiologicNarrative()
engine_lock = threading.Lock()

# ─── 1 Hz broadcast loop ─────────────────────────────────────────────────────

def broadcast_loop():
    """Background thread: advance the scenario clock and emit telemetry at 1 Hz."""
    while True:
        with engine_lock:
            engine.tick_advance()
            frame = engine.generate_frame()

        socketio.emit("telemetry", frame)
        time.sleep(1)


# Start broadcast thread on module load (daemon so it dies with the process)
_broadcast_thread = threading.Thread(target=broadcast_loop, daemon=True)
_broadcast_thread.start()


# ─── WebSocket events ─────────────────────────────────────────────────────────

@socketio.on("connect")
def on_connect():
    """Emit BASELINES snapshot immediately on client connection."""
    with engine_lock:
        baselines = dict(BASELINES)
        baselines["biological_age"] = float(engine.chronological_age)

    socketio.emit("baselines", baselines)
    print("[WS] Client connected — baselines sent.")


@socketio.on("disconnect")
def on_disconnect():
    print("[WS] Client disconnected.")


# ─── REST endpoints ───────────────────────────────────────────────────────────

@app.route("/v1/user/profile", methods=["POST"])
def update_profile():
    """
    Receive user biometric profile from the HealthSandbox form and
    re-anchor the Digital Twin's starting conditions.

    Body: { "height": float, "weight": float, "chronologicalAge": int }
    """
    body              = request.get_json(force=True)
    height            = float(body.get("height", 175))
    weight            = float(body.get("weight", 70))
    chronological_age = float(body.get("chronologicalAge", 30))

    bmi = weight / ((height / 100) ** 2)

    with engine_lock:
        engine.update_profile(height, weight, chronological_age)
        current_bio_age = engine.compute_biological_age()

    return jsonify({
        "status":  "ok",
        "message": "Digital Twin profile anchored.",
        "profile": {
            "height":           height,
            "weight":           weight,
            "chronologicalAge": chronological_age,
            "bmi":              round(bmi, 1),
            "biologicalAge":    current_bio_age,
        },
    })


@app.route("/v1/health", methods=["GET"])
def health_check():
    return jsonify({"status": "healthy", "service": "HealthSense AI Backend v1"})


# ─── Entry point ─────────────────────────────────────────────────────────────

if __name__ == "__main__":
    print("[HealthSense] Backend starting on http://localhost:5000")
    socketio.run(app, host="0.0.0.0", port=5000, debug=False, allow_unsafe_werkzeug=True)
