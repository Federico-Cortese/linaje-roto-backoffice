import { NextResponse } from 'next/server';
import { db } from '@/db';
import { usersTable, playerSavesTable } from '@/db/schema';
import { and, eq } from 'drizzle-orm';

// GET: Obtener todos los usuarios con los datos de su Partida 1 (cada uno puede tener hasta 3)
export async function GET() {
  try {
    const data = await db
      .select({
        user: usersTable,
        save: playerSavesTable,
      })
      .from(usersTable)
      .leftJoin(playerSavesTable, and(eq(usersTable.id, playerSavesTable.userId), eq(playerSavesTable.slot, 1)));

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: 'Error al obtener usuarios' },
      { status: 500 }
    );
  }
}

// PATCH: Actualizar estado de usuario o sus estadísticas
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { userId, isBlocked, level, experience, fuerza, magia, agilidad, statPoints } = body;

    if (!userId) {
      return NextResponse.json({ error: 'ID de usuario requerido' }, { status: 400 });
    }

    // Actualizar estado de bloqueo en usersTable si se proporciona
    if (typeof isBlocked === 'boolean') {
      await db
        .update(usersTable)
        .set({ isBlocked, updatedAt: new Date() })
        .where(eq(usersTable.id, userId));
    }

    // Actualizar o insertar estadísticas de la Partida 1 en playerSavesTable
    if (
      level !== undefined ||
      experience !== undefined ||
      fuerza !== undefined ||
      magia !== undefined ||
      agilidad !== undefined ||
      statPoints !== undefined
    ) {
      const existingSave = await db
        .select()
        .from(playerSavesTable)
        .where(and(eq(playerSavesTable.userId, userId), eq(playerSavesTable.slot, 1)));

      if (existingSave.length > 0) {
        await db
          .update(playerSavesTable)
          .set({
            ...(level !== undefined && { level }),
            ...(experience !== undefined && { experience }),
            ...(fuerza !== undefined && { fuerza }),
            ...(magia !== undefined && { magia }),
            ...(agilidad !== undefined && { agilidad }),
            ...(statPoints !== undefined && { statPoints }),
            updatedAt: new Date(),
          })
          .where(and(eq(playerSavesTable.userId, userId), eq(playerSavesTable.slot, 1)));
      } else {
        await db.insert(playerSavesTable).values({
          userId,
          slot: 1,
          level: level ?? 1,
          experience: experience ?? 0,
          fuerza: fuerza ?? 10,
          magia: magia ?? 10,
          agilidad: agilidad ?? 10,
          statPoints: statPoints ?? 0,
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Error al actualizar usuario' },
      { status: 500 }
    );
  }
}

// DELETE: Eliminar un usuario de la base de datos
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id');

    if (!userId) {
      return NextResponse.json({ error: 'ID requerido' }, { status: 400 });
    }

    await db.delete(usersTable).where(eq(usersTable.id, Number(userId)));

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Error al eliminar usuario' },
      { status: 500 }
    );
  }
}