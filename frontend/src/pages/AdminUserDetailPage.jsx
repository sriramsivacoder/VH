import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { getUserById, changeUserRole } from '../services/userService';

const roleBadgeColor = {
  ADMIN: 'bg-red-500/10 text-red-600 border border-red-500/20',
  ORGANIZER: 'bg-indigo-500/10 text-indigo-700 border border-indigo-500/20',
  ATTENDEE: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
};

const ROLES = ['ADMIN', 'ORGANIZER', 'ATTENDEE'];

function AdminUserDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [selectedRole, setSelectedRole] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      navigate('/unauthorized');
      return;
    }
    getUserById(id)
      .then((res) => {
        setProfile(res.data);
        setSelectedRole(res.data.role);
      })
      .catch((err) => {
        if (err.response?.status === 404) {
          setError('User not found.');
        } else {
          setError('Failed to load user.');
        }
      })
      .finally(() => setIsLoading(false));
  }, [id, user]);

  const handleSaveRole = async () => {
    setIsSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await changeUserRole(id, selectedRole);
      setProfile(res.data);
      setSuccess('Role updated successfully.');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update role.';
      setError(typeof msg === 'string' ? msg : 'Failed to update role.');
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-6 flex items-center gap-3">
          <Link
            to="/admin/users"
            className="text-sm text-indigo-600 hover:text-indigo-500 font-medium transition-colors"
          >
            ← Back to Users
          </Link>
        </div>

        <h1 className="text-3xl font-bold text-slate-900 mb-2">User Details</h1>
        <p className="text-slate-600 mb-8">View and manage this user's account.</p>

        {isLoading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-sm text-center text-slate-500">
            Loading...
          </div>
        )}

        {!isLoading && error && (
          <div id="user-detail-error" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        {!isLoading && profile && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
            {success && (
              <div id="user-detail-success" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600">
                {success}
              </div>
            )}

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
                <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">Current Role</p>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${roleBadgeColor[profile.role] || 'bg-slate-100 text-slate-700'}`}>
                  {profile.role}
                </span>
              </div>
              <div>
                <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">Member Since</p>
                <p className="font-medium text-slate-800">{formatDate(profile.createdAt)}</p>
              </div>
              <div>
                <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">User ID</p>
                <p className="font-medium text-slate-800">#{profile.id}</p>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-100">
              <h2 className="text-base font-semibold text-slate-900 mb-3">Change Role</h2>
              <div className="flex items-center gap-3">
                <select
                  id="user-detail-role-select"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-600"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <button
                  id="save-role-btn"
                  onClick={handleSaveRole}
                  disabled={isSaving || selectedRole === profile.role}
                  className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-indigo-300 transition-colors"
                >
                  {isSaving ? 'Saving...' : 'Save Role'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default AdminUserDetailPage;
