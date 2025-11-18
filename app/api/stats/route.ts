import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateOverallStreak, calculatePracticeStreak } from '@/lib/streak';

// GET /api/stats - Get statistics for a member
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get('memberId');

    if (!memberId) {
      return NextResponse.json(
        { error: 'memberId is required' },
        { status: 400 }
      );
    }

    // Fetch all sessions for the member
    const sessions = await prisma.practiceSession.findMany({
      where: { memberId },
      orderBy: { startAt: 'desc' },
    });

    // Calculate overall streak
    const overallStreak = calculateOverallStreak(sessions);

    // Get practice-specific stats
    const practices = await prisma.practiceDefinition.findMany({
      include: {
        sessions: {
          where: { memberId },
          orderBy: { startAt: 'desc' },
        },
      },
    });

    const practiceStats = practices
      .filter((p) => p.sessions.length > 0)
      .map((practice) => {
        const streak = calculatePracticeStreak(sessions, practice.id);
        const totalMinutes = practice.sessions.reduce(
          (sum, s) => sum + (s.durationMinutes || 0),
          0
        );

        return {
          practiceId: practice.id,
          practiceKey: practice.key,
          practiceName: practice.name,
          category: practice.category,
          totalSessions: practice.sessions.length,
          totalMinutes,
          currentStreak: streak.currentStreak,
          longestStreak: streak.longestStreak,
          lastPracticeDate: streak.lastPracticeDate,
        };
      })
      .sort((a, b) => b.totalSessions - a.totalSessions);

    return NextResponse.json({
      overall: overallStreak,
      practices: practiceStats,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    );
  }
}
