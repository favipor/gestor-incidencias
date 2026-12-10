import { URL_API } from './configuracion';
import { cerrarSesion, obtenerToken } from './servicioSesion';

// Hace una peticion a la API de proyectos con el token y comprueba la respuesta. Recibe la ruta y las opciones del fetch. Devuelve la respuesta o lanza un error con el motivo
async function enviarPeticion(ruta, opciones) {
  // Se anade el token a las cabeceras que ya traiga la peticion
  opciones.headers = { ...opciones.headers, Authorization: 'Bearer ' + obtenerToken() };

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
  // 400 y 404: la API manda el motivo en texto (nombre repetido, logo que no es imagen, proyecto que no existe...)
  if (respuesta.status === 400 || respuesta.status === 404) {
    throw new Error(await respuesta.text());
  }
  if (!respuesta.ok) {
    throw new Error('Ha ocurrido un error en el servidor');
  }

  return respuesta;
}

// Monta el formulario con los datos del proyecto (con un archivo no se puede mandar JSON). Recibe el nombre, la descripcion y el logo (o null). Devuelve el FormData
function montarFormulario(nombre, descripcion, archivoLogo) {
  const datos = new FormData();
  datos.append('nombre', nombre);
  datos.append('descripcion', descripcion);
  if (archivoLogo) {
    datos.append('logo', archivoLogo);
  }
  return datos;
}

// Pide la lista de proyectos (un cliente solo recibe los de su empresa). Sin parametros. Devuelve la lista
export async function listarProyectos() {
  const respuesta = await enviarPeticion('/proyectos', { method: 'GET' });
  return await respuesta.json();
}

// Pide un proyecto. Recibe el codigo. Devuelve el proyecto
export async function obtenerProyecto(codigo) {
  const respuesta = await enviarPeticion('/proyectos/' + codigo, { method: 'GET' });
  return await respuesta.json();
}

// Crea un proyecto enviando el logo como archivo. Recibe el nombre, la descripcion y el archivo del logo (o null). Devuelve el codigo del proyecto nuevo
export async function crearProyecto(nombre, descripcion, archivoLogo) {
  // No se pone Content-Type: el navegador lo pone solo al usar FormData
  const respuesta = await enviarPeticion('/proyectos', { method: 'POST', body: montarFormulario(nombre, descripcion, archivoLogo) });
  return await respuesta.json();
}

// Guarda los cambios de un proyecto. Recibe el codigo, el nombre, la descripcion y el logo nuevo (o null para dejar el que tenia). No devuelve nada
export async function editarProyecto(codigo, nombre, descripcion, archivoLogo) {
  await enviarPeticion('/proyectos/' + codigo, { method: 'PUT', body: montarFormulario(nombre, descripcion, archivoLogo) });
}

// Pide los clientes que estan dentro de un proyecto. Recibe el codigo del proyecto. Devuelve la lista de clientes
export async function listarClientesProyecto(codigo) {
  const respuesta = await enviarPeticion('/proyectos/' + codigo + '/clientes', { method: 'GET' });
  return await respuesta.json();
}

// Crea un cliente nuevo dentro de un proyecto. Recibe el codigo del proyecto y los datos del cliente. Devuelve el codigo del cliente nuevo
export async function crearCliente(codigoProyecto, datos) {
  const respuesta = await enviarPeticion('/proyectos/' + codigoProyecto + '/clientes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
  return await respuesta.json();
}

// Mete en un proyecto un cliente que ya existia. Recibe el codigo del proyecto y el del cliente. No devuelve nada
export async function anadirClienteAProyecto(codigoProyecto, codigoCliente) {
  await enviarPeticion('/proyectos/' + codigoProyecto + '/clientes/' + codigoCliente, { method: 'POST' });
}

// Borra un proyecto (la API no deja si tiene incidencias). Recibe el codigo del proyecto. No devuelve nada
export async function borrarProyecto(codigo) {
  await enviarPeticion('/proyectos/' + codigo, { method: 'DELETE' });
}
