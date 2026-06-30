"""
Flask application – AI Handwritten Digit Recognition
=====================================================
Serves the SPA and exposes prediction / model-info API endpoints.
"""

import os
import json
import numpy as np
from flask import Flask, render_template, request, jsonify
from tensorflow import keras

from utils.preprocess import preprocess_canvas, preprocess_upload

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "model", "mnist_model.h5")
HISTORY_PATH = os.path.join(BASE_DIR, "model", "training_history.json")
CONFUSION_PATH = os.path.join(BASE_DIR, "model", "confusion_matrix.json")
UPLOAD_DIR = os.path.join(BASE_DIR, "static", "uploads")

os.makedirs(UPLOAD_DIR, exist_ok=True)

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024  # 5 MB limit

# ---------------------------------------------------------------------------
# Load model + training artefacts once at startup
# ---------------------------------------------------------------------------
print("[INFO] Loading MNIST model …")
model = keras.models.load_model(MODEL_PATH)
print("[INFO] Model loaded successfully.")

training_history = {}
if os.path.exists(HISTORY_PATH):
    with open(HISTORY_PATH) as f:
        training_history = json.load(f)

confusion_data = {}
if os.path.exists(CONFUSION_PATH):
    with open(CONFUSION_PATH) as f:
        confusion_data = json.load(f)

# In-memory prediction stats
prediction_stats = {
    "total": 0,
    "distribution": [0] * 10,
    "history": [],          # last 50 predictions
}

# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/predict/canvas", methods=["POST"])
def predict_canvas():
    """Accept base64 canvas image and return prediction."""
    try:
        data = request.get_json(force=True)
        image_data = data.get("image")
        if not image_data:
            return jsonify({"error": "No image data provided"}), 400

        processed = preprocess_canvas(image_data)
        return _make_prediction(processed)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/predict/upload", methods=["POST"])
def predict_upload():
    """Accept an uploaded image file and return prediction."""
    try:
        if "file" not in request.files:
            return jsonify({"error": "No file uploaded"}), 400

        file = request.files["file"]
        if file.filename == "":
            return jsonify({"error": "Empty filename"}), 400

        allowed = {"png", "jpg", "jpeg"}
        ext = file.filename.rsplit(".", 1)[-1].lower()
        if ext not in allowed:
            return jsonify({"error": f"File type .{ext} not supported. Use PNG, JPG, or JPEG."}), 400

        processed, preview_url = preprocess_upload(file)
        result = _make_prediction(processed)
        response = result.get_json()
        response["processed_image"] = preview_url
        return jsonify(response)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/model/info")
def model_info():
    """Return model metadata, training results, and architecture."""
    layers = []
    for layer in model.layers:
        config = layer.get_config()
        layers.append({
            "name": layer.name,
            "type": layer.__class__.__name__,
            "units": config.get("units", None),
            "activation": config.get("activation", None),
            "params": layer.count_params(),
        })

    return jsonify({
        "architecture": layers,
        "total_params": model.count_params(),
        "training": training_history,
        "confusion_matrix": confusion_data,
        "prediction_stats": prediction_stats,
    })


@app.route("/model/history")
def model_history():
    """Return raw training history."""
    return jsonify(training_history)


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _make_prediction(processed: np.ndarray):
    """Run model inference and return structured JSON response."""
    probabilities = model.predict(processed, verbose=0)[0]
    predicted_class = int(np.argmax(probabilities))
    confidence = float(probabilities[predicted_class])

    # Top-3 predictions
    top3_idx = np.argsort(probabilities)[::-1][:3]
    top3 = [
        {"digit": int(i), "confidence": float(probabilities[i])}
        for i in top3_idx
    ]

    # Update stats
    prediction_stats["total"] += 1
    prediction_stats["distribution"][predicted_class] += 1
    prediction_stats["history"].append({
        "digit": predicted_class,
        "confidence": round(confidence * 100, 2),
    })
    if len(prediction_stats["history"]) > 50:
        prediction_stats["history"] = prediction_stats["history"][-50:]

    return jsonify({
        "prediction": predicted_class,
        "confidence": round(confidence * 100, 2),
        "probabilities": [round(float(p) * 100, 2) for p in probabilities],
        "top3": top3,
    })


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
