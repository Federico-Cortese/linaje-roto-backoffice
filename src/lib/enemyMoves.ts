// Movimientos especiales e inmunidades de los enemigos.
// Deben coincidir con el juego (scripts/battle.gd: ENEMY_EFFECTS y los efectos del jugador).

export interface MoveEffect {
  type: string;
  value: number;
}

export interface EnemyMove {
  id: string;
  name: string;
  text: string;
  /** Multiplicador de su ataque (0 = no pega, solo aplica efectos) */
  power: number;
  hits: number;
  /** Peso al elegir entre sus especiales */
  chance: number;
  /** 0 = siempre; 2 = solo en la segunda fase (jefes) */
  phase: number;
  /** Ultimate de jefe: sale al pasar a la segunda fase y después cada tantos turnos */
  ultimate: boolean;
  /** Turnos que no lo puede repetir después de usarlo (por defecto 4) */
  cooldown?: number;
  effects: MoveEffect[];
}

export const MOVE_EFFECTS: Record<string, string> = {
  atk_reducido: 'Te baja el ataque (−% de tu daño)',
  def_reducida: 'Te baja la defensa (+% de daño que recibís)',
  lento: 'Te vuelve lento (−evasión)',
  envenenado: 'Te envenena (% de su ataque por turno)',
  quemado: 'Te quema (% de su ataque por turno)',
  maldito: 'Te maldice (−% de tu daño)',
  furia_enemigo: 'Se enfurece (+% de ataque)',
  coraza: 'Se acoraza (+% de defensa)',
  regenera: 'Se regenera (% de su vida por turno)',
  curarse: 'Se cura al instante (% de su vida)',
  limpiar: 'Se limpia de todos tus males',
  disipar: 'Te quita todas tus mejoras',
};

/** Males del jugador a los que un enemigo puede ser inmune (los jefes siempre son inmunes a aturdir) */
export const IMMUNITY_OPTIONS: Record<string, string> = {
  veneno: 'Veneno',
  quemadura: 'Quemadura',
  sangrado: 'Sangrado',
  vampirico: 'Maldición vampírica',
  debilitado: 'Debilitado',
  quebrado: 'Quebrado',
  ralentizado: 'Ralentizado',
  marcado: 'Marcado',
  cegado: 'Cegado',
  aturdir: 'Aturdir',
};

const clamp = (n: unknown, min: number, max: number, def: number) => {
  const v = Number(n);
  return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : def;
};

const slug = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

export function sanitizeMoves(raw: unknown): EnemyMove[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((m) => m && typeof m === 'object' && String((m as EnemyMove).name ?? '').trim() !== '')
    .slice(0, 8)
    .map((m: Partial<EnemyMove>) => {
      const name = String(m.name).trim();
      return {
        id: slug(String(m.id ?? '').trim() || name) || 'movimiento',
        name,
        text: String(m.text ?? '').trim(),
        power: clamp(m.power, 0, 5, 1),
        hits: Math.round(clamp(m.hits, 1, 5, 1)),
        chance: Math.round(clamp(m.chance, 1, 100, 10)),
        phase: Number(m.phase) === 2 ? 2 : 0,
        ultimate: Boolean(m.ultimate),
        cooldown: Math.round(clamp(m.cooldown, 0, 10, 4)),
        effects: (Array.isArray(m.effects) ? m.effects : [])
          .filter((e) => e && MOVE_EFFECTS[String(e.type)])
          .slice(0, 4)
          .map((e) => ({ type: String(e.type), value: Math.round(clamp(e.value, 0, 200, 10)) })),
      };
    });
}

export function sanitizeImmunities(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.map(String).filter((t) => IMMUNITY_OPTIONS[t]))];
}
