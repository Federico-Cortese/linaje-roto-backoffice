import { SignJWT, jwtVerify } from 'jose';

// Usuarios del backoffice. Las contraseñas NUNCA se guardan: solo su hash scrypt
// (se genera con `npm run crear-clave`).
//  - ADMIN_USER usa BO_ADMIN_PASSWORD_HASH.
//  - Otros admins, cada uno con su propia contraseña, van en BO_ADMINS como JSON:
//    {"Tulio Ballari":"scrypt:..."}
export const ADMIN_USER = 'Federico Cortese';

let cache: { raw: string; users: Map<string, string> } | null = null;

export function adminUsers(): Map<string, string> {
  const main = (process.env.BO_ADMIN_PASSWORD_HASH ?? '').trim();
  const extra = (process.env.BO_ADMINS ?? '').trim();
  const raw = `${main}\n${extra}`;
  if (cache?.raw === raw) return cache.users;

  const users = new Map<string, string>();
  if (main.startsWith('scrypt:')) users.set(ADMIN_USER, main);
  if (extra) {
    try {
      const obj = JSON.parse(extra) as Record<string, unknown>;
      for (const [name, hash] of Object.entries(obj)) {
        const n = name.trim();
        if (n && typeof hash === 'string' && hash.startsWith('scrypt:')) users.set(n, hash.trim());
      }
    } catch {
      console.error('BO_ADMINS no es un JSON válido: se ignora');
    }
  }
  cache = { raw, users };
  return users;
}

export const SESSION_COOKIE = 'bo_session';
export const SESSION_HOURS = 8;

const ISSUER = 'linaje-roto-backoffice';

function secretKey(): Uint8Array | null {
  const s = (process.env.BO_SESSION_SECRET ?? '').trim();
  return s.length >= 32 ? new TextEncoder().encode(s) : null;
}

export function loginConfigured(): boolean {
  return secretKey() !== null && adminUsers().size > 0;
}

export async function createSession(user: string): Promise<string> {
  const key = secretKey();
  if (!key) throw new Error('Falta BO_SESSION_SECRET');
  return new SignJWT({ user })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_HOURS}h`)
    .sign(key);
}

export async function readSession(token: string | undefined): Promise<string | null> {
  const key = secretKey();
  if (!key || !token) return null;
  try {
    const { payload } = await jwtVerify(token, key, { issuer: ISSUER, algorithms: ['HS256'] });
    return typeof payload.user === 'string' && adminUsers().has(payload.user) ? payload.user : null;
  } catch {
    return null;
  }
}
