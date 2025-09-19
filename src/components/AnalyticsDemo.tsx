'use client';

import { useState } from 'react';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useObservability } from '@/lib/observability';

export default function AnalyticsDemo() {
  const [clickCount, setClickCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [warningCount, setWarningCount] = useState(0);
  const [performanceCount, setPerformanceCount] = useState(0);
  const { trackClick, trackError, trackWarning, trackCustomEvent } = useAnalytics();
  const observability = useObservability();

  const handleButtonClick = () => {
    setClickCount(prev => prev + 1);
    trackClick(`demo-button-${clickCount + 1}`);
  };

  const handleErrorTest = () => {
    setErrorCount(prev => prev + 1);
    trackError(`Test error #${errorCount + 1}: Simulated frontend error`);
  };

  const handleWarningTest = () => {
    setWarningCount(prev => prev + 1);
    trackWarning(`Test warning #${warningCount + 1}: Simulated frontend warning`);
  };

  const handleCustomEvent = () => {
    trackCustomEvent('custom_interaction', {
      interaction_type: 'demo_action',
      value: Math.floor(Math.random() * 100),
      timestamp: new Date().toISOString(),
    });
  };

  const handlePerformanceTest = async () => {
    setPerformanceCount(prev => prev + 1);

    // Simular teste de performance simplificado
    const start = performance.now();

    // Simular operação que demora
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));

    const duration = performance.now() - start;

    // Enviar evento de performance
    trackCustomEvent('performance_test', {
      test_number: performanceCount + 1,
      duration: Math.round(duration),
      test_type: 'simplified_demo',
    });

    console.log(`⚡ Performance test completed in ${Math.round(duration)}ms`);
  };

  const handleFaroError = () => {
    setErrorCount(prev => prev + 1);

    // Criar erro simplificado
    const error = new Error(`Test error #${errorCount + 1}: Simplified error tracking`);

    if (observability) {
      observability.captureError(error, {
        error_type: 'simplified_test',
        component: 'AnalyticsDemo',
        test_number: errorCount + 1,
      });
    } else {
      // Fallback para tracking básico
      trackError(`Test error #${errorCount + 1}: Simplified error tracking`);
    }
  };

  const handleSetUser = () => {
    const testUser = {
      id: 'user_123',
      email: 'test@example.com',
      username: 'demo_user',
    };

    if (observability) {
      observability.setUser(testUser);
      observability.captureEvent('user_context_set', {
        action: 'demo_user_set',
        user_id: testUser.id,
      });
    } else {
      // Fallback para tracking básico
      trackCustomEvent('user_context_set', {
        action: 'demo_user_set',
        user_id: testUser.id,
      });
    }

    console.log('👤 User context set:', testUser);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        🎯 Analytics Demo
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">
            Event Tracking
          </h3>
          
          <div className="space-y-3">
            <button
              onClick={handleButtonClick}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
            >
              Track Button Click ({clickCount})
            </button>
            
            <button
              onClick={handleErrorTest}
              className="w-full bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
            >
              Generate Error Log ({errorCount})
            </button>
            
            <button
              onClick={handleWarningTest}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
            >
              Generate Warning Log ({warningCount})
            </button>
            
            <button
              onClick={handleCustomEvent}
              className="w-full bg-purple-500 hover:bg-purple-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
            >
              Send Custom Event
            </button>

            <button
              onClick={handlePerformanceTest}
              className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
            >
              Test Performance Tracing ({performanceCount})
            </button>

            <button
              onClick={handleFaroError}
              className="w-full bg-pink-500 hover:bg-pink-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
            >
              Test Error Tracking
            </button>

            <button
              onClick={handleSetUser}
              className="w-full bg-teal-500 hover:bg-teal-600 text-white font-medium py-2 px-4 rounded-md transition-colors"
            >
              Set User Context
            </button>
          </div>
        </div>
        
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">
            Observability Stack
          </h3>

          <div className="bg-gray-50 dark:bg-gray-700 rounded-md p-4 space-y-2">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <strong>🎯 Grafana Faro:</strong> RUM + Performance + Error tracking ✅
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <strong>🔗 OpenTelemetry:</strong> Distributed tracing + Correlação ✅
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <strong>📊 Analytics:</strong> Eventos customizados + Session tracking ✅
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              <strong>🚀 Full Stack:</strong> Observabilidade completa funcionando!
            </p>
          </div>
          
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-md p-4">
            <p className="text-sm text-blue-700 dark:text-blue-300">
              💡 <strong>Tip:</strong> Check the Grafana dashboard at{' '}
              <a 
                href="http://localhost:3001" 
                target="_blank" 
                rel="noopener noreferrer"
                className="underline hover:no-underline"
                onClick={() => trackClick('grafana-link')}
              >
                localhost:3001
              </a>{' '}
              to see these events in real-time!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
