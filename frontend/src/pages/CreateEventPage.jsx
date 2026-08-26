import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { authTheme } from '../styles/authTheme';
import { createEvent } from '../services/eventService';

const EVENT_TYPES = ['CONFERENCE', 'WEBINAR', 'WORKSHOP', 'SEMINAR'];

function CreateEventPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    eventType: 'WORKSHOP',
    startDate: '',
    endDate: '',
    maxAttendees: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user && user.role !== 'ORGANIZER' && user.role !== 'ADMIN') {
      navigate('/unauthorized');
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const payload = {
      ...formData,
      maxAttendees: parseInt(formData.maxAttendees, 10),
    };

    try {
      const res = await createEvent(payload);
      navigate(`/events/${res.data.id}`);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Failed to create event.';
      setError(typeof msg === 'string' ? msg : 'Failed to create event.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Create Event</h1>
          <p className="mt-1 text-slate-600">Fill in the details to create a new event.</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          {error && <div id="create-event-error" className={authTheme.error}>{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="event-title" className={authTheme.label}>Title</label>
              <input
                id="event-title"
                name="title"
                type="text"
                required
                placeholder="Event title"
                value={formData.title}
                onChange={handleChange}
                className={authTheme.input}
              />
            </div>

            <div>
              <label htmlFor="event-description" className={authTheme.label}>Description</label>
              <textarea
                id="event-description"
                name="description"
                required
                rows={4}
                placeholder="Describe your event..."
                value={formData.description}
                onChange={handleChange}
                className={`${authTheme.input} resize-none`}
              />
            </div>

            <div>
              <label htmlFor="event-type" className={authTheme.label}>Event Type</label>
              <select
                id="event-type"
                name="eventType"
                value={formData.eventType}
                onChange={handleChange}
                className={authTheme.input}
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="event-start-date" className={authTheme.label}>Start Date & Time</label>
                <input
                  id="event-start-date"
                  name="startDate"
                  type="datetime-local"
                  required
                  value={formData.startDate}
                  onChange={handleChange}
                  className={authTheme.input}
                />
              </div>
              <div>
                <label htmlFor="event-end-date" className={authTheme.label}>End Date & Time</label>
                <input
                  id="event-end-date"
                  name="endDate"
                  type="datetime-local"
                  required
                  value={formData.endDate}
                  onChange={handleChange}
                  className={authTheme.input}
                />
              </div>
            </div>

            <div>
              <label htmlFor="event-max-attendees" className={authTheme.label}>Maximum Attendees</label>
              <input
                id="event-max-attendees"
                name="maxAttendees"
                type="number"
                required
                min={1}
                placeholder="e.g. 100"
                value={formData.maxAttendees}
                onChange={handleChange}
                className={authTheme.input}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                id="create-event-submit"
                type="submit"
                disabled={isLoading}
                className={`${authTheme.button} flex-1`}
              >
                {isLoading ? 'Creating...' : 'Create Event'}
              </button>
              <button
                id="create-event-cancel"
                type="button"
                onClick={() => navigate('/my-events')}
                className="flex-1 rounded-lg border border-slate-300 bg-slate-100 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default CreateEventPage;
