import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting Phase 3 seed...');

  // Clean up existing data in correct order (respecting foreign keys)
  await prisma.practiceJournalEntry.deleteMany();
  await prisma.practiceInsight.deleteMany();
  await prisma.practiceMilestone.deleteMany();
  await prisma.practiceReminder.deleteMany();
  await prisma.practiceSession.deleteMany();
  await prisma.practiceGoal.deleteMany();
  await prisma.practiceTagRelation.deleteMany();
  await prisma.practiceTag.deleteMany();
  await prisma.practiceDefinition.deleteMany();

  console.log('Creating tags...');

  // Create tags
  const mindfulnessTag = await prisma.practiceTag.create({
    data: {
      name: 'Mindfulness',
      slug: 'mindfulness',
      colorHex: '#4CAF50',
      iconEmoji: '🧘',
      descriptionMarkdown: 'Practices focused on present-moment awareness',
    },
  });

  const energyTag = await prisma.practiceTag.create({
    data: {
      name: 'Energy Work',
      slug: 'energy-work',
      colorHex: '#FF9800',
      iconEmoji: '⚡',
      descriptionMarkdown: 'Practices for energy cultivation and balance',
    },
  });

  const beginnerTag = await prisma.practiceTag.create({
    data: {
      name: 'Beginner Friendly',
      slug: 'beginner-friendly',
      colorHex: '#2196F3',
      iconEmoji: '🌱',
    },
  });

  console.log('Creating practice definitions...');

  // Create practice definitions with Phase 3 fields
  const meditation = await prisma.practiceDefinition.create({
    data: {
      key: 'meditation',
      name: 'Meditation',
      descriptionMarkdown:
        'Seated meditation practice focusing on breath and awareness',
      category: 'meditation',
      communityId: 'demo-community',
      defaultDurationMinutes: 20,
      recommendedFrequency: 'daily',
      difficultyLevel: 'beginner',
      iconEmoji: '🧘',
      colorHex: '#8B5CF6',
      tags: {
        create: [
          { tagId: mindfulnessTag.id },
          { tagId: beginnerTag.id },
        ],
      },
    },
  });

  const breathwork = await prisma.practiceDefinition.create({
    data: {
      key: 'breathwork',
      name: 'Breathwork',
      descriptionMarkdown:
        'Conscious breathing exercises for energy and relaxation',
      category: 'breath',
      communityId: 'demo-community',
      defaultDurationMinutes: 10,
      recommendedFrequency: '3x per week',
      difficultyLevel: 'intermediate',
      iconEmoji: '🌬️',
      colorHex: '#10B981',
      tags: {
        create: [
          { tagId: energyTag.id },
          { tagId: beginnerTag.id },
        ],
      },
    },
  });

  const yoga = await prisma.practiceDefinition.create({
    data: {
      key: 'yoga',
      name: 'Yoga',
      descriptionMarkdown: 'Physical yoga practice for body and mind integration',
      category: 'movement',
      communityId: 'demo-community',
      defaultDurationMinutes: 45,
      recommendedFrequency: '3-5x per week',
      difficultyLevel: 'intermediate',
      iconEmoji: '🏃',
      colorHex: '#F59E0B',
      tags: {
        create: [
          { tagId: mindfulnessTag.id },
        ],
      },
    },
  });

  const journalingPractice = await prisma.practiceDefinition.create({
    data: {
      key: 'journaling',
      name: 'Journaling',
      descriptionMarkdown: 'Reflective writing practice for self-awareness',
      category: 'journaling',
      communityId: 'demo-community',
      defaultDurationMinutes: 15,
      recommendedFrequency: 'daily',
      difficultyLevel: 'beginner',
      iconEmoji: '📝',
      colorHex: '#EC4899',
      tags: {
        create: [
          { tagId: beginnerTag.id },
        ],
      },
    },
  });

  const walking = await prisma.practiceDefinition.create({
    data: {
      key: 'mindful-walking',
      name: 'Mindful Walking',
      descriptionMarkdown: 'Walking meditation in nature',
      category: 'movement',
      communityId: 'demo-community',
      defaultDurationMinutes: 30,
      recommendedFrequency: 'weekends',
      difficultyLevel: 'beginner',
      iconEmoji: '🚶',
      colorHex: '#14B8A6',
      tags: {
        create: [
          { tagId: mindfulnessTag.id },
          { tagId: beginnerTag.id },
        ],
      },
    },
  });

  // Create practice templates
  const meditationTemplate = await prisma.practiceDefinition.create({
    data: {
      key: 'template-guided-meditation',
      name: 'Guided Meditation Template',
      descriptionMarkdown: 'A template for guided meditation practices with progressive difficulty',
      category: 'meditation',
      isTemplate: true,
      defaultDurationMinutes: 15,
      difficultyLevel: 'beginner',
      iconEmoji: '🎧',
      colorHex: '#6366F1',
    },
  });

  console.log('Creating practice sessions...');

  const memberId = 'demo-member-001';
  const now = new Date();

  // Create sessions over the past 30 days
  const sessions = [];

  // Create a good streak for meditation (last 7 days) with Phase 3 fields
  for (let i = 0; i < 7; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    date.setHours(7, 0, 0, 0);

    sessions.push({
      memberId,
      practiceId: meditation.id,
      startAt: date,
      endAt: new Date(date.getTime() + 20 * 60000),
      durationMinutes: 20,
      moodBefore: 6 + Math.floor(Math.random() * 2),
      moodAfter: 8 + Math.floor(Math.random() * 2),
      energyBefore: 5 + Math.floor(Math.random() * 2),
      energyAfter: 7 + Math.floor(Math.random() * 2),
      qualityRating: 4 + Math.floor(Math.random() * 2),
      location: 'home',
      notesMarkdown: i === 0 ? 'Feeling more centered today' : undefined,
    });
  }

  // Create breathwork sessions (sporadic)
  [2, 5, 8, 12, 15].forEach((daysAgo) => {
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);
    date.setHours(18, 30, 0, 0);

    sessions.push({
      memberId,
      practiceId: breathwork.id,
      startAt: date,
      endAt: new Date(date.getTime() + 10 * 60000),
      durationMinutes: 10,
    });
  });

  // Create yoga sessions (regular, 3x per week)
  [1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 26].forEach((daysAgo) => {
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);
    date.setHours(6, 0, 0, 0);

    sessions.push({
      memberId,
      practiceId: yoga.id,
      startAt: date,
      endAt: new Date(date.getTime() + 45 * 60000),
      durationMinutes: 45,
    });
  });

  // Create journaling sessions (daily for 14 days)
  for (let i = 0; i < 14; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    date.setHours(21, 0, 0, 0);

    sessions.push({
      memberId,
      practiceId: journalingPractice.id,
      startAt: date,
      endAt: new Date(date.getTime() + 15 * 60000),
      durationMinutes: 15,
      qualityRating: 4 + Math.floor(Math.random() * 2),
      notesMarkdown:
        i === 0
          ? 'Reflected on gratitude and personal growth'
          : i === 7
          ? 'Week review - noticing patterns'
          : undefined,
    });
  }

  // Create walking meditation sessions (weekends)
  [0, 2, 7, 9, 14, 16, 21, 23].forEach((daysAgo) => {
    const date = new Date(now);
    date.setDate(date.getDate() - daysAgo);
    date.setHours(9, 0, 0, 0);

    sessions.push({
      memberId,
      practiceId: walking.id,
      startAt: date,
      endAt: new Date(date.getTime() + 30 * 60000),
      durationMinutes: 30,
    });
  });

  // Insert all sessions
  const createdSessions = await prisma.$transaction(
    sessions.map(session => prisma.practiceSession.create({ data: session }))
  );

  console.log(`Created ${sessions.length} practice sessions`);

  // Create goals
  console.log('Creating goals...');

  const meditationGoal = await prisma.practiceGoal.create({
    data: {
      memberId,
      practiceId: meditation.id,
      title: '30 Day Meditation Streak',
      descriptionMarkdown: 'Practice meditation every day for 30 consecutive days',
      goalType: 'streak_days',
      targetValue: 30,
      currentValue: 7,
      startDate: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      isActive: true,
      reminderEnabled: true,
    },
  });

  const totalSessionsGoal = await prisma.practiceGoal.create({
    data: {
      memberId,
      title: 'Complete 100 Practice Sessions',
      descriptionMarkdown: 'Log 100 practice sessions of any type',
      goalType: 'total_sessions',
      targetValue: 100,
      currentValue: sessions.length,
      startDate: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  });

  const minutesGoal = await prisma.practiceGoal.create({
    data: {
      memberId,
      practiceId: yoga.id,
      title: '1000 Minutes of Yoga',
      descriptionMarkdown: 'Accumulate 1000 minutes of yoga practice',
      goalType: 'total_minutes',
      targetValue: 1000,
      currentValue: 540, // 12 sessions * 45 minutes
      startDate: new Date(now.getTime() - 26 * 24 * 60 * 60 * 1000),
      targetDate: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  });

  console.log('Creating reminders...');

  await prisma.practiceReminder.create({
    data: {
      memberId,
      practiceId: meditation.id,
      title: 'Morning Meditation',
      message: 'Start your day with 20 minutes of meditation',
      reminderTime: '07:00',
      daysOfWeek: [1, 2, 3, 4, 5], // Weekdays
      timezone: 'UTC',
      isActive: true,
      nextTriggerAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
    },
  });

  await prisma.practiceReminder.create({
    data: {
      memberId,
      practiceId: yoga.id,
      title: 'Yoga Practice',
      message: 'Time for your yoga session',
      reminderTime: '18:00',
      daysOfWeek: [1, 3, 5], // Mon, Wed, Fri
      timezone: 'UTC',
      isActive: true,
    },
  });

  console.log('Creating milestones...');

  await prisma.practiceMilestone.create({
    data: {
      memberId,
      goalId: meditationGoal.id,
      milestoneType: 'streak_milestone',
      title: '7 Day Streak',
      descriptionMarkdown: 'Completed 7 consecutive days of meditation',
      thresholdValue: 7,
      achievedValue: 7,
      achievedAt: now,
      iconEmoji: '🔥',
    },
  });

  await prisma.practiceMilestone.create({
    data: {
      memberId,
      milestoneType: 'session_count',
      title: '50 Sessions',
      descriptionMarkdown: 'Logged 50 practice sessions',
      thresholdValue: 50,
      achievedValue: sessions.length,
      achievedAt: sessions.length >= 50 ? now : null,
      iconEmoji: '⭐',
    },
  });

  console.log('Creating insights...');

  await prisma.practiceInsight.create({
    data: {
      memberId,
      insightType: 'achievement',
      title: 'Consistent Practice',
      contentMarkdown: `You've maintained a **7-day meditation streak**! Your consistency is building a strong foundation for your practice.`,
      priority: 'medium',
      isRead: false,
      generatedBy: 'system',
    },
  });

  await prisma.practiceInsight.create({
    data: {
      memberId,
      insightType: 'pattern_detected',
      title: 'Morning Practice Pattern',
      contentMarkdown: `You tend to practice meditation in the **morning** (100% of your meditation sessions). This consistency in timing can strengthen your habit formation.`,
      priority: 'low',
      dataSnapshot: { timePreference: 'morning', percentage: 100 },
      isRead: false,
      generatedBy: 'system',
    },
  });

  await prisma.practiceInsight.create({
    data: {
      memberId,
      insightType: 'recommendation',
      title: 'Try Extending Your Sessions',
      contentMarkdown: `Your meditation sessions average **20 minutes**. Consider gradually extending to 25-30 minutes to deepen your practice.`,
      priority: 'medium',
      isRead: false,
      generatedBy: 'ai',
    },
  });

  await prisma.practiceInsight.create({
    data: {
      memberId,
      insightType: 'correlation',
      title: 'Mood Improvement After Practice',
      contentMarkdown: `Your mood consistently improves by an average of **2 points** after meditation sessions. This is a significant positive effect!`,
      priority: 'high',
      dataSnapshot: { moodImprovement: 2.0, sessionCount: 7 },
      isRead: false,
      generatedBy: 'system',
    },
  });

  console.log('Creating journal entries...');

  // Create journal entries for some sessions
  const journalSessions = createdSessions.filter(s => s.practiceId === journalingPractice.id).slice(0, 3);

  await prisma.practiceJournalEntry.create({
    data: {
      memberId,
      sessionId: journalSessions[0]?.id,
      title: 'Gratitude Reflection',
      contentMarkdown: `## Today's Gratitude\n\nI'm grateful for:\n- The quiet morning hours\n- My growing practice consistency\n- The peace I feel after meditation\n\n## Insights\n\nI've noticed that my morning meditation sets a positive tone for the entire day. When I skip it, I feel more reactive and less centered.`,
      mood: 8,
      tags: ['gratitude', 'reflection'],
      isPrivate: true,
    },
  });

  await prisma.practiceJournalEntry.create({
    data: {
      memberId,
      sessionId: journalSessions[1]?.id,
      title: 'Week in Review',
      contentMarkdown: `## Weekly Progress\n\nThis week I:\n- Completed 7 days of meditation\n- Practiced yoga 3 times\n- Noticed improved sleep quality\n\n## Challenges\n\nSome days were harder than others, especially when work was stressful. But showing up even for 10 minutes made a difference.`,
      mood: 7,
      tags: ['weekly-review', 'progress'],
      isPrivate: true,
    },
  });

  await prisma.practiceJournalEntry.create({
    data: {
      memberId,
      title: 'Standalone Reflection',
      contentMarkdown: `## Practice Evolution\n\nI've been reflecting on how my practice has evolved over the past month. What started as a challenge to sit still for 10 minutes has become a sanctuary I look forward to each morning.\n\nThe key was consistency over intensity. Better to show up for 15 minutes every day than to aim for 60 minutes once a week.`,
      mood: 9,
      tags: ['reflection', 'evolution', 'wisdom'],
      isPrivate: false,
    },
  });

  console.log('Seed completed!');
  console.log('---');
  console.log(`Created:`);
  console.log(`- 5 practice definitions`);
  console.log(`- 1 practice template`);
  console.log(`- 3 tags`);
  console.log(`- ${sessions.length} practice sessions`);
  console.log(`- 3 goals`);
  console.log(`- 2 reminders`);
  console.log(`- 2 milestones`);
  console.log(`- 4 insights`);
  console.log(`- 3 journal entries`);
  console.log('---');
  console.log(`Demo member ID: ${memberId}`);
  console.log(`Try: npm run cli stats ${memberId}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
