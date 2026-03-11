-- Create Enums
CREATE TYPE "CheckinType" AS ENUM ('reuse', 'save_energy', 'green_travel', 'waste_sorting', 'clean_plate', 'planting');
CREATE TYPE "CheckinMode" AS ENUM ('photo', 'text');

-- Create Table: User
CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "name" TEXT,
  "passwordHash" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- Unique index on email
CREATE UNIQUE INDEX "User_email_key" ON "User" ("email");

-- Create Table: Checkin
CREATE TABLE "Checkin" (
  "id" TEXT NOT NULL,
  "type" "CheckinType" NOT NULL,
  "mode" "CheckinMode" NOT NULL,
  "description" TEXT,
  "imageKey" TEXT,
  "points" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "userId" TEXT NOT NULL,
  CONSTRAINT "Checkin_pkey" PRIMARY KEY ("id")
);

-- Foreign key: Checkin.userId -> User.id
ALTER TABLE "Checkin"
  ADD CONSTRAINT "Checkin_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

-- Index for Checkin createdAt
CREATE INDEX "Checkin_createdAt_idx" ON "Checkin" ("createdAt");

-- Create Table: Achievement
CREATE TABLE "Achievement" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "badge" TEXT NOT NULL,
  "level" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Achievement_pkey" PRIMARY KEY ("id")
);

-- Foreign key: Achievement.userId -> User.id
ALTER TABLE "Achievement"
  ADD CONSTRAINT "Achievement_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
