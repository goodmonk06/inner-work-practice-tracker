-- CreateEnum
CREATE TYPE "DifficultyLevel" AS ENUM ('beginner', 'intermediate', 'advanced', 'expert');
CREATE TYPE "GoalType" AS ENUM ('streak_days', 'total_sessions', 'total_minutes', 'frequency_weekly', 'custom');
CREATE TYPE "MilestoneType" AS ENUM ('first_session', 'streak_milestone', 'session_count', 'time_milestone', 'quality_achievement', 'consistency', 'custom');
CREATE TYPE "InsightType" AS ENUM ('pattern_detected', 'recommendation', 'achievement', 'warning', 'milestone_reached', 'correlation', 'comparison', 'celebration');
CREATE TYPE "Priority" AS ENUM ('low', 'medium', 'high', 'urgent');

-- AlterEnum
ALTER TYPE "PracticeCategory" ADD VALUE 'journaling';
ALTER TYPE "PracticeCategory" ADD VALUE 'contemplation';
ALTER TYPE "PracticeCategory" ADD VALUE 'energy_work';
ALTER TYPE "PracticeCategory" ADD VALUE 'visualization';
ALTER TYPE "PracticeCategory" ADD VALUE 'body_scan';

-- AlterTable PracticeDefinition
ALTER TABLE "PracticeDefinition" ADD COLUMN "defaultDurationMinutes" INTEGER;
ALTER TABLE "PracticeDefinition" ADD COLUMN "recommendedFrequency" TEXT;
ALTER TABLE "PracticeDefinition" ADD COLUMN "difficultyLevel" "DifficultyLevel" NOT NULL DEFAULT 'beginner';
ALTER TABLE "PracticeDefinition" ADD COLUMN "isTemplate" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "PracticeDefinition" ADD COLUMN "templateSourceId" TEXT;
ALTER TABLE "PracticeDefinition" ADD COLUMN "iconEmoji" TEXT;
ALTER TABLE "PracticeDefinition" ADD COLUMN "colorHex" TEXT;

-- AlterTable PracticeSession
ALTER TABLE "PracticeSession" ADD COLUMN "goalId" TEXT;
ALTER TABLE "PracticeSession" ADD COLUMN "moodBefore" INTEGER;
ALTER TABLE "PracticeSession" ADD COLUMN "moodAfter" INTEGER;
ALTER TABLE "PracticeSession" ADD COLUMN "energyBefore" INTEGER;
ALTER TABLE "PracticeSession" ADD COLUMN "energyAfter" INTEGER;
ALTER TABLE "PracticeSession" ADD COLUMN "qualityRating" INTEGER;
ALTER TABLE "PracticeSession" ADD COLUMN "techniqueNotes" TEXT;
ALTER TABLE "PracticeSession" ADD COLUMN "location" TEXT;
ALTER TABLE "PracticeSession" ADD COLUMN "companions" TEXT[];
ALTER TABLE "PracticeSession" ADD COLUMN "weather" TEXT;

-- CreateTable PracticeGoal
CREATE TABLE "PracticeGoal" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "practiceId" TEXT,
    "title" TEXT NOT NULL,
    "descriptionMarkdown" TEXT,
    "goalType" "GoalType" NOT NULL,
    "targetValue" INTEGER NOT NULL,
    "currentValue" INTEGER NOT NULL DEFAULT 0,
    "startDate" TIMESTAMP(3) NOT NULL,
    "targetDate" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "abandonedAt" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "reminderEnabled" BOOLEAN NOT NULL DEFAULT false,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PracticeGoal_pkey" PRIMARY KEY ("id")
);

-- CreateTable PracticeReminder
CREATE TABLE "PracticeReminder" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "practiceId" TEXT,
    "title" TEXT NOT NULL,
    "message" TEXT,
    "reminderTime" TEXT NOT NULL,
    "daysOfWeek" INTEGER[],
    "timezone" TEXT NOT NULL DEFAULT 'UTC',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "lastTriggeredAt" TIMESTAMP(3),
    "nextTriggerAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PracticeReminder_pkey" PRIMARY KEY ("id")
);

-- CreateTable PracticeMilestone
CREATE TABLE "PracticeMilestone" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "goalId" TEXT,
    "milestoneType" "MilestoneType" NOT NULL,
    "title" TEXT NOT NULL,
    "descriptionMarkdown" TEXT,
    "thresholdValue" INTEGER NOT NULL,
    "achievedValue" INTEGER,
    "achievedAt" TIMESTAMP(3),
    "iconEmoji" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PracticeMilestone_pkey" PRIMARY KEY ("id")
);

-- CreateTable PracticeInsight
CREATE TABLE "PracticeInsight" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "insightType" "InsightType" NOT NULL,
    "title" TEXT NOT NULL,
    "contentMarkdown" TEXT NOT NULL,
    "dataSnapshot" JSONB,
    "priority" "Priority" NOT NULL DEFAULT 'medium',
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "isDismissed" BOOLEAN NOT NULL DEFAULT false,
    "validFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "validUntil" TIMESTAMP(3),
    "generatedBy" TEXT NOT NULL DEFAULT 'system',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PracticeInsight_pkey" PRIMARY KEY ("id")
);

-- CreateTable PracticeTag
CREATE TABLE "PracticeTag" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "colorHex" TEXT,
    "iconEmoji" TEXT,
    "descriptionMarkdown" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PracticeTag_pkey" PRIMARY KEY ("id")
);

-- CreateTable PracticeTagRelation
CREATE TABLE "PracticeTagRelation" (
    "id" TEXT NOT NULL,
    "practiceId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PracticeTagRelation_pkey" PRIMARY KEY ("id")
);

-- CreateTable PracticeJournalEntry
CREATE TABLE "PracticeJournalEntry" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "sessionId" TEXT,
    "title" TEXT,
    "contentMarkdown" TEXT NOT NULL,
    "mood" INTEGER,
    "tags" TEXT[],
    "isPrivate" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PracticeJournalEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PracticeDefinition_isTemplate_idx" ON "PracticeDefinition"("isTemplate");

CREATE INDEX "PracticeSession_goalId_idx" ON "PracticeSession"("goalId");
CREATE INDEX "PracticeSession_qualityRating_idx" ON "PracticeSession"("qualityRating");

CREATE INDEX "PracticeGoal_memberId_idx" ON "PracticeGoal"("memberId");
CREATE INDEX "PracticeGoal_practiceId_idx" ON "PracticeGoal"("practiceId");
CREATE INDEX "PracticeGoal_isActive_idx" ON "PracticeGoal"("isActive");
CREATE INDEX "PracticeGoal_goalType_idx" ON "PracticeGoal"("goalType");
CREATE INDEX "PracticeGoal_targetDate_idx" ON "PracticeGoal"("targetDate");

CREATE INDEX "PracticeReminder_memberId_idx" ON "PracticeReminder"("memberId");
CREATE INDEX "PracticeReminder_practiceId_idx" ON "PracticeReminder"("practiceId");
CREATE INDEX "PracticeReminder_isActive_idx" ON "PracticeReminder"("isActive");
CREATE INDEX "PracticeReminder_nextTriggerAt_idx" ON "PracticeReminder"("nextTriggerAt");

CREATE INDEX "PracticeMilestone_memberId_idx" ON "PracticeMilestone"("memberId");
CREATE INDEX "PracticeMilestone_goalId_idx" ON "PracticeMilestone"("goalId");
CREATE INDEX "PracticeMilestone_milestoneType_idx" ON "PracticeMilestone"("milestoneType");
CREATE INDEX "PracticeMilestone_achievedAt_idx" ON "PracticeMilestone"("achievedAt");

CREATE INDEX "PracticeInsight_memberId_idx" ON "PracticeInsight"("memberId");
CREATE INDEX "PracticeInsight_insightType_idx" ON "PracticeInsight"("insightType");
CREATE INDEX "PracticeInsight_isRead_idx" ON "PracticeInsight"("isRead");
CREATE INDEX "PracticeInsight_priority_idx" ON "PracticeInsight"("priority");
CREATE INDEX "PracticeInsight_validFrom_idx" ON "PracticeInsight"("validFrom");

CREATE UNIQUE INDEX "PracticeTag_name_key" ON "PracticeTag"("name");
CREATE UNIQUE INDEX "PracticeTag_slug_key" ON "PracticeTag"("slug");
CREATE INDEX "PracticeTag_slug_idx" ON "PracticeTag"("slug");

CREATE UNIQUE INDEX "PracticeTagRelation_practiceId_tagId_key" ON "PracticeTagRelation"("practiceId", "tagId");
CREATE INDEX "PracticeTagRelation_practiceId_idx" ON "PracticeTagRelation"("practiceId");
CREATE INDEX "PracticeTagRelation_tagId_idx" ON "PracticeTagRelation"("tagId");

CREATE INDEX "PracticeJournalEntry_memberId_idx" ON "PracticeJournalEntry"("memberId");
CREATE INDEX "PracticeJournalEntry_sessionId_idx" ON "PracticeJournalEntry"("sessionId");
CREATE INDEX "PracticeJournalEntry_createdAt_idx" ON "PracticeJournalEntry"("createdAt");

-- AddForeignKey
ALTER TABLE "PracticeDefinition" ADD CONSTRAINT "PracticeDefinition_templateSourceId_fkey"
    FOREIGN KEY ("templateSourceId") REFERENCES "PracticeDefinition"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "PracticeSession" ADD CONSTRAINT "PracticeSession_goalId_fkey"
    FOREIGN KEY ("goalId") REFERENCES "PracticeGoal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "PracticeGoal" ADD CONSTRAINT "PracticeGoal_practiceId_fkey"
    FOREIGN KEY ("practiceId") REFERENCES "PracticeDefinition"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "PracticeReminder" ADD CONSTRAINT "PracticeReminder_practiceId_fkey"
    FOREIGN KEY ("practiceId") REFERENCES "PracticeDefinition"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "PracticeMilestone" ADD CONSTRAINT "PracticeMilestone_goalId_fkey"
    FOREIGN KEY ("goalId") REFERENCES "PracticeGoal"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "PracticeTagRelation" ADD CONSTRAINT "PracticeTagRelation_practiceId_fkey"
    FOREIGN KEY ("practiceId") REFERENCES "PracticeDefinition"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PracticeTagRelation" ADD CONSTRAINT "PracticeTagRelation_tagId_fkey"
    FOREIGN KEY ("tagId") REFERENCES "PracticeTag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PracticeJournalEntry" ADD CONSTRAINT "PracticeJournalEntry_sessionId_fkey"
    FOREIGN KEY ("sessionId") REFERENCES "PracticeSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;
