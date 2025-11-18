-- CreateEnum
CREATE TYPE "PracticeCategory" AS ENUM ('meditation', 'breath', 'movement', 'other');

-- CreateTable
CREATE TABLE "PracticeDefinition" (
    "id" TEXT NOT NULL,
    "communityId" TEXT,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "descriptionMarkdown" TEXT,
    "category" "PracticeCategory" NOT NULL DEFAULT 'other',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PracticeDefinition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PracticeSession" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "practiceId" TEXT NOT NULL,
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3),
    "durationMinutes" INTEGER,
    "notesMarkdown" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PracticeSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PracticeDefinition_key_key" ON "PracticeDefinition"("key");

-- CreateIndex
CREATE INDEX "PracticeDefinition_communityId_idx" ON "PracticeDefinition"("communityId");

-- CreateIndex
CREATE INDEX "PracticeDefinition_category_idx" ON "PracticeDefinition"("category");

-- CreateIndex
CREATE INDEX "PracticeSession_memberId_idx" ON "PracticeSession"("memberId");

-- CreateIndex
CREATE INDEX "PracticeSession_practiceId_idx" ON "PracticeSession"("practiceId");

-- CreateIndex
CREATE INDEX "PracticeSession_startAt_idx" ON "PracticeSession"("startAt");

-- CreateIndex
CREATE INDEX "PracticeSession_memberId_practiceId_startAt_idx" ON "PracticeSession"("memberId", "practiceId", "startAt");

-- AddForeignKey
ALTER TABLE "PracticeSession" ADD CONSTRAINT "PracticeSession_practiceId_fkey" FOREIGN KEY ("practiceId") REFERENCES "PracticeDefinition"("id") ON DELETE CASCADE ON UPDATE CASCADE;
