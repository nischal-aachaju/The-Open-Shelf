import { Route, Routes } from 'react-router-dom'
import Hero from './components/landing/Hero'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import GuestRoute from './routes/GuestRoute'
import ProtectedRoute from './routes/ProtectedRoute'

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Hero />} />
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>
    </Routes>
  )
}

export default App
