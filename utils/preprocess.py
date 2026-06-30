"""
Image preprocessing utilities for digit recognition.
Handles both canvas (base64) and uploaded file inputs.
"""

import base64
import io
import cv2
import numpy as np
from PIL import Image


def preprocess_canvas(data_url: str) -> np.ndarray:
    """
    Decode a base64 data-URL from the HTML canvas, convert to the same
    format the model expects (28×28, white-on-black, normalised 0-1).

    Returns a numpy array of shape (1, 784).
    """
    # Strip the data-URL header
    header, encoded = data_url.split(",", 1)
    image_bytes = base64.b64decode(encoded)
    image = Image.open(io.BytesIO(image_bytes)).convert("RGBA")

    # Composite onto a black background (canvas may have transparency)
    background = Image.new("RGBA", image.size, (0, 0, 0, 255))
    composite = Image.alpha_composite(background, image)
    gray = composite.convert("L")

    # Convert to numpy for OpenCV processing
    img = np.array(gray)
    return _center_and_resize(img)


def preprocess_upload(file_storage) -> tuple[np.ndarray, str]:
    """
    Read an uploaded image file, preprocess it, and return
    (input_array, processed_image_base64).

    The processed_image_base64 is a data-URL of the 28×28 grayscale image
    so the frontend can show the user what the model actually sees.
    """
    image = Image.open(file_storage.stream).convert("L")
    img = np.array(image)

    # Invert if image is dark-on-light (most natural handwriting is)
    if np.mean(img) > 127:
        img = 255 - img

    processed = _center_and_resize(img)

    # Build a preview of the 28×28 image
    preview = (processed.reshape(28, 28) * 255).astype(np.uint8)
    pil_preview = Image.fromarray(preview)
    buffer = io.BytesIO()
    pil_preview.save(buffer, format="PNG")
    b64_preview = base64.b64encode(buffer.getvalue()).decode("utf-8")
    preview_url = f"data:image/png;base64,{b64_preview}"

    return processed, preview_url


# -------------------------------------------------------------------
# Internal helpers
# -------------------------------------------------------------------

def _center_and_resize(img: np.ndarray) -> np.ndarray:
    """
    Given a grayscale numpy image (any size), crop to the bounding box
    of the content, pad to a square, resize to 28×28, and normalise.

    Returns shape (1, 784).
    """
    # Threshold to find content
    _, thresh = cv2.threshold(img, 30, 255, cv2.THRESH_BINARY)

    # Find bounding box of non-zero pixels
    coords = cv2.findNonZero(thresh)
    if coords is None:
        # Blank image – return zeros
        return np.zeros((1, 784), dtype=np.float32)

    x, y, w, h = cv2.boundingRect(coords)
    cropped = img[y : y + h, x : x + w]

    # Pad to a square with a small margin
    side = max(w, h)
    margin = int(side * 0.3)
    side_with_margin = side + 2 * margin

    square = np.zeros((side_with_margin, side_with_margin), dtype=np.uint8)
    x_offset = (side_with_margin - w) // 2
    y_offset = (side_with_margin - h) // 2
    square[y_offset : y_offset + h, x_offset : x_offset + w] = cropped

    # Resize to 28×28
    resized = cv2.resize(square, (28, 28), interpolation=cv2.INTER_AREA)

    # Normalise to [0, 1] and flatten
    normalised = resized.astype("float32") / 255.0
    return normalised.reshape(1, 784)
