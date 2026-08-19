import { db } from './index.js';
import { itemTypes, items } from './schema.js';

async function seed() {
  console.log('Limpiando base de datos...');
  await db.delete(items);
  await db.delete(itemTypes);

  console.log('Insertando tipos de ítems...');
  const insertedTypes = await db.insert(itemTypes).values([
    { name: 'Arma' },      // ID: 1
    { name: 'Armadura' },  // ID: 2
    { name: 'Anillo' },    // ID: 3
    { name: 'Amuleto' },   // ID: 4
    { name: 'Consumible' },// ID: 5
  ]).returning();

  console.log('Insertando ítems de prueba...');
  await db.insert(items).values([
    {
      name: 'Espada de Hierro',
      typeId: insertedTypes[0].id, // Asigna ID 1
      value: 150,
      atk: 10,
      description: 'Una espada básica de hierro.',
    },
    {
      name: 'Bota de Cuero',
      typeId: insertedTypes[1].id, // Asigna ID 2
      value: 50,
      def: 2,
      description: 'Calzado resistente.',
    },
  ]);

  console.log('¡Semilla ejecutada con éxito!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Error al ejecutar el seed:', err);
  process.exit(1);
});