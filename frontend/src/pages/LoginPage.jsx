import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  LogIn,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ArrowLeft,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/common/Toast';

function getSafeRedirectTarget(rawRedirect, downloadType) {
  const safePath = rawRedirect && rawRedirect.startsWith('/') ? rawRedirect : '/dashboard';
  if (!downloadType) return safePath;
  const sep = safePath.includes('?') ? '&' : '?';
  return `${safePath}${sep}download=${encodeURIComponent(downloadType)}`;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, isAuthenticated, user } = useAuth();
  const toast = useToast();

  const redirectParam = searchParams.get('redirect') || '';
  const downloadParam = searchParams.get('download') || '';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      const defaultTarget = user?.role === 'admin' ? '/admin' : '/dashboard';
      const target = redirectParam ? getSafeRedirectTarget(redirectParam, downloadParam) : defaultTarget;
      navigate(target, { replace: true });
    }
  }, [isAuthenticated, user, navigate, redirectParam, downloadParam]);

  const registerQuery = (() => {
    const params = new URLSearchParams();
    if (redirectParam) params.set('redirect', redirectParam);
    if (downloadParam) params.set('download', downloadParam);
    const qs = params.toString();
    return qs ? `/register?${qs}` : '/register';
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login({ email: cleanEmail, password });
      if (toast?.success) {
        toast.success(`Welcome back, ${loggedInUser.full_name || loggedInUser.email}!`);
      }
      const defaultTarget = loggedInUser?.role === 'admin' ? '/admin' : '/dashboard';
      const target = redirectParam ? getSafeRedirectTarget(redirectParam, downloadParam) : defaultTarget;
      navigate(target, { replace: true });
    } catch (err) {
      setError(err?.message || 'Sign in failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page-container">
      <div className="auth-card">
        <div className="auth-top-nav">
          <Link to={redirectParam && redirectParam.startsWith('/') ? redirectParam : '/dashboard'} className="auth-back-link">
            <ArrowLeft size={14} />
            <span>{redirectParam ? 'Back to Report' : 'Back to Dashboard'}</span>
          </Link>
        </div>

        <div className="auth-header">
          <div className="auth-icon-badge">
            <LogIn size={22} />
          </div>
          <h1 className="auth-title">Sign In to SME360 AI</h1>
          <p className="auth-subtitle">
            {downloadParam
              ? 'Sign in to immediately download your PDF or Word business plan report.'
              : 'Access your account to export bank-ready business plan reports.'}
          </p>
        </div>

        {downloadParam && (
          <div className="auth-context-notice">
            <ShieldCheck size={16} style={{ flexShrink: 0 }} />
            <span>
              After signing in, you will be returned straight to your report so your download can proceed.
            </span>
          </div>
        )}

        {error && (
          <div className="auth-error-banner" role="alert">
            <AlertCircle size={16} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <div className="auth-field-group">
            <label htmlFor="login-email" className="auth-label">
              Email Address
            </label>
            <div className="auth-input-wrap">
              <Mail size={16} className="auth-input-icon" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@business.lk"
                className="auth-input"
                required
              />
            </div>
          </div>

          <div className="auth-field-group">
            <label htmlFor="login-password" className="auth-label">
              Password
            </label>
            <div className="auth-input-wrap">
              <Lock size={16} className="auth-input-icon" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="auth-input auth-input-with-toggle"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="auth-password-toggle"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="auth-submit-btn"
          >
            {submitting ? (
              <>
                <Loader2 size={17} className="spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <LogIn size={17} />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        <div className="auth-footer-switch">
          <span>Don&apos;t have an account yet?</span>
          <Link to={registerQuery} className="auth-switch-link">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
}
