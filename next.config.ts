import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    OTEL_EXPORTER_JAEGER_ENDPOINT: 'http://localhost:14268/api/traces',
    OTEL_SERVICE_NAME: 'metrics-nextjs-app',
    OTEL_SERVICE_VERSION: '1.0.0',
  },
};

export default nextConfig;
