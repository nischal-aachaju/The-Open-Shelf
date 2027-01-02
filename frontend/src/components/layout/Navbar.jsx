import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../ui/Button'
import { useAuth } from '../../hooks/useAuth'

const AVATAR_URL = 'https://i.pravatar.cc/80?img=12'

export default function Navbar() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')

  async function handleLogout() {
    setIsLoggingOut(true)
    setLogoutError('')
    try {
      await logout()
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(error.message || 'Unable to log out.')
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <header className='relative z-10 flex min-h-14 w-full items-center justify-between gap-4 border-b border-[#eee3dc] bg-[#fffaf7] px-5 py-2 sm:px-8'>
      <Link className='flex min-w-0 items-center gap-2.5' to='/'>
        <img className='h-9 w-9 object-contain' src='https://res.cloudinary.com/csazkg1q/image/upload/f_auto,q_auto/theopenshelflogo.png' alt='The Open Shelf' />
        <span className='hidden min-w-0 sm:block'>
          <strong className='block truncate font-serif text-sm text-[#211a16]'>The Open Shelf</strong>
          <small className='block text-[8px] uppercase tracking-[0.12em] text-[#9a8980]'>Community library network</small>
        </span>
      </Link>

      <nav className='hidden items-center gap-1 text-[11px] text-[#4d4039] lg:flex' aria-label='Main navigation'>
        <a className='rounded-lg bg-[#f8e9e0] px-3 py-2 font-semibold text-[#8c4a28]' href='#catalogue'>Explore Catalogue</a>
        <a className='rounded-lg px-3 py-2 hover:bg-[#f8eee9]' href='#libraries'>Nearby Libraries</a>
        {user && <a className='rounded-lg px-3 py-2 hover:bg-[#f8eee9]' href='#shelf'>My Shelf <span className='ml-1 rounded-full bg-[#dceede] px-1.5 py-0.5 text-[9px] text-[#527257]'>2 holds</span></a>}
        {user?.role === 'system_admin' && <Link className='rounded-lg px-3 py-2 hover:bg-[#f8eee9]' to='/admin'>Admin dashboard</Link>}
        {user?.role === 'library_admin' && <Link className='rounded-lg px-3 py-2 hover:bg-[#f8eee9]' to='/my-library'>My library</Link>}
      </nav>

      <div className='flex shrink-0 items-center justify-end gap-2 sm:gap-3'>
        {loading ? (
          <span className='text-sm text-slate-600' role='status'>Checking session...</span>
        ) : user ? (
          <div className='group relative'>
            <button type='button' className='flex max-w-44 items-center gap-2 rounded-full border border-[#eaded7] bg-white py-1.5 pl-1.5 pr-3 text-left shadow-sm' aria-label='Open account menu'>
              <img className='h-8 w-8 rounded-full object-cover' src={AVATAR_URL} alt='' />
              <span className='min-w-0'>
                <span className='block truncate text-[10px] font-semibold text-[#30251f]' title={user.name}>{user.name}</span>
                <span className='block text-[8px] text-[#8b7d75]'>{user.role === 'system_admin' ? 'System admin' : user.role === 'library_admin' ? 'Librarian' : 'Patron'}</span>
              </span>
            </button>
            <div className='invisible absolute right-0 top-full z-30 mt-2 w-48 translate-y-1 rounded-xl border border-[#eaded7] bg-white p-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100'>
              <Link className='block rounded-lg px-3 py-2 text-sm text-[#40352f] hover:bg-[#fff1e9]' to='/dashboard'>Dashboard</Link>
              {user.role === 'system_admin' && <Link className='block rounded-lg px-3 py-2 text-sm text-[#40352f] hover:bg-[#fff1e9]' to='/admin'>Admin dashboard</Link>}
              {user.role === 'library_admin' && <Link className='block rounded-lg px-3 py-2 text-sm text-[#40352f] hover:bg-[#fff1e9]' to='/my-library'>My library</Link>}
              <button type='button' className='mt-1 block w-full rounded-lg bg-red-100 px-3 py-2 text-left text-sm font-medium text-red-700 hover:bg-red-200 disabled:opacity-60' onClick={handleLogout} disabled={isLoggingOut}>
                {isLoggingOut ? 'Logging out...' : 'Log out'}
              </button>
            </div>
          </div>
        ) : (
          <>
            <Button as={Link} to='/login' variant='light'>Log in</Button>
            <Button as={Link} to='/register' variant='light'>Sign up</Button>
          </>
        )}
        <button className='h-9 px-1 lg:hidden' type='button' aria-label='Open menu'>
          <span className='text-xl text-[#4d4039]' aria-hidden='true'>☰</span>
        </button>
      </div>
      {logoutError && <p className='absolute right-5 top-16 z-10 rounded-lg bg-white px-3 py-2 text-sm text-red-600 shadow' role='alert'>{logoutError}</p>}
    </header>
  )
}
