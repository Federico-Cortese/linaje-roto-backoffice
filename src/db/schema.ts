import { pgTable, text, integer, timestamp, serial, varchar } from 'drizzle-orm/pg-core';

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