import { NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/lib/session';

export const dynamic = 'force-dynamic';

export function POST() {
  // Redirección relativa: detrás de Cloudflare y del balanceador, la URL interna no es la pública
  const res = new NextResponse(null, { status: 303, headers: { Location: '/login' } });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
