## Version 1.1.2

**Release Date:** 2026-12-30

### Improvements

- Split head-to-head statistics into singles and doubles, with responsive cards styled to match the match type badges.
- Prevented selecting the filtered player as their own opponent.

## Version 1.1.1

**Release Date:** 2026-12-29

### New Features

- Refined the matches table, including clearer highlighting for the player selected by the filter.
- Added a footer to the login page and polished its layout.

## Version 1.1.0

**Release Date:** 2026-12-26

### New Features

- Show match winners first and highlight the filtered player in match results.
- Highlight the current player in match and ranking tables.
- Unified table layouts and refined card and navigation shadows for a more consistent interface.
- Updated project dependencies, dependency-check automation and Docker configuration.

### Dependency Versions

Exact resolved versions from `package-lock.json`:

- **React Router:** 7.18.8
- **TanStack Query:** 5.108.9
- **Zustand:** 5.1.1
- **Radix UI:** 1.9.1
- **Lucide React:** 1.96.0
- **Vite:** 8.4.6

## Version 1.0.0

**Release Date:** 2026-12-15

### New Features

- Implemented login, logout, session restoration and token refresh, with a forced password-change flow for first-login accounts.
- Added responsive dashboards with singles and doubles ratings, match and win statistics, weekly Elo changes, win streaks, rating charts and empty states.
- Added match filters for type, result and players, head-to-head statistics, and paginated match and ranking views that adapt their page size to the available screen space.
- Added administrator tools to create and cancel matches, create and disable users, reset passwords and configure Elo settings.
- Added avatar uploads with cropping and generated fallback avatars, plus player profiles with singles/doubles statistics, recent-match details and rating charts.
- Added reusable UI components for cards, forms, tables, dialogs, navigation and success notifications.
- Added lazy loading for application routes to reduce the initial bundle size.

### Dependency Versions

Exact resolved versions from `package-lock.json`:

- **React:** 19.3.1
- **React DOM:** 19.3.1
- **React Router:** 7.18.7
- **TanStack Query:** 5.108.6
- **Zustand:** 5.1.0
- **Tailwind CSS:** 4.3.5
- **Radix UI:** 1.8.2
- **Recharts:** 3.11.3
- **OpenAPI Fetch:** 0.17.0
- **Lucide React:** 1.88.0
- **TypeScript:** 5.9.3
- **Vite:** 8.4.1
