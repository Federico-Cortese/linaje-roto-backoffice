// Next.js llama a register() una vez al arrancar el server.
// En Cloud Run (K_SERVICE) se activan las trazas de OpenTelemetry hacia Google Cloud Trace:
// Next.js ya crea un span por cada pedido, página y ruta de la API.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const enabled = process.env.OTEL_ENABLED ? process.env.OTEL_ENABLED === 'true' : Boolean(process.env.K_SERVICE);
  if (!enabled) return;
  const { startTracing } = await import('./lib/tracing');
  await startTracing().catch((e) => console.error('[OTEL] No se pudieron activar las trazas:', e));
}
