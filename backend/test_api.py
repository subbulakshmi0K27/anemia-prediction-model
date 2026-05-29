"""
Simple test script to verify the Flask API is working correctly
Run this after starting the Flask server to test the endpoints
"""

import requests
import json

BASE_URL = "http://localhost:5000"

def test_health_check():
    """Test the health check endpoint"""
    print("Testing health check endpoint...")
    try:
        response = requests.get(f"{BASE_URL}/")
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        print("✓ Health check passed!\n")
        return True
    except Exception as e:
        print(f"✗ Health check failed: {e}\n")
        return False

def test_predict():
    """Test the prediction endpoint"""
    print("Testing prediction endpoint...")
    
    # Sample health data
    sample_data = {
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
    
    try:
        response = requests.post(
            f"{BASE_URL}/api/predict",
            json=sample_data,
            headers={"Content-Type": "application/json"}
        )
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200:
            print("✓ Prediction test passed!\n")
            return True
        else:
            print("✗ Prediction test failed!\n")
            return False
    except Exception as e:
        print(f"✗ Prediction test failed: {e}\n")
        return False

def test_invalid_request():
    """Test error handling with invalid data"""
    print("Testing error handling...")
    
    try:
        # Missing required fields
        response = requests.post(
            f"{BASE_URL}/api/predict",
            json={"age": "25"},  # Missing other fields
            headers={"Content-Type": "application/json"}
        )
        print(f"Status Code: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 400:
            print("✓ Error handling test passed!\n")
            return True
        else:
            print("✗ Error handling test failed!\n")
            return False
    except Exception as e:
        print(f"✗ Error handling test failed: {e}\n")
        return False

if __name__ == "__main__":
    print("=" * 50)
    print("Anemia Prediction API - Test Script")
    print("=" * 50)
    print("Make sure the Flask server is running on http://localhost:5000\n")
    
    results = []
    results.append(("Health Check", test_health_check()))
    results.append(("Prediction", test_predict()))
    results.append(("Error Handling", test_invalid_request()))
    
    print("=" * 50)
    print("Test Results Summary:")
    print("=" * 50)
    for test_name, passed in results:
        status = "✓ PASSED" if passed else "✗ FAILED"
        print(f"{test_name}: {status}")
    print("=" * 50)

