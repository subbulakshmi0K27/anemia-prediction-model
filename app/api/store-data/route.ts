import { NextResponse } from 'next/server';
import { createHealthAssessment } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    console.log('Received data:', data); // Debug log
    
    // Validate required fields
    const requiredFields = [
      'age', 'gender', 'height', 'weight', 'bloodSugar', 
      'bloodPressureSystolic', 'bloodPressureDiastolic'
    ];
    
    const missingFields = requiredFields.filter(field => !(field in data));
    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      );
    }

    // Store data directly in database without prediction
    const assessment = await createHealthAssessment({
      age: parseInt(data.age),
      gender: data.gender,
      hemoglobin: data.hemoglobin === 'low' ? 10.5 : data.hemoglobin === 'high' ? 15.5 : 12.5,
      mcv: 85.0,
      mch: 28.5,
      mchc: 33.5,
      rdw: 13.5,
      heightCm: parseFloat(data.height),
      weightKg: parseFloat(data.weight),
      bloodSugar: parseFloat(data.bloodSugar),
      bpSystolic: parseInt(data.bloodPressureSystolic),
      bpDiastolic: parseInt(data.bloodPressureDiastolic),
      dietType: data.dietType,
      ironIntake: data.ironIntake,
      vitaminCIntake: data.vitaminCIntake,
      teaCoffeeIntake: data.teaCoffeeIntake,
      smokingStatus: data.smoking,
      alcoholConsumption: data.alcohol,
      physicalActivity: data.physicalActivity,
      menstrualIssues: data.menstrualIssues === 'none' ? 'no' : data.menstrualIssues,
      chronicDisease: data.chronicDisease,
      fatigue: data.fatigue,
      dizziness: data.dizziness,
      hemoglobinTested: data.hemoglobin,
      predictionResult: 'Pending', // No prediction - just storing data
      confidenceScore: null,
      userId: 1 // Default user ID - you can get this from authentication
    });

    console.log('Data stored successfully:', assessment); // Debug log

    return NextResponse.json({
      message: 'Health assessment data stored successfully',
      assessmentId: assessment.id,
      storedAt: new Date().toISOString()
    }, { status: 201 });
  } catch (error) {
    console.error('Error storing health assessment:', error);
    return NextResponse.json(
      { error: 'Failed to store assessment data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
