import React from 'react'
import Home from './pages/Home'
import Admin from './pages/Admin'

const App = () => {
  return window.location.pathname.replace(/\/$/, '').endsWith('/admin')
    ? <Admin />
    : <Home />
}

export default App
