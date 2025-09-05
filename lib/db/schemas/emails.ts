import { pgTable, serial, text, timestamp, integer, boolean, jsonb } from 'drizzle-orm/pg-core';
import { users } from './users';

export const emails = pgTable('emails', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  subject: text('subject').notNull(),
  from: text('from').notNull(),
  to: text('to').array().notNull().default('{}'),
  cc: text('cc').array().notNull().default('{}'),
  bcc: text('bcc').array().notNull().default('{}'),
  text: text('text'),
  html: text('html'),
  status: text('status', { enum: ['pending', 'processing', 'processed', 'failed'] }).notNull().default('pending'),
  hasAttachments: boolean('has_attachments').notNull().default(false),
  attachments: jsonb('attachments'),
  metadata: jsonb('metadata'),
  processedAt: timestamp('processed_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export type Email = typeof emails.$inferSelect;
export type NewEmail = typeof emails.$inferInsert;
