import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const { name, email, phone } = await request.json();

    // Simple validation - just check if fields exist
    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and email are required' },
        { status: 400 }
      );
    }

    // Store using raw SQL query
    const result = await prisma.$queryRaw<any[]>`
      INSERT INTO contacts (name, email, phone, created_at)
      VALUES (${name}, ${email}, ${phone || null}, NOW())
      RETURNING id, name, email, phone, created_at
    `;

    return NextResponse.json({
      success: true,
      message: 'Contact saved successfully',
      data: result[0]
    });

  } catch (error) {
    console.error('Contact creation error:', error);
    return NextResponse.json(
      { error: 'Failed to save contact' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    // Get all contacts using raw SQL query
    const contacts = await prisma.$queryRaw<any[]>`
      SELECT id, name, email, phone, created_at
      FROM contacts
      ORDER BY created_at DESC
      LIMIT 50
    `;

    return NextResponse.json({
      success: true,
      contacts: contacts,
      total: contacts.length
    });

  } catch (error) {
    console.error('Error fetching contacts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contacts' },
      { status: 500 }
    );
  }
}
