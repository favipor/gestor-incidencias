// Nombres con los que se guarda la sesion en el navegador (localStorage)
const CLAVE_USUARIO = 'usuarioSesion';
const CLAVE_TOKEN = 'tokenSesion';

// Guarda en el navegador el usuario y su token. Recibe el usuario y el token. No devuelve nada
export function guardarSesion(usuario, token) {
  localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
  localStorage.setItem(CLAVE_TOKEN, token);
}

// Lee el usuario que ha iniciado sesion. Sin parametros. Devuelve el usuario, o null si no hay sesion (o falta el token)
export function obtenerSesion() {
  try {
    const texto = localStorage.getItem(CLAVE_USUARIO);
    if (!texto || !localStorage.getItem(CLAVE_TOKEN)) {
      return null;
    }
    return JSON.parse(texto);
  } catch {
    return null;
  }
}

// Lee el token para enviarlo a la API. Sin parametros. Devuelve el token, o null si no hay
export function obtenerToken() {
  return localStorage.getItem(CLAVE_TOKEN);
}

// Borra la sesion del navegador. Sin parametros. No devuelve nada
export function cerrarSesion() {
  localStorage.removeItem(CLAVE_USUARIO);
  localStorage.removeItem(CLAVE_TOKEN);
}

// Dice a que pagina tiene que ir cada rol. Recibe el rol. Devuelve la ruta de su pagina
export function paginaSegunRol(rol) {
  return rol === 'CLIENTE' ? '/cliente' : '/trabajador';
}
