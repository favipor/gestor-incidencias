import { Link, useNavigate, useParams } from 'react-router-dom';
import Cabecera from '../componentes/Cabecera';
import FichaIncidencia from '../componentes/FichaIncidencia';
import PiePagina from '../componentes/PiePagina';
import { obtenerSesion, paginaSegunRol } from '../servicios/servicioSesion';

// Pagina con la ficha de una incidencia (por si se entra con la direccion /incidencias/5; desde el listado se abre en una ventana). Sin parametros (el codigo viene en la direccion). Devuelve la pagina
function PaginaDetalleIncidencia() {
  const { codigo } = useParams();
  const navegar = useNavigate();
  const usuario = obtenerSesion();

  return (
    <div className="pagina">
      <Cabecera />
      <main className="contenido-pagina contenido-estrecho">
        <Link className="enlace-volver" to={paginaSegunRol(usuario.rol)}>← Volver al listado</Link>
        {/* Al borrarla se vuelve al listado */}
        <FichaIncidencia codigo={codigo} alBorrar={() => navegar(paginaSegunRol(usuario.rol))} />
      </main>
      <PiePagina />
    </div>
  );
}

export default PaginaDetalleIncidencia;
