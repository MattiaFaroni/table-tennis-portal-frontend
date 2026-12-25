<h1 align="center">Table Tennis Portal Frontend</h1>

<p align="center">
<img width="70" src="public/android-chrome-192x192.png" alt="Table Tennis Portal logo">
</p>

<p align="center">
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=fff" alt="TypeScript">
<img src="https://img.shields.io/badge/React-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB" alt="React">
<img src="https://img.shields.io/badge/Tailwind%20CSS-%2338B2AC.svg?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind">
<img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=fff" alt="Vite">
</p>

---

React frontend for the Table Tennis Portal, a web application for tracking table-tennis matches, player statistics and rankings. It is built with React and TypeScript, bundled with Vite, and styled with Tailwind CSS.

## Prerequisites

- Node.js 24 or later (includes npm)

## Features

- The personal dashboard shows profile and avatar management, singles and doubles ratings, match statistics, win streaks, weekly Elo changes and rating history charts.
- Match history can be searched by player and opponent, filtered by match type and result, and browsed with pagination; player-versus-player head-to-head statistics are also available.
- Singles and doubles leaderboards are available alongside a searchable player directory. Player profiles show match statistics, the latest match and rating history.
- Administrators can create and cancel matches, create users, disable or reactivate accounts, reset passwords and configure Elo K-factors.
- The responsive interface includes reusable navigation, forms, tables and dialogs, and loads routes on demand.

## Architecture

The source is organized by feature so that page-level behavior, data hooks and feature-specific components stay close together. Shared application infrastructure and visual primitives live in separate top-level folders:

```text
src/
├── api/          API client modules and generated OpenAPI schema types
├── components/   Shared application layout and reusable UI primitives
├── features/     Feature pages, components and data hooks
├── hooks/        Hooks shared across features
├── lib/          Runtime configuration and shared clients/utilities
├── routes/       Route definitions and authentication/role guards
├── store/        Zustand authentication store
└── types/        Shared application types
```

Feature folders include auth, dashboard, matches, rankings, users and admin; each groups relevant pages, components and hooks. Route definitions in `routes/AppRoutes.tsx` apply shared authentication and role guards.

API modules use `openapi-fetch` with types generated from the backend OpenAPI schema. TanStack Query manages server data and refreshes affected views after changes; Zustand holds client-side authentication state.

## Configuration

The frontend reads the following environment values. During Vite development, prefix each name with `VITE_` (for example, `VITE_API_BASE_URL`). In the production container, the unprefixed names are applied at startup through `env.js`.

| Variable       | Purpose              | Default  |
| -------------- | -------------------- | -------- |
| `API_BASE_URL` | Backend API base URL | Required |

`API_BASE_URL` is required in production; the development configuration defaults to `http://localhost:8080`.

## Routes

| Route                   | Access        | Purpose                                                                                       |
| ----------------------- | ------------- | --------------------------------------------------------------------------------------------- |
| `/login`                | Public        | Authenticates with the backend and establishes the user session.                              |
| `/auth/change-password` | Public flow   | Completes the mandatory password change for first-login accounts.                             |
| `/dashboard`            | Authenticated | Shows the current user's profile, ratings and performance statistics.                         |
| `/matches`              | Authenticated | Browses match history and provides match-related actions according to the user's permissions. |
| `/rankings`             | Authenticated | Displays singles and doubles ranking tables.                                                  |
| `/users`                | Authenticated | Searches the player directory and opens player profiles and statistics.                       |
| `/manage`               | Administrator | Provides Elo configuration, disabled-user and password-reset tools.                           |

Unknown paths are redirected to `/dashboard`.

## Security

- Access and administrator routes are guarded in the frontend; the backend remains responsible for enforcing authorization.
- API requests send the access token as a bearer token and include credentials for the HttpOnly refresh cookie. On an unauthorized response, the client attempts one token refresh and request retry; if either fails, it clears the session and redirects to `/login`.
- Session state is held in memory and restored at startup through the backend. Token validation, cookie policy and password security are handled by the backend; use HTTPS in production.

## Screenshots

Screenshots of the main portal pages; click a link to view the full-size image.

- [Login](screenshots/login.png)
- [Dashboard](screenshots/dashboard.png)
- [Matches](screenshots/matches.png)
- [Rankings](screenshots/rankings.png)
- [Users](screenshots/users.png)
- [Manage](screenshots/manage.png)
