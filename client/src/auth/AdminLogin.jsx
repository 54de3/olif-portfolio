
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import './AdminLogin.css';

function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  // EMAIL AND PASSWORD LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(
        'http://localhost:5000/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Login failed');
      }

      sessionStorage.setItem('adminToken', result.token);
      navigate('/admin');

    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // GOOGLE LOGIN
  const handleGoogleSuccess = async (credentialResponse) => {
    setError('');

    if (!credentialResponse.credential) {
      setError('Google authentication failed. Please try again.');
      return;
    }

    setGoogleLoading(true);

    try {
      const response = await fetch(
        'http://localhost:5000/api/auth/google',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            credential: credentialResponse.credential
          })
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Google login failed');
      }

      sessionStorage.setItem('adminToken', result.token);
      navigate('/admin');

    } catch (error) {
      setError(error.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="admin-login">
      <form className="login-card" onSubmit={handleLogin}>
        <div className="login-logo">OT</div>

        <h1>Admin Login</h1>
        <p>Sign in to manage your portfolio</p>

        {error && (
          <div className="login-error">{error}</div>
        )}

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>

        <div className="password-wrapper">
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? '🙈' : '👁️'}
          </button>
        </div>

        <button type="submit" disabled={loading || googleLoading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>

        <div className="forgot-password">
          <a href="/admin/forgot-password">
            Forgot Password?
          </a>
        </div>

        <div className="google-login-divider">
          <span>OR</span>
        </div>

        <div className="google-login-button">
          {googleLoading ? (
            <p>Signing in with Google...</p>
          ) : (
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => {
                setError('Google login failed. Please try again.');
              }}
              text="continue_with"
              shape="rectangular"
              width="280"
            />
          )}
        </div>

        <a href="/">Back to Portfolio</a>
      </form>
    </div>
  );
}

export default AdminLogin;
