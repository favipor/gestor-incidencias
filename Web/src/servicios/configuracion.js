// Direccion del servidor de la API (en Docker se lee de .env.production)
const URL_SERVIDOR = import.meta.env.VITE_URL_SERVIDOR ?? 'http://localhost:5250';

// Direccion de la API
export const URL_API = URL_SERVIDOR + '/api';

// Direccion donde la API deja ver los logos de los proyectos (carpeta wwwroot/logos)
export const URL_LOGOS = URL_SERVIDOR + '/logos/';

// Direccion donde la API deja ver los archivos adjuntos (carpeta wwwroot/adjuntos)
export const URL_ADJUNTOS = URL_SERVIDOR + '/adjuntos/';
