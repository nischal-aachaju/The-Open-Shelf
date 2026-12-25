import Button from '../ui/Button'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'

const Navbar = () => {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  const mbl_navbar=()=>{
    
  }

  const handleLogout = async () => {
    setIsLoggingOut(true)
    setLogoutError('')
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(error.message || 'Unable to log out. Please try again.')
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div className='relative min-h-14 w-full px-5 py-2 bg-navbar flex flex-row items-center justify-between gap-3' >
      <img className='h-12 ' src="https://res.cloudinary.com/csazkg1q/image/upload/f_auto,q_auto/theopenshelflogo.png" alt="The Open shelf" />
      <div className='flex flex-wrap items-center justify-end gap-2 sm:gap-3'>
        {loading ? (
          <span className='text-sm text-slate-600' role='status'>Checking session…</span>
        ) : user ? (
          <>
            <span className='max-w-32 truncate text-sm font-medium text-slate-700 sm:max-w-48' title={user.name}>
              {user.name}
            </span>
            <Button type='button' variant='light' onClick={handleLogout} disabled={isLoggingOut}>
              {isLoggingOut ? 'Logging out…' : 'Log out'}
            </Button>
          </>
        ) : (
          <>
            <Button as={Link} to="/login" variant='light'>Log in</Button>
            <Button as={Link} to="/register" variant='light'>Sign up</Button>
          </>
        )}
        <button className='h-12' onClick={mbl_navbar}>
          <img className='h-8' src="src\assets\menu.png" alt="menu" />
        </button>
      </div>
      {logoutError && (
        <p className='absolute right-5 top-16 z-10 rounded-lg bg-white px-3 py-2 text-sm text-red-600 shadow' role='alert'>
          {logoutError}
        </p>
      )}
    </div>
  )
}

export default Navbar
