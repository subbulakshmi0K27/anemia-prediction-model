import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

interface HealthDataInput {
  gender: string;
  hemoglobin: string | number;
  mch: string | number;
  mchc: string | number;
  mcv: string | number;
  name?: string;
  age: string | number;
  rbcCount: string | number;
  hct: string | number;
  serumIron: string | number;
  tibc: string | number;
  transferrinSat: string | number;
  ferritin: string | number;
  reticulocyteCount: string | number;
  vitaminB12: string | number;
  folate: string | number;
  ironIntake: string;
  symptoms: string;
  medicalHistory: string;
  physicalActivity: string;
}

export async function POST(request: Request) {
  try {
    const data: HealthDataInput = await request.json();
    
    // Create a new record in the health_data table
    const query = `
      INSERT INTO health_data (
        gender, hemoglobin, mch, mchc, mcv, name, age, rbc_count, hct, 
        serum_iron, tibc, transferrin_sat, ferritin, reticulocyte_count, 
        vitamin_b12, folate, iron_intake, symptoms, medical_history, physical_activity
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 
        $11, $12, $13, $14, $15, $16, $17, $18, $19, $20
      )
      RETURNING *;
    `;

    const params = [
      data.gender,
      parseFloat(data.hemoglobin as string) || 0,
      parseFloat(data.mch as string) || 0,
      parseFloat(data.mchc as string) || 0,
      parseFloat(data.mcv as string) || 0,
      data.name || 'Anonymous',
      parseInt(data.age as string) || 0,
      parseFloat(data.rbcCount as string) || 0,
      parseFloat(data.hct as string) || 0,
      parseFloat(data.serumIron as string) || 0,
      parseFloat(data.tibc as string) || 0,
      parseFloat(data.transferrinSat as string) || 0,
      parseFloat(data.ferritin as string) || 0,
      parseFloat(data.reticulocyteCount as string) || 0,
      parseFloat(data.vitaminB12 as string) || 0,
      parseFloat(data.folate as string) || 0,
      data.ironIntake || 'unknown',
      data.symptoms || '',
      data.medicalHistory || '',
      data.physicalActivity || 'moderate'
    ];

    // Execute the raw SQL query
    const result = await prisma.$queryRawUnsafe(query, ...params);

    // Here you can add your prediction logic
    // For now, we'll just return the saved record
    return NextResponse.json({ 
      success: true, 
      data: result,
      // Add prediction results here later
    });

  } catch (error) {
    console.error('Error saving health data:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to save health data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
