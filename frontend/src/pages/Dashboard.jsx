import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCurrentUser } from '../services/authService';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { authTheme } from '../styles/authTheme';

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [apiUser, setApiUser] = useState(null);
  const [apiError, setApiError] = useState('');
  const [adminTestResult, setAdminTestResult] = useState('');
  const [adminTestLoading, setAdminTestLoading] = useState(false);

  useEffect(() => {
    getCurrentUser()
      .then((res) => setApiUser(res.data))
      .catch(() => setApiError('Failed to load user data from server.'));
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleAdminTest = async () => {
    setAdminTestLoading(true);
    setAdminTestResult('');
    try {
      const res = await api.get('/api/admin/test');
      setAdminTestResult(`✅ ${res.data.message}`);
    } catch (err) {
      if (err.response?.status === 403) {
        setAdminTestResult('❌ Access denied — you need ADMIN role.');
      } else {
        setAdminTestResult('❌ Request failed.');
      }
    } finally {
      setAdminTestLoading(false);
    }
  };

  const displayUser = apiUser || user;

  const roleBadgeColor = {
    ADMIN: 'bg-red-500/10 text-red-600 border border-red-500/20',
    ORGANIZER: 'bg-indigo-500/10 text-indigo-700 border border-indigo-500/20',
    ATTENDEE: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">
            Welcome, {displayUser?.firstName}! 👋
          </h1>
          <p className="mt-1 text-slate-600">
            You are signed in to Virtual Event Platform.
          </p>
        </div>

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Your Account</h2>

          {apiError && <p className="mb-4 text-sm text-red-600">{apiError}</p>}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">Full Name</p>
              <p className="font-medium text-slate-800">
                {displayUser?.firstName} {displayUser?.lastName}
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">Email</p>
              <p className="font-medium text-slate-800">{displayUser?.email}</p>
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">Role</p>
              <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${roleBadgeColor[displayUser?.role] || 'bg-slate-100 text-slate-700'}`}>
                {displayUser?.role}
              </span>
            </div>
            <div>
              <p className="mb-1 text-xs uppercase tracking-wide text-slate-500">User ID</p>
              <p className="font-medium text-slate-800">#{displayUser?.id}</p>
            </div>
          </div>
        </div>

        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold text-slate-900">RBAC Test — Admin Endpoint</h2>
          <p className="mb-4 text-sm text-slate-600">
            Test the <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-indigo-600">GET /api/admin/test</code> endpoint.
            Only ADMIN users should receive a 200 OK response.
          </p>
          <button
            id="admin-test-btn"
            onClick={handleAdminTest}
            disabled={adminTestLoading}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-indigo-400"
          >
            {adminTestLoading ? 'Testing...' : 'Test Admin Endpoint'}
          </button>
          {adminTestResult && (
            <p id="admin-test-result" className="mt-3 text-sm text-slate-700">
              {adminTestResult}
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-lg font-semibold text-slate-900">Authentication Info</h2>
          <p className="text-sm text-slate-600">
            You are authenticated with a single JWT (stored in localStorage as{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-indigo-600">authToken</code>
            ).
            The token expires after <strong className="text-slate-900">8 hours</strong>.
          </p>
          <button
            id="dashboard-logout-btn"
            onClick={handleLogout}
            className="mt-4 rounded-lg border border-slate-300 bg-slate-100 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-red-400 hover:bg-red-50 hover:text-red-600"
          >
            Logout
          </button>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
