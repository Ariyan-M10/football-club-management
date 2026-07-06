-- CreateEnum
CREATE TYPE "public"."ExpenseCategory" AS ENUM ('SALARY', 'EQUIPMENT', 'TRANSPORTATION', 'MEDICAL', 'FOOD', 'ACCOMMODATION', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."IncomeCategory" AS ENUM ('SPONSORSHIP', 'TICKET_SALES', 'MERCHANDISE', 'MEMBERSHIP_FEES', 'DONATIONS', 'OTHER');

-- CreateEnum
CREATE TYPE "public"."InjuryStatus" AS ENUM ('ACTIVE', 'RECOVERED');

-- CreateTable
CREATE TABLE "public"."Expense" (
    "id" TEXT NOT NULL,
    "clubId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "amount" DECIMAL(14,2) NOT NULL,
    "category" "public"."ExpenseCategory" NOT NULL,
    "expenseDate" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Expense_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Income" (
    "id" TEXT NOT NULL,
    "clubId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "amount" DECIMAL(14,2) NOT NULL,
    "category" "public"."IncomeCategory" NOT NULL,
    "incomeDate" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Income_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."injuries" (
    "id" TEXT NOT NULL,
    "playerId" TEXT NOT NULL,
    "clubId" TEXT NOT NULL,
    "injuryType" TEXT NOT NULL,
    "description" TEXT,
    "injuryDate" TIMESTAMP(3) NOT NULL,
    "expectedReturnDate" TIMESTAMP(3),
    "actualReturnDate" TIMESTAMP(3),
    "status" "public"."InjuryStatus" NOT NULL DEFAULT 'ACTIVE',
    "medicalNotes" TEXT,
    "createdById" TEXT NOT NULL,
    "updatedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "injuries_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Expense_clubId_idx" ON "public"."Expense"("clubId");

-- CreateIndex
CREATE INDEX "Expense_clubId_expenseDate_idx" ON "public"."Expense"("clubId", "expenseDate");

-- CreateIndex
CREATE INDEX "Income_clubId_idx" ON "public"."Income"("clubId");

-- CreateIndex
CREATE INDEX "Income_clubId_incomeDate_idx" ON "public"."Income"("clubId", "incomeDate");

-- CreateIndex
CREATE INDEX "injuries_playerId_idx" ON "public"."injuries"("playerId");

-- CreateIndex
CREATE INDEX "injuries_clubId_idx" ON "public"."injuries"("clubId");

-- CreateIndex
CREATE INDEX "injuries_status_idx" ON "public"."injuries"("status");

-- AddForeignKey
ALTER TABLE "public"."Expense" ADD CONSTRAINT "Expense_clubId_fkey" FOREIGN KEY ("clubId") REFERENCES "public"."Club"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Income" ADD CONSTRAINT "Income_clubId_fkey" FOREIGN KEY ("clubId") REFERENCES "public"."Club"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."injuries" ADD CONSTRAINT "injuries_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "public"."players"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."injuries" ADD CONSTRAINT "injuries_clubId_fkey" FOREIGN KEY ("clubId") REFERENCES "public"."Club"("id") ON DELETE CASCADE ON UPDATE CASCADE;
