export type Cell = number | null;

export type Puzzle = {
    id:string;
    size:number;
    cells: Cell[];
    budget:number;
};

export type ValidationResult = {
    valid:boolean;
    satisfiedClues: number;
    totalClues: number;
    errors: string[];
};

export const practicePuzzle: Puzzle = {
  id: 'practice-001',
  size: 4,
  cells: [
    null, 2, null, 0,
    2, null, 2, null,
    null, 2, null, 2,
    0, null, 2, null
  ],
  budget: 4,
};