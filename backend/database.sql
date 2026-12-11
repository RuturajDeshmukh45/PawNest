-- PawNest PostgreSQL / Supabase Schema
-- Paste and run this file in Supabase -> SQL Editor -> New Query.
-- Matches the exact Sequelize models in backend/src/models/.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enum types (idempotent)
DO $$ BEGIN
  CREATE TYPE "enum_users_role" AS ENUM ('owner', 'vet', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "enum_vet_profiles_verificationStatus" AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "enum_pets_gender" AS ENUM ('male', 'female', 'unknown');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "enum_vaccinations_status" AS ENUM ('upcoming', 'completed', 'overdue');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "enum_appointments_status" AS ENUM ('pending', 'confirmed', 'completed', 'cancelled', 'rescheduled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE "enum_notifications_type" AS ENUM ('appointment', 'vaccination', 'medicine', 'message', 'system');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 1. users
CREATE TABLE IF NOT EXISTS "users" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "name" VARCHAR(255) NOT NULL,
  "email" VARCHAR(255) NOT NULL UNIQUE,
  "password" VARCHAR(255) NOT NULL,
  "phone" VARCHAR(255),
  "role" "enum_users_role" NOT NULL DEFAULT 'owner',
  "avatarUrl" VARCHAR(255),
  "isActive" BOOLEAN DEFAULT true,
  "passwordResetToken" VARCHAR(255),
  "passwordResetExpires" TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. refresh_tokens
CREATE TABLE IF NOT EXISTS "refresh_tokens" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "token" VARCHAR(255) NOT NULL UNIQUE,
  "userId" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "expiresAt" TIMESTAMPTZ NOT NULL,
  "revoked" BOOLEAN DEFAULT false,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. vet_profiles
CREATE TABLE IF NOT EXISTS "vet_profiles" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL UNIQUE REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "specialization" VARCHAR(255),
  "qualification" VARCHAR(255),
  "licenseNumber" VARCHAR(255),
  "experienceYears" INTEGER DEFAULT 0,
  "clinicName" VARCHAR(255),
  "clinicAddress" VARCHAR(255),
  "consultationFee" DOUBLE PRECISION DEFAULT 0,
  "bio" TEXT,
  "isVerified" BOOLEAN DEFAULT false,
  "verificationStatus" "enum_vet_profiles_verificationStatus" DEFAULT 'pending',
  "availability" JSON DEFAULT '[]',
  "averageRating" DOUBLE PRECISION DEFAULT 0,
  "totalReviews" INTEGER DEFAULT 0,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. pets
CREATE TABLE IF NOT EXISTS "pets" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "ownerId" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "name" VARCHAR(255) NOT NULL,
  "species" VARCHAR(255) NOT NULL,
  "breed" VARCHAR(255),
  "gender" "enum_pets_gender" DEFAULT 'unknown',
  "dob" DATE,
  "weightKg" DOUBLE PRECISION,
  "color" VARCHAR(255),
  "microchipNumber" VARCHAR(255),
  "allergies" TEXT,
  "photoUrl" VARCHAR(255),
  "emergencyContactName" VARCHAR(255),
  "emergencyContactPhone" VARCHAR(255),
  "isActive" BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. appointments
CREATE TABLE IF NOT EXISTS "appointments" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "petId" UUID NOT NULL REFERENCES "pets"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "ownerId" UUID NOT NULL REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE CASCADE,
  "vetId" UUID NOT NULL REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE CASCADE,
  "scheduledAt" TIMESTAMPTZ NOT NULL,
  "durationMinutes" INTEGER DEFAULT 30,
  "reason" VARCHAR(255),
  "status" "enum_appointments_status" DEFAULT 'pending',
  "cancellationReason" VARCHAR(255),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. medical_records
CREATE TABLE IF NOT EXISTS "medical_records" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "petId" UUID NOT NULL REFERENCES "pets"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "vetId" UUID REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "appointmentId" UUID REFERENCES "appointments"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "visitDate" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "diagnosis" TEXT,
  "treatment" TEXT,
  "notes" TEXT,
  "attachmentUrl" VARCHAR(255),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. vaccinations
CREATE TABLE IF NOT EXISTS "vaccinations" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "petId" UUID NOT NULL REFERENCES "pets"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "vetId" UUID REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "vaccineName" VARCHAR(255) NOT NULL,
  "dateAdministered" DATE,
  "dueDate" DATE,
  "certificateUrl" VARCHAR(255),
  "reminderSent" BOOLEAN DEFAULT false,
  "status" "enum_vaccinations_status" DEFAULT 'upcoming',
  "notes" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. prescriptions
CREATE TABLE IF NOT EXISTS "prescriptions" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "petId" UUID NOT NULL REFERENCES "pets"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "vetId" UUID NOT NULL REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE CASCADE,
  "appointmentId" UUID REFERENCES "appointments"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "medicineName" VARCHAR(255) NOT NULL,
  "dosage" VARCHAR(255),
  "frequencyPerDay" INTEGER DEFAULT 1,
  "durationDays" INTEGER DEFAULT 1,
  "startDate" DATE NOT NULL DEFAULT CURRENT_DATE,
  "instructions" TEXT,
  "active" BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. messages
CREATE TABLE IF NOT EXISTS "messages" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "conversationId" VARCHAR(255) NOT NULL,
  "senderId" UUID NOT NULL REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE CASCADE,
  "receiverId" UUID NOT NULL REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE CASCADE,
  "content" TEXT NOT NULL,
  "read" BOOLEAN DEFAULT false,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. reviews
CREATE TABLE IF NOT EXISTS "reviews" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "ownerId" UUID NOT NULL REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE CASCADE,
  "vetId" UUID NOT NULL REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE CASCADE,
  "appointmentId" UUID REFERENCES "appointments"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  "rating" INTEGER NOT NULL CHECK ("rating" >= 1 AND "rating" <= 5),
  "comment" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. notifications
CREATE TABLE IF NOT EXISTS "notifications" (
  "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "type" "enum_notifications_type" DEFAULT 'system',
  "title" VARCHAR(255) NOT NULL,
  "body" TEXT,
  "isRead" BOOLEAN DEFAULT false,
  "link" VARCHAR(255),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
