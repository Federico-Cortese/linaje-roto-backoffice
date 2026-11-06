import { SignJWT, jwtVerify } from 'jose';

// Usuario del backoffice. El nombre va fijo en el código; la contraseña NO:
// solo se guarda su hash (BO_ADMIN_PASSWORD_HASH), que se genera con `npm run crear-clave`.
export const ADMIN_USER = 'Federico Cortese';

export const SESSION_COOKIE = 'bo_session';
export const SESSION_HOURS = 8;

const ISSUER = 'linaje-roto-backoffice';

function secretKey(): Uint8Array | null {
  const s = (process.env.BO_SESSION_SECRET ?? '').trim();
  return s.length >= 32 ? new TextEncoder().encode(s) : null;
}

export function loginConfigured(): boolean {
  return secretKey() !== null && (process.env.BO_ADMIN_PASSWORD_HASH ?? '').startsWith('scrypt:');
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
    return payload.user === ADMIN_USER ? ADMIN_USER : null;
  } catch {
    return null;
  }
}
