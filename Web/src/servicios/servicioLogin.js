import { URL_API } from './configuracion';

// Envia el email y la contrasena a la API. Recibe email y contrasena. Devuelve el token y el usuario o lanza un error con el motivo
export async function iniciarSesion(email, contrasena) {
  let respuesta;
  try {
    respuesta = await fetch(URL_API + '/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, contrasena: contrasena }),
    });
  } catch {
    throw new Error('No se ha podido conectar con el servidor. ¿Está arrancada la API?');
  }

  if (respuesta.status === 401) {
    throw new Error('Email o contraseña incorrectos');
  }
  if (!respuesta.ok) {
    throw new Error('Ha ocurrido un error en el servidor');
  }

  return await respuesta.json();
}
