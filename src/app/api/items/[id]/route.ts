import { NextResponse } from 'next/server';
import { db } from '@/db';
import { itemsTable, itemTypes } from '@/db/schema';
import { eq } from 'drizzle-orm';

interface ParamsProps {
  params: Promise<{ id: string }>;
}

interface UpdateItemBody {
  name?: string;
  typeId?: string | number;
  image?: string | null;
  value?: number | string;
  atk?: number | string;
  def?: number | string;
  fuerza?: number | string;
  mente?: number | string;
  agilidad?: number | string;
  hp?: number | string;
  mp?: number | string;
  passiveEffect?: string | null;
  description?: string | null;
  equipSlot?: string;
  scalingStat?: string | null;
  requiredLevel?: number | string;
}

const SLOTS = ['none', 'weapon', 'shield', 'head', 'chest', 'legs', 'feet', 'accessory'];
const SCALINGS = ['fuerza', 'magia', 'agilidad'];

// Helper para asegurar números mayores o iguales a cero
const parseStat = (val: number | string | undefined): number | undefined => {
  if (val === undefined) return undefined;
  const num = Number(val);
  return isNaN(num) || num < 0 ? 0 : num;
};

// GET: Obtener un ítem 
export async function GET(request: Request, { params }: ParamsProps) {
  try {
    const { id } = await params;

    const item = await db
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
      .leftJoin(itemTypes, eq(itemsTable.typeId, itemTypes.id))
      .where(eq(itemsTable.id, id));

    if (!item.length) {
      return NextResponse.json({ error: 'Ítem no encontrado' }, { status: 404 });
    }

    return NextResponse.json(item[0]);
  } catch (error) {
    console.error('Error en GET /api/items/[id]:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';

    return NextResponse.json(
      { error: 'Error al obtener el ítem', details: errorMessage },
      { status: 500 }
    );
  }
}

// PUT: Actualizar un ítem existente 
export async function PUT(request: Request, { params }: ParamsProps) {
  try {
    const { id } = await params;
    const body: UpdateItemBody = await request.json();

    const updatedItem = await db
      .update(itemsTable)
      .set({
        name: body.name,
        typeId: body.typeId ? parseInt(String(body.typeId), 10) : undefined,
        image: body.image,
        value: parseStat(body.value),
        atk: parseStat(body.atk),
        def: parseStat(body.def),
        fuerza: parseStat(body.fuerza),
        mente: parseStat(body.mente),
        agilidad: parseStat(body.agilidad),
        hp: parseStat(body.hp),
        mp: parseStat(body.mp),
        passiveEffect: body.passiveEffect,
        equipSlot: body.equipSlot === undefined ? undefined : SLOTS.includes(body.equipSlot) ? body.equipSlot : 'none',
        scalingStat:
          body.equipSlot === undefined
            ? undefined
            : body.equipSlot === 'weapon' && body.scalingStat && SCALINGS.includes(body.scalingStat)
              ? body.scalingStat
              : null,
        requiredLevel: body.requiredLevel === undefined ? undefined : Math.max(1, parseStat(body.requiredLevel) ?? 1),
        description: body.description,
      })
      .where(eq(itemsTable.id, id))
      .returning();

    if (!updatedItem.length) {
      return NextResponse.json({ error: 'Ítem no encontrado' }, { status: 404 });
    }

    return NextResponse.json(updatedItem[0]);
  } catch (error) {
    console.error('Error en PUT /api/items/[id]:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';

    return NextResponse.json(
      { error: 'Error al actualizar el ítem', details: errorMessage },
      { status: 500 }
    );
  }
}

// DELETE: Eliminar un ítem 
export async function DELETE(request: Request, { params }: ParamsProps) {
  try {
    const { id } = await params;

    const deletedItem = await db
      .delete(itemsTable)
      .where(eq(itemsTable.id, id))
      .returning();

    if (!deletedItem.length) {
      return NextResponse.json({ error: 'Ítem no encontrado' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Ítem eliminado con éxito', id: deletedItem[0].id });
  } catch (error) {
    console.error('Error en DELETE /api/items/[id]:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';

    return NextResponse.json(
      { error: 'Error al eliminar el ítem', details: errorMessage },
      { status: 500 }
    );
  }
}