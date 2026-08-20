import { NextResponse } from 'next/server';
import { db } from '@/db';
import { itemTypes } from '@/db/schema';

// GET: Obtener la lista completa de tipos de ítems
export async function GET() {
  try {
    const types = await db.select().from(itemTypes);
    return NextResponse.json(types);
  } catch (error) {
    console.error('Error en GET /api/types:', error);
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    
    return NextResponse.json(
      { error: 'Error al obtener los tipos', details: errorMessage },
      { status: 500 }
    );
  }
}