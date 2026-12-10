import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { aplicarAjustes, obtenerAjustes } from './servicios/servicioAccesibilidad'
import { aplicarTema, obtenerTema } from './servicios/servicioTema'

// Pone el modo claro u oscuro y los ajustes de accesibilidad antes de pintar la pagina
aplicarTema(obtenerTema())
aplicarAjustes(obtenerAjustes())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
