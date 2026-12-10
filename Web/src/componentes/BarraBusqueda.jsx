import { useState } from 'react';
import { obtenerSesion } from '../servicios/servicioSesion';
import PanelFiltros from './PanelFiltros';

// Buscador, selector Lista/Tablero y boton de filtros. Recibe si se muestra lo del cliente, la vista, el texto buscado y los filtros. Devuelve la barra
function BarraBusqueda({ mostrarCliente, vista, setVista, textoBusqueda, setTextoBusqueda, filtros, setFiltros }) {
  const [filtrosAbiertos, setFiltrosAbiertos] = useState(false);
  const esCliente = obtenerSesion()?.rol === 'CLIENTE';

  // Cuenta cuantos filtros hay puestos para mostrarlo en el boton
  let numeroFiltros = 0;
  if (filtros.proyecto !== '') numeroFiltros++;
  if (filtros.asignado !== '') numeroFiltros++;
  if (filtros.cliente !== '') numeroFiltros++;
  if (filtros.estado !== '') numeroFiltros++;
  if (filtros.prioridad !== '') numeroFiltros++;

  // La estrella es un acceso rapido al filtro de prioridad alta
  const soloPrioridad = filtros.prioridad === 'true';

  return (
    <section className="zona-busqueda" aria-label="Búsqueda y filtros">
      <div className="barra-busqueda">
        {/* A la izquierda Lista/Tablero, debajo del titulo */}
        <div className="selector-vista" role="group" aria-label="Vista">
          <button type="button" aria-pressed={vista === 'lista'} onClick={() => setVista('lista')}>Lista</button>
          <button type="button" aria-pressed={vista === 'tablero'} onClick={() => setVista('tablero')}>Tablero</button>
        </div>
        {/* A la derecha el buscador, la estrella y los filtros en un bloque del mismo ancho que los botones de crear */}
        <div className="grupo-busqueda">
          <label htmlFor="buscador" className="solo-lector">Buscar incidencias</label>
          <input
            id="buscador"
            type="search"
            className="campo-busqueda"
            placeholder="Título o código..."
            value={textoBusqueda}
            onChange={(e) => setTextoBusqueda(e.target.value)}
          />
          {/* La estrella no le sale al cliente, porque no ve la prioridad */}
          {!esCliente && (
            <button
              type="button"
              className={'boton-estrella' + (soloPrioridad ? ' estrella-activa' : '')}
              aria-pressed={soloPrioridad}
              title="Ver solo las de prioridad alta"
              onClick={() => setFiltros({ ...filtros, prioridad: soloPrioridad ? '' : 'true' })}
            >
              <span aria-hidden="true">{soloPrioridad ? '★' : '☆'}</span>
              <span className="solo-lector">Ver solo las de prioridad alta</span>
            </button>
          )}
          <button
            type="button"
            className="boton boton-filtros"
            aria-expanded={filtrosAbiertos}
            aria-controls="panel-filtros"
            onClick={() => setFiltrosAbiertos(!filtrosAbiertos)}
          >
            Filtros {numeroFiltros > 0 && '(' + numeroFiltros + ')'} {filtrosAbiertos ? '▲' : '▼'}
          </button>
        </div>
      </div>

      {/* key: si se pulsa la estrella con el panel abierto, el panel se vuelve a crear y su desplegable de prioridad se actualiza */}
      {filtrosAbiertos && (
        <PanelFiltros key={filtros.prioridad} mostrarCliente={mostrarCliente} filtros={filtros} setFiltros={setFiltros} />
      )}
    </section>
  );
}

export default BarraBusqueda;
