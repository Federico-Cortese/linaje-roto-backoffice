import { NextResponse, type NextRequest } from 'next/server';
import { accessConfig, verifyAccessToken } from '@/lib/cloudflareAccess';

// El backoffice no tiene login propio: quien entra lo hace a través de Cloudflare Access.
// Este proxy corre antes de cada página y cada /api y exige el token de Access.
//  - En desarrollo (npm run dev) y sin configurar, deja pasar para poder trabajar local.
//  - En producción sin configurar, NO deja pasar (mejor cerrado que abierto).

function deny(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === '/api/health') return NextResponse.next();

  const cfg = accessConfig();
  if (!cfg) {
    if (process.env.NODE_ENV !== 'production') return NextResponse.next();
    return deny(503, 'Backoffice sin configurar: faltan CF_ACCESS_TEAM_DOMAIN y CF_ACCESS_AUD');
  }

  const token =
    request.headers.get('cf-access-jwt-assertion') ?? request.cookies.get('CF_Authorization')?.value;
  if (!token) return deny(401, 'Entrá al backoffice desde su dirección pública (Cloudflare Access)');

  try {
    const payload = await verifyAccessToken(token, cfg);
    const headers = new Headers(request.headers);
    if (typeof payload.email === 'string') headers.set('x-backoffice-user', payload.email);
    return NextResponse.next({ request: { headers } });
  } catch {
    return deny(403, 'Sesión de Cloudflare Access inválida o vencida');
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
