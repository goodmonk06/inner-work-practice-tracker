import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { UpdatePracticeGoalSchema } from '@/lib/validations/goal.schemas';
import { goalService } from '@/lib/services/goal.service';
import { emitEvent } from '@/lib/events';
import { z } from 'zod';

// GET /api/goals/[id] - Get a single goal
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const goal = await prisma.practiceGoal.findUnique({
      where: { id },
      include: {
        practice: true,
        sessions: {
          orderBy: { startAt: 'desc' },
          take: 10,
        },
        milestones: {
          orderBy: { achievedAt: 'desc' },
        },
      },
    });

    if (!goal) {
      return NextResponse.json(
        { error: 'Goal not found' },
        { status: 404 }
      );
    }

    // Calculate current progress
    const currentValue = await goalService.calculateGoalProgress(id);
    const progress = Math.min(100, Math.round((currentValue / goal.targetValue) * 100));

    return NextResponse.json({
      ...goal,
      progress,
    });
  } catch (error) {
    console.error('Error fetching goal:', error);
    return NextResponse.json(
      { error: 'Failed to fetch goal' },
      { status: 500 }
    );
  }
}

// PATCH /api/goals/[id] - Update a goal
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const validated = UpdatePracticeGoalSchema.parse(body);

    const updateData: any = { ...validated };
    if (validated.targetDate) {
      updateData.targetDate = new Date(validated.targetDate);
    }

    const goal = await prisma.practiceGoal.update({
      where: { id },
      data: updateData,
      include: {
        practice: true,
      },
    });

    return NextResponse.json(goal);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error updating goal:', error);
    return NextResponse.json(
      { error: 'Failed to update goal' },
      { status: 500 }
    );
  }
}

// DELETE /api/goals/[id] - Delete a goal
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.practiceGoal.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting goal:', error);
    return NextResponse.json(
      { error: 'Failed to delete goal' },
      { status: 500 }
    );
  }
}
