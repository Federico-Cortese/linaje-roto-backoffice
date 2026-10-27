import { NextResponse } from 'next/server';
import { dbErrorMessage } from '@/lib/dbError';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { classesTable } from '@/db/schema';

const PASSIVE_STATS = ['hp_pct', 'mp_pct', 'atk_pct', 'def_pct', 'magic_pct', 'crit', 'evasion', 'tp_gain_pct', 'all_pct'];

// Normaliza el body del formulario a las columnas de la tabla
function toRow(body: Record<string, unknown>) {
  const num = (v: unknown, def = 0) => (v === '' || v === undefined || v === null ? def : Number(v));
  const str = (v: unknown) => (typeof v === 'string' && v.trim() !== '' ? v.trim() : null);
  return {
    id: String(body.id ?? '').trim(),
    name: String(body.name ?? '').trim(),
    description: str(body.description),
    tier: num(body.tier, 1),
    parentClassId: str(body.parentClassId),
    focusBranch: str(body.focusBranch),
    isSecret: Boolean(body.isSecret),
    passiveName: str(body.passiveName),
    passiveDescription: str(body.passiveDescription),
    passiveStat: str(body.passiveStat),
    passiveValue: num(body.passiveValue),
    reqLevel: num(body.reqLevel, 1),
    reqBranchLevel: num(body.reqBranchLevel, 1),
    reqFuerza: num(body.reqFuerza),
    reqMagia: num(body.reqMagia),
    reqAgilidad: num(body.reqAgilidad),
    reqFragments: num(body.reqFragments),
    unlockMode: body.unlockMode === 'event' ? 'event' : 'evolution',
    icon: str(body.icon),
  };
}

// GET: catálogo completo de clases
export async function GET() {
  try {
    const all = await db.select().from(classesTable).orderBy(asc(classesTable.tier), asc(classesTable.name));
    return NextResponse.json(all);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: 'Error al obtener clases', details: dbErrorMessage(error) },
      { status: 500 }
    );
  }
}

// POST: crea una clase o la actualiza si el id ya existe
export async function POST(req: Request) {
  try {
    const row = toRow(await req.json());
    if (!row.id || !row.name) {
      return NextResponse.json({ error: 'El id y el nombre son obligatorios' }, { status: 400 });
    }
    if (row.passiveStat && !PASSIVE_STATS.includes(row.passiveStat)) {
      return NextResponse.json({ error: 'Tipo de pasiva inválido' }, { status: 400 });
    }
    const { id, ...rest } = row;
    const saved = await db
      .insert(classesTable)
      .values(row)
      .onConflictDoUpdate({ target: classesTable.id, set: rest })
      .returning();
    return NextResponse.json(saved[0], { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Error al guardar la clase' }, { status: 500 });
  }
}

// DELETE /api/classes?id=xxx
export async function DELETE(req: Request) {
  try {
    const id = new URL(req.url).searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Falta el id' }, { status: 400 });
    if (id === 'marginado') {
      return NextResponse.json({ error: 'Marginado es la clase inicial y no se puede borrar' }, { status: 400 });
    }
    await db.delete(classesTable).where(eq(classesTable.id, id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Error al borrar la clase' }, { status: 500 });
  }
}
