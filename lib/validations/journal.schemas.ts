import { z } from 'zod';

export const CreateJournalEntrySchema = z.object({
  memberId: z.string().min(1, 'Member ID is required'),
  sessionId: z.string().min(1).optional(),
  title: z.string().max(200).optional(),
  contentMarkdown: z.string().min(1, 'Content is required'),
  mood: z.number().int().min(1).max(10).optional(),
  tags: z.array(z.string()).default([]),
  isPrivate: z.boolean().default(true),
});

export const UpdateJournalEntrySchema = z.object({
  title: z.string().max(200).optional(),
  contentMarkdown: z.string().min(1).optional(),
  mood: z.number().int().min(1).max(10).optional(),
  tags: z.array(z.string()).optional(),
  isPrivate: z.boolean().optional(),
});

export type CreateJournalEntryInput = z.infer<typeof CreateJournalEntrySchema>;
export type UpdateJournalEntryInput = z.infer<typeof UpdateJournalEntrySchema>;
