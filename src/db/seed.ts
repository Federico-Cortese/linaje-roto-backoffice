import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const db = drizzle(pool, { schema });

async function seed() {
  console.log('🌱 Poblando los tipos de ítems...');

  await db.delete(schema.itemsTable);
  await db.delete(schema.itemTypes);

  await db.insert(schema.itemTypes).values([
    { name: 'Arma' },
    { name: 'Armadura' },
    { name: 'Poción' },
    { name: 'Accesorio' },
    { name: 'Consumible' },
  ]);

  console.log('✅ Tipos de ítems cargados correctamente');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Error ejecutando el seed:', err);
  process.exit(1);
});