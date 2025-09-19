import Link from "next/link";
import AnalyticsDemo from "@/components/AnalyticsDemo";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <nav className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Metrics App
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/"
                className="text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 px-3 py-2 rounded-md text-sm font-medium"
              >
                Home
              </Link>
              <Link
                href="/about"
                className="text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 px-3 py-2 rounded-md text-sm font-medium"
              >
                About
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-8">
            Welcome to Metrics App
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            A Next.js application with OpenTelemetry instrumentation and Grafana monitoring
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Telemetry
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Auto-instrumentation with OpenTelemetry for traces, metrics, and logs
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Monitoring
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Real-time monitoring with Grafana dashboards and Prometheus metrics
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Observability
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Complete observability stack with distributed tracing via Jaeger
              </p>
            </div>
          </div>

          <div className="mt-12">
            <AnalyticsDemo />
          </div>
        </div>
      </main>
    </div>
  );
}
