import { NextResponse } from 'next/server';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { shopsTable, shopItemsTable } from '@/db/schema';
import { dbErrorMessage } from '@/lib/dbError';

const FOCUS = ['guerrero', 'mago', 'asesino'];

// GET: tiendas con sus ítems
export async function GET() {
  try {
    const shops = await db.select().from(shopsTable).orderBy(asc(shopsTable.sortOrder), asc(shopsTable.id));
    const items = await db.select().from(shopItemsTable).orderBy(asc(shopItemsTable.sortOrder));
    return NextResponse.json(
      shops.map((s) => ({
        ...s,
        items: items.filter((i) => i.shopId === s.id).map((i) => ({ itemId: i.itemId, price: i.price })),
      }))
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Error al obtener tiendas', details: dbErrorMessage(error) }, { status: 500 });
  }
}

// POST: crea o actualiza una tienda y reemplaza su lista de ítems
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const id = String(body.id ?? '').trim();
    const name = String(body.name ?? '').trim();
    if (!/^[a-z0-9_]+$/.test(id) || !name) {
      return NextResponse.json({ error: 'El id (minúsculas, números y _) y el nombre son obligatorios' }, { status: 400 });
    }
    const row = {
      id,
      name,
      keeper: body.keeper ? String(body.keeper) : null,
      greeting: body.greeting ? String(body.greeting) : null,
      classFocus: FOCUS.includes(body.classFocus) ? body.classFocus : null,
      sortOrder: Number(body.sortOrder) || 0,
    };
    const items: { itemId: string; price?: number | string | null }[] = Array.isArray(body.items) ? body.items : [];

    await db.transaction(async (tx) => {
      await tx.insert(shopsTable).values(row).onConflictDoUpdate({ target: shopsTable.id, set: row });
      await tx.delete(shopItemsTable).where(eq(shopItemsTable.shopId, id));
      if (items.length) {
        await tx.insert(shopItemsTable).values(
          items.map((it, i) => ({
            shopId: id,
            itemId: String(it.itemId),
            price: it.price === null || it.price === undefined || it.price === '' ? null : Math.max(0, Number(it.price)),
            sortOrder: i + 1,
          }))
        );
      }
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Error al guardar la tienda', details: dbErrorMessage(error) }, { status: 500 });
  }
}

// DELETE: /api/shops?id=...
export async function DELETE(req: Request) {
  try {
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Falta el id' }, { status: 400 });
    await db.delete(shopsTable).where(eq(shopsTable.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: 'Error al borrar la tienda', details: dbErrorMessage(error) }, { status: 500 });
  }
}
