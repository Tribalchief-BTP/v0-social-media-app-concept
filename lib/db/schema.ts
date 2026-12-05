import { customType, index, integer, pgTable, primaryKey, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const ownerPinAttempts = pgTable('owner_pin_attempts', {
  ipHash: text('ip_hash').primaryKey(),
  attempts: integer('attempts').notNull().default(0),
  windowStartedAt: timestamp('window_started_at', { withTimezone: true }).notNull().defaultNow(),
  blockedUntil: timestamp('blocked_until', { withTimezone: true }),
});

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => 'bytea',
});

export const posts = pgTable('posts', {
  id: uuid('id').defaultRandom().primaryKey(),
  displayName: varchar('display_name', { length: 40 }).notNull(),
  caption: varchar('caption', { length: 2200 }).notNull().default(''),
  storageUrl: text('storage_url').notNull(),
  videoData: bytea('video_data'),
  contentType: varchar('content_type', { length: 5 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const postUploadSessions = pgTable('post_upload_sessions', {
  id: uuid('id').primaryKey(),
  uploadToken: uuid('upload_token').notNull(),
  displayName: varchar('display_name', { length: 40 }).notNull(),
  caption: varchar('caption', { length: 2200 }).notNull().default(''),
  totalSize: integer('total_size').notNull(),
  chunkSize: integer('chunk_size').notNull(),
  chunkCount: integer('chunk_count').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  completedPostId: uuid('completed_post_id'),
}, (table) => [index('post_upload_sessions_expires_at_idx').on(table.expiresAt)]);

export const postUploadChunks = pgTable('post_upload_chunks', {
  uploadId: uuid('upload_id').notNull(),
  chunkIndex: integer('chunk_index').notNull(),
  chunkData: bytea('chunk_data').notNull(),
}, (table) => [primaryKey({ columns: [table.uploadId, table.chunkIndex] })]);
