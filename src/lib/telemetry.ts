'use client';

import { WebTracerProvider } from '@opentelemetry/sdk-trace-web';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } from '@opentelemetry/semantic-conventions';
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-web';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { registerInstrumentations } from '@opentelemetry/instrumentation';
import { getWebAutoInstrumentations } from '@opentelemetry/auto-instrumentations-web';
import { trace, context, SpanStatusCode, SpanKind } from '@opentelemetry/api';

let telemetryInitialized = false;
let tracer: any = null;
let telemetryInstance: any = null;

export function initTelemetry() {
  if (typeof window === 'undefined') {
    return null;
  }

  if (telemetryInitialized && telemetryInstance) {
    return telemetryInstance;
  }

  try {
    // Configurar o exporter para enviar traces para o backend
    const exporter = new OTLPTraceExporter({
      url: 'http://localhost:4318/v1/traces', // Endpoint do OpenTelemetry Collector
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Configurar o provider de traces com span processor
    const provider = new WebTracerProvider({
      resource: resourceFromAttributes({
        [ATTR_SERVICE_NAME]: 'frontend-analytics-app',
        [ATTR_SERVICE_VERSION]: '1.0.0',
        'service.environment': 'development',
        'service.type': 'frontend',
      }),
      spanProcessors: [new BatchSpanProcessor(exporter)],
    });

    // Registrar o provider
    provider.register();

    // Configurar instrumentações automáticas
    registerInstrumentations({
      instrumentations: [
        getWebAutoInstrumentations({
          '@opentelemetry/instrumentation-fetch': {
            // Instrumentar fetch requests
            propagateTraceHeaderCorsUrls: [
              /^http:\/\/localhost:3002\/api\/.*/,
              /^http:\/\/localhost:4318\/.*/,
            ],
            clearTimingResources: true,
          },
          '@opentelemetry/instrumentation-xml-http-request': {
            // Instrumentar XMLHttpRequest
            propagateTraceHeaderCorsUrls: [
              /^http:\/\/localhost:3002\/api\/.*/,
            ],
          },
          '@opentelemetry/instrumentation-user-interaction': {
            // Instrumentar interações do usuário
            enabled: true,
          },
          '@opentelemetry/instrumentation-document-load': {
            // Instrumentar carregamento da página
            enabled: true,
          },
        }),
      ],
    });

    // Obter o tracer
    tracer = trace.getTracer('frontend-analytics-app', '1.0.0');

    // Criar instância de telemetria
    telemetryInstance = createTelemetryInstance();

    telemetryInitialized = true;
    console.log('✅ OpenTelemetry initialized successfully');

    return telemetryInstance;
  } catch (error) {
    console.error('❌ Failed to initialize OpenTelemetry:', error);
    return null;
  }
}

function createTelemetryInstance() {
  return {
    // Criar span customizado
    createSpan: (name: string, attributes?: Record<string, any>) => {
      if (!tracer) return null;

      const span = tracer.startSpan(name, {
        kind: SpanKind.CLIENT,
        attributes: {
          'component': 'frontend',
          'page.url': typeof window !== 'undefined' ? window.location.href : '',
          'page.pathname': typeof window !== 'undefined' ? window.location.pathname : '',
          ...attributes,
        },
      });

      return {
        span,
        end: (status?: 'ok' | 'error', message?: string) => {
          if (status === 'error') {
            span.setStatus({ code: SpanStatusCode.ERROR, message });
          } else {
            span.setStatus({ code: SpanStatusCode.OK });
          }
          span.end();
        },
        addEvent: (name: string, attributes?: Record<string, any>) => {
          span.addEvent(name, attributes);
        },
        setAttribute: (key: string, value: any) => {
          span.setAttribute(key, value);
        },
      };
    },

    // Instrumentar função com span
    withSpan: async <T>(
      name: string,
      fn: () => T | Promise<T>,
      attributes?: Record<string, any>
    ): Promise<T> => {
      if (!tracer) return fn();

      const span = tracer.startSpan(name, {
        kind: SpanKind.CLIENT,
        attributes: {
          'component': 'frontend',
          'page.url': typeof window !== 'undefined' ? window.location.href : '',
          'page.pathname': typeof window !== 'undefined' ? window.location.pathname : '',
          ...attributes,
        },
      });

      try {
        const result = await context.with(trace.setSpan(context.active(), span), fn);
        span.setStatus({ code: SpanStatusCode.OK });
        return result;
      } catch (error) {
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: error instanceof Error ? error.message : 'Unknown error'
        });
        span.recordException(error as Error);
        throw error;
      } finally {
        span.end();
      }
    },

    // Instrumentar requisição HTTP
    instrumentFetch: async (
      url: string,
      options?: RequestInit,
      spanName?: string
    ) => {
      const name = spanName || `HTTP ${options?.method || 'GET'} ${url}`;

      return telemetryInstance?.withSpan(name, async () => {
        const response = await fetch(url, options);

        // Adicionar atributos da resposta
        const span = trace.getActiveSpan();
        if (span) {
          span.setAttributes({
            'http.method': options?.method || 'GET',
            'http.url': url,
            'http.status_code': response.status,
            'http.status_text': response.statusText,
          });
        }

        return response;
      }, {
        'http.method': options?.method || 'GET',
        'http.url': url,
      });
    },

    // Obter trace ID atual
    getCurrentTraceId: () => {
      try {
        const span = trace.getActiveSpan();
        if (span) {
          const spanContext = span.spanContext();
          return spanContext.traceId;
        }
        return null;
      } catch (error) {
        console.warn('⚠️ Error getting trace ID:', error);
        return null;
      }
    },

    // Obter span ID atual
    getCurrentSpanId: () => {
      try {
        const span = trace.getActiveSpan();
        if (span) {
          const spanContext = span.spanContext();
          return spanContext.spanId;
        }
        return null;
      } catch (error) {
        console.warn('⚠️ Error getting span ID:', error);
        return null;
      }
    },
  };
}

// Hook para usar OpenTelemetry em componentes React
export function useTelemetry() {
  if (typeof window === 'undefined') {
    return null;
  }

  // Inicializar se ainda não foi
  if (!telemetryInitialized || !telemetryInstance) {
    return initTelemetry();
  }

  return telemetryInstance;
}
