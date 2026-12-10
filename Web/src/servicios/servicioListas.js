import { URL_API } from './configuracion';
import { obtenerToken } from './servicioSesion';

// Pide una lista a la API enviando el token. Recibe la ruta (por ejemplo '/clientes'). Devuelve la lista o una lista vacia si falla
async function pedirLista(ruta) {
  try {
    const respuesta = await fetch(URL_API + ruta, {
      headers: { Authorization: 'Bearer ' + obtenerToken() },
    });
    return respuesta.ok ? await respuesta.json() : [];
  } catch {
    return [];
  }
}

// Pide los trabajadores (administradores y tecnicos). Sin parametros. Devuelve la lista de trabajadores
export function listarTrabajadores() {
  return pedirLista('/usuarios/trabajadores');
}

// Pide todos los clientes. Sin parametros. Devuelve la lista de clientes
export function listarClientes() {
  return pedirLista('/clientes');
}
