import { NextResponse, type NextRequest } from 'next/server';
import { accessConfig, verifyAccessToken } from '@/lib/cloudflareAccess';
import { SESSION_COOKIE, loginConfigured, readSession } from '@/lib/session';

// Dos cerraduras antes de cada página y cada /api del backoffice:
//  1. Cloudflare Access: el token que deja Cloudflare tiene que ser válido.
//  2. Usuario y contraseña propios del backoffice (sesión en una cookie firmada).
// En desarrollo (npm run dev), lo que no esté configurado se saltea para poder trabajar local.
// En producción, si falta configurar algo, no deja entrar a nadie (mejor cerrado que abierto).

const PUBLIC_PATHS = new Set(['/login', '/api/auth/login', '/api/auth/logout']);

function deny(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/api/health') return NextResponse.next();
  const production = process.env.NODE_ENV === 'production';

  // 1. Cloudflare Access
  const cfg = accessConfig();
  if (cfg) {
    const token =
      request.headers.get('cf-access-jwt-assertion') ?? request.cookies.get('CF_Authorization')?.value;
    if (!token) return deny(401, 'Entrá al backoffice desde su dirección pública (Cloudflare Access)');
    try {
      await verifyAccessToken(token, cfg);
    } catch {
      return deny(403, 'Sesión de Cloudflare Access inválida o vencida');
    }
  } else if (production) {
    return deny(503, 'Backoffice sin configurar: faltan CF_ACCESS_TEAM_DOMAIN y CF_ACCESS_AUD');
  }

  // 2. Usuario y contraseña del backoffice
  if (PUBLIC_PATHS.has(pathname)) return NextResponse.next();
  if (!loginConfigured()) {
    if (!production) return NextResponse.next();
    return deny(503, 'Backoffice sin configurar: faltan BO_ADMIN_PASSWORD_HASH y BO_SESSION_SECRET');
  }
  const user = await readSession(request.cookies.get(SESSION_COOKIE)?.value);
  if (!user) {
    if (pathname.startsWith('/api/')) return deny(401, 'Iniciá sesión en el backoffice');
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
