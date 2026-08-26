import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import {
  getAttendees,
  sendConnectionRequest,
  getMyConnections,
  getPendingRequests,
  acceptConnection,
  declineConnection,
} from '../services/networkingService';
import { getEvents } from '../services/eventService';

const statusBadgeColor = {
  PENDING: 'bg-amber-500/10 text-amber-700 border border-amber-500/20',
  ACCEPTED: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
  DECLINED: 'bg-red-500/10 text-red-600 border border-red-500/20',
};

const roleBadgeColor = {
  ADMIN: 'bg-red-500/10 text-red-600 border border-red-500/20',
  ORGANIZER: 'bg-indigo-500/10 text-indigo-700 border border-indigo-500/20',
  ATTENDEE: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
};

function NetworkingPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('directory');

  const [attendees, setAttendees] = useState([]);
  const [myConnections, setMyConnections] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [events, setEvents] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const [connectModalUser, setConnectModalUser] = useState(null);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [connectionMessage, setConnectionMessage] = useState('');
  const [connectionType, setConnectionType] = useState('CONTACT_REQUEST');
  const [modalError, setModalError] = useState('');
  const [isSending, setIsSending] = useState(false);

  const loadData = () => {
    setIsLoading(true);
    Promise.all([
      getAttendees(),
      getMyConnections(),
      getPendingRequests(),
      getEvents(),
    ])
      .then(([attRes, connRes, reqRes, evRes]) => {
        setAttendees(attRes.data);
        setMyConnections(connRes.data);
        setPendingRequests(reqRes.data);
        setEvents(evRes.data);
        if (evRes.data.length > 0) {
          setSelectedEventId(evRes.data[0].id.toString());
        }
      })
      .catch(() => {
        setActionError('Failed to load networking data.');
      })
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const getConnectionStatusWith = (otherUserId) => {
    const existing = myConnections.find((c) => c.otherUser?.id === otherUserId);
    if (existing) {
      return existing.status;
    }
    return null;
  };

  const handleOpenConnectModal = (targetUser) => {
    setConnectModalUser(targetUser);
    setConnectionMessage('Would like to connect during the event.');
    setConnectionType('CONTACT_REQUEST');
    setModalError('');
  };

  const handleSendRequest = async (e) => {
    e.preventDefault();
    setModalError('');
    if (!selectedEventId) {
      setModalError('Please select an event.');
      return;
    }

    setIsSending(true);
    try {
      await sendConnectionRequest({
        recipientId: connectModalUser.id,
        eventId: Number(selectedEventId),
        message: connectionMessage.trim(),
        connectionType: connectionType,
      });

      setConnectModalUser(null);
      setActionSuccess(`Connection request sent to ${connectModalUser.firstName}!`);
      loadData();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to send connection request.';
      setModalError(typeof msg === 'string' ? msg : 'Failed to send connection request.');
    } finally {
      setIsSending(false);
    }
  };

  const handleAccept = async (id) => {
    setActionError('');
    setActionSuccess('');
    try {
      await acceptConnection(id);
      setActionSuccess('Connection request accepted!');
      loadData();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to accept connection.';
      setActionError(typeof msg === 'string' ? msg : 'Failed to accept connection.');
    }
  };

  const handleDecline = async (id) => {
    setActionError('');
    setActionSuccess('');
    try {
      await declineConnection(id);
      setActionSuccess('Connection request declined.');
      loadData();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to decline connection.';
      setActionError(typeof msg === 'string' ? msg : 'Failed to decline connection.');
    }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Networking Hub</h1>
          <p className="mt-1 text-sm text-slate-600">
            Connect with other attendees, speakers, and organizers across events.
          </p>
        </div>

        {actionError && (
          <div id="networking-action-error" className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {actionError}
          </div>
        )}

        {actionSuccess && (
          <div id="networking-action-success" className="mb-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600">
            {actionSuccess}
          </div>
        )}

        <div className="mb-6 flex border-b border-slate-200 space-x-6">
          <button
            id="tab-directory-btn"
            onClick={() => setActiveTab('directory')}
            className={`pb-3 text-sm font-semibold transition-colors border-b-2 ${
              activeTab === 'directory'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Attendee Directory ({attendees.length})
          </button>
          <button
            id="tab-connections-btn"
            onClick={() => setActiveTab('connections')}
            className={`pb-3 text-sm font-semibold transition-colors border-b-2 ${
              activeTab === 'connections'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            My Connections ({myConnections.length})
          </button>
          <button
            id="tab-requests-btn"
            onClick={() => setActiveTab('requests')}
            className={`pb-3 text-sm font-semibold transition-colors border-b-2 flex items-center gap-2 ${
              activeTab === 'requests'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <span>Pending Requests</span>
            {pendingRequests.length > 0 && (
              <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">
                {pendingRequests.length}
              </span>
            )}
          </button>
        </div>

        {isLoading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
            Loading networking information...
          </div>
        )}

        {!isLoading && activeTab === 'directory' && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {attendees.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-slate-500">
                No other attendees found in directory.
              </div>
            ) : (
              attendees.map((att) => {
                const connStatus = getConnectionStatusWith(att.id);
                return (
                  <div
                    key={att.id}
                    id={`attendee-card-${att.id}`}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-sm">
                          {att.firstName?.[0]}{att.lastName?.[0]}
                        </div>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${roleBadgeColor[att.role] || 'bg-slate-100 text-slate-700'}`}>
                          {att.role}
                        </span>
                      </div>

                      <h3 className="text-base font-semibold text-slate-900">
                        {att.firstName} {att.lastName}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">{att.email}</p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100">
                      {connStatus === 'ACCEPTED' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 w-full justify-center">
                          ✓ Connected
                        </span>
                      ) : connStatus === 'PENDING' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 w-full justify-center">
                          ⏳ Request Pending
                        </span>
                      ) : (
                        <button
                          id={`connect-btn-${att.id}`}
                          onClick={() => handleOpenConnectModal(att)}
                          className="w-full rounded-lg bg-indigo-600 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors"
                        >
                          Connect
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {!isLoading && activeTab === 'connections' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">My Connections</h2>
              <span className="text-xs text-slate-500">
                Total: {myConnections.length} connection records
              </span>
            </div>

            {myConnections.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-slate-200 rounded-xl">
                <p className="text-sm text-slate-500">You have no connections yet.</p>
                <button
                  onClick={() => setActiveTab('directory')}
                  className="mt-2 text-xs font-medium text-indigo-600 hover:text-indigo-500"
                >
                  Browse Attendee Directory →
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Name</th>
                      <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Role</th>
                      <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Event</th>
                      <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Type</th>
                      <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Status</th>
                      <th className="px-4 py-2.5 font-semibold text-slate-600 text-xs uppercase tracking-wide">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {myConnections.map((conn) => (
                      <tr key={conn.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {conn.otherUser?.firstName} {conn.otherUser?.lastName}
                          {conn.isRequester && (
                            <span className="ml-2 text-xs text-slate-400 font-normal">(Sent by you)</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${roleBadgeColor[conn.otherUser?.role] || 'bg-slate-100 text-slate-700'}`}>
                            {conn.otherUser?.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{conn.eventTitle}</td>
                        <td className="px-4 py-3 text-xs text-slate-500 font-medium">
                          {conn.connectionType?.replace('_', ' ')}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeColor[conn.status] || 'bg-slate-100 text-slate-700'}`}>
                            {conn.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-500 text-xs">{formatDateTime(conn.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {!isLoading && activeTab === 'requests' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4">
              <h2 className="text-lg font-bold text-slate-900">Pending Connection Requests</h2>
              <p className="text-xs text-slate-500 mt-0.5">Incoming requests from other participants</p>
            </div>

            {pendingRequests.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-slate-200 rounded-xl">
                <p className="text-sm text-slate-500">No pending connection requests.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingRequests.map((req) => (
                  <div
                    key={req.id}
                    id={`request-card-${req.id}`}
                    className="rounded-xl border border-slate-200 p-4 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-slate-900 text-sm">
                          {req.requester?.firstName} {req.requester?.lastName}
                        </span>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${roleBadgeColor[req.requester?.role] || 'bg-slate-100 text-slate-700'}`}>
                          {req.requester?.role}
                        </span>
                        <span className="text-xs text-slate-400">• {formatDateTime(req.createdAt)}</span>
                      </div>
                      <p className="text-xs text-indigo-600 font-medium mb-1">Event: {req.eventTitle}</p>
                      {req.message && (
                        <p className="text-xs text-slate-600 italic">"{req.message}"</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        id={`accept-request-btn-${req.id}`}
                        onClick={() => handleAccept(req.id)}
                        className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                      >
                        Accept
                      </button>
                      <button
                        id={`decline-request-btn-${req.id}`}
                        onClick={() => handleDecline(req.id)}
                        className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {connectModalUser && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
              <h2 className="text-lg font-bold text-slate-900 mb-1">
                Connect with {connectModalUser.firstName} {connectModalUser.lastName}
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Send a personalized request to establish a professional connection.
              </p>

              {modalError && (
                <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
                  {modalError}
                </div>
              )}

              <form onSubmit={handleSendRequest} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                    Select Event
                  </label>
                  <select
                    id="connect-event-select"
                    value={selectedEventId}
                    onChange={(e) => setSelectedEventId(e.target.value)}
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-600"
                  >
                    {events.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                    Connection Type
                  </label>
                  <select
                    value={connectionType}
                    onChange={(e) => setConnectionType(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-600"
                  >
                    <option value="CONTACT_REQUEST">Contact Request</option>
                    <option value="MEETING_REQUEST">Meeting Request</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wide mb-1">
                    Personalized Message
                  </label>
                  <textarea
                    id="connect-message-input"
                    rows="3"
                    value={connectionMessage}
                    onChange={(e) => setConnectionMessage(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-600 resize-none"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    id="send-connect-request-btn"
                    type="submit"
                    disabled={isSending}
                    className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors"
                  >
                    {isSending ? 'Sending...' : 'Send Request'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConnectModalUser(null)}
                    className="flex-1 rounded-lg border border-slate-300 bg-slate-100 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default NetworkingPage;
