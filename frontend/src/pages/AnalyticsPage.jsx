import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { getMyAnalytics } from '../services/analyticsService';
import { getMyEvents } from '../services/eventService';

function AnalyticsPage() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [organizerEvents, setOrganizerEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setIsLoading(true);
    getMyAnalytics()
      .then((res) => {
        setAnalytics(res.data);
        if (user?.role === 'ORGANIZER' || user?.role === 'ADMIN') {
          return getMyEvents();
        }
        return Promise.resolve({ data: [] });
      })
      .then((evRes) => {
        setOrganizerEvents(evRes.data || []);
      })
      .catch(() => {
        setError('Failed to load analytics data.');
      })
      .finally(() => setIsLoading(false));
  }, [user]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Analytics Dashboard</h1>
            <p className="mt-1 text-sm text-slate-600">
              Overview of your platform engagement and event participation.
            </p>
          </div>

          {user?.role === 'ADMIN' && (
            <Link
              id="admin-analytics-link"
              to="/admin/analytics"
              className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 transition-colors"
            >
              Platform Admin Analytics →
            </Link>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        {isLoading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
            Loading analytics metrics...
          </div>
        )}

        {!isLoading && analytics && (
          <div className="space-y-8">
            <div>
              <h2 className="text-lg font-bold text-slate-900 mb-4">Your Personal Activity</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Events Registered</p>
                  <p className="text-3xl font-bold text-indigo-600">{analytics.eventsRegistered}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Sessions Viewed</p>
                  <p className="text-3xl font-bold text-emerald-600">{analytics.sessionsViewed}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Poll Votes</p>
                  <p className="text-3xl font-bold text-amber-600">{analytics.pollVotes}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Questions Asked</p>
                  <p className="text-3xl font-bold text-teal-600">{analytics.questionsSubmitted}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Connections Made</p>
                  <p className="text-3xl font-bold text-purple-600">{analytics.connectionsMade}</p>
                </div>
              </div>
            </div>

            {(user?.role === 'ORGANIZER' || user?.role === 'ADMIN') && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Your Managed Events</h2>
                    <p className="text-xs text-slate-500 mt-0.5">Select an event to view detailed organizer analytics</p>
                  </div>
                </div>

                {organizerEvents.length === 0 ? (
                  <div className="text-center py-8 border border-dashed border-slate-200 rounded-xl">
                    <p className="text-sm text-slate-500">You haven't created any events yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {organizerEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 flex flex-col justify-between hover:border-indigo-300 transition-colors"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                              {ev.eventType}
                            </span>
                            <span className="text-xs text-slate-500">{ev.status}</span>
                          </div>
                          <h3 className="text-sm font-semibold text-slate-900 line-clamp-1">{ev.title}</h3>
                          <p className="text-xs text-slate-500 mt-1">
                            {ev.registeredCount ?? 0} attendees registered
                          </p>
                        </div>

                        <div className="pt-4 mt-3 border-t border-slate-200/60">
                          <Link
                            id={`view-event-analytics-${ev.id}`}
                            to={`/organizer/events/${ev.id}/analytics`}
                            className="block text-center rounded-lg bg-indigo-600 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
                          >
                            View Event Analytics →
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default AnalyticsPage;
