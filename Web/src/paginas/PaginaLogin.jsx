import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import PiePagina from '../componentes/PiePagina';
import { iniciarSesion } from '../servicios/servicioLogin';
import { guardarSesion, obtenerSesion, paginaSegunRol } from '../servicios/servicioSesion';

// Pagina con el formulario de inicio de sesion. Sin parametros. Devuelve el formulario
function PaginaLogin() {
  // Lo que se escribe en el formulario y el mensaje de error
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const navegar = useNavigate();

  // Se ejecuta al pulsar Entrar. Recibe el evento del formulario. No devuelve nada
  async function enviarFormulario(evento) {
    evento.preventDefault();
    setError('');
    setCargando(true);
    try {
      const respuesta = await iniciarSesion(email, contrasena);
      guardarSesion(respuesta.usuario, respuesta.token);
      navegar(paginaSegunRol(respuesta.usuario.rol), { replace: true });
    } catch (e) {
      setError(e.message);
      setCargando(false);
    }
  }

  // Si ya habia iniciado sesion, va directo a su pagina
  const sesion = obtenerSesion();
  if (sesion) {
    return <Navigate to={paginaSegunRol(sesion.rol)} replace />;
  }

  return (
    <div className="pagina">
      <main className="contenedor-login">
        <form className="tarjeta-login" onSubmit={enviarFormulario}>
          <img className="logo-login" src="/logo.svg" alt="" />
          <h1>Gestor de Incidencias</h1>
          <p className="subtitulo">Inicia sesión para continuar</p>

          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="contrasena">Contraseña</label>
          <input
            id="contrasena"
            type="password"
            autoComplete="current-password"
            required
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
          />

          {error && <p className="mensaje-error" role="alert">{error}</p>}

          <button className="boton" type="submit" disabled={cargando}>
            {cargando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </main>
      <PiePagina />
    </div>
  );
}

export default PaginaLogin;
