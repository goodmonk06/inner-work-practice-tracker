import { PracticeDefinition, PracticeSession } from '@prisma/client';

export type PracticeDefinitionWithSessions = PracticeDefinition & {
  sessions: PracticeSession[];
};

export type StreakData = {
  currentStreak: number;
  longestStreak: number;
  totalPractices: number;
  lastPracticeDate: Date | null;
};

export type PracticeStats = {
  practiceId: string;
  practiceName: string;
  totalSessions: number;
  totalMinutes: number;
  currentStreak: number;
  longestStreak: number;
};
