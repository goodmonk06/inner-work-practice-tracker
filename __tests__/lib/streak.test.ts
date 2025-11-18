import { calculateStreak } from '@/lib/streak';
import { PracticeSession } from '@prisma/client';

describe('calculateStreak', () => {
  const createSession = (daysAgo: number): PracticeSession => {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    date.setHours(10, 0, 0, 0);

    return {
      id: `session-${daysAgo}`,
      memberId: 'member-1',
      practiceId: 'practice-1',
      startAt: date,
      endAt: new Date(date.getTime() + 20 * 60000),
      durationMinutes: 20,
      notesMarkdown: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  };

  it('should return zero streak for empty sessions', () => {
    const result = calculateStreak([]);
    expect(result.currentStreak).toBe(0);
    expect(result.longestStreak).toBe(0);
    expect(result.totalPractices).toBe(0);
    expect(result.lastPracticeDate).toBeNull();
  });

  it('should calculate current streak correctly', () => {
    const sessions = [
      createSession(0), // today
      createSession(1), // yesterday
      createSession(2), // 2 days ago
    ];

    const result = calculateStreak(sessions);
    expect(result.currentStreak).toBe(3);
    expect(result.longestStreak).toBe(3);
    expect(result.totalPractices).toBe(3);
  });

  it('should break streak when a day is missed', () => {
    const sessions = [
      createSession(0), // today
      createSession(1), // yesterday
      createSession(3), // 3 days ago (gap)
      createSession(4), // 4 days ago
    ];

    const result = calculateStreak(sessions);
    expect(result.currentStreak).toBe(2);
    expect(result.longestStreak).toBe(2);
  });

  it('should calculate longest streak correctly', () => {
    const sessions = [
      createSession(0), // today
      createSession(5), // 5 days ago (gap)
      createSession(6), // 6 days ago
      createSession(7), // 7 days ago
      createSession(8), // 8 days ago
    ];

    const result = calculateStreak(sessions);
    expect(result.currentStreak).toBe(1);
    expect(result.longestStreak).toBe(4); // days 5-8
  });

  it('should handle multiple sessions on the same day', () => {
    const date = new Date();
    const sessions = [
      createSession(0),
      createSession(0),
      createSession(1),
    ];

    const result = calculateStreak(sessions);
    expect(result.currentStreak).toBe(2); // today and yesterday
    expect(result.totalPractices).toBe(3);
  });

  it('should reset current streak if last practice was more than 1 day ago', () => {
    const sessions = [
      createSession(3), // 3 days ago
      createSession(4), // 4 days ago
      createSession(5), // 5 days ago
    ];

    const result = calculateStreak(sessions);
    expect(result.currentStreak).toBe(0);
    expect(result.longestStreak).toBe(3);
  });
});
