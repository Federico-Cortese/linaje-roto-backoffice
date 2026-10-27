import { NextResponse } from 'next/server';
import { db } from '@/db';
import { itemsTable, itemTypes } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { v7 as uuidv7 } from 'uuid'; // Importamos la generación de UUIDv7

const parseStat = (val: unknown): number => {
  const num = Number(val);
  return isNaN(num) || num < 0 ? 0 : num;
};

const SLOTS = ['none', 'weapon', 'shield', 'head', 'chest', 'legs', 'feet', 'accessory'];
const SCALINGS = ['fuerza', 'magia', 'agilidad'];

// GET: Obtener la lista completa de ítems
export async function GET() {
  try {
    const items = await db
      .select({
        id: itemsTable.id,
        name: itemsTable.name,
        typeId: itemsTable.typeId,
        typeName: itemTypes.name,
        image: itemsTable.image,
        value: itemsTable.value,
        atk: itemsTable.atk,
        def: itemsTable.def,
        fuerza: itemsTable.fuerza,
        mente: itemsTable.mente,
        agilidad: itemsTable.agilidad,
        hp: itemsTable.hp,
        mp: itemsTable.mp,
        passiveEffect: itemsTable.passiveEffect,
        equipSlot: itemsTable.equipSlot,
        scalingStat: itemsTable.scalingStat,
        requiredLevel: itemsTable.requiredLevel,
        description: itemsTable.description,
        createdAt: itemsTable.createdAt,
      })
      .from(itemsTable)
      .leftJoin(itemTypes, eq(itemsTable.typeId, itemTypes.id));

    return NextResponse.json(items);
  } catch (error) {
    console.error('Error en GET /api/items:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';

    return NextResponse.json(
      { error: 'Error al obtener los ítems', details: errorMessage },
      { status: 500 }
    );
  }
}

// POST: Crear un nuevo ítem
export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.name || !body.typeId) {
      return NextResponse.json(
        { error: 'El nombre y el tipo de ítem son obligatorios' },
        { status: 400 }
      );
    }

    const newItem = await db
      .insert(itemsTable)
      .values({
        id: uuidv7(), // Generamos explícitamente el UUIDv7 para la clave primaria
        name: body.name,
        typeId: Number(body.typeId),
        image: body.image || null,
        value: parseStat(body.value),
        atk: parseStat(body.atk),
        def: parseStat(body.def),
        fuerza: parseStat(body.fuerza),
        mente: parseStat(body.mente),
        agilidad: parseStat(body.agilidad),
        hp: parseStat(body.hp),
        mp: parseStat(body.mp),
        passiveEffect: body.passiveEffect || null,
        equipSlot: SLOTS.includes(body.equipSlot) ? body.equipSlot : 'none',
        scalingStat: body.equipSlot === 'weapon' && SCALINGS.includes(body.scalingStat) ? body.scalingStat : null,
        requiredLevel: Math.max(1, parseStat(body.requiredLevel)),
        description: body.description || null,
      })
      .returning();

    return NextResponse.json(newItem[0], { status: 201 });
  } catch (error) {
    console.error('Error en POST /api/items:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';

    return NextResponse.json(
      { error: 'Error al crear el ítem', details: errorMessage },
      { status: 500 }
    );
  }
}