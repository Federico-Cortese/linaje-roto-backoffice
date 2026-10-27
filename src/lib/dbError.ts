// Drizzle envuelve el error de Postgres: el motivo real (ej. 'column "x" does not exist') está en `cause`.
export function dbErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const cause = (error as { cause?: unknown }).cause;
    if (cause instanceof Error && cause.message) return cause.message;
    return error.message;
  }
  return String(error);
}
