import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { authTheme } from '../styles/authTheme';
import { getEventById, updateEvent } from '../services/eventService';

const EVENT_TYPES = ['CONFERENCE', 'WEBINAR', 'WORKSHOP', 'SEMINAR'];

function toDatetimeLocalString(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function EditEventPage() {
  const { id } = useParams();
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
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    getEventById(id)
      .then((res) => {
        const ev = res.data;
        const isOwner = user && ev.organizer?.id === user.id;
        const isAdmin = user?.role === 'ADMIN';
        if (!isOwner && !isAdmin) {
          navigate('/unauthorized');
          return;
        }
        setFormData({
          title: ev.title,
          description: ev.description,
          eventType: ev.eventType,
          startDate: toDatetimeLocalString(ev.startDate),
          endDate: toDatetimeLocalString(ev.endDate),
          maxAttendees: String(ev.maxAttendees),
        });
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setError('Event not found.');
        } else {
          setError('Failed to load event.');
        }
      })
      .finally(() => setIsLoading(false));
  }, [id, user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsSaving(true);

    const payload = {
      ...formData,
      maxAttendees: parseInt(formData.maxAttendees, 10),
    };

    try {
      await updateEvent(id, payload);
      navigate(`/events/${id}`);
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data || 'Failed to update event.';
      setError(typeof msg === 'string' ? msg : 'Failed to update event.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Edit Event</h1>
          <p className="mt-1 text-slate-600">Update the event information below.</p>
        </div>

        {isLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm text-center text-slate-500">
            Loading event...
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {error && <div id="edit-event-error" className={authTheme.error}>{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="edit-event-title" className={authTheme.label}>Title</label>
                <input
                  id="edit-event-title"
                  name="title"
                  type="text"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  className={authTheme.input}
                />
              </div>

              <div>
                <label htmlFor="edit-event-description" className={authTheme.label}>Description</label>
                <textarea
                  id="edit-event-description"
                  name="description"
                  required
                  rows={4}
                  value={formData.description}
                  onChange={handleChange}
                  className={`${authTheme.input} resize-none`}
                />
              </div>

              <div>
                <label htmlFor="edit-event-type" className={authTheme.label}>Event Type</label>
                <select
                  id="edit-event-type"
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
                  <label htmlFor="edit-event-start-date" className={authTheme.label}>Start Date & Time</label>
                  <input
                    id="edit-event-start-date"
                    name="startDate"
                    type="datetime-local"
                    required
                    value={formData.startDate}
                    onChange={handleChange}
                    className={authTheme.input}
                  />
                </div>
                <div>
                  <label htmlFor="edit-event-end-date" className={authTheme.label}>End Date & Time</label>
                  <input
                    id="edit-event-end-date"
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
                <label htmlFor="edit-event-max-attendees" className={authTheme.label}>Maximum Attendees</label>
                <input
                  id="edit-event-max-attendees"
                  name="maxAttendees"
                  type="number"
                  required
                  min={1}
                  value={formData.maxAttendees}
                  onChange={handleChange}
                  className={authTheme.input}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  id="edit-event-submit"
                  type="submit"
                  disabled={isSaving}
                  className={`${authTheme.button} flex-1`}
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  id="edit-event-cancel"
                  type="button"
                  onClick={() => navigate(`/events/${id}`)}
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

export default EditEventPage;
