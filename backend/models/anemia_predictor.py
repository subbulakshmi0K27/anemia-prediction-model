"""
Anemia Prediction Model
This module contains the logic for predicting anemia risk based on health data.
"""

import numpy as np
from typing import Dict, Any


class AnemiaPredictor:
    """
    Anemia Risk Predictor using rule-based and statistical methods.
    Can be replaced with a trained ML model (e.g., RandomForest, XGBoost, etc.)
    """
    
    def __init__(self):
        """Initialize the predictor"""
        # These weights can be learned from a trained model
        # For now, using domain knowledge-based weights
        self.feature_weights = {
            'age': 0.05,
            'gender_female': 0.15,
            'bmi': 0.08,
            'hemoglobin_tested': -0.20,  # Negative if tested (good)
            'iron_intake_low': 0.25,
            'vitamin_c_intake_low': 0.15,
            'fatigue': 0.20,
            'dizziness': 0.15,
            'menstrual_issues': 0.18,
            'chronic_disease': 0.12,
            'smoking': 0.10,
            'alcohol': 0.08,
            'physical_activity_low': 0.10,
            'tea_coffee_high': 0.08,  # Can interfere with iron absorption
            'diet_vegetarian': 0.12,
        }
    
    def _preprocess_data(self, data: Dict[str, Any]) -> Dict[str, float]:
        """
        Preprocess and encode the input data into numerical features
        
        Args:
            data: Raw input data dictionary
            
        Returns:
            Dictionary of processed features
        """
        features = {}
        
        # Age (normalize to 0-1 scale, assuming 0-100 range)
        age = float(data.get('age', 0))
        features['age'] = min(age / 100.0, 1.0)
        
        # Gender encoding
        gender = data.get('gender', '').lower()
        features['gender_female'] = 1.0 if gender == 'female' else 0.0
        
        # BMI calculation
        height = float(data.get('height', 0))  # in cm
        weight = float(data.get('weight', 0))  # in kg
        if height > 0:
            bmi = weight / ((height / 100) ** 2)
            # Normalize BMI (assuming range 15-40)
            features['bmi'] = max(0, min((bmi - 15) / 25.0, 1.0))
        else:
            features['bmi'] = 0.5  # Default
        
        # Hemoglobin tested
        hemoglobin = data.get('hemoglobin', '').lower()
        if hemoglobin == 'low':
            features['hemoglobin_tested'] = 0.0  # Low is bad
        elif hemoglobin == 'normal':
            features['hemoglobin_tested'] = 1.0  # Normal is good
        else:
            features['hemoglobin_tested'] = 0.5  # Default/not tested
        
        # Iron intake
        iron_intake = data.get('ironIntake', '').lower()
        if iron_intake == 'low':
            features['iron_intake_low'] = 1.0
        elif iron_intake == 'moderate':
            features['iron_intake_low'] = 0.5
        else:  # high
            features['iron_intake_low'] = 0.0
        
        # Vitamin C intake
        vitamin_c = data.get('vitaminCIntake', '').lower()
        if vitamin_c == 'low':
            features['vitamin_c_intake_low'] = 1.0
        elif vitamin_c == 'moderate':
            features['vitamin_c_intake_low'] = 0.5
        else:  # high
            features['vitamin_c_intake_low'] = 0.0
        
        # Symptoms
        fatigue = data.get('fatigue', '').lower()
        if fatigue == 'severe':
            features['fatigue'] = 1.0
        elif fatigue == 'moderate':
            features['fatigue'] = 0.7
        elif fatigue == 'mild':
            features['fatigue'] = 0.3
        else:  # none
            features['fatigue'] = 0.0
            
        dizziness = data.get('dizziness', '').lower()
        if dizziness == 'often':
            features['dizziness'] = 1.0
        elif dizziness == 'sometimes':
            features['dizziness'] = 0.7
        elif dizziness == 'rarely':
            features['dizziness'] = 0.3
        else:  # never
            features['dizziness'] = 0.0
        
        # Health conditions
        menstrual_issues = data.get('menstrualIssues', '').lower()
        if menstrual_issues in ['heavy', 'irregular', 'painful']:
            features['menstrual_issues'] = 1.0
        else:  # none
            features['menstrual_issues'] = 0.0
            
        chronic_disease = data.get('chronicDisease', '').lower()
        if chronic_disease == 'none':
            features['chronic_disease'] = 0.0
        else:
            features['chronic_disease'] = 1.0
        
        # Lifestyle factors
        smoking = data.get('smoking', '').lower()
        if smoking == 'current':
            features['smoking'] = 1.0
        elif smoking == 'former':
            features['smoking'] = 0.5
        else:  # never
            features['smoking'] = 0.0
            
        alcohol = data.get('alcohol', '').lower()
        if alcohol == 'frequent':
            features['alcohol'] = 1.0
        elif alcohol == 'occasional':
            features['alcohol'] = 0.5
        else:  # never
            features['alcohol'] = 0.0
        
        # Physical activity
        physical_activity = data.get('physicalActivity', 'moderate').lower()
        if physical_activity == 'sedentary':
            features['physical_activity_low'] = 1.0
        elif physical_activity == 'light':
            features['physical_activity_low'] = 0.7
        elif physical_activity == 'moderate':
            features['physical_activity_low'] = 0.3
        else:  # active
            features['physical_activity_low'] = 0.0
        
        # Tea/Coffee intake
        tea_coffee = data.get('teaCoffeeIntake', '').lower()
        if tea_coffee == 'multiple':
            features['tea_coffee_high'] = 1.0
        elif tea_coffee == 'daily':
            features['tea_coffee_high'] = 0.7
        elif tea_coffee == 'occasional':
            features['tea_coffee_high'] = 0.3
        else:  # none
            features['tea_coffee_high'] = 0.0
        
        # Diet type
        diet_type = data.get('dietType', '').lower()
        if diet_type == 'vegetarian':
            features['diet_vegetarian'] = 1.0
        elif diet_type == 'vegan':
            features['diet_vegetarian'] = 0.8  # Slightly lower risk than vegetarian
        else:  # non-vegetarian
            features['diet_vegetarian'] = 0.0
        
        return features
    
    def _calculate_risk_score(self, features: Dict[str, float]) -> float:
        """
        Calculate anemia risk score based on features
        
        Args:
            features: Dictionary of processed features
            
        Returns:
            Risk score between 0 and 100
        """
        risk_score = 0.0
        
        for feature_name, feature_value in features.items():
            weight = self.feature_weights.get(feature_name, 0.0)
            risk_score += weight * feature_value * 100
        
        # Add base risk (everyone has some baseline risk)
        base_risk = 10.0
        
        # Normalize to 0-100 range
        total_risk = min(100.0, max(0.0, base_risk + risk_score))
        
        return total_risk
    
    def _determine_risk_level(self, risk_score: float) -> str:
        """Determine risk level based on score"""
        if risk_score < 30:
            return "Low"
        elif risk_score < 60:
            return "Medium"
        else:
            return "High"
    
    def _determine_anemia_status(self, risk_score: float) -> str:
        """Determine anemia status based on risk score"""
        return "Anemia" if risk_score >= 50 else "Non-Anemia"
    
    def _calculate_confidence(self, features: Dict[str, float]) -> float:
        """
        Calculate prediction confidence based on data completeness and quality
        """
        # Higher confidence if more critical features are present
        critical_features = ['hemoglobin_tested', 'fatigue', 'dizziness', 'iron_intake_low']
        present_features = sum(1 for f in critical_features if features.get(f, 0) > 0)
        
        # Base confidence
        confidence = 85.0
        
        # Increase confidence if critical features are present
        confidence += min(15.0, present_features * 3.0)
        
        return min(100.0, confidence)
    
    def _generate_recommendations(self, risk_level: str, features: Dict[str, float]) -> str:
        """Generate personalized recommendations"""
        recommendations = []
        
        if risk_level == "High":
            recommendations.append("We strongly recommend consulting with a healthcare provider for further evaluation and blood tests.")
            recommendations.append("Consider immediate dietary changes to increase iron and vitamin C intake.")
        elif risk_level == "Medium":
            recommendations.append("Consider increasing iron and vitamin C intake through diet or supplements.")
            recommendations.append("Regular health check-ups and monitoring are recommended.")
        else:
            recommendations.append("Continue your current healthy lifestyle.")
            recommendations.append("Regular monitoring is beneficial for maintaining good health.")
        
        # Specific recommendations based on features
        if features.get('iron_intake_low', 0) > 0.5:
            recommendations.append("Focus on iron-rich foods: lean meats, beans, spinach, and fortified cereals.")
        
        if features.get('vitamin_c_intake_low', 0) > 0.5:
            recommendations.append("Increase vitamin C intake to improve iron absorption: citrus fruits, bell peppers, broccoli.")
        
        if features.get('tea_coffee_high', 0) > 0:
            recommendations.append("Avoid consuming tea or coffee with iron-rich meals as they can inhibit iron absorption.")
        
        if features.get('physical_activity_low', 0) > 0.5:
            recommendations.append("Consider increasing physical activity levels gradually.")
        
        return " ".join(recommendations)
    
    def predict(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Main prediction method
        
        Args:
            data: Dictionary containing health and lifestyle data
            
        Returns:
            Dictionary with prediction results
        """
        # Preprocess data
        features = self._preprocess_data(data)
        
        # Calculate risk score
        risk_score = self._calculate_risk_score(features)
        
        # Determine risk level and status
        risk_level = self._determine_risk_level(risk_score)
        anemia_status = self._determine_anemia_status(risk_score)
        
        # Calculate confidence
        confidence = self._calculate_confidence(features)
        
        # Generate recommendations
        recommendation = self._generate_recommendations(risk_level, features)
        
        # Calculate BMI for response
        height = float(data.get('height', 0))
        weight = float(data.get('weight', 0))
        bmi = None
        if height > 0:
            bmi = round(weight / ((height / 100) ** 2), 1)
        
        return {
            'riskScore': round(risk_score, 1),
            'riskLevel': risk_level,
            'confidence': round(confidence, 1),
            'anemiaStatus': anemia_status,
            'recommendation': recommendation,
            'bmi': bmi,
            'timestamp': None  # Will be set by the API endpoint
        }

