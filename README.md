# 🔢 AI Handwritten Digit Recogniser

An AI-powered web application that recognizes handwritten digits using a **Convolutional Neural Network (CNN)** trained on the **MNIST dataset**.

The application provides a simple interactive interface where users can draw a digit or upload an image and get the predicted digit from the trained deep learning model.

## 🚀 Features

* ✍️ Draw handwritten digits directly on the web interface
* 🖼️ Upload handwritten digit images
* 🤖 CNN-based digit classification
* 🧠 TensorFlow/Keras deep learning model
* 📊 Prediction and confidence display
* 🌐 Flask-based web application
* 🎨 Interactive and responsive user interface

## 🛠️ Tech Stack

* **Programming:** Python
* **Deep Learning:** TensorFlow, Keras
* **Model:** Convolutional Neural Network (CNN)
* **Dataset:** MNIST
* **Backend:** Flask
* **Frontend:** HTML, CSS, JavaScript
* **Image Processing:** NumPy, Pillow

## 🧠 Model

The digit recognition model is trained using the **MNIST handwritten digit dataset**, which contains grayscale images of handwritten digits from **0 to 9**.

The CNN learns visual patterns from the training images and predicts the digit represented by a new handwritten image.

### Workflow

**User Input → Image Preprocessing → CNN Model → Prediction → Result**

## 📁 Project Structure

```text
Ai-digit-recogniser/
│
├── model/
│   └── trained model files
│
├── training/
│   └── model training code
│
├── static/
│   └── CSS, JavaScript and static assets
│
├── templates/
│   └── HTML templates
│
├── utils/
│   └── utility and preprocessing functions
│
├── app.py
├── requirements.txt
└── .gitignore
```

## 💻 How to Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/hitanshiupadhyay16-eng/Ai-digit-recogniser.git
cd Ai-digit-recogniser
```

### 2. Create a virtual environment

```bash
python -m venv venv
```

Activate it:

**Windows**

```bash
venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the application

```bash
python app.py
```

Open the local URL shown by Flask in your browser.

## 📸 Application Screenshots

### Dashboard

The application dashboard provides an interactive interface for handwritten digit recognition.

<img src="./dashboard.png.jpeg" alt="Dashboard" width="800"/>

### Digit Recognition Result

The application processes the handwritten input and predicts the recognized digit using the trained CNN model.

<img src="./digit-recognition.png.jpeg" alt="Digit Recognition Result" width="800"/>

## 🎯 Learning Outcomes

Through this project, I gained practical experience in:

* Building and training CNN models
* Working with the MNIST dataset
* Image preprocessing for deep learning
* Integrating a trained model with Flask
* Developing an interactive AI web application
* Connecting frontend components with a Python backend

## 🔮 Future Improvements

* Improve prediction accuracy for different handwriting styles
* Add support for batch image prediction
* Deploy the application online
* Add prediction history and analytics
* Experiment with more advanced CNN architectures

## 👩‍💻 Author

**Hitanshi Upadhyay**

B.Tech — Artificial Intelligence & Machine Learning

GitHub: [hitanshiupadhyay16-eng](https://github.com/hitanshiupadhyay16-eng)
