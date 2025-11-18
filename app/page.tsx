import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen p-8 bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-4xl mx-auto text-center py-20">
        <h1 className="text-6xl font-bold mb-6 text-gray-900 dark:text-white">
          Inner Work Practice Tracker
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
          Track your meditation, breathwork, and mindfulness practices.
          Build consistent habits and watch your streaks grow.
        </p>

        <div className="flex justify-center gap-4">
          <Link
            href="/dashboard"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors"
          >
            Go to Dashboard
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <div className="text-4xl mb-4">🧘</div>
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
              Track Practices
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Log meditation, breathwork, movement, and other mindfulness practices
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <div className="text-4xl mb-4">🔥</div>
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
              Build Streaks
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Stay motivated with daily streak tracking and progress visualization
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
              See Progress
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              View detailed statistics and insights about your practice journey
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
