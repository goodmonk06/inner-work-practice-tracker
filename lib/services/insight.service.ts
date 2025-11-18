import { prisma } from '@/lib/prisma';
import { InsightType, Priority } from '@prisma/client';
import { startOfDay, subDays, differenceInDays } from 'date-fns';

export class InsightService {
  /**
   * Generate insights for a member based on their practice patterns
   */
  async generateInsightsForMember(memberId: string): Promise<void> {
    const sessions = await prisma.practiceSession.findMany({
      where: { memberId },
      orderBy: { startAt: 'desc' },
      take: 100,
      include: { practice: true },
    });

    if (sessions.length === 0) return;

    // Generate various types of insights
    await Promise.all([
      this.detectPatterns(memberId, sessions),
      this.generateRecommendations(memberId, sessions),
      this.detectWarnings(memberId, sessions),
      this.detectCorrelations(memberId, sessions),
    ]);
  }

  /**
   * Detect practice patterns
   */
  private async detectPatterns(memberId: string, sessions: any[]) {
    // Pattern: Time of day preference
    const hourCounts: Record<string, number> = {};
    sessions.forEach((s) => {
      const hour = new Date(s.startAt).getHours();
      const period =
        hour < 6 ? 'early morning' :
        hour < 12 ? 'morning' :
        hour < 17 ? 'afternoon' :
        hour < 21 ? 'evening' : 'night';
      hourCounts[period] = (hourCounts[period] || 0) + 1;
    });

    const preferredTime = Object.entries(hourCounts).sort((a, b) => b[1] - a[1])[0];
    if (preferredTime && preferredTime[1] > sessions.length * 0.4) {
      await this.createInsight({
        memberId,
        insightType: 'pattern_detected',
        title: 'Time Preference Detected',
        contentMarkdown: `You tend to practice in the **${preferredTime[0]}** (${preferredTime[1]} of your last ${sessions.length} sessions).`,
        priority: 'low',
        dataSnapshot: { hourCounts },
      });
    }

    // Pattern: Day of week preference
    const dayOfWeek = sessions.map((s) => new Date(s.startAt).getDay());
    const weekendCount = dayOfWeek.filter((d) => d === 0 || d === 6).length;
    const weekdayCount = sessions.length - weekendCount;

    if (weekendCount > weekdayCount * 1.5) {
      await this.createInsight({
        memberId,
        insightType: 'pattern_detected',
        title: 'Weekend Warrior',
        contentMarkdown: `You practice significantly more on **weekends** (${weekendCount} sessions) compared to weekdays (${weekdayCount} sessions).`,
        priority: 'low',
        dataSnapshot: { weekendCount, weekdayCount },
      });
    }
  }

  /**
   * Generate recommendations based on practice history
   */
  private async generateRecommendations(memberId: string, sessions: any[]) {
    // Recommendation: Practice variety
    const practiceTypes = new Set(sessions.map((s) => s.practice.category));
    if (practiceTypes.size === 1 && sessions.length > 10) {
      await this.createInsight({
        memberId,
        insightType: 'recommendation',
        title: 'Try Practice Variety',
        contentMarkdown: `You've been focused on **${Array.from(practiceTypes)[0]}** practice. Consider exploring other modalities like breathwork, movement, or journaling to diversify your practice.`,
        priority: 'medium',
      });
    }

    // Recommendation: Session duration
    const avgDuration =
      sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0) / sessions.length;
    if (avgDuration < 10 && sessions.length > 5) {
      await this.createInsight({
        memberId,
        insightType: 'recommendation',
        title: 'Extend Your Sessions',
        contentMarkdown: `Your average session is **${Math.round(avgDuration)} minutes**. Consider gradually extending to 15-20 minutes for deeper practice.`,
        priority: 'medium',
        dataSnapshot: { avgDuration },
      });
    }
  }

  /**
   * Detect potential issues or warnings
   */
  private async detectWarnings(memberId: string, sessions: any[]) {
    if (sessions.length < 3) return;

    // Warning: Declining frequency
    const recentSessions = sessions.slice(0, 10);
    const olderSessions = sessions.slice(10, 20);

    if (olderSessions.length > 0) {
      const recentDays = differenceInDays(
        new Date(recentSessions[0].startAt),
        new Date(recentSessions[recentSessions.length - 1].startAt)
      ) || 1;

      const olderDays = differenceInDays(
        new Date(olderSessions[0].startAt),
        new Date(olderSessions[olderSessions.length - 1].startAt)
      ) || 1;

      const recentFreq = recentSessions.length / recentDays;
      const olderFreq = olderSessions.length / olderDays;

      if (recentFreq < olderFreq * 0.5) {
        await this.createInsight({
          memberId,
          insightType: 'warning',
          title: 'Practice Frequency Declining',
          contentMarkdown: `Your practice frequency has decreased. You were practicing **${olderFreq.toFixed(1)}x per day** but recently only **${recentFreq.toFixed(1)}x per day**. Consider setting a reminder or goal to maintain consistency.`,
          priority: 'high',
          dataSnapshot: { recentFreq, olderFreq },
        });
      }
    }
  }

  /**
   * Detect correlations in practice data
   */
  private async detectCorrelations(memberId: string, sessions: any[]) {
    // Filter sessions with mood data
    const moodSessions = sessions.filter(
      (s) => s.moodBefore !== null && s.moodAfter !== null
    );

    if (moodSessions.length < 5) return;

    // Group by practice type and calculate mood improvements
    const practiceTypeMoodChanges: Record<string, number[]> = {};

    moodSessions.forEach((s) => {
      const change = (s.moodAfter || 0) - (s.moodBefore || 0);
      const category = s.practice.category;
      if (!practiceTypeMoodChanges[category]) {
        practiceTypeMoodChanges[category] = [];
      }
      practiceTypeMoodChanges[category].push(change);
    });

    // Find practice type with best mood improvement
    const avgImprovements = Object.entries(practiceTypeMoodChanges).map(
      ([category, changes]) => ({
        category,
        avg: changes.reduce((a, b) => a + b, 0) / changes.length,
        count: changes.length,
      })
    );

    const best = avgImprovements.sort((a, b) => b.avg - a.avg)[0];

    if (best && best.avg > 1.5 && best.count >= 3) {
      await this.createInsight({
        memberId,
        insightType: 'correlation',
        title: 'Mood Boost Detected',
        contentMarkdown: `**${best.category}** practice consistently improves your mood by an average of **${best.avg.toFixed(1)} points** (based on ${best.count} sessions).`,
        priority: 'medium',
        dataSnapshot: { practiceTypeMoodChanges, bestPractice: best },
      });
    }
  }

  /**
   * Create an insight if it doesn't already exist
   */
  private async createInsight(data: {
    memberId: string;
    insightType: InsightType;
    title: string;
    contentMarkdown: string;
    priority: Priority;
    dataSnapshot?: any;
  }) {
    // Check if similar insight exists recently
    const existing = await prisma.practiceInsight.findFirst({
      where: {
        memberId: data.memberId,
        insightType: data.insightType,
        title: data.title,
        createdAt: { gte: subDays(new Date(), 30) },
      },
    });

    if (existing) return;

    await prisma.practiceInsight.create({
      data: {
        ...data,
        dataSnapshot: data.dataSnapshot || undefined,
      },
    });
  }

  /**
   * Get unread insights for a member
   */
  async getUnreadInsights(memberId: string) {
    return prisma.practiceInsight.findMany({
      where: {
        memberId,
        isRead: false,
        isDismissed: false,
      },
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
    });
  }

  /**
   * Mark insight as read
   */
  async markAsRead(insightId: string) {
    return prisma.practiceInsight.update({
      where: { id: insightId },
      data: { isRead: true },
    });
  }
}

export const insightService = new InsightService();
