import { Fragment, useEffect, useState } from 'react';
import './DotsAndBoxesGame.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const BURST_CLUSTERS = [
  { x: '18%', y: '26%', delay: '0s' },
  { x: '82%', y: '24%', delay: '0.18s' },
  { x: '50%', y: '18%', delay: '0.35s' },
  { x: '26%', y: '62%', delay: '0.52s' },
  { x: '76%', y: '60%', delay: '0.68s' },
];

const SPARK_COLORS = ['#e50914', '#f59e0b', '#10b981', '#3b82f6', '#ec4899', '#fbbf24'];

const SPARK_VECTORS = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  const dist = 68 + (i % 3) * 26;
  return {
    tx: `${Math.round(Math.cos(angle) * dist)}px`,
    ty: `${Math.round(Math.sin(angle) * dist)}px`,
    rot: `${Math.round((angle * 180) / Math.PI)}deg`,
    color: SPARK_COLORS[i % SPARK_COLORS.length],
  };
});

function getDotsPlayerId() {
  const key = 'ld_dots_player_id';
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = `d_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
    sessionStorage.setItem(key, id);
  }
  return id;
}

function createEmptyGrid(size = 4) {
  return {
    hLines: Array((size + 1) * size).fill(false),
    vLines: Array(size * (size + 1)).fill(false),
    boxes: Array(size * size).fill(''),
  };
}

function countBoxEdges(hLines, vLines, size, r, c) {
  let count = 0;
  if (hLines[r * size + c]) count += 1;
  if (hLines[(r + 1) * size + c]) count += 1;
  if (vLines[r * (size + 1) + c]) count += 1;
  if (vLines[r * (size + 1) + (c + 1)]) count += 1;
  return count;
}

function getAdjacentBoxes(orientation, index, size) {
  const adj = [];
  if (orientation === 'h') {
    const r = Math.floor(index / size);
    const c = index % size;
    if (r > 0) adj.push([r - 1, c]);
    if (r < size) adj.push([r, c]);
  } else {
    const r = Math.floor(index / (size + 1));
    const c = index % (size + 1);
    if (c > 0) adj.push([r, c - 1]);
    if (c < size) adj.push([r, c]);
  }
  return adj;
}

function pickDotsAiMove(hLines, vLines, size) {
  const candidates = [];
  hLines.forEach((drawn, index) => {
    if (!drawn) candidates.push({ orientation: 'h', index });
  });
  vLines.forEach((drawn, index) => {
    if (!drawn) candidates.push({ orientation: 'v', index });
  });
  if (candidates.length === 0) return null;

  const scoringMoves = [];
  const safeMoves = [];

  for (const move of candidates) {
    const adj = getAdjacentBoxes(move.orientation, move.index, size);
    const edgeCounts = adj.map(([r, c]) => countBoxEdges(hLines, vLines, size, r, c));
    if (edgeCounts.some((cnt) => cnt === 3)) {
      scoringMoves.push(move);
    } else if (edgeCounts.every((cnt) => cnt < 2)) {
      safeMoves.push(move);
    }
  }

  if (scoringMoves.length > 0) {
    return scoringMoves[Math.floor(Math.random() * scoringMoves.length)];
  }
  if (safeMoves.length > 0) {
    return safeMoves[Math.floor(Math.random() * safeMoves.length)];
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export default function DotsAndBoxesGame({
  labels,
  user = null,
  token = '',
  initialMode = null,
  allowedModes = ['cpu', 'local', 'online'],
}) {
  const [gameMode, setGameMode] = useState(initialMode); // null | 'cpu' | 'local' | 'online'
  const [gridSize, setGridSize] = useState(4);
  const [localState, setLocalState] = useState(() => createEmptyGrid(4));
  const [localTurn, setLocalTurn] = useState('P1');

  const [playerId] = useState(getDotsPlayerId);
  const [joinCode, setJoinCode] = useState('');
  const [onlineMatch, setOnlineMatch] = useState(null);
  const [onlineError, setOnlineError] = useState('');
  const [onlineBusy, setOnlineBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  const isOnline = gameMode === 'online';
  const isCpu = gameMode === 'cpu';
  const activeSize = isOnline && onlineMatch ? Number(onlineMatch.size) || 4 : gridSize;
  const hLines = isOnline && onlineMatch ? onlineMatch.hLines : localState.hLines;
  const vLines = isOnline && onlineMatch ? onlineMatch.vLines : localState.vLines;
  const boxes = isOnline && onlineMatch ? onlineMatch.boxes : localState.boxes;

  const p1Score = boxes.filter((b) => b === 'P1').length;
  const p2Score = boxes.filter((b) => b === 'P2').length;
  const totalBoxes = activeSize * activeSize;
  const localFinished = p1Score + p2Score >= totalBoxes;
  const localWinner = localFinished
    ? p1Score > p2Score
      ? 'P1'
      : p2Score > p1Score
        ? 'P2'
        : 'draw'
    : '';

  const myKey = onlineMatch
    ? onlineMatch.player1Id === playerId
      ? 'P1'
      : onlineMatch.player2Id === playerId
        ? 'P2'
        : null
    : null;

  const currentTurn = isOnline && onlineMatch ? onlineMatch.turn : localTurn;
  const winner = isOnline && onlineMatch ? onlineMatch.winner : localWinner;
  const isFinished = isOnline && onlineMatch ? onlineMatch.status === 'finished' : localFinished;

  useEffect(() => {
    if (isFinished && winner && winner !== 'draw') {
      setShowCelebration(true);
    } else {
      setShowCelebration(false);
    }
  }, [isFinished, winner]);

  useEffect(() => {
    if (!isOnline || !onlineMatch?.roomCode) return undefined;
    const shouldPoll =
      onlineMatch.status === 'waiting' ||
      (onlineMatch.status === 'playing' && onlineMatch.turn !== myKey) ||
      onlineMatch.status === 'finished';

    if (!shouldPoll) return undefined;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/games/dots/${encodeURIComponent(onlineMatch.roomCode)}`);
        const json = await res.json();
        if (res.ok && json.match) {
          setOnlineMatch(json.match);
        }
      } catch {
        // ignore transient poll errors
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isOnline, onlineMatch?.roomCode, onlineMatch?.status, onlineMatch?.turn, myKey]);

  useEffect(() => {
    if (!isCpu || localFinished || localTurn !== 'P2') return undefined;
    const timer = setTimeout(() => {
      const move = pickDotsAiMove(localState.hLines, localState.vLines, gridSize);
      if (!move) return;
      const nextH = [...localState.hLines];
      const nextV = [...localState.vLines];
      if (move.orientation === 'h') nextH[move.index] = true;
      else nextV[move.index] = true;

      const nextBoxes = [...localState.boxes];
      let completed = 0;
      for (let r = 0; r < gridSize; r += 1) {
        for (let c = 0; c < gridSize; c += 1) {
          const boxIdx = r * gridSize + c;
          if (nextBoxes[boxIdx]) continue;
          const top = nextH[r * gridSize + c];
          const bottom = nextH[(r + 1) * gridSize + c];
          const left = nextV[r * (gridSize + 1) + c];
          const right = nextV[r * (gridSize + 1) + (c + 1)];
          if (top && bottom && left && right) {
            nextBoxes[boxIdx] = 'P2';
            completed += 1;
          }
        }
      }

      setLocalState({ hLines: nextH, vLines: nextV, boxes: nextBoxes });
      if (completed === 0) {
        setLocalTurn('P1');
      }
    }, 420);
    return () => clearTimeout(timer);
  }, [isCpu, localFinished, localTurn, localState, gridSize]);

  const handleLocalReset = (nextSize = gridSize) => {
    setGridSize(nextSize);
    setLocalState(createEmptyGrid(nextSize));
    setLocalTurn('P1');
  };

  const handleLocalMove = (orientation, index) => {
    if (localFinished) return;
    if (isCpu && localTurn !== 'P1') return;
    const target = orientation === 'h' ? localState.hLines : localState.vLines;
    if (target[index]) return;

    const nextH = [...localState.hLines];
    const nextV = [...localState.vLines];
    if (orientation === 'h') nextH[index] = true;
    else nextV[index] = true;

    const nextBoxes = [...localState.boxes];
    let completed = 0;
    for (let r = 0; r < gridSize; r += 1) {
      for (let c = 0; c < gridSize; c += 1) {
        const boxIdx = r * gridSize + c;
        if (nextBoxes[boxIdx]) continue;
        const top = nextH[r * gridSize + c];
        const bottom = nextH[(r + 1) * gridSize + c];
        const left = nextV[r * (gridSize + 1) + c];
        const right = nextV[r * (gridSize + 1) + (c + 1)];
        if (top && bottom && left && right) {
          nextBoxes[boxIdx] = localTurn;
          completed += 1;
        }
      }
    }

    setLocalState({ hLines: nextH, vLines: nextV, boxes: nextBoxes });
    if (completed === 0) {
      setLocalTurn((prev) => (prev === 'P1' ? 'P2' : 'P1'));
    }
  };

  const handleCreateRoom = async () => {
    setOnlineBusy(true);
    setOnlineError('');
    try {
      const res = await fetch(`${API_BASE}/api/games/dots/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          playerId,
          playerName: user?.name || labels.player1,
          size: gridSize,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not create room');
      setOnlineMatch(json.match);
    } catch (err) {
      setOnlineError(err.message);
    } finally {
      setOnlineBusy(false);
    }
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (!code) return;
    setOnlineBusy(true);
    setOnlineError('');
    try {
      const res = await fetch(`${API_BASE}/api/games/dots/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          roomCode: code,
          playerId,
          playerName: user?.name || labels.player2,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not join room');
      setOnlineMatch(json.match);
    } catch (err) {
      setOnlineError(err.message);
    } finally {
      setOnlineBusy(false);
    }
  };

  const handleOnlineMove = async (orientation, index) => {
    if (!onlineMatch || onlineMatch.status !== 'playing') return;
    if (onlineMatch.turn !== myKey) return;
    const target = orientation === 'h' ? onlineMatch.hLines : onlineMatch.vLines;
    if (target[index] || onlineBusy) return;

    setOnlineBusy(true);
    setOnlineError('');
    try {
      const res = await fetch(
        `${API_BASE}/api/games/dots/${encodeURIComponent(onlineMatch.roomCode)}/move`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ playerId, orientation, index }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Move failed');
      setOnlineMatch(json.match);
    } catch (err) {
      setOnlineError(err.message);
    } finally {
      setOnlineBusy(false);
    }
  };

  const handleOnlineRematch = async () => {
    if (!onlineMatch) return;
    setOnlineBusy(true);
    setOnlineError('');
    try {
      const res = await fetch(
        `${API_BASE}/api/games/dots/${encodeURIComponent(onlineMatch.roomCode)}/rematch`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ playerId }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not restart');
      setOnlineMatch(json.match);
    } catch (err) {
      setOnlineError(err.message);
    } finally {
      setOnlineBusy(false);
    }
  };

  const handleCopyCode = async () => {
    if (!onlineMatch?.roomCode) return;
    try {
      await navigator.clipboard.writeText(onlineMatch.roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const canPlayMove = isOnline
    ? Boolean(onlineMatch && onlineMatch.status === 'playing' && onlineMatch.turn === myKey)
    : isCpu
      ? !localFinished && localTurn === 'P1'
      : !localFinished;

  const p1Label = isOnline && onlineMatch
    ? onlineMatch.player1Name || labels.player1
    : isCpu
      ? user?.name || labels.youLabel
      : labels.player1;
  const p2Label = isOnline && onlineMatch
    ? onlineMatch.player2Name || labels.player2
    : isCpu
      ? labels.computer
      : labels.player2;

  const renderModeScreen = () => (
    <div className="ld-game-panel ld-dots-panel">
      <h3 className="ld-game-title">{labels.title}</h3>
      <p className="ld-game-sub">{labels.chooseModeSub}</p>

      <div className="ld-dots-mode-grid">
        {allowedModes.includes('cpu') && (
          <button
            type="button"
            className="ld-dots-mode-card"
            onClick={() => {
              setGameMode('cpu');
              handleLocalReset(gridSize);
            }}
          >
            <strong>{labels.singlePlay}</strong>
            <span>{labels.singlePlayDesc}</span>
          </button>
        )}

        {allowedModes.includes('local') && (
          <button
            type="button"
            className="ld-dots-mode-card"
            onClick={() => {
              setGameMode('local');
              handleLocalReset(gridSize);
            }}
          >
            <strong>{labels.duoLocal}</strong>
            <span>{labels.duoLocalDesc}</span>
          </button>
        )}

        {allowedModes.includes('online') && (
          <button
            type="button"
            className="ld-dots-mode-card is-online"
            onClick={() => {
              setGameMode('online');
              setOnlineMatch(null);
              setOnlineError('');
            }}
          >
            <strong>{labels.duoOnline}</strong>
            <span>{labels.duoOnlineDesc}</span>
          </button>
        )}
      </div>
    </div>
  );

  if (!gameMode) {
    return renderModeScreen();
  }

  return (
    <div className="ld-game-panel ld-dots-panel">
      <div className="ld-dots-topbar">
        <div>
          <h3 className="ld-game-title">{labels.title}</h3>
          <p className="ld-game-sub">{labels.ruleHint}</p>
        </div>
        {allowedModes.length > 1 && (
          <button
            type="button"
            className="ld-game-pill"
            onClick={() => {
              setGameMode(null);
              setOnlineMatch(null);
              setOnlineError('');
            }}
          >
            {labels.changeMode}
          </button>
        )}
      </div>

      {isOnline && !onlineMatch ? (
        <div className="ld-dots-lobby">
          <div className="ld-dots-size-row">
            <span>{labels.boardSize}:</span>
            {[3, 4, 5].map((sz) => (
              <button
                key={sz}
                type="button"
                className={`ld-game-pill ${gridSize === sz ? 'is-active' : ''}`}
                onClick={() => setGridSize(sz)}
              >
                {sz}×{sz}
              </button>
            ))}
          </div>

          <div className="ld-dots-lobby-actions">
            <button
              type="button"
              className="ld-game-btn"
              disabled={onlineBusy}
              onClick={handleCreateRoom}
            >
              {labels.createRoom}
            </button>

            <form className="ld-dots-join-form" onSubmit={handleJoinRoom}>
              <input
                type="text"
                className="ld-dots-code-input"
                maxLength={6}
                placeholder={labels.joinCodePlaceholder}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              />
              <button type="submit" className="ld-game-btn" disabled={onlineBusy || !joinCode.trim()}>
                {labels.joinRoom}
              </button>
            </form>
          </div>

          {onlineError && <p className="ld-dots-error">{onlineError}</p>}
        </div>
      ) : (
        <>
          {isOnline && onlineMatch && (
            <div className="ld-dots-room-bar">
              <div className="ld-dots-room-code-wrap">
                <span>{labels.roomCodeLabel}</span>
                <strong>{onlineMatch.roomCode}</strong>
              </div>
              <div className="ld-dots-room-actions">
                <button type="button" className="ld-game-pill" onClick={handleCopyCode}>
                  {copied ? labels.copied : labels.copyCode}
                </button>
                <button
                  type="button"
                  className="ld-game-pill"
                  onClick={() => {
                    setOnlineMatch(null);
                    setOnlineError('');
                  }}
                >
                  {labels.leaveRoom}
                </button>
              </div>
            </div>
          )}

          {!isOnline && (
            <div className="ld-dots-size-row">
              <span>{labels.boardSize}:</span>
              {[3, 4, 5].map((sz) => (
                <button
                  key={sz}
                  type="button"
                  className={`ld-game-pill ${gridSize === sz ? 'is-active' : ''}`}
                  onClick={() => handleLocalReset(sz)}
                >
                  {sz}×{sz}
                </button>
              ))}
            </div>
          )}

          <div className="ld-dots-scoreboard">
            <div
              className={`ld-dots-score-card is-p1 ${!isFinished && currentTurn === 'P1' ? 'is-turn' : ''} ${
                isFinished && winner === 'P1' ? 'is-winner' : ''
              }`}
            >
              <span className="ld-dots-player-badge">P1</span>
              <div className="ld-dots-player-info">
                <strong>{p1Label}</strong>
                {isOnline && myKey === 'P1' && <small>{labels.youTag}</small>}
              </div>
              <span className="ld-dots-score-num">{p1Score}</span>
            </div>

            <div className="ld-dots-status-pill">
              {isOnline && onlineMatch?.status === 'waiting' ? (
                <span>{labels.waitingOpponent}</span>
              ) : isFinished ? (
                <strong>
                  {winner === 'draw'
                    ? labels.draw
                    : `${labels.winner} ${winner === 'P1' ? p1Label : p2Label}`}
                </strong>
              ) : isOnline ? (
                <span>{currentTurn === myKey ? labels.yourTurn : labels.opponentTurn}</span>
              ) : (
                <span>
                  {labels.turn} <strong>{currentTurn === 'P1' ? p1Label : p2Label}</strong>
                </span>
              )}
            </div>

            <div
              className={`ld-dots-score-card is-p2 ${!isFinished && currentTurn === 'P2' ? 'is-turn' : ''} ${
                isFinished && winner === 'P2' ? 'is-winner' : ''
              }`}
            >
              <span className="ld-dots-player-badge">P2</span>
              <div className="ld-dots-player-info">
                <strong>{p2Label}</strong>
                {isOnline && myKey === 'P2' && <small>{labels.youTag}</small>}
              </div>
              <span className="ld-dots-score-num">{p2Score}</span>
            </div>
          </div>

          <div className="ld-dots-board-wrap">
            {showCelebration && (
              <div className="ld-dots-celebration" aria-hidden="true">
                {BURST_CLUSTERS.map((cluster, cIdx) => (
                  <div
                    key={cIdx}
                    className="ld-dots-burst"
                    style={{
                      left: cluster.x,
                      top: cluster.y,
                      '--burst-delay': cluster.delay,
                    }}
                  >
                    {SPARK_VECTORS.map((spark, sIdx) => (
                      <span
                        key={sIdx}
                        className="ld-dots-spark"
                        style={{
                          '--tx': spark.tx,
                          '--ty': spark.ty,
                          '--rot': spark.rot,
                          '--spark-color': spark.color,
                        }}
                      />
                    ))}
                  </div>
                ))}
                <div className="ld-dots-winner-banner">
                  <span className="ld-dots-winner-emoji">🎆</span>
                  <div>
                    <strong>{winner === 'P1' ? p1Label : p2Label}</strong>
                    <span>{labels.winner} ({p1Score} – {p2Score})</span>
                  </div>
                  <span className="ld-dots-winner-emoji">🎉</span>
                </div>
              </div>
            )}

            <div
              className="ld-dots-board"
              style={{
                gridTemplateColumns: `repeat(${activeSize}, var(--dot-size, 14px) minmax(0, 1fr)) var(--dot-size, 14px)`,
              }}
            >
            {Array.from({ length: activeSize + 1 }).map((_, r) => (
              <Fragment key={`row-${r}`}>
                {Array.from({ length: activeSize + 1 }).map((__, c) => {
                  const hIdx = r * activeSize + c;
                  const hDrawn = c < activeSize ? hLines[hIdx] : false;
                  return (
                    <Fragment key={`dot-${r}-${c}`}>
                      <span className="ld-dots-dot" aria-hidden="true" />
                      {c < activeSize && (
                        <button
                          type="button"
                          aria-label={`Horizontal line ${r + 1}-${c + 1}`}
                          className={`ld-dots-hline ${hDrawn ? 'is-drawn' : ''} ${
                            !hDrawn && canPlayMove ? 'is-clickable' : ''
                          }`}
                          disabled={hDrawn || !canPlayMove}
                          onClick={() =>
                            isOnline ? handleOnlineMove('h', hIdx) : handleLocalMove('h', hIdx)
                          }
                        />
                      )}
                    </Fragment>
                  );
                })}

                {r < activeSize &&
                  Array.from({ length: activeSize + 1 }).map((__, c) => {
                    const vIdx = r * (activeSize + 1) + c;
                    const vDrawn = vLines[vIdx];
                    const boxIdx = r * activeSize + c;
                    const boxOwner = c < activeSize ? boxes[boxIdx] : '';
                    return (
                      <Fragment key={`mid-${r}-${c}`}>
                        <button
                          type="button"
                          aria-label={`Vertical line ${r + 1}-${c + 1}`}
                          className={`ld-dots-vline ${vDrawn ? 'is-drawn' : ''} ${
                            !vDrawn && canPlayMove ? 'is-clickable' : ''
                          }`}
                          disabled={vDrawn || !canPlayMove}
                          onClick={() =>
                            isOnline ? handleOnlineMove('v', vIdx) : handleLocalMove('v', vIdx)
                          }
                        />
                        {c < activeSize && (
                          <div
                            className={`ld-dots-box ${
                              boxOwner === 'P1' ? 'is-p1' : boxOwner === 'P2' ? 'is-p2' : ''
                            }`}
                          >
                            {boxOwner}
                          </div>
                        )}
                      </Fragment>
                    );
                  })}
              </Fragment>
            ))}
            </div>
          </div>

          {onlineError && <p className="ld-dots-error">{onlineError}</p>}

          <div className="ld-dots-footer-actions">
            {isOnline ? (
              isFinished && (
                <button
                  type="button"
                  className="ld-game-btn"
                  disabled={onlineBusy}
                  onClick={handleOnlineRematch}
                >
                  {labels.rematch}
                </button>
              )
            ) : (
              <button
                type="button"
                className="ld-game-btn"
                onClick={() => handleLocalReset(gridSize)}
              >
                {labels.reset}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
