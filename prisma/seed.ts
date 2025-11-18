import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Starting seed...');

  // Clean up existing data
  await prisma.practiceSession.deleteMany();
  await prisma.practiceDefinition.deleteMany();

  console.log('Creating practice definitions...');

  // Create practice definitions
  const meditation = await prisma.practiceDefinition.create({
    data: {
      key: 'meditation',
      name: 'Meditation',
      descriptionMarkdown:
        'Seated meditation practice focusing on breath and awareness',
      category: 'meditation',
      communityId: 'demo-community',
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
    },
  });

  const yoga = await prisma.practiceDefinition.create({
    data: {
      key: 'yoga',
      name: 'Yoga',
      descriptionMarkdown: 'Physical yoga practice for body and mind integration',
      category: 'movement',
      communityId: 'demo-community',
    },
  });

  const journaling = await prisma.practiceDefinition.create({
    data: {
      key: 'journaling',
      name: 'Journaling',
      descriptionMarkdown: 'Reflective writing practice for self-awareness',
      category: 'other',
      communityId: 'demo-community',
    },
  });

  const walking = await prisma.practiceDefinition.create({
    data: {
      key: 'mindful-walking',
      name: 'Mindful Walking',
      descriptionMarkdown: 'Walking meditation in nature',
      category: 'movement',
      communityId: 'demo-community',
    },
  });

  console.log('Creating practice sessions...');

  const memberId = 'demo-member-001';
  const now = new Date();

  // Create sessions over the past 30 days
  const sessions = [];

  // Create a good streak for meditation (last 7 days)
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
      practiceId: journaling.id,
      startAt: date,
      endAt: new Date(date.getTime() + 15 * 60000),
      durationMinutes: 15,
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
  await prisma.practiceSession.createMany({
    data: sessions,
  });

  console.log(`Created ${sessions.length} practice sessions`);
  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
