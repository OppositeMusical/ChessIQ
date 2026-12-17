# ChessIQ ♟

**Play smarter. Know your game.**

🕒 **Estimated reading time: 12–15 minutes**

ChessIQ is a responsive chess performance analytics and player scouting application built with React and TypeScript, powered by the public [Lichess REST API](https://lichess.org/api). It helps chess enthusiasts discover players, understand rating progression, compare competitors, and study completed games through interactive visualizations.

> **Project status:** All ten epics have working code on `main`. The app runs locally, has 370 automated tests and builds for production. A few planned features are only partly built (see [Core features](#core-features) and [Known limitations](#known-limitations)), and some story issues are still open on the [project board](https://github.com/users/OppositeMusical/projects/3/views/1).

## Table of contents

- [Project objectives](#project-objectives)
- [Core features](#core-features)
- [Stretch goals](#stretch-goals)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Routes](#routes)
- [Lichess API integration](#lichess-api-integration)
- [Authentication and storage](#authentication-and-storage)
- [Getting started](#getting-started)
- [Team responsibilities](#team-responsibilities)
- [Development workflow](#development-workflow)
- [Testing and acceptance criteria](#testing-and-acceptance-criteria)
- [Known limitations](#known-limitations)
- [Resources](#resources)

## Project objectives

This project is designed for the P2 Simple React Frontend assignment and a team of three developers. It demonstrates:

- React functional components, hooks, props, composition, and state management.
- TypeScript as the primary development language, using modern JavaScript (ES6+) features.
- Client-side routing with both public and protected pages.
- Asynchronous REST API consumption, search, filtering, and detailed views.
- Form validation, loading indicators, empty states, and meaningful error messages.
- Simulated login and logout with persistent browser storage.
- Responsive HTML5/CSS3 layouts and accessible interactions.
- Collaborative Git development, testing, and documentation.

ChessIQ is a frontend-only application. The service and business-logic layers run in the browser; no custom backend server or database is required.

## Core features

Ticked items are built and merged into `main`. Unticked items are only partly built; the note says what's missing. The [GitHub project backlog](https://github.com/users/OppositeMusical/projects/3/views/1) is the source of truth for detailed priorities and progress.

### Player Intelligence

- [x] Search players by Lichess username and navigate to their profiles, with recent searches.
- [x] Display available profile information, online status, ratings, and win/loss/draw counts.
- [x] Visualize rating history and filter by game mode and time range (1M to All).
- [x] Browse global leaderboards by game mode and navigate to ranked players.
- [x] Validate searches and handle missing users or unavailable statistics.

### Game Intelligence

- [x] Retrieve and display a bounded set of a player's completed games (the last 100).
- [ ] Search games by opponent and filter by outcome, time control, color, and opening. *Opponent and result filters are built; time control, color and opening filters are not.*
- [ ] Show individual game details, participants, ratings, opening, outcome, and move history. *The game viewer shows the players and a move slider; ratings, opening, outcome and a move list are not shown.*
- [x] Replay completed standard chess games on an interactive board, moving forward and backward, and flip the board.
- [x] Aggregate opening usage and win rates from the retrieved game sample, split by color.
- [ ] Report unavailable metadata and unsupported variants clearly. *The openings page says which games it left out and why; the game viewer doesn't yet check for variants.*

### User Intelligence

- [x] Simulate login/logout and registration, persist session state, and protect personalized pages.
- [x] Compare two Lichess players' ratings and rating histories.
- [x] Display head-to-head results and handle players who have never met.
- [x] Provide a personal dashboard with favorite players, bookmarked games and rating goals.
- [x] Add/remove favorites and persist them by app user.

### Shared user experience

- [x] Responsive navigation and layouts across desktop, tablet, and mobile.
- [x] Consistent loading, success, empty, and error states across all API-powered pages.
- [x] Light and dark themes.
- [ ] Accessible controls, readable charts, form feedback, and keyboard navigation. *Pages use labelled controls and landmarks, but the whole app hasn't been checked with a keyboard and a screen reader yet.*

## Stretch goals

These enhancements were optional, to be built after the high-priority backlog according to time and API availability. Several were built along the way; the Status column shows where each one stands.

| Enhancement | Description | Suggested owner | Status |
| --- | --- | --- | --- |
| Recent searches and online status | Quickly revisit players and show public status when available. | Dev 1 | Done |
| Advanced rating statistics | Historical highs/lows, date filtering, streaks and personalized rating milestones. | Dev 1 | Done (milestones are the dashboard's rating goals) |
| Activity calendar | Calendar heatmap visualizing games played and activity over time. | Dev 1 | Not started (the profile has a recent-activity list) |
| Game sorting and pagination | Reorder games by date and load additional bounded batches. | Dev 2 | Not started |
| Enhanced game replay | Click a move to jump to a position, flip the board, or autoplay moves with pause controls. | Dev 2 | Partly: flip and a move slider; no move list or autoplay |
| Chessboard heatmaps | Replay moves to calculate frequently visited or capture squares, with a legend and piece/color filters. | Dev 2 | Partly: squares moved to, with a color filter (openings page) |
| Playing-style analysis (ChessDNA) | Calculate capture and castling rates, game lengths, opening diversity and other clearly defined statistical heuristics. | Dev 2 | Partly: captures, castling and game length (openings page) |
| Opening intelligence | Compare opening success by piece color and recommend openings from a sufficiently large historical sample. | Dev 2 | Partly: results by color; no recommendations |
| Game evaluation graph | Plot positional evaluations for completed games where analysis is available. | Dev 2 | Not started |
| Local Stockfish analysis | Optionally analyze completed standard games with a browser-compatible engine in a Web Worker, subject to performance and licensing review. | Dev 2 | Not started |
| AI-powered chess coach | Generate improvement suggestions from game summaries using an optional AI service; requires separate secure credentials handling or a suitable backend. Never expose secret keys in frontend code. | Shared | Not started |
| Chess personality profiles | Present explainable, non-psychological playing-style labels based on measurable game characteristics. | Shared | Not started |
| Saved comparisons and bookmarks | Save and revisit comparisons and individual games. | Dev 3 | Done |
| Personal rating goals | Track user-selected targets against public rating history. | Dev 3 | Done |
| Shareable reports and player cards | Export comparison summaries or downloadable graphics using public data. | Dev 3 | Partly: copy link, and print or save as PDF; no image cards |
| Simulated registration | Create local demo profiles without collecting real credentials. | Dev 3 | Done |
| Dark/light theme | Persist a user-selected theme and maintain accessible chart contrast. | Shared | Done |
| Retry controls | Recover from transient failures without circumventing Lichess rate limits. | Shared | Done |

Advanced analytics are descriptive, not guarantees of future performance. Engine evaluation and coaching are intended only for completed games, never for assistance during live rated play.

## Technology stack

| Technology | Purpose |
| --- | --- |
| React 19 | Component-based frontend and reusable UI |
| Material UI (MUI) 9 | UI components, light and dark theming (`src/theme.ts`), responsive layout and form styling (team decision; replaced React-Bootstrap) |
| MUI icons | Interface icons (`@mui/icons-material`) |
| MUI X Charts | Rating charts and visual analytics (matches the MUI theme) |
| TypeScript 7 | Primary language for React components (.tsx), API services, data models, utilities and asynchronous application logic (.ts) |
| Vite 8 + Node.js + npm | Development server, production build and package management |
| HTML5 / CSS3 | Semantic, responsive layouts |
| React Router 7 | Client-side navigation and protected pages |
| Fetch API | All HTTP requests, through the shared client in `src/services/apiClient.ts` |
| Lichess REST API | Public player, game, and leaderboard data |
| React Context + hooks | Login state (`useAuth`), theme (`useColorMode`) and data loading (`useAsync`) |
| LocalStorage | Demo accounts, session, saved content and theme choice |
| Custom chess model | `src/types/ChessBoardTypes.tsx` reads Lichess's move notation and replays games; the board is drawn with CSS and a chess font (no Chess.js or React Chessboard) |
| Vitest 5 + React Testing Library | Automated tests (jsdom environment) |
| oxlint | Linting (`npm run lint`) |
| Git / GitHub | Version control, issues, reviews, and collaboration |

## Architecture

```mermaid
flowchart TD
    UI[React pages and reusable components] --> Hooks[Hooks and state]
    UI --> Router[React Router and route guards]
    Hooks --> Services[Feature services]
    Services --> Client[Shared API client and request queue]
    Client --> API[Lichess REST API]
    Services --> Utils[Typed models and analytics utilities]
    Router --> Auth[Authentication context]
    Auth --> Storage[Browser storage]
    Hooks --> Storage
```

- **Pages:** Compose screens and handle user interactions.
- **Components:** Reusable charts, player cards, chessboards, tables, forms, and layouts.
- **Services:** Encapsulate API endpoints, request scheduling, parsing, error normalization, and storage.
- **Hooks/context:** Coordinate authentication, loading, data, and derived state.
- **Types/utils:** Define API contracts, normalize optional fields, validate inputs, and calculate statistics.
- **Routes:** Protect personal features and maintain SPA navigation.

Keep network calls out of presentational components where practical. Reuse service functions and TypeScript contracts across features to avoid duplication.

## Project structure

```text
ChessIQ/
├── public/                     # favicon and icons
├── src/
│   ├── assets/                 # chess font (CHEQ_TT.TTF) and images
│   ├── components/
│   │   ├── charts/             # rating history and result charts
│   │   ├── chess/              # board, move navigator, game card
│   │   ├── common/             # LoadingState, ErrorState, EmptyState, form fields
│   │   ├── compare/            # Compare page sections
│   │   ├── dashboard/          # favorites, bookmarks, rating goals
│   │   ├── layout/             # AppLayout: navbar and the page's <main>
│   │   ├── leaderboards/
│   │   ├── openings/           # openings table, heatmap, playing style
│   │   └── players/            # profile card, search form, stats
│   ├── constants/              # game modes
│   ├── context/                # AuthContext/Provider, ColorModeContext/Provider
│   ├── hooks/                  # useAuth, useAsync, useColorMode
│   ├── pages/
│   │   ├── Home.tsx            # /
│   │   ├── Login.tsx, Register.tsx
│   │   ├── Players.tsx         # /players
│   │   ├── PlayerProfile.tsx   # /players/:username
│   │   ├── GameFinder.tsx      # /players/:username/games
│   │   ├── Openings.tsx        # /players/:username/openings
│   │   ├── leaderboards.tsx    # /leaderboards
│   │   ├── GameViewer.tsx      # /games/:gameId
│   │   ├── Compare.tsx         # /compare
│   │   ├── Dashboard.tsx, Favorites.tsx
│   │   └── NotFound.tsx        # any other address
│   ├── routes/                 # ProtectedRoute
│   ├── services/               # apiClient and one service per feature (Lichess, storage, auth)
│   ├── types/                  # API and app types, chess move model
│   ├── utils/                  # statistics, NDJSON parsing, dates
│   ├── App.tsx                 # route table
│   ├── main.tsx                # entry point and providers
│   └── theme.ts                # light and dark MUI themes
├── tests/                      # one test file per feature, plus shared mocks and setup.ts
├── package.json
└── README.md
```

## Routes

| Route | Purpose | Access |
| --- | --- | --- |
| `/` | Home page, with a link to each main area | Public |
| `/login` | Demo login | Public |
| `/players` | Player search | Public |
| `/players/:username` | Player profile and analytics | Public |
| `/players/:username/games` | Game history | Public |
| `/players/:username/openings` | Opening analytics | Public |
| `/leaderboards` | Ranked players | Public |
| `/games/:gameId` | Completed game details and replay | Public |
| `/compare?p1=&p2=` | Player comparison; the URL is the shareable report | Public (saving needs login) |
| `/dashboard` | Personal dashboard | Protected |
| `/favorites` | Saved players and games | Protected |
| any other address | "Page not found", with links home and to player search | Public |

## Lichess API integration

Base URL: `https://lichess.org`. Consult the [API reference](https://lichess.org/api) for supported parameters and response schemas.

| Method and endpoint | Usage |
| --- | --- |
| GET `/api/user/{username}` | Player profile, ratings, counts |
| GET `/api/user/{username}/rating-history` | Historical rating series |
| GET `/api/user/{username}/activity` | Recent activity |
| GET `/api/user/{username}/perf/{perf}` | Mode-specific performance |
| GET `/api/player` | Leaderboards: the top 10 in every game mode, in one request |
| GET `/api/games/user/{username}` | Game exports (NDJSON), bounded by `max` |
| GET `/game/export/{gameId}` | Individual game export |
| GET `/api/crosstable/{user1}/{user2}` | Head-to-head scores |
| GET `/api/users/status` | Public online status |

### Request and data conventions

- Public read endpoints for core features should not require a Lichess account or secret API token.
- Request JSON or NDJSON as appropriate and use the documented response format. For game exports, use `Accept: application/x-ndjson` when supported; parse one JSON object per nonempty line, including incomplete final chunks if streaming.
- Limit initial game retrieval (e.g., 50–100 games); allow explicit loading of older games instead of downloading entire accounts.
- Follow [Lichess API tips](https://lichess.org/page/api-tips): make one request at a time and wait at least one minute after HTTP 429 before resuming requests.
- Handle HTTP 404, network failures, rate limits, malformed responses, missing fields, and empty results.
- Cache and deduplicate appropriate reads during a session; cancel or ignore stale searches.
- Normalize rating dates correctly and align comparison series by date, not array index.
- Count results from the selected player's perspective; exclude unfinished/aborted games from win-rate denominators. Label sample size, selected filters and unavailable values.
- Calculate opening analytics from the exported games where metadata is available rather than relying on the authenticated Opening Explorer API.
- Limit initial game replay support to completed standard chess games. Use the starting position and move notation supplied by the export.

### Player comparison (Epic 8)

- `/compare?p1=<user>&p2=<user>` holds the whole comparison, so a reload, the Back button, saved comparisons and shared links all reopen it.
- All comparison requests go through `src/services/apiClient.ts`, which sends one request at a time, blocks new requests for 60 seconds after an HTTP 429 and caches JSON for the session.
- Loading a comparison makes five requests: two profiles, two rating histories and the crosstable. Recent games (the last 50 per player) download only when the user clicks **Load recent games**, because exports are slow and use up a lot of the rate limit.
- Head-to-head shows Lichess's crosstable score (win = 1, draw = ½). The endpoint doesn't give separate win and draw counts.
- Saved comparisons are stored per demo user under `chessiq:comparisons:<userId>`.

### Openings and playing style (Epic 6)

- `/players/:username/openings` analyses the player's last 100 standard games. One request (`moves=true&opening=true`) feeds the whole page, and is kept in memory until the page reloads.
- `src/utils/openingStats.ts` does the calculations: opening usage and win rates split by color, how often the player moves to each square, and capture, castling and game length statistics.
- Unfinished games, variants and games from custom positions are left out. Games whose moves can't be read still count towards opening results. The page says how many games were affected.
- Opening variations are grouped by family, and a name describes both players' moves: the Sicilian Defense "As White" means playing against it.

### Navigation and user experience (Epic 10)

- **Every Lichess request goes through `apiClient`**, including the profile, status, rating history and single-game requests that used to call `fetch` directly. So they all wait their turn, respect the 60-second block after an HTTP 429, and explain failures the same way: no connection, Lichess having problems (HTTP 5xx), or a rate limit with the wait time.
- **Shared states** in `src/components/common/`: `LoadingState` (spinner and message, announced to screen readers), `ErrorState` (message and **Try again**) and `EmptyState` (why there's nothing to show, and a next step where useful). Use them on new pages, so every page behaves the same way.
- **Try again**: `useAsync` returns `reload()`. `ErrorState` keeps its button disabled with a countdown while Lichess is rate-limiting, because an earlier retry would only fail again.
- **Theme**: the sun/moon button in the navbar switches between light and dark. The choice is saved per browser as `chessiq:colorMode`; until the user picks one, the app follows the device's setting. `src/theme.ts` defines both themes, and `ColorModeProvider` applies them. Use theme colors (`text.secondary`, `background.paper`) rather than fixed ones, so new components work in both.
- **Navigation**: links never reload the page, and moving to another page scrolls back to the top. Every page is inside AppLayout's single `<main>`, so pages must not add their own.
- **Small screens**: the navbar collapses into a ☰ menu below 900px, and the game list, board and filter bar resize for phones.

## Authentication and storage

The course permits simulated authentication. ChessIQ keeps a demo login state with React Context and browser storage, redirects unauthenticated users from protected routes, and clears the session on logout.

Stored data (all in `localStorage`):

| Key | What it holds |
| --- | --- |
| `chessiq:users` | Demo accounts (username and hashed password) |
| `chessiq:session` | The current login; deleted on logout |
| `chessiq:favorites:<userId>` | Favorite Lichess players |
| `chessiq:bookmarks:<userId>` | Bookmarked games |
| `chessiq:goals:<userId>` | Rating goals |
| `chessiq:comparisons:<userId>` | Saved comparisons |
| `chessiq:colorMode` | Light or dark theme, per browser (not per account) |
| `chessiq_recent_searches` | Recent player searches, per browser |

Saved content is stored under each account's permanent `userId`, so it's still there after logging out and back in.

This is not production security: users can modify browser storage and the route guard is only a UI restriction. Do not request or store real Lichess passwords, secret API tokens, or sensitive personal information. Store saved content under each demo user's identifier.

### Demo account

To try the protected pages quickly, click **Use demo account** on `/login`. It logs in as:

| Username | Password |
| --- | --- |
| `demo` | `password1` |

The account is created in your browser the first time you use it, so each browser has its own separate demo account and saved data. Everyone using the same browser shares it.

### How it works

- Accounts are stored in `localStorage` under `chessiq:users`; the current login is stored under `chessiq:session` and survives a page refresh.
- Passwords are stored as SHA-256 hashes, never as plain text. This avoids keeping readable passwords in storage but is **not** real security.
- Usernames are 3–20 letters, numbers, underscores or hyphens and are not case-sensitive. Passwords must be at least 8 characters.
- Components use the `useAuth()` hook (`session`, `isAuthenticated`, `login`, `register`, `logout`). Store per-user data under `session.userId`.
- Protected pages are wrapped in `<ProtectedRoute>` in `src/App.tsx`. Logged-out users are redirected to `/login` and returned to the page they asked for after logging in.

## Getting started

### Prerequisites

- Git
- Node.js 20.19+ or 22.12+ (required by Vite 8) and npm
- A modern web browser

### Run the app

```bash
git clone https://github.com/OppositeMusical/ChessIQ.git
cd ChessIQ
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). To try the protected pages, click **Use demo account** on the login page (see [Demo account](#demo-account)).

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check (`tsc -b`), then create the production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run oxlint |
| `npm test` | Run automated tests in watch mode (`npx vitest run` runs them once) |

No API keys or Lichess account are needed: the app only uses public Lichess endpoints. Secrets must never be committed.

**Windows note:** if Vitest reports "failed to find the current suite" and runs 0 tests, check the drive letter in your terminal's current folder. Vitest can fail when the folder is written with a lowercase drive letter (`c:\ChessIQ`); `cd C:\ChessIQ` fixes it.

## Team responsibilities

Each developer owns a vertical feature slice, including frontend UI, API/service integration, business logic, validation, and testing. In this frontend-only version, the service layer is the backend-style work.

| Developer | Frontend ownership | Services and logic |
| --- | --- | --- |
| Dev 1 ([@yalm3414](https://github.com/yalm3414)) — Player Intelligence | Search, profiles, rating graphs, leaderboards | Player/leaderboard services, typed models, rating/statistics logic |
| Dev 2 ([@Shylie](https://github.com/Shylie)) — Game Intelligence | Game history, chessboard, replay, opening charts | Game services, shared API client, NDJSON parsing, chess state, opening calculations |
| Dev 3 ([@OppositeMusical](https://github.com/OppositeMusical)) — User Intelligence | Login, comparisons, dashboard, favorites | Auth context, route guards, comparison service, storage, head-to-head logic |

Shared: UI conventions, accessibility, test review, README maintenance, and final integration. Dev 1 coordinates Vite setup and navigation, Dev 2 coordinates the home page and API client, and Dev 3 coordinates routing and shared theme.

### Epics and user stories

The [project board](https://github.com/users/OppositeMusical/projects/3/views/1) contains 10 epic issues and 60 linked user-story subissues.

| Epic | Owner | Story IDs |
| --- | --- | --- |
| [Player discovery](https://github.com/OppositeMusical/ChessIQ/issues/3) | Dev 1 | US-01–05 |
| [Player performance analytics](https://github.com/OppositeMusical/ChessIQ/issues/7) | Dev 1 | US-06–12 |
| [Leaderboards](https://github.com/OppositeMusical/ChessIQ/issues/9) | Dev 1 | US-13–15 |
| [Game history](https://github.com/OppositeMusical/ChessIQ/issues/2) | Dev 2 | US-16–21 |
| [Game analysis and replay](https://github.com/OppositeMusical/ChessIQ/issues/5) | Dev 2 | US-22–28 |
| [Opening and playing-style analytics](https://github.com/OppositeMusical/ChessIQ/issues/10) | Dev 2 | US-29–33 |
| [Authentication and authorization](https://github.com/OppositeMusical/ChessIQ/issues/8) | Dev 3 | US-34–39 |
| [Player comparison](https://github.com/OppositeMusical/ChessIQ/issues/6) | Dev 3 | US-40–46 |
| [Personalized dashboard](https://github.com/OppositeMusical/ChessIQ/issues/4) | Dev 3 | US-47–52 |
| [Navigation and user experience](https://github.com/OppositeMusical/ChessIQ/issues/1) | Shared | US-53–60 |

## Development workflow

`main` is the stable application. Work happens on short-lived branches made from it, one per epic or feature (for example `epic-10`, `epic-9/dashboard`, `feature/login-form`), and is merged back through a pull request.

1. Update `main` (`git checkout main` then `git pull`), and create your branch from it.
2. Build the feature, with tests.
3. Before opening a pull request, check that these pass: `npm run lint`, `npx vitest run` and `npm run build`.
4. Open a pull request into `main`, mention the user story issues it covers, and ask a teammate to review it.

Keep commits focused and avoid committing `node_modules`, build output, or secrets.

## Testing and acceptance criteria

The `tests/` folder has 370 tests in 43 files, run with Vitest and React Testing Library in jsdom. They cover the API client, services, NDJSON parsing, rating and opening statistics, game replay, form validation, storage, and each page's loading, error and empty states.

Tests never call the real Lichess:

- `tests/lichessMock.ts`: `mockLichess({ "/api/user/magnus": … })` answers requests by path; anything else gets a 404.
- `tests/gameMock.ts`: `makeGame()` builds a sample game.
- `tests/setup.ts` runs after every test: it clears `localStorage` (so every test starts logged out), and resets the API client's queue, rate limit and cache.

Run them once with `npx vitest run`, or in watch mode with `npm test`.

The scenarios below are the acceptance criteria the app is checked against:

| Scenario | Expected behavior |
| --- | --- |
| Valid player search | Shows loading, then navigates to the correct profile |
| Empty or unknown username | Shows meaningful validation/error feedback |
| Game filtering | Results correspond to combined selected filters |
| Game replay | Correct positions; controls cannot exceed available moves |
| Player comparison | Both profiles loaded; absent data/no matches handled explicitly |
| Login/logout | Demo session persists after refresh and clears on logout |
| Protected route | Unauthenticated users redirect to login |
| Favorites | Add/remove and persist per demo account |
| API rate limit | UI explains delay and respects the required wait |
| Responsive layout | Navigation, charts, forms and board remain usable on narrow screens |

### Definition of done

- [ ] Story acceptance criteria pass.
- [ ] UI, service logic, validation, loading/empty/error states are complete.
- [ ] Relevant tests pass and the production build succeeds.
- [ ] Responsive and keyboard-accessible interaction verified.
- [ ] Teammate reviews the pull request.
- [ ] Documentation and issue status are updated.

## Known limitations

- Browser-only demo authentication is not real authorization or a secure account system. Accounts and saved content live in one browser and aren't shared between devices.
- Lichess API availability, rate limits, and browser cross-origin policies can constrain functionality. After an HTTP 429 the app waits a full minute before sending any request.
- While developing, Lichess's game export (`/api/games/user/…`) sometimes answered automated test tools with HTTP 404 for players who exist. If the game list or openings page says a player has no games, check in a normal browser before assuming a bug.
- Statistics are limited to available data and selected game samples (the last 50 to 100 games); missing analysis is not a zero score.
- The game list filters by opponent and result only, and the game viewer doesn't show ratings, opening, outcome or a move list (see [Core features](#core-features)).
- Game replay supports standard chess only; other variants and custom starting positions aren't checked for or supported.
- On desktop windows around 1200px wide, the bottom row of pieces extends below the board: the pieces are drawn at a fixed size while the squares shrink with the window.
- Opening Explorer authentication, engine analysis, AI coaching and any cloud persistence are outside the project's scope.
- No real-time game playing or live-game assistance is planned.

## Resources

- [Lichess API documentation](https://lichess.org/api)
- [Lichess API usage tips](https://lichess.org/page/api-tips)
- [React documentation](https://react.dev/)
- [TypeScript documentation](https://www.typescriptlang.org/docs/)
- [Vite documentation](https://vite.dev/)
- [React Router](https://reactrouter.com/)
- [Material UI](https://mui.com/material-ui/)
- [MUI X Charts](https://mui.com/x/react-charts/)
- [Vitest](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [ChessIQ project board](https://github.com/users/OppositeMusical/projects/3/views/1)

ChessIQ is an independent educational project using public Lichess data; it is not affiliated with or endorsed by Lichess.
