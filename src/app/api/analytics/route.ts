import { NextRequest, NextResponse } from 'next/server';
import logger from '@/lib/logger';

export async function POST(request: NextRequest) {
  try {
    const event = await request.json() as Record<string, unknown>;
    
    // Log the event with structured data for Loki
    logger.info('Analytics event', {
      event_type: event?.event_type,
      page: event?.page,
      element: event?.element,
      duration: event?.duration,
      session_id: event?.session_id,
      user_agent: event?.user_agent,
      timestamp: event?.timestamp,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('Failed to process analytics event', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    
    return NextResponse.json(
      { error: 'Failed to process event' },
      { status: 500 }
    );
  }
}
