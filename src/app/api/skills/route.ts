import { NextResponse } from 'next/server';
import { dbErrorMessage } from '@/lib/dbError';
import { db } from '@/db';
import { skillsTable } from '@/db/schema';
import { sanitizeElement } from '@/lib/elements';

// GET: Obtener todas las habilidades
export async function GET() {
  try {
    const allSkills = await db.select().from(skillsTable);
    return NextResponse.json(allSkills);
  } catch (error) {
    return NextResponse.json(
      { error: 'Error al obtener habilidades', details: dbErrorMessage(error) },
      { status: 500 }
    );
  }
}

// POST: Crear una nueva habilidad
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const row = {
      id: body.id,                 // Ej: 'warrior_basic', 'fireball'
      name: body.name,
      description: body.description,
      classType: body.classType,   // 'guerrero' | 'mago' | 'asesino'
      skillType: body.skillType,   // 'basico' | 'tecnica' | 'magia' | 'ulti'
      mpCost: body.mpCost || 0,
      tpCost: body.tpCost || 0,
      tpGenerated: body.tpGenerated || 10,
      power: body.power || 10,
      scalingStat: body.scalingStat || 'fuerza', // 'fuerza' | 'magia' | 'agilidad'
      requiredBranchLevel: body.requiredBranchLevel || 1,
      requiredClassId: body.requiredClassId || null, // null = habilidad general
      requiredSkillId: body.requiredSkillId && body.requiredSkillId !== body.id ? String(body.requiredSkillId) : null,
      requiredSkillLevel: Math.min(3, Math.max(1, Number(body.requiredSkillLevel) || 2)),
      effectType: Array.isArray(body.effects) && body.effects[0]?.type ? body.effects[0].type : body.effectType || 'none',
      effectValue: Number(body.effectValue) || 0,
      effectTurns: Number(body.effectTurns) || 0,
      hits: Math.max(1, Number(body.hits) || 1),
      category: ['ofensiva', 'estado', 'potenciacion', 'recuperacion'].includes(body.category) ? body.category : 'ofensiva',
      effects: Array.isArray(body.effects)
        ? body.effects
            .filter((e: { type?: string }) => e && typeof e.type === 'string' && e.type !== '')
            .map((e: { type: string; value?: number; turns?: number }) => ({
              type: e.type,
              value: Math.max(0, Number(e.value) || 0),
              turns: Math.max(0, Number(e.turns) || 0),
            }))
        : [],
      element: sanitizeElement(body.element),
      icon: body.icon || '',
    };

    // Crea o actualiza si el id ya existe
    const { id, ...rest } = row;
    const saved = await db.insert(skillsTable).values(row).onConflictDoUpdate({ target: skillsTable.id, set: rest }).returning();

    return NextResponse.json(saved[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Error al crear la habilidad', details: dbErrorMessage(error) }, { status: 500 });
  }
}