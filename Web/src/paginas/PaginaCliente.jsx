import Cabecera from '../componentes/Cabecera';
import CabeceraListado from '../componentes/CabeceraListado';
import ListadoIncidencias from '../componentes/ListadoIncidencias';
import PiePagina from '../componentes/PiePagina';

// Pagina de inicio de los clientes. Sin parametros. Muestra solo las incidencias de su empresa
function PaginaCliente() {
  return (
    <div className="pagina">
      <Cabecera />
      <main className="contenido-pagina">
        <CabeceraListado titulo="Mis incidencias" />
        <ListadoIncidencias mostrarCliente={false} />
      </main>
      <PiePagina />
    </div>
  );
}

export default PaginaCliente;
