interface AnalyticsEvent {
  event_type: string;
  page?: string;
  element?: string;
  duration?: number;
  timestamp: string;
  user_agent?: string;
  session_id: string;
}

class Analytics {
  private sessionId: string;
  private startTime: number;
  private currentPage: string;

  constructor() {
    this.sessionId = this.generateSessionId();
    this.startTime = Date.now();
    this.currentPage = '';
  }

  private generateSessionId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  private async sendEvent(event: Omit<AnalyticsEvent, 'timestamp' | 'session_id'>) {
    const fullEvent: AnalyticsEvent = {
      ...event,
      timestamp: new Date().toISOString(),
      session_id: this.sessionId,
      user_agent: navigator.userAgent,
    };

    try {
      await fetch('/api/analytics', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(fullEvent),
      });
    } catch (error) {
      console.warn('Failed to send analytics event:', error);
    }
  }

  trackPageView(page: string) {
    if (this.currentPage && this.currentPage !== page) {
      const timeOnPage = Date.now() - this.startTime;
      this.sendEvent({
        event_type: 'time_on_page',
        page: this.currentPage,
        duration: timeOnPage,
      });
    }

    this.currentPage = page;
    this.startTime = Date.now();

    this.sendEvent({
      event_type: 'page_view',
      page,
    });
  }

  trackButtonClick(element: string, page?: string) {
    this.sendEvent({
      event_type: 'button_click',
      element,
      page: page || this.currentPage,
    });
  }

  trackRouteChange(from: string, to: string) {
    this.sendEvent({
      event_type: 'route_change',
      page: `${from} -> ${to}`,
    });
  }

  trackError(error: string, page?: string) {
    this.sendEvent({
      event_type: 'error',
      page: page || this.currentPage,
      element: error,
    });
  }

  trackWarning(warning: string, page?: string) {
    this.sendEvent({
      event_type: 'warning',
      page: page || this.currentPage,
      element: warning,
    });
  }

  trackCustomEvent(eventType: string, data: Record<string, any> = {}) {
    this.sendEvent({
      event_type: eventType,
      page: this.currentPage,
      ...data,
    });
  }
}

export const analytics = new Analytics();
export default analytics;
