import { pgTable, serial, text, integer, timestamp } from 'drizzle-orm/pg-core';

// Tabla para abstraer los tipos de ítems
export const itemTypes = pgTable('item_types', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(), // Ej: 'Arma', 'Armadura', 'Anillo', 'Amuleto'
});

// Tabla de ítems con clave foránea a itemTypes
export const items = pgTable('items', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  typeId: integer('type_id')
    .notNull()
    .references(() => itemTypes.id, { onDelete: 'restrict' }), // Clave foránea
  image: text('image'),
  value: integer('value').notNull().default(0),
  atk: integer('atk').notNull().default(0),
  def: integer('def').notNull().default(0),
  fuerza: integer('fuerza').notNull().default(0),
  mente: integer('mente').notNull().default(0),
  agilidad: integer('agilidad').notNull().default(0),
  passiveEffect: text('passive_effect'),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow(),
});