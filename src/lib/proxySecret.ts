import { timingSafeEqual } from 'node:crypto';

// En producción el backoffice corre en Cloud Run detrás de un Worker de Cloudflare,
// que agrega X-Linaje-Proxy con un secreto compartido (PROXY_SECRET) y la IP real
// en X-Linaje-Client-IP. Sin el secreto se rechaza: nadie entra directo a *.run.app.

export function proxySecret(): string {
  return (process.env.PROXY_SECRET ?? '').trim();
}

export function viaProxy(headers: Headers): boolean {
  const esperado = proxySecret();
  if (!esperado) return false;
  const recibido = Buffer.from(headers.get('x-linaje-proxy') ?? '');
  const ok = Buffer.from(esperado);
  return recibido.length === ok.length && timingSafeEqual(recibido, ok);
}

// IP real del cliente para el freno contra fuerza bruta
export function clientIp(headers: Headers): string {
  if (viaProxy(headers)) {
    const ip = (headers.get('x-linaje-client-ip') ?? '').trim();
    if (ip) return ip;
  }
  return headers.get('cf-connecting-ip') ?? headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local';
}
