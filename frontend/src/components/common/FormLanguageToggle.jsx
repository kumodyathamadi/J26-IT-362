import React from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

/**
 * FormLanguageToggle
 * Bilingual English / Sinhala (EN | සිංහල) toggle for intake forms.
 * Strictly switches UI labels/descriptions only; never modifies backend payload values.
 */
export default function FormLanguageToggle() {
  const { lang, setLang } = useLanguage();
  const isSinhala = lang === 'si';

  return (
    <div
      className="form-lang-toggle-group"
      role="group"
      aria-label="Form language selector"
      title="Switch form language between English and Sinhala"
    >
      <span className="form-lang-icon" aria-hidden="true">
        <Languages size={14} />
      </span>
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={!isSinhala}
        className={`form-lang-btn ${!isSinhala ? 'active' : ''}`}
      >
        English
      </button>
      <button
        type="button"
        onClick={() => setLang('si')}
        aria-pressed={isSinhala}
        className={`form-lang-btn ${isSinhala ? 'active' : ''}`}
      >
        සිංහල
      </button>
    </div>
  );
}
