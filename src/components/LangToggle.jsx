import React from 'react';

export default function LangToggle({ lang, onChange, compact = false }) {
  return (
    <div
      className={`lang-toggle ${compact ? 'lang-toggle--compact' : ''}`}
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        className={`lang-toggle__btn ${lang === 'en' ? 'is-active' : ''}`}
        onClick={() => onChange('en')}
      >
        EN
      </button>
      <button
        type="button"
        className={`lang-toggle__btn ${lang === 'fr' ? 'is-active' : ''}`}
        onClick={() => onChange('fr')}
      >
        FR
      </button>
    </div>
  );
}
