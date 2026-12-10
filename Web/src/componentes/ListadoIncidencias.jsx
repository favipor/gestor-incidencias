import { useCallback, useEffect, useState } from 'react';
import { cambiarEstado, listarIncidencias } from '../servicios/servicioIncidencias';
import BarraBusqueda from './BarraBusqueda';
import FichaIncidencia from './FichaIncidencia';
import TablaIncidencias from './TablaIncidencias';
import TableroIncidencias from './TableroIncidencias';
import VentanaEmergente from './VentanaEmergente';

// Carga las incidencias y muestra el buscador, los filtros y la vista elegida. Recibe si se muestra lo del cliente. Devuelve el listado
function ListadoIncidencias({ mostrarCliente }) {
  const [incidencias, setIncidencias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [vista, setVista] = useState('lista');
  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [filtros, setFiltros] = useState({ proyecto: '', asignado: '', cliente: '', estado: '', prioridad: '' });

  // Incidencia abierta en la ventana emergente (null = ninguna) y un contador para volver a pedir la lista cuando cambia algo
  const [codigoAbierto, setCodigoAbierto] = useState(null);
  const [recarga, setRecarga] = useState(0);

  // Pide las incidencias a la API al abrir, cada vez que cambia lo buscado o los filtros y cuando se cambia algo en la ventana
  useEffect(() => {
    let actual = true; // si llega una respuesta antigua (de una letra anterior) no se usa
    listarIncidencias(textoBusqueda, filtros)
      .then((lista) => {
        if (actual) {
          setIncidencias(lista);
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
    return () => {
      actual = false;
    };
  }, [textoBusqueda, filtros, recarga]);

  // Cierra la ventana emergente (useCallback para que sea siempre la misma funcion). Sin parametros. No devuelve nada
  const cerrarFicha = useCallback(() => setCodigoAbierto(null), []);

  // Vuelve a pedir la lista a la API (despues de editar, cambiar el estado o borrar en la ventana). Sin parametros. No devuelve nada
  const recargarLista = useCallback(() => setRecarga((r) => r + 1), []);

  // Cambia el estado de una incidencia desde el tablero y la actualiza en la lista. Recibe el codigo y el estado nuevo. No devuelve nada
  async function moverIncidencia(codigo, estadoNuevo) {
    await cambiarEstado(codigo, estadoNuevo);
    setIncidencias(incidencias.map((i) => (i.codigoIncidencia === codigo ? { ...i, estado: estadoNuevo } : i)));
  }

  if (cargando) {
    return <p className="texto-informativo">Cargando incidencias...</p>;
  }
  if (error) {
    return <p className="mensaje-error" role="alert">{error}</p>;
  }

  // Para saber si la lista sale vacia por culpa de la busqueda o de los filtros
  const hayFiltros = textoBusqueda.trim() !== '' || filtros.proyecto !== '' || filtros.asignado !== '' || filtros.cliente !== '' || filtros.estado !== '' || filtros.prioridad !== '';

  return (
    <>
      <BarraBusqueda
        mostrarCliente={mostrarCliente}
        vista={vista}
        setVista={setVista}
        textoBusqueda={textoBusqueda}
        setTextoBusqueda={setTextoBusqueda}
        filtros={filtros}
        setFiltros={setFiltros}
      />

      {hayFiltros && incidencias.length === 0 ? (
        <p className="texto-informativo">No hay incidencias que coincidan con la búsqueda o los filtros.</p>
      ) : vista === 'lista' ? (
        <TablaIncidencias incidencias={incidencias} mostrarCliente={mostrarCliente} alAbrir={setCodigoAbierto} />
      ) : (
        <TableroIncidencias
          incidencias={incidencias}
          mostrarCliente={mostrarCliente}
          alMover={moverIncidencia}
          alAbrir={setCodigoAbierto}
        />
      )}

      {/* Ficha de la incidencia en una ventana emergente con el fondo difuminado */}
      {codigoAbierto && (
        <VentanaEmergente titulo={'Incidencia #' + codigoAbierto} alCerrar={cerrarFicha}>
          <FichaIncidencia
            codigo={codigoAbierto}
            alCambiar={recargarLista}
            alBorrar={() => {
              cerrarFicha();
              recargarLista();
            }}
          />
        </VentanaEmergente>
      )}
    </>
  );
}

export default ListadoIncidencias;
