'use client';

// Aviso cuando una pestaña no pudo leer su tabla (casi siempre: falta correr una migración de sql/).
export default function LoadError({ message, onRetry }: { message: string | null; onRetry?: () => void }) {
  if (!message) return null;
  const missing = /does not exist|no existe/i.test(message);
  return (
    <div className="bg-red-950/60 border border-red-800 text-red-200 rounded-lg p-4 text-sm space-y-1">
      <p className="font-semibold">No se pudieron cargar los datos de la base.</p>
      <p className="font-mono text-xs text-red-300 break-all">{message}</p>
      {missing && (
        <p className="text-xs text-red-200/80">
          Parece que falta una columna o tabla: corré las migraciones de la carpeta <code>sql/</code> (001, 002, 003…) en orden.
        </p>
      )}
      {onRetry && (
        <button onClick={onRetry} className="mt-1 text-xs underline hover:text-white">
          Reintentar
        </button>
      )}
    </div>
  );
}

// Lee la respuesta de un GET de lista: devuelve el array o tira un Error con el detalle del servidor.
export async function readList<T>(res: Response): Promise<T[]> {
  const data = await res.json().catch(() => null);
  if (Array.isArray(data)) return data as T[];
  const detail = data?.details || data?.error || `HTTP ${res.status}`;
  throw new Error(detail);
}
