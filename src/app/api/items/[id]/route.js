import { NextResponse } from 'next/server';
import { db } from '@/db';
import { items, itemTypes } from '@/db/schema';
import { eq } from 'drizzle-orm';

// GET: Obtener un ítem por su ID (UUID)
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    const item = await db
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
      .where(eq(items.id, id)); // <--- Se evalúa directamente como string

    if (!item.length) {
      return NextResponse.json({ error: 'Ítem no encontrado' }, { status: 404 });
    }

    return NextResponse.json(item[0]);
  } catch (error) {
    return NextResponse.json(
      { error: 'Error al obtener el ítem', details: error.message },
      { status: 500 }
    );
  }
}

// PUT: Actualizar un ítem existente por su ID (UUID)
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();

    const updatedItem = await db
      .update(items)
      .set({
        name: body.name,
        typeId: body.typeId,
        image: body.image,
        value: body.value,
        atk: body.atk,
        def: body.def,
        fuerza: body.fuerza,
        mente: body.mente,
        agilidad: body.agilidad,
        hp: body.hp,
        mp: body.mp,
        passiveEffect: body.passiveEffect,
        description: body.description,
      })
      .where(eq(items.id, id)) // <--- Se evalúa directamente como string
      .returning();

    if (!updatedItem.length) {
      return NextResponse.json({ error: 'Ítem no encontrado' }, { status: 404 });
    }

    return NextResponse.json(updatedItem[0]);
  } catch (error) {
    return NextResponse.json(
      { error: 'Error al actualizar el ítem', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE: Eliminar un ítem por su ID (UUID)
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    const deletedItem = await db
      .delete(items)
      .where(eq(items.id, id)) // <--- Se evalúa directamente como string
      .returning();

    if (!deletedItem.length) {
      return NextResponse.json({ error: 'Ítem no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Ítem eliminado con éxito', id: deletedItem[0].id });
  } catch (error) {
    return NextResponse.json(
      { error: 'Error al eliminar el ítem', details: error.message },
      { status: 500 }
    );
  }
}