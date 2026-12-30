import React from 'react'
import Hero from './components/landing/Hero'
import AuthProvider from './context/AuthProvider'


const App = () => {
  return (
    <AuthProvider>
      <div>
        <Hero />
      </div>
    </AuthProvider>
  )
}

export default App
