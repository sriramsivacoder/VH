import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleBadgeColor = {
    ADMIN: 'bg-red-500/20 text-red-400 border border-red-500/30',
    ORGANIZER: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
    ATTENDEE: 'bg-green-500/20 text-green-400 border border-green-500/30',
  };

  return (
    <nav className="bg-gray-900 border-b border-gray-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">VE</span>
            </div>
            <Link
              to="/dashboard"
              className="text-white font-semibold text-lg hover:text-indigo-400 transition-colors"
            >
              Virtual Event Platform
            </Link>
          </div>

          {isAuthenticated && user && (
            <div className="flex items-center gap-3">
              <Link
                to="/events"
                className="text-gray-300 hover:text-white text-sm transition-colors"
              >
                Events
              </Link>

              {(user.role === 'ORGANIZER' || user.role === 'ADMIN') && (
                <Link
                  to="/my-events"
                  className="text-gray-300 hover:text-white text-sm transition-colors"
                >
                  My Events
                </Link>
              )}

              {user.role === 'ATTENDEE' && (
                <Link
                  to="/my-registrations"
                  className="text-gray-300 hover:text-white text-sm transition-colors"
                >
                  My Registrations
                </Link>
              )}

              {user.role === 'ADMIN' && (
                <Link
                  to="/admin/users"
                  className="text-gray-300 hover:text-white text-sm transition-colors"
                >
                  Users
                </Link>
              )}

              <Link
                to="/networking"
                id="nav-networking-link"
                className="text-gray-300 hover:text-white text-sm transition-colors"
              >
                Networking
              </Link>

              <Link
                to="/analytics"
                id="nav-analytics-link"
                className="text-gray-300 hover:text-white text-sm transition-colors"
              >
                Analytics
              </Link>

              <Link
                to="/profile"
                className="text-gray-300 hover:text-white text-sm transition-colors"
              >
                Profile
              </Link>

              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${roleBadgeColor[user.role] || 'bg-gray-700 text-gray-300'}`}>
                {user.role}
              </span>

              <span className="text-gray-400 text-sm hidden sm:block">
                {user.firstName} {user.lastName}
              </span>

              <button
                id="logout-btn"
                onClick={handleLogout}
                className="bg-gray-700 hover:bg-gray-600 text-gray-200 text-sm px-3 py-1.5 rounded-lg transition-colors border border-gray-600 hover:border-gray-500"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
