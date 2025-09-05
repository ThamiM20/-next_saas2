-- Create emails table for storing email data
CREATE TABLE IF NOT EXISTS "emails" (
  "id" serial PRIMARY KEY NOT NULL,
  "user_id" integer NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "message_id" varchar(255),
  "in_reply_to" varchar(255),
  "references" text,
  "subject" text NOT NULL,
  "from" text NOT NULL,
  "to" text[] NOT NULL DEFAULT '{}'::text[],
  "cc" text[] NOT NULL DEFAULT '{}'::text[],
  "bcc" text[] NOT NULL DEFAULT '{}'::text[],
  "text" text,
  "html" text,
  "status" varchar(20) NOT NULL DEFAULT 'received',
  "has_attachments" boolean NOT NULL DEFAULT false,
  "attachments" jsonb,
  "metadata" jsonb,
  "received_at" timestamp DEFAULT now() NOT NULL,
  "processed_at" timestamp,
  "created_at" timestamp DEFAULT now() NOT NULL,
  "updated_at" timestamp DEFAULT now() NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS "emails_user_id_idx" ON "emails" ("user_id");
CREATE INDEX IF NOT EXISTS "emails_message_id_idx" ON "emails" ("message_id");
CREATE INDEX IF NOT EXISTS "emails_created_at_idx" ON "emails" ("created_at");

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON "emails" TO service_role;
GRANT USAGE, SELECT ON SEQUENCE "emails_id_seq" TO service_role;
