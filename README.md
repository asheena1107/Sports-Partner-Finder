# Sports Partner Finder (MERN + Vite)

Find players, host matches and manage join requests.

## Structure
```
sports-partner-finder/
├── backend/      Express + MongoDB (Mongoose) API
│   ├── index.js
│   └── src/ (server.js, models/, routes/, middleware/)
└── frontend/     React + Vite
    └── src/ (App.jsx, api.js, components/)
```

## 1. Backend
```bash
cd backend
npm install
# edit .env if your MongoDB is not at localhost (e.g. use a MongoDB Atlas URI)
npm run dev
```
Runs on http://localhost:5000

## 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on http://localhost:5173 (requests to `/api` are proxied to the backend).

## Modules
| Page | What it does |
|------|--------------|
| Login / Sign up | JWT authentication, passwords hashed with bcrypt |
| Dashboard | Stats + open matches from other people, with "Request to join" |
| Add Player | Add and browse players, filter by sport and city |
| Create Match | Host a match (sport, date, time, place, players needed) |
| Join Requests | Received (accept / decline) and Sent (track / cancel) |
| My Matches | Matches you host and matches you joined |
| Logout | Button in the sidebar clears the session |

## API summary
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/users/stats`
- `GET/POST /api/players`, `DELETE /api/players/:id`
- `GET/POST /api/matches`, `GET /api/matches/mine`, `POST /api/matches/:id/join`, `DELETE /api/matches/:id`
- `GET /api/requests/received`, `GET /api/requests/sent`, `PUT /api/requests/:id`, `DELETE /api/requests/:id`
