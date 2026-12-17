import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { aplicarContraste, aplicarTema } from './progress/opciones.js'
import { registrarServiceWorker } from './pwa/registrar.js'

aplicarTema() // por si index.html no pudo (p. ej. sin localStorage)
aplicarContraste()
registrarServiceWorker() // app instalable y sin internet
// Que el navegador no borre el progreso por falta de espacio (Chrome y Android lo conceden a una app instalada o usada).
navigator.storage?.persist?.().catch(() => {})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
