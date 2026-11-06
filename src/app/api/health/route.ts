import { NextResponse } from 'next/server';

// Chequeo de salud para Kubernetes y el balanceador. Es la única ruta
// que no pasa por la verificación de Cloudflare Access (ver src/proxy.ts).
export const dynamic = 'force-dynamic';

export function GET() {
  return NextResponse.json({ status: 'ok' });
}
