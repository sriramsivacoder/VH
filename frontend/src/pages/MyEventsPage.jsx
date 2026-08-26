import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { getMyEvents, deleteEvent, publishEvent } from '../services/eventService';

const eventTypeColor = {
  CONFERENCE: 'bg-purple-500/10 text-purple-700 border border-purple-500/20',
  WEBINAR: 'bg-blue-500/10 text-blue-700 border border-blue-500/20',
  WORKSHOP: 'bg-amber-500/10 text-amber-700 border border-amber-500/20',
  SEMINAR: 'bg-teal-500/10 text-teal-700 border border-teal-500/20',
};

const statusColor = {
  DRAFT: 'bg-slate-100 text-slate-600 border border-slate-300',
  PUBLISHED: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
  COMPLETED: 'bg-blue-500/10 text-blue-700 border border-blue-500/20',
  CANCELLED: 'bg-red-500/10 text-red-600 border border-red-500/20',
};

function MyEventsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    if (user?.role !== 'ORGANIZER' && user?.role !== 'ADMIN') {
      navigate('/unauthorized');
      return;
    }
    fetchEvents();
  }, [user]);

  const fetchEvents = () => {
    setIsLoading(true);
    getMyEvents()
      .then((res) => setEvents(res.data))
      .catch(() => setError('Failed to load events.'))
      .finally(() => setIsLoading(false));
  };

  const handlePublish = async (id) => {
    setError('');
    setSuccess('');
    try {
      await publishEvent(id);
      setSuccess('Event published successfully.');
      fetchEvents();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to publish event.';
      setError(typeof msg === 'string' ? msg : 'Failed to publish event.');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteEvent(deleteConfirm.id);
      setSuccess(`Event "${deleteConfirm.title}" deleted.`);
      setDeleteConfirm(null);
      fetchEvents();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete event.';
      setError(typeof msg === 'string' ? msg : 'Failed to delete event.');
      setDeleteConfirm(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My Events</h1>
            <p className="mt-1 text-slate-600">Manage the events you have created.</p>
          </div>
          <Link
            id="create-event-btn"
            to="/organizer/events/create"
            className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            + Create Event
          </Link>
        </div>

        {error && (
          <div id="my-events-error" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}
        {success && (
          <div id="my-events-success" className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600">
            {success}
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-20 text-slate-500">Loading your events...</div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center shadow-sm">
            <div className="text-4xl mb-4">🗓️</div>
            <h2 className="text-lg font-semibold text-slate-800 mb-1">No events yet</h2>
            <p className="text-sm text-slate-500 mb-6">Create your first event to get started.</p>
            <Link
              to="/organizer/events/create"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              Create Event
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Title</th>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Type</th>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Status</th>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Start Date</th>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {events.map((event) => (
                    <tr key={event.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4 font-medium text-slate-800">{event.title}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${eventTypeColor[event.eventType] || 'bg-slate-100 text-slate-700'}`}>
                          {event.eventType}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusColor[event.status] || 'bg-slate-100 text-slate-700'}`}>
                          {event.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-500">{formatDate(event.startDate)}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            id={`view-event-${event.id}`}
                            to={`/events/${event.id}`}
                            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                          >
                            View
                          </Link>
                          <Link
                            id={`edit-event-${event.id}`}
                            to={`/organizer/events/${event.id}/edit`}
                            className="rounded-md border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
                          >
                            Edit
                          </Link>
                          {event.status === 'DRAFT' && (
                            <button
                              id={`publish-event-${event.id}`}
                              onClick={() => handlePublish(event.id)}
                              className="rounded-md border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 transition-colors"
                            >
                              Publish
                            </button>
                          )}
                          <button
                            id={`delete-event-${event.id}`}
                            onClick={() => setDeleteConfirm(event)}
                            className="rounded-md border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-2">Delete this event?</h2>
              <p className="text-sm text-slate-600 mb-6">
                <strong>"{deleteConfirm.title}"</strong> will be permanently deleted.
              </p>
              <div className="flex gap-3">
                <button
                  id="confirm-event-delete-btn"
                  onClick={handleDeleteConfirm}
                  className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
                <button
                  id="cancel-event-delete-btn"
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 rounded-lg border border-slate-300 bg-slate-100 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default MyEventsPage;
