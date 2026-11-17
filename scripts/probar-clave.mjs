// Comprueba si una contraseña corresponde a un hash del backoffice, sin mostrarla.
// Uso (PowerShell, en pasantias-bo):
//   $env:BO_HASH = (pulumi config get linaje:boPasswordHash --cwd ..\pasantias-infra); node scripts/probar-clave.mjs; Remove-Item Env:BO_HASH
import { scryptSync, timingSafeEqual } from 'node:crypto';

const stored = (process.env.BO_HASH ?? '').trim();
const parts = stored.split(':');
if (parts.length !== 6 || parts[0] !== 'scrypt') {
  console.log(`El hash no tiene el formato esperado (scrypt:N:r:p:sal:hash). Partes: ${parts.length}`);
  process.exit(1);
}

process.stdout.write('Pegá la contraseña (no se ve) y Enter: ');
const stdin = process.stdin;
stdin.setRawMode(true);
stdin.resume();
stdin.setEncoding('utf8');
let pw = '';
stdin.on('data', (chunk) => {
  for (const ch of chunk) {
    if (ch === '\r' || ch === '\n') {
      stdin.setRawMode(false);
      stdin.pause();
      process.stdout.write('\n');
      const [, n, r, p, sal, h] = parts;
      const esperado = Buffer.from(h, 'base64url');
      const real = scryptSync(pw, Buffer.from(sal, 'base64url'), esperado.length, {
        N: Number(n), r: Number(r), p: Number(p), maxmem: 64 * 1024 * 1024,
      });
      const ok = real.length === esperado.length && timingSafeEqual(real, esperado);
      console.log(ok ? 'COINCIDE: la contraseña es correcta para este hash.' : `NO coincide (largo de lo pegado: ${pw.length}).`);
      process.exit(0);
    } else if (ch === '\u0003') {
      process.exit(1);
    } else if (ch === '\u007f' || ch === '\b') {
      pw = pw.slice(0, -1);
    } else {
      pw += ch;
    }
  }
});
