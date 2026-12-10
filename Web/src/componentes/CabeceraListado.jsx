import { useNavigate } from 'react-router-dom';
import { obtenerSesion } from '../servicios/servicioSesion';

// Titulo de la pagina con los botones de crear proyecto (solo admin) y nueva incidencia. Recibe el titulo. Devuelve la cabecera
function CabeceraListado({ titulo }) {
  const navegar = useNavigate();
  const usuario = obtenerSesion();
  const esAdministrador = usuario?.rol === 'ADMINISTRADOR';

  return (
    <div className="cabecera-listado">
      <h1>{titulo}</h1>
      {/* Los botones del administrador miden lo mismo que el buscador de debajo, para que queden alineados */}
      <div className={esAdministrador ? 'botones-listado botones-crear' : 'botones-listado'}>
        {esAdministrador && (
          <button type="button" className="boton boton-secundario boton-claro" onClick={() => navegar('/proyectos/nuevo')}>
            + Crear proyecto
          </button>
        )}
        <button type="button" className="boton boton-secundario" onClick={() => navegar('/incidencias/nueva')}>
          + Nueva incidencia
        </button>
      </div>
    </div>
  );
}

export default CabeceraListado;
