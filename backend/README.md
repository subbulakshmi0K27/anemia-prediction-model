# Anemia Prediction API - Flask Backend

A Flask-based REST API for anemia risk prediction based on health and lifestyle data.

## Features

- **Health Data Analysis**: Processes comprehensive health and lifestyle information
- **Risk Assessment**: Calculates anemia risk score and provides risk level classification
- **Personalized Recommendations**: Generates tailored health recommendations
- **RESTful API**: Clean and well-documented API endpoints
- **CORS Enabled**: Ready to integrate with frontend applications
- **Error Handling**: Comprehensive error handling and validation

## Installation

### Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

### Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create a virtual environment (recommended):**
   ```bash
   python -m venv venv
   ```

3. **Activate the virtual environment:**
   - On Windows:
     ```bash
     venv\Scripts\activate
     ```
   - On macOS/Linux:
     ```bash
     source venv/bin/activate
     ```

4. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

## Running the Server

### Development Mode

```bash
python app.py
```

The server will start on `http://localhost:5000`

### Production Mode (using Gunicorn)

If you have Gunicorn installed:

```bash
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## API Endpoints

### 1. Health Check

**GET** `/`

Check if the API is running.

**Response:**
```json
{
  "status": "healthy",
  "message": "Anemia Prediction API is running",
  "timestamp": "2024-01-01T12:00:00"
}
```

### 2. Predict Anemia Risk

**POST** `/api/predict`

Predict anemia risk based on health data.

**Request Body:**
```json
{
  "age": "25",
  "gender": "female",
  "height": "165",
  "weight": "60",
  "bloodSugar": "95",
  "bloodPressureSystolic": "120",
  "bloodPressureDiastolic": "80",
  "dietType": "veg",
  "ironIntake": "low",
  "vitaminCIntake": "medium",
  "teaCoffeeIntake": "yes",
  "smoking": "no",
  "alcohol": "no",
  "physicalActivity": "medium",
  "menstrualIssues": "yes",
  "chronicDisease": "no",
  "fatigue": "yes",
  "dizziness": "no",
  "hemoglobin": "no"
}
```

**Response:**
```json
{
  "riskScore": 65.5,
  "riskLevel": "High",
  "confidence": 92.0,
  "anemiaStatus": "Anemia",
  "recommendation": "We strongly recommend consulting with a healthcare provider...",
  "bmi": 22.0,
  "timestamp": null
}
```

### 3. Batch Prediction

**POST** `/api/predict/batch`

Predict anemia risk for multiple records at once.

**Request Body:**
```json
{
  "records": [
    {
      "age": "25",
      "gender": "female",
      ...
    },
    {
      "age": "30",
      "gender": "male",
      ...
    }
  ]
}
```

## Project Structure

```
backend/
├── app.py                 # Main Flask application
├── requirements.txt       # Python dependencies
├── README.md             # This file
└── models/
    ├── __init__.py
    └── anemia_predictor.py  # Prediction model logic
```

## Model Details

The current implementation uses a rule-based prediction system with domain knowledge weights. The model considers:

- **Demographics**: Age, gender
- **Physical Measurements**: Height, weight, BMI
- **Blood Markers**: Blood sugar, blood pressure
- **Dietary Factors**: Diet type, iron intake, vitamin C intake
- **Lifestyle Factors**: Smoking, alcohol, physical activity, tea/coffee consumption
- **Health Conditions**: Menstrual issues, chronic diseases, symptoms (fatigue, dizziness)

### Future Enhancements

To improve accuracy, you can:

1. **Train a Machine Learning Model**: Replace the rule-based system with a trained model (Random Forest, XGBoost, Neural Network)
2. **Add More Features**: Include additional health markers
3. **Model Persistence**: Save trained models using joblib or pickle
4. **Data Validation**: Add more sophisticated data validation

## Error Handling

The API returns appropriate HTTP status codes:

- `200`: Success
- `400`: Bad Request (missing or invalid data)
- `404`: Not Found
- `500`: Internal Server Error

Error responses include:
```json
{
  "error": "Error type",
  "message": "Human-readable error message"
}
```

## CORS Configuration

CORS is enabled for all routes. To restrict origins in production, modify `app.py`:

```python
CORS(app, origins=["http://localhost:3000", "https://yourdomain.com"])
```

## Development

### Adding New Features

1. Add new endpoints in `app.py`
2. Extend the prediction logic in `models/anemia_predictor.py`
3. Update this README with new endpoint documentation

### Testing

You can test the API using:

- **cURL**:
  ```bash
  curl -X POST http://localhost:5000/api/predict \
    -H "Content-Type: application/json" \
    -d '{"age":"25","gender":"female",...}'
  ```

- **Postman**: Import the endpoints and test
- **Python requests**:
  ```python
  import requests
  response = requests.post('http://localhost:5000/api/predict', json={...})
  ```

## License

This project is part of the Anemia Prediction Model application.

