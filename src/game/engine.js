import { DEFAULT_SETTINGS, pickDistinctColor, sanitizeMarkerColor } from './constants';
import { pickRandomPrompt, CATEGORY_MAP } from '../data/prompts';

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createInitialGameState(roomCode, initialSettings = {}) {
  return {
    roomCode,
    phase: 'lobby', // lobby | drawing | voting | last_chance | round_result | game_over
    settings: {
      strokesPerPlayer:
        initialSettings.strokesPerPlayer === 3 ? 3 : DEFAULT_SETTINGS.strokesPerPlayer,
      rounds: [3, 5, 8].includes(Number(initialSettings.rounds))
        ? Number(initialSettings.rounds)
        : DEFAULT_SETTINGS.rounds,
      category:
        initialSettings.category && CATEGORY_MAP[initialSettings.category]
          ? initialSettings.category
          : DEFAULT_SETTINGS.category,
    },
    players: [], // { id, name, color, score, connected }
    roundNumber: 0,
    usedPromptIds: [],
    currentRound: null,
    roundHistory: [], // saved summaries for end-of-game gallery
  };
}

export function upsertPlayer(state, { playerId, name, color }) {
  const cleanName = String(name || 'Artist').trim().slice(0, 18) || 'Artist';
  const existing = state.players.find((p) => p.id === playerId);
  if (existing) {
    return {
      ...state,
      players: state.players.map((p) =>
        p.id === playerId
          ? {
              ...p,
              name: cleanName,
              color: sanitizeMarkerColor(p.color),
              connected: true,
            }
          : p
      ),
    };
  }

  // Only add brand new players in lobby (or allow late spectators? Keep lobby-only join for new players if mid-game, or add them for next round)
  const usedColors = state.players.map((p) => p.color);
  const assignedColor = pickDistinctColor(usedColors, color);
  return {
    ...state,
    players: [
      ...state.players,
      {
        id: playerId,
        name: cleanName,
        color: assignedColor,
        score: 0,
        connected: true,
      },
    ],
  };
}

export function markPlayerDisconnected(state, playerId) {
  return {
    ...state,
    players: state.players.map((p) =>
      p.id === playerId ? { ...p, connected: false } : p
    ),
  };
}

export function removePlayer(state, playerId) {
  return {
    ...state,
    players: state.players.filter((p) => p.id !== playerId),
  };
}

export function startNewRound(state) {
  const activePlayers = state.players.filter((p) => p.connected);
  const roster = activePlayers.length >= 3 ? activePlayers : state.players;
  if (roster.length < 3) return state;

  const nextRoundNumber = state.roundNumber + 1;
  const prompt = pickRandomPrompt(state.settings.category, state.usedPromptIds);
  const turnOrder = shuffle(roster.map((p) => p.id));

  // Pick a random Fake Artist (try to avoid picking the exact same person twice in a row if possible)
  const prevFakeId = state.currentRound?.fakeArtistId;
  let candidates = turnOrder;
  if (prevFakeId && turnOrder.length > 1) {
    candidates = turnOrder.filter((id) => id !== prevFakeId);
  }
  const fakeArtistId = candidates[Math.floor(Math.random() * candidates.length)];

  return {
    ...state,
    phase: 'drawing',
    roundNumber: nextRoundNumber,
    usedPromptIds: [...state.usedPromptIds, prompt.id],
    currentRound: {
      prompt,
      fakeArtistId,
      turnOrder,
      strokesPerPlayer: state.settings.strokesPerPlayer,
      currentTurnIndex: 0,
      strokes: [], // { id, playerId, color, points: [[x,y], ...] }
      votes: {}, // voterId -> suspectId
      voteCounts: {},
      fakeArtistCaught: false,
      fakeGuess: null,
      outcome: null, // 'escaped' | 'fake_guessed' | 'real_won'
      pointsAwarded: {}, // playerId -> delta
    },
  };
}

export function getActiveDrawerId(round) {
  if (!round || !round.turnOrder || round.turnOrder.length === 0) return null;
  const totalTurns = round.turnOrder.length * round.strokesPerPlayer;
  if (round.currentTurnIndex >= totalTurns) return null;
  return round.turnOrder[round.currentTurnIndex % round.turnOrder.length];
}

export function submitStroke(state, playerId, points) {
  if (state.phase !== 'drawing' || !state.currentRound) return state;
  const round = state.currentRound;
  const activeId = getActiveDrawerId(round);
  if (activeId !== playerId) return state;
  if (!Array.isArray(points) || points.length < 2) return state;

  const player = state.players.find((p) => p.id === playerId);
  const stroke = {
    id: `s-${round.strokes.length + 1}-${Date.now()}`,
    playerId,
    color: sanitizeMarkerColor(player?.color || '#2563EB'),
    points,
  };

  const nextTurnIndex = round.currentTurnIndex + 1;
  const totalTurns = round.turnOrder.length * round.strokesPerPlayer;
  const finishedDrawing = nextTurnIndex >= totalTurns;

  return {
    ...state,
    phase: finishedDrawing ? 'voting' : 'drawing',
    currentRound: {
      ...round,
      strokes: [...round.strokes, stroke],
      currentTurnIndex: nextTurnIndex,
    },
  };
}

export function skipCurrentTurn(state) {
  if (state.phase !== 'drawing' || !state.currentRound) return state;
  const round = state.currentRound;
  const nextTurnIndex = round.currentTurnIndex + 1;
  const totalTurns = round.turnOrder.length * round.strokesPerPlayer;
  const finishedDrawing = nextTurnIndex >= totalTurns;

  return {
    ...state,
    phase: finishedDrawing ? 'voting' : 'drawing',
    currentRound: {
      ...round,
      currentTurnIndex: nextTurnIndex,
    },
  };
}

export function castVote(state, voterId, suspectId) {
  if (state.phase !== 'voting' || !state.currentRound) return state;
  const round = state.currentRound;
  if (!round.turnOrder.includes(voterId)) return state;
  if (!round.turnOrder.includes(suspectId) || voterId === suspectId) return state;

  const nextVotes = {
    ...round.votes,
    [voterId]: suspectId,
  };

  const updatedState = {
    ...state,
    currentRound: {
      ...round,
      votes: nextVotes,
    },
  };

  // Auto-finalize voting when all active participants in the round have voted
  const connectedParticipants = round.turnOrder.filter((id) => {
    const p = state.players.find((pl) => pl.id === id);
    return p && p.connected;
  });
  const requiredVoters =
    connectedParticipants.length > 0 ? connectedParticipants : round.turnOrder;
  const allVoted = requiredVoters.every((id) => Boolean(nextVotes[id]));

  if (allVoted) {
    return finalizeVoting(updatedState);
  }
  return updatedState;
}

export function finalizeVoting(state) {
  if (state.phase !== 'voting' || !state.currentRound) return state;
  const round = state.currentRound;

  const voteCounts = {};
  for (const id of round.turnOrder) {
    voteCounts[id] = 0;
  }
  for (const suspectId of Object.values(round.votes)) {
    if (voteCounts[suspectId] !== undefined) {
      voteCounts[suspectId] += 1;
    }
  }

  const fakeVotes = voteCounts[round.fakeArtistId] || 0;
  let maxOtherVotes = 0;
  for (const [id, count] of Object.entries(voteCounts)) {
    if (id !== round.fakeArtistId && count > maxOtherVotes) {
      maxOtherVotes = count;
    }
  }

  // Strict plurality catches the Fake Artist
  const fakeArtistCaught = fakeVotes > 0 && fakeVotes > maxOtherVotes;
  const maxAnyVotes = Math.max(0, ...Object.values(voteCounts));
  const topVoteRecipients =
    maxAnyVotes > 0
      ? Object.values(voteCounts).filter((count) => count === maxAnyVotes).length
      : 0;
  const wasTie = !fakeArtistCaught && maxAnyVotes > 0 && topVoteRecipients > 1;

  if (fakeArtistCaught) {
    return {
      ...state,
      phase: 'last_chance',
      currentRound: {
        ...round,
        voteCounts,
        fakeArtistCaught: true,
        wasTie: false,
      },
    };
  }

  // Fake Artist escaped! Award +2 to Fake Artist
  const pointsAwarded = { [round.fakeArtistId]: 2 };
  const nextPlayers = state.players.map((p) =>
    p.id === round.fakeArtistId ? { ...p, score: p.score + 2 } : p
  );

  const completedRound = {
    ...round,
    voteCounts,
    fakeArtistCaught: false,
    wasTie,
    outcome: 'escaped',
    pointsAwarded,
  };

  return {
    ...state,
    phase: 'round_result',
    players: nextPlayers,
    currentRound: completedRound,
    roundHistory: [
      ...state.roundHistory,
      buildRoundSummary(state.roundNumber, completedRound, nextPlayers),
    ],
  };
}

export function submitFakeGuess(state, playerId, guessText) {
  if (state.phase !== 'last_chance' || !state.currentRound) return state;
  if (playerId !== state.currentRound.fakeArtistId) return state;
  const cleaned = String(guessText || '').trim().slice(0, 60);
  if (!cleaned) return state;

  return {
    ...state,
    currentRound: {
      ...state.currentRound,
      fakeGuess: cleaned,
    },
  };
}

export function judgeFakeGuess(state, isCorrect) {
  if (state.phase !== 'last_chance' || !state.currentRound) return state;
  const round = state.currentRound;
  const pointsAwarded = {};

  let nextPlayers;
  if (isCorrect) {
    pointsAwarded[round.fakeArtistId] = 2;
    nextPlayers = state.players.map((p) =>
      p.id === round.fakeArtistId ? { ...p, score: p.score + 2 } : p
    );
  } else {
    const realIds = new Set(round.turnOrder.filter((id) => id !== round.fakeArtistId));
    for (const id of realIds) {
      pointsAwarded[id] = 1;
    }
    nextPlayers = state.players.map((p) =>
      realIds.has(p.id) ? { ...p, score: p.score + 1 } : p
    );
  }

  const completedRound = {
    ...round,
    outcome: isCorrect ? 'fake_guessed' : 'real_won',
    pointsAwarded,
  };

  return {
    ...state,
    phase: 'round_result',
    players: nextPlayers,
    currentRound: completedRound,
    roundHistory: [
      ...state.roundHistory,
      buildRoundSummary(state.roundNumber, completedRound, nextPlayers),
    ],
  };
}

export function advanceAfterRoundResult(state) {
  if (state.phase !== 'round_result') return state;
  if (state.roundNumber >= state.settings.rounds) {
    return {
      ...state,
      phase: 'game_over',
    };
  }
  return startNewRound(state);
}

export function resetToLobby(state) {
  return {
    ...state,
    phase: 'lobby',
    roundNumber: 0,
    usedPromptIds: [],
    currentRound: null,
    roundHistory: [],
    players: state.players.map((p) => ({ ...p, score: 0 })),
  };
}

function buildRoundSummary(roundNumber, round, players) {
  const fakePlayer = players.find((p) => p.id === round.fakeArtistId);
  return {
    roundNumber,
    prompt: round.prompt,
    fakeArtistName: fakePlayer?.name || '???',
    fakeArtistColor: fakePlayer?.color || '#E11D48',
    outcome: round.outcome,
    strokes: round.strokes,
  };
}

// Builds a spoiler-free personalized view for a single player's phone
export function buildPlayerView(state, playerId) {
  const me = state.players.find((p) => p.id === playerId) || null;
  const round = state.currentRound;
  const isFake = Boolean(round && round.fakeArtistId === playerId);
  const activeDrawerId = round ? getActiveDrawerId(round) : null;

  const revealSecret =
    state.phase === 'round_result' ||
    state.phase === 'game_over' ||
    (state.phase === 'last_chance' && Boolean(round?.fakeGuess));

  const revealFakeArtist =
    state.phase === 'last_chance' ||
    state.phase === 'round_result' ||
    state.phase === 'game_over';

  const playersSummary = state.players.map((p) => ({
    id: p.id,
    name: p.name,
    color: p.color,
    score: p.score,
    connected: p.connected,
  }));

  let roundView = null;
  if (round) {
    const cat = CATEGORY_MAP[round.prompt.category] || CATEGORY_MAP.all;
    const isParticipant = round.turnOrder.includes(playerId);
    roundView = {
      category: {
        id: cat.id,
        icon: cat.icon,
        en: cat.en,
        fr: cat.fr,
      },
      // NEVER send the secret word to the Fake Artist (or late spectators) while drawing, voting, or before guess!
      secretWord:
        (isParticipant && !isFake) || revealSecret
          ? { en: round.prompt.en, fr: round.prompt.fr }
          : null,
      isFake: isParticipant && isFake,
      isParticipant,
      turnOrder: round.turnOrder,
      strokesPerPlayer: round.strokesPerPlayer,
      currentTurnIndex: round.currentTurnIndex,
      activeDrawerId,
      isMyTurn: state.phase === 'drawing' && activeDrawerId === playerId,
      strokes: round.strokes,
      myVote: round.votes?.[playerId] || null,
      votes: revealFakeArtist ? round.votes || {} : null,
      votesCastCount: Object.keys(round.votes || {}).length,
      totalVoters: round.turnOrder.length,
      fakeArtistId: revealFakeArtist ? round.fakeArtistId : null,
      voteCounts: revealFakeArtist ? round.voteCounts : null,
      wasTie: revealFakeArtist ? Boolean(round.wasTie) : false,
      fakeGuess: round.fakeGuess || null,
      outcome: round.outcome || null,
      pointsAwarded: round.pointsAwarded || {},
    };
  }

  return {
    roomCode: state.roomCode,
    phase: state.phase,
    roundNumber: state.roundNumber,
    totalRounds: state.settings.rounds,
    me,
    players: playersSummary,
    round: roundView,
  };
}
