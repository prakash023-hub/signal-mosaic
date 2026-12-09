
import type { Puzzle } from './puzzle.ts';
import { validateSolution } from './engine.ts';
export function findSolutions(
  puzzle: Puzzle
): number[][] {
  const available: number[] = [];
  const solutions: number[][] = [];

  puzzle.cells.forEach((cell, index) => {
    if (cell === null) {
      available.push(index);
    }
  });

  function search(
    start: number,
    selected: number[]
  ): void {
    if (selected.length === puzzle.budget) {
      const result = validateSolution(
        puzzle,
        selected
      );

      if (result.valid) {
        solutions.push([...selected]);
      }

      return;
    }

    for (let i = start; i < available.length; i++) {
  const cell = available[i];

  if (cell === undefined) continue;

  selected.push(cell);
  search(i + 1, selected);
  selected.pop();
}
}

  search(0, []);

  return solutions;
}
