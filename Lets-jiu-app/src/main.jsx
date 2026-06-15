import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import MainFrame from './MainFrame.jsx'
import Copy from './Copy.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MainFrame />
    {/* <Copy /> */}
  </StrictMode>,
)
