import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { UpdatePracticeDefinitionSchema } from '@/lib/validations';
import { z } from 'zod';

// GET /api/practices/[id] - Get a single practice definition
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const practice = await prisma.practiceDefinition.findUnique({
      where: { id },
      include: {
        sessions: {
          orderBy: { startAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!practice) {
      return NextResponse.json(
        { error: 'Practice not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(practice);
  } catch (error) {
    console.error('Error fetching practice:', error);
    return NextResponse.json(
      { error: 'Failed to fetch practice' },
      { status: 500 }
    );
  }
}

// PATCH /api/practices/[id] - Update a practice definition
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validated = UpdatePracticeDefinitionSchema.parse(body);

    const practice = await prisma.practiceDefinition.update({
      where: { id },
      data: validated,
    });

    return NextResponse.json(practice);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error updating practice:', error);
    return NextResponse.json(
      { error: 'Failed to update practice' },
      { status: 500 }
    );
  }
}

// DELETE /api/practices/[id] - Delete a practice definition
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.practiceDefinition.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting practice:', error);
    return NextResponse.json(
      { error: 'Failed to delete practice' },
      { status: 500 }
    );
  }
}
