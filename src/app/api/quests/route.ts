import { NextResponse } from 'next/server';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { questsTable } from '@/db/schema';
import { dbErrorMessage } from '@/lib/dbError';

// GET: todas las misiones
export async function GET() {
  try {
    const all = await db.select().from(questsTable).orderBy(asc(questsTable.sortOrder), asc(questsTable.id));
    return NextResponse.json(all);
  } catch (error) {
    return NextResponse.json({ error: 'Error al obtener misiones', details: dbErrorMessage(error) }, { status: 500 });
  }
}

// POST: crea o actualiza
export async function POST(req: Request) {
  try {
    const b = await req.json();
    const id = String(b.id ?? '').trim();
    if (!/^[a-z0-9_]+$/.test(id) || !b.name || !b.giver || !b.targetId) {
      return NextResponse.json({ error: 'Faltan datos: id (minúsculas, números y _), nombre, quién la da y objetivo' }, { status: 400 });
    }
    const n = (v: unknown, d = 0) => (v === '' || v === null || v === undefined || Number.isNaN(Number(v)) ? d : Math.max(0, Number(v)));
    const s = (v: unknown) => (typeof v === 'string' && v.trim() !== '' ? v.trim() : null);
    const row = {
      id,
      name: String(b.name),
      giver: String(b.giver),
      description: s(b.description),
      offerText: s(b.offerText),
      progressText: s(b.progressText),
      completeText: s(b.completeText),
      objective: b.objective === 'collect' ? 'collect' : 'kill',
      targetId: String(b.targetId),
      amount: Math.max(1, n(b.amount, 1)),
      rewardGold: n(b.rewardGold),
      rewardXp: n(b.rewardXp),
      rewardItemId: s(b.rewardItemId),
      rewardItemQty: Math.max(1, n(b.rewardItemQty, 1)),
      requiredQuestId: s(b.requiredQuestId),
      minLevel: Math.max(1, n(b.minLevel, 1)),
      sortOrder: n(b.sortOrder),
    };
    const { id: _id, ...rest } = row;
    const saved = await db.insert(questsTable).values(row).onConflictDoUpdate({ target: questsTable.id, set: rest }).returning();
    return NextResponse.json(saved[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Error al guardar la misión', details: dbErrorMessage(error) }, { status: 500 });
  }
}

// DELETE /api/quests?id=...
export async function DELETE(req: Request) {
  try {
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Falta el id' }, { status: 400 });
    await db.delete(questsTable).where(eq(questsTable.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: 'Error al borrar la misión', details: dbErrorMessage(error) }, { status: 500 });
  }
}
