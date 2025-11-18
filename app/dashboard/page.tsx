'use client';

import { useEffect, useState } from 'react';
import { StatsCard } from '@/components/StatsCard';
import { PracticeCard } from '@/components/PracticeCard';
import { LogSessionForm } from '@/components/LogSessionForm';

interface Stats {
  overall: {
    currentStreak: number;
    longestStreak: number;
    totalPractices: number;
    lastPracticeDate: string | null;
  };
  practices: Array<{
    practiceId: string;
    practiceKey: string;
    practiceName: string;
    category: string;
    totalSessions: number;
    totalMinutes: number;
    currentStreak: number;
    longestStreak: number;
  }>;
}

interface Practice {
  id: string;
  name: string;
  key: string;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [practices, setPractices] = useState<Practice[]>([]);
  const [loading, setLoading] = useState(true);
  const [showLogForm, setShowLogForm] = useState(false);

  // For demo purposes, using a fixed memberId
  const MEMBER_ID = 'demo-member-001';

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsRes, practicesRes] = await Promise.all([
        fetch(`/api/stats?memberId=${MEMBER_ID}`),
        fetch('/api/practices'),
      ]);

      if (statsRes.ok) {
        setStats(await statsRes.json());
      }
      if (practicesRes.ok) {
        setPractices(await practicesRes.json());
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogSuccess = () => {
    setShowLogForm(false);
    fetchData();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600 dark:text-gray-400">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Inner Work Practice Tracker
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track your meditation, breathwork, and mindfulness journey
          </p>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <button
            onClick={() => setShowLogForm(!showLogForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
          >
            {showLogForm ? 'Cancel' : '+ Log Practice Session'}
          </button>
        </div>

        {/* Log Session Form */}
        {showLogForm && (
          <div className="mb-8 bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Log a Practice Session
            </h2>
            <LogSessionForm
              practices={practices}
              memberId={MEMBER_ID}
              onSuccess={handleLogSuccess}
            />
          </div>
        )}

        {/* Overall Stats */}
        {stats && (
          <>
            <div className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                Your Progress
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                  title="Current Streak"
                  value={stats.overall.currentStreak}
                  description="days in a row"
                  icon="🔥"
                />
                <StatsCard
                  title="Longest Streak"
                  value={stats.overall.longestStreak}
                  description="days"
                  icon="🏆"
                />
                <StatsCard
                  title="Total Practices"
                  value={stats.overall.totalPractices}
                  description="sessions logged"
                  icon="📊"
                />
                <StatsCard
                  title="Total Time"
                  value={
                    stats.practices.reduce(
                      (sum, p) => sum + p.totalMinutes,
                      0
                    ) + 'm'
                  }
                  description="minutes practiced"
                  icon="⏱️"
                />
              </div>
            </div>

            {/* Practice Breakdown */}
            {stats.practices.length > 0 && (
              <div>
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                  Your Practices
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {stats.practices.map((practice) => (
                    <PracticeCard
                      key={practice.practiceId}
                      name={practice.practiceName}
                      category={practice.category}
                      totalSessions={practice.totalSessions}
                      totalMinutes={practice.totalMinutes}
                      currentStreak={practice.currentStreak}
                    />
                  ))}
                </div>
              </div>
            )}

            {stats.practices.length === 0 && !showLogForm && (
              <div className="text-center py-12">
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  No practice sessions yet. Start your journey today!
                </p>
                <button
                  onClick={() => setShowLogForm(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-6 rounded-lg transition-colors"
                >
                  Log Your First Session
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
