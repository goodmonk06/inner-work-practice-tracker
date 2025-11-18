import {
  CreatePracticeDefinitionSchema,
  CreatePracticeSessionSchema,
  UpdatePracticeDefinitionSchema,
  UpdatePracticeSessionSchema,
} from '@/lib/validations';

describe('Validation Schemas', () => {
  describe('CreatePracticeDefinitionSchema', () => {
    it('should validate a valid practice definition', () => {
      const data = {
        key: 'meditation',
        name: 'Meditation',
        descriptionMarkdown: 'Seated meditation',
        category: 'meditation' as const,
      };

      const result = CreatePracticeDefinitionSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should require key and name', () => {
      const data = {
        category: 'meditation' as const,
      };

      const result = CreatePracticeDefinitionSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should default category to "other"', () => {
      const data = {
        key: 'test',
        name: 'Test Practice',
      };

      const result = CreatePracticeDefinitionSchema.safeParse(data);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.category).toBe('other');
      }
    });
  });

  describe('CreatePracticeSessionSchema', () => {
    it('should validate a valid practice session', () => {
      const data = {
        memberId: 'member-1',
        practiceId: 'practice-1',
        startAt: new Date().toISOString(),
        durationMinutes: 20,
      };

      const result = CreatePracticeSessionSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should require memberId, practiceId, and startAt', () => {
      const data = {
        durationMinutes: 20,
      };

      const result = CreatePracticeSessionSchema.safeParse(data);
      expect(result.success).toBe(false);
    });

    it('should allow optional fields', () => {
      const data = {
        memberId: 'member-1',
        practiceId: 'practice-1',
        startAt: new Date().toISOString(),
      };

      const result = CreatePracticeSessionSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });

  describe('UpdatePracticeSessionSchema', () => {
    it('should allow partial updates', () => {
      const data = {
        durationMinutes: 30,
      };

      const result = UpdatePracticeSessionSchema.safeParse(data);
      expect(result.success).toBe(true);
    });

    it('should validate datetime strings', () => {
      const data = {
        endAt: new Date().toISOString(),
      };

      const result = UpdatePracticeSessionSchema.safeParse(data);
      expect(result.success).toBe(true);
    });
  });
});
