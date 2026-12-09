
import type { Puzzle, Cell } from './puzzle.ts';
import { practicePuzzle } from './puzzle.ts';
import { getNeighbors } from './engine.ts';
import { findSolutions } from './solver.ts';

export function generatePuzzle(seed: number): Puzzle {
  let state = seed >>> 0;

  function random(): number {
    state = (
      Math.imul(state, 1664525) + 1013904223
    ) >>> 0;

    return state / 4294967296;
  }

  const size = 4;
  const budget = 4;

  for (let attempt = 0; attempt < 100; attempt++) {
    const indices = Array.from(
      { length: 16 },
      (_, i) => i
    );

    const shuffled: number[] = [];

    while (indices.length > 0) {
      const index = Math.floor(
        random() * indices.length
      );

      const [cell] = indices.splice(index, 1);

      if (cell !== undefined) {
        shuffled.push(cell);
      }
    }

    const transmitters = new Set(
      shuffled.slice(0, 8)
    );

    const active = new Set(
      shuffled.slice(8, 12)
    );

    const cells: Cell[] = Array.from(
      { length: 16 },
      (_, index) => {
        if (!transmitters.has(index)) {
          return null;
        }

        return getNeighbors(index, size)
          .filter(cell => active.has(cell))
          .length;
      }
    );

    const puzzle: Puzzle = {
      id: `cozy-${seed}`,
      size,
      cells,
      budget
    };

    if (findSolutions(puzzle).length === 1) {
      return puzzle;
    }
  }

  return {
    ...practicePuzzle,
    id: `cozy-${seed}-fallback`,
    cells: [...practicePuzzle.cells]
  };
}

