import { z } from 'zod';

export const InsightTypeSchema = z.enum([
  'pattern_detected',
  'recommendation',
  'achievement',
  'warning',
  'milestone_reached',
  'correlation',
  'comparison',
  'celebration',
]);

export const PrioritySchema = z.enum(['low', 'medium', 'high', 'urgent']);

export const CreatePracticeInsightSchema = z.object({
  memberId: z.string().min(1, 'Member ID is required'),
  insightType: InsightTypeSchema,
  title: z.string().min(1, 'Title is required').max(200),
  contentMarkdown: z.string().min(1, 'Content is required'),
  dataSnapshot: z.record(z.unknown()).optional(),
  priority: PrioritySchema.default('medium'),
  validFrom: z.string().datetime().or(z.date()).optional(),
  validUntil: z.string().datetime().or(z.date()).optional(),
  generatedBy: z.string().default('system'),
});

export const UpdatePracticeInsightSchema = z.object({
  isRead: z.boolean().optional(),
  isDismissed: z.boolean().optional(),
});

export type CreatePracticeInsightInput = z.infer<typeof CreatePracticeInsightSchema>;
export type UpdatePracticeInsightInput = z.infer<typeof UpdatePracticeInsightSchema>;
