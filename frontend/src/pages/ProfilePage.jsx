import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { authTheme } from '../styles/authTheme';
import { getProfile, updateProfile } from '../services/userService';

const roleBadgeColor = {
  ADMIN: 'bg-red-500/10 text-red-600 border border-red-500/20',
  ORGANIZER: 'bg-indigo-500/10 text-indigo-700 border border-indigo-500/20',
  ATTENDEE: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
};

function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ firstName: '', lastName: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    getProfile()
      .then((res) => {
        setProfile(res.data);
        setFormData({ firstName: res.data.firstName, lastName: res.data.lastName });
      })
      .catch(() => setError('Failed to load profile.'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleEdit = () => {
    setEditMode(true);
    setSuccess('');
    setError('');
  };

  const handleCancel = () => {
    setEditMode(false);
    setFormData({ firstName: profile.firstName, lastName: profile.lastName });
    setError('');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await updateProfile(formData);
      setProfile(res.data);
      setEditMode(false);
      setSuccess('Profile updated successfully.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile.';
      setError(typeof msg === 'string' ? msg : 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>
          <p className="mt-1 text-slate-600">View and update your account information.</p>
        </div>

        {isLoading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm text-center text-slate-500">
            Loading...
          </div>
        )}

        {!isLoading && profile && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            {error && <div id="profile-error" className={authTheme.error}>{error}</div>}
            {success && <div id="profile-success" className={authTheme.success}>{success}</div>}

            {!editMode ? (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">First Name</p>
                    <p className="font-medium text-slate-800">{profile.firstName}</p>
                  </div>
                  <div>
                    <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">Last Name</p>
                    <p className="font-medium text-slate-800">{profile.lastName}</p>
                  </div>
                  <div>
                    <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">Email</p>
                    <p className="font-medium text-slate-800">{profile.email}</p>
                  </div>
                  <div>
                    <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">Role</p>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${roleBadgeColor[profile.role] || 'bg-slate-100 text-slate-700'}`}>
                      {profile.role}
                    </span>
                  </div>
                  <div>
                    <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">Member Since</p>
                    <p className="font-medium text-slate-800">{formatDate(profile.createdAt)}</p>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-slate-100">
                  <button
                    id="profile-edit-btn"
                    onClick={handleEdit}
                    className={authTheme.button}
                    style={{ maxWidth: '160px' }}
                  >
                    Edit Profile
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleSave} className="space-y-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="profile-firstName" className={authTheme.label}>First Name</label>
                    <input
                      id="profile-firstName"
                      name="firstName"
                      type="text"
                      required
                      value={formData.firstName}
                      onChange={handleChange}
                      className={authTheme.input}
                    />
                  </div>
                  <div>
                    <label htmlFor="profile-lastName" className={authTheme.label}>Last Name</label>
                    <input
                      id="profile-lastName"
                      name="lastName"
                      type="text"
                      required
                      value={formData.lastName}
                      onChange={handleChange}
                      className={authTheme.input}
                    />
                  </div>
                </div>

                <div>
                  <label className={authTheme.label}>Email</label>
                  <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-500">
                    {profile.email} <span className="text-xs">(cannot be changed)</span>
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    id="profile-save-btn"
                    type="submit"
                    disabled={isSaving}
                    className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors"
                  >
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    id="profile-cancel-btn"
                    type="button"
                    onClick={handleCancel}
                    className="rounded-lg border border-slate-300 bg-slate-100 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default ProfilePage;
