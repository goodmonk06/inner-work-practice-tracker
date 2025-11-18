#!/usr/bin/env tsx
/**
 * CLI Tool for Inner Work Practice Tracker
 *
 * Usage:
 *   npm run cli seed-user <memberId>
 *   npm run cli export <memberId> <format>
 *   npm run cli generate-insights <memberId>
 *   npm run cli stats <memberId>
 *   npm run cli check-goals <memberId>
 */

import { prisma } from '../lib/prisma';
import { goalService } from '../lib/services/goal.service';
import { insightService } from '../lib/services/insight.service';
import { getExportAdapter } from '../lib/adapters/export.adapter';

const command = process.argv[2];
const args = process.argv.slice(3);

async function seedUser(memberId: string) {
  console.log(`Seeding data for user: ${memberId}`);

  // Create sample practices
  const meditation = await prisma.practiceDefinition.upsert({
    where: { key: `${memberId}-meditation` },
    create: {
      key: `${memberId}-meditation`,
      name: 'Personal Meditation',
      category: 'meditation',
      defaultDurationMinutes: 20,
      difficultyLevel: 'beginner',
      iconEmoji: '🧘',
    },
    update: {},
  });

  // Create sample sessions
  const sessions = [];
  for (let i = 0; i < 10; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    sessions.push({
      memberId,
      practiceId: meditation.id,
      startAt: date,
      endAt: new Date(date.getTime() + 20 * 60000),
      durationMinutes: 20,
      moodBefore: Math.floor(Math.random() * 4) + 5,
      moodAfter: Math.floor(Math.random() * 3) + 7,
      qualityRating: Math.floor(Math.random() * 2) + 4,
    });
  }

  await prisma.practiceSession.createMany({ data: sessions });

  // Create a goal
  await prisma.practiceGoal.create({
    data: {
      memberId,
      practiceId: meditation.id,
      title: '30 Day Meditation Streak',
      goalType: 'streak_days',
      targetValue: 30,
      startDate: new Date(),
    },
  });

  console.log(`✓ Created ${sessions.length} sessions, 1 practice, and 1 goal`);
}

async function exportUserData(memberId: string, format: string = 'json') {
  console.log(`Exporting data for user: ${memberId} (format: ${format})`);

  const adapter = getExportAdapter();
  const result = await adapter.export({
    memberId,
    format: format as 'json' | 'csv',
    includeSessions: true,
    includeGoals: true,
    includeInsights: true,
    includeJournal: true,
  });

  if (result.success && result.data) {
    console.log('\n--- Export Result ---');
    console.log(result.data);
    console.log(`\nFilename: ${result.filename}`);
  } else {
    console.error('Export failed:', result.error);
  }
}

async function generateInsights(memberId: string) {
  console.log(`Generating insights for user: ${memberId}`);

  await insightService.generateInsightsForMember(memberId);
  const insights = await insightService.getUnreadInsights(memberId);

  console.log(`✓ Generated ${insights.length} insights`);
  insights.forEach((insight, i) => {
    console.log(`\n${i + 1}. ${insight.title} (${insight.priority})`);
    console.log(`   ${insight.contentMarkdown}`);
  });
}

async function showStats(memberId: string) {
  console.log(`Statistics for user: ${memberId}\n`);

  const sessions = await prisma.practiceSession.findMany({
    where: { memberId },
    include: { practice: true },
  });

  const goals = await prisma.practiceGoal.findMany({
    where: { memberId },
    include: { practice: true },
  });

  const insights = await prisma.practiceInsight.findMany({
    where: { memberId },
  });

  console.log(`Sessions: ${sessions.length}`);
  console.log(`Total Minutes: ${sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0)}`);
  console.log(`Goals: ${goals.length} (${goals.filter(g => g.isActive).length} active)`);
  console.log(`Insights: ${insights.length} (${insights.filter(i => !i.isRead).length} unread)`);

  if (goals.length > 0) {
    console.log('\nGoals:');
    for (const goal of goals) {
      const progress = await goalService.calculateGoalProgress(goal.id);
      const percentage = Math.round((progress / goal.targetValue) * 100);
      console.log(`  - ${goal.title}: ${progress}/${goal.targetValue} (${percentage}%)`);
    }
  }
}

async function checkGoals(memberId: string) {
  console.log(`Checking goals for user: ${memberId}\n`);

  const goals = await prisma.practiceGoal.findMany({
    where: { memberId, isActive: true },
    include: { practice: true },
  });

  console.log(`Found ${goals.length} active goals`);

  for (const goal of goals) {
    console.log(`\nChecking: ${goal.title}`);
    const progress = await goalService.calculateGoalProgress(goal.id);
    const completed = await goalService.checkAndCompleteGoal(goal.id);

    if (completed) {
      console.log(`  ✓ Goal completed! ${progress}/${goal.targetValue}`);
    } else {
      const percentage = Math.round((progress / goal.targetValue) * 100);
      console.log(`  Progress: ${progress}/${goal.targetValue} (${percentage}%)`);
    }
  }
}

async function main() {
  try {
    switch (command) {
      case 'seed-user':
        if (!args[0]) {
          console.error('Usage: npm run cli seed-user <memberId>');
          process.exit(1);
        }
        await seedUser(args[0]);
        break;

      case 'export':
        if (!args[0]) {
          console.error('Usage: npm run cli export <memberId> [format]');
          process.exit(1);
        }
        await exportUserData(args[0], args[1]);
        break;

      case 'generate-insights':
        if (!args[0]) {
          console.error('Usage: npm run cli generate-insights <memberId>');
          process.exit(1);
        }
        await generateInsights(args[0]);
        break;

      case 'stats':
        if (!args[0]) {
          console.error('Usage: npm run cli stats <memberId>');
          process.exit(1);
        }
        await showStats(args[0]);
        break;

      case 'check-goals':
        if (!args[0]) {
          console.error('Usage: npm run cli check-goals <memberId>');
          process.exit(1);
        }
        await checkGoals(args[0]);
        break;

      default:
        console.log('Inner Work Practice Tracker CLI\n');
        console.log('Available commands:');
        console.log('  seed-user <memberId>           - Seed demo data for a user');
        console.log('  export <memberId> [format]     - Export user data (json, csv)');
        console.log('  generate-insights <memberId>   - Generate insights for a user');
        console.log('  stats <memberId>               - Show user statistics');
        console.log('  check-goals <memberId>         - Check and update goal progress');
        process.exit(1);
    }
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
