import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authTheme } from '../styles/authTheme';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data ||
        'Invalid email or password. Please try again.';
      setError(typeof message === 'string' ? message : 'Invalid credentials');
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
            <h1 className={authTheme.heading}>Welcome back</h1>
            <p className={authTheme.subheading}>Sign in to Virtual Event Platform</p>
          </div>

          {error && <div id="login-error" className={authTheme.error}>{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-email" className={authTheme.label}>
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className={authTheme.input}
              />
            </div>

            <div>
              <label htmlFor="login-password" className={authTheme.label}>
                Password
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className={authTheme.input}
              />
            </div>

            <button id="login-submit" type="submit" disabled={isLoading} className={`${authTheme.button} mt-2`}>
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Don&apos;t have an account?{' '}
            <Link to="/register" className={authTheme.link}>
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
