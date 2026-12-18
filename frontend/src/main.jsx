
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BusinessDataProvider } from './context/BusinessDataContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BusinessDataProvider>
      <App />
    </BusinessDataProvider>
  </StrictMode>
)
