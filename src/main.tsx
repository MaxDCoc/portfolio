import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque/standard.css'
import '@fontsource-variable/doto/full.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/print.css'
import { App } from './App'

// A note for whoever opens the console, as the award-site portfolios do.
console.log(
  '%cHola!%c Curious how this site is built? The code is open: https://github.com/MaxDCoc/portfolio',
  'background:#ff8719;color:#0e1014;font-weight:800;padding:2px 8px;border-radius:999px',
  'font-weight:600',
)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
