import { prisma } from '@/lib/prisma';
import { PracticeGoal, GoalType } from '@prisma/client';
import { startOfDay, differenceInDays, differenceInWeeks } from 'date-fns';

export class GoalService {
  /**
   * Calculate current progress for a goal based on recent sessions
   */
  async calculateGoalProgress(goalId: string): Promise<number> {
    const goal = await prisma.practiceGoal.findUnique({
      where: { id: goalId },
    });

    if (!goal) {
      throw new Error('Goal not found');
    }

    const sessions = await prisma.practiceSession.findMany({
      where: {
        goalId,
        startAt: { gte: goal.startDate },
      },
      orderBy: { startAt: 'desc' },
    });

    let currentValue = 0;

    switch (goal.goalType) {
      case 'streak_days':
        currentValue = this.calculateStreakDays(sessions);
        break;

      case 'total_sessions':
        currentValue = sessions.length;
        break;

      case 'total_minutes':
        currentValue = sessions.reduce(
          (sum, session) => sum + (session.durationMinutes || 0),
          0
        );
        break;

      case 'frequency_weekly':
        currentValue = this.calculateWeeklyFrequency(sessions, goal.startDate);
        break;

      case 'custom':
        // Custom logic can be added via metadata
        currentValue = goal.currentValue;
        break;
    }

    // Update the goal's current value
    await prisma.practiceGoal.update({
      where: { id: goalId },
      data: { currentValue },
    });

    return currentValue;
  }

  /**
   * Check if a goal is completed and mark it if so
   */
  async checkAndCompleteGoal(goalId: string): Promise<boolean> {
    const currentValue = await this.calculateGoalProgress(goalId);
    const goal = await prisma.practiceGoal.findUnique({
      where: { id: goalId },
    });

    if (!goal) return false;

    if (currentValue >= goal.targetValue && !goal.completedAt) {
      await prisma.practiceGoal.update({
        where: { id: goalId },
        data: {
          completedAt: new Date(),
          isActive: false,
        },
      });

      // Emit goal completed event
      // await this.emitGoalCompletedEvent(goal);

      return true;
    }

    return false;
  }

  /**
   * Get active goals for a member
   */
  async getActiveGoals(memberId: string, practiceId?: string) {
    return prisma.practiceGoal.findMany({
      where: {
        memberId,
        ...(practiceId && { practiceId }),
        isActive: true,
        completedAt: null,
        abandonedAt: null,
      },
      include: {
        practice: true,
        _count: {
          select: { sessions: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Get completed goals for a member
   */
  async getCompletedGoals(memberId: string) {
    return prisma.practiceGoal.findMany({
      where: {
        memberId,
        completedAt: { not: null },
      },
      include: {
        practice: true,
      },
      orderBy: { completedAt: 'desc' },
    });
  }

  /**
   * Calculate streak days from sessions
   */
  private calculateStreakDays(sessions: any[]): number {
    if (sessions.length === 0) return 0;

    const practiceDays = sessions
      .map((s) => startOfDay(s.startAt).getTime())
      .filter((value, index, self) => self.indexOf(value) === index)
      .sort((a, b) => b - a);

    const today = startOfDay(new Date()).getTime();
    const lastPracticeDay = practiceDays[0];

    if (differenceInDays(today, lastPracticeDay) > 1) {
      return 0;
    }

    let streak = 1;
    let streakDate = lastPracticeDay;

    for (let i = 1; i < practiceDays.length; i++) {
      if (differenceInDays(streakDate, practiceDays[i]) === 1) {
        streak++;
        streakDate = practiceDays[i];
      } else {
        break;
      }
    }

    return streak;
  }

  /**
   * Calculate average weekly frequency
   */
  private calculateWeeklyFrequency(sessions: any[], startDate: Date): number {
    if (sessions.length === 0) return 0;

    const weeks = Math.max(1, differenceInWeeks(new Date(), startDate) + 1);
    return Math.round((sessions.length / weeks) * 10) / 10;
  }
}

export const goalService = new GoalService();
