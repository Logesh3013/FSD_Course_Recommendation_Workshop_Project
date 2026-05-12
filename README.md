# Course Recommendation Platform (MERN)

Personalized course recommendations from **tag overlap** plus **average rating**:

`score = (number of matching tags) + (averageRating / 5)`

## Prerequisites

- Node.js 18+
- MongoDB running locally (default URI: `mongodb://127.0.0.1:27017/course_recommendation`)

## Backend

```text
cd backend
copy .env.example .env
npm install
npm run seed
npm run dev
```

API base: `http://localhost:5000`

Seeded accounts:

- Admin: `admin@example.com` / `admin123` (can add courses via API or dashboard form)
- Demo user: `demo@example.com` / `user123`

## Frontend

```text
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` to the backend.

## Project layout

- `backend/` — Express, Mongoose, JWT, MVC-style `models`, `controllers`, `routes`, `middleware`
- `frontend/` — React (Vite), `src/pages`, `src/components`, `src/services`, `src/App.js` (re-exports `App.jsx`)

## API summary

| Method | Path | Notes |
|--------|------|--------|
| POST | `/api/auth/register` | Body: `name`, `email`, `password`, optional `interests` |
| POST | `/api/auth/login` | Returns JWT |
| PATCH | `/api/auth/interests` | Auth required; update `interests` array |
| GET | `/api/courses` | Query: `tag`, `search`, `sort` (`top-rated`, `trending`) |
| GET | `/api/courses/top-rated` | Top rated by `averageRating` |
| GET | `/api/courses/trending` | By `reviewCount` |
| POST | `/api/courses` | Auth + **admin** only |
| POST | `/api/reviews` | Auth; one review per user per course |
| GET | `/api/reviews/mine` | Auth; course IDs you reviewed |
| GET | `/api/recommendations/:userId` | Auth; must match JWT user |
