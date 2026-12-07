import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Lock, LogIn, UserPlus, X, FileCheck2 } from 'lucide-react';

export default function DownloadAuthModal({
  isOpen,
  format = 'pdf',
  returnPath = '/dashboard',
  onClose
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const formatKey = format === 'docx' ? 'docx' : 'pdf';
  const formatLabel = formatKey === 'docx' ? 'Word (.docx)' : 'PDF';

  const query = new URLSearchParams();
  if (returnPath) query.set('redirect', returnPath);
  query.set('download', formatKey);
  const qs = query.toString();

  return (
    <div
      className="download-auth-modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-auth-modal-title"
    >
      <div
        className="download-auth-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="download-auth-modal-close"
          aria-label="Close download authentication prompt"
        >
          <X size={18} />
        </button>

        <div className="download-auth-modal-icon-wrap">
          <Lock size={24} />
        </div>

        <h2 id="download-auth-modal-title" className="download-auth-modal-title">
          Sign In or Register to Download Report
        </h2>

        <p className="download-auth-modal-desc">
          You can freely review all feasibility analysis, strategy rankings, scenarios, and business plan sections without an account. To download your official <strong>{formatLabel} Business Plan</strong> report, please sign in or create an account.
        </p>

        <div className="download-auth-modal-perks">
          <FileCheck2 size={15} style={{ flexShrink: 0 }} />
          <span>Once signed in, your {formatLabel} report download starts automatically.</span>
        </div>

        <div className="download-auth-modal-actions">
          <Link
            to={`/login?${qs}`}
            className="download-auth-btn primary"
          >
            <LogIn size={16} />
            <span>Sign In</span>
          </Link>

          <Link
            to={`/register?${qs}`}
            className="download-auth-btn secondary"
          >
            <UserPlus size={16} />
            <span>Sign Up / Register</span>
          </Link>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="download-auth-dismiss-btn"
        >
          Continue Viewing Plan
        </button>
      </div>
    </div>
  );
}
