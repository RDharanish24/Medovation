import pandas as pd
import joblib
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, accuracy_score

# Load data
df = pd.read_csv('health_dataset.csv')

# Features (all inputs)
features = ['heart_rate', 'age', 'bmi', 'height', 'weight', 
            'bp_systolic', 'bp_diastolic', 'temperature', 
            'sleep_hours', 'activity_level', 'mood']
X = df[features]

# Targets
y_risk = df['risk_score']               # regression
y_cat = df['health_category']            # classification

# Split
X_train, X_test, y_risk_train, y_risk_test, y_cat_train, y_cat_test = train_test_split(
    X, y_risk, y_cat, test_size=0.2, random_state=42)

# Train Risk Score Regressor
risk_model = RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42)
risk_model.fit(X_train, y_risk_train)
risk_pred = risk_model.predict(X_test)
print(f"Risk MAE: {mean_absolute_error(y_risk_test, risk_pred):.2f}")

# Train Health Category Classifier
cat_model = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
cat_model.fit(X_train, y_cat_train)
cat_pred = cat_model.predict(X_test)
print(f"Category Accuracy: {accuracy_score(y_cat_test, cat_pred):.2f}")

# Save models
joblib.dump(risk_model, 'risk_model.pkl')
joblib.dump(cat_model, 'category_model.pkl')
print("Models saved: risk_model.pkl, category_model.pkl")
