import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'react-toastify/dist/ReactToastify.css'
import './index.css'
import App from './App.jsx'
import { ToastContainer } from 'react-toastify'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    <ToastContainer
      position="top-right"
      autoClose={2800}
      hideProgressBar
      closeButton={false}
      newestOnTop
      theme="light"
      toastClassName="shelf-toast"
    />
  </StrictMode>,
)
