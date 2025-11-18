import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { emitEvent } from '@/lib/events';

// POST /api/goals/[id]/complete - Mark a goal as completed
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const goal = await prisma.practiceGoal.update({
      where: { id },
      data: {
        completedAt: new Date(),
        isActive: false,
      },
      include: {
        practice: true,
      },
    });

    // Emit event
    await emitEvent('goal.completed', goal.memberId, {
      goalId: goal.id,
      goalType: goal.goalType,
      targetValue: goal.targetValue,
      currentValue: goal.currentValue,
      daysToComplete: Math.floor(
        (goal.completedAt!.getTime() - goal.startDate.getTime()) / (1000 * 60 * 60 * 24)
      ),
    });

    return NextResponse.json(goal);
  } catch (error) {
    console.error('Error completing goal:', error);
    return NextResponse.json(
      { error: 'Failed to complete goal' },
      { status: 500 }
    );
  }
}
