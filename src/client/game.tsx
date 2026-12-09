
import './index.css';

import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

import type { Puzzle } from '../shared/puzzle.ts';

import type {
  CommunityProgress,
  PuzzleResponse,
  SubmitResponse
} from '../shared/api.ts';

import {
  getNeighbors,
  validateSolution
} from '../shared/engine.ts';

const VILLAGE_MILESTONES = [
  { name: 'First Cottage', unlock: 1, emoji: '🏡' },
  { name: 'Flower Garden', unlock: 2, emoji: '🌷' },
  { name: 'Village Trees', unlock: 3, emoji: '🌳' },
  { name: 'New Homes', unlock: 6, emoji: '🏘️' },
  { name: 'Village Bridge', unlock: 11, emoji: '🌉' },
  { name: 'Village Pond', unlock: 21, emoji: '🏞️' }
];

export const App = () => {
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);

  const [activeCells, setActiveCells] = useState<number[]>([]);

  const [progress, setProgress] = useState<CommunityProgress>({
    built: 0,
    total: 25,
    contributed: false
  });

  const [solved, setSolved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [celebration, setCelebration] = useState('');

  // Load today's puzzle and shared community progress
  useEffect(() => {
    async function loadPuzzle() {
      try {
        const response = await fetch('/api/puzzle');

        if (!response.ok) {
          throw new Error('Unable to load puzzle');
        }

        const data = (await response.json()) as PuzzleResponse;

        setPuzzle(data.puzzle);
        setProgress(data.progress);
        setSolved(data.progress.contributed);
      } catch (error) {
        console.error('Puzzle loading error:', error);
        setMessage('Unable to load game. Please refresh.');
      } finally {
        setLoading(false);
      }
    }

    void loadPuzzle();
  }, []);

  // Select or deselect a cell
  function toggleCell(index: number): void {
    if (!puzzle || solved || submitting) return;

    if (puzzle.cells[index] !== null) return;

    setMessage('');

    setActiveCells(previous => {
      if (previous.includes(index)) {
        return previous.filter(cell => cell !== index);
      }

      if (previous.length >= puzzle.budget) {
        return previous;
      }

      return [...previous, index];
    });
  }

  // Submit solution to the server
  async function verifyPuzzle(): Promise<void> {
    if (!puzzle || solved || submitting) return;

    if (activeCells.length !== puzzle.budget) {
      setMessage('Activate exactly four cells first.');
      return;
    }

    setSubmitting(true);
    setMessage('');

    try {
      const response = await fetch('/api/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          puzzleId: puzzle.id,
          activeCells
        })
      });

      if (!response.ok) {
        throw new Error('Submission failed');
      }

      const data = (await response.json()) as SubmitResponse;

      if (data.valid) {
  const newlyUnlocked = VILLAGE_MILESTONES.find(
    item =>
      progress.built < item.unlock &&
      data.progress.built >= item.unlock
  );

  setCelebration(
    newlyUnlocked
      ? `🎉 ${newlyUnlocked.name} unlocked!`
      : '🌱 Your contribution helped CozyVerse grow!'
  );
} else {
  setCelebration('');
}

setProgress(data.progress);
setMessage(data.message);
setSolved(data.valid && data.progress.contributed);

    } catch (error) {
      console.error('Submission error:', error);
      setMessage('Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  // Reset local puzzle selection
  function resetPuzzle(): void {
    if (solved || submitting) return;

    setActiveCells([]);
    setMessage('');
  }

  // Loading screen
  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#fff8ed]">
        <p className="text-[#795548] font-bold">
          Loading your cozy world...
        </p>
      </main>
    );
  }

  // Error screen
  if (!puzzle) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#fff8ed] p-5">
        <p className="text-[#795548]">{message}</p>
      </main>
    );
  }

  const result = validateSolution(puzzle, activeCells);

  const completion = Math.round(
    (progress.built / Math.max(progress.total, 1)) * 100
  );

  return (
    <main className="min-h-screen bg-[#fff8ed] text-[#795548] flex flex-col items-center p-5 gap-4">

      {/* Game title */}
      <h1 className="text-3xl font-bold">
        CozyVerse
      </h1>

      <p className="text-sm text-center">
        Solve a puzzle. Build a world together.
      </p>

      {/* Main village section */}
      <section className="bg-[#dcebdd] rounded-2xl p-4 sm:p-5 w-full max-w-lg text-center shadow-sm">

        <div className="text-5xl">
          {solved ? '🏡🌷☕' : '🌳🏗️🌳'}
        </div>

        <h2 className="font-bold text-xl mt-3">
          Today's Cozy World
        </h2>

        {/* Original village artwork */}
        <div className="mt-5 overflow-hidden rounded-2xl border-4 border-[#d7e8c9] shadow-md bg-[#b9d9b6]">

          <img
            src="/village/cozy-village.webp"
            alt="CozyVerse illustrated village with cottage, flower gardens, forest, river and wooden bridge"
            className="block w-full h-auto"
          />

        </div>

        {/* Village milestones */}
        <div className="mt-5 rounded-2xl bg-[#b9d9b6] p-3 sm:p-4">

          <h3 className="text-xl font-bold text-center text-[#456b4b]">
            🌿 Our Growing Village
          </h3>

          <p className="text-xs text-center text-[#456b4b] mt-1">
            Every player helps build our shared world
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">

            {VILLAGE_MILESTONES.map(item => {
              const unlocked = progress.built >= item.unlock;

              return (
                <div
                  key={item.name}
                  className={`rounded-xl p-3 flex flex-col items-center justify-center gap-2 transition-all ${
                    unlocked
                      ? 'bg-[#fff8ed] border-2 border-[#759f78]'
                      : 'bg-[#a9cba8] border-2 border-transparent opacity-80'
                  }`}
                >

                  <span className="text-3xl">
                    {unlocked ? item.emoji : '🔒'}
                  </span>

                  <div className="text-center">

                    <p className="text-xs font-bold text-[#456b4b]">
                      {item.name}
                    </p>

                    <p className="text-xs text-[#456b4b] mt-1">
                      {unlocked
                        ? 'Unlocked'
                        : `At ${item.unlock} builders`}
                    </p>

                  </div>

                </div>
              );
            })}

          </div>

          {progress.built >= progress.total && (
            <p className="text-center font-bold mt-4 text-[#456b4b]">
              🎉 Our CozyVerse is complete!
            </p>
          )}

        </div>

        {/* Personal contribution status */}
        <p className="text-sm font-medium mt-4">
          {solved
            ? 'Your world fragment is unlocked!'
            : 'Solve to unlock a fragment'}
        </p>

        {/* Community progress */}
        <div className="mt-5">

          <p className="font-bold text-lg">
            Community: {progress.built}/{progress.total}
          </p>

          <progress
            value={progress.built}
            max={Math.max(progress.total, 1)}
            className="w-full h-4 mt-2 accent-[#527c59]"
          />

          <p className="text-xs mt-2">
            {completion}% of today's world completed
          </p>

          <p className="text-xs text-[#527c59] font-medium mt-2">
            🌱 {progress.built} community contributions saved
          </p>

        </div>

      </section>

      {/* Puzzle instructions */}
      <p className="text-sm max-w-sm text-center">
        Activate exactly four empty cells.
        Each number tells you how many
        neighboring cells must be active.
        Diagonals do not count.
      </p>
      {celebration && (
  <div
    className="w-full max-w-sm rounded-2xl bg-[#b9d9b6] p-5 text-center shadow-md animate-bounce"
    aria-live="polite"
  >
    <div className="text-4xl mb-2">🎉🌷🏡</div>

    <h3 className="text-lg font-bold text-[#456b4b]">
      Village Growing!
    </h3>

    <p className="text-sm font-medium text-[#456b4b] mt-2">
      {celebration}
    </p>
  </div>
)}

      {/* Puzzle status */}
      <div className="flex gap-8 text-sm font-bold">

        <span>
          Signals: {activeCells.length}/{puzzle.budget}
        </span>

        <span>
          Clues: {result.satisfiedClues}/{result.totalClues}
        </span>

      </div>

      {/* Puzzle board */}
      <div className="grid grid-cols-4 gap-2 w-full max-w-xs">

        {puzzle.cells.map((clue, index) => {
          const active = activeCells.includes(index);

          const neighborCount = getNeighbors(
            index,
            puzzle.size
          ).filter(cell => activeCells.includes(cell)).length;

          return (
            <button
              key={index}
              onClick={() => toggleCell(index)}
              disabled={
                clue !== null ||
                solved ||
                submitting
              }
              aria-label={
                clue !== null
                  ? `Clue ${clue}, ${neighborCount} active neighbors`
                  : `Cell ${index + 1}, ${active ? 'active' : 'inactive'}`
              }
              className={`
                aspect-square rounded-xl
                flex flex-col items-center
                justify-center text-xl font-bold
                transition-colors
                ${
                  clue !== null
                    ? 'bg-[#e8d8bf]'
                    : active
                      ? 'bg-[#759f78] text-white'
                      : 'bg-[#f1eadf]'
                }
                disabled:cursor-not-allowed
              `}
            >

              {clue !== null ? (
                <>
                  <span>{clue}</span>

                  <span className="text-xs">
                    {neighborCount}/{clue}
                  </span>
                </>
              ) : (
                active ? '🌱' : '+'
              )}

            </button>
          );
        })}

      </div>

      {/* Verify button */}
      <button
        onClick={() => void verifyPuzzle()}
        disabled={
          solved ||
          submitting ||
          activeCells.length !== puzzle.budget
        }
        className="bg-[#527c59] text-white rounded-xl px-6 py-3 font-bold w-full max-w-xs disabled:opacity-50"
      >
        {submitting
          ? 'Verifying...'
          : solved
            ? 'Contribution Saved!'
            : 'Verify and Build'}
      </button>

      {/* Reset button */}
      <button
        onClick={resetPuzzle}
        disabled={solved || submitting}
        className="underline text-sm disabled:opacity-50"
      >
        Reset Puzzle
      </button>

      {/* Feedback */}
      <p
        className="text-center font-medium"
        aria-live="polite"
      >
        {message}
      </p>

    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
