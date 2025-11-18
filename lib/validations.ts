import { z } from 'zod';

export const PracticeCategorySchema = z.enum(['meditation', 'breath', 'movement', 'other']);

export const CreatePracticeDefinitionSchema = z.object({
  communityId: z.string().optional(),
  key: z.string().min(1, 'Key is required'),
  name: z.string().min(1, 'Name is required'),
  descriptionMarkdown: z.string().optional(),
  category: PracticeCategorySchema.default('other'),
});

export const UpdatePracticeDefinitionSchema = z.object({
  key: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
  descriptionMarkdown: z.string().optional(),
  category: PracticeCategorySchema.optional(),
});

export const CreatePracticeSessionSchema = z.object({
  memberId: z.string().min(1, 'Member ID is required'),
  practiceId: z.string().min(1, 'Practice ID is required'),
  startAt: z.string().datetime(),
  endAt: z.string().datetime().optional(),
  durationMinutes: z.number().int().positive().optional(),
  notesMarkdown: z.string().optional(),
});

export const UpdatePracticeSessionSchema = z.object({
  endAt: z.string().datetime().optional(),
  durationMinutes: z.number().int().positive().optional(),
  notesMarkdown: z.string().optional(),
});

export type CreatePracticeDefinitionInput = z.infer<typeof CreatePracticeDefinitionSchema>;
export type UpdatePracticeDefinitionInput = z.infer<typeof UpdatePracticeDefinitionSchema>;
export type CreatePracticeSessionInput = z.infer<typeof CreatePracticeSessionSchema>;
export type UpdatePracticeSessionInput = z.infer<typeof UpdatePracticeSessionSchema>;
