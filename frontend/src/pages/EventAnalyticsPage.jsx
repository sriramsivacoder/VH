import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getEventAnalytics } from '../services/analyticsService';

function EventAnalyticsPage() {
  const { eventId } = useParams();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setIsLoading(true);
    getEventAnalytics(eventId)
      .then((res) => {
        setData(res.data);
      })
      .catch((err) => {
        if (err.response?.status === 403) {
          setError('You are not authorized to view analytics for this event.');
        } else if (err.response?.status === 404) {
          setError('Event not found.');
        } else {
          setError('Failed to load event analytics.');
        }
      })
      .finally(() => setIsLoading(false));
  }, [eventId]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-6">
          <Link
            to={`/events/${eventId}`}
            className="text-sm text-indigo-600 hover:text-indigo-500 font-medium transition-colors"
          >
            ← Back to Event
          </Link>
        </div>

        {error && (
          <div id="analytics-error-message" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        {isLoading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
            Loading event analytics...
          </div>
        )}

        {!isLoading && data && (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Analytics: {data.eventTitle}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Engagement and participation metrics across all sessions and networking activities.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Registrations</p>
                <p className="text-3xl font-bold text-indigo-600">{data.totalRegistrations}</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Sessions</p>
                <p className="text-3xl font-bold text-slate-800">{data.totalSessions}</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Poll Votes</p>
                <p className="text-3xl font-bold text-emerald-600">{data.totalPollVotes}</p>
                <p className="text-xs text-slate-400 mt-0.5">Across {data.totalPolls} polls</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Questions</p>
                <p className="text-3xl font-bold text-amber-600">{data.totalQuestions}</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Networking Requests</p>
                <p className="text-3xl font-bold text-purple-600">{data.totalNetworkingRequests}</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs uppercase tracking-wide font-semibold text-slate-500 mb-1">Unique Participants</p>
                <p className="text-3xl font-bold text-teal-600">{data.uniqueParticipants}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-4">Session Breakdown</h2>

              {(!data.sessionBreakdown || data.sessionBreakdown.length === 0) ? (
                <p className="text-sm text-slate-500 py-4 text-center">No sessions found for this event.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Session</th>
                        <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Views</th>
                        <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Joins</th>
                        <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Poll Votes</th>
                        <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Questions</th>
                        <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Participants</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.sessionBreakdown.map((s) => (
                        <tr key={s.sessionId} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-medium text-slate-900">
                            <Link
                              to={`/sessions/${s.sessionId}`}
                              className="hover:text-indigo-600 transition-colors"
                            >
                              {s.sessionTitle}
                            </Link>
                          </td>
                          <td className="px-4 py-3 text-slate-600">{s.sessionViews}</td>
                          <td className="px-4 py-3 text-slate-600">{s.sessionJoins}</td>
                          <td className="px-4 py-3 text-slate-600">{s.pollVotes}</td>
                          <td className="px-4 py-3 text-slate-600">{s.questions}</td>
                          <td className="px-4 py-3 text-slate-600">{s.uniqueParticipants}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default EventAnalyticsPage;
