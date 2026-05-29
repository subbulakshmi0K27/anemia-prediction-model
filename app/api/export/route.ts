import { NextResponse } from 'next/server';
import { getAnemiaStats, getHealthAssessments } from '@/lib/db';
import prisma from '@/lib/db';

export async function GET() {
  try {
    const stats = await getAnemiaStats();
    const assessments = await getHealthAssessments();
    
    // Get all analytics events
    const analyticsEvents = await prisma.analyticsEvent.findMany({
      orderBy: { createdAt: 'desc' },
      take: 1000 // Get last 1000 events
    });
    
    // Get all contact messages
    const contactMessages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        }
      }
    });
    
    // Get all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });
    
    // Create comprehensive Excel report
    let csvContent = 'COMPREHENSIVE ANEMIA PREDICTION SYSTEM REPORT\n';
    csvContent += `Generated on,${new Date().toLocaleString('en-IN')}\n\n`;
    
    // SUMMARY STATISTICS
    csvContent += 'Metric,Value\n';
    csvContent += `Total Assessments,${stats.totalAssessments}\n`;
    csvContent += `Positive Cases (Anemic),${stats.positiveCases}\n`;
    csvContent += `Negative Cases (Non-Anemic),${stats.negativeCases}\n`;
    csvContent += `Total Users,${users.length}\n`;
    csvContent += `Total Contact Messages,${contactMessages.length}\n`;
    csvContent += `Total Analytics Events,${analyticsEvents.length}\n\n`;
    
    // USER REGISTRATIONS
    csvContent += 'User ID,Name,Email,Registration Date\n';
    
    users.forEach((user: any) => {
      const row = [
        user.id,
        user.name.replace(/"/g, '""'),
        user.email.replace(/"/g, '""'),
        new Date(user.createdAt).toLocaleString('en-IN')
      ].map(field => `"${field}"`).join(',');
      
      csvContent += row + '\n';
    });
    
    // CONTACT MESSAGES
    csvContent += '\nMessage ID,User Name,User Email,Subject,Message,Message Date\n';
    
    contactMessages.forEach((message: any) => {
      const row = [
        message.id,
        (message.user?.name || 'Guest').replace(/"/g, '""'),
        (message.user?.email || message.email || 'N/A').replace(/"/g, '""'),
        (message.subject || 'N/A').replace(/"/g, '""'),
        message.message.replace(/"/g, '""'),
        new Date(message.createdAt).toLocaleString('en-IN')
      ].map(field => `"${field}"`).join(',');
      
      csvContent += row + '\n';
    });
    
    // DEMOGRAPHIC ANALYSIS
    csvContent += '\nGender,Count\n';
    stats.genderStats.forEach(stat => {
      csvContent += `${stat.gender},${stat.count}\n`;
    });
    
    csvContent += '\nAge Group,Count,Positive Cases\n';
    stats.ageGroups.forEach(group => {
      csvContent += `${group.ageGroup},${group.count},${group.positiveCases}\n`;
    });
    
    csvContent += '\nSmoking Status,Count\n';
    stats.smokingStats.forEach(stat => {
      csvContent += `${stat.smokingStatus},${stat.count}\n`;
    });
    
    csvContent += '\nAlcohol Consumption,Count\n';
    stats.alcoholStats.forEach(stat => {
      csvContent += `${stat.alcoholConsumption},${stat.count}\n`;
    });

    // DETAILED HEALTH ASSESSMENTS
    csvContent += '\nAssessment ID,User ID,Name,Email,Age,Gender,Height (cm),Weight (kg),BMI,Blood Sugar,BP Systolic,BP Diastolic,Hemoglobin,Diet Type,Iron Intake,Vitamin C Intake,Tea/Coffee,Smoking,Alcohol,Physical Activity,Menstrual Issues,Chronic Disease,Fatigue,Dizziness,Prediction Result,Assessment Date\n';
    
    assessments.forEach((assessment: any) => {
      const user = assessment.user || {};
      const row = [
        assessment.id,
        user.id || 'N/A',
        user.name || 'N/A',
        user.email || 'N/A',
        assessment.age || 'N/A',
        assessment.gender || 'N/A',
        assessment.height_cm || 'N/A',
        assessment.weight_kg || 'N/A',
        assessment.bmi || 'N/A',
        assessment.blood_sugar || 'N/A',
        assessment.bp_systolic || 'N/A',
        assessment.bp_diastolic || 'N/A',
        assessment.hemoglobin || 'N/A',
        assessment.diet_type || 'N/A',
        assessment.iron_intake || 'N/A',
        assessment.vitamin_c_intake || 'N/A',
        assessment.tea_coffee_intake || 'N/A',
        assessment.smoking_status || 'N/A',
        assessment.alcohol_consumption || 'N/A',
        assessment.physical_activity || 'N/A',
        assessment.menstrual_issues || 'N/A',
        assessment.chronic_disease || 'N/A',
        assessment.fatigue || 'N/A',
        assessment.dizziness || 'N/A',
        assessment.prediction_result || 'Pending',
        new Date(assessment.created_at).toLocaleString('en-IN')
      ].map(field => `"${field}"`).join(',');
      
      csvContent += row + '\n';
    });

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="comprehensive-anemia-report.csv"',
      },
    });
  } catch (error) {
    console.error('Error exporting comprehensive data:', error);
    return NextResponse.json(
      { error: 'Failed to export comprehensive data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
