import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { getEventById, deleteEvent, publishEvent } from '../services/eventService';
import {
  registerForEvent,
  cancelRegistration,
  getEventRegistrations,
} from '../services/registrationService';
import {
  getEventSessions,
  deleteSession,
  updateSessionStatus,
} from '../services/sessionService';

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

const sessionStatusColor = {
  SCHEDULED: 'bg-indigo-500/10 text-indigo-700 border border-indigo-500/20',
  LIVE: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
  COMPLETED: 'bg-slate-100 text-slate-600 border border-slate-300',
  CANCELLED: 'bg-red-500/10 text-red-600 border border-red-500/20',
};

const registrationStatusColor = {
  REGISTERED: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
  CANCELLED: 'bg-red-500/10 text-red-600 border border-red-500/20',
};

const SESSION_STATUSES = ['SCHEDULED', 'LIVE', 'COMPLETED', 'CANCELLED'];

function EventDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRegistering, setIsRegistering] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [sessionDeleteConfirm, setSessionDeleteConfirm] = useState(null);
  const [cancelRegConfirm, setCancelRegConfirm] = useState(false);
  const [showAttendees, setShowAttendees] = useState(false);

  const loadEventData = () => {
    getEventById(id)
      .then((res) => {
        setEvent(res.data);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setError('Event not found.');
        } else {
          setError('Failed to load event.');
        }
      });

    getEventSessions(id)
      .then((res) => {
        setSessions(res.data);
      })
      .catch(() => {});
  };

  useEffect(() => {
    setIsLoading(true);
    getEventById(id)
      .then((res) => {
        setEvent(res.data);
        return getEventSessions(id);
      })
      .then((sessRes) => {
        setSessions(sessRes.data);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setError('Event not found.');
        } else {
          setError('Failed to load event.');
        }
      })
      .finally(() => setIsLoading(false));
  }, [id]);

  const isOwner = user && event && event.organizer?.id === user.id;
  const isAdmin = user?.role === 'ADMIN';
  const canManage = isOwner || isAdmin;
  const isAttendee = user?.role === 'ATTENDEE';

  useEffect(() => {
    if (canManage && showAttendees) {
      getEventRegistrations(id)
        .then((res) => setRegistrations(res.data))
        .catch(() => {});
    }
  }, [id, canManage, showAttendees]);

  const handlePublish = async () => {
    setActionError('');
    setActionSuccess('');
    try {
      const res = await publishEvent(id);
      setEvent(res.data);
      setActionSuccess('Event published successfully.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to publish event.';
      setActionError(typeof msg === 'string' ? msg : 'Failed to publish event.');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteEvent(id);
      navigate('/my-events');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete event.';
      setActionError(typeof msg === 'string' ? msg : 'Failed to delete event.');
      setDeleteConfirm(false);
    }
  };

  const handleRegister = async () => {
    setActionError('');
    setActionSuccess('');
    setIsRegistering(true);
    try {
      await registerForEvent(id);
      setActionSuccess('Successfully registered for this event!');
      loadEventData();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to register for event.';
      setActionError(typeof msg === 'string' ? msg : 'Failed to register for event.');
    } finally {
      setIsRegistering(false);
    }
  };

  const handleCancelRegistration = async () => {
    setActionError('');
    setActionSuccess('');
    try {
      await cancelRegistration(id);
      setActionSuccess('Your registration has been cancelled.');
      setCancelRegConfirm(false);
      loadEventData();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to cancel registration.';
      setActionError(typeof msg === 'string' ? msg : 'Failed to cancel registration.');
      setCancelRegConfirm(false);
    }
  };

  const handleSessionDelete = async () => {
    if (!sessionDeleteConfirm) return;
    setActionError('');
    setActionSuccess('');
    try {
      await deleteSession(sessionDeleteConfirm.id);
      setActionSuccess(`Session "${sessionDeleteConfirm.title}" deleted.`);
      setSessionDeleteConfirm(null);
      getEventSessions(id).then((res) => setSessions(res.data));
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete session.';
      setActionError(typeof msg === 'string' ? msg : 'Failed to delete session.');
      setSessionDeleteConfirm(null);
    }
  };

  const handleSessionStatusChange = async (sessionId, newStatus) => {
    setActionError('');
    setActionSuccess('');
    try {
      await updateSessionStatus(sessionId, newStatus);
      getEventSessions(id).then((res) => setSessions(res.data));
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update session status.';
      setActionError(typeof msg === 'string' ? msg : 'Failed to update session status.');
    }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatTimeOnly = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="mb-6">
          <Link
            to="/events"
            className="text-sm text-indigo-600 hover:text-indigo-500 font-medium transition-colors"
          >
            ← Back to Events
          </Link>
        </div>

        {isLoading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm text-center text-slate-500">
            Loading event...
          </div>
        )}

        {!isLoading && error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        {!isLoading && event && (
          <div className="space-y-6">
            {actionError && (
              <div id="event-action-error" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                {actionError}
              </div>
            )}
            {actionSuccess && (
              <div id="event-action-success" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600">
                {actionSuccess}
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${eventTypeColor[event.eventType] || 'bg-slate-100 text-slate-700'}`}>
                    {event.eventType}
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusColor[event.status] || 'bg-slate-100 text-slate-700'}`}>
                    {event.status}
                  </span>
                </div>

                {isAttendee && (
                  <div>
                    {event.status === 'PUBLISHED' && (
                      event.isRegistered ? (
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-700">
                            ✓ Registered
                          </span>
                          <button
                            id="cancel-registration-btn"
                            onClick={() => setCancelRegConfirm(true)}
                            className="rounded-lg border border-red-300 bg-red-50 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-100 transition-colors"
                          >
                            Cancel Registration
                          </button>
                        </div>
                      ) : event.availableSeats <= 0 ? (
                        <span className="rounded-full bg-amber-500/10 border border-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-700">
                          Event Full
                        </span>
                      ) : (
                        <button
                          id="register-event-btn"
                          onClick={handleRegister}
                          disabled={isRegistering}
                          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors"
                        >
                          {isRegistering ? 'Registering...' : 'Register for Event'}
                        </button>
                      )
                    )}
                    {event.status === 'COMPLETED' && (
                      <span className="rounded-full bg-slate-100 border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-600">
                        Registration Closed
                      </span>
                    )}
                    {event.status === 'CANCELLED' && (
                      <span className="rounded-full bg-red-500/10 border border-red-500/20 px-3 py-1 text-xs font-semibold text-red-600">
                        Event Cancelled
                      </span>
                    )}
                  </div>
                )}
              </div>

              <h1 className="text-2xl font-bold text-slate-900 mb-3">{event.title}</h1>
              <p className="text-slate-600 text-sm leading-relaxed mb-6 whitespace-pre-wrap">{event.description}</p>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6 pt-4 border-t border-slate-100">
                <div>
                  <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">Start Date</p>
                  <p className="font-medium text-slate-800 text-sm">{formatDateTime(event.startDate)}</p>
                </div>
                <div>
                  <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">End Date</p>
                  <p className="font-medium text-slate-800 text-sm">{formatDateTime(event.endDate)}</p>
                </div>
                <div>
                  <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">Capacity & Seats</p>
                  <p className="font-medium text-slate-800 text-sm">
                    {event.registeredCount ?? 0} / {event.maxAttendees} registered
                    <span className="block text-xs text-slate-500 font-normal">
                      ({event.availableSeats ?? event.maxAttendees} seats available)
                    </span>
                  </p>
                </div>
                <div>
                  <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">Organizer</p>
                  <p className="font-medium text-slate-800 text-sm">
                    {event.organizer?.firstName} {event.organizer?.lastName}
                  </p>
                </div>
              </div>

              {canManage && (
                <div className="pt-5 border-t border-slate-100 flex flex-wrap gap-3 items-center justify-between">
                  <div className="flex flex-wrap gap-3">
                    <Link
                      id="edit-event-btn"
                      to={`/organizer/events/${event.id}/edit`}
                      className="rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                    >
                      Edit Event
                    </Link>
                    {event.status === 'DRAFT' && (
                      <button
                        id="publish-event-btn"
                        onClick={handlePublish}
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
                      >
                        Publish Event
                      </button>
                    )}
                    <Link
                      id="view-event-analytics-btn"
                      to={`/organizer/events/${event.id}/analytics`}
                      className="rounded-lg border border-indigo-300 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
                    >
                      View Analytics
                    </Link>
                    <button
                      id="delete-event-btn"
                      onClick={() => setDeleteConfirm(true)}
                      className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 transition-colors"
                    >
                      Delete Event
                    </button>
                  </div>

                  <button
                    id="toggle-attendees-btn"
                    onClick={() => setShowAttendees(!showAttendees)}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-500 transition-colors"
                  >
                    {showAttendees ? 'Hide Registrations' : `View Registrations (${event.registeredCount ?? 0})`}
                  </button>
                </div>
              )}
            </div>

            {canManage && showAttendees && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-slate-900">Event Registrations</h2>
                  <span className="text-xs text-slate-500">
                    Total: {registrations.length} registered records
                  </span>
                </div>

                {registrations.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center">No attendee registrations yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                          <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Attendee</th>
                          <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Email</th>
                          <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Registered Date</th>
                          <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {registrations.map((r) => (
                          <tr key={r.id} className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-slate-800">
                              {r.attendee?.firstName} {r.attendee?.lastName}
                            </td>
                            <td className="px-4 py-3 text-slate-600">{r.attendee?.email}</td>
                            <td className="px-4 py-3 text-slate-500">{formatDateTime(r.registrationDate)}</td>
                            <td className="px-4 py-3">
                              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${registrationStatusColor[r.status] || 'bg-slate-100 text-slate-700'}`}>
                                {r.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">Session Schedule</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Timeline of all sessions in this event</p>
                </div>
                {canManage && (
                  <Link
                    id="add-session-btn"
                    to={`/events/${event.id}/sessions/create`}
                    className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
                  >
                    + Add Session
                  </Link>
                )}
              </div>

              {sessions.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-slate-200 rounded-xl">
                  <p className="text-sm text-slate-500">No sessions scheduled yet.</p>
                  {canManage && (
                    <Link
                      to={`/events/${event.id}/sessions/create`}
                      className="mt-2 inline-block text-xs font-medium text-indigo-600 hover:text-indigo-500"
                    >
                      Create the first session →
                    </Link>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {sessions.map((session, idx) => (
                    <div
                      key={session.id}
                      className="rounded-xl border border-slate-200 p-4 hover:border-slate-300 transition-colors bg-slate-50/50 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                    >
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                            {formatTimeOnly(session.startTime)} - {formatTimeOnly(session.endTime)}
                          </span>
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${sessionStatusColor[session.status] || 'bg-slate-100 text-slate-700'}`}>
                            {session.status}
                          </span>
                        </div>

                        <Link
                          to={`/sessions/${session.id}`}
                          className="text-base font-semibold text-slate-900 hover:text-indigo-600 transition-colors"
                        >
                          {session.title}
                        </Link>
                        <p className="text-xs text-slate-500 font-medium mt-0.5 mb-2">
                          Speaker: <span className="text-slate-700">{session.speakerName}</span>
                        </p>
                        <p className="text-xs text-slate-600 line-clamp-2">{session.description}</p>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap self-end sm:self-start">
                        <Link
                          id={`view-session-${session.id}`}
                          to={`/sessions/${session.id}`}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                        >
                          Details
                        </Link>

                        {canManage && (
                          <>
                            <Link
                              id={`edit-session-${session.id}`}
                              to={`/sessions/${session.id}/edit`}
                              className="rounded-md border border-indigo-300 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
                            >
                              Edit
                            </Link>
                            <button
                              id={`delete-session-${session.id}`}
                              onClick={() => setSessionDeleteConfirm(session)}
                              className="rounded-md border border-red-300 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-100 transition-colors"
                            >
                              Delete
                            </button>
                            <select
                              value={session.status}
                              onChange={(e) => handleSessionStatusChange(session.id, e.target.value)}
                              className="text-xs rounded-md border border-slate-300 bg-white px-2 py-1 text-slate-700 outline-none"
                            >
                              {SESSION_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-2">Delete this event?</h2>
              <p className="text-sm text-slate-600 mb-6">
                This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  id="confirm-event-delete-btn"
                  onClick={handleDelete}
                  className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
                <button
                  id="cancel-event-delete-btn"
                  onClick={() => setDeleteConfirm(false)}
                  className="flex-1 rounded-lg border border-slate-300 bg-slate-100 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {sessionDeleteConfirm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-2">Delete session?</h2>
              <p className="text-sm text-slate-600 mb-6">
                Are you sure you want to delete <strong>"{sessionDeleteConfirm.title}"</strong>?
              </p>
              <div className="flex gap-3">
                <button
                  id="confirm-session-delete-modal-btn"
                  onClick={handleSessionDelete}
                  className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
                <button
                  id="dismiss-session-delete-modal-btn"
                  onClick={() => setSessionDeleteConfirm(null)}
                  className="flex-1 rounded-lg border border-slate-300 bg-slate-100 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {cancelRegConfirm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-2">Cancel registration?</h2>
              <p className="text-sm text-slate-600 mb-6">
                Are you sure you want to cancel your registration for this event?
              </p>
              <div className="flex gap-3">
                <button
                  id="confirm-cancel-reg-modal-btn"
                  onClick={handleCancelRegistration}
                  className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
                >
                  Confirm Cancel
                </button>
                <button
                  id="dismiss-cancel-reg-modal-btn"
                  onClick={() => setCancelRegConfirm(false)}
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

export default EventDetailPage;
