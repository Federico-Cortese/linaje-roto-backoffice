import { NextResponse } from 'next/server';
import { db } from '@/db';
import { skillsTable } from '@/db/schema';

// GET: Obtener todas las habilidades
export async function GET() {
  try {
    const allSkills = await db.select().from(skillsTable);
    return NextResponse.json(allSkills);
  } catch (error) {
    return NextResponse.json({ error: 'Error al obtener habilidades' }, { status: 500 });
  }
}

// POST: Crear una nueva habilidad
export async function POST(req: Request) {
  try {
    const body = await req.json();

    const newSkill = await db.insert(skillsTable).values({
      id: body.id,                 // Ej: 'warrior_basic', 'fireball'
      name: body.name,
      description: body.description,
      classType: body.classType,   // 'guerrero' | 'mago' | 'asesino'
      skillType: body.skillType,   // 'basico' | 'tecnica' | 'magia'
      mpCost: body.mpCost || 0,
      tpCost: body.tpCost || 0,
      tpGenerated: body.tpGenerated || 10,
      power: body.power || 10,
      scalingStat: body.scalingStat || 'fuerza', // 'fuerza' | 'magia' | 'agilidad'
      requiredBranchLevel: body.requiredBranchLevel || 1,
      requiredClassId: body.requiredClassId || null, // null = habilidad general
      icon: body.icon || '',
    }).returning();

    return NextResponse.json(newSkill[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Error al crear la habilidad' }, { status: 500 });
  }
}