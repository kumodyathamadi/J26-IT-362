import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  UserPlus,
  User,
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

export default function RegisterPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register, isAuthenticated } = useAuth();
  const toast = useToast();

  const redirectParam = searchParams.get('redirect') || '';
  const downloadParam = searchParams.get('download') || '';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(getSafeRedirectTarget(redirectParam, downloadParam), { replace: true });
    }
  }, [isAuthenticated, navigate, redirectParam, downloadParam]);

  const loginQuery = (() => {
    const params = new URLSearchParams();
    if (redirectParam) params.set('redirect', redirectParam);
    if (downloadParam) params.set('download', downloadParam);
    const qs = params.toString();
    return qs ? `/login?${qs}` : '/login';
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter them.');
      return;
    }

    setSubmitting(true);
    try {
      const createdUser = await register({
        full_name: cleanName,
        email: cleanEmail,
        password,
      });
      if (toast?.success) {
        toast.success(`Account created! Welcome, ${createdUser.full_name || createdUser.email}.`);
      }
      navigate(getSafeRedirectTarget(redirectParam, downloadParam), { replace: true });
    } catch (err) {
      setError(err?.message || 'Registration failed. Please try again.');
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
          <div className="auth-icon-badge register">
            <UserPlus size={22} />
          </div>
          <h1 className="auth-title">Create Your SME360 AI Account</h1>
          <p className="auth-subtitle">
            {downloadParam
              ? 'Register for free to download your official PDF & Word business plan reports.'
              : 'Sign up once to export bank-ready PDF & Word business plan documents anytime.'}
          </p>
        </div>

        {downloadParam && (
          <div className="auth-context-notice">
            <ShieldCheck size={16} style={{ flexShrink: 0 }} />
            <span>
              Once registered, you will be signed in and taken straight back to download your report.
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
            <label htmlFor="register-fullname" className="auth-label">
              Full Name
            </label>
            <div className="auth-input-wrap">
              <User size={16} className="auth-input-icon" />
              <input
                id="register-fullname"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Kasun Perera"
                className="auth-input"
                required
              />
            </div>
          </div>

          <div className="auth-field-group">
            <label htmlFor="register-email" className="auth-label">
              Email Address
            </label>
            <div className="auth-input-wrap">
              <Mail size={16} className="auth-input-icon" />
              <input
                id="register-email"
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
            <label htmlFor="register-password" className="auth-label">
              Password
            </label>
            <div className="auth-input-wrap">
              <Lock size={16} className="auth-input-icon" />
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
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

          <div className="auth-field-group">
            <label htmlFor="register-confirm-password" className="auth-label">
              Confirm Password
            </label>
            <div className="auth-input-wrap">
              <Lock size={16} className="auth-input-icon" />
              <input
                id="register-confirm-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="auth-input"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="auth-submit-btn register"
          >
            {submitting ? (
              <>
                <Loader2 size={17} className="spin" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <UserPlus size={17} />
                <span>Create Account &amp; Continue</span>
              </>
            )}
          </button>
        </form>

        <div className="auth-footer-switch">
          <span>Already have an account?</span>
          <Link to={loginQuery} className="auth-switch-link">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
