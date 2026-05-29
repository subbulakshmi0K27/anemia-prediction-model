import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { name, email, phone, source } = await request.json();

    // Validate required fields
    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existingLead = await prisma.contactLeads.findUnique({
      where: { email }
    });

    if (existingLead) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      );
    }

    // Create new contact lead
    const contactLead = await prisma.contactLeads.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        phone: phone ? phone.trim() : null,
        source: source || 'website'
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Contact information saved successfully',
      data: {
        id: contactLead.id,
        name: contactLead.name,
        email: contactLead.email,
        phone: contactLead.phone,
        source: contactLead.source,
        status: contactLead.status,
        createdAt: contactLead.createdAt
      }
    });

  } catch (error) {
    console.error('Contact lead creation error:', error);
    return NextResponse.json(
      { error: 'Failed to save contact information' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const source = searchParams.get('source');

    const whereClause: any = {};
    if (status) whereClause.status = status;
    if (source) whereClause.source = source;

    const contactLeads = await prisma.contactLeads.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      take: 50
    });

    return NextResponse.json({
      success: true,
      leads: contactLeads,
      total: contactLeads.length
    });

  } catch (error) {
    console.error('Error fetching contact leads:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contact leads' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const { id, status, notes } = await request.json();

    if (!id) {
      return NextResponse.json(
        { error: 'Lead ID is required' },
        { status: 400 }
      );
    }

    const updatedLead = await prisma.contactLeads.update({
      where: { id: parseInt(id) },
      data: {
        ...(status && { status }),
        ...(notes && { notes })
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Lead updated successfully',
      data: updatedLead
    });

  } catch (error) {
    console.error('Lead update error:', error);
    return NextResponse.json(
      { error: 'Failed to update lead' },
      { status: 500 }
    );
  }
}
