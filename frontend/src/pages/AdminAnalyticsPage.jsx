import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getAdminAnalytics } from '../services/analyticsService';

function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setIsLoading(true);
    getAdminAnalytics()
      .then((res) => {
        setData(res.data);
      })
      .catch((err) => {
        if (err.response?.status === 403) {
          setError('Access denied — ADMIN role required.');
        } else {
          setError('Failed to load admin analytics.');
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/dashboard"
            className="text-sm text-indigo-600 hover:text-indigo-500 font-medium transition-colors"
          >
            ← Back to Dashboard
          </Link>
          <span className="rounded-full bg-red-500/10 border border-red-500/20 px-3 py-1 text-xs font-semibold text-red-600">
            Admin View
          </span>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Platform Global Analytics</h1>
          <p className="mt-1 text-sm text-slate-600">
            System-wide usage metrics across all events, users, sessions, and engagement features.
          </p>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        {isLoading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
            Loading platform analytics...
          </div>
        )}

        {!isLoading && data && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Total Users</p>
              <p className="text-3xl font-bold text-slate-900">{data.totalUsers}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Total Events</p>
              <p className="text-3xl font-bold text-indigo-600">{data.totalEvents}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Total Registrations</p>
              <p className="text-3xl font-bold text-emerald-600">{data.totalRegistrations}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Total Sessions</p>
              <p className="text-3xl font-bold text-slate-800">{data.totalSessions}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Total Polls</p>
              <p className="text-3xl font-bold text-amber-600">{data.totalPolls}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Total Poll Votes</p>
              <p className="text-3xl font-bold text-amber-700">{data.totalPollVotes}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Total Questions</p>
              <p className="text-3xl font-bold text-teal-600">{data.totalQuestions}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Total Connections</p>
              <p className="text-3xl font-bold text-purple-600">{data.totalConnections}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminAnalyticsPage;
