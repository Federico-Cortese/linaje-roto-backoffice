import { NextResponse } from 'next/server';
import { db } from '@/db';
import { itemTypes } from '@/db/schema';

// GET: Obtener la lista de tipos de ítems
export async function GET() {
  try {
    const types = await db.select().from(itemTypes);
    return NextResponse.json(types);
  } catch (error) {
    return NextResponse.json(
      { error: 'Error al obtener los tipos', details: error.message },
      { status: 500 }
    );
  }
}