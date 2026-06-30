"""
MNIST Handwritten Digit Recognition - Model Training Pipeline
==============================================================
Trains a neural network on the MNIST dataset and saves:
  - model/mnist_model.h5
  - model/training_history.json
  - model/confusion_matrix.json
"""

import os
import json
import numpy as np
import tensorflow as tf
from tensorflow import keras
from sklearn.metrics import confusion_matrix

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.path.join(BASE_DIR, "model")
os.makedirs(MODEL_DIR, exist_ok=True)

MODEL_PATH = os.path.join(MODEL_DIR, "mnist_model.h5")
HISTORY_PATH = os.path.join(MODEL_DIR, "training_history.json")
CONFUSION_PATH = os.path.join(MODEL_DIR, "confusion_matrix.json")

# ---------------------------------------------------------------------------
# 1. Load & preprocess MNIST
# ---------------------------------------------------------------------------
print("[INFO] Loading MNIST dataset …")
(x_train, y_train), (x_test, y_test) = keras.datasets.mnist.load_data()

# Normalize pixel values to [0, 1]
x_train = x_train.astype("float32") / 255.0
x_test = x_test.astype("float32") / 255.0

# Flatten 28×28 → 784
x_train_flat = x_train.reshape(-1, 784)
x_test_flat = x_test.reshape(-1, 784)

print(f"[INFO] Training samples : {x_train_flat.shape[0]}")
print(f"[INFO] Test samples     : {x_test_flat.shape[0]}")

# ---------------------------------------------------------------------------
# 2. Build model
# ---------------------------------------------------------------------------
print("[INFO] Building neural network …")
model = keras.Sequential([
    keras.layers.Input(shape=(784,)),
    keras.layers.Dense(128, activation="relu"),
    keras.layers.Dense(64, activation="relu"),
    keras.layers.Dense(10, activation="softmax"),
])

model.compile(
    optimizer="adam",
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"],
)

model.summary()

# ---------------------------------------------------------------------------
# 3. Train
# ---------------------------------------------------------------------------
EPOCHS = 10
BATCH_SIZE = 32
VALIDATION_SPLIT = 0.2

print(f"\n[INFO] Training for {EPOCHS} epochs …")
history = model.fit(
    x_train_flat,
    y_train,
    epochs=EPOCHS,
    batch_size=BATCH_SIZE,
    validation_split=VALIDATION_SPLIT,
    verbose=1,
)

# ---------------------------------------------------------------------------
# 4. Evaluate
# ---------------------------------------------------------------------------
test_loss, test_acc = model.evaluate(x_test_flat, y_test, verbose=0)
print(f"\n[RESULT] Test accuracy : {test_acc * 100:.2f}%")
print(f"[RESULT] Test loss     : {test_loss:.4f}")

# ---------------------------------------------------------------------------
# 5. Save model
# ---------------------------------------------------------------------------
model.save(MODEL_PATH)
print(f"[INFO] Model saved to {MODEL_PATH}")

# ---------------------------------------------------------------------------
# 6. Save training history
# ---------------------------------------------------------------------------
history_data = {
    "accuracy": [float(v) for v in history.history["accuracy"]],
    "val_accuracy": [float(v) for v in history.history["val_accuracy"]],
    "loss": [float(v) for v in history.history["loss"]],
    "val_loss": [float(v) for v in history.history["val_loss"]],
    "epochs": EPOCHS,
    "batch_size": BATCH_SIZE,
    "test_accuracy": float(test_acc),
    "test_loss": float(test_loss),
    "training_samples": int(x_train_flat.shape[0]),
    "test_samples": int(x_test_flat.shape[0]),
}

with open(HISTORY_PATH, "w") as f:
    json.dump(history_data, f, indent=2)
print(f"[INFO] Training history saved to {HISTORY_PATH}")

# ---------------------------------------------------------------------------
# 7. Save confusion matrix
# ---------------------------------------------------------------------------
y_pred = model.predict(x_test_flat, verbose=0)
y_pred_classes = np.argmax(y_pred, axis=1)

cm = confusion_matrix(y_test, y_pred_classes)
cm_data = {
    "matrix": cm.tolist(),
    "labels": list(range(10)),
}

with open(CONFUSION_PATH, "w") as f:
    json.dump(cm_data, f, indent=2)
print(f"[INFO] Confusion matrix saved to {CONFUSION_PATH}")

print("\n[DONE] Training pipeline complete!")
