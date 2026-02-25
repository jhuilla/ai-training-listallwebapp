import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const lists = sqliteTable('lists', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  orderNumber: integer('order_number').default(0),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
  modifiedAt: integer('modified_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const items = sqliteTable('items', {
  id: text('id').primaryKey(),
  listId: text('list_id')
    .notNull()
    .references(() => lists.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  description: text('description'),
  quantity: integer('quantity').default(1),
  orderNumber: integer('order_number').default(0),
  isCrossedOut: integer('is_crossed_out', { mode: 'boolean' }).default(false),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
  modifiedAt: integer('modified_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});
