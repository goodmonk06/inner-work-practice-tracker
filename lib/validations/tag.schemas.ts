import { z } from 'zod';

export const CreatePracticeTagSchema = z.object({
  name: z.string().min(1, 'Name is required').max(50),
  slug: z.string().min(1, 'Slug is required').max(50).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase with hyphens'),
  colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex code').optional(),
  iconEmoji: z.string().max(10).optional(),
  descriptionMarkdown: z.string().optional(),
});

export const UpdatePracticeTagSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  iconEmoji: z.string().max(10).optional(),
  descriptionMarkdown: z.string().optional(),
});

export type CreatePracticeTagInput = z.infer<typeof CreatePracticeTagSchema>;
export type UpdatePracticeTagInput = z.infer<typeof UpdatePracticeTagSchema>;
