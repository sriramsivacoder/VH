import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { getEvents } from '../services/eventService';

const eventTypeColor = {
  CONFERENCE: 'bg-purple-500/10 text-purple-700 border border-purple-500/20',
  WEBINAR: 'bg-blue-500/10 text-blue-700 border border-blue-500/20',
  WORKSHOP: 'bg-amber-500/10 text-amber-700 border border-amber-500/20',
  SEMINAR: 'bg-teal-500/10 text-teal-700 border border-teal-500/20',
};

function EventsPage() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getEvents()
      .then((res) => setEvents(res.data))
      .catch(() => setError('Failed to load events.'))
      .finally(() => setIsLoading(false));
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Upcoming Events</h1>
          <p className="mt-1 text-slate-600">Browse all published events on the platform.</p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-20 text-slate-500">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center shadow-sm">
            <div className="text-4xl mb-4">📅</div>
            <h2 className="text-lg font-semibold text-slate-800 mb-1">No events yet</h2>
            <p className="text-sm text-slate-500">Check back soon for upcoming events.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <div
                key={event.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="flex items-start justify-between mb-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${eventTypeColor[event.eventType] || 'bg-slate-100 text-slate-700'}`}>
                    {event.eventType}
                  </span>
                </div>

                <h2 className="text-base font-semibold text-slate-900 mb-2 line-clamp-2">{event.title}</h2>
                <p className="text-sm text-slate-600 mb-4 line-clamp-2 flex-1">{event.description}</p>

                <div className="space-y-1.5 mb-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>📅</span>
                    <span>{formatDate(event.startDate)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>🏁</span>
                    <span>{formatDate(event.endDate)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>👤</span>
                    <span>{event.organizer?.firstName} {event.organizer?.lastName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span>👥</span>
                    <span>{event.maxAttendees} max attendees</span>
                  </div>
                </div>

                <Link
                  id={`event-details-${event.id}`}
                  to={`/events/${event.id}`}
                  className="mt-auto block w-full rounded-lg bg-indigo-600 py-2 text-center text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                >
                  View Details
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default EventsPage;
