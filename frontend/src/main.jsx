import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { EmergencyProvider } from './contexts/EmergencyContext.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <EmergencyProvider>
      <App />
    </EmergencyProvider>
  </React.StrictMode>,
)