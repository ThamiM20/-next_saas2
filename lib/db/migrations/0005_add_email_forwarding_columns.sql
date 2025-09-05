-- Add email forwarding related columns to users table
ALTER TABLE "users" 
ADD COLUMN IF NOT EXISTS "email_forwarding_enabled" boolean NOT NULL DEFAULT false,
ADD COLUMN IF NOT EXISTS "email_forwarding_address" varchar(255),
ADD COLUMN IF NOT EXISTS "email_signature" text,
ADD COLUMN IF NOT EXISTS "email_quota" integer DEFAULT 1000,
ADD COLUMN IF NOT EXISTS "email_usage" integer DEFAULT 0;
