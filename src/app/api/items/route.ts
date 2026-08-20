import { NextResponse } from 'next/server';
import { db } from '@/db';
import { itemsTable, itemTypes } from '@/db/schema';
import { eq } from 'drizzle-orm';

interface ItemRequestBody {
  name: string;
  typeId: string | number;
  image?: string | null;
  value?: number;
  atk?: number;
  def?: number;
  fuerza?: number;
  mente?: number;
  agilidad?: number;
  hp?: number;
  mp?: number;
  passiveEffect?: string | null;
  description?: string | null;
}

// GET: Obtener la lista completa de ítems
export async function GET() {
  try {
    const allItems = await db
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
        description: itemsTable.description,
      })
      .from(itemsTable)
      .leftJoin(itemTypes, eq(itemsTable.typeId, itemTypes.id));

    return NextResponse.json(allItems);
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
    const body: ItemRequestBody = await request.json();

    if (!body.name || !body.typeId) {
      return NextResponse.json(
        { error: 'Faltan campos obligatorios (nombre o tipo).' },
        { status: 400 }
      );
    }

    // Insertar el ítem asignando un UUID y parseando valores
    const newItem = await db
      .insert(itemsTable)
      .values({
        id: crypto.randomUUID(),
        name: body.name,
        typeId: typeof body.typeId === 'number' ? body.typeId : parseInt(body.typeId, 10),
        image: body.image ?? null,
        value: Number(body.value) || 0,
        atk: Number(body.atk) || 0,
        def: Number(body.def) || 0,
        fuerza: Number(body.fuerza) || 0,
        mente: Number(body.mente) || 0,
        agilidad: Number(body.agilidad) || 0,
        hp: Number(body.hp) || 0,
        mp: Number(body.mp) || 0,
        passiveEffect: body.passiveEffect ?? null,
        description: body.description ?? null,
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