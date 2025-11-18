# Integration Recipes

This document provides practical examples for integrating the Inner Work Practice Tracker with other systems in a larger ecosystem.

## Table of Contents

1. [Quest/Gamification System Integration](#questgamification-system-integration)
2. [Coaching Platform Integration](#coaching-platform-integration)
3. [Notification Service Integration](#notification-service-integration)
4. [AI Insight Generation](#ai-insight-generation)
5. [Calendar Integration](#calendar-integration)
6. [Community Features](#community-features)
7. [Data Export/Import](#data-exportimport)

---

## Quest/Gamification System Integration

### Use Case
Integrate practice tracking with a quest or gamification system to reward consistent practice with points, badges, and achievements.

### Implementation Approach

**1. Subscribe to Domain Events**

```typescript
import { eventBus } from '@/lib/events';

// Listen for practice completion
eventBus.on('practice_session.completed', async (event) => {
  const { memberId, data } = event;

  // Award points for completing a session
  await questService.awardPoints(memberId, {
    amount: data.durationMinutes,
    reason: 'practice_session_completed',
    metadata: {
      practiceType: data.practiceType,
      sessionId: data.sessionId,
    },
  });
});

// Listen for goal completion
eventBus.on('goal.completed', async (event) => {
  const { memberId, data } = event;

  // Unlock achievement
  await questService.unlockAchievement(memberId, {
    achievementId: `goal_completed_${data.goalType}`,
    metadata: data,
  });
});

// Listen for streak milestones
eventBus.on('streak.milestone_reached', async (event) => {
  const { memberId, data } = event;

  // Award badge
  await questService.awardBadge(memberId, {
    badgeId: `streak_${data.days}`,
    earnedAt: event.timestamp,
  });
});
```

**2. Create Custom Quests**

```typescript
// Define a daily quest
const dailyMeditationQuest = {
  id: 'daily_meditation',
  title: 'Daily Meditation',
  description: 'Complete a 20-minute meditation session',
  frequency: 'daily',
  requirements: {
    practiceCategory: 'meditation',
    minimumDuration: 20,
  },
  rewards: {
    points: 100,
    experience: 50,
  },
};

// Check quest completion when session is logged
eventBus.on('practice_session.completed', async (event) => {
  const session = event.data;

  if (
    session.practice.category === 'meditation' &&
    session.durationMinutes >= 20
  ) {
    await questService.completeQuest(event.memberId, 'daily_meditation');
  }
});
```

**3. Query Practice Data for Quest Progress**

```typescript
async function getQuestProgress(memberId: string, questId: string) {
  const quest = await questService.getQuest(questId);

  // Query practice tracker for relevant data
  const sessions = await prisma.practiceSession.findMany({
    where: {
      memberId,
      practice: { category: quest.requirements.practiceCategory },
      startAt: { gte: quest.startDate },
      durationMinutes: { gte: quest.requirements.minimumDuration },
    },
  });

  return {
    current: sessions.length,
    target: quest.requirements.totalSessions,
    percentage: (sessions.length / quest.requirements.totalSessions) * 100,
  };
}
```

---

## Coaching Platform Integration

### Use Case
Enable coaches to view client practice data, assign practices, and provide feedback.

### Implementation Approach

**1. Add Coach Relationships to Schema**

```prisma
model CoachRelationship {
  id          String   @id @default(cuid())
  coachId     String
  clientId    String
  startedAt   DateTime @default(now())
  endedAt     DateTime?
  isActive    Boolean  @default(true)

  @@unique([coachId, clientId])
  @@index([coachId])
  @@index([clientId])
}
```

**2. Create Coach-Specific API Endpoints**

```typescript
// GET /api/coach/clients/:clientId/stats
export async function GET(
  request: NextRequest,
  { params }: { params: { clientId: string } }
) {
  const coachId = await getAuthenticatedCoachId(request);

  // Verify coach has access to this client
  const relationship = await prisma.coachRelationship.findFirst({
    where: {
      coachId,
      clientId: params.clientId,
      isActive: true,
    },
  });

  if (!relationship) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  // Return client's practice stats
  const stats = await getStatsForMember(params.clientId);
  return NextResponse.json(stats);
}
```

**3. Coach-Assigned Practices**

```typescript
// Extend PracticeDefinition
model PracticeDefinition {
  // ... existing fields
  assignedByCoachId String?
  assignedToMemberId String?
  coachNotes        String?
}

// API endpoint for assigning practices
async function assignPractice(coachId: string, data: {
  clientId: string;
  practiceTemplate: string;
  notes: string;
  recommendedFrequency: string;
}) {
  const practice = await prisma.practiceDefinition.create({
    data: {
      ...data.practiceTemplate,
      assignedByCoachId: coachId,
      assignedToMemberId: data.clientId,
      coachNotes: data.notes,
      recommendedFrequency: data.recommendedFrequency,
    },
  });

  // Notify client
  await notificationAdapter.send({
    recipientId: data.clientId,
    title: 'New Practice Assigned',
    message: `Your coach has assigned a new practice: ${practice.name}`,
    type: 'coach_assignment',
  });
}
```

---

## Notification Service Integration

### Use Case
Send reminders and notifications via email, SMS, or push notifications.

### Implementation Approach

**1. Implement Custom Notification Adapter**

```typescript
import { INotificationAdapter, NotificationPayload } from '@/lib/adapters/notification.adapter';
import { sendEmail } from '@/lib/email-service';
import { sendSMS } from '@/lib/sms-service';

class MultiChannelNotificationAdapter implements INotificationAdapter {
  async send(payload: NotificationPayload) {
    const user = await getUserPreferences(payload.recipientId);

    const promises = [];

    if (user.emailNotifications) {
      promises.push(sendEmail({
        to: user.email,
        subject: payload.title,
        body: payload.message,
      }));
    }

    if (user.smsNotifications && payload.priority === 'high') {
      promises.push(sendSMS({
        to: user.phone,
        message: `${payload.title}: ${payload.message}`,
      }));
    }

    if (user.pushNotifications) {
      promises.push(sendPushNotification({
        userId: user.id,
        title: payload.title,
        body: payload.message,
      }));
    }

    await Promise.all(promises);

    return { success: true, messageId: `multi_${Date.now()}` };
  }
}

// Configure
setNotificationAdapter(new MultiChannelNotificationAdapter());
```

**2. Process Reminders**

```typescript
// Scheduled job (run every minute)
async function processReminders() {
  const now = new Date();
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  const dayOfWeek = now.getDay();

  const dueReminders = await prisma.practiceReminder.findMany({
    where: {
      isActive: true,
      reminderTime: currentTime,
      daysOfWeek: { has: dayOfWeek },
      OR: [
        { nextTriggerAt: null },
        { nextTriggerAt: { lte: now } },
      ],
    },
    include: {
      practice: true,
    },
  });

  for (const reminder of dueReminders) {
    await getNotificationAdapter().send({
      recipientId: reminder.memberId,
      title: reminder.title,
      message: reminder.message || `Time for your ${reminder.practice?.name} practice`,
      type: 'reminder',
      priority: 'medium',
    });

    // Update next trigger
    await prisma.practiceReminder.update({
      where: { id: reminder.id },
      data: {
        lastTriggeredAt: now,
        nextTriggerAt: calculateNextTrigger(reminder),
      },
    });

    await emitEvent('reminder.triggered', reminder.memberId, {
      reminderId: reminder.id,
      practiceId: reminder.practiceId,
    });
  }
}
```

---

## AI Insight Generation

### Use Case
Use external LLM APIs (OpenAI, Anthropic Claude) to generate personalized insights.

### Implementation Approach

**1. Implement AI Insight Generator**

```typescript
import OpenAI from 'openai';
import { IInsightGenerator } from '@/lib/adapters/insight-generator.adapter';

class OpenAIInsightGenerator implements IInsightGenerator {
  private openai: OpenAI;

  constructor(apiKey: string) {
    this.openai = new OpenAI({ apiKey });
  }

  async generate(context: InsightGeneratorContext) {
    const prompt = this.buildPrompt(context);

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: 'You are a mindfulness coach analyzing practice data.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    });

    const insights = this.parseResponse(response.choices[0].message.content);
    return insights;
  }

  private buildPrompt(context: InsightGeneratorContext): string {
    return `
Analyze this practice data and provide 2-3 insights:

Member ID: ${context.memberId}
Sessions (last 30 days): ${context.sessionHistory.length}

Practice Summary:
${context.sessionHistory.map(s =>
  `- ${s.practice.name}: ${s.durationMinutes}min, Quality: ${s.qualityRating}/5`
).join('\n')}

Provide insights in JSON format:
[{
  "type": "pattern_detected|recommendation|warning|correlation",
  "title": "Brief title",
  "content": "Detailed insight in markdown",
  "priority": "low|medium|high"
}]
    `;
  }

  private parseResponse(content: string): GeneratedInsight[] {
    // Parse JSON response from LLM
    // Handle errors, validate structure
  }
}

// Configure
setInsightGenerator(new OpenAIInsightGenerator(process.env.OPENAI_API_KEY!));
```

**2. Scheduled Insight Generation**

```typescript
// Run weekly for each active user
async function generateWeeklyInsights() {
  const activeMembers = await getActiveMemberIds();

  for (const memberId of activeMembers) {
    try {
      await insightService.generateInsightsForMember(memberId);
    } catch (error) {
      console.error(`Failed to generate insights for ${memberId}:`, error);
    }
  }
}
```

---

## Calendar Integration

### Use Case
Sync practices with Google Calendar, Apple Calendar, or other calendar systems.

### Implementation Approach

**1. Export to iCal Format**

```typescript
async function exportToiCal(memberId: string, startDate: Date, endDate: Date): Promise<string> {
  const sessions = await prisma.practiceSession.findMany({
    where: {
      memberId,
      startAt: { gte: startDate, lte: endDate },
    },
    include: { practice: true },
  });

  const events = sessions.map(session => ({
    uid: session.id,
    start: session.startAt,
    end: session.endAt || new Date(session.startAt.getTime() + session.durationMinutes! * 60000),
    summary: session.practice.name,
    description: session.notesMarkdown || '',
    categories: [session.practice.category],
  }));

  return generateICalendar(events);
}
```

**2. Webhook for External Calendar Events**

```typescript
// POST /api/webhooks/calendar
export async function POST(request: NextRequest) {
  const { memberId, event } = await request.json();

  // Verify webhook signature
  // ...

  // Create practice session from calendar event
  if (event.categories.includes('practice')) {
    await prisma.practiceSession.create({
      data: {
        memberId,
        practiceId: await findOrCreatePractice(event.summary),
        startAt: new Date(event.start),
        endAt: new Date(event.end),
        durationMinutes: calculateDuration(event.start, event.end),
      },
    });
  }

  return NextResponse.json({ success: true });
}
```

---

## Community Features

### Use Case
Enable users to share practices, participate in group challenges, and view leaderboards.

### Implementation Approach

**1. Shared Practice Library**

```typescript
// Mark practices as public/shareable
model PracticeDefinition {
  // ... existing fields
  isPublic     Boolean  @default(false)
  sharedBy     String?
  forkCount    Int      @default(0)
  likeCount    Int      @default(0)
}

// Fork a practice
async function forkPractice(practiceId: string, newMemberId: string) {
  const source = await prisma.practiceDefinition.findUnique({
    where: { id: practiceId, isPublic: true },
  });

  if (!source) throw new Error('Practice not found or not public');

  const forked = await prisma.practiceDefinition.create({
    data: {
      ...source,
      id: undefined,
      key: `${source.key}-fork-${Date.now()}`,
      communityId: newMemberId,
      templateSourceId: practiceId,
    },
  });

  await prisma.practiceDefinition.update({
    where: { id: practiceId },
    data: { forkCount: { increment: 1 } },
  });

  return forked;
}
```

**2. Group Challenges**

```typescript
model Challenge {
  id                String    @id @default(cuid())
  title             String
  description       String
  startDate         DateTime
  endDate           DateTime
  goalType          GoalType
  targetValue       Int
  participants      String[]  // Array of member IDs
  leaderboard       Json?     // Cached rankings
  createdBy         String
  createdAt         DateTime  @default(now())
}

// Calculate challenge progress
async function getChallengeLeaderboard(challengeId: string) {
  const challenge = await prisma.challenge.findUnique({ where: { id: challengeId } });

  const progress = await Promise.all(
    challenge.participants.map(async (memberId) => {
      const sessions = await prisma.practiceSession.findMany({
        where: {
          memberId,
          startAt: { gte: challenge.startDate, lte: challenge.endDate },
        },
      });

      const value = calculateGoalValue(sessions, challenge.goalType);

      return {
        memberId,
        value,
        percentage: (value / challenge.targetValue) * 100,
      };
    })
  );

  return progress.sort((a, b) => b.value - a.value);
}
```

---

## Data Export/Import

### Use Case
Allow users to export their data for backup or migration, and import data from other systems.

### Implementation Approach

See `lib/adapters/export.adapter.ts` for export implementations.

**Import Example:**

```typescript
async function importFromJSON(memberId: string, data: any) {
  // Validate format
  const validated = ImportSchema.parse(data);

  // Import practices
  for (const practice of validated.practices) {
    await prisma.practiceDefinition.create({
      data: {
        ...practice,
        communityId: memberId,
      },
    });
  }

  // Import sessions
  for (const session of validated.sessions) {
    await prisma.practiceSession.create({
      data: {
        ...session,
        memberId,
      },
    });
  }

  return { imported: validated.sessions.length };
}
```

---

## Additional Resources

- [Domain Model Documentation](./DOMAIN_NOTES.md)
- [API Documentation](./API.md)
- [Event System Guide](../lib/events/README.md)
- [Adapter Pattern Guide](../lib/adapters/README.md)
