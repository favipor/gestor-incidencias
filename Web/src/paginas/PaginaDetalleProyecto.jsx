import { Link, useNavigate, useParams } from 'react-router-dom';
import Cabecera from '../componentes/Cabecera';
import FichaProyecto from '../componentes/FichaProyecto';
import PiePagina from '../componentes/PiePagina';

// Pagina con la ficha de un proyecto (por si se entra con la direccion /proyectos/5; desde la lista se abre en una ventana). Sin parametros (el codigo viene en la direccion). Devuelve la pagina
function PaginaDetalleProyecto() {
  const { codigo } = useParams();
  const navegar = useNavigate();

  return (
    <div className="pagina">
      <Cabecera />
      <main className="contenido-pagina contenido-estrecho">
        <Link className="enlace-volver" to="/proyectos">← Volver a proyectos</Link>
        {/* Al borrarlo se vuelve a la lista de proyectos */}
        <FichaProyecto codigo={codigo} alBorrar={() => navegar('/proyectos')} />
      </main>
      <PiePagina />
    </div>
  );
}

export default PaginaDetalleProyecto;
