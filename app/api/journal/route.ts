import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { CreateJournalEntrySchema } from '@/lib/validations/journal.schemas';
import { z } from 'zod';

// GET /api/journal - List journal entries for a member
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get('memberId');
    const sessionId = searchParams.get('sessionId');
    const limit = searchParams.get('limit');

    if (!memberId) {
      return NextResponse.json(
        { error: 'memberId is required' },
        { status: 400 }
      );
    }

    const entries = await prisma.practiceJournalEntry.findMany({
      where: {
        memberId,
        ...(sessionId && { sessionId }),
      },
      include: {
        session: {
          include: {
            practice: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      ...(limit && { take: parseInt(limit) }),
    });

    return NextResponse.json(entries);
  } catch (error) {
    console.error('Error fetching journal entries:', error);
    return NextResponse.json(
      { error: 'Failed to fetch journal entries' },
      { status: 500 }
    );
  }
}

// POST /api/journal - Create a new journal entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = CreateJournalEntrySchema.parse(body);

    const entry = await prisma.practiceJournalEntry.create({
      data: validated,
      include: {
        session: {
          include: {
            practice: true,
          },
        },
      },
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error creating journal entry:', error);
    return NextResponse.json(
      { error: 'Failed to create journal entry' },
      { status: 500 }
    );
  }
}
