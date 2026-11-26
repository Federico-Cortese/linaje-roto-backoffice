import { context, propagation, trace } from '@opentelemetry/api';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import { W3CTraceContextPropagator } from '@opentelemetry/core';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-grpc';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { BatchSpanProcessor, TraceIdRatioBasedSampler, TracerProvider } from '@opentelemetry/sdk-trace';
import { Metadata, credentials } from '@grpc/grpc-js';
import { GoogleAuth } from 'google-auth-library';

// Trazas del backoffice a Google Cloud Trace, por OTLP (telemetry.googleapis.com).
// En Cloud Run las credenciales salen de su cuenta de servicio (linaje-backoffice).
// Poco tráfico: se guarda todo; se puede bajar con OTEL_SAMPLE_RATE (0 a 1).
export async function startTracing() {
  const auth = new GoogleAuth({ scopes: 'https://www.googleapis.com/auth/cloud-platform' });
  const client = await auth.getClient();
  const project = process.env.GOOGLE_CLOUD_PROJECT || (await auth.getProjectId());

  const exporter = new OTLPTraceExporter({
    url: 'https://telemetry.googleapis.com:443',
    // TLS + el token de la cuenta de servicio en cada envío
    credentials: credentials.combineChannelCredentials(
      credentials.createSsl(),
      credentials.createFromMetadataGenerator((_params, callback) => {
        client
          .getRequestHeaders()
          .then((headers) => {
            const metadata = new Metadata();
            headers.forEach((value, key) => metadata.add(key, value));
            callback(null, metadata);
          })
          .catch((err: Error) => callback(err));
      }),
    ),
  });

  const rate = Number(process.env.OTEL_SAMPLE_RATE);
  const provider = new TracerProvider({
    resource: resourceFromAttributes({
      'service.name': process.env.OTEL_SERVICE_NAME || 'linaje-backoffice',
      'service.version': process.env.K_REVISION || 'local',
      'gcp.project_id': project, // lo exige la API de telemetría de Google
    }),
    sampler: new TraceIdRatioBasedSampler(Number.isFinite(rate) && rate >= 0 && rate <= 1 ? rate : 1),
    spanProcessors: [new BatchSpanProcessor({ exporter })],
  });

  // Contexto (para que los spans de un pedido queden juntos) y propagación W3C (traceparent de Cloud Run)
  context.setGlobalContextManager(new AsyncLocalStorageContextManager().enable());
  propagation.setGlobalPropagator(new W3CTraceContextPropagator());
  trace.setGlobalTracerProvider(provider);

  // Cloud Run avisa con SIGTERM antes de apagar: se mandan las trazas pendientes
  process.once('SIGTERM', () => {
    provider.shutdown().catch(() => {});
  });
}
