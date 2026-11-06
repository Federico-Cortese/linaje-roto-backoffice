import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';

// Cloudflare Access deja en cada pedido un JWT firmado (cabecera Cf-Access-Jwt-Assertion).
// Lo verificamos acá: si alguien llegara al backoffice sin pasar por Cloudflare Access,
// no tiene ese token y se lo rechaza.
//
// Variables de entorno:
//   CF_ACCESS_TEAM_DOMAIN  https://<equipo>.cloudflareaccess.com
//   CF_ACCESS_AUD          el "Application Audience (AUD) Tag" de la aplicación en Access

let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;
let jwksTeam = '';

export type AccessConfig = { team: string; aud: string } | null;

export function accessConfig(): AccessConfig {
  const team = (process.env.CF_ACCESS_TEAM_DOMAIN ?? '').trim().replace(/\/+$/, '');
  const aud = (process.env.CF_ACCESS_AUD ?? '').trim();
  if (!team || !aud) return null;
  return { team: /^https?:\/\//.test(team) ? team : `https://${team}`, aud };
}

export async function verifyAccessToken(token: string, cfg: { team: string; aud: string }): Promise<JWTPayload> {
  if (!jwks || jwksTeam !== cfg.team) {
    jwks = createRemoteJWKSet(new URL(`${cfg.team}/cdn-cgi/access/certs`));
    jwksTeam = cfg.team;
  }
  const { payload } = await jwtVerify(token, jwks, {
    issuer: cfg.team,
    audience: cfg.aud,
    algorithms: ['RS256'],
  });
  return payload;
}
