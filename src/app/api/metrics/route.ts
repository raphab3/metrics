import { NextRequest, NextResponse } from 'next/server';
import { trace, metrics } from '@opentelemetry/api';
import logger from '@/lib/logger';

const tracer = trace.getTracer('api-metrics');
const meter = metrics.getMeter('api-metrics');

const apiCallCounter = meter.createCounter('api_calls_total', {
  description: 'Total number of API calls',
});

const apiResponseTime = meter.createHistogram('api_response_time_ms', {
  description: 'API response time in milliseconds',
});

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  const span = tracer.startSpan('GET /api/metrics');
  
  try {
    span.setAttributes({
      'api.endpoint': '/api/metrics',
      'api.method': 'GET',
    });

    logger.info('API metrics endpoint called');

    apiCallCounter.add(1, {
      endpoint: '/api/metrics',
      method: 'GET',
    });

    await new Promise(resolve => setTimeout(resolve, Math.random() * 100));

    const metrics = {
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
      requests: {
        total: Math.floor(Math.random() * 1000),
        success: Math.floor(Math.random() * 900),
        errors: Math.floor(Math.random() * 100),
      },
      responseTime: {
        avg: Math.random() * 200,
        p95: Math.random() * 500,
        p99: Math.random() * 1000,
      },
    };

    const duration = Date.now() - startTime;
    apiResponseTime.record(duration, {
      endpoint: '/api/metrics',
      method: 'GET',
      status: '200',
    });

    span.setAttributes({
      'api.response.status': 200,
      'api.response.duration_ms': duration,
    });

    logger.info('API metrics response sent', { duration, status: 200 });

    return NextResponse.json(metrics);
  } catch (error) {
    const duration = Date.now() - startTime;
    
    span.recordException(error as Error);
    span.setAttributes({
      'api.response.status': 500,
      'api.response.duration_ms': duration,
    });

    apiResponseTime.record(duration, {
      endpoint: '/api/metrics',
      method: 'GET',
      status: '500',
    });

    logger.error('API metrics error', { error: (error as Error).message, duration });

    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  } finally {
    span.end();
  }
}
