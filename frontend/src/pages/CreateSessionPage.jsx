import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { authTheme } from '../styles/authTheme';
import { getEventById } from '../services/eventService';
import { createSession } from '../services/sessionService';

function CreateSessionPage() {
  const { eventId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    speakerName: '',
    startTime: '',
    endTime: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isEventLoading, setIsEventLoading] = useState(true);

  useEffect(() => {
    if (user && user.role !== 'ORGANIZER' && user.role !== 'ADMIN') {
      navigate('/unauthorized');
      return;
    }

    getEventById(eventId)
      .then((res) => {
        setEvent(res.data);
        if (user && user.role === 'ORGANIZER' && res.data.organizer?.id !== user.id) {
          navigate('/unauthorized');
        }
      })
      .catch(() => setError('Failed to load event information.'))
      .finally(() => setIsEventLoading(false));
  }, [eventId, user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.startTime >= formData.endTime) {
      setError('Start time must be before end time.');
      return;
    }

    setIsLoading(true);

    try {
      await createSession(eventId, formData);
      navigate(`/events/${eventId}`);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Failed to create session.';
      setError(typeof msg === 'string' ? msg : 'Failed to create session.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-6">
          <Link
            to={`/events/${eventId}`}
            className="text-sm text-indigo-600 hover:text-indigo-500 font-medium transition-colors"
          >
            ← Back to Event Details
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Add Session</h1>
          {event && (
            <p className="mt-1 text-slate-600">
              Adding session to <strong className="text-slate-800">{event.title}</strong>
            </p>
          )}
        </div>

        {isEventLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
            Loading event...
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {error && (
              <div id="create-session-error" className={authTheme.error}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="session-title" className={authTheme.label}>
                  Session Title
                </label>
                <input
                  id="session-title"
                  name="title"
                  type="text"
                  required
                  placeholder="e.g. Introduction to Artificial Intelligence"
                  value={formData.title}
                  onChange={handleChange}
                  className={authTheme.input}
                />
              </div>

              <div>
                <label htmlFor="session-speaker" className={authTheme.label}>
                  Speaker Name
                </label>
                <input
                  id="session-speaker"
                  name="speakerName"
                  type="text"
                  required
                  placeholder="e.g. Dr. Kumar"
                  value={formData.speakerName}
                  onChange={handleChange}
                  className={authTheme.input}
                />
              </div>

              <div>
                <label htmlFor="session-description" className={authTheme.label}>
                  Description
                </label>
                <textarea
                  id="session-description"
                  name="description"
                  required
                  rows={4}
                  placeholder="Detailed session agenda and description..."
                  value={formData.description}
                  onChange={handleChange}
                  className={`${authTheme.input} resize-none`}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="session-start-time" className={authTheme.label}>
                    Start Time
                  </label>
                  <input
                    id="session-start-time"
                    name="startTime"
                    type="datetime-local"
                    required
                    value={formData.startTime}
                    onChange={handleChange}
                    className={authTheme.input}
                  />
                </div>
                <div>
                  <label htmlFor="session-end-time" className={authTheme.label}>
                    End Time
                  </label>
                  <input
                    id="session-end-time"
                    name="endTime"
                    type="datetime-local"
                    required
                    value={formData.endTime}
                    onChange={handleChange}
                    className={authTheme.input}
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  id="create-session-submit"
                  type="submit"
                  disabled={isLoading}
                  className={`${authTheme.button} flex-1`}
                >
                  {isLoading ? 'Creating...' : 'Create Session'}
                </button>
                <button
                  id="create-session-cancel"
                  type="button"
                  onClick={() => navigate(`/events/${eventId}`)}
                  className="flex-1 rounded-lg border border-slate-300 bg-slate-100 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

export default CreateSessionPage;
