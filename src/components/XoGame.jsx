import { useEffect, useState } from 'react';
import './XoGame.css';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const XO_WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function getXoWinner(board) {
  for (const [a, b, c] of XO_WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  return null;
}

function getXoPlayerId() {
  const key = 'ld_xo_player_id';
  let id = sessionStorage.getItem(key);
  if (!id) {
    id = `p_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
    sessionStorage.setItem(key, id);
  }
  return id;
}

export default function XoGame({
  labels,
  user = null,
  token = '',
  initialMode = null,
  allowedModes = ['cpu', 'local', 'online'],
}) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [gameMode, setGameMode] = useState(initialMode); // null | 'cpu' | 'local' | 'online'

  const [playerId] = useState(getXoPlayerId);
  const [joinCode, setJoinCode] = useState('');
  const [onlineMatch, setOnlineMatch] = useState(null);
  const [onlineError, setOnlineError] = useState('');
  const [onlineBusy, setOnlineBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const isOnline = gameMode === 'online';
  const mySymbol = onlineMatch
    ? onlineMatch.playerXId === playerId
      ? 'X'
      : onlineMatch.playerOId === playerId
      ? 'O'
      : null
    : null;

  const activeBoard = isOnline && onlineMatch ? onlineMatch.board.map((c) => c || null) : board;
  const winInfo =
    isOnline && onlineMatch
      ? onlineMatch.winner && onlineMatch.winner !== 'draw'
        ? { winner: onlineMatch.winner, line: onlineMatch.winningLine || [] }
        : null
      : getXoWinner(activeBoard);
  const isDraw =
    isOnline && onlineMatch
      ? onlineMatch.winner === 'draw'
      : !winInfo && activeBoard.every(Boolean);

  useEffect(() => {
    if (!isOnline || !onlineMatch?.roomCode) return undefined;
    const shouldPoll =
      onlineMatch.status === 'waiting' ||
      (onlineMatch.status === 'playing' && onlineMatch.turn !== mySymbol) ||
      onlineMatch.status === 'finished';

    if (!shouldPoll) return undefined;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/games/xo/${encodeURIComponent(onlineMatch.roomCode)}`);
        const json = await res.json();
        if (res.ok && json.match) {
          setOnlineMatch(json.match);
        }
      } catch {
        // ignore transient poll errors
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isOnline, onlineMatch?.roomCode, onlineMatch?.status, onlineMatch?.turn, mySymbol]);

  function pickCpuMove(nextBoard) {
    const empty = nextBoard
      .map((v, i) => (v === null ? i : -1))
      .filter((i) => i !== -1);
    if (empty.length === 0) return null;
    for (const idx of empty) {
      const test = [...nextBoard];
      test[idx] = 'O';
      if (getXoWinner(test)) return idx;
    }
    for (const idx of empty) {
      const test = [...nextBoard];
      test[idx] = 'X';
      if (getXoWinner(test)) return idx;
    }
    if (nextBoard[4] === null) return 4;
    return empty[Math.floor(Math.random() * empty.length)];
  }

  async function handleCreateRoom() {
    setOnlineBusy(true);
    setOnlineError('');
    try {
      const res = await fetch(`${API_BASE}/api/games/xo/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          playerId,
          playerName: user?.name || 'Player X',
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
  }

  async function handleJoinRoom(e) {
    e.preventDefault();
    if (!joinCode.trim()) return;
    setOnlineBusy(true);
    setOnlineError('');
    try {
      const res = await fetch(`${API_BASE}/api/games/xo/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          roomCode: joinCode.trim().toUpperCase(),
          playerId,
          playerName: user?.name || 'Player O',
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not join room');
      setOnlineMatch(json.match);
      setJoinCode('');
    } catch (err) {
      setOnlineError(err.message);
    } finally {
      setOnlineBusy(false);
    }
  }

  async function handleOnlineRematch() {
    if (!onlineMatch?.roomCode) return;
    setOnlineBusy(true);
    setOnlineError('');
    try {
      const res = await fetch(
        `${API_BASE}/api/games/xo/${encodeURIComponent(onlineMatch.roomCode)}/rematch`,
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
      if (!res.ok) throw new Error(json.error || 'Could not restart match');
      setOnlineMatch(json.match);
    } catch (err) {
      setOnlineError(err.message);
    } finally {
      setOnlineBusy(false);
    }
  }

  async function handleCellClick(index) {
    if (isOnline) {
      if (
        !onlineMatch ||
        onlineMatch.status !== 'playing' ||
        onlineMatch.turn !== mySymbol ||
        onlineMatch.board[index] ||
        onlineBusy
      ) {
        return;
      }
      setOnlineError('');
      try {
        const res = await fetch(
          `${API_BASE}/api/games/xo/${encodeURIComponent(onlineMatch.roomCode)}/move`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({ playerId, index }),
          }
        );
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Invalid move');
        setOnlineMatch(json.match);
      } catch (err) {
        setOnlineError(err.message);
      }
      return;
    }

    if (board[index] || winInfo || isDraw) return;
    const next = [...board];
    next[index] = xIsNext ? 'X' : 'O';

    if (gameMode === 'cpu' && xIsNext) {
      const afterPlayerWin = getXoWinner(next);
      if (!afterPlayerWin && next.some((c) => c === null)) {
        const cpuIdx = pickCpuMove(next);
        if (cpuIdx !== null) {
          next[cpuIdx] = 'O';
        }
        setBoard(next);
        setXIsNext(true);
        return;
      }
    }

    setBoard(next);
    setXIsNext(!xIsNext);
  }

  function resetGame() {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
  }

  function handleCopyCode() {
    if (!onlineMatch?.roomCode) return;
    navigator.clipboard?.writeText(onlineMatch.roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="ld-game-panel">
      <div className="ld-game-top">
        <h3 className="ld-game-title">{labels.title}</h3>
        {gameMode && allowedModes.length > 1 && (
          <div className="ld-game-mode-group">
            {allowedModes.includes('cpu') && (
              <button
                type="button"
                className={`ld-game-pill ${gameMode === 'cpu' ? 'is-active' : ''}`}
                onClick={() => {
                  setGameMode('cpu');
                  resetGame();
                }}
              >
                {labels.vsCpu}
              </button>
            )}
            {allowedModes.includes('local') && (
              <button
                type="button"
                className={`ld-game-pill ${gameMode === 'local' ? 'is-active' : ''}`}
                onClick={() => {
                  setGameMode('local');
                  resetGame();
                }}
              >
                {labels.twoPlayer}
              </button>
            )}
            {allowedModes.includes('online') && (
              <button
                type="button"
                className={`ld-game-pill ${gameMode === 'online' ? 'is-active' : ''}`}
                onClick={() => {
                  setGameMode('online');
                  setOnlineError('');
                }}
              >
                {labels.online}
              </button>
            )}
          </div>
        )}
      </div>

      {!gameMode && (
        <div className="ld-xo-mode-prompt">
          <h4>{labels.chooseModeTitle}</h4>
          <p>{labels.chooseModeSub}</p>
          <div className="ld-xo-mode-cards">
            {allowedModes.includes('cpu') && (
              <button
                type="button"
                className="ld-game-btn"
                onClick={() => {
                  setGameMode('cpu');
                  resetGame();
                }}
              >
                {labels.singlePlay}
              </button>
            )}
            {allowedModes.includes('local') && (
              <button
                type="button"
                className="ld-game-btn is-secondary"
                onClick={() => {
                  setGameMode('local');
                  resetGame();
                }}
              >
                {labels.duoLocal}
              </button>
            )}
            {allowedModes.includes('online') && (
              <button
                type="button"
                className="ld-game-btn is-secondary"
                onClick={() => {
                  setGameMode('online');
                  setOnlineError('');
                }}
              >
                {labels.duoOnline}
              </button>
            )}
          </div>
        </div>
      )}

      {isOnline && !onlineMatch && (
        <div className="ld-xo-online-lobby">
          <div className="ld-xo-lobby-actions">
            <button
              type="button"
              className="ld-game-btn"
              disabled={onlineBusy}
              onClick={handleCreateRoom}
            >
              {labels.createRoom}
            </button>
            <form className="ld-xo-join-form" onSubmit={handleJoinRoom}>
              <input
                type="text"
                className="ld-xo-input ld-xo-code-input"
                placeholder={labels.joinCodePlaceholder}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              />
              <button type="submit" className="ld-game-btn is-secondary" disabled={onlineBusy}>
                {labels.joinRoom}
              </button>
            </form>
          </div>
          {onlineError && <p className="ld-xo-err">{onlineError}</p>}
        </div>
      )}

      {isOnline && onlineMatch && (
        <div className="ld-xo-room-bar">
          <div className="ld-xo-room-meta">
            <span>
              {labels.roomCodeLabel} <strong className="ld-xo-code-badge">{onlineMatch.roomCode}</strong>
            </span>
            <button type="button" className="ld-game-pill" onClick={handleCopyCode}>
              {copied ? labels.copied : labels.copyCode}
            </button>
            <span>
              {labels.youAre} <strong>{mySymbol}</strong>
            </span>
          </div>
          <div className="ld-xo-players-line">
            <span>X: <strong>{onlineMatch.playerXName}</strong></span>
            <span>vs</span>
            <span>O: <strong>{onlineMatch.playerOName || '...'}</strong></span>
          </div>
          {onlineError && <p className="ld-xo-err">{onlineError}</p>}
        </div>
      )}

      {gameMode && (!isOnline || onlineMatch) && (
        <>
          <div className="ld-xo-status">
            {isOnline && onlineMatch?.status === 'waiting' ? (
              <span>{labels.waitingOpponent}</span>
            ) : winInfo ? (
              <span>
                {labels.winner} <strong>{winInfo.winner}</strong>
              </span>
            ) : isDraw ? (
              <strong>{labels.draw}</strong>
            ) : isOnline && onlineMatch ? (
              <span>
                {onlineMatch.turn === mySymbol ? (
                  <strong className="ld-xo-your-turn">
                    {labels.yourTurn} ({mySymbol})
                  </strong>
                ) : (
                  <span>{labels.opponentTurn}</span>
                )}
              </span>
            ) : (
              <span>
                {labels.turn} <strong>{xIsNext ? 'X' : 'O'}</strong>
              </span>
            )}
          </div>

          <div className="ld-xo-board" role="grid" aria-label={labels.title}>
            {activeBoard.map((cell, idx) => {
              const isWinCell = winInfo?.line.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  className={`ld-xo-cell ${cell === 'X' ? 'is-x' : cell === 'O' ? 'is-o' : ''} ${
                    isWinCell ? 'is-win' : ''
                  }`}
                  onClick={() => handleCellClick(idx)}
                >
                  {cell}
                </button>
              );
            })}
          </div>

          <div className="ld-xo-bottom-actions">
            {isOnline ? (
              <>
                {onlineMatch?.status === 'finished' && (
                  <button
                    type="button"
                    className="ld-game-btn"
                    disabled={onlineBusy}
                    onClick={handleOnlineRematch}
                  >
                    {labels.rematch}
                  </button>
                )}
                <button
                  type="button"
                  className="ld-game-btn is-secondary"
                  onClick={() => {
                    setOnlineMatch(null);
                    setOnlineError('');
                  }}
                >
                  {labels.leaveRoom}
                </button>
              </>
            ) : (
              <button type="button" className="ld-game-btn" onClick={resetGame}>
                {labels.reset}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
