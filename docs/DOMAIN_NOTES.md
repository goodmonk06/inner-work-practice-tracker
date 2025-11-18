# Domain Model & Business Logic

## Overview

The Inner Work Practice Tracker is built around a rich domain model that supports personal development through consistent practice tracking, goal setting, and insight generation.

## Core Entities

### PracticeDefinition

Represents a type of practice that can be performed.

**Key Fields:**
- `key`: Unique identifier (e.g., "meditation", "breathwork")
- `category`: Enum of practice types (meditation, breath, movement, journaling, etc.)
- `defaultDurationMinutes`: Recommended session length
- `recommendedFrequency`: Suggested practice frequency (e.g., "daily", "3x per week")
- `difficultyLevel`: beginner | intermediate | advanced | expert
- `isTemplate`: Boolean indicating if this is a reusable template
- `templateSourceId`: Reference to the template this practice was created from

**Relationships:**
- Has many `PracticeSessions`
- Has many `PracticeGoals`
- Has many `PracticeReminders`
- Has many `PracticeTags` (via PracticeTagRelation)
- Can derive from another PracticeDefinition (template pattern)

**Business Rules:**
- Key must be unique across the system
- Templates can be used to create new practices with pre-filled defaults
- Each practice can have multiple tags for categorization

### PracticeSession

Records an individual practice session with rich metadata.

**Key Fields:**
- `startAt`, `endAt`: Session timing
- `durationMinutes`: Calculated or manually entered duration
- `moodBefore`, `moodAfter`: 1-10 scale mood tracking
- `energyBefore`, `energyAfter`: 1-10 scale energy tracking
- `qualityRating`: 1-5 scale session quality
- `techniqueNotes`: Free-form notes about techniques used
- `location`: Where the practice occurred
- `companions`: Array of member IDs who practiced together
- `notesMarkdown`: General session notes

**Relationships:**
- Belongs to one `PracticeDefinition`
- Optionally belongs to one `PracticeGoal`
- Can have many `PracticeJournalEntries`

**Business Rules:**
- Duration is auto-calculated from start/end if not provided
- Mood and energy tracking enables correlation analysis
- Quality ratings feed into insight generation

### PracticeGoal

Represents a user-defined objective with progress tracking.

**Goal Types:**
- `streak_days`: Consecutive days of practice
- `total_sessions`: Total number of sessions
- `total_minutes`: Cumulative practice time
- `frequency_weekly`: Average sessions per week
- `custom`: User-defined logic (via metadata)

**Key Fields:**
- `targetValue`: The goal threshold (e.g., 30 for a 30-day streak)
- `currentValue`: Current progress toward the goal
- `isActive`: Whether the goal is currently being pursued
- `completedAt`: When the goal was achieved
- `abandonedAt`: When the goal was given up
- `metadata`: JSON field for custom goal logic

**Progress Calculation:**
- Automatically recalculated when related sessions are added
- Supports different calculation methods based on goal type
- Can trigger milestone achievements

**Business Rules:**
- Goal can apply to a specific practice or all practices
- Once completed, goal becomes inactive
- Abandoned goals are preserved for historical tracking

### PracticeReminder

Scheduled notifications to encourage consistent practice.

**Key Fields:**
- `reminderTime`: Time in HH:MM format
- `daysOfWeek`: Array of 0-6 (Sunday=0)
- `timezone`: User's timezone for accurate scheduling
- `lastTriggeredAt`, `nextTriggerAt`: Scheduling metadata

**Business Rules:**
- Reminders can be practice-specific or general
- Only active reminders are processed
- Next trigger time is calculated based on day of week and time

**Integration Points:**
- Uses `INotificationAdapter` for delivery
- Emits `reminder.triggered` events
- Can be temporarily disabled without deletion

### PracticeMilestone

Achievements and significant accomplishments.

**Milestone Types:**
- `first_session`: Completing the first practice
- `streak_milestone`: 7, 30, 100, 365 day streaks
- `session_count`: 10, 50, 100, 500, 1000 sessions
- `time_milestone`: 100, 500, 1000, 10000 minutes
- `quality_achievement`: Maintaining high quality scores
- `consistency`: Regular practice over extended periods
- `custom`: User-defined milestones

**Key Fields:**
- `thresholdValue`: The achievement threshold
- `achievedValue`: Actual value when achieved
- `achievedAt`: Achievement timestamp

**Business Rules:**
- Milestones can be goal-specific or independent
- Once achieved, they are permanent records
- Multiple milestones can exist for the same type at different thresholds

### PracticeInsight

Generated observations and recommendations.

**Insight Types:**
- `pattern_detected`: Behavioral patterns (e.g., "You practice more on weekends")
- `recommendation`: Suggestions for improvement
- `achievement`: Positive reinforcement for accomplishments
- `warning`: Alerts about declining patterns
- `milestone_reached`: Upcoming or achieved milestones
- `correlation`: Relationships between variables (e.g., mood and practice type)
- `comparison`: Period-over-period analysis
- `celebration`: Positive highlights

**Key Fields:**
- `priority`: low | medium | high | urgent
- `dataSnapshot`: JSON preserving the data used to generate the insight
- `validFrom`, `validUntil`: Time-bounded relevance
- `generatedBy`: "system" | "ai" | "coach"
- `isRead`, `isDismissed`: User interaction tracking

**Generation Logic:**
- System-generated insights use rule-based analysis
- AI-generated insights can use external LLM APIs
- Coach-generated insights come from human practitioners
- Duplicate insights are prevented within a time window

**Business Rules:**
- Insights can expire (validUntil)
- Users can dismiss or mark as read
- High-priority insights should surface prominently
- Data snapshots enable auditing and explanation

### PracticeTag

Flexible categorization system.

**Key Fields:**
- `name`: Display name
- `slug`: URL-friendly identifier
- `colorHex`: Visual identifier
- `iconEmoji`: Optional emoji icon

**Business Rules:**
- Tags are shared across all practices (not user-specific)
- Multiple tags can be applied to one practice
- Tags enable filtering and organization

### PracticeJournalEntry

Free-form reflection and note-taking.

**Key Fields:**
- `contentMarkdown`: Rich text content
- `title`: Optional entry title
- `mood`: 1-10 scale for the entry
- `tags`: Array of strings for organization
- `isPrivate`: Privacy control
- `sessionId`: Optional link to a practice session

**Business Rules:**
- Journal entries can stand alone or link to sessions
- Private entries are never shared
- Tags are entry-specific (unlike PracticeTag)
- Markdown enables rich formatting

## Data Flow Patterns

### Session Logging Flow

```
1. User creates PracticeSession
2. System calculates duration if not provided
3. If session is linked to a Goal:
   a. Update goal's currentValue
   b. Check if goal is completed
   c. If completed, emit goal.completed event
   d. Check for milestone achievements
4. Emit practice_session.completed event
5. Consider generating new insights
6. Update streak calculations
```

### Goal Progress Update Flow

```
1. New session is created
2. GoalService.calculateGoalProgress() is called
3. Based on goal type:
   - streak_days: Calculate consecutive days
   - total_sessions: Count sessions
   - total_minutes: Sum durations
   - frequency_weekly: Calculate average
4. Update currentValue in database
5. If currentValue >= targetValue:
   - Mark goal as completed
   - Create achievement milestone
   - Emit goal.completed event
   - Trigger notification
```

### Insight Generation Flow

```
1. Triggered by:
   - Session completion (periodic check)
   - Explicit user request
   - Scheduled batch job
2. InsightService.generateInsightsForMember()
3. Analyze patterns:
   - Time of day preferences
   - Day of week patterns
   - Practice variety
   - Mood correlations
   - Frequency trends
4. Create PracticeInsight records
5. Avoid duplicates within time window
6. Notify user of high-priority insights
```

## Streak Calculation Algorithm

The streak algorithm is central to engagement:

```typescript
1. Get all sessions for member/practice
2. Normalize to day boundaries (ignore time of day)
3. Remove duplicate days
4. Sort descending (most recent first)

Current Streak:
- Start from most recent day
- If more than 1 day gap from today, streak is 0
- Otherwise, count consecutive days backward
- Stop at first gap

Longest Streak:
- Iterate through all days
- Track current run length
- Update maximum when run breaks
- Return highest count
```

**Edge Cases:**
- Multiple sessions in one day count as one day
- Streak breaks if any day is missed
- "Today or yesterday" rule allows flexibility

## Extension Points

### Custom Goal Types

Goals with `goalType = 'custom'` can implement custom logic via the `metadata` JSON field:

```json
{
  "type": "specific_time_window",
  "requiredSessions": 21,
  "windowDays": 30,
  "mustBePracticies": ["meditation", "breathwork"]
}
```

### Custom Milestones

Similar to goals, custom milestones can encode special achievements:

```json
{
  "type": "perfect_week",
  "requirements": {
    "allPracticeTypes": true,
    "minimumQuality": 4,
    "timeWindow": 7
  }
}
```

### Insight Generation Plugins

The `IInsightGenerator` interface allows custom insight logic:

```typescript
class MyCustomInsightGenerator implements IInsightGenerator {
  async generate(context: InsightGeneratorContext): Promise<GeneratedInsight[]> {
    // Custom logic here
    // Could call external APIs, ML models, etc.
  }
}

setInsightGenerator(new MyCustomInsightGenerator());
```

## Performance Considerations

### Indexing Strategy

- All foreign keys are indexed
- Composite index on (memberId, practiceId, startAt) for session queries
- Index on goal isActive status for active goal queries
- Index on insight priority and isRead for inbox queries

### Query Optimization

- Use `include` judiciously to avoid N+1 queries
- Paginate session lists for users with many sessions
- Cache streak calculations (could be computed daily)
- Consider materialized views for complex analytics

### Scalability Notes

- Goals can be sharded by memberId
- Insights can be generated asynchronously
- Session writes are independent and parallelizable
- Consider event sourcing for audit trail

## Business Intelligence

### Key Metrics

**User Engagement:**
- Active users (logged session in last 7 days)
- Session frequency distribution
- Average session duration by practice type
- Streak retention curves

**Practice Effectiveness:**
- Mood improvement by practice type
- Quality rating distributions
- Completion rate by goal type
- Time to habit formation (first consistent streak)

**Goal Achievement:**
- Completion rate by goal type
- Average time to complete
- Abandonment patterns
- Most popular goal types

## Future Enhancements

- **Social Features**: Share milestones, group challenges
- **AI Coaching**: Personalized recommendations using LLMs
- **Integration**: Calendar sync, wearable data import
- **Gamification**: Points, badges, leaderboards
- **Community Practices**: Shared practice libraries
- **Video/Audio**: Guided practice content integration
