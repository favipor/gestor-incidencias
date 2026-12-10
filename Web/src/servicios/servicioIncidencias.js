import { URL_API } from './configuracion';
import { cerrarSesion, obtenerToken } from './servicioSesion';

// Hace una peticion a la API con el token y comprueba la respuesta. Recibe la ruta, el metodo y los datos (si hay). Devuelve la respuesta o lanza un error con el motivo
async function enviarPeticion(ruta, metodo, datos) {
  const opciones = {
    method: metodo,
    headers: { Authorization: 'Bearer ' + obtenerToken() },
  };
  // Si hay archivos (FormData) se mandan tal cual; si son datos normales, en JSON
  if (datos instanceof FormData) {
    opciones.body = datos;
  } else if (datos) {
    opciones.headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(datos);
  }

  let respuesta;
  try {
    respuesta = await fetch(URL_API + ruta, opciones);
  } catch {
    throw new Error('No se ha podido conectar con el servidor. ¿Está arrancada la API?');
  }

  // 401 = el token no vale o ha caducado: se cierra la sesion y se vuelve al login
  if (respuesta.status === 401) {
    cerrarSesion();
    window.location.href = '/';
    throw new Error('La sesión ha caducado');
  }
  if (respuesta.status === 403) {
    throw new Error('No tienes permiso para hacer esto');
  }
  // 400 y 404: la API manda el motivo en texto (faltan datos, la incidencia o el comentario no existe...)
  if (respuesta.status === 400 || respuesta.status === 404) {
    throw new Error(await respuesta.text());
  }
  if (!respuesta.ok) {
    throw new Error('Ha ocurrido un error en el servidor');
  }

  return respuesta;
}

// Pide a la API la lista de incidencias con el buscador y los filtros. Recibe el texto y los filtros. Devuelve la lista o lanza un error con el motivo
export async function listarIncidencias(texto, filtros) {
  // Los filtros van en la direccion: /incidencias?texto=...&proyecto=...
  const parametros = new URLSearchParams();
  if (texto && texto.trim() !== '') {
    parametros.append('texto', texto.trim());
  }
  if (filtros && filtros.proyecto !== '') {
    parametros.append('proyecto', filtros.proyecto);
  }
  if (filtros && filtros.asignado !== '') {
    parametros.append('asignado', filtros.asignado);
  }
  if (filtros && filtros.cliente !== '') {
    parametros.append('cliente', filtros.cliente);
  }
  if (filtros && filtros.estado !== '') {
    parametros.append('estado', filtros.estado);
  }
  if (filtros && filtros.prioridad !== '') {
    parametros.append('prioridad', filtros.prioridad);
  }
  const respuesta = await enviarPeticion('/incidencias?' + parametros.toString(), 'GET');
  return await respuesta.json();
}

// Pide una incidencia con todos sus datos. Recibe el codigo. Devuelve la incidencia o lanza un error con el motivo
export async function obtenerIncidencia(codigo) {
  const respuesta = await enviarPeticion('/incidencias/' + codigo, 'GET');
  return await respuesta.json();
}

// Crea una incidencia nueva. Recibe los datos del formulario. Devuelve el codigo de la incidencia creada
export async function crearIncidencia(datos) {
  const respuesta = await enviarPeticion('/incidencias', 'POST', datos);
  return await respuesta.json();
}

// Guarda los cambios de una incidencia. Recibe el codigo y los datos del formulario. No devuelve nada
export async function editarIncidencia(codigo, datos) {
  await enviarPeticion('/incidencias/' + codigo, 'PUT', datos);
}

// Cambia el estado de una incidencia. Recibe el codigo y el estado nuevo. No devuelve nada
export async function cambiarEstado(codigo, estado) {
  await enviarPeticion('/incidencias/' + codigo + '/estado', 'PUT', { estado: estado });
}

// Borra una incidencia. Recibe el codigo. No devuelve nada
export async function borrarIncidencia(codigo) {
  await enviarPeticion('/incidencias/' + codigo, 'DELETE');
}

// Pide los comentarios de una incidencia. Recibe el codigo de la incidencia. Devuelve la lista o lanza un error con el motivo
export async function listarComentarios(codigo) {
  const respuesta = await enviarPeticion('/incidencias/' + codigo + '/comentarios', 'GET');
  return await respuesta.json();
}

// Escribe un comentario en una incidencia. Recibe el codigo de la incidencia y el texto. Devuelve el codigo del comentario nuevo
export async function crearComentario(codigo, texto) {
  const respuesta = await enviarPeticion('/incidencias/' + codigo + '/comentarios', 'POST', { texto: texto });
  return await respuesta.json();
}

// Cambia el texto de un comentario propio. Recibe el codigo de la incidencia, el del comentario y el texto nuevo. No devuelve nada
export async function editarComentario(codigo, codigoComentario, texto) {
  await enviarPeticion('/incidencias/' + codigo + '/comentarios/' + codigoComentario, 'PUT', { texto: texto });
}

// Borra un comentario propio. Recibe el codigo de la incidencia y el del comentario. No devuelve nada
export async function borrarComentario(codigo, codigoComentario) {
  await enviarPeticion('/incidencias/' + codigo + '/comentarios/' + codigoComentario, 'DELETE');
}

// Pide los adjuntos de una incidencia (los suyos y los de sus comentarios). Recibe el codigo de la incidencia. Devuelve la lista
export async function listarAdjuntos(codigo) {
  const respuesta = await enviarPeticion('/incidencias/' + codigo + '/adjuntos', 'GET');
  return await respuesta.json();
}

// Sube archivos a una incidencia o a uno de sus comentarios. Recibe el codigo de la incidencia, los archivos y el codigo del comentario (o null). No devuelve nada
export async function subirAdjuntos(codigo, archivos, codigoComentario) {
  // Con archivos no se puede mandar JSON: se usa FormData, igual que con el logo de los proyectos
  const datos = new FormData();
  for (const archivo of archivos) {
    datos.append('archivos', archivo);
  }
  if (codigoComentario) {
    datos.append('codigoComentario', codigoComentario);
  }
  await enviarPeticion('/incidencias/' + codigo + '/adjuntos', 'POST', datos);
}

// Quita un adjunto (solo quien lo subio). Recibe el codigo de la incidencia y el del adjunto. No devuelve nada
export async function borrarAdjunto(codigo, codigoAdjunto) {
  await enviarPeticion('/incidencias/' + codigo + '/adjuntos/' + codigoAdjunto, 'DELETE');
}
