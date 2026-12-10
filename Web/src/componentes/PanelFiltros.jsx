import { useEffect, useState } from 'react';
import { listarClientes, listarTrabajadores } from '../servicios/servicioListas';
import { listarProyectos } from '../servicios/servicioProyectos';
import { obtenerSesion } from '../servicios/servicioSesion';

// Opciones fijas de los filtros (la prioridad se manda a la API como true o false)
const ESTADOS = ['POR HACER', 'EN CURSO', 'HECHO'];
const PRIORIDADES = [
  { codigo: 'true', nombre: 'Alta' },
  { codigo: 'false', nombre: 'Normal' },
];

// Un desplegable de filtro con su etiqueta. Recibe el id, la etiqueta, las opciones (texto o {codigo, nombre}), el valor, y que hacer al cambiarlo. Devuelve el desplegable
function Filtro({ id, etiqueta, opciones, valor, alCambiar }) {
  return (
    <div className="filtro">
      <label htmlFor={id}>{etiqueta}</label>
      <select id={id} value={valor} onChange={(e) => alCambiar(e.target.value)}>
        <option value="">Todos</option>
        {opciones.map((opcion) =>
          typeof opcion === 'string' ? (
            <option key={opcion} value={opcion}>{opcion}</option>
          ) : (
            <option key={opcion.codigo} value={opcion.codigo}>{opcion.nombre}</option>
          )
        )}
      </select>
    </div>
  );
}

// Panel con los filtros. Recibe si se muestra el filtro Cliente y los filtros aplicados. Devuelve el panel
function PanelFiltros({ mostrarCliente, filtros, setFiltros }) {
  const esCliente = obtenerSesion()?.rol === 'CLIENTE';
  const [trabajadores, setTrabajadores] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [proyectos, setProyectos] = useState([]);

  // Lo elegido en los desplegables (no se aplica hasta pulsar Aplicar filtros)
  const [proyecto, setProyecto] = useState(filtros.proyecto);
  const [asignado, setAsignado] = useState(filtros.asignado);
  const [cliente, setCliente] = useState(filtros.cliente);
  const [estado, setEstado] = useState(filtros.estado);
  const [prioridad, setPrioridad] = useState(filtros.prioridad);

  // Al abrir el panel pide a la API los proyectos, los trabajadores y, si hace falta, los clientes
  useEffect(() => {
    // Los proyectos se pasan a {codigo, nombre} para el desplegable, con el codigo delante (#1 ...)
    listarProyectos()
      .then((lista) => setProyectos(lista.map((p) => ({ codigo: p.codigoProyecto, nombre: '#' + p.codigoProyecto + ' ' + p.nombre }))))
      .catch(() => setProyectos([]));
    listarTrabajadores().then((lista) => setTrabajadores(lista));
    if (mostrarCliente) {
      listarClientes().then((lista) => setClientes(lista));
    }
  }, [mostrarCliente]);

  // Quita todos los filtros. Sin parametros. No devuelve nada
  function limpiar() {
    setProyecto('');
    setAsignado('');
    setCliente('');
    setEstado('');
    setPrioridad('');
    setFiltros({ proyecto: '', asignado: '', cliente: '', estado: '', prioridad: '' });
  }

  return (
    <div id="panel-filtros" className="panel-filtros">
      {/* Los desplegables y los botones van en la misma fila */}
      <div className="lista-filtros">
        <Filtro id="filtro-proyecto" etiqueta="Proyecto" opciones={proyectos} valor={proyecto} alCambiar={setProyecto} />
        <Filtro id="filtro-estado" etiqueta="Estado" opciones={ESTADOS} valor={estado} alCambiar={setEstado} />
        {/* El cliente no ve la prioridad */}
        {!esCliente && (
          <Filtro id="filtro-prioridad" etiqueta="Prioridad" opciones={PRIORIDADES} valor={prioridad} alCambiar={setPrioridad} />
        )}
        <Filtro id="filtro-asignado" etiqueta="Asignado" opciones={trabajadores} valor={asignado} alCambiar={setAsignado} />
        {mostrarCliente && (
          <Filtro id="filtro-cliente" etiqueta="Cliente" opciones={clientes} valor={cliente} alCambiar={setCliente} />
        )}
      </div>
      <div className="botones-filtros">
        <button type="button" className="boton boton-secundario boton-claro" onClick={limpiar}>Limpiar</button>
        <button
          type="button"
          className="boton boton-secundario"
          onClick={() => setFiltros({ proyecto: proyecto, asignado: asignado, cliente: cliente, estado: estado, prioridad: prioridad })}
        >
          Aplicar filtros
        </button>
      </div>
    </div>
  );
}

export default PanelFiltros;
