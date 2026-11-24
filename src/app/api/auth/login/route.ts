import { NextResponse, type NextRequest } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { verifyPassword } from '@/lib/password';
import { clientIp } from '@/lib/proxySecret';
import { SESSION_COOKIE, SESSION_HOURS, adminUsers, createSession, loginConfigured } from '@/lib/session';

export const dynamic = 'force-dynamic';

// Freno contra fuerza bruta: 5 intentos fallidos cada 15 minutos por IP.
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const fails = new Map<string, { count: number; since: number }>();

function sameText(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(req: NextRequest) {
  if (!loginConfigured()) {
    return NextResponse.json({ error: 'El login del backoffice no está configurado' }, { status: 503 });
  }
  const ip = clientIp(req.headers);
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

  // Busca el usuario comparando contra todos (sin cortar antes) y, si no existe, verifica
  // igual contra un hash cualquiera: así la respuesta tarda lo mismo exista o no el usuario.
  const users = adminUsers();
  let match: string | null = null;
  for (const name of users.keys()) {
    if (sameText(user, name)) match = name;
  }
  const hash = users.get(match ?? '') ?? users.values().next().value ?? '';
  const okPass = password.length > 0 && password.length <= 512 && (await verifyPassword(password, hash));
  const okUser = match !== null;

  if (!okUser || !okPass) {
    const entry = f && now - f.since < WINDOW_MS ? f : { count: 0, since: now };
    entry.count++;
    fails.set(ip, entry);
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: 'Usuario o contraseña incorrectos' }, { status: 401 });
  }

  fails.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createSession(match!), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_HOURS * 3600,
  });
  return res;
}
