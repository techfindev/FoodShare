# FoodShare

FoodShare is a React + Vite frontend connected to the existing Express API and MongoDB database. The current screen loads saved food listings, lets a donor add a listing, and supports text, location, and status filters.

## Run the app locally

Open two terminals in VS Code.

### Terminal 1 — backend

```powershell
cd C:\Users\Admin\OneDrive\Desktop\FoodShare\backend
npm run dev
```

The backend reads `MONGODB_URI` from `backend\.env` and starts on port `5000` by default. Keep that file private; do not paste its contents into chat or commit it to Git.

### Terminal 2 — frontend

```powershell
cd C:\Users\Admin\OneDrive\Desktop\FoodShare\frontend
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). The frontend calls `http://localhost:5000/api/foods`. If the backend runs at a different origin, set `VITE_API_URL` in `frontend\.env` to that origin only, for example `http://localhost:5001` (do not put database credentials there).

## How the existing database flow works

1. `src/App.jsx` sends `GET /api/foods` with `fetch`.
2. `backend/server.js` calls `Food.find()` through the existing Mongoose model.
3. Express returns `{ count, foods }` as JSON, and React renders those database records as food cards.
4. The donation form sends `POST /api/foods` with `title`, `quantity`, `location`, and `description`.
5. Express validates and saves the new document through `Food.create()`. The frontend reloads the list from the API after saving.

The impact numbers, location options, and food cards are based on API data; the app does not seed sample food records.

## Current scope

- **Working:** database-backed food list, donation form, loading/error/empty/success states, client-side search, location/status filters, food details dialog, responsive navigation/layout.
- **Not implemented yet:** account registration/login, donor/recipient roles, food requests, dashboards, admin operations, pagination, and category filtering. These need corresponding backend models/routes and are intentionally not presented as working controls.

Tailwind CSS is integrated with the Vite plugin. Component-specific styling remains in `src/App.css` and `src/components/Navbar.css`.

## Verify

```powershell
npm run lint
npm run build
```

