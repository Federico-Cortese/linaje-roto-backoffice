import { NextResponse, type NextRequest } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { verifyPassword } from '@/lib/password';
import { ADMIN_USER, SESSION_COOKIE, SESSION_HOURS, createSession, loginConfigured } from '@/lib/session';

export const dynamic = 'force-dynamic';

// Freno contra fuerza bruta: 5 intentos fallidos cada 15 minutos por IP.
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const fails = new Map<string, { count: number; since: number }>();

function clientIp(req: NextRequest): string {
  return (
    req.headers.get('cf-connecting-ip') ??
    req.headers.get('x-forwarded-for')?.split(',')[0].trim() ??
    'local'
  );
}

function sameText(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(req: NextRequest) {
  if (!loginConfigured()) {
    return NextResponse.json({ error: 'El login del backoffice no está configurado' }, { status: 503 });
  }
  const ip = clientIp(req);
  const now = Date.now();
  const f = fails.get(ip);
  if (f && now - f.since < WINDOW_MS && f.count >= MAX_FAILS) {
    const mins = Math.ceil((WINDOW_MS - (now - f.since)) / 60000);
    return NextResponse.json({ error: `Demasiados intentos. Probá de nuevo en ${mins} min.` }, { status: 429 });
  }

  let user = '';
  let password = '';
  try {
    const body = await req.json();
    user = String(body?.user ?? '').trim();
    password = String(body?.password ?? '');
  } catch {
    return NextResponse.json({ error: 'Pedido inválido' }, { status: 400 });
  }

  const okUser = sameText(user, ADMIN_USER);
  const okPass = password.length > 0 && password.length <= 512 &&
    (await verifyPassword(password, process.env.BO_ADMIN_PASSWORD_HASH ?? ''));

  if (!okUser || !okPass) {
    const entry = f && now - f.since < WINDOW_MS ? f : { count: 0, since: now };
    entry.count++;
    fails.set(ip, entry);
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: 'Usuario o contraseña incorrectos' }, { status: 401 });
  }

  fails.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createSession(ADMIN_USER), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_HOURS * 3600,
  });
  return res;
}
