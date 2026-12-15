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
