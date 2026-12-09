
import { redis } from '@devvit/web/server';
import type { CommunityProgress } from '../../shared/api.ts';

const TOTAL_FRAGMENTS = 25;

function communityKey(puzzleId: string): string {
  return `cozyverse:builders:${puzzleId}`;
}

export async function getCommunityProgress(
  puzzleId: string,
  userId: string
): Promise<CommunityProgress> {
  const key = communityKey(puzzleId);

  const [count, contribution] = await Promise.all([
    redis.hLen(key),
    redis.hGet(key, userId)
  ]);

  return {
    built: Math.min(count, TOTAL_FRAGMENTS),
    total: TOTAL_FRAGMENTS,
    contributed: contribution !== undefined &&
      contribution !== null
  };
}

export async function recordContribution(
  puzzleId: string,
  userId: string
): Promise<CommunityProgress> {
  const key = communityKey(puzzleId);

  const inserted = await redis.hSetNX(
    key,
    userId,
    'completed'
  );

  console.log(
    `Contribution recorded: ${inserted === 1}`
  );

  return getCommunityProgress(
    puzzleId,
    userId
  );
}
