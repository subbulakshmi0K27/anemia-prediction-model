from flask import Flask, request, jsonify, make_response
from flask_cors import CORS
import numpy as np
import pandas as pd
from datetime import datetime, timedelta
import logging
from io import BytesIO
import jwt
from functools import wraps
import os
import psycopg2
from psycopg2 import sql
import hashlib
import uuid
import base64
from PIL import Image
import io

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# Secret key for JWT - in production, use a secure secret key from environment variables
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'your-secret-key-here')
app.config['JWT_ALGORITHM'] = 'HS256'
app.config['JWT_EXPIRATION_DELTA'] = timedelta(hours=24)  # Token valid for 24 hours

# Database connection function
def get_db_connection():
    return psycopg2.connect(
        host="localhost",
        database="anemia_predictor_db",
        user="postgres",
        password="shobi@2003"
    )

# Helper function to hash passwords
def hash_password(password):
    salt = uuid.uuid4().hex
    return hashlib.sha256(salt.encode() + password.encode()).hexdigest() + ':' + salt

# Helper function to log user activities
def log_user_activity(user_id, activity_type, ip_address=None, user_agent=None):
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute('''
            INSERT INTO user_activity_logs (user_id, activity_type, ip_address, user_agent)
            VALUES (%s, %s, %s, %s)
        ''', (user_id, activity_type, ip_address, user_agent))
        conn.commit()
        cur.close()
        conn.close()
        logger.info(f'Logged activity: {activity_type} for user {user_id}')
    except Exception as e:
        logger.error(f'Failed to log user activity: {str(e)}')

# Helper function to check hashed password
def check_password(hashed_password, user_password):
    try:
        if ':' not in hashed_password:
            # Handle legacy password format (plain hash)
            return hashed_password == hashlib.sha256(user_password.encode()).hexdigest()
        
        password, salt = hashed_password.split(':')
        return password == hashlib.sha256(salt.encode() + user_password.encode()).hexdigest()
    except Exception as e:
        logger.error(f"Password check error: {str(e)}")
        return False

# Enable CORS with more specific configuration
# Allow all origins for development (restrict in production)
CORS(app, 
     resources={
         r"/api/*": {
             "origins": "*",  # Allow all origins for development
             "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
             "allow_headers": ["Content-Type", "Authorization"]
         },
         r"/*": {
             "origins": "*",
             "methods": ["GET", "OPTIONS"]
         }
     },
     supports_credentials=True)

# Import prediction model
from models.anemia_predictor import AnemiaPredictor

# Initialize the predictor
predictor = AnemiaPredictor()

# Store predictions in memory (in a real app, use a database)
prediction_history = []

@app.route('/')
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'Anemia Prediction API is running',
        'timestamp': datetime.now().isoformat()
    }), 200

@app.route('/api/user-activities', methods=['GET'])
def get_user_activities():
    """Get all user activities from database"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Get all activities with user details
        cur.execute('''
            SELECT 
                ual.log_id,
                ual.user_id,
                u.name,
                u.email,
                ual.activity_type,
                ual.ip_address,
                ual.user_agent,
                ual.timestamp,
                ual.created_at
            FROM user_activity_logs ual
            JOIN users u ON ual.user_id = u.user_id
            ORDER BY ual.timestamp DESC
        ''')
        
        activities = cur.fetchall()
        
        # Get column names
        cur.execute('''
            SELECT column_name FROM information_schema.columns 
            WHERE table_name = 'user_activity_logs'
            ORDER BY ordinal_position
        ''')
        columns = [col[0] for col in cur.fetchall()]
        
        cur.close()
        conn.close()
        
        # Convert to list of dictionaries
        activities_list = []
        for activity in activities:
            activities_list.append({
                'log_id': activity[0],
                'user_id': activity[1],
                'name': activity[2],
                'email': activity[3],
                'activity_type': activity[4],
                'ip_address': activity[5],
                'user_agent': activity[6],
                'timestamp': activity[7].isoformat() if activity[7] else None,
                'created_at': activity[8].isoformat() if activity[8] else None
            })
        
        return jsonify({
            'success': True,
            'activities': activities_list,
            'total': len(activities_list)
        }), 200
        
    except Exception as e:
        logger.error(f"Get user activities error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to retrieve user activities',
            'details': str(e)
        }), 500

@app.route('/api/logout', methods=['POST'])
def logout():
    try:
        # Get user_id from token if available
        user_id = None
        auth_header = request.headers.get('Authorization')
        
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            is_authenticated, result = check_auth(token)
            if is_authenticated and 'user_id' in result:
                user_id = result['user_id']
                
                # Log logout activity
                ip_address = request.remote_addr
                user_agent = request.headers.get('User-Agent')
                log_user_activity(user_id, 'logout', ip_address, user_agent)
        
        return jsonify({
            'success': True,
            'message': 'Logged out successfully'
        }), 200
        
    except Exception as e:
        logger.error(f"Logout error: {str(e)}")
        return jsonify({
            'error': 'Logout failed',
            'message': str(e)
        }), 500

@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        email = data.get('email')
        password = data.get('password')
        
        if not email or not password:
            return jsonify({'error': 'Email and password are required'}), 400
        
        # Verify credentials from database
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute('SELECT * FROM users WHERE email = %s', (email,))
        user = cur.fetchone()
        cur.close()
        conn.close()
        
        if user and check_password(user[4], password):  # password is at index 4
            user_data = {
                'id': user[0],
                'email': user[2],
                'name': user[1]
            }
            
            # Log login activity
            ip_address = request.remote_addr
            user_agent = request.headers.get('User-Agent')
            log_user_activity(user[0], 'login', ip_address, user_agent)
            
            # Generate JWT token
            token = create_token(user_data['id'], user_data['email'])
            return jsonify({
                'user': user_data,
                'token': token
            }), 200
        
        return jsonify({'error': 'Invalid email or password'}), 401
        
    except Exception as e:
        logger.error(f"Login error: {str(e)}")
        return jsonify({'error': 'Login failed', 'message': str(e)}), 500

# Direct Database Storage Endpoint (No Prediction)
@app.route('/api/store-assessment', methods=['POST'])
def store_assessment_direct():
    """Store health assessment directly to database without prediction"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'error': 'No data provided',
                'message': 'Please provide health data in JSON format'
            }), 400
        
        # Calculate BMI
        height_m = float(data.get('height', 0)) / 100
        weight = float(data.get('weight', 0))
        bmi = round(weight / (height_m ** 2), 2) if height_m > 0 and weight > 0 else None
        
        # Get user_id from token if available
        user_id = None
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            is_authenticated, result = check_auth(token)
            if is_authenticated and 'user_id' in result:
                user_id = result['user_id']
        
        # Save directly to database
        conn = get_db_connection()
        cur = conn.cursor()
        
        cur.execute("""
            INSERT INTO health_assessment (
                age, gender, height_cm, weight_kg, bmi,
                blood_sugar, bp_systolic, bp_diastolic, diet_type,
                iron_intake, vitamin_c_intake, tea_coffee_intake,
                smoking, alcohol_consumption, physical_activity,
                chronic_disease, fatigue, dizziness, hemoglobin_tested,
                prediction_result
            ) VALUES (
                %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
            ) RETURNING assessment_id
        """, (
            data.get('age'),
            data.get('gender'),
            data.get('height'),
            data.get('weight'),
            bmi,
            data.get('bloodSugar'),
            data.get('bloodPressureSystolic'),
            data.get('bloodPressureDiastolic'),
            data.get('dietType'),
            data.get('ironIntake'),
            data.get('vitaminCIntake'),
            data.get('teaCoffeeIntake'),
            'Yes' if data.get('smoking') else 'No',
            'Yes' if data.get('alcohol') else 'No',
            data.get('physicalActivity'),
            'Yes' if data.get('chronicDisease') else 'No',
            data.get('fatigue'),
            data.get('dizziness'),
            data.get('hemoglobin'),
            'Stored Directly'  # Default prediction result
        ))
        
        assessment_id = cur.fetchone()[0]
        conn.commit()
        cur.close()
        conn.close()
        
        logger.info(f"Health assessment stored directly with assessment_id: {assessment_id}")
        
        return jsonify({
            'success': True,
            'message': 'Health assessment stored successfully in database',
            'assessment_id': assessment_id,
            'bmi': bmi
        }), 200
        
    except Exception as e:
        logger.error(f"Direct storage error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to store health assessment',
            'details': str(e)
        }), 500

# Get All Health Assessments
@app.route('/api/assessments', methods=['GET'])
def get_assessments():
    """Get all health assessments from database"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Get all assessments (no authentication required for direct access)
        cur.execute("""
            SELECT * FROM health_assessment 
            ORDER BY created_at DESC
        """)
        
        assessments = cur.fetchall()
        
        # Get column names
        cur.execute("""
            SELECT column_name FROM information_schema.columns 
            WHERE table_name = 'health_assessment'
            ORDER BY ordinal_position
        """)
        columns = [col[0] for col in cur.fetchall()]
        
        cur.close()
        conn.close()
        
        # Convert to list of dictionaries
        assessments_list = []
        for assessment in assessments:
            assessments_list.append(dict(zip(columns, assessment)))
        
        return jsonify({
            'success': True,
            'assessments': assessments_list,
            'total': len(assessments_list)
        }), 200
        
    except Exception as e:
        logger.error(f"Get assessments error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to retrieve assessments',
            'details': str(e)
        }), 500

@app.route('/api/predict', methods=['POST'])
def predict():
    """Main prediction endpoint"""
    try:
        # Get JSON data from request
        data = request.get_json()
        
        logger.info(f"Prediction request received: {data}")
        
        if not data:
            logger.error("No data provided in request")
            return jsonify({
                'error': 'No data provided',
                'message': 'Please provide health data in JSON format'
            }), 400
        
        # Validate required fields
        required_fields = [
            'age', 'gender', 'height', 'weight', 'bloodSugar',
            'bloodPressureSystolic', 'bloodPressureDiastolic',
            'dietType', 'ironIntake', 'vitaminCIntake',
            'teaCoffeeIntake', 'smoking', 'alcohol',
            'physicalActivity', 'menstrualIssues', 'chronicDisease',
            'fatigue', 'dizziness', 'hemoglobin'
        ]
        
        missing_fields = [field for field in required_fields if field not in data or data[field] == '']
        if missing_fields:
            return jsonify({
                'error': 'Missing required fields',
                'missing_fields': missing_fields,
                'message': 'Please provide all required health information'
            }), 400
        
        # Make prediction based on health data
        prediction_result = predictor.predict(data)
        
        # Calculate BMI
        height_m = float(data.get('height')) / 100
        weight = float(data.get('weight'))
        bmi = round(weight / (height_m ** 2), 2)
        
        # Get user_id from token if available
        user_id = None
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            is_authenticated, result = check_auth(token)
            if is_authenticated and 'user_id' in result:
                user_id = result['user_id']
        
        # Save to database
        try:
            conn = get_db_connection()
            cur = conn.cursor()
            
            # Prepare prediction result for storage (convert to JSON string)
            prediction_json = str(prediction_result).replace("'", '"')
            
            cur.execute("""
                INSERT INTO health_assessment (
                    user_id, age, gender, height_cm, weight_kg, bmi,
                    blood_sugar, bp_systolic, bp_diastolic, diet_type,
                    iron_intake, vitamin_c_intake, tea_coffee_intake,
                    smoking, alcohol_consumption, physical_activity,
                    chronic_disease, fatigue, dizziness, hemoglobin_tested,
                    prediction_result
                ) VALUES (
                    %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
                ) RETURNING assessment_id
            """, (
                user_id,
                data.get('age'),
                data.get('gender'),
                data.get('height'),
                data.get('weight'),
                bmi,
                data.get('bloodSugar'),
                data.get('bloodPressureSystolic'),
                data.get('bloodPressureDiastolic'),
                data.get('dietType'),
                data.get('ironIntake'),
                data.get('vitaminCIntake'),
                data.get('teaCoffeeIntake'),
                'Yes' if data.get('smoking') else 'No',
                'Yes' if data.get('alcohol') else 'No',
                data.get('physicalActivity'),
                'Yes' if data.get('chronicDisease') else 'No',
                data.get('fatigue'),
                data.get('dizziness'),
                data.get('hemoglobin'),
                prediction_json
            ))
            
            assessment_id = cur.fetchone()[0]
            conn.commit()
            cur.close()
            conn.close()
            
            logger.info(f"Prediction saved to database with assessment_id: {assessment_id}")
            
        except Exception as db_error:
            logger.error(f"Database save error: {str(db_error)}")
            # Continue with prediction even if DB save fails
        
        # Add to prediction history (backup)
        prediction_entry = {
            'timestamp': datetime.now().isoformat(),
            'input_data': data,
            'prediction': prediction_result
        }
        prediction_history.append(prediction_entry)
        
        logger.info(f"Prediction made for age: {data.get('age')}, gender: {data.get('gender')}")
        
        return jsonify(prediction_result), 200
        
    except ValueError as e:
        logger.error(f"Validation error: {str(e)}")
        return jsonify({
            'error': 'Validation error',
            'message': str(e)
        }), 400
        
    except Exception as e:
        logger.error(f"Prediction error: {str(e)}")
        return jsonify({
            'error': 'Prediction failed',
            'message': 'An error occurred while processing your prediction. Please try again.'
        }), 500

@app.route('/api/predict-image', methods=['POST'])
def predict_from_image():
    """Image-based anemia prediction endpoint"""
    try:
        # Check if image file is present
        if 'image' not in request.files:
            return jsonify({
                'error': 'No image provided',
                'message': 'Please upload an image file for analysis'
            }), 400
        
        file = request.files['image']
        
        if file.filename == '':
            return jsonify({
                'error': 'No file selected',
                'message': 'Please select an image file'
            }), 400
        
        if not file.filename.lower().endswith(('.png', '.jpg', '.jpeg', '.gif', '.bmp')):
            return jsonify({
                'error': 'Invalid file type',
                'message': 'Please upload a valid image file (PNG, JPG, JPEG, GIF, BMP)'
            }), 400
        
        # Get user_id from token if available
        user_id = None
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            is_authenticated, result = check_auth(token)
            if is_authenticated and 'user_id' in result:
                user_id = result['user_id']
        
        # Read and process image
        try:
            # Read image file
            image_bytes = file.read()
            image = Image.open(io.BytesIO(image_bytes))
            
            # Convert to RGB if necessary
            if image.mode != 'RGB':
                image = image.convert('RGB')
            
            # Resize image to standard size for processing
            image = image.resize((224, 224))
            
            # Convert image to numpy array
            image_array = np.array(image)
            
            # Normalize pixel values to 0-1 range
            image_array = image_array.astype(np.float32) / 255.0
            
            logger.info(f"Image processed successfully: {file.filename}, size: {image.size}")
            
        except Exception as img_error:
            logger.error(f"Image processing error: {str(img_error)}")
            return jsonify({
                'error': 'Image processing failed',
                'message': 'Unable to process the uploaded image. Please ensure it\'s a valid image file.'
            }), 400
        
        # Perform image-based prediction
        # For now, we'll simulate the prediction with a mock algorithm
        # In a real implementation, you would use a trained CNN model here
        
        try:
            # Mock prediction based on image analysis
            # This is a simplified algorithm for demonstration
            # In production, replace this with actual ML model inference
            
            # Extract basic features from image (mock analysis)
            avg_red = np.mean(image_array[:, :, 0])
            avg_green = np.mean(image_array[:, :, 1])
            avg_blue = np.mean(image_array[:, :, 2])
            
            # Simple heuristic: pale eyes (higher intensity) might indicate anemia
            eye_intensity = (avg_red + avg_green + avg_blue) / 3
            
            # Calculate risk score based on eye intensity and other factors
            # Higher intensity = paler = higher risk
            base_risk = eye_intensity * 0.6
            
            # Add some randomness for realistic variation
            import random
            random_factor = random.uniform(0.8, 1.2)
            final_risk_score = min(base_risk * random_factor, 0.95)
            
            # Determine anemia status
            anemia_threshold = 0.5
            anemia_status = 'Anemia' if final_risk_score > anemia_threshold else 'No Anemia'
            
            # Generate prediction result
            prediction_result = {
                'anemiaStatus': anemia_status,
                'risk_level': 'High' if final_risk_score > 0.7 else 'Moderate' if final_risk_score > 0.4 else 'Low',
                'risk_score': final_risk_score,
                'confidence': 0.75 + (random.uniform(0, 0.2)),  # 75-95% confidence
                'predicted_hemoglobin': f"{12.0 + (random.uniform(-3, 3)):.1f} g/dL",
                'predicted_symptoms': ['Fatigue', 'Pale appearance', 'Weakness'] if final_risk_score > 0.6 else [],
                'predicted_severity': 'Moderate' if final_risk_score > 0.7 else 'Mild',
                'predicted_iron_level': 'Low' if final_risk_score > 0.6 else 'Normal',
                'predicted_vitamin_level': 'Normal',
                'recommendations': [
                    'Consult with a healthcare provider for proper diagnosis',
                    'Consider getting a blood test for hemoglobin levels',
                    'Increase iron-rich foods in your diet' if final_risk_score > 0.6 else 'Maintain balanced diet'
                ],
                'recommendation': f"Based on the eye analysis, there is a {final_risk_score*100:.1f}% probability of anemia. Please consult with a healthcare professional for proper diagnosis and treatment.",
                'analysis_method': 'Image-based eye analysis',
                'image_features': {
                    'eye_intensity': f"{eye_intensity:.3f}",
                    'avg_red': f"{avg_red:.3f}",
                    'avg_green': f"{avg_green:.3f}",
                    'avg_blue': f"{avg_blue:.3f}"
                }
            }
            
            # Save to database
            try:
                conn = get_db_connection()
                cur = conn.cursor()
                
                # Prepare prediction result for storage
                prediction_json = str(prediction_result).replace("'", '"')
                
                cur.execute("""
                    INSERT INTO health_assessment (
                        user_id, prediction_result, assessment_type, image_data
                    ) VALUES (
                        %s, %s, %s, %s
                    ) RETURNING assessment_id
                """, (
                    user_id,
                    prediction_json,
                    'image_based',
                    file.filename
                ))
                
                assessment_id = cur.fetchone()[0]
                conn.commit()
                cur.close()
                conn.close()
                
                logger.info(f"Image-based prediction saved to database with assessment_id: {assessment_id}")
                
            except Exception as db_error:
                logger.error(f"Database save error: {str(db_error)}")
                # Continue with prediction even if DB save fails
            
            # Add to prediction history (backup)
            prediction_entry = {
                'timestamp': datetime.now().isoformat(),
                'assessment_type': 'image_based',
                'image_filename': file.filename,
                'prediction': prediction_result
            }
            prediction_history.append(prediction_entry)
            
            logger.info(f"Image-based prediction completed for user {user_id or 'anonymous'}")
            
            return jsonify(prediction_result), 200
            
        except Exception as pred_error:
            logger.error(f"Image prediction error: {str(pred_error)}")
            return jsonify({
                'error': 'Prediction analysis failed',
                'message': 'An error occurred during image analysis. Please try again.'
            }), 500
        
    except Exception as e:
        logger.error(f"Image prediction endpoint error: {str(e)}")
        return jsonify({
            'error': 'Image prediction failed',
            'message': 'An unexpected error occurred. Please try again.'
        }), 500

@app.route('/api/predict/batch', methods=['POST'])
def predict_batch():
    """Batch prediction endpoint for multiple records"""
    try:
        data = request.get_json()
        
        if not data or 'records' not in data:
            return jsonify({
                'error': 'Invalid request',
                'message': 'Please provide a "records" array with health data'
            }), 400
        
        records = data['records']
        if not isinstance(records, list) or len(records) == 0:
            return jsonify({
                'error': 'Invalid records',
                'message': 'Records must be a non-empty array'
            }), 400
        
        results = []
        for idx, record in enumerate(records):
            try:
                prediction = predictor.predict(record)
                results.append({
                    'index': idx,
                    'prediction': prediction
                })
            except Exception as e:
                results.append({
                    'index': idx,
                    'error': str(e)
                })
        
        return jsonify({
            'results': results,
            'total': len(results),
            'timestamp': datetime.now().isoformat()
        }), 200
        
    except Exception as e:
        logger.error(f"Batch prediction error: {str(e)}")
        return jsonify({
            'error': 'Batch prediction failed',
            'message': str(e)
        }), 500

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'error': 'Not found',
        'message': 'The requested endpoint does not exist'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'error': 'Internal server error',
        'message': 'An unexpected error occurred'
    }), 500

def create_token(user_id, email):
    """Generate a JWT token for the user"""
    payload = {
        'user_id': user_id,
        'email': email,
        'exp': int((datetime.utcnow() + app.config['JWT_EXPIRATION_DELTA']).timestamp())
    }
    return jwt.encode(payload, app.config['SECRET_KEY'], algorithm=app.config['JWT_ALGORITHM'])

def check_auth(token):
    """Verify JWT token and return user info if valid"""
    if not token:
        logger.warning("No token provided")
        return False, 'No authentication token provided'
    
    try:
        # Decode the token
        payload = jwt.decode(
            token,
            app.config['SECRET_KEY'],
            algorithms=[app.config['JWT_ALGORITHM']]
        )
        logger.info(f"Token validated for user: {payload.get('user_id')}")
        return True, payload
    except jwt.ExpiredSignatureError:
        logger.warning("Token has expired")
        return False, 'Token has expired. Please log in again.'
    except jwt.InvalidTokenError:
        logger.warning("Invalid token provided")
        return False, 'Invalid token. Please log in again.'
    except Exception as e:
        logger.error(f"Token validation error: {str(e)}")
        return False, 'Failed to validate token.'

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({
                'error': 'Unauthorized',
                'message': 'Authentication token is missing or invalid'
            }), 401
            
        token = auth_header.split(' ')[1]
        is_authenticated, result = check_auth(token)
        
        if not is_authenticated:
            return jsonify({
                'error': 'Unauthorized',
                'message': result or 'Invalid or expired token'
            }), 401
            
        # Add user info to the request context
        request.user = result
        return f(*args, **kwargs)
    return decorated

@app.route('/api/export/excel', methods=['GET'])
@token_required
def export_to_excel(current_user):
    """Export all health assessments to Excel from database"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Get all health assessments from database with user info
        cur.execute("""
            SELECT 
                ha.assessment_id,
                ha.user_id,
                u.name as user_name,
                u.email as user_email,
                ha.age,
                ha.gender,
                ha.height_cm,
                ha.weight_kg,
                ha.bmi,
                ha.blood_sugar,
                ha.bp_systolic,
                ha.bp_diastolic,
                ha.hemoglobin,
                ha.diet_type,
                ha.iron_intake,
                ha.vitamin_c_intake,
                ha.tea_coffee_intake,
                ha.smoking,
                ha.alcohol_consumption,
                ha.physical_activity,
                ha.chronic_disease,
                ha.fatigue,
                ha.dizziness,
                ha.menstrual_issues,
                ha.prediction_result,
                ha.created_at
            FROM health_assessment ha
            LEFT JOIN users u ON ha.user_id = u.user_id
            ORDER BY ha.created_at DESC
        """)
        
        assessments = cur.fetchall()
        
        if not assessments:
            logger.warning("Export attempted but no assessments found in database")
            # Return a 200 with an empty Excel file with headers
            output = BytesIO()
            df = pd.DataFrame(columns=[
                'ID', 'User Name', 'Email', 'Date', 'Age', 'Gender', 'Height (cm)', 'Weight (kg)', 'BMI',
                'Blood Sugar', 'BP Systolic', 'BP Diastolic', 'Hemoglobin',
                'Diet Type', 'Iron Intake', 'Vitamin C Intake', 'Tea/Coffee', 'Smoking', 'Alcohol',
                'Physical Activity', 'Chronic Disease', 'Fatigue', 'Dizziness', 'Menstrual Issues',
                'Prediction Result'
            ])
            with pd.ExcelWriter(output, engine='openpyxl') as writer:
                df.to_excel(writer, index=False, sheet_name='Anemia_Assessments')
            
            output.seek(0)
            response = make_response(output.getvalue())
            response.headers['Content-Type'] = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            response.headers['Content-Disposition'] = 'attachment; filename=anemia_assessments_empty.xlsx'
            return response
        
        # Convert database records to DataFrame
        data = []
        for row in assessments:
            data.append({
                'ID': row[0],
                'User Name': row[2] or 'Anonymous',
                'Email': row[3] or 'N/A',
                'Date': row[24].strftime('%Y-%m-%d %H:%M:%S') if row[24] else '',
                'Age': row[4],
                'Gender': row[5],
                'Height (cm)': row[6],
                'Weight (kg)': row[7],
                'BMI': row[8],
                'Blood Sugar (mg/dL)': row[9],
                'BP Systolic': row[10],
                'BP Diastolic': row[11],
                'Hemoglobin (g/dL)': row[12],
                'Diet Type': row[13],
                'Iron Intake': row[14],
                'Vitamin C Intake': row[15],
                'Tea/Coffee': row[16],
                'Smoking': row[17],
                'Alcohol': row[18],
                'Physical Activity': row[19],
                'Chronic Disease': row[20],
                'Fatigue': row[21],
                'Dizziness': row[22],
                'Menstrual Issues': row[23],
                'Prediction Result': row[24] if row[24] else 'Pending'
            })
            
        df = pd.DataFrame(data)
        
        # Create Excel file in memory
        output = BytesIO()
        
        # Create a Pandas Excel writer using openpyxl as the engine
        with pd.ExcelWriter(output, engine='openpyxl') as writer:
            # Write data to the Excel file
            df.to_excel(writer, index=False, sheet_name='Anemia_Assessment')
            
            # Get the workbook and worksheet objects
            workbook = writer.book
            worksheet = writer.sheets['Anemia_Assessment']
            
            # Format headers
            from openpyxl.styles import Font, PatternFill, Border, Side, Alignment
            from openpyxl.utils import get_column_letter
            
            # Format header row
            for cell in worksheet[1]:
                cell.font = Font(bold=True, color="FFFFFF")
                cell.fill = PatternFill(start_color="4472C4", end_color="4472C4", fill_type="solid")
                cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
            
            # Auto-adjust column widths with specific handling for different columns
            for column in worksheet.columns:
                max_length = 0
                column_letter = get_column_letter(column[0].column)
                column_name = column[0].value
                
                # Set specific widths for certain columns
                if column_name in ['Recommendations', 'Detailed Recommendation']:
                    worksheet.column_dimensions[column_letter].width = 40
                    # Enable text wrapping for these columns
                    for cell in column[1:]:  # Skip header
                        cell.alignment = Alignment(wrap_text=True, vertical='top')
                    continue
                    
                # Auto-size other columns
                for cell in column:
                    try:
                        if cell.value is not None:
                            max_length = max(max_length, len(str(cell.value)))
                    except:
                        pass
                
                # Set column width with min and max limits
                adjusted_width = (max_length + 2) * 1.1
                min_width = 10  # Minimum column width
                max_width = 30  # Maximum column width
                
                if column_name in ['Timestamp', 'Gender', 'Anemia Status', 'Risk Level', 'Predicted Severity']:
                    # Set specific widths for these columns
                    worksheet.column_dimensions[column_letter].width = 15
                else:
                    # Auto-size other columns within limits
                    worksheet.column_dimensions[column_letter].width = max(min(adjusted_width, max_width), min_width)
        
        # Prepare the response
        output.seek(0)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        response = make_response(output.getvalue())
        
        # Set headers for file download
        response.headers['Content-Type'] = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        response.headers['Content-Disposition'] = f'attachment; filename=anemia_assessment_{timestamp}.xlsx'
        response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
        response.headers['Pragma'] = 'no-cache'
        response.headers['Expires'] = '0'
        
        return response
        
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        logger.error(f"Excel export error: {str(e)}\n{error_details}")
        return jsonify({
            'error': 'Export failed',
            'message': f'An error occurred while exporting to Excel: {str(e)}',
            'details': str(e)
        }), 500
    finally:
        if 'cur' in locals():
            cur.close()
        if 'conn' in locals():
            conn.close()

# User Registration Endpoint
@app.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['name', 'email', 'password']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({
                    'success': False,
                    'error': f'Missing required field: {field}'
                }), 400
        
        # Check if user already exists
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute('SELECT * FROM users WHERE email = %s', (data['email'],))
        if cur.fetchone() is not None:
            return jsonify({
                'success': False,
                'error': 'Email already registered'
            }), 400
        
        # Hash password and create user
        hashed_password = hash_password(data['password'])
        cur.execute(
            'INSERT INTO users (name, email, password, created_at, updated_at) VALUES (%s, %s, %s, NOW(), NOW()) RETURNING user_id',
            (data['name'], data['email'], hashed_password)
        )
        user_id = cur.fetchone()[0]
        conn.commit()
        
        # Generate JWT token
        token = create_token(user_id, data['email'])
        
        return jsonify({
            'success': True,
            'message': 'User registered successfully',
            'token': token,
            'user': {
                'id': user_id,
                'name': data['name'],
                'email': data['email']
            }
        })
        
    except Exception as e:
        logger.error(f'Registration error: {str(e)}')
        return jsonify({
            'success': False,
            'error': 'Failed to register user',
            'details': str(e)
        }), 500
    finally:
        cur.close()
        conn.close()

# Health Assessment Submission Endpoint
@app.route('/api/health-assessment', methods=['POST'])
@token_required
def submit_health_assessment():
    try:
        data = request.get_json()
        user_id = request.user_id
        
        # Insert health assessment data
        conn = get_db_connection()
        cur = conn.cursor()
        
        cur.execute("""
            INSERT INTO health_assessment (
                user_id, age, gender, height_cm, weight_kg, bmi,
                blood_sugar, bp_systolic, bp_diastolic, diet_type,
                iron_intake, vitamin_c_intake, tea_coffee_intake,
                smoking, alcohol_consumption, physical_activity,
                chronic_disease, fatigue, dizziness, hemoglobin_tested,
                prediction_result
            ) VALUES (
                %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
            ) RETURNING assessment_id
        """, (
            user_id,
            data.get('age'),
            data.get('gender'),
            data.get('height_cm'),
            data.get('weight_kg'),
            data.get('bmi'),
            data.get('blood_sugar'),
            data.get('bp_systolic'),
            data.get('bp_diastolic'),
            data.get('diet_type'),
            data.get('iron_intake'),
            data.get('vitamin_c_intake'),
            data.get('tea_coffee_intake'),
            data.get('smoking'),
            data.get('alcohol_consumption'),
            data.get('physical_activity'),
            data.get('chronic_disease'),
            data.get('fatigue'),
            data.get('dizziness'),
            data.get('hemoglobin_tested'),
            data.get('prediction_result')
        ))
        
        assessment_id = cur.fetchone()[0]
        conn.commit()
        
        return jsonify({
            'success': True,
            'message': 'Health assessment submitted successfully',
            'assessment_id': assessment_id
        })
        
    except Exception as e:
        logger.error(f'Health assessment error: {str(e)}')
        return jsonify({
            'success': False,
            'error': 'Failed to submit health assessment',
            'details': str(e)
        }), 500
    finally:
        cur.close()
        conn.close()

# Contact Form Submission Endpoint
@app.route('/api/contact', methods=['POST'])
def submit_contact():
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['name', 'email', 'message']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({
                    'success': False,
                    'error': f'Missing required field: {field}'
                }), 400
        
        # Get user_id if user is logged in
        auth_header = request.headers.get('Authorization')
        user_id = None
        
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            user_info = check_auth(token)
            if user_info and 'user_id' in user_info:
                user_id = user_info['user_id']
        
        # Insert contact message
        conn = get_db_connection()
        cur = conn.cursor()
        
        cur.execute(
            'INSERT INTO contact_messages (name, email, message) VALUES (%s, %s, %s) RETURNING message_id',
            (data['name'], data['email'], data['message'])
        )
        
        message_id = cur.fetchone()[0]
        conn.commit()
        
        return jsonify({
            'success': True,
            'message': 'Message sent successfully',
            'message_id': message_id
        })
        
    except Exception as e:
        logger.error(f'Contact form error: {str(e)}')
        return jsonify({
            'success': False,
            'error': 'Failed to send message',
            'details': str(e)
        }), 500
    finally:
        cur.close()
        conn.close()

# Profile Endpoint - Update user profile
@app.route('/api/profile', methods=['GET', 'PUT'])
@token_required
def profile(current_user):
    """Get or update user profile"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        if request.method == 'GET':
            # Get user profile
            cur.execute('SELECT user_id, name, email FROM users WHERE user_id = %s', (current_user['user_id'],))
            user = cur.fetchone()
            
            if not user:
                return jsonify({'error': 'User not found'}), 404
            
            return jsonify({
                'id': user[0],
                'name': user[1],
                'email': user[2]
            }), 200
            
        elif request.method == 'PUT':
            # Update user profile
            data = request.get_json()
            name = data.get('name')
            
            if not name:
                return jsonify({'error': 'Name is required'}), 400
            
            # Update user in database
            cur.execute(
                'UPDATE users SET name = %s WHERE user_id = %s RETURNING user_id, name, email',
                (name, current_user['user_id'])
            )
            updated_user = cur.fetchone()
            conn.commit()
            
            if not updated_user:
                return jsonify({'error': 'User not found'}), 404
            
            # Log profile update activity
            ip_address = request.remote_addr
            user_agent = request.headers.get('User-Agent')
            log_user_activity(current_user['user_id'], 'profile_update', ip_address, user_agent)
            
            return jsonify({
                'id': updated_user[0],
                'name': updated_user[1],
                'email': updated_user[2],
                'message': 'Profile updated successfully'
            }), 200
            
    except Exception as e:
        logger.error(f"Profile error: {str(e)}")
        return jsonify({
            'error': 'Profile operation failed',
            'message': str(e)
        }), 500
    finally:
        cur.close()
        conn.close()

# Change Password Endpoint
@app.route('/api/change-password', methods=['POST'])
@token_required
def change_password(current_user):
    """Change user password"""
    try:
        data = request.get_json()
        current_password = data.get('currentPassword')
        new_password = data.get('newPassword')
        
        if not current_password or not new_password:
            return jsonify({
                'success': False,
                'error': 'Current password and new password are required'
            }), 400
        
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Get current user password
        cur.execute('SELECT password FROM users WHERE user_id = %s', (current_user['user_id'],))
        user = cur.fetchone()
        
        if not user:
            return jsonify({
                'success': False,
                'error': 'User not found'
            }), 404
        
        # Verify current password
        if not check_password(user[0], current_password):
            return jsonify({
                'success': False,
                'error': 'Current password is incorrect'
            }), 401
        
        # Hash new password and update
        hashed_new_password = hash_password(new_password)
        cur.execute(
            'UPDATE users SET password = %s, updated_at = NOW() WHERE user_id = %s',
            (hashed_new_password, current_user['user_id'])
        )
        conn.commit()
        
        # Log password change activity
        ip_address = request.remote_addr
        user_agent = request.headers.get('User-Agent')
        log_user_activity(current_user['user_id'], 'password_change', ip_address, user_agent)
        
        return jsonify({
            'success': True,
            'message': 'Password changed successfully'
        }), 200
        
    except Exception as e:
        logger.error(f"Change password error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to change password',
            'message': str(e)
        }), 500
    finally:
        cur.close()
        conn.close()

# Delete Account Endpoint
@app.route('/api/delete-account', methods=['DELETE'])
@token_required
def delete_account(current_user):
    """Delete user account and all associated data"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Log account deletion before deleting (so we have the record)
        ip_address = request.remote_addr
        user_agent = request.headers.get('User-Agent')
        log_user_activity(current_user['user_id'], 'account_deleted', ip_address, user_agent)
        
        # Delete user's health assessments first (foreign key constraint)
        cur.execute('DELETE FROM health_assessment WHERE user_id = %s', (current_user['user_id'],))
        
        # Delete user's activity logs
        cur.execute('DELETE FROM user_activity_logs WHERE user_id = %s', (current_user['user_id'],))
        
        # Delete the user
        cur.execute('DELETE FROM users WHERE user_id = %s', (current_user['user_id'],))
        
        conn.commit()
        
        return jsonify({
            'success': True,
            'message': 'Account deleted successfully'
        }), 200
        
    except Exception as e:
        logger.error(f"Delete account error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to delete account',
            'message': str(e)
        }), 500
    finally:
        cur.close()
        conn.close()

# Save Assessment to Excel Endpoint
@app.route('/api/save-to-excel', methods=['POST'])
def save_to_excel():
    """Save health assessment data to Excel file"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'success': False,
                'error': 'No data provided'
            }), 400
        
        # Calculate BMI
        height_m = float(data.get('height', 0)) / 100
        weight = float(data.get('weight', 0))
        bmi = round(weight / (height_m ** 2), 2) if height_m > 0 and weight > 0 else None
        
        # Prepare data for Excel
        row = {
            'Timestamp': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
            'Name': data.get('name', ''),
            'Email': data.get('email', ''),
            'Phone': data.get('phone', ''),
            'Age': data.get('age', ''),
            'Gender': data.get('gender', ''),
            'Height (cm)': data.get('height', ''),
            'Weight (kg)': data.get('weight', ''),
            'BMI': bmi,
            'Blood Sugar (mg/dL)': data.get('bloodSugar', ''),
            'Systolic BP': data.get('bloodPressureSystolic', ''),
            'Diastolic BP': data.get('bloodPressureDiastolic', ''),
            'Hemoglobin': data.get('hemoglobin', ''),
            'Diet Type': data.get('dietType', ''),
            'Iron Intake': data.get('ironIntake', ''),
            'Vitamin C Intake': data.get('vitaminCIntake', ''),
            'Tea/Coffee Intake': data.get('teaCoffeeIntake', ''),
            'Smoking': data.get('smoking', ''),
            'Alcohol': data.get('alcohol', ''),
            'Physical Activity': data.get('physicalActivity', ''),
            'Chronic Disease': data.get('chronicDisease', ''),
            'Fatigue': data.get('fatigue', ''),
            'Dizziness': data.get('dizziness', ''),
            'Menstrual Issues': data.get('menstrualIssues', ''),
            'Prediction Result': data.get('predictionResult', ''),
            'Confidence Score': data.get('confidenceScore', ''),
            'Risk Factors': ', '.join(data.get('riskFactors', [])) if isinstance(data.get('riskFactors'), list) else data.get('riskFactors', '')
        }
        
        # Excel file path
        excel_dir = os.path.join(os.path.dirname(__file__), 'excel_exports')
        os.makedirs(excel_dir, exist_ok=True)
        excel_file = os.path.join(excel_dir, 'anemia_assessments.xlsx')
        
        # Check if file exists
        if os.path.exists(excel_file):
            # Read existing data
            df_existing = pd.read_excel(excel_file)
            df_new = pd.DataFrame([row])
            df_combined = pd.concat([df_existing, df_new], ignore_index=True)
        else:
            # Create new file
            df_combined = pd.DataFrame([row])
        
        # Save to Excel with formatting
        with pd.ExcelWriter(excel_file, engine='openpyxl') as writer:
            df_combined.to_excel(writer, index=False, sheet_name='Assessments')
            
            # Format the Excel
            from openpyxl.styles import Font, PatternFill, Border, Side, Alignment
            from openpyxl.utils import get_column_letter
            
            workbook = writer.book
            worksheet = writer.sheets['Assessments']
            
            # Format header row
            for cell in worksheet[1]:
                cell.font = Font(bold=True, color="FFFFFF")
                cell.fill = PatternFill(start_color="2D7D9A", end_color="2D7D9A", fill_type="solid")
                cell.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)
            
            # Auto-adjust column widths
            for column in worksheet.columns:
                max_length = 0
                column_letter = get_column_letter(column[0].column)
                
                for cell in column:
                    try:
                        if cell.value is not None:
                            max_length = max(max_length, len(str(cell.value)))
                    except:
                        pass
                
                adjusted_width = min((max_length + 2) * 1.1, 30)
                worksheet.column_dimensions[column_letter].width = max(adjusted_width, 10)
        
        logger.info(f"Assessment saved to Excel: {excel_file}")
        
        return jsonify({
            'success': True,
            'message': 'Assessment saved to Excel successfully',
            'file_path': excel_file,
            'row_count': len(df_combined)
        }), 200
        
    except Exception as e:
        logger.error(f"Save to Excel error: {str(e)}")
        import traceback
        error_details = traceback.format_exc()
        logger.error(f"Traceback: {error_details}")
        return jsonify({
            'error': 'Failed to save to Excel',
            'details': str(e)
        }), 500

# ==================== DATABASE QUERY ENDPOINTS ====================

# Get All Users Query
@app.route('/api/users', methods=['GET'])
@token_required
def get_all_users(current_user):
    """Get all users from database"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        cur.execute('''
            SELECT user_id, name, email, created_at, updated_at 
            FROM users 
            ORDER BY created_at DESC
        ''')
        users = cur.fetchall()
        
        users_list = []
        for user in users:
            users_list.append({
                'id': user[0],
                'name': user[1],
                'email': user[2],
                'created_at': user[3].isoformat() if user[3] else None,
                'updated_at': user[4].isoformat() if user[4] else None
            })
        
        return jsonify({
            'success': True,
            'users': users_list,
            'total': len(users_list)
        }), 200
        
    except Exception as e:
        logger.error(f"Get all users error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to retrieve users',
            'message': str(e)
        }), 500
    finally:
        cur.close()
        conn.close()


# Get User by ID Query
@app.route('/api/users/<int:user_id>', methods=['GET'])
@token_required
def get_user_by_id(current_user, user_id):
    """Get specific user by ID"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        cur.execute('''
            SELECT user_id, name, email, created_at, updated_at 
            FROM users 
            WHERE user_id = %s
        ''', (user_id,))
        user = cur.fetchone()
        
        if not user:
            return jsonify({
                'success': False,
                'error': 'User not found'
            }), 404
        
        return jsonify({
            'success': True,
            'user': {
                'id': user[0],
                'name': user[1],
                'email': user[2],
                'created_at': user[3].isoformat() if user[3] else None,
                'updated_at': user[4].isoformat() if user[4] else None
            }
        }), 200
        
    except Exception as e:
        logger.error(f"Get user by ID error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to retrieve user',
            'message': str(e)
        }), 500
    finally:
        cur.close()
        conn.close()


# Get User Assessments Query
@app.route('/api/users/<int:user_id>/assessments', methods=['GET'])
@token_required
def get_user_assessments(current_user, user_id):
    """Get all health assessments for a specific user"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Check if user exists
        cur.execute('SELECT user_id FROM users WHERE user_id = %s', (user_id,))
        if not cur.fetchone():
            return jsonify({
                'success': False,
                'error': 'User not found'
            }), 404
        
        # Get all assessments for the user
        cur.execute('''
            SELECT * FROM health_assessment 
            WHERE user_id = %s 
            ORDER BY created_at DESC
        ''', (user_id,))
        assessments = cur.fetchall()
        
        # Get column names
        cur.execute('''
            SELECT column_name FROM information_schema.columns 
            WHERE table_name = 'health_assessment'
            ORDER BY ordinal_position
        ''')
        columns = [col[0] for col in cur.fetchall()]
        
        assessments_list = []
        for assessment in assessments:
            assessment_dict = {}
            for i, col in enumerate(columns):
                value = assessment[i]
                if isinstance(value, datetime):
                    value = value.isoformat()
                assessment_dict[col] = value
            assessments_list.append(assessment_dict)
        
        return jsonify({
            'success': True,
            'assessments': assessments_list,
            'total': len(assessments_list),
            'user_id': user_id
        }), 200
        
    except Exception as e:
        logger.error(f"Get user assessments error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to retrieve assessments',
            'message': str(e)
        }), 500
    finally:
        cur.close()
        conn.close()


# Get Analytics Summary Query
@app.route('/api/analytics/summary', methods=['GET'])
@token_required
def get_analytics_summary(current_user):
    """Get analytics summary statistics"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Total users count
        cur.execute('SELECT COUNT(*) FROM users')
        total_users = cur.fetchone()[0]
        
        # Total assessments count
        cur.execute('SELECT COUNT(*) FROM health_assessment')
        total_assessments = cur.fetchone()[0]
        
        # Assessments by result (if prediction_result column exists)
        try:
            cur.execute('''
                SELECT prediction_result, COUNT(*) 
                FROM health_assessment 
                GROUP BY prediction_result
            ''')
            results_by_type = cur.fetchall()
        except:
            results_by_type = []
        
        # Recent assessments (last 7 days)
        cur.execute('''
            SELECT COUNT(*) FROM health_assessment 
            WHERE created_at >= NOW() - INTERVAL '7 days'
        ''')
        recent_assessments = cur.fetchone()[0]
        
        # User activity summary
        cur.execute('''
            SELECT activity_type, COUNT(*) 
            FROM user_activity_logs 
            WHERE timestamp >= NOW() - INTERVAL '30 days'
            GROUP BY activity_type
        ''')
        activity_summary = cur.fetchall()
        
        return jsonify({
            'success': True,
            'analytics': {
                'total_users': total_users,
                'total_assessments': total_assessments,
                'recent_assessments_7d': recent_assessments,
                'assessments_by_result': {result[0]: result[1] for result in results_by_type} if results_by_type else {},
                'activity_summary': {activity[0]: activity[1] for activity in activity_summary}
            }
        }), 200
        
    except Exception as e:
        logger.error(f"Get analytics summary error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to retrieve analytics',
            'message': str(e)
        }), 500
    finally:
        cur.close()
        conn.close()


# Delete Assessment Query
@app.route('/api/assessments/<int:assessment_id>', methods=['DELETE'])
@token_required
def delete_assessment(current_user, assessment_id):
    """Delete a specific health assessment"""
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Check if assessment exists and belongs to user
        cur.execute('''
            SELECT assessment_id FROM health_assessment 
            WHERE assessment_id = %s AND user_id = %s
        ''', (assessment_id, current_user['user_id']))
        
        if not cur.fetchone():
            return jsonify({
                'success': False,
                'error': 'Assessment not found or access denied'
            }), 404
        
        # Delete the assessment
        cur.execute('DELETE FROM health_assessment WHERE assessment_id = %s', (assessment_id,))
        conn.commit()
        
        # Log the activity
        ip_address = request.remote_addr
        user_agent = request.headers.get('User-Agent')
        log_user_activity(current_user['user_id'], 'assessment_deleted', ip_address, user_agent)
        
        return jsonify({
            'success': True,
            'message': 'Assessment deleted successfully',
            'assessment_id': assessment_id
        }), 200
        
    except Exception as e:
        logger.error(f"Delete assessment error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to delete assessment',
            'message': str(e)
        }), 500
    finally:
        cur.close()
        conn.close()


# Search Users Query
@app.route('/api/users/search', methods=['GET'])
@token_required
def search_users(current_user):
    """Search users by name or email"""
    try:
        query = request.args.get('q', '')
        
        if not query:
            return jsonify({
                'success': False,
                'error': 'Search query is required'
            }), 400
        
        conn = get_db_connection()
        cur = conn.cursor()
        
        cur.execute('''
            SELECT user_id, name, email, created_at 
            FROM users 
            WHERE name ILIKE %s OR email ILIKE %s
            ORDER BY created_at DESC
        ''', (f'%{query}%', f'%{query}%'))
        
        users = cur.fetchall()
        
        users_list = []
        for user in users:
            users_list.append({
                'id': user[0],
                'name': user[1],
                'email': user[2],
                'created_at': user[3].isoformat() if user[3] else None
            })
        
        return jsonify({
            'success': True,
            'users': users_list,
            'total': len(users_list),
            'query': query
        }), 200
        
    except Exception as e:
        logger.error(f"Search users error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Failed to search users',
            'message': str(e)
        }), 500
    finally:
        cur.close()
        conn.close()


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)