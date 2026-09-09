import { pgTable, text, integer, timestamp, serial, varchar, jsonb } from 'drizzle-orm/pg-core';

export const itemTypes = pgTable('item_types', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
});

// Alias por si alguna ruta aún importa 'typesTable'
export const typesTable = itemTypes;

export const itemsTable = pgTable('items', {
  id: varchar('id', { length: 36 }).primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  typeId: integer('type_id').references(() => itemTypes.id),
  value: integer('value').default(0),
  description: text('description'),
  image: text('image'),
  atk: integer('atk').default(0),
  def: integer('def').default(0),
  fuerza: integer('fuerza').default(0),
  mente: integer('mente').default(0),
  agilidad: integer('agilidad').default(0),
  hp: integer('hp').default(0),
  mp: integer('mp').default(0),
  passiveEffect: text('passive_effect'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const items = itemsTable;

export const usersTable = pgTable('users', {
  id: serial('id').primaryKey(),
  googleId: varchar('google_id', { length: 255 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const playerSavesTable = pgTable('player_saves', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .notNull()
    .references(() => usersTable.id, { onDelete: 'cascade' })
    .unique(),
  level: integer('level').default(1),
  experience: integer('experience').default(0),
  positionX: integer('position_x').default(0),
  positionY: integer('position_y').default(0),
  inventoryData: jsonb('inventory_data').default([]),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const users = usersTable;
export const playerSaves = playerSavesTable;