export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};

export type CommunityProgress = {
  built: number;
  total: number;
  contributed: boolean;
};

export type PuzzleResponse = {
  puzzle: import('./puzzle.ts').Puzzle;
  progress: CommunityProgress;
};

export type SubmitRequest = {
  puzzleId: string;
  activeCells: number[];
};

export type SubmitResponse = {
  valid: boolean;
  message: string;
  progress: CommunityProgress;
};
