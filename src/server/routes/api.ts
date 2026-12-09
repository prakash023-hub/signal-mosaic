import { generatePuzzle } from '../../shared/generator.ts';
import { validateSolution } from '../../shared/engine.ts';
import {
  getCommunityProgress,
  recordContribution
} from '../core/community.ts';

import type {
  PuzzleResponse,
  SubmitResponse
} from '../../shared/api.ts';
import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import type {
  DecrementResponse,
  IncrementResponse,
  InitResponse,
} from '../../shared/api';

type ErrorResponse = {
  status: 'error';
  message: string;
};

export const api = new Hono();

api.get('/init', async (c) => {
  const { postId } = context;

  if (!postId) {
    console.error('API Init Error: postId not found in devvit context');
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required but missing from context',
      },
      400
    );
  }

  try {
    const [count, username] = await Promise.all([
      redis.get('count'),
      reddit.getCurrentUsername(),
    ]);

    return c.json<InitResponse>({
      type: 'init',
      postId: postId,
      count: count ? parseInt(count) : 0,
      username: username ?? 'anonymous',
    });
  } catch (error) {
    console.error(`API Init Error for post ${postId}:`, error);
    let errorMessage = 'Unknown error during initialization';
    if (error instanceof Error) {
      errorMessage = `Initialization failed: ${error.message}`;
    }
    return c.json<ErrorResponse>(
      { status: 'error', message: errorMessage },
      400
    );
  }
});

api.post('/increment', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  const count = await redis.incrBy('count', 1);
  return c.json<IncrementResponse>({
    count,
    postId,
    type: 'increment',
  });
});

api.post('/decrement', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>(
      {
        status: 'error',
        message: 'postId is required',
      },
      400
    );
  }

  const count = await redis.incrBy('count', -1);
  return c.json<DecrementResponse>({
    count,
    postId,
    type: 'decrement',
  });
});

function getDailyPuzzle() {
  const seed = Number(
    new Date()
      .toISOString()
      .slice(0, 10)
      .replaceAll('-', '')
  );

  return generatePuzzle(seed);
}

api.get('/puzzle', async (c) => {
  const { userId } = context;

  if (!userId) {
    return c.json(
      { message: 'Please log in to Reddit' },
      401
    );
  }

  const puzzle = getDailyPuzzle();

  const progress = await getCommunityProgress(
    puzzle.id,
    userId
  );

  return c.json<PuzzleResponse>({
    puzzle,
    progress
  });
});

api.post('/submit', async (c) => {
  const { userId } = context;

  if (!userId) {
    return c.json(
      { message: 'Please log in to Reddit' },
      401
    );
  }

  const body = await c.req.json().catch(
    () => null
  );

  if (
    !body ||
    typeof body.puzzleId !== 'string' ||
    !Array.isArray(body.activeCells) ||
    body.activeCells.length !== 4 ||
    !body.activeCells.every(
      (cell: unknown) =>
        typeof cell === 'number' &&
        Number.isInteger(cell)
    )
  ) {
    return c.json(
      { message: 'Invalid submission' },
      400
    );
  }

  const puzzle = getDailyPuzzle();

  if (body.puzzleId !== puzzle.id) {
    return c.json(
      { message: 'Puzzle expired. Refresh the game.' },
      409
    );
  }

  
const cells: number[] = body.activeCells;

const uniqueCells = new Set(cells);

if (
  uniqueCells.size !== 4 ||
  cells.some(
    cell => cell < 0 || cell >= puzzle.size * puzzle.size
  )
) {
  return c.json(
    { message: 'Invalid cell selection' },
    400
  );
}

const result = validateSolution(
  puzzle,
  cells
);


  if (!result.valid) {
    const progress = await getCommunityProgress(
      puzzle.id,
      userId
    );

    return c.json<SubmitResponse>({
      valid: false,
      message: 'Check your clues and try again!',
      progress
    });
  }

  const progress = await recordContribution(
    puzzle.id,
    userId
  );

  return c.json<SubmitResponse>({
    valid: true,
    message: 'Wonderful! Your contribution is saved!',
    progress
  });
});
