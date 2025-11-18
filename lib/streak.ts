import { PracticeSession } from '@prisma/client';
import { startOfDay, differenceInDays } from 'date-fns';

/**
 * Calculate streak data for a list of practice sessions
 * Sessions should be ordered by startAt DESC
 */
export function calculateStreak(sessions: PracticeSession[]) {
  if (sessions.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalPractices: 0,
      lastPracticeDate: null,
    };
  }

  // Get unique practice days (normalized to start of day)
  const practiceDays = sessions
    .map((s) => startOfDay(s.startAt).getTime())
    .filter((value, index, self) => self.indexOf(value) === index)
    .sort((a, b) => b - a); // Sort descending (most recent first)

  const today = startOfDay(new Date()).getTime();
  const lastPracticeDay = practiceDays[0];

  // Calculate current streak
  let currentStreak = 0;
  const daysSinceLastPractice = differenceInDays(today, lastPracticeDay);

  // Current streak is valid if last practice was today or yesterday
  if (daysSinceLastPractice <= 1) {
    let streakDate = lastPracticeDay;
    currentStreak = 1;

    for (let i = 1; i < practiceDays.length; i++) {
      const daysDiff = differenceInDays(streakDate, practiceDays[i]);

      if (daysDiff === 1) {
        currentStreak++;
        streakDate = practiceDays[i];
      } else {
        break;
      }
    }
  }

  // Calculate longest streak
  let longestStreak = 1;
  let tempStreak = 1;

  for (let i = 1; i < practiceDays.length; i++) {
    const daysDiff = differenceInDays(practiceDays[i - 1], practiceDays[i]);

    if (daysDiff === 1) {
      tempStreak++;
      longestStreak = Math.max(longestStreak, tempStreak);
    } else {
      tempStreak = 1;
    }
  }

  return {
    currentStreak,
    longestStreak,
    totalPractices: sessions.length,
    lastPracticeDate: new Date(lastPracticeDay),
  };
}

/**
 * Calculate overall streak across all practices for a member
 */
export function calculateOverallStreak(sessions: PracticeSession[]) {
  return calculateStreak(sessions);
}

/**
 * Calculate streak for a specific practice
 */
export function calculatePracticeStreak(
  sessions: PracticeSession[],
  practiceId: string
) {
  const practiceSessions = sessions.filter((s) => s.practiceId === practiceId);
  return calculateStreak(practiceSessions);
}
