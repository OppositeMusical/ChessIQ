import { Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { PlaceholderPage } from './components/common/PlaceholderPage'
import { Login } from './pages/Login'
import { ProtectedRoute } from './routes/ProtectedRoute'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<PlaceholderPage title="ChessIQ" />} />
        <Route path="login" element={<Login />} />
        <Route path="players" element={<PlaceholderPage title="Player search" />} />
        <Route path="players/:username" element={<PlaceholderPage title="Player profile" />} />
        <Route path="players/:username/games" element={<PlaceholderPage title="Game history" />} />
        <Route path="players/:username/openings" element={<PlaceholderPage title="Openings" />} />
        <Route path="leaderboards" element={<PlaceholderPage title="Leaderboards" />} />
        <Route path="games/:gameId" element={<PlaceholderPage title="Game analysis" />} />
        <Route path="compare" element={<PlaceholderPage title="Compare players" />} />

        <Route element={<ProtectedRoute />}>
          <Route path="dashboard" element={<PlaceholderPage title="Dashboard" />} />
          <Route path="favorites" element={<PlaceholderPage title="Favorites" />} />
        </Route>

        <Route path="*" element={<PlaceholderPage title="Page not found" />} />
      </Route>
    </Routes>
  )
}