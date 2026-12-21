import React, { useState, useMemo } from 'react';
import { Monitor, Smartphone, Palette } from 'lucide-react';
import { getInitialLang, saveLang, t } from './i18n/translations';
import LangToggle from './components/LangToggle';
import HostView from './components/HostView';
import PlayerView from './components/PlayerView';

function parseUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const host = params.get('host') === '1' || params.get('host') === 'true';
  const room = (params.get('room') || '').toUpperCase().trim();
  const pid = params.get('pid') || '';
  const name = params.get('name') || '';
  const color = params.get('color') || '';
  const fromLobby = params.get('from') === 'lobby';
  return { host, room, pid, name, color, fromLobby };
}

export default function App() {
  const url = useMemo(() => parseUrlParams(), []);
  const [lang, setLang] = useState(() => getInitialLang());

  const [mode, setMode] = useState(() => {
    if (url.host) return 'host';
    if (url.room) return 'player';
    return 'landing';
  });

  const handleLangChange = (nextLang) => {
    setLang(nextLang);
    saveLang(nextLang);
  };

  if (mode === 'host') {
    return (
      <HostView
        lang={lang}
        onLangChange={handleLangChange}
        initialRoomCode={url.room}
        fromLobby={url.fromLobby}
      />
    );
  }

  if (mode === 'player') {
    return (
      <PlayerView
        lang={lang}
        onLangChange={handleLangChange}
        initialRoomCode={url.room}
        initialPid={url.pid}
        initialName={url.name}
        initialColor={url.color}
        fromLobby={url.fromLobby}
        onBackHome={() => setMode('landing')}
      />
    );
  }

  return (
    <div className="landing-shell">
      <header className="landing-header">
        <div className="brand-inline">
          <span className="brand-inline__icon">
            <Palette size={20} />
          </span>
          <span className="brand-inline__title">{t(lang, 'appTitle')}</span>
        </div>
        <LangToggle lang={lang} onChange={handleLangChange} />
      </header>

      <main className="landing-main">
        <div className="landing-hero">
          <div className="hero-strokes" aria-hidden="true">
            <span style={{ background: '#E11D48' }} />
            <span style={{ background: '#2563EB' }} />
            <span style={{ background: '#059669' }} />
            <span style={{ background: '#EA580C' }} />
            <span style={{ background: '#7C3AED' }} />
          </div>
          <h1>{t(lang, 'appTitle')}</h1>
          <p className="landing-subtitle">{t(lang, 'appSubtitle')}</p>
        </div>

        <div className="landing-cards">
          <button
            type="button"
            className="mode-card mode-card--host"
            onClick={() => setMode('host')}
          >
            <div className="mode-card__icon">
              <Monitor size={32} />
            </div>
            <h2>{t(lang, 'hostTv')}</h2>
            <p>{t(lang, 'hostTvDesc')}</p>
          </button>

          <button
            type="button"
            className="mode-card mode-card--player"
            onClick={() => setMode('player')}
          >
            <div className="mode-card__icon">
              <Smartphone size={32} />
            </div>
            <h2>{t(lang, 'joinPhone')}</h2>
            <p>{t(lang, 'joinPhoneDesc')}</p>
          </button>
        </div>
      </main>
    </div>
  );
}
