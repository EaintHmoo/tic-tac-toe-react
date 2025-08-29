import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Types
type Player = "X" | "O";

type Scores = {
  X: number;
  O: number;
  draws: number;
};

// Utility: check winner and line
function calculateWinner(squares: (Player | null)[]) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ] as const;

  for (const [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a] as Player, line: [a, b, c] as number[] };
    }
  }
  return { winner: null as Player | null, line: null as number[] | null };
}

// Utility: simple AI (tries to win, then block, then center, corner, side)
function bestAIMove(squares: (Player | null)[], ai: Player): number | null {
  const human: Player = ai === "X" ? "O" : "X";
  const empty = squares
    .map((v, i) => (v === null ? i : -1))
    .filter((i) => i !== -1) as number[];

  if (empty.length === 0) return null;

  // try to win
  for (const i of empty) {
    const test = [...squares];
    test[i] = ai;
    if (calculateWinner(test).winner === ai) return i;
  }
  // try to block
  for (const i of empty) {
    const test = [...squares];
    test[i] = human;
    if (calculateWinner(test).winner === human) return i;
  }
  // center
  if (empty.includes(4)) return 4;
  // corners
  const corners = [0, 2, 6, 8].filter((i) => empty.includes(i));
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  // sides
  const sides = [1, 3, 5, 7].filter((i) => empty.includes(i));
  return sides.length ? sides[Math.floor(Math.random() * sides.length)] : null;
}

// Square Component
function Square({
  value,
  onClick,
  highlight,
  index,
}: {
  value: Player | null;
  onClick: () => void;
  highlight: boolean;
  index: number;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      className={
        "aspect-square w-24 sm:w-28 md:w-32 rounded-2xl border text-4xl sm:text-5xl font-bold grid place-items-center select-none focus:outline-none " +
        (highlight
          ? "bg-emerald-50 border-emerald-400 text-emerald-700 shadow-inner"
          : "bg-white border-gray-200 hover:bg-gray-50 text-gray-800")
      }
      aria-label={`Square ${index + 1}${value ? `, ${value}` : ""}`}
      onClick={onClick}
    >
      <AnimatePresence mode="wait" initial={false}>
        {value && (
          <motion.span
            key={value}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 24 }}
            className={value === "X" ? "text-indigo-600" : "text-rose-600"}
          >
            {value}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

export default function TicTacToe() {
  const [squares, setSquares] = useState<(Player | null)[]>(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [scores, setScores] = useState<Scores>({ X: 0, O: 0, draws: 0 });
  const [vsBot, setVsBot] = useState(false);
  const [botPlays, setBotPlays] = useState<Player>("O"); // default: bot is O

  const { winner, line } = useMemo(() => calculateWinner(squares), [squares]);
  const nextPlayer: Player = xIsNext ? "X" : "O";

  const isBoardFull = squares.every((sq) => sq !== null);

  const status = winner
    ? `Winner: ${winner}`
    : isBoardFull
    ? "Draw"
    : `Next: ${nextPlayer}${vsBot ? nextPlayer === botPlays ? " (Bot)" : " (You)" : ""}`;

  function handleClick(i: number) {
    if (winner || squares[i]) return;
    const next = squares.slice();
    next[i] = nextPlayer;
    setSquares(next);
    setXIsNext(!xIsNext);
  }

  function resetBoard() {
    setSquares(Array(9).fill(null));
    setXIsNext(true);
  }

  function resetScores() {
    setScores({ X: 0, O: 0, draws: 0 });
  }

  // Update scores when game ends
  useEffect(() => {
    if (winner) {
      setScores((s) => ({ ...s, [winner]: s[winner] + 1 }));
    } else if (isBoardFull) {
      setScores((s) => ({ ...s, draws: s.draws + 1 }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [winner, isBoardFull]);

  // Bot move
  useEffect(() => {
    if (!vsBot) return;
    if (winner || isBoardFull) return;
    const turn: Player = xIsNext ? "X" : "O";
    if (turn !== botPlays) return;

    const timeout = setTimeout(() => {
      const move = bestAIMove(squares, botPlays);
      if (move !== null) {
        const next = squares.slice();
        next[move] = botPlays;
        setSquares(next);
        setXIsNext((prev) => !prev);
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [vsBot, xIsNext, squares, winner, isBoardFull, botPlays]);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-50 to-slate-100 text-slate-800">
      <div className="mx-auto max-w-3xl px-4 py-8">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Tic Tac Toe</h1>
            <p className="text-sm text-slate-500">React + TypeScript + Tailwind</p>
          </div>

          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={vsBot}
                onChange={(e) => setVsBot(e.target.checked)}
              />
              <span className="px-3 py-1 rounded-full text-xs font-medium border bg-white shadow-sm peer-checked:bg-indigo-600 peer-checked:text-white">
                {vsBot ? "Vs Bot" : "2 Players"}
              </span>
            </label>

            {vsBot && (
              <div className="flex items-center gap-1 text-sm">
                <span className="text-slate-500">Bot plays</span>
                <select
                  value={botPlays}
                  onChange={(e) => {
                    setBotPlays(e.target.value as Player);
                    resetBoard();
                  }}
                  className="px-2 py-1 rounded-lg border bg-white shadow-sm"
                >
                  <option value="X">X (first)</option>
                  <option value="O">O (second)</option>
                </select>
              </div>
            )}
          </div>
        </header>

        <div className="grid md:grid-cols-[1fr_auto] gap-6 items-start">
          {/* Board */}
          <div className="bg-white rounded-2xl shadow p-4 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="text-lg font-semibold">{status}</div>
              <div className="flex gap-2">
                <button
                  onClick={resetBoard}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium"
                >
                  New Round
                </button>
                <button
                  onClick={() => {
                    resetBoard();
                    resetScores();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white text-sm font-medium"
                >
                  Reset All
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {squares.map((value, i) => (
                <Square
                  key={i}
                  value={value}
                  index={i}
                  highlight={!!line?.includes(i)}
                  onClick={() => handleClick(i)}
                />
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="bg-white rounded-2xl shadow p-4 sm:p-6 w-full md:w-72">
            <div className="space-y-4">
              <div>
                <div className="text-sm uppercase tracking-wide text-slate-500">Scoreboard</div>
                <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-indigo-50 p-3">
                    <div className="text-xs text-indigo-600">X</div>
                    <div className="text-xl font-bold">{scores.X}</div>
                  </div>
                  <div className="rounded-xl bg-rose-50 p-3">
                    <div className="text-xs text-rose-600">O</div>
                    <div className="text-xl font-bold">{scores.O}</div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <div className="text-xs text-slate-600">Draws</div>
                    <div className="text-xl font-bold">{scores.draws}</div>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t">
                <div className="text-sm text-slate-500">How to play</div>
                <ul className="mt-2 text-sm list-disc list-inside text-slate-600 space-y-1">
                  <li>Click a square to place your mark.</li>
                  <li>Three in a row wins. New Round to play again.</li>
                  <li>Enable “Vs Bot” for a quick single‑player game.</li>
                </ul>
              </div>
            </div>
          </aside>
        </div>

        <footer className="mt-8 text-center text-xs text-slate-500">
          Built with React, TypeScript & Tailwind. Feel free to copy into your project.
        </footer>
      </div>
    </div>
  );
}
