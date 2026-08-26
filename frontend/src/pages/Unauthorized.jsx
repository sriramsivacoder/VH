import { Link } from 'react-router-dom';

function Unauthorized() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-8xl font-black text-indigo-600/30 mb-4 leading-none">
          403
        </div>

        <div className="text-5xl mb-6">🚫</div>

        <h1 className="text-2xl font-bold text-white mb-3">
          Access Denied
        </h1>
        <p className="text-gray-400 text-sm mb-8 leading-relaxed">
          You do not have permission to view this page.
          This area is restricted to users with a specific role.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            id="back-to-dashboard-btn"
            to="/dashboard"
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors text-sm"
          >
            Back to Dashboard
          </Link>
          <Link
            to="/login"
            className="bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white font-medium px-6 py-2.5 rounded-lg transition-colors text-sm border border-gray-700"
          >
            Sign in with different account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Unauthorized;
