import { NavLink, useNavigate } from 'react-router-dom';
import { cerrarSesion, obtenerSesion, paginaSegunRol } from '../servicios/servicioSesion';

// Barra de arriba con el menu, el nombre del usuario y el boton de cerrar sesion. Sin parametros. Devuelve la barra
function Cabecera() {
  const navegar = useNavigate();
  const usuario = obtenerSesion();
  const esCliente = usuario?.rol === 'CLIENTE';

  // Borra la sesion y vuelve al login. Sin parametros. No devuelve nada
  function salir() {
    cerrarSesion();
    navegar('/', { replace: true });
  }

  return (
    <header className="cabecera">
      <span className="cabecera-titulo">
        <img src="/logo.svg" alt="" />
        Gestor de Incidencias
      </span>
      {/* NavLink marca solo el enlace de la pagina en la que estas (clase active y aria-current) */}
      <nav className="menu" aria-label="Menú principal">
        <NavLink to={paginaSegunRol(usuario?.rol)}>Incidencias</NavLink>
        {/* El cliente solo tiene la seccion de incidencias */}
        {!esCliente && <NavLink to="/proyectos">Proyectos</NavLink>}
        {/* La gestion de usuarios es solo del administrador */}
        {usuario?.rol === 'ADMINISTRADOR' && <NavLink to="/usuarios">Usuarios</NavLink>}
      </nav>
      <div className="cabecera-usuario">
        {/* Al cliente no se le ensena el rol */}
        <span>{esCliente ? usuario?.nombre : usuario?.nombre + ' (' + usuario?.rol + ')'}</span>
        <button className="boton boton-secundario" onClick={salir}>Cerrar sesión</button>
      </div>
    </header>
  );
}

export default Cabecera;
