// Genera la contraseña del backoffice (larga y aleatoria) y su hash.
// Uso, en la carpeta pasantias-bo:   npm run crear-clave
// La contraseña se muestra UNA sola vez: guardala. En el servidor solo va el hash.
import { randomBytes, randomInt, scryptSync } from 'node:crypto';

const LARGO = 48;
// Sin comillas, barras, espacios ni caracteres parecidos (0/O, 1/l/I) para copiarla sin errores
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const NUMEROS = '23456789';
const SIMBOLOS = '!#%&*+-=?@^_~.:;';
const TODOS = LETRAS + NUMEROS + SIMBOLOS;

function generar() {
  // al menos 4 de cada tipo, el resto al azar, y después se mezcla
  const chars = [];
  for (let i = 0; i < 4; i++) {
    chars.push(LETRAS[randomInt(LETRAS.length)], NUMEROS[randomInt(NUMEROS.length)], SIMBOLOS[randomInt(SIMBOLOS.length)]);
  }
  while (chars.length < LARGO) chars.push(TODOS[randomInt(TODOS.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

const N = 16384, r = 8, p = 1;
const password = process.argv[2] ?? generar();
const salt = randomBytes(16);
const hash = scryptSync(password, salt, 32, { N, r, p, maxmem: 64 * 1024 * 1024 });
const linea = `scrypt:${N}:${r}:${p}:${salt.toString('base64url')}:${hash.toString('base64url')}`;

console.log(`\nUsuario:      ${process.env.USUARIO ?? 'Federico Cortese'}`);
console.log(`Contraseña:   ${password}`);
console.log('\n  -> Guardala ahora en un lugar seguro. No se vuelve a mostrar y no se puede recuperar.');
console.log('\nHash (esto es lo que va al servidor; no sirve para entrar):');
console.log(`BO_ADMIN_PASSWORD_HASH=${linea}`);
console.log(`BO_SESSION_SECRET=${randomBytes(48).toString('hex')}\n`);
console.log('Para usarlo en tu PC, pegá esas dos líneas en el .env del backoffice.');
console.log('En producción lo carga Pulumi (pasantias-infra): ver README, o agregar-admin.ps1 para otro admin.\n');
