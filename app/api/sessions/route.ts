import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { CreatePracticeSessionSchema } from '@/lib/validations';
import { z } from 'zod';

// GET /api/sessions - List practice sessions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get('memberId');
    const practiceId = searchParams.get('practiceId');
    const limit = searchParams.get('limit');

    const sessions = await prisma.practiceSession.findMany({
      where: {
        ...(memberId && { memberId }),
        ...(practiceId && { practiceId }),
      },
      orderBy: { startAt: 'desc' },
      ...(limit && { take: parseInt(limit) }),
      include: {
        practice: true,
      },
    });

    return NextResponse.json(sessions);
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sessions' },
      { status: 500 }
    );
  }
}

// POST /api/sessions - Create a new practice session
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = CreatePracticeSessionSchema.parse(body);

    // Calculate duration if both startAt and endAt are provided
    let durationMinutes = validated.durationMinutes;
    if (!durationMinutes && validated.endAt) {
      const start = new Date(validated.startAt);
      const end = new Date(validated.endAt);
      durationMinutes = Math.round((end.getTime() - start.getTime()) / (1000 * 60));
    }

    const session = await prisma.practiceSession.create({
      data: {
        ...validated,
        startAt: new Date(validated.startAt),
        endAt: validated.endAt ? new Date(validated.endAt) : null,
        durationMinutes,
      },
      include: {
        practice: true,
      },
    });

    return NextResponse.json(session, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error creating session:', error);
    return NextResponse.json(
      { error: 'Failed to create session' },
      { status: 500 }
    );
  }
}
