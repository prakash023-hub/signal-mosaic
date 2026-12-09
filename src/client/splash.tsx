
import './index.css';

import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => {
  return (
    <main className="min-h-screen bg-[#fff8ed] text-[#795548] flex flex-col items-center justify-center p-5 gap-4">

      <h1 className="text-4xl font-bold">
        CozyVerse
      </h1>

      <p className="text-sm text-center">
        Solve a puzzle. Build a world together.
      </p>

      <section className="bg-[#dcebdd] rounded-2xl p-6 w-full max-w-sm text-center">

        <div className="text-5xl">
          🌳🏡🌷
        </div>

        <h2 className="text-xl font-bold mt-4">
          The Little Village
        </h2>

        <p className="text-sm mt-2">
          Help your community build a cozy world.
        </p>

      </section>

      <p className="text-sm">
        Welcome, {context.username ?? 'Explorer'}!
      </p>

      <div className="flex flex-col gap-2 text-sm text-center">
        <p>🧩 Solve the daily puzzle</p>
        <p>🌱 Unlock a world fragment</p>
        <p>🏡 Build together</p>
      </div>

      <button
        className="bg-[#527c59] text-white font-bold rounded-xl px-8 py-3 cursor-pointer"
        onClick={(e) =>
          requestExpandedMode(e.nativeEvent, 'game')
        }
      >
        Play Today's Puzzle
      </button>

      <p className="text-xs">
        Small puzzles. Big discoveries. One community.
      </p>

    </main>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
