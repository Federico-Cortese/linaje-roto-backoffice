// Tipos de daño (debilidades). Deben coincidir con el juego (CharacterStats.ELEMENTS).
// Una habilidad tiene un tipo; si el enemigo es débil a ese tipo, recibe +50% de daño.

export const ELEMENT_OPTIONS: Record<string, string> = {
  contundente: 'Contundente',
  cortante: 'Cortante',
  perforante: 'Perforante',
  fuego: 'Fuego',
  hielo: 'Hielo',
  rayo: 'Rayo',
  sombra: 'Sombra',
  luz: 'Luz',
};

export function sanitizeElement(raw: unknown): string | null {
  const v = String(raw ?? '').trim();
  return ELEMENT_OPTIONS[v] ? v : null;
}

export function sanitizeWeaknesses(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.map(String).filter((t) => ELEMENT_OPTIONS[t]))];
}
