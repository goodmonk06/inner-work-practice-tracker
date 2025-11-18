import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { CreatePracticeGoalSchema } from '@/lib/validations/goal.schemas';
import { goalService } from '@/lib/services/goal.service';
import { emitEvent } from '@/lib/events';
import { z } from 'zod';

// GET /api/goals - List goals for a member
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get('memberId');
    const practiceId = searchParams.get('practiceId');
    const status = searchParams.get('status'); // 'active', 'completed', 'abandoned', 'all'

    if (!memberId) {
      return NextResponse.json(
        { error: 'memberId is required' },
        { status: 400 }
      );
    }

    let where: any = { memberId };

    if (practiceId) {
      where.practiceId = practiceId;
    }

    if (status === 'active') {
      where.isActive = true;
      where.completedAt = null;
      where.abandonedAt = null;
    } else if (status === 'completed') {
      where.completedAt = { not: null };
    } else if (status === 'abandoned') {
      where.abandonedAt = { not: null };
    }

    const goals = await prisma.practiceGoal.findMany({
      where,
      include: {
        practice: true,
        _count: {
          select: { sessions: true, milestones: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate progress for each goal
    const goalsWithProgress = await Promise.all(
      goals.map(async (goal) => {
        const progress = (goal.currentValue / goal.targetValue) * 100;
        return {
          ...goal,
          progress: Math.min(100, Math.round(progress)),
        };
      })
    );

    return NextResponse.json(goalsWithProgress);
  } catch (error) {
    console.error('Error fetching goals:', error);
    return NextResponse.json(
      { error: 'Failed to fetch goals' },
      { status: 500 }
    );
  }
}

// POST /api/goals - Create a new goal
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = CreatePracticeGoalSchema.parse(body);

    const createData: any = {
      memberId: validated.memberId,
      title: validated.title,
      goalType: validated.goalType,
      targetValue: validated.targetValue,
      startDate: new Date(validated.startDate),
      descriptionMarkdown: validated.descriptionMarkdown,
      reminderEnabled: validated.reminderEnabled,
    };

    if (validated.practiceId) {
      createData.practiceId = validated.practiceId;
    }
    if (validated.targetDate) {
      createData.targetDate = new Date(validated.targetDate);
    }
    if (validated.metadata) {
      createData.metadata = validated.metadata;
    }

    const goal = await prisma.practiceGoal.create({
      data: createData,
      include: {
        practice: true,
      },
    });

    // Emit event
    await emitEvent('goal.created', validated.memberId, {
      goalId: goal.id,
      goalType: goal.goalType,
      targetValue: goal.targetValue,
    });

    return NextResponse.json(goal, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error creating goal:', error);
    return NextResponse.json(
      { error: 'Failed to create goal' },
      { status: 500 }
    );
  }
}
