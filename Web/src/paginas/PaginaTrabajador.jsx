import Cabecera from '../componentes/Cabecera';
import CabeceraListado from '../componentes/CabeceraListado';
import ListadoIncidencias from '../componentes/ListadoIncidencias';
import PiePagina from '../componentes/PiePagina';

// Pagina de inicio de los trabajadores (ADMINISTRADOR y TECNICO). Sin parametros. Muestra todas las incidencias
function PaginaTrabajador() {
  return (
    <div className="pagina">
      <Cabecera />
      <main className="contenido-pagina">
        <CabeceraListado titulo="Incidencias" />
        <ListadoIncidencias mostrarCliente={true} />
      </main>
      <PiePagina />
    </div>
  );
}

export default PaginaTrabajador;
