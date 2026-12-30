import { Route, Routes } from 'react-router-dom'
import Hero from './components/landing/Hero'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import Forbidden from './pages/Forbidden'
import Login from './pages/Login'
import Register from './pages/Register'
import GuestRoute from './routes/GuestRoute'
import ProtectedRoute from './routes/ProtectedRoute'

const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Hero />} />
      <Route path="/403" element={<Forbidden />} />
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
      <Route
        element={
          <ProtectedRoute
            allowedRoles={["reader", "library_admin", "system_admin"]}
          />
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>
      <Route element={<ProtectedRoute allowedRoles={["library_admin", "system_admin"]} />}>
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>
    </Routes>

      )
}

export default App
