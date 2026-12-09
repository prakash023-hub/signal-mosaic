import type { Puzzle, ValidationResult } from './puzzle';

export function validateSolution(
  puzzle: Puzzle,
  activeCells: number[]
): ValidationResult {
  const errors: string[] = [];
  const active = new Set(activeCells);

  if (active.size !== activeCells.length) {
    errors.push('Duplicate cells');
  }

  if (active.size !== puzzle.budget) {
    errors.push('Incorrect activation budget');
  }

  for (const index of active) {
    if (
      !Number.isInteger(index) ||
      index < 0 ||
      index >= puzzle.cells.length
    ) {
      errors.push('Invalid cell index');
      continue;
    }

    if (puzzle.cells[index] !== null) {
      errors.push('Cannot activate a numbered cell');
    }
  }

  let satisfiedClues = 0;
  let totalClues = 0;

  puzzle.cells.forEach((clue, index) => {
    if (clue === null) return;

    totalClues++;

    const count = getNeighbors(index, puzzle.size)
      .filter(cell => active.has(cell))
      .length;

    if (count === clue) {
      satisfiedClues++;
    }
  });

  if (satisfiedClues !== totalClues) {
    errors.push('Unsatisfied clues');
  }

  return {
    valid: errors.length === 0,
    satisfiedClues,
    totalClues,
    errors
  };
}

export function getNeighbors(
  index: number,
  size: number
): number[] {
  if (
    !Number.isInteger(size) ||
    size <= 0 ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= size * size
  ) {
    return [];
  }

  const row = Math.floor(index / size);
  const col = index % size;

  const neighbors: number[] = [];

  if (row > 0) neighbors.push(index - size);
  if (row < size - 1) neighbors.push(index + size);
  if (col > 0) neighbors.push(index - 1);
  if (col < size - 1) neighbors.push(index + 1);

  return neighbors;
}
