from flask import Flask, request, jsonify
import joblib
import numpy as np

app = Flask(__name__)

# Load models once when server starts
risk_model = joblib.load("risk_model.pkl")
category_model = joblib.load("category_model.pkl")

# Feature order MUST match training order
features = [
    'heart_rate', 'age', 'bmi', 'height', 'weight',
    'bp_systolic', 'bp_diastolic', 'temperature',
    'sleep_hours', 'activity_level', 'mood'
]

@app.route("/")
def home():
    return jsonify({
        "message": "Health ML API Running"
    })

# Prediction endpoint
@app.route("/predict", methods=["POST"])
def predict():

    try:
        data = request.json

        # Convert JSON → feature array
        input_data = np.array([[
            data['heart_rate'],
            data['age'],
            data['bmi'],
            data['height'],
            data['weight'],
            data['bp_systolic'],
            data['bp_diastolic'],
            data['temperature'],
            data['sleep_hours'],
            data['activity_level'],
            data['mood']
        ]])

        # Predictions
        risk_prediction = risk_model.predict(input_data)[0]
        category_prediction = category_model.predict(input_data)[0]

        return jsonify({
            "risk_score": float(risk_prediction),
            "health_category": str(category_prediction)
        })

    except Exception as e:
        return jsonify({
            "error": str(e)
        }), 500


if __name__ == "__main__":
    app.run(debug=True, port=8000)