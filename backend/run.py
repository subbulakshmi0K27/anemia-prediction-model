"""
Simple script to run the Flask backend server
"""
from app import app

if __name__ == '__main__':
    print("=" * 50)
    print("Anemia Prediction API - Flask Backend")
    print("=" * 50)
    print("Server starting on http://localhost:5000")
    print("API Endpoint: http://localhost:5000/api/predict")
    print("Health Check: http://localhost:5000/")
    print("=" * 50)
    app.run(debug=True, host='0.0.0.0', port=5000)

