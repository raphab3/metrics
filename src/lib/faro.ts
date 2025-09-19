'use client';

import { initializeFaro, getWebInstrumentations } from '@grafana/faro-web-sdk';

let faroInstance: any = null;
let faroInitialized = false;

export function initFaro() {
  if (typeof window === 'undefined') {
    return null;
  }

  if (faroInitialized && faroInstance) {
    return faroInstance;
  }

  try {
    faroInstance = initializeFaro({
      url: 'http://localhost:3100/loki/api/v1/push',
      app: {
        name: 'frontend-analytics-app',
        version: '1.0.0',
        environment: 'development',
      },
      instrumentations: [
        ...getWebInstrumentations({
          captureConsole: true,
          captureConsoleDisabledLevels: [],
        }),
      ],
      sessionTracking: {
        enabled: true,
        persistent: true,
      },
      beforeSend: (item: any) => {
        // Adicionar contexto customizado
        if (item.meta) {
          item.meta.page = window.location.pathname;
          item.meta.userAgent = navigator.userAgent;
        }
        return item;
      },
    });

    faroInitialized = true;
    console.log('✅ Grafana Faro initialized successfully');

    return faroInstance;
  } catch (error) {
    console.error('❌ Failed to initialize Grafana Faro:', error);
    return null;
  }
}

// Hook para usar o Faro em componentes React
export function useFaro() {
  if (typeof window === 'undefined') {
    return null;
  }

  // Inicializar se ainda não foi
  if (!faroInitialized) {
    initFaro();
  }

  return {
    // Capturar erros customizados
    captureException: (error: Error, context?: Record<string, any>) => {
      try {
        const faro = (window as any).faro;
        if (faro) {
          faro.api.pushError(error, context);
        }
      } catch (e) {
        console.error('Failed to capture exception with Faro:', e);
      }
    },

    // Capturar eventos customizados
    captureEvent: (name: string, attributes?: Record<string, any>) => {
      try {
        const faro = (window as any).faro;
        if (faro) {
          faro.api.pushEvent(name, attributes);
        }
      } catch (e) {
        console.error('Failed to capture event with Faro:', e);
      }
    },

    // Adicionar contexto do usuário
    setUser: (user: { id?: string; email?: string; username?: string }) => {
      try {
        const faro = (window as any).faro;
        if (faro) {
          faro.api.setUser(user);
        }
      } catch (e) {
        console.error('Failed to set user with Faro:', e);
      }
    },

    // Medir performance customizada
    measurePerformance: (name: string, fn: () => void | Promise<void>) => {
      const start = performance.now();
      
      try {
        const result = fn();
        
        if (result instanceof Promise) {
          return result.finally(() => {
            const duration = performance.now() - start;
            const faro = (window as any).faro;
            if (faro) {
              faro.api.pushMeasurement({
                type: 'custom_performance',
                name,
                value: duration,
                unit: 'ms',
              });
            }
          });
        } else {
          const duration = performance.now() - start;
          const faro = (window as any).faro;
          if (faro) {
            faro.api.pushMeasurement({
              type: 'custom_performance',
              name,
              value: duration,
              unit: 'ms',
            });
          }
          return result;
        }
      } catch (error) {
        const duration = performance.now() - start;
        const faro = (window as any).faro;
        if (faro) {
          faro.api.pushError(error as Error, { 
            context: 'performance_measurement',
            operation: name,
            duration 
          });
        }
        throw error;
      }
    },
  };
}
