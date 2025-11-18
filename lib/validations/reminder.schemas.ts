import { z } from 'zod';

export const CreatePracticeReminderSchema = z.object({
  memberId: z.string().min(1, 'Member ID is required'),
  practiceId: z.string().min(1).optional(),
  title: z.string().min(1, 'Title is required').max(200),
  message: z.string().max(500).optional(),
  reminderTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Time must be in HH:MM format'),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1, 'At least one day must be selected'),
  timezone: z.string().default('UTC'),
  isActive: z.boolean().default(true),
});

export const UpdatePracticeReminderSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  message: z.string().max(500).optional(),
  reminderTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/).optional(),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).min(1).optional(),
  timezone: z.string().optional(),
  isActive: z.boolean().optional(),
});

export type CreatePracticeReminderInput = z.infer<typeof CreatePracticeReminderSchema>;
export type UpdatePracticeReminderInput = z.infer<typeof UpdatePracticeReminderSchema>;
