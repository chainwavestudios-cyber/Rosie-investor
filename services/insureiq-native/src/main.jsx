import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import {installRosieBrandRuntime} from '@/lib/rosieBrandRuntime'
installRosieBrandRuntime()
import '@/UnderwriterTheme.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
