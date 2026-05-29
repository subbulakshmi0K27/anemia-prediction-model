import { NextResponse } from 'next/server';
import { getAnemiaStats } from '../../../lib/db';
import prisma from '@/lib/db';

// Enable CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function GET() {
  try {
    const stats = await getAnemiaStats();
    
    return new NextResponse(JSON.stringify(stats), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        ...corsHeaders
      },
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Internal server error' }),
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders
        },
      }
    );
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    console.log('Analytics data received:', data);
    
    // Store analytics event in database
    const analyticsEvent = await prisma.analyticsEvent.create({
      data: {
        eventType: data.eventType || 'page_view',
        page: data.page || '/',
        userId: data.userId || null,
        sessionId: data.sessionId || null,
        userAgent: data.userAgent || '',
        ipAddress: data.ipAddress || '',
        metadata: data.metadata || {},
        createdAt: new Date()
      }
    });

    console.log('Analytics event stored successfully:', analyticsEvent);

    return NextResponse.json({
      message: 'Analytics data stored successfully',
      eventId: analyticsEvent.id,
      storedAt: new Date().toISOString()
    }, { status: 201 });

  } catch (error) {
    console.error('Error storing analytics:', error);
    return NextResponse.json(
      { error: 'Failed to store analytics data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// Handle OPTIONS method for CORS preflight
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      ...corsHeaders
    },
  });
}
