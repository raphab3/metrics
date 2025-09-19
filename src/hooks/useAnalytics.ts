import { useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import analytics from '@/lib/analytics';

export function useAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    analytics.trackPageView(pathname);
  }, [pathname]);

  const trackClick = useCallback((element: string) => {
    analytics.trackButtonClick(element, pathname);
  }, [pathname]);

  const trackError = useCallback((error: string) => {
    analytics.trackError(error, pathname);
  }, [pathname]);

  const trackWarning = useCallback((warning: string) => {
    analytics.trackWarning(warning, pathname);
  }, [pathname]);

  const trackCustomEvent = useCallback((eventType: string, data?: Record<string, any>) => {
    analytics.trackCustomEvent(eventType, data);
  }, []);

  return {
    trackClick,
    trackError,
    trackWarning,
    trackCustomEvent,
  };
}
