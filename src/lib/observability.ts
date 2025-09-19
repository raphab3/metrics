'use client';

import { initFaro, useFaro } from './faro';
import { initTelemetry, useTelemetry } from './telemetry';
import { analytics } from './analytics';

// Sistema unificado de observabilidade
class ObservabilityManager {
  private initialized = false;
  private faro: any = null;
  private telemetry: any = null;

  init() {
    if (typeof window === 'undefined' || this.initialized) {
      return;
    }

    try {
      // Inicializar Faro (RUM + Performance + Errors)
      this.faro = initFaro();
      console.log('🔍 Faro instance:', this.faro);

      // Inicializar OpenTelemetry (Distributed Tracing)
      this.telemetry = initTelemetry();
      console.log('🔍 Telemetry instance:', this.telemetry);

      this.initialized = true;
      console.log('🚀 Observability stack initialized successfully (full mode with Faro + OpenTelemetry)');

      // Capturar erros globais não tratados
      this.setupGlobalErrorHandling();

      // Capturar performance metrics
      this.setupPerformanceMonitoring();

    } catch (error) {
      console.error('❌ Failed to initialize observability stack:', error);
    }
  }

  private setupGlobalErrorHandling() {
    // Capturar erros JavaScript não tratados
    window.addEventListener('error', (event) => {
      this.captureError(event.error, {
        type: 'unhandled_error',
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      });
    });

    // Capturar promises rejeitadas não tratadas
    window.addEventListener('unhandledrejection', (event) => {
      this.captureError(new Error(event.reason), {
        type: 'unhandled_promise_rejection',
        reason: event.reason,
      });
    });
  }

  private setupPerformanceMonitoring() {
    // Monitorar Core Web Vitals
    if ('web-vitals' in window || typeof window !== 'undefined') {
      // LCP (Largest Contentful Paint)
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          this.captureMetric('lcp', entry.startTime, {
            element: (entry as any).element?.tagName,
          });
        }
      }).observe({ entryTypes: ['largest-contentful-paint'] });

      // FID (First Input Delay)
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          this.captureMetric('fid', (entry as any).processingStart - entry.startTime, {
            eventType: (entry as any).name,
          });
        }
      }).observe({ entryTypes: ['first-input'] });

      // CLS (Cumulative Layout Shift)
      new PerformanceObserver((entryList) => {
        for (const entry of entryList.getEntries()) {
          if (!(entry as any).hadRecentInput) {
            this.captureMetric('cls', (entry as any).value);
          }
        }
      }).observe({ entryTypes: ['layout-shift'] });
    }
  }

  // Capturar erro com correlação entre sistemas
  captureError(error: Error, context?: Record<string, any>) {
    const traceId = this.telemetry && typeof this.telemetry.getCurrentTraceId === 'function'
      ? this.telemetry.getCurrentTraceId()
      : null;
    const spanId = this.telemetry && typeof this.telemetry.getCurrentSpanId === 'function'
      ? this.telemetry.getCurrentSpanId()
      : null;

    const enrichedContext = {
      ...context,
      traceId,
      spanId,
      page: typeof window !== 'undefined' ? window.location.pathname : '',
      userAgent: typeof window !== 'undefined' ? navigator.userAgent : '',
      timestamp: new Date().toISOString(),
    };

    // Enviar para Faro (com verificação de segurança)
    if (this.faro && typeof this.faro.captureException === 'function') {
      this.faro.captureException(error, enrichedContext);
    } else {
      console.warn('⚠️ Faro not available or captureException not a function');
    }

    // Enviar para analytics customizado
    analytics.trackError(error.message);

    // Adicionar ao span ativo do OpenTelemetry
    if (this.telemetry) {
      const span = this.telemetry.createSpan('error_captured', {
        'error.type': error.name,
        'error.message': error.message,
        'error.stack': error.stack,
        ...enrichedContext,
      });
      span?.end('error', error.message);
    }

    console.error('🔴 Error captured:', error.message, enrichedContext);
  }

  // Capturar evento com correlação
  captureEvent(name: string, attributes?: Record<string, any>) {
    const traceId = this.telemetry && typeof this.telemetry.getCurrentTraceId === 'function'
      ? this.telemetry.getCurrentTraceId()
      : null;
    const spanId = this.telemetry && typeof this.telemetry.getCurrentSpanId === 'function'
      ? this.telemetry.getCurrentSpanId()
      : null;
    
    const enrichedAttributes = {
      ...attributes,
      traceId,
      spanId,
      page: window.location.pathname,
      timestamp: new Date().toISOString(),
    };

    // Enviar para Faro (com verificação de segurança)
    if (this.faro && typeof this.faro.captureEvent === 'function') {
      this.faro.captureEvent(name, enrichedAttributes);
    } else {
      console.warn('⚠️ Faro not available or captureEvent not a function');
    }
    
    // Enviar para analytics customizado
    analytics.trackCustomEvent(name, enrichedAttributes);
    
    // Adicionar evento ao span ativo
    if (this.telemetry) {
      const span = this.telemetry.createSpan(`event_${name}`, enrichedAttributes);
      span?.addEvent(name, enrichedAttributes);
      span?.end('ok');
    }
  }

  // Capturar métrica de performance
  captureMetric(name: string, value: number, attributes?: Record<string, any>) {
    const traceId = this.telemetry && typeof this.telemetry.getCurrentTraceId === 'function'
      ? this.telemetry.getCurrentTraceId()
      : null;
    
    const enrichedAttributes = {
      ...attributes,
      traceId,
      page: window.location.pathname,
      timestamp: new Date().toISOString(),
    };

    // Enviar para Faro como measurement
    if (this.faro) {
      try {
        const faro = (window as any).faro;
        if (faro) {
          faro.api.pushMeasurement({
            type: 'web_vital',
            name,
            value,
            unit: 'ms',
            attributes: enrichedAttributes,
          });
        }
      } catch (e) {
        console.error('Failed to push measurement to Faro:', e);
      }
    }
    
    // Enviar para analytics customizado
    analytics.trackCustomEvent(`metric_${name}`, {
      value,
      unit: 'ms',
      ...enrichedAttributes,
    });
  }

  // Instrumentar função com observabilidade completa
  async withObservability<T>(
    name: string,
    fn: () => T | Promise<T>,
    attributes?: Record<string, any>
  ): Promise<T> {
    const start = performance.now();
    
    try {
      // Usar OpenTelemetry span
      if (this.telemetry) {
        return await this.telemetry.withSpan(name, fn, attributes);
      } else {
        return await fn();
      }
    } catch (error) {
      this.captureError(error as Error, {
        operation: name,
        ...attributes,
      });
      throw error;
    } finally {
      const duration = performance.now() - start;
      this.captureMetric(`operation_${name}`, duration, attributes);
    }
  }

  // Instrumentar requisição HTTP com observabilidade completa
  async instrumentedFetch(
    url: string,
    options?: RequestInit,
    spanName?: string
  ) {
    const name = spanName || `HTTP ${options?.method || 'GET'} ${url}`;
    
    return this.withObservability(name, async () => {
      if (this.telemetry) {
        return this.telemetry.instrumentFetch(url, options, spanName);
      } else {
        return fetch(url, options);
      }
    }, {
      'http.method': options?.method || 'GET',
      'http.url': url,
    });
  }

  // Definir contexto do usuário em todos os sistemas
  setUser(user: { id?: string; email?: string; username?: string }) {
    // Faro
    this.faro?.setUser(user);
    
    // Analytics customizado - método não existe
    // analytics.setUser(user);
    
    // OpenTelemetry (adicionar como atributos globais)
    if (this.telemetry) {
      const span = this.telemetry.createSpan('user_context_set', {
        'user.id': user.id,
        'user.email': user.email,
        'user.username': user.username,
      });
      span?.end('ok');
    }
  }
}

// Instância singleton
export const observability = new ObservabilityManager();

// Hook React para usar observabilidade
export function useObservability() {
  if (typeof window === 'undefined') {
    return null;
  }

  // Inicializar se ainda não foi
  if (!observability['initialized']) {
    observability.init();
  }

  return {
    captureError: observability.captureError.bind(observability),
    captureEvent: observability.captureEvent.bind(observability),
    captureMetric: observability.captureMetric.bind(observability),
    withObservability: observability.withObservability.bind(observability),
    instrumentedFetch: observability.instrumentedFetch.bind(observability),
    setUser: observability.setUser.bind(observability),
  };
}
