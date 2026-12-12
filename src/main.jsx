import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './styles.css'
import './public.css'
import './enhancements.css'
import './movies.css'
import './campus-landing.css'
import ErrorBoundary from './components/ErrorBoundary'

createRoot(document.getElementById('root')).render(
  <React.StrictMode><ErrorBoundary><App /></ErrorBoundary></React.StrictMode>
)
