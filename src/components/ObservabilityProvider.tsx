'use client';

import { useEffect } from 'react';
import { observability } from '@/lib/observability';

interface ObservabilityProviderProps {
  children: React.ReactNode;
}

export function ObservabilityProvider({ children }: ObservabilityProviderProps) {
  useEffect(() => {
    // Inicializar observabilidade apenas no cliente
    if (typeof window !== 'undefined') {
      observability.init();
      
      // Capturar informações da sessão
      observability.captureEvent('session_start', {
        page: window.location.pathname,
        referrer: document.referrer,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString(),
      });

      // Capturar mudanças de visibilidade da página
      const handleVisibilityChange = () => {
        observability.captureEvent('page_visibility_change', {
          hidden: document.hidden,
          visibilityState: document.visibilityState,
        });
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);

      // Capturar quando o usuário sai da página
      const handleBeforeUnload = () => {
        observability.captureEvent('session_end', {
          page: window.location.pathname,
          timestamp: new Date().toISOString(),
        });
      };

      window.addEventListener('beforeunload', handleBeforeUnload);

      // Cleanup
      return () => {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        window.removeEventListener('beforeunload', handleBeforeUnload);
      };
    }
  }, []);

  return <>{children}</>;
}
