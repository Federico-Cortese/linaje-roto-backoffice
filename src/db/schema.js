import { pgTable, varchar, integer, text, serial } from 'drizzle-orm/pg-core';
import { v7 as uuidv7 } from 'uuid';

export const itemTypes = pgTable('item_types', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 50 }).notNull(),
});

export const items = pgTable('items', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => uuidv7()),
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
});