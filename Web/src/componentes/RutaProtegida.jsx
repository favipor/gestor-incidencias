import { Navigate } from 'react-router-dom';
import { obtenerSesion } from '../servicios/servicioSesion';

// Solo deja ver la pagina si hay sesion y el rol esta permitido. Recibe los roles permitidos y la pagina. Devuelve la pagina o te manda al login
function RutaProtegida({ rolesPermitidos, children }) {
  const usuario = obtenerSesion();

  if (!usuario || !rolesPermitidos.includes(usuario.rol)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default RutaProtegida;
