'use client';

import { useState, FormEvent } from 'react';

interface Practice {
  id: string;
  name: string;
  key: string;
}

interface LogSessionFormProps {
  practices: Practice[];
  memberId: string;
  onSuccess?: () => void;
}

export function LogSessionForm({
  practices,
  memberId,
  onSuccess,
}: LogSessionFormProps) {
  const [formData, setFormData] = useState({
    practiceId: '',
    startAt: new Date().toISOString().slice(0, 16),
    durationMinutes: '',
    notesMarkdown: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endAt = new Date(
        new Date(formData.startAt).getTime() +
          parseInt(formData.durationMinutes) * 60000
      ).toISOString();

      const response = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId,
          practiceId: formData.practiceId,
          startAt: new Date(formData.startAt).toISOString(),
          endAt,
          durationMinutes: parseInt(formData.durationMinutes),
          notesMarkdown: formData.notesMarkdown || undefined,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to log session');
      }

      // Reset form
      setFormData({
        practiceId: '',
        startAt: new Date().toISOString().slice(0, 16),
        durationMinutes: '',
        notesMarkdown: '',
      });

      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log session');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="practice"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        >
          Practice
        </label>
        <select
          id="practice"
          required
          value={formData.practiceId}
          onChange={(e) =>
            setFormData({ ...formData, practiceId: e.target.value })
          }
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
        >
          <option value="">Select a practice</option>
          {practices.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="startAt"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        >
          When
        </label>
        <input
          type="datetime-local"
          id="startAt"
          required
          value={formData.startAt}
          onChange={(e) =>
            setFormData({ ...formData, startAt: e.target.value })
          }
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
        />
      </div>

      <div>
        <label
          htmlFor="duration"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        >
          Duration (minutes)
        </label>
        <input
          type="number"
          id="duration"
          required
          min="1"
          value={formData.durationMinutes}
          onChange={(e) =>
            setFormData({ ...formData, durationMinutes: e.target.value })
          }
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
        />
      </div>

      <div>
        <label
          htmlFor="notes"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
        >
          Notes (optional)
        </label>
        <textarea
          id="notes"
          rows={3}
          value={formData.notesMarkdown}
          onChange={(e) =>
            setFormData({ ...formData, notesMarkdown: e.target.value })
          }
          placeholder="How did it feel? Any insights?"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
        />
      </div>

      {error && (
        <div className="text-red-600 dark:text-red-400 text-sm">{error}</div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 px-4 rounded-md transition-colors"
      >
        {loading ? 'Logging...' : 'Log Practice Session'}
      </button>
    </form>
  );
}
