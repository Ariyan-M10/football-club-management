-- CreateEnum
CREATE TYPE "public"."TrainingAttendanceStatus" AS ENUM ('PRESENT', 'ABSENT', 'INJURED', 'EXCUSED');

-- CreateTable
CREATE TABLE "public"."trainings" (
    "id" TEXT NOT NULL,
    "clubId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "location" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trainings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."training_attendances" (
    "id" TEXT NOT NULL,
    "trainingId" TEXT NOT NULL,
    "playerId" TEXT NOT NULL,
    "status" "public"."TrainingAttendanceStatus" NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "training_attendances_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "trainings_clubId_idx" ON "public"."trainings"("clubId");

-- CreateIndex
CREATE INDEX "trainings_clubId_date_idx" ON "public"."trainings"("clubId", "date");

-- CreateIndex
CREATE INDEX "training_attendances_trainingId_idx" ON "public"."training_attendances"("trainingId");

-- CreateIndex
CREATE INDEX "training_attendances_playerId_idx" ON "public"."training_attendances"("playerId");

-- CreateIndex
CREATE UNIQUE INDEX "training_attendances_trainingId_playerId_key" ON "public"."training_attendances"("trainingId", "playerId");

-- AddForeignKey
ALTER TABLE "public"."trainings" ADD CONSTRAINT "trainings_clubId_fkey" FOREIGN KEY ("clubId") REFERENCES "public"."Club"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."training_attendances" ADD CONSTRAINT "training_attendances_trainingId_fkey" FOREIGN KEY ("trainingId") REFERENCES "public"."trainings"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."training_attendances" ADD CONSTRAINT "training_attendances_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "public"."players"("id") ON DELETE CASCADE ON UPDATE CASCADE;
