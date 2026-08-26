import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authTheme } from '../styles/authTheme';

function Register() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'ATTENDEE',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      await register(formData);
      setSuccess('Account created successfully! Redirecting to login...');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        'Registration failed. Please try again.';
      setError(typeof message === 'string' ? message : 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={authTheme.page}>
      <div className="w-full max-w-md">
        <div className={authTheme.card}>
          <div className="text-center mb-8">
            <div className={authTheme.brandBadge}>
              <span className="text-white font-bold text-xl">VE</span>
            </div>
            <h1 className={authTheme.heading}>Create account</h1>
            <p className={authTheme.subheading}>Join the Virtual Event Platform</p>
          </div>

          {error && <div id="register-error" className={authTheme.error}>{error}</div>}

          {success && <div id="register-success" className={authTheme.success}>{success}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="register-firstName" className={authTheme.label}>
                  First name
                </label>
                <input
                  id="register-firstName"
                  name="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  placeholder="John"
                  className={authTheme.input}
                />
              </div>
              <div>
                <label htmlFor="register-lastName" className={authTheme.label}>
                  Last name
                </label>
                <input
                  id="register-lastName"
                  name="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  placeholder="Doe"
                  className={authTheme.input}
                />
              </div>
            </div>

            <div>
              <label htmlFor="register-email" className={authTheme.label}>
                Email address
              </label>
              <input
                id="register-email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="you@example.com"
                className={authTheme.input}
              />
            </div>

            <div>
              <label htmlFor="register-password" className={authTheme.label}>
                Password
                <span className="ml-1 font-normal text-slate-500">(min 8 characters)</span>
              </label>
              <input
                id="register-password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={8}
                placeholder="••••••••"
                className={authTheme.input}
              />
            </div>

            <div>
              <label htmlFor="register-role" className={authTheme.label}>
                Account type
              </label>
              <select
                id="register-role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                className={authTheme.input}
              >
                <option value="ATTENDEE">Attendee — Join events</option>
                <option value="ORGANIZER">Organizer — Host events</option>
              </select>
              <p className="mt-1 text-xs text-slate-500">
                Admin accounts are not available through public registration.
              </p>
            </div>

            <button id="register-submit" type="submit" disabled={isLoading} className={`${authTheme.button} mt-2`}>
              {isLoading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className={authTheme.link}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
