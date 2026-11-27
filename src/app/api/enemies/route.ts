import { NextResponse } from 'next/server';
import { dbErrorMessage } from '@/lib/dbError';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { enemiesTable, enemyDropsTable } from '@/db/schema';
import { sanitizeImmunities, sanitizeMoves } from '@/lib/enemyMoves';
import { sanitizeWeaknesses } from '@/lib/elements';

const TRAITS = ['none', 'double_attack', 'poison_attack', 'physical_resist', 'magic_resist', 'regen', 'tp_steal', 'curse'];

function toRow(body: Record<string, unknown>) {
  const num = (v: unknown, def = 0) => (v === '' || v === undefined || v === null || Number.isNaN(Number(v)) ? def : Number(v));
  const str = (v: unknown) => (typeof v === 'string' && v.trim() !== '' ? v.trim() : null);
  return {
    id: String(body.id ?? '').trim(),
    name: String(body.name ?? '').trim(),
    description: str(body.description),
    level: Math.max(1, num(body.level, 1)),
    maxHp: Math.max(1, num(body.maxHp, 30)),
    attack: Math.max(0, num(body.attack, 10)),
    defense: Math.max(0, num(body.defense, 0)),
    evasion: Math.min(95, Math.max(0, num(body.evasion, 5))),
    critChance: Math.min(100, Math.max(0, num(body.critChance, 3))),
    xpReward: Math.max(0, num(body.xpReward, 10)),
    trait: str(body.trait) ?? 'none',
    traitValue: num(body.traitValue, 0),
    zoneId: str(body.zoneId),
    isBoss: Boolean(body.isBoss),
    isFinalBoss: Boolean(body.isFinalBoss),
    dropsFragment: Boolean(body.dropsFragment),
    sprite: str(body.sprite),
    goldReward: Math.max(0, num(body.goldReward, 5)),
    family: str(body.family) ?? 'bestia',
    masteryKills: Math.max(1, num(body.masteryKills, 10)),
    masteryBonus: Math.max(0, num(body.masteryBonus, 10)),
    moves: sanitizeMoves(body.moves),
    immunities: sanitizeImmunities(body.immunities),
    weaknesses: sanitizeWeaknesses(body.weaknesses),
  };
}

// GET: catálogo completo
export async function GET() {
  try {
    const all = await db.select().from(enemiesTable).orderBy(asc(enemiesTable.zoneId), asc(enemiesTable.level));
    const drops = await db.select().from(enemyDropsTable);
    return NextResponse.json(all.map((e) => ({ ...e, drops: drops.filter((d) => d.enemyId === e.id) })));
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'Error al obtener enemigos', details: dbErrorMessage(error) },
      { status: 500 }
    );
  }
}

// POST: crea o actualiza (si el id ya existe)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const row = toRow(body);
    if (!row.id || !row.name) return NextResponse.json({ error: 'El id y el nombre son obligatorios' }, { status: 400 });
    if (!TRAITS.includes(row.trait)) return NextResponse.json({ error: 'Rasgo inválido' }, { status: 400 });
    const { id, ...rest } = row;
    const drops: { itemId: string; chance?: number; minQty?: number; maxQty?: number }[] = Array.isArray(body.drops) ? body.drops : [];
    const saved = await db.transaction(async (tx) => {
      const r = await tx.insert(enemiesTable).values(row).onConflictDoUpdate({ target: enemiesTable.id, set: rest }).returning();
      await tx.delete(enemyDropsTable).where(eq(enemyDropsTable.enemyId, id));
      const valid = drops.filter((d) => d && d.itemId);
      if (valid.length) {
        await tx.insert(enemyDropsTable).values(
          valid.map((d) => {
            const min = Math.max(1, Number(d.minQty) || 1);
            return {
              enemyId: id,
              itemId: String(d.itemId),
              chance: Math.min(100, Math.max(1, Number(d.chance) || 50)),
              minQty: min,
              maxQty: Math.max(min, Number(d.maxQty) || min),
            };
          })
        );
      }
      return r;
    });
    return NextResponse.json(saved[0], { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Error al guardar el enemigo', details: dbErrorMessage(error) }, { status: 500 });
  }
}

// DELETE /api/enemies?id=xxx
export async function DELETE(req: Request) {
  try {
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Falta el id' }, { status: 400 });
    await db.delete(enemiesTable).where(eq(enemiesTable.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Error al borrar el enemigo' }, { status: 500 });
  }
}
