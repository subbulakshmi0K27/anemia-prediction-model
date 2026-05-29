-- Database Tables for Anemia Prediction Project
-- PostgreSQL Schema with Smoking and Alcohol Consumption

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Health Assessments table
CREATE TABLE health_assessment (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    age INTEGER NOT NULL,
    gender VARCHAR(10) NOT NULL,
    hemoglobin DECIMAL(5,2) NOT NULL,
    mcv DECIMAL(5,2) NOT NULL,
    mch DECIMAL(5,2) NOT NULL,
    mchc DECIMAL(5,2) NOT NULL,
    rdw DECIMAL(5,2) NOT NULL,
    
    -- New fields for lifestyle factors
    smoking_status VARCHAR(50) NOT NULL, -- 'Never', 'Former smoker', 'Current smoker'
    alcohol_consumption VARCHAR(50) NOT NULL, -- 'Never', 'Social drinker', 'Regular drinker', 'Heavy drinker'
    
    prediction_result VARCHAR(20) NOT NULL, -- 'Anemic' or 'Non-Anemic'
    confidence_score DECIMAL(5,4),
    assessment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Contact Messages table
CREATE TABLE contact_messages (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255),
    message TEXT NOT NULL,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Analytics Summary table (optional for caching)
CREATE TABLE analytics_summary (
    id SERIAL PRIMARY KEY,
    total_assessments INTEGER DEFAULT 0,
    positive_cases INTEGER DEFAULT 0,
    negative_cases INTEGER DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_health_assessment_user_id ON health_assessment(user_id);
CREATE INDEX idx_health_assessment_prediction ON health_assessment(prediction_result);
CREATE INDEX idx_health_assessment_date ON health_assessment(assessment_date);
CREATE INDEX idx_health_assessment_smoking ON health_assessment(smoking_status);
CREATE INDEX idx_health_assessment_alcohol ON health_assessment(alcohol_consumption);
CREATE INDEX idx_contact_messages_user_id ON contact_messages(user_id);
CREATE INDEX idx_contact_messages_sent_at ON contact_messages(sent_at);

-- Trigger to update updated_at column
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_health_assessment_updated_at BEFORE UPDATE ON health_assessment
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_contact_messages_updated_at BEFORE UPDATE ON contact_messages
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Sample data insertion with new fields
INSERT INTO users (name, email, password) VALUES 
('Admin User', 'admin@example.com', 'hashed_password_here'),
('Test User', 'test@example.com', 'hashed_password_here');

INSERT INTO health_assessment (user_id, age, gender, hemoglobin, mcv, mch, mchc, rdw, tea_coffee_intake, smoking_status, alcohol_consumption, menstrual_issues, chronic_disease, fatigue, dizziness, prediction_result, confidence_score) VALUES
(1, 25, 'Female', 10.5, 80.2, 27.1, 33.8, 14.5, 'yes', 'yes', 'yes', 'yes', 'no', 'yes', 'no', 'Anemic', 0.8542),
(1, 30, 'Male', 14.2, 88.5, 29.8, 33.6, 13.2, 'no', 'no', 'no', 'no', 'no', 'no', 'no', 'Non-Anemic', 0.9234),
(2, 22, 'Female', 11.8, 82.1, 27.8, 33.9, 13.8, 'yes', 'yes', 'yes', 'no', 'yes', 'yes', 'yes', 'Anemic', 0.7891);
