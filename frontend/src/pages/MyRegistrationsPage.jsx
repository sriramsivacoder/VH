import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { getMyRegistrations, cancelRegistration } from '../services/registrationService';

const eventTypeColor = {
  CONFERENCE: 'bg-purple-500/10 text-purple-700 border border-purple-500/20',
  WEBINAR: 'bg-blue-500/10 text-blue-700 border border-blue-500/20',
  WORKSHOP: 'bg-amber-500/10 text-amber-700 border border-amber-500/20',
  SEMINAR: 'bg-teal-500/10 text-teal-700 border border-teal-500/20',
};

const registrationStatusColor = {
  REGISTERED: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
  CANCELLED: 'bg-red-500/10 text-red-600 border border-red-500/20',
};

function MyRegistrationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [cancelConfirm, setCancelConfirm] = useState(null);

  useEffect(() => {
    if (user?.role !== 'ATTENDEE') {
      navigate('/unauthorized');
      return;
    }
    fetchRegistrations();
  }, [user]);

  const fetchRegistrations = () => {
    setIsLoading(true);
    getMyRegistrations()
      .then((res) => setRegistrations(res.data))
      .catch(() => setError('Failed to load your registrations.'))
      .finally(() => setIsLoading(false));
  };

  const handleCancelConfirm = async () => {
    if (!cancelConfirm) return;
    setError('');
    setSuccess('');
    try {
      await cancelRegistration(cancelConfirm.eventId);
      setSuccess(`Registration for "${cancelConfirm.eventTitle}" cancelled.`);
      setCancelConfirm(null);
      fetchRegistrations();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to cancel registration.';
      setError(typeof msg === 'string' ? msg : 'Failed to cancel registration.');
      setCancelConfirm(null);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">My Registrations</h1>
            <p className="mt-1 text-slate-600">Events you have registered for.</p>
          </div>
          <Link
            id="browse-events-btn"
            to="/events"
            className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
          >
            Browse Events
          </Link>
        </div>

        {error && (
          <div id="my-registrations-error" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}
        {success && (
          <div id="my-registrations-success" className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600">
            {success}
          </div>
        )}

        {isLoading ? (
          <div className="text-center py-20 text-slate-500">Loading your registrations...</div>
        ) : registrations.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center shadow-sm">
            <div className="text-4xl mb-4">🎫</div>
            <h2 className="text-lg font-semibold text-slate-800 mb-1">No registrations yet</h2>
            <p className="text-sm text-slate-500 mb-6">Explore published events and register to attend.</p>
            <Link
              to="/events"
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
            >
              Explore Events
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Event Title</th>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Type</th>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Event Date</th>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Registered On</th>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Status</th>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {registrations.map((reg) => (
                    <tr key={reg.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4 font-medium text-slate-800">{reg.eventTitle}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${eventTypeColor[reg.eventType] || 'bg-slate-100 text-slate-700'}`}>
                          {reg.eventType}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-500">{formatDate(reg.startDate)}</td>
                      <td className="px-5 py-4 text-slate-500">{formatDateTime(reg.registrationDate)}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${registrationStatusColor[reg.status] || 'bg-slate-100 text-slate-700'}`}>
                          {reg.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <Link
                            id={`view-event-${reg.eventId}`}
                            to={`/events/${reg.eventId}`}
                            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                          >
                            View Event
                          </Link>
                          {reg.status === 'REGISTERED' && (
                            <button
                              id={`cancel-registration-${reg.id}`}
                              onClick={() => setCancelConfirm(reg)}
                              className="rounded-md border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 transition-colors"
                            >
                              Cancel Registration
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {cancelConfirm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-2">Cancel registration?</h2>
              <p className="text-sm text-slate-600 mb-6">
                Are you sure you want to cancel your registration for <strong>"{cancelConfirm.eventTitle}"</strong>?
              </p>
              <div className="flex gap-3">
                <button
                  id="confirm-cancel-registration-btn"
                  onClick={handleCancelConfirm}
                  className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
                >
                  Confirm Cancel
                </button>
                <button
                  id="dismiss-cancel-registration-btn"
                  onClick={() => setCancelConfirm(null)}
                  className="flex-1 rounded-lg border border-slate-300 bg-slate-100 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  Keep Registration
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default MyRegistrationsPage;
