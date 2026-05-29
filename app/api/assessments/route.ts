import { NextResponse } from 'next/server';
import { 
  createHealthAssessment, 
  getHealthAssessmentsByUserId,
  getHealthAssessmentById
} from '../../../lib/db';
import prisma from '../../../lib/db';

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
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

    // Handle user creation or retrieval
    let userId = data.userId;
    
    if (!userId || userId === '1') {
      // Create or get a user based on email
      let user = null;
      
      // If email is provided, try to find existing user or create new one
      if (data.email && data.email !== 'guest@anemia-prediction.com') {
        user = await prisma.user.findFirst({
          where: { email: data.email }
        });
        
        if (!user) {
          user = await prisma.user.create({
            data: {
              name: data.name || 'User',
              email: data.email,
              password: 'default_password_hash' // Default password for guest users
            }
          });
        }
      } else {
        // Use default guest user
        user = await prisma.user.findFirst({
          where: { email: 'guest@anemia-prediction.com' }
        });
        
        if (!user) {
          user = await prisma.user.create({
            data: {
              name: data.name || 'Guest User',
              email: 'guest@anemia-prediction.com',
              password: 'default_password_hash' // Default password for guest users
            }
          });
        }
      }
      
      userId = user.id;
    } else {
      // Verify user exists
      const user = await prisma.user.findUnique({
        where: { id: parseInt(userId) }
      });
      
      if (!user) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        );
      }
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
      menstrualIssues: data.menstrualIssues,
      chronicDisease: data.chronicDisease,
      fatigue: data.fatigue,
      dizziness: data.dizziness,
      hemoglobinTested: data.hemoglobin,
      predictionResult: data.predictionResult || 'Pending',
      confidenceScore: data.confidenceScore ? parseFloat(data.confidenceScore) : null,
      userId: parseInt(userId)
    });

    return NextResponse.json({
      message: 'Health assessment data stored successfully',
      assessmentId: assessment.id,
      userId: userId,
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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get('userId');
  const assessmentId = searchParams.get('id');

  try {
    if (assessmentId) {
      // Get single assessment by ID
      const assessment = await getHealthAssessmentById(parseInt(assessmentId));
      if (!assessment) {
        return NextResponse.json(
          { error: 'Assessment not found' },
          { status: 404 }
        );
      }
      return NextResponse.json(assessment);
    } 
    
    if (userId) {
      // Get all assessments for a user
      const assessments = await getHealthAssessmentsByUserId(parseInt(userId));
      return NextResponse.json(assessments);
    }

    return NextResponse.json(
      { error: 'Either userId or id parameter is required' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error fetching health assessments:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
