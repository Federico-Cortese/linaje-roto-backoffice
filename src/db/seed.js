import { db } from './index.js';
import { items, itemTypes } from './schema.js';
import { sql } from 'drizzle-orm';

async function main() {
  console.log('Reiniciando tablas y cargando datos semilla...');

  await db.execute(sql`TRUNCATE TABLE items, item_types RESTART IDENTITY CASCADE;`);

  await db.insert(itemTypes).values([
    { name: 'Arma' },      // id: 1
    { name: 'Armadura' },  // id: 2
    { name: 'Anillo' },    // id: 3
    { name: 'Amuleto' },   // id: 4
    { name: 'Consumible' } // id: 5
  ]);

  await db.insert(items).values([
    {
      name: 'Espada de hierro',
      typeId: 1,
      image: '/sprite/Espada de hierro.png',
      value: 150,
      atk: 12,
      def: 0,
      fuerza: 2,
      mente: 0,
      agilidad: 0,
      passiveEffect: 'Aumenta el daño crítico un 5%',
      description: 'Una espada básica pero resistente para guerreros principiantes.'
    },
    {
      name: 'Anillo de mana',
      typeId: 3,
      image: '/sprite/Anillo de mana.png',
      value: 300,
      atk: 0,
      def: 0,
      fuerza: 0,
      mente: 8,
      agilidad: 1,
      passiveEffect: 'Regenera 2 puntos de maná por turno',
      description: 'Un anillo forjado con gemas místicas.'
    }
  ]);

  console.log('¡Datos semilla cargados con las rutas de sprites correctas!');
  process.exit(0);
}

main().catch((err) => {
  console.error('Error al ejecutar el seed:', err);
  process.exit(1);
});