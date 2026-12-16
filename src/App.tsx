/**
 * App: the route table. Maps each URL to the page component that should show.
 *
 * The routes are nested:
 *   AppLayout (header and nav, on every page)
 *   ├── public pages (anyone can view)
 *   ├── ProtectedRoute (redirects to /login if not logged in)
 *   │   └── dashboard, favorites
 *   └── "*" (anything that didn't match → Not found)
 *
 * Paths here have no leading "/" because they're relative to the parent route ("/").
 * ":username" and ":gameId" are URL parameters: a page reads them with
 * useParams(), e.g. /players/magnus → { username: 'magnus' }.
 *
 * Pages that haven't been built yet use PlaceholderPage. Replace them with real
 * page components as each feature is built.
 */
import { Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { PlaceholderPage } from "./components/common/PlaceholderPage";
import { Login } from "./pages/Login";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { Register } from "./pages/Register";
import { PlayerProfile } from "./pages/PlayerProfile";
import { Players } from "./pages/Players";
import { Compare } from "./pages/Compare";
import GameViewer from './pages/GameViewer'
import GameFinder from "./pages/GameFinder";
import { Dashboard } from "./pages/Dashboard";
import { Favorites } from "./pages/Favorites";
import { Leaderboards } from "./pages/leaderboards";
import { Openings } from "./pages/Openings";

export default function App() {
  return (
    <Routes>
      {/* A route with only an `element` (no path) is a "layout route": it wraps its children. */}
      <Route element={<AppLayout />}>
        {/* `index` = the page shown at exactly "/". */}
        <Route index element={<PlaceholderPage title="ChessIQ" />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        {/* Player Intelligence (Dev 1) */}
        <Route path="players" element={<Players />} />
        <Route path="players/:username" element={<PlayerProfile />} />

        {/* Game Intelligence (Dev 2) */}
        <Route
          path="players/:username/games"
          element={<GameFinder />}
        />
        <Route
          path="players/:username/openings"
          element={<Openings />}
        />
        <Route
          path="leaderboards"
          element={<Leaderboards />}
        />
        <Route
          path="games/:gameId"
          element={<GameViewer />}
        />

        {/* User Intelligence (Dev 3) */}
        <Route path="compare" element={<Compare />} />

        {/* Everything inside this route requires login (US-39). */}
        <Route element={<ProtectedRoute />}>
          {/* Epic 9: personalized dashboard (US-47) and favorites (US-48, US-49). */}
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="favorites" element={<Favorites />} />
        </Route>

        {/* "*" matches any URL not matched above. */}
        <Route path="*" element={<PlaceholderPage title="Page not found" />} />
      </Route>
    </Routes>
  );
}
