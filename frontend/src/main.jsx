import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'react-toastify/dist/ReactToastify.css'
import './index.css'
import App from './App.jsx'
import { ToastContainer } from 'react-toastify'
import { BrowserRouter } from 'react-router-dom'
import AuthProvider from './context/AuthProvider.jsx'
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <ToastContainer
      position="button-right"
      autoClose={3000}
      hideProgressBar
      closeButton={false}
      newestOnTop
      theme="light"
      toastClassName="shelf-toast"
    />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
