# DevFlow

DevFlow is a full-stack sprint and task management app for student teams and small developer squads. It combines a Kanban board, sprint metrics and GitHub activity without the clutter of large project management tools.

- **Live app:** https://devflow-nine-gamma.vercel.app
- **Repository:** https://github.com/adelsolorenzohmi-cloud/devflow
- **Project board:** https://github.com/users/adelsolorenzohmi-cloud/projects/3

## Team

- Adelso Tzep (Team Leader)
- Masango Dewheretsoko

[![Live App - Vercel](https://img.shields.io/badge/LIVE%20APP-VERCEL-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://devflow-nine-gamma.vercel.app)
[![GitHub Repository](https://img.shields.io/badge/GITHUB-REPOSITORY-1D4ED8?style=for-the-badge&logo=github&logoColor=white)](https://github.com/adelsolorenzohmi-cloud/devflow)
[![Next.js App Router](https://img.shields.io/badge/NEXT.JS-APP%20ROUTER-0F172A?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://devflow-nine-gamma.vercel.app)
[![Prisma PostgreSQL](https://img.shields.io/badge/PRISMA-POSTGRESQL-0F766E?style=for-the-badge&logo=postgresql&logoColor=white)](https://devflow-nine-gamma.vercel.app)
[![Auth.js Protected](https://img.shields.io/badge/AUTH.JS-PROTECTED-9F1239?style=for-the-badge&logo=shield&logoColor=white)](https://devflow-nine-gamma.vercel.app)

## Features

- Sign up, log in, log out and protected routes
- Create, view, edit and delete tasks and sprints
- Drag-and-drop Kanban board with search and filters
- Task assignment, priorities and story points
- Sprint progress gauge and velocity chart
- Team page, profile photo and settings
- GitHub commit and pull request feed

## Tech Stack

Next.js (App Router), React, TypeScript, Tailwind CSS, Prisma, PostgreSQL (Neon in production), Auth.js and Vercel.

## Product Demo

1. Open the live app and select **Sign up**.
2. On **Overview**, create a sprint with the status **Active**.
3. Create a task, choose story points and an assignee.
4. Drag the task to **Done**.
5. Review the progress and velocity chart (refresh to update the sidebar gauge).
6. Visit **Team** and **Settings**.

## Local Setup

Requirements: Node.js 20.9 or newer and PostgreSQL.

```bash
git clone https://github.com/adelsolorenzohmi-cloud/devflow.git
cd devflow
npm install
```

Copy `.env.example` to `.env` and set:

- `DATABASE_URL`: your PostgreSQL connection string
- `AUTH_SECRET`: a random 32-byte base64 string

Then run:

```bash
npx prisma db push
npm run dev
```

Open http://localhost:3000. Never commit your `.env` file.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Generate Prisma Client and build |
| `npm run lint` | Check code quality |
| `npm run format` | Format the code with Prettier |

## Deployment (Vercel)

1. Create a Neon PostgreSQL database from Vercel Storage.
2. Create the tables by running `npx prisma db push` with `DATABASE_URL` set to the direct (unpooled) connection string.
3. Import the GitHub repository into Vercel.
4. Add `DATABASE_URL` (pooled connection string) and `AUTH_SECRET` as environment variables.
5. Deploy. Merges into `main` deploy to production.

When the Prisma schema changes, update the production database before merging.

## API Routes

All routes require a logged-in user, except registration and authentication.

| Route | Methods | Description |
| --- | --- | --- |
| `/api/auth/[...nextauth]` | GET, POST | Auth.js login, logout and session |
| `/api/register` | POST | Create an account |
| `/api/tasks` | GET, POST | List (filter by `priority`, `status`, `sprintId`) or create tasks |
| `/api/tasks/[id]` | GET, PATCH, DELETE | View, update or delete a task |
| `/api/sprints` | GET, POST | List or create sprints |
| `/api/sprints/[id]` | GET, PATCH, DELETE | View, update or delete a sprint |
| `/api/users` | GET | List team members |
| `/api/profile` | GET, PATCH | View or update your name and photo |
| `/api/github` | GET | Recent pull requests and commits |

## Known Issues

- There are no separate team workspaces: every registered user can see and change all tasks and sprints, and see member names and emails. Use test data only.
- Registration is open to anyone.
- Drag-and-drop may not work on touch screens; use the buttons on each card.
- The sidebar gauge refreshes on page change, not immediately after a task moves.
- A new name appears in the top bar after logging in again.
- The GitHub feed is cached and subject to GitHub's public rate limit.
- `npm audit` reports warnings in Prisma tooling that require a breaking upgrade.
- There are no automated tests.

## Future Opportunities

- Team workspaces and role-based permissions
- Notifications
- Automated tests
- Touch-friendly drag-and-drop
