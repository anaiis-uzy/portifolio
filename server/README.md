Server (Node/Express)

Run locally:

1. Open a terminal in `server` directory
2. Install deps (already done): `npm install`
3. Dev mode with reload: `npm run dev`
4. Prod mode: `npm start`

Endpoints:
- GET `/health` -> health check
- GET `/api/users` -> list users (no passwords)
- POST `/api/register` -> body: `{ name, email, password }`
- DELETE `/api/users/:id` -> remove user by id

Storage: JSON file at `server/data/users.json` is created automatically.




