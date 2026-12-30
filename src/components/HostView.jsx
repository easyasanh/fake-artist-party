import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import QRCode from 'qrcode';
import {
  Play,
  SkipForward,
  CheckCircle2,
  XCircle,
  Trophy,
  Users,
  Settings,
  ArrowLeft,
  RotateCcw,
  Trash2,
  Sparkles,
  Vote,
  AlertTriangle,
  Check,
  Palette,
} from 'lucide-react';
import {
  HostNetwork,
  generateRoomCode,
  readLobbyLaunch,
  clearLobbyLaunch,
} from '../net/roomHost';
import {
  createInitialGameState,
  upsertPlayer,
  markPlayerDisconnected,
  removePlayer,
  startNewRound,
  getActiveDrawerId,
  submitStroke,
  skipCurrentTurn,
  castVote,
  finalizeVoting,
  submitFakeGuess,
  judgeFakeGuess,
  advanceAfterRoundResult,
  resetToLobby,
  buildPlayerView,
} from '../game/engine';
import {
  STROKE_OPTIONS,
  ROUND_OPTIONS,
  MIN_PLAYERS,
  LOBBY_URL,
  sanitizeMarkerColor,
} from '../game/constants';
import { CATEGORIES, CATEGORY_MAP } from '../data/prompts';
import { t } from '../i18n/translations';
import LangToggle from './LangToggle';
import DrawingCanvas from './DrawingCanvas';

export default function HostView({
  lang,
  onLangChange,
  initialRoomCode = '',
  fromLobby = false,
  isEmbedded = false,
}) {
  const [roomCode] = useState(() =>
    initialRoomCode ? initialRoomCode.toUpperCase().trim() : generateRoomCode()
  );
  const [gameState, setGameState] = useState(() => createInitialGameState(roomCode));
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [returningToLobby, setReturningToLobby] = useState(false);
  const [hoveredPlayerId, setHoveredPlayerId] = useState(null);

  const netRef = useRef(null);
  const stateRef = useRef(gameState);
  stateRef.current = gameState;

  const matchCounterRef = useRef(1);
  const awardedMatchRef = useRef(null);

  const broadcastAll = useCallback((nextState) => {
    const net = netRef.current;
    if (!net) return;
    for (const p of nextState.players) {
      net.sendToPlayer(p.id, {
        type: 'STATE',
        state: buildPlayerView(nextState, p.id),
      });
    }
  }, []);

  // Pure state updater - broadcasting runs cleanly in useEffect below (React 19 safe)
  const updateState = useCallback((updater) => {
    setGameState((prev) => (typeof updater === 'function' ? updater(prev) : updater));
  }, []);

  useEffect(() => {
    broadcastAll(gameState);
  }, [gameState, broadcastAll]);

  // Clear stroke hover highlight when phase changes
  useEffect(() => {
    setHoveredPlayerId(null);
  }, [gameState.phase, gameState.roundNumber]);

  // Trophy Board Wiring: emit ranked [3, 2, 1] trophy entries once per completed match
  useEffect(() => {
    if (gameState.phase !== 'game_over') return;
    const matchId = `fakeartist-${roomCode}-${matchCounterRef.current}`;
    if (awardedMatchRef.current === matchId) return;
    awardedMatchRef.current = matchId;

    const ranked = [...gameState.players]
      .filter((p) => (p.score || 0) > 0)
      .sort((a, b) => b.score - a.score);
    const trophyPts = [3, 2, 1];
    const topScore = ranked[0]?.score ?? 0;
    const entries = ranked.slice(0, 3).map((p, idx) => ({
      name: p.name,
      color: sanitizeMarkerColor(p.color),
      points: trophyPts[idx] || 1,
      win: p.score === topScore && topScore > 0,
    }));

    if (entries.length > 0 && window.self !== window.top) {
      window.parent.postMessage({ type: 'HARIZ_AWARD_POINTS', matchId, entries }, '*');
    }
  }, [gameState.phase, gameState.players, roomCode]);

  // Initialize HostNetwork and read lobby launch settings if applicable
  useEffect(() => {
    let active = true;

    if (fromLobby || initialRoomCode) {
      readLobbyLaunch(roomCode).then((launch) => {
        if (!active || !launch) return;
        const incoming = launch.settings || launch;
        if (!incoming || typeof incoming !== 'object') return;
        updateState((prev) => ({
          ...prev,
          settings: {
            strokesPerPlayer:
              Number(incoming.strokesPerPlayer) === 3
                ? 3
                : prev.settings.strokesPerPlayer,
            rounds: [3, 5, 8].includes(Number(incoming.rounds))
              ? Number(incoming.rounds)
              : prev.settings.rounds,
            category:
              incoming.category && CATEGORY_MAP[incoming.category]
                ? incoming.category
                : prev.settings.category,
          },
        }));
      });
    }

    const net = new HostNetwork({
      roomCode,
      onPlayerMessage: (playerId, msg) => {
        if (!active) return;
        if (msg.type === 'JOIN') {
          updateState((prev) =>
            upsertPlayer(prev, {
              playerId,
              name: msg.name,
              color: msg.color,
            })
          );
        } else if (msg.type === 'ACTION') {
          const { action, payload = {} } = msg;
          if (action === 'SUBMIT_STROKE') {
            updateState((prev) => submitStroke(prev, playerId, payload.points));
          } else if (action === 'VOTE') {
            updateState((prev) => castVote(prev, playerId, payload.suspectId));
          } else if (action === 'SUBMIT_GUESS') {
            updateState((prev) => submitFakeGuess(prev, playerId, payload.guess));
          }
        }
      },
      onPlayerDisconnect: (playerId) => {
        if (!active) return;
        updateState((prev) => markPlayerDisconnected(prev, playerId));
      },
    });

    netRef.current = net;

    return () => {
      active = false;
      net.destroy();
      netRef.current = null;
    };
  }, [roomCode, fromLobby, initialRoomCode, updateState]);

  // Generate QR code whenever roomCode or lang changes (skip when embedded)
  const joinUrl = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(
    roomCode
  )}&lang=${encodeURIComponent(lang)}`;

  useEffect(() => {
    if (isEmbedded) return;
    QRCode.toDataURL(joinUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#111312', light: '#F4EBD9' },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, [joinUrl, isEmbedded]);

  const handleBackToLobby = async () => {
    if (returningToLobby) return;
    setReturningToLobby(true);
    const net = netRef.current;
    const currentPlayers = stateRef.current.players || [];

    await clearLobbyLaunch(roomCode);

    if (net) {
      await Promise.all(
        currentPlayers.map((p) =>
          net.sendToPlayerAsync(p.id, {
            type: 'RETURN_LOBBY',
            lobbyUrl: LOBBY_URL,
            roomCode,
          })
        )
      );
    }

    if (window.self !== window.top) {
      window.parent.postMessage({ type: 'HARIZ_RETURN_LOBBY' }, '*');
      return;
    }
    setTimeout(() => {
      window.location.href = `${LOBBY_URL}/?host=1&room=${encodeURIComponent(
        roomCode
      )}&lang=${encodeURIComponent(lang)}`;
    }, 250);
  };

  const handleKick = (playerId) => {
    netRef.current?.kickPlayer(playerId);
    updateState((prev) => removePlayer(prev, playerId));
  };

  const updateSetting = (key, value) => {
    updateState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [key]: value,
      },
    }));
  };

  const autoStartedRef = useRef(false);
  const expectedPlayers = useMemo(() => {
    if (typeof window === 'undefined') return 0;
    return Number(new URLSearchParams(window.location.search).get('expected')) || 0;
  }, []);

  useEffect(() => {
    if (!isEmbedded || autoStartedRef.current || gameState.phase !== 'lobby') return undefined;
    const minNeeded = Math.max(MIN_PLAYERS, expectedPlayers);
    if (gameState.players.length < minNeeded) return undefined;
    const timer = setTimeout(() => {
      if (autoStartedRef.current || stateRef.current.phase !== 'lobby') return;
      autoStartedRef.current = true;
      updateState((prev) => startNewRound(prev));
    }, 900);
    return () => clearTimeout(timer);
  }, [isEmbedded, expectedPlayers, gameState.phase, gameState.players.length, updateState]);

  const handlePlayAgain = () => {
    matchCounterRef.current += 1;
    updateState((prev) => resetToLobby(prev));
  };

  const { phase, players, settings, currentRound, roundNumber, roundHistory } = gameState;
  const activeDrawerId = currentRound ? getActiveDrawerId(currentRound) : null;
  const activeDrawer = activeDrawerId
    ? players.find((p) => p.id === activeDrawerId)
    : null;
  const fakeArtist = currentRound?.fakeArtistId
    ? players.find((p) => p.id === currentRound.fakeArtistId)
    : null;

  const catInfo = currentRound?.prompt
    ? CATEGORY_MAP[currentRound.prompt.category] || CATEGORY_MAP.all
    : null;
  const categoryLabel = catInfo ? `${catInfo.icon} ${catInfo[lang] || catInfo.en}` : '';

  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const canStart = players.length >= MIN_PLAYERS;

  const totalTurns = currentRound
    ? currentRound.turnOrder.length * currentRound.strokesPerPlayer
    : 0;
  const currentPass = currentRound
    ? Math.min(
        currentRound.strokesPerPlayer,
        Math.floor(currentRound.currentTurnIndex / Math.max(1, currentRound.turnOrder.length)) + 1
      )
    : 1;

  const showTopbar = !isEmbedded || (phase !== 'lobby' && phase !== 'game_over');

  // Build vote pairs for round_result ("Who voted for whom")
  const voteEntries =
    phase === 'round_result' && currentRound?.votes
      ? Object.entries(currentRound.votes)
          .map(([voterId, suspectId]) => ({
            voter: players.find((p) => p.id === voterId),
            suspect: players.find((p) => p.id === suspectId),
          }))
          .filter((item) => item.voter && item.suspect)
      : [];

  return (
    <div className={`host-shell ${isEmbedded ? 'host-shell--embedded' : ''}`}>
      {/* Persistent Top Bar (compact round/category strip when embedded) */}
      {showTopbar && (
        <header className="host-topbar">
          <div className="host-topbar__left">
            {!isEmbedded && (
              <div className="brand-inline">
                <span className="brand-inline__icon">
                  <Palette size={20} />
                </span>
                <span className="brand-inline__title">{t(lang, 'appTitle')}</span>
              </div>
            )}

            {!isEmbedded && (
              <div className="room-badge">
                <span className="room-badge__label">{t(lang, 'roomCode')}</span>
                <strong className="room-badge__code">{roomCode}</strong>
              </div>
            )}

            {phase !== 'lobby' && phase !== 'game_over' && (
              <div className="round-badge">
                {t(lang, 'roundOf', { current: roundNumber, total: settings.rounds })}
              </div>
            )}

            {catInfo && phase !== 'lobby' && phase !== 'game_over' && (
              <div className="category-chip category-chip--lg">{categoryLabel}</div>
            )}
          </div>

          {!isEmbedded && (
            <div className="host-topbar__right">
              <LangToggle lang={lang} onChange={onLangChange} />
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={handleBackToLobby}
                disabled={returningToLobby}
              >
                <ArrowLeft size={16} />
                {t(lang, 'backToLobby')}
              </button>
            </div>
          )}
        </header>
      )}

      {/* PHASE: LOBBY */}
      {phase === 'lobby' && (
        <main
          className={`host-lobby ${isEmbedded ? 'host-lobby--embedded' : ''}`}
          style={isEmbedded ? { gridTemplateColumns: '1fr', maxWidth: 680, margin: '0 auto', width: '100%' } : undefined}
        >
          {/* Left Column: QR Join + Settings (standalone only; Lobby already sets these when embedded) */}
          {!isEmbedded && (
          <section className="host-lobby__left">
            {!isEmbedded && (
              <div className="panel qr-panel">
                <div className="qr-box">
                  {qrDataUrl ? (
                    <img src={qrDataUrl} alt="QR Code" className="qr-img" />
                  ) : (
                    <div className="qr-placeholder" />
                  )}
                </div>
                <div className="qr-info">
                  <div className="eyebrow">{t(lang, 'scanToJoin')}</div>
                  <div className="big-code">{roomCode}</div>
                  <div className="join-url">{window.location.host}</div>
                </div>
              </div>
            )}

            <div className="panel settings-panel">
              <div className="panel-title">
                <Settings size={18} />
                <h3>{t(lang, 'settings')}</h3>
              </div>

              <div className="setting-row">
                <span className="setting-label">{t(lang, 'strokesPerPlayer')}</span>
                <div className="segmented">
                  {STROKE_OPTIONS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`segmented__btn ${
                        settings.strokesPerPlayer === n ? 'is-active' : ''
                      }`}
                      onClick={() => updateSetting('strokesPerPlayer', n)}
                    >
                      {t(lang, 'strokesUnit', { n })}
                    </button>
                  ))}
                </div>
              </div>

              <div className="setting-row">
                <span className="setting-label">{t(lang, 'rounds')}</span>
                <div className="segmented">
                  {ROUND_OPTIONS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`segmented__btn ${
                        settings.rounds === n ? 'is-active' : ''
                      }`}
                      onClick={() => updateSetting('rounds', n)}
                    >
                      {t(lang, 'roundsUnit', { n })}
                    </button>
                  ))}
                </div>
              </div>

              <div className="setting-row setting-row--stack">
                <span className="setting-label">{t(lang, 'category')}</span>
                <div className="category-grid">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className={`cat-pill ${
                        settings.category === cat.id ? 'is-active' : ''
                      }`}
                      onClick={() => updateSetting('category', cat.id)}
                    >
                      <span>{cat.icon}</span>
                      <span>{cat[lang] || cat.en}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
          )}

          {/* Right Column: Players + Start */}
          <section className="host-lobby__right panel">
            <div className="panel-title panel-title--between">
              <div className="panel-title">
                <Users size={18} />
                <h3>
                  {t(lang, 'players')} ({players.length})
                </h3>
              </div>
              {!canStart && (
                <span className="hint-pill">
                  {t(lang, 'needMorePlayers', { min: MIN_PLAYERS })}
                </span>
              )}
            </div>

            {players.length === 0 ? (
              <div className="empty-roster">
                <Palette size={44} className="muted" />
                <p className="muted">{t(lang, 'waitingForPlayers')}</p>
              </div>
            ) : (
              <div className="roster-grid">
                {players.map((p) => (
                  <div
                    key={p.id}
                    className={`player-chip ${!p.connected ? 'is-offline' : ''}`}
                  >
                    <span
                      className="marker-dot marker-dot--lg"
                      style={{ backgroundColor: sanitizeMarkerColor(p.color) }}
                    />
                    <span className="player-chip__name">{p.name}</span>
                    {!p.connected && (
                      <span className="offline-tag">{t(lang, 'offline')}</span>
                    )}
                    <button
                      type="button"
                      className="kick-btn"
                      onClick={() => handleKick(p.id)}
                      title={t(lang, 'kick')}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="lobby-footer">
              <button
                type="button"
                className="btn btn--primary btn--xl btn--block"
                disabled={!canStart}
                onClick={() => updateState((prev) => startNewRound(prev))}
              >
                <Play size={22} />
                {t(lang, 'startGame')}
              </button>
            </div>
          </section>
        </main>
      )}

      {/* PHASE: DRAWING */}
      {phase === 'drawing' && currentRound && (
        <main className="host-stage">
          <div className="host-stage__canvas">
            <DrawingCanvas
              strokes={currentRound.strokes}
              strokeWidth={10}
              highlightLatest
            />
          </div>

          <aside className="host-stage__sidebar">
            {/* Active Drawer Spotlight */}
            <div className="panel spotlight-card">
              <div className="eyebrow">{t(lang, 'nowDrawing')}</div>
              <div className="spotlight-player">
                <span
                  className="marker-dot marker-dot--xl"
                  style={{
                    backgroundColor: sanitizeMarkerColor(activeDrawer?.color || '#2563EB'),
                  }}
                />
                <span className="spotlight-player__name">
                  {activeDrawer?.name || '...'}
                </span>
              </div>
              <div className="spotlight-meta">
                <span>
                  {t(lang, 'passOf', {
                    current: currentPass,
                    total: currentRound.strokesPerPlayer,
                  })}
                </span>
                <span>
                  {t(lang, 'strokesDrawn', {
                    done: currentRound.currentTurnIndex,
                    total: totalTurns,
                  })}
                </span>
              </div>
              <button
                type="button"
                className="btn btn--ghost btn--sm btn--block"
                onClick={() => updateState((prev) => skipCurrentTurn(prev))}
              >
                <SkipForward size={15} />
                {t(lang, 'skipTurn')}
              </button>
            </div>

            {/* Turn Order Queue */}
            <div className="panel queue-card">
              <div className="eyebrow">{t(lang, 'turnQueue')}</div>
              <div className="queue-list">
                {currentRound.turnOrder.map((id) => {
                  const p = players.find((pl) => pl.id === id);
                  if (!p) return null;
                  const safeColor = sanitizeMarkerColor(p.color);
                  const isCurrent = id === activeDrawerId;
                  const strokesByPlayer = currentRound.strokes.filter(
                    (s) => s.playerId === id
                  ).length;
                  return (
                    <div
                      key={id}
                      className={`queue-item ${isCurrent ? 'is-active' : ''}`}
                    >
                      <span
                        className="marker-dot"
                        style={{ backgroundColor: safeColor }}
                      />
                      <span className="queue-item__name">{p.name}</span>
                      <div className="stroke-pips">
                        {Array.from({ length: currentRound.strokesPerPlayer }).map(
                          (_, i) => (
                            <span
                              key={i}
                              className={`stroke-pip ${
                                i < strokesByPlayer ? 'is-filled' : ''
                              }`}
                              style={
                                i < strokesByPlayer
                                  ? { backgroundColor: safeColor }
                                  : undefined
                              }
                            />
                          )
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        </main>
      )}

      {/* PHASE: VOTING */}
      {phase === 'voting' && currentRound && (
        <main className="host-stage">
          <div className="host-stage__canvas">
            <DrawingCanvas
              strokes={currentRound.strokes}
              strokeWidth={10}
              highlightedPlayerId={hoveredPlayerId}
            />
          </div>

          <aside className="host-stage__sidebar">
            <div className="panel vote-panel">
              <div className="vote-panel__head">
                <div className="vote-panel__title-row">
                  <Vote size={22} className="text-accent" />
                  <h2>{t(lang, 'votePhaseTitle')}</h2>
                </div>
                <p className="muted small-text">{t(lang, 'votePhaseSub')}</p>
              </div>

              <div className="vote-progress-row">
                <div className="vote-progress-pill">
                  {t(lang, 'votesCast', {
                    done: Object.keys(currentRound.votes || {}).length,
                    total: currentRound.turnOrder.length,
                  })}
                </div>
                <span className="hover-hint">{t(lang, 'hoverStrokesHint')}</span>
              </div>

              <div className="queue-list">
                {currentRound.turnOrder.map((id) => {
                  const p = players.find((pl) => pl.id === id);
                  if (!p) return null;
                  const hasVoted = Boolean(currentRound.votes?.[id]);
                  const isHovered = hoveredPlayerId === id;
                  return (
                    <div
                      key={id}
                      className={`queue-item queue-item--hoverable ${
                        hasVoted ? 'is-voted' : ''
                      } ${isHovered ? 'is-hovered' : ''}`}
                      onMouseEnter={() => setHoveredPlayerId(id)}
                      onMouseLeave={() => setHoveredPlayerId(null)}
                    >
                      <span
                        className="marker-dot"
                        style={{ backgroundColor: sanitizeMarkerColor(p.color) }}
                      />
                      <span className="queue-item__name">{p.name}</span>
                      {hasVoted ? (
                        <Check size={18} className="text-success" />
                      ) : (
                        <span className="muted small-text">...</span>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                className="btn btn--primary btn--lg btn--block"
                onClick={() => updateState((prev) => finalizeVoting(prev))}
              >
                {t(lang, 'closeVoting')}
              </button>
            </div>
          </aside>
        </main>
      )}

      {/* PHASE: LAST CHANCE */}
      {phase === 'last_chance' && currentRound && (
        <main className="host-stage">
          <div className="host-stage__canvas">
            <DrawingCanvas strokes={currentRound.strokes} strokeWidth={10} />
          </div>

          <aside className="host-stage__sidebar">
            <div className="panel judge-panel">
              <div className="caught-banner">
                <AlertTriangle size={22} />
                <span>{t(lang, 'caughtTitle')}</span>
              </div>

              {fakeArtist && (
                <div className="fake-reveal-big">
                  <span
                    className="marker-dot marker-dot--xl"
                    style={{ backgroundColor: sanitizeMarkerColor(fakeArtist.color) }}
                  />
                  <div>
                    <div className="fake-reveal-big__name">{fakeArtist.name}</div>
                    <div className="muted small-text">
                      {t(lang, 'caughtSub', { name: fakeArtist.name })}
                    </div>
                  </div>
                </div>
              )}

              {!currentRound.fakeGuess ? (
                <div className="waiting-guess-box">
                  <div className="spinner" />
                  <p>
                    {t(lang, 'waitingForFakeGuess', {
                      name: fakeArtist?.name || '...',
                    })}
                  </p>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => updateState((prev) => judgeFakeGuess(prev, false))}
                  >
                    {t(lang, 'skipGuessWrong')}
                  </button>
                </div>
              ) : (
                <div className="judge-box">
                  <div className="guess-display">
                    <div className="muted small-text">
                      {t(lang, 'fakeArtistGuessed', {
                        name: fakeArtist?.name || '...',
                      })}
                    </div>
                    <div className="guess-display__val">“{currentRound.fakeGuess}”</div>
                  </div>

                  <div className="secret-reveal-box">
                    <div className="muted small-text">{t(lang, 'secretWordWas')}</div>
                    <div className="secret-reveal-box__word">
                      {currentRound.prompt[lang] || currentRound.prompt.en}
                    </div>
                    {currentRound.prompt.en !== currentRound.prompt.fr && (
                      <div className="muted small-text">
                        {lang === 'en'
                          ? `FR: ${currentRound.prompt.fr}`
                          : `EN: ${currentRound.prompt.en}`}
                      </div>
                    )}
                  </div>

                  <div className="judge-actions">
                    <p className="muted small-text center-text">{t(lang, 'judgePrompt')}</p>
                    <button
                      type="button"
                      className="btn btn--success btn--lg btn--block"
                      onClick={() => updateState((prev) => judgeFakeGuess(prev, true))}
                    >
                      <CheckCircle2 size={20} />
                      {t(lang, 'closeEnough')}
                    </button>
                    <button
                      type="button"
                      className="btn btn--danger btn--lg btn--block"
                      onClick={() => updateState((prev) => judgeFakeGuess(prev, false))}
                    >
                      <XCircle size={20} />
                      {t(lang, 'wrongGuess')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </aside>
        </main>
      )}

      {/* PHASE: ROUND RESULT */}
      {phase === 'round_result' && currentRound && (
        <main className="host-stage">
          <div className="host-stage__canvas">
            <DrawingCanvas
              strokes={currentRound.strokes}
              strokeWidth={10}
              highlightedPlayerId={hoveredPlayerId}
            />
          </div>

          <aside className="host-stage__sidebar">
            <div className="panel result-panel">
              <div
                className={`outcome-banner outcome-banner--${
                  currentRound.outcome === 'real_won' ? 'real' : 'fake'
                }`}
              >
                <Sparkles size={18} />
                <div>
                  <h3>
                    {currentRound.outcome === 'escaped'
                      ? t(lang, 'escapedTitle')
                      : currentRound.outcome === 'fake_guessed'
                      ? t(lang, 'fakeWonGuessTitle')
                      : t(lang, 'realWonTitle')}
                  </h3>
                  <p>
                    {currentRound.outcome === 'escaped'
                      ? t(lang, 'escapedSub', { name: fakeArtist?.name || '...' })
                      : currentRound.outcome === 'fake_guessed'
                      ? t(lang, 'fakeWonGuessSub', { name: fakeArtist?.name || '...' })
                      : t(lang, 'realWonSub', { name: fakeArtist?.name || '...' })}
                  </p>
                </div>
              </div>

              {currentRound.wasTie && (
                <div className="tie-vote-banner">
                  <AlertTriangle size={15} />
                  <span>{t(lang, 'tieVoteBanner')}</span>
                </div>
              )}

              <div className="secret-reveal-box">
                <div className="secret-reveal-box__label">{t(lang, 'secretWordWas')}</div>
                <div className="secret-reveal-box__word">
                  {currentRound.prompt[lang] || currentRound.prompt.en}
                </div>
                {currentRound.prompt.en !== currentRound.prompt.fr && (
                  <div className="secret-reveal-box__alt">
                    {lang === 'en'
                      ? `FR: ${currentRound.prompt.fr}`
                      : `EN: ${currentRound.prompt.en}`}
                  </div>
                )}
              </div>

              <div className="scoreboard-compact">
                <div className="scoreboard-compact__head">
                  <span className="eyebrow">{t(lang, 'scoreboard')}</span>
                  <span className="hover-hint">{t(lang, 'hoverStrokesHint')}</span>
                </div>
                <div className="score-list">
                  {sortedPlayers.map((p) => {
                    const delta = currentRound.pointsAwarded?.[p.id] || 0;
                    const votes = currentRound.voteCounts?.[p.id] || 0;
                    const isFake = p.id === currentRound.fakeArtistId;
                    const isHovered = hoveredPlayerId === p.id;
                    return (
                      <div
                        key={p.id}
                        className={`score-row score-row--hoverable ${
                          isHovered ? 'is-hovered' : ''
                        }`}
                        onMouseEnter={() => setHoveredPlayerId(p.id)}
                        onMouseLeave={() => setHoveredPlayerId(null)}
                      >
                        <span
                          className="marker-dot"
                          style={{ backgroundColor: sanitizeMarkerColor(p.color) }}
                        />
                        <span className="score-row__name">
                          {p.name}
                          {isFake && (
                            <span className="badge badge--fake">{t(lang, 'fakeBadge')}</span>
                          )}
                        </span>
                        <span className="score-row__votes muted">
                          {votes > 0 ? t(lang, 'votesCount', { n: votes }) : ''}
                        </span>
                        <span className="score-row__pts">
                          {p.score} {t(lang, 'pts')}
                          {delta > 0 && <span className="delta-tag">+{delta}</span>}
                        </span>
                      </div>
                    );
                  })}

                  {voteEntries.length > 0 && (
                    <div className="vote-who-box">
                      <div className="eyebrow">{t(lang, 'whoVotedWhom')}</div>
                      <div className="vote-who-list">
                        {voteEntries.map(({ voter, suspect }) => (
                          <span key={voter.id} className="vote-who-chip">
                            <span
                              className="marker-dot marker-dot--sm"
                              style={{ backgroundColor: sanitizeMarkerColor(voter.color) }}
                            />
                            <strong>{voter.name}</strong>
                            <span className="vote-who-arrow">→</span>
                            <span
                              className="marker-dot marker-dot--sm"
                              style={{ backgroundColor: sanitizeMarkerColor(suspect.color) }}
                            />
                            <span>{suspect.name}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                className="btn btn--primary btn--lg btn--block result-next-btn"
                onClick={() => updateState((prev) => advanceAfterRoundResult(prev))}
              >
                {roundNumber >= settings.rounds
                  ? t(lang, 'finalResults')
                  : t(lang, 'nextRound')}
              </button>
            </div>
          </aside>
        </main>
      )}

      {/* PHASE: GAME OVER */}
      {phase === 'game_over' && (
        <main className="host-gameover">
          <section className="panel podium-panel">
            <div className="podium-head">
              <Trophy size={40} className="text-gold" />
              <h1>{t(lang, 'gameOverTitle')}</h1>
              {sortedPlayers.length > 0 &&
                (() => {
                  const topScore = sortedPlayers[0].score;
                  const winners = sortedPlayers.filter((p) => p.score === topScore);
                  return (
                    <div className="winner-callout">
                      <span className="eyebrow">
                        {winners.length > 1
                          ? t(lang, 'winnersLabel')
                          : t(lang, 'winnerLabel')}
                      </span>
                      <div className="winner-names">
                        {winners.map((w) => (
                          <span key={w.id} className="winner-pill">
                            <span
                              className="marker-dot marker-dot--lg"
                              style={{ backgroundColor: sanitizeMarkerColor(w.color) }}
                            />
                            {w.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })()}
            </div>

            <div className="score-list score-list--final">
              {sortedPlayers.map((p, idx) => (
                <div key={p.id} className="score-row">
                  <span className="rank-num">#{idx + 1}</span>
                  <span
                    className="marker-dot"
                    style={{ backgroundColor: sanitizeMarkerColor(p.color) }}
                  />
                  <span className="score-row__name">{p.name}</span>
                  <span className="score-row__pts">
                    {p.score} {t(lang, 'pts')}
                  </span>
                </div>
              ))}
            </div>

            <div className="gameover-actions">
              <button
                type="button"
                className="btn btn--primary btn--lg"
                onClick={handlePlayAgain}
              >
                <RotateCcw size={18} />
                {t(lang, 'playAgain')}
              </button>
              {!isEmbedded && (
                <button
                  type="button"
                  className="btn btn--ghost btn--lg"
                  onClick={handleBackToLobby}
                  disabled={returningToLobby}
                >
                  <ArrowLeft size={18} />
                  {t(lang, 'backToLobby')}
                </button>
              )}
            </div>
          </section>

          {roundHistory.length > 0 && (
            <section className="gallery-section">
              <h2 className="gallery-title">{t(lang, 'galleryTitle')}</h2>
              <div className="gallery-grid">
                {roundHistory.map((item) => (
                  <div key={item.roundNumber} className="gallery-card panel">
                    <DrawingCanvas strokes={item.strokes} strokeWidth={11} />
                    <div className="gallery-card__meta">
                      <strong>
                        #{item.roundNumber} · {item.prompt[lang] || item.prompt.en}
                      </strong>
                      <span className="muted small-text">
                        <span
                          className="marker-dot marker-dot--sm"
                          style={{
                            backgroundColor: sanitizeMarkerColor(item.fakeArtistColor),
                          }}
                        />{' '}
                        {t(lang, 'fakeBadge')}: {item.fakeArtistName}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      )}
    </div>
  );
}
