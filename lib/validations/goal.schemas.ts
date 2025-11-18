import { z } from 'zod';

export const GoalTypeSchema = z.enum([
  'streak_days',
  'total_sessions',
  'total_minutes',
  'frequency_weekly',
  'custom',
]);

export const CreatePracticeGoalSchema = z.object({
  memberId: z.string().min(1, 'Member ID is required'),
  practiceId: z.string().min(1).optional(),
  title: z.string().min(1, 'Title is required').max(200),
  descriptionMarkdown: z.string().optional(),
  goalType: GoalTypeSchema,
  targetValue: z.number().int().positive('Target value must be positive'),
  startDate: z.string().datetime().or(z.date()),
  targetDate: z.string().datetime().or(z.date()).optional(),
  reminderEnabled: z.boolean().default(false),
  metadata: z.record(z.unknown()).optional(),
});

export const UpdatePracticeGoalSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  descriptionMarkdown: z.string().optional(),
  targetValue: z.number().int().positive().optional(),
  targetDate: z.string().datetime().or(z.date()).optional(),
  isActive: z.boolean().optional(),
  reminderEnabled: z.boolean().optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const CompleteGoalSchema = z.object({
  completedAt: z.string().datetime().or(z.date()).optional(),
});

export const AbandonGoalSchema = z.object({
  abandonedAt: z.string().datetime().or(z.date()).optional(),
  reason: z.string().optional(),
});

export type CreatePracticeGoalInput = z.infer<typeof CreatePracticeGoalSchema>;
export type UpdatePracticeGoalInput = z.infer<typeof UpdatePracticeGoalSchema>;
export type CompleteGoalInput = z.infer<typeof CompleteGoalSchema>;
export type AbandonGoalInput = z.infer<typeof AbandonGoalSchema>;
