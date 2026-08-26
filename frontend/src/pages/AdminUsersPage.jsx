import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { getAllUsers, deleteUser, changeUserRole } from '../services/userService';

const roleBadgeColor = {
  ADMIN: 'bg-red-500/10 text-red-600 border border-red-500/20',
  ORGANIZER: 'bg-indigo-500/10 text-indigo-700 border border-indigo-500/20',
  ATTENDEE: 'bg-emerald-500/10 text-emerald-700 border border-emerald-500/20',
};

const ROLES = ['ADMIN', 'ORGANIZER', 'ATTENDEE'];

function AdminUsersPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [roleChangeTarget, setRoleChangeTarget] = useState(null);
  const [selectedRole, setSelectedRole] = useState('');

  useEffect(() => {
    if (user?.role !== 'ADMIN') {
      navigate('/unauthorized');
      return;
    }
    fetchUsers();
  }, [user]);

  const fetchUsers = () => {
    setIsLoading(true);
    getAllUsers()
      .then((res) => setUsers(res.data))
      .catch(() => setError('Failed to load users.'))
      .finally(() => setIsLoading(false));
  };

  const handleDeleteClick = (u) => {
    setDeleteConfirm(u);
    setSuccess('');
    setError('');
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteUser(deleteConfirm.id);
      setSuccess(`User "${deleteConfirm.firstName} ${deleteConfirm.lastName}" deleted.`);
      setDeleteConfirm(null);
      fetchUsers();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to delete user.';
      setError(typeof msg === 'string' ? msg : 'Failed to delete user.');
      setDeleteConfirm(null);
    }
  };

  const handleRoleChangeClick = (u) => {
    setRoleChangeTarget(u);
    setSelectedRole(u.role);
    setSuccess('');
    setError('');
  };

  const handleRoleChangeSave = async () => {
    try {
      await changeUserRole(roleChangeTarget.id, selectedRole);
      setSuccess(`Role updated for "${roleChangeTarget.firstName} ${roleChangeTarget.lastName}".`);
      setRoleChangeTarget(null);
      fetchUsers();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to change role.';
      setError(typeof msg === 'string' ? msg : 'Failed to change role.');
      setRoleChangeTarget(null);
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
            <h1 className="text-3xl font-bold text-slate-900">User Management</h1>
            <p className="mt-1 text-slate-600">Manage all registered users on the platform.</p>
          </div>
        </div>

        {error && (
          <div id="admin-users-error" className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}
        {success && (
          <div id="admin-users-success" className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600">
            {success}
          </div>
        )}

        {isLoading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500 shadow-sm">
            Loading users...
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Name</th>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Email</th>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Role</th>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Joined</th>
                    <th className="px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {u.firstName} {u.lastName}
                      </td>
                      <td className="px-5 py-4 text-slate-600">{u.email}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${roleBadgeColor[u.role] || 'bg-slate-100 text-slate-700'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-slate-500">{formatDate(u.createdAt)}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <Link
                            id={`view-user-${u.id}`}
                            to={`/admin/users/${u.id}`}
                            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                          >
                            View
                          </Link>
                          <button
                            id={`change-role-${u.id}`}
                            onClick={() => handleRoleChangeClick(u)}
                            className="rounded-md border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
                          >
                            Change Role
                          </button>
                          <button
                            id={`delete-user-${u.id}`}
                            onClick={() => handleDeleteClick(u)}
                            className="rounded-md border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100 transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-slate-500">No users found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-2">Delete User?</h2>
              <p className="text-sm text-slate-600 mb-6">
                Are you sure you want to delete <strong>{deleteConfirm.firstName} {deleteConfirm.lastName}</strong>?
                This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  id="confirm-delete-btn"
                  onClick={handleDeleteConfirm}
                  className="flex-1 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
                <button
                  id="cancel-delete-btn"
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 rounded-lg border border-slate-300 bg-slate-100 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {roleChangeTarget && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-sm">
              <h2 className="text-lg font-bold text-slate-900 mb-2">Change Role</h2>
              <p className="text-sm text-slate-600 mb-4">
                Update role for <strong>{roleChangeTarget.firstName} {roleChangeTarget.lastName}</strong>.
              </p>
              <select
                id="role-select"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-600 mb-5"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
              <div className="flex gap-3">
                <button
                  id="confirm-role-btn"
                  onClick={handleRoleChangeSave}
                  className="flex-1 rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition-colors"
                >
                  Save
                </button>
                <button
                  id="cancel-role-btn"
                  onClick={() => setRoleChangeTarget(null)}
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

export default AdminUsersPage;
