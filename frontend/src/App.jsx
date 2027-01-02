import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import MyLibrary from './pages/MyLibrary'
import Forbidden from './pages/Forbidden'
import Login from './pages/Login'
import Register from './pages/Register'
import GuestRoute from './routes/GuestRoute'
import ProtectedRoute from './routes/ProtectedRoute'
import Layout from './components/layout/Layout'

const App = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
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
        <Route element={<ProtectedRoute allowedRoles={["system_admin"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={["library_admin"]} />}>
          <Route path="/my-library" element={<MyLibrary />} />
        </Route>
      </Route>
    </Routes>

      )
}

export default App
