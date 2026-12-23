import React, { useState, useEffect, useRef } from 'react';
import {
  Check,
  RotateCcw,
  Eye,
  EyeOff,
  Wifi,
  WifiOff,
  LogOut,
  Send,
  Vote,
  AlertTriangle,
  Sparkles,
  Trophy,
  Palette,
  ArrowLeft,
} from 'lucide-react';
import {
  ClientNetwork,
  generatePlayerId,
  saveSession,
  loadSession,
  clearSession,
} from '../net/roomClient';
import { MARKER_COLORS, LOBBY_URL } from '../game/constants';
import { t } from '../i18n/translations';
import LangToggle from './LangToggle';
import DrawingCanvas from './DrawingCanvas';

export default function PlayerView({
  lang,
  onLangChange,
  initialRoomCode = '',
  initialPid = '',
  initialName = '',
  initialColor = '',
  fromLobby = false,
  onBackHome,
}) {
  const saved = useRef(loadSession()).current;

  const [roomCode, setRoomCode] = useState(
    (initialRoomCode || saved?.roomCode || '').toUpperCase()
  );
  const [name, setName] = useState(initialName || saved?.name || '');
  const [color, setColor] = useState(
    initialColor ||
      saved?.color ||
      MARKER_COLORS[Math.floor(Math.random() * MARKER_COLORS.length)]
  );
  const [playerId] = useState(
    () => initialPid || saved?.playerId || generatePlayerId()
  );

  const [joined, setJoined] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | connecting | connected | reconnecting | not_found | kicked
  const [gameState, setGameState] = useState(null);

  const [roleHidden, setRoleHidden] = useState(false);
  const [draftStroke, setDraftStroke] = useState(null);
  const [guessText, setGuessText] = useState('');

  const netRef = useRef(null);
  const langRef = useRef(lang);
  langRef.current = lang;

  const nameRef = useRef(name);
  nameRef.current = name;

  const colorRef = useRef(color);
  colorRef.current = color;

  const connectToRoom = (codeToJoin, playerName, playerColor, waitForHost = false) => {
    const cleanCode = codeToJoin.toUpperCase().trim();
    const cleanName = playerName.trim();
    if (!cleanCode || !cleanName) return;

    if (netRef.current) {
      netRef.current.destroy();
      netRef.current = null;
    }

    saveSession({
      roomCode: cleanCode,
      playerId,
      name: cleanName,
      color: playerColor,
    });

    setJoined(true);
    setStatus('connecting');

    netRef.current = new ClientNetwork({
      roomCode: cleanCode,
      playerId,
      name: cleanName,
      color: playerColor,
      waitForHost,
      onStatusChange: (nextStatus) => setStatus(nextStatus),
      onState: (nextState) => {
        setGameState(nextState);
      },
      onKicked: () => {
        setStatus('kicked');
        setGameState(null);
      },
      onReturnLobby: (msg) => {
        if (window.location.search.includes('embed=1') || window.parent !== window) {
          window.parent.postMessage({ type: 'HARIZ_RETURN_LOBBY' }, '*');
          return;
        }
        const base = msg?.lobbyUrl || LOBBY_URL;
        const targetRoom = msg?.roomCode || cleanCode;
        const myColor = colorRef.current || playerColor;
        const myName = nameRef.current || cleanName;
        const url = `${base}/?room=${encodeURIComponent(targetRoom)}&pid=${encodeURIComponent(
          playerId
        )}&name=${encodeURIComponent(myName)}&color=${encodeURIComponent(
          myColor
        )}&lang=${encodeURIComponent(langRef.current)}`;
        window.location.href = url;
      },
    });
  };

  // Auto-join immediately when arriving from lobby with URL params
  useEffect(() => {
    if (fromLobby && initialRoomCode && initialName) {
      connectToRoom(initialRoomCode, initialName, initialColor || color, true);
    }
    return () => {
      if (netRef.current) {
        netRef.current.destroy();
        netRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Clear local draft & guess when turn or round changes
  const roundNum = gameState?.roundNumber;
  const turnIdx = gameState?.round?.currentTurnIndex;
  const phase = gameState?.phase;

  useEffect(() => {
    setDraftStroke(null);
  }, [roundNum, turnIdx, phase]);

  useEffect(() => {
    setGuessText('');
    setRoleHidden(false);
  }, [roundNum]);

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    connectToRoom(roomCode, name, color, false);
  };

  const handleLeave = () => {
    if (netRef.current) {
      netRef.current.destroy();
      netRef.current = null;
    }
    clearSession();
    setJoined(false);
    setGameState(null);
    setStatus('idle');
  };

  const handleConfirmStroke = () => {
    if (!draftStroke || !netRef.current) return;
    netRef.current.sendAction('SUBMIT_STROKE', { points: draftStroke });
    setDraftStroke(null);
  };

  const handleVote = (suspectId) => {
    if (!netRef.current) return;
    netRef.current.sendAction('VOTE', { suspectId });
  };

  const handleSubmitGuess = (e) => {
    e.preventDefault();
    if (!guessText.trim() || !netRef.current) return;
    netRef.current.sendAction('SUBMIT_GUESS', { guess: guessText.trim() });
  };

  // --- JOIN FORM ---
  if (!joined) {
    return (
      <div className="phone-shell">
        <header className="phone-topbar">
          <button type="button" className="icon-btn" onClick={onBackHome}>
            <ArrowLeft size={18} />
            <span>{t(lang, 'backHome')}</span>
          </button>
          <LangToggle lang={lang} onChange={onLangChange} compact />
        </header>

        <main className="phone-join-card">
          <div className="phone-join-header">
            <div className="brand-badge">
              <Palette size={26} />
            </div>
            <h1>{t(lang, 'appTitle')}</h1>
            <p className="muted">{t(lang, 'joinPhoneDesc')}</p>
          </div>

          <form onSubmit={handleJoinSubmit} className="join-form">
            <label className="field">
              <span>{t(lang, 'roomCode')}</span>
              <input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase().slice(0, 6))}
                placeholder={t(lang, 'roomCodePlaceholder')}
                autoCapitalize="characters"
                autoCorrect="off"
                required
                className="input-code"
              />
            </label>

            <label className="field">
              <span>{t(lang, 'yourName')}</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value.slice(0, 18))}
                placeholder={t(lang, 'namePlaceholder')}
                required
              />
            </label>

            <div className="field">
              <span>{t(lang, 'pickColor')}</span>
              <div className="color-picker">
                {MARKER_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`color-swatch ${color === c ? 'is-selected' : ''}`}
                    style={{ backgroundColor: c }}
                    onClick={() => setColor(c)}
                    aria-label={c}
                  >
                    {color === c && <Check size={16} color="#fff" strokeWidth={3} />}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn--primary btn--lg btn--block"
              disabled={!roomCode.trim() || !name.trim()}
            >
              {t(lang, 'joinRoom')}
            </button>
          </form>
        </main>
      </div>
    );
  }

  // --- CONNECTION / ERROR STATES ---
  if (status === 'kicked') {
    return (
      <div className="phone-shell phone-shell--center">
        <div className="status-card">
          <AlertTriangle size={40} className="text-danger" />
          <h2>{t(lang, 'kickedMsg')}</h2>
          <button type="button" className="btn btn--primary" onClick={handleLeave}>
            {t(lang, 'backHome')}
          </button>
        </div>
      </div>
    );
  }

  if (status === 'not_found') {
    return (
      <div className="phone-shell phone-shell--center">
        <div className="status-card">
          <WifiOff size={40} className="text-warning" />
          <h2>{t(lang, 'roomNotFound')}</h2>
          <div className="status-card__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => netRef.current?.reconnect()}
            >
              {t(lang, 'retry')}
            </button>
            <button type="button" className="btn btn--ghost" onClick={handleLeave}>
              {t(lang, 'leaveRoom')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!gameState) {
    return (
      <div className="phone-shell phone-shell--center">
        <div className="status-card">
          <div className="spinner" />
          <h2>{t(lang, 'joining')}</h2>
          <p className="muted">
            {t(lang, 'roomCode')}: <strong>{roomCode}</strong>
          </p>
        </div>
      </div>
    );
  }

  const me = gameState.me || { id: playerId, name, color, score: 0 };
  const myColor = me.color || color;
  const round = gameState.round;
  const activeDrawer = round?.activeDrawerId
    ? gameState.players.find((p) => p.id === round.activeDrawerId)
    : null;
  const fakeArtist = round?.fakeArtistId
    ? gameState.players.find((p) => p.id === round.fakeArtistId)
    : null;

  const categoryLabel = round?.category
    ? `${round.category.icon} ${round.category[lang] || round.category.en}`
    : '';

  return (
    <div className="phone-shell">
      {/* Compact Phone Header */}
      <header className="phone-topbar">
        <div className="phone-identity">
          <span className="marker-dot" style={{ backgroundColor: myColor }} />
          <span className="phone-identity__name">{me.name}</span>
          <span className="score-pill">{me.score} {t(lang, 'pts')}</span>
        </div>

        <div className="phone-topbar__right">
          <span
            className={`conn-dot ${status === 'connected' ? 'is-online' : 'is-warn'}`}
            title={status === 'connected' ? t(lang, 'connected') : t(lang, 'reconnecting')}
          >
            {status === 'connected' ? <Wifi size={14} /> : <WifiOff size={14} />}
          </span>
          <LangToggle lang={lang} onChange={onLangChange} compact />
          {!fromLobby && (
            <button
              type="button"
              className="icon-btn icon-btn--only"
              onClick={handleLeave}
              title={t(lang, 'leaveRoom')}
            >
              <LogOut size={16} />
            </button>
          )}
        </div>
      </header>

      {/* PHASE: LOBBY */}
      {gameState.phase === 'lobby' && (
        <main className="phone-content phone-content--center">
          <div className="phone-lobby-card">
            <div
              className="marker-preview"
              style={{
                backgroundColor: myColor,
                boxShadow: `0 0 32px ${myColor}55`,
              }}
            >
              <Palette size={32} color="#fff" />
            </div>
            <h2>{t(lang, 'readyInLobby')}</h2>
            <p className="muted">{t(lang, 'waitingForHostStart')}</p>
            <div className="room-pill">
              <span>{t(lang, 'roomCode')}</span>
              <strong>{gameState.roomCode}</strong>
            </div>
          </div>
        </main>
      )}

      {/* PHASE: DRAWING */}
      {gameState.phase === 'drawing' && round && (
        <main className="phone-content phone-drawing">
          {/* Role & Secret Word Card (tap to hide/show) */}
          <button
            type="button"
            className={`role-card ${round.isFake ? 'role-card--fake' : 'role-card--real'} ${
              roleHidden ? 'is-hidden' : ''
            }`}
            onClick={() => setRoleHidden((prev) => !prev)}
          >
            <div className="role-card__top">
              <span className="category-chip">{categoryLabel}</span>
              <span className="role-card__toggle">
                {roleHidden ? <Eye size={15} /> : <EyeOff size={15} />}
                {roleHidden ? t(lang, 'tapToReveal') : t(lang, 'tapToHide')}
              </span>
            </div>

            {roleHidden ? (
              <div className="role-card__masked">{t(lang, 'roleHidden')}</div>
            ) : round.isFake ? (
              <div className="role-card__body">
                <div className="role-card__fake-title">{t(lang, 'youAreFakeTitle')}</div>
                <p className="role-card__sub">{t(lang, 'youAreFakeSub')}</p>
              </div>
            ) : (
              <div className="role-card__body">
                <div className="role-card__word-label">{t(lang, 'secretWordLabel')}</div>
                <div className="role-card__word">
                  {round.secretWord?.[lang] || round.secretWord?.en}
                </div>
              </div>
            )}
          </button>

          {/* Turn Banner */}
          <div
            className={`turn-banner ${round.isMyTurn ? 'turn-banner--mine' : ''}`}
            style={
              round.isMyTurn
                ? { borderColor: myColor, backgroundColor: `${myColor}22` }
                : undefined
            }
          >
            {round.isMyTurn ? (
              <>
                <Sparkles size={18} style={{ color: myColor }} />
                <span>{t(lang, 'yourTurnDraw')}</span>
              </>
            ) : (
              <>
                <span
                  className="marker-dot"
                  style={{ backgroundColor: activeDrawer?.color || '#94A3B8' }}
                />
                <span>{t(lang, 'waitForTurn', { name: activeDrawer?.name || '...' })}</span>
              </>
            )}
          </div>

          {/* Shared Live Drawing Canvas */}
          <div className="phone-canvas-wrap">
            <DrawingCanvas
              strokes={round.strokes || []}
              draftStroke={draftStroke}
              activeColor={myColor}
              interactive={round.isMyTurn}
              onStrokeComplete={(pts) => setDraftStroke(pts)}
              strokeWidth={11}
            />
          </div>

          {/* Drawing Action Footer */}
          {round.isMyTurn && (
            <div className="draw-actions">
              {draftStroke ? (
                <>
                  <button
                    type="button"
                    className="btn btn--ghost btn--lg"
                    onClick={() => setDraftStroke(null)}
                  >
                    <RotateCcw size={18} />
                    {t(lang, 'redrawStroke')}
                  </button>
                  <button
                    type="button"
                    className="btn btn--primary btn--lg"
                    style={{ backgroundColor: myColor }}
                    onClick={handleConfirmStroke}
                  >
                    <Check size={18} />
                    {t(lang, 'confirmStroke')}
                  </button>
                </>
              ) : (
                <p className="draw-hint">{t(lang, 'drawHint')}</p>
              )}
            </div>
          )}
        </main>
      )}

      {/* PHASE: VOTING */}
      {gameState.phase === 'voting' && round && (
        <main className="phone-content">
          <div className="phone-section-head">
            <Vote size={22} className="text-accent" />
            <h2>{t(lang, 'votePhaseTitle')}</h2>
          </div>

          <div className="phone-mini-canvas">
            <DrawingCanvas strokes={round.strokes || []} strokeWidth={10} />
          </div>

          {round.myVote ? (
            <div className="vote-locked-card">
              <Check size={32} className="text-success" />
              <h3>{t(lang, 'voteSubmitted')}</h3>
              <p className="muted">{t(lang, 'waitingForVotes')}</p>
              <div className="vote-progress-pill">
                {t(lang, 'votesCast', {
                  done: round.votesCastCount,
                  total: round.totalVoters,
                })}
              </div>
            </div>
          ) : (
            <>
              <p className="muted center-text">{t(lang, 'voteInstruction')}</p>
              <div className="vote-grid">
                {round.turnOrder
                  .filter((id) => id !== me.id)
                  .map((id) => {
                    const p = gameState.players.find((pl) => pl.id === id);
                    if (!p) return null;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className="vote-card"
                        onClick={() => handleVote(p.id)}
                      >
                        <span
                          className="marker-dot marker-dot--lg"
                          style={{ backgroundColor: p.color }}
                        />
                        <span className="vote-card__name">{p.name}</span>
                      </button>
                    );
                  })}
              </div>
            </>
          )}
        </main>
      )}

      {/* PHASE: LAST CHANCE */}
      {gameState.phase === 'last_chance' && round && (
        <main className="phone-content phone-content--center">
          {round.isFake ? (
            <div className="last-chance-card">
              <span className="category-chip">{categoryLabel}</span>
              <h2 className="text-danger">{t(lang, 'lastChancePhoneTitle')}</h2>
              <p className="muted">{t(lang, 'lastChancePhoneSub')}</p>

              {round.fakeGuess ? (
                <div className="guess-sent-box">
                  <div className="guess-sent-box__val">“{round.fakeGuess}”</div>
                  <p className="muted">{t(lang, 'guessSubmittedWaiting')}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmitGuess} className="guess-form">
                  <input
                    type="text"
                    value={guessText}
                    onChange={(e) => setGuessText(e.target.value.slice(0, 60))}
                    placeholder={t(lang, 'guessPlaceholder')}
                    autoFocus
                    required
                  />
                  <button
                    type="submit"
                    className="btn btn--primary btn--lg btn--block"
                    disabled={!guessText.trim()}
                  >
                    <Send size={18} />
                    {t(lang, 'submitGuess')}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="status-card">
              <AlertTriangle size={36} className="text-warning" />
              <h2>{t(lang, 'caughtTitle')}</h2>
              <p className="muted">
                {t(lang, 'lastChancePrompt', { name: fakeArtist?.name || '...' })}
              </p>
              <p className="muted">{t(lang, 'phoneWatchTv')}</p>
            </div>
          )}
        </main>
      )}

      {/* PHASE: ROUND RESULT */}
      {gameState.phase === 'round_result' && round && (
        <main className="phone-content phone-content--center">
          <div className="result-phone-card">
            <span className="category-chip">{categoryLabel}</span>
            <div className="result-word-box">
              <div className="muted">{t(lang, 'secretWordWas')}</div>
              <div className="result-word-box__text">
                {round.secretWord?.[lang] || round.secretWord?.en}
              </div>
            </div>

            {fakeArtist && (
              <div className="fake-reveal-pill">
                <span className="badge badge--fake">{t(lang, 'fakeBadge')}</span>
                <span
                  className="marker-dot"
                  style={{ backgroundColor: fakeArtist.color }}
                />
                <strong>{fakeArtist.name}</strong>
              </div>
            )}

            {round.pointsAwarded?.[me.id] > 0 && (
              <div className="delta-banner">
                +{round.pointsAwarded[me.id]} {t(lang, 'pts')}!
              </div>
            )}

            <p className="muted">{t(lang, 'phoneScore', { score: me.score })}</p>
            <p className="muted small-text">{t(lang, 'phoneWatchTv')}</p>
          </div>
        </main>
      )}

      {/* PHASE: GAME OVER */}
      {gameState.phase === 'game_over' && (
        <main className="phone-content phone-content--center">
          <div className="result-phone-card">
            <Trophy size={44} className="text-gold" />
            <h2>{t(lang, 'gameOverTitle')}</h2>
            <p className="phone-final-score">
              {t(lang, 'phoneScore', { score: me.score })}
            </p>
            <p className="muted">{t(lang, 'phoneWatchTv')}</p>
          </div>
        </main>
      )}
    </div>
  );
}
