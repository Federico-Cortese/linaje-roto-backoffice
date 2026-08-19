import { NextResponse } from 'next/server';
import { db } from '@/db';
import { items, itemTypes } from '@/db/schema';
import { eq, desc } from 'drizzle-orm';

// GET: Obtener la lista completa de ítems
export async function GET() {
  try {
    const allItems = await db
      .select({
        id: items.id,
        name: items.name,
        typeId: items.typeId,
        typeName: itemTypes.name,
        image: items.image,
        value: items.value,
        atk: items.atk,
        def: items.def,
        fuerza: items.fuerza,
        mente: items.mente,
        agilidad: items.agilidad,
        hp: items.hp,
        mp: items.mp,
        passiveEffect: items.passiveEffect,
        description: items.description,
        createdAt: items.createdAt,
      })
      .from(items)
      .leftJoin(itemTypes, eq(items.typeId, itemTypes.id))
      .orderBy(desc(items.createdAt)); // Ordenamos por fecha de creación

    return NextResponse.json(allItems);
  } catch (error) {
    return NextResponse.json(
      { error: 'Error al obtener los ítems', details: error.message },
      { status: 500 }
    );
  }
}

// POST: Crear un nuevo ítem (El ID tipo UUIDv7 se genera automáticamente)
export async function POST(request) {
  try {
    const body = await request.json();

    // Validar datos obligatorios
    if (!body.name || !body.typeId || !body.image) {
      return NextResponse.json(
        { error: 'Faltan campos obligatorios (nombre, tipo o imagen).' },
        { status: 400 }
      );
    }

    // Insertar el ítem sin pasar la propiedad 'id'
    const newItem = await db
      .insert(items)
      .values({
        name: body.name,
        typeId: body.typeId,
        image: body.image,
        value: body.value ?? 0,
        atk: body.atk ?? 0,
        def: body.def ?? 0,
        fuerza: body.fuerza ?? 0,
        mente: body.mente ?? 0,
        agilidad: body.agilidad ?? 0,
        hp: body.hp ?? 0,
        mp: body.mp ?? 0,
        passiveEffect: body.passiveEffect ?? null,
        description: body.description ?? null,
      })
      .returning();

    return NextResponse.json(newItem[0], { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Error al crear el ítem', details: error.message },
      { status: 500 }
    );
  }
}