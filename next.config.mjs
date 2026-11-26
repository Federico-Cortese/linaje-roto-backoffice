/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Las trazas usan gRPC y la autenticación de Google: se cargan tal cual desde node_modules
  serverExternalPackages: ['@opentelemetry/exporter-trace-otlp-grpc', '@grpc/grpc-js', 'google-auth-library'],
};

export default nextConfig;
