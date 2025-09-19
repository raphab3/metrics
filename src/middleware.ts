import { NextRequest, NextResponse } from 'next/server';
import logger from './lib/logger';

export function middleware(request: NextRequest) {
  const startTime = Date.now();

  logger.info('Request received', {
    method: request.method,
    url: request.url,
    pathname: request.nextUrl.pathname,
    userAgent: request.headers.get('user-agent'),
  });

  const response = NextResponse.next();

  const duration = Date.now() - startTime;

  logger.info('Request completed', {
    method: request.method,
    url: request.url,
    pathname: request.nextUrl.pathname,
    statusCode: response.status,
    duration,
  });

  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
  runtime: 'nodejs',
};
