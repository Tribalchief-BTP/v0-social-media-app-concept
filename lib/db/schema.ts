import { customType, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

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
