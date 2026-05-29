import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const data = await request.json();

    // Validate required fields
    const requiredFields = ['hemoglobin', 'hematocrit', 'rbcCount'];
    const missingFields = requiredFields.filter(field => !data[field]);
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(', ')}` },
        { status: 400 }
      );
    }

    // Store CRT results using raw SQL query
    const result = await prisma.$queryRaw<any[]>`
      INSERT INTO crt_results (
        user_id, assessment_id, prediction_result, assessment_date, hemoglobin, hematocrit, rbc_count, wbc_count, platelet_count,
        mcv, mch, mchc, rdw, iron, ferritin, vitamin_b12, folate,
        tibc, uibc, transferrin_sat, crp, esr, reticulocyte_count,
        anemia_type, severity, notes, test_date, created_at, updated_at
      ) VALUES (
        ${data.userId || null}, ${data.assessmentId || null}, ${data.predictionResult || null}, ${data.assessmentDate || null}, ${data.hemoglobin}, ${data.hematocrit}, 
        ${data.rbcCount}, ${data.wbcCount}, ${data.plateletCount}, ${data.mcv}, ${data.mch}, ${data.mchc}, ${data.rdw},
        ${data.iron || null}, ${data.ferritin || null}, ${data.vitaminB12 || null}, ${data.folate || null},
        ${data.tibc || null}, ${data.uiBC || null}, ${data.transferrinSat || null}, ${data.crp || null}, ${data.esr || null}, 
        ${data.reticulocyteCount || null}, ${data.anemiaType || null}, ${data.severity || null}, ${data.notes || null}, NOW(), NOW()
      )
      RETURNING id, hemoglobin, hematocrit, anemia_type, severity, test_date, prediction_result, assessment_date
    `;

    return NextResponse.json({
      success: true,
      message: 'CRT results saved successfully',
      data: result[0]
    });

  } catch (error) {
    console.error('CRT results creation error:', error);
    return NextResponse.json(
      { error: 'Failed to save CRT results' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const assessmentId = searchParams.get('assessmentId');

    // Build WHERE clause dynamically
    let whereClause = '';
    if (userId && assessmentId) {
      whereClause = `WHERE cr.user_id = ${parseInt(userId)} AND cr.assessment_id = ${parseInt(assessmentId)}`;
    } else if (userId) {
      whereClause = `WHERE cr.user_id = ${parseInt(userId)}`;
    } else if (assessmentId) {
      whereClause = `WHERE cr.assessment_id = ${parseInt(assessmentId)}`;
    }

    // Get CRT results using raw SQL query
    const crtResults = await prisma.$queryRaw<any[]>`
      SELECT 
        cr.id,
        cr.user_id,
        cr.assessment_id,
        cr.prediction_result,
        cr.assessment_date,
        cr.hemoglobin,
        cr.hematocrit,
        cr.rbc_count,
        cr.wbc_count,
        cr.platelet_count,
        cr.mcv,
        cr.mch,
        cr.mchc,
        cr.rdw,
        cr.iron,
        cr.ferritin,
        cr.vitamin_b12,
        cr.folate,
        cr.tibc,
        cr.uibc,
        cr.transferrin_sat,
        cr.crp,
        cr.esr,
        cr.reticulocyte_count,
        cr.anemia_type,
        cr.severity,
        cr.notes,
        cr.test_date,
        cr.created_at,
        u.name as user_name,
        u.email as user_email,
        ha.id as assessment_id
      FROM crt_results cr
      LEFT JOIN users u ON cr.user_id = u.id
      LEFT JOIN health_assessment ha ON cr.assessment_id = ha.id
      ${whereClause}
      ORDER BY cr.test_date DESC, cr.created_at DESC
      LIMIT 50
    `;

    return NextResponse.json({
      success: true,
      crtResults: crtResults,
      total: crtResults.length
    });

  } catch (error) {
    console.error('Error fetching CRT results:', error);
    return NextResponse.json(
      { error: 'Failed to fetch CRT results' },
      { status: 500 }
    );
  }
}
