'use client';

interface PracticeCardProps {
  name: string;
  category: string;
  totalSessions: number;
  totalMinutes: number;
  currentStreak: number;
  onClick?: () => void;
}

const categoryIcons: Record<string, string> = {
  meditation: '🧘',
  breath: '🌬️',
  movement: '🏃',
  other: '✨',
};

export function PracticeCard({
  name,
  category,
  totalSessions,
  totalMinutes,
  currentStreak,
  onClick,
}: PracticeCardProps) {
  return (
    <button
      onClick={onClick}
      className="w-full bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-400 transition-colors text-left"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {name}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">
            {category}
          </p>
        </div>
        <span className="text-3xl">{categoryIcons[category] || '✨'}</span>
      </div>

      <div className="grid grid-cols-3 gap-4 mt-4">
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Sessions</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {totalSessions}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Minutes</p>
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {totalMinutes}
          </p>
        </div>
        <div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Streak</p>
          <p className="text-xl font-bold text-orange-500">
            {currentStreak} 🔥
          </p>
        </div>
      </div>
    </button>
  );
}
