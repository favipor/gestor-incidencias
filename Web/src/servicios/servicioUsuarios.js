import { URL_API } from './configuracion';
import { cerrarSesion, obtenerToken } from './servicioSesion';

// Hace una peticion a la API de usuarios con el token y comprueba la respuesta. Recibe la ruta, el metodo y los datos (si hay). Devuelve la respuesta o lanza un error con el motivo
async function enviarPeticion(ruta, metodo, datos) {
  const opciones = {
    method: metodo,
    headers: { Authorization: 'Bearer ' + obtenerToken() },
  };
  if (datos) {
    opciones.headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(datos);
  }

  let respuesta;
  try {
    respuesta = await fetch(URL_API + ruta, opciones);
  } catch {
    throw new Error('No se ha podido conectar con el servidor. ¿Está arrancada la API?');
  }

  if (respuesta.status === 401) {
    cerrarSesion();
    window.location.href = '/';
    throw new Error('La sesión ha caducado');
  }
  if (respuesta.status === 403) {
    throw new Error('No tienes permiso para hacer esto');
  }
  // 400 y 404: la API manda el motivo en texto (email repetido, usuario con incidencias...)
  if (respuesta.status === 400 || respuesta.status === 404) {
    throw new Error(await respuesta.text());
  }
  if (!respuesta.ok) {
    throw new Error('Ha ocurrido un error en el servidor');
  }

  return respuesta;
}

// Pide todos los usuarios (solo administrador). Sin parametros. Devuelve la lista
export async function listarUsuarios() {
  const respuesta = await enviarPeticion('/usuarios', 'GET');
  return await respuesta.json();
}

// Crea un usuario. Recibe los datos del formulario. Devuelve el codigo del usuario nuevo
export async function crearUsuario(datos) {
  const respuesta = await enviarPeticion('/usuarios', 'POST', datos);
  return await respuesta.json();
}

// Guarda los cambios de un usuario. Recibe el codigo y los datos (contrasena vacia = no se cambia). No devuelve nada
export async function editarUsuario(codigo, datos) {
  await enviarPeticion('/usuarios/' + codigo, 'PUT', datos);
}

// Borra un usuario y sus comentarios (la API no deja si tiene incidencias). Recibe el codigo. No devuelve nada
export async function borrarUsuario(codigo) {
  await enviarPeticion('/usuarios/' + codigo, 'DELETE');
}
