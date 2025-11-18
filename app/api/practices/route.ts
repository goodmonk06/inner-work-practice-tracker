import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { CreatePracticeDefinitionSchema } from '@/lib/validations';
import { z } from 'zod';

// GET /api/practices - List all practice definitions
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const communityId = searchParams.get('communityId');

    type PracticeCategory = 'meditation' | 'breath' | 'movement' | 'other';

    const practices = await prisma.practiceDefinition.findMany({
      where: {
        ...(category && { category: category as PracticeCategory }),
        ...(communityId && { communityId }),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { sessions: true },
        },
      },
    });

    return NextResponse.json(practices);
  } catch (error) {
    console.error('Error fetching practices:', error);
    return NextResponse.json(
      { error: 'Failed to fetch practices' },
      { status: 500 }
    );
  }
}

// POST /api/practices - Create a new practice definition
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = CreatePracticeDefinitionSchema.parse(body);

    const practice = await prisma.practiceDefinition.create({
      data: validated,
    });

    return NextResponse.json(practice, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error creating practice:', error);
    return NextResponse.json(
      { error: 'Failed to create practice' },
      { status: 500 }
    );
  }
}
