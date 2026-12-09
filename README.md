# SignalMosaic: CozyVerse

**Solve a puzzle. Build a world together.**

CozyVerse is a collaborative daily puzzle game built
for the Reddit Game of the Day Hackathon 2026.

Every successful player contributes to a shared
community village, unlocking milestones as more
Reddit users solve the daily puzzle.

## Play the Game

https://www.reddit.com/r/signal_mosaic_dev/

## Features

- Daily deterministic logic puzzles
- Interactive 4x4 puzzle board
- Uniquely solvable generated puzzles
- Server-side solution verification
- Shared community progress using Redis
- One contribution per player per daily puzzle
- Original illustrated village artwork
- Six community milestone rewards
- Contribution celebration feedback
- Persistent contributions across sessions

## How to Play

1. Open today's CozyVerse puzzle.
2. Activate exactly four empty cells.
3. Match every numbered clue with its active neighbors.
4. Only horizontal and vertical neighbors count.
5. Verify your solution.
6. Contribute a fragment to the community village.

## Community Milestones

| Builders | Milestone |
|---|---|
| 1 | First Cottage |
| 2 | Flower Garden |
| 3 | Village Trees |
| 6 | New Homes |
| 11 | Village Bridge |
| 21 | Village Pond |
| 25 | Village Completed |

## Technology Stack

- Reddit Devvit Web
- React
- TypeScript
- Hono
- Redis
- Vite
- Tailwind CSS

## Architecture

Reddit Player
    -> React Game Interface
    -> Hono API
    -> Daily Puzzle Generator
    -> Server-side Solution Validator
    -> Redis Community State
    -> Shared Village Progress

Redis atomic insertion prevents duplicate
contributions from the same player.

## Local Development

Install dependencies:

    npm install

Run development playtest:

    npm run dev

Run validation checks:

    npm run test:types
    npm run lint
    npm run build

Upload:

    npx devvit upload

## Validation

- 100 generated puzzle seeds checked for uniqueness
- TypeScript compilation passed
- ESLint passed
- Production build passed
- Two-account community contribution testing passed
- Contribution persistence verified after refresh

## Current Limitations

The village illustration is static.
Milestone indicators dynamically reflect shared
community progress.

## Developer

Prakash Raj K

Solo developer, India.

Built for Reddit Game of the Day Hackathon 2026.

## License

See the LICENSE file.
