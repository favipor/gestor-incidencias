import { useEffect, useState } from 'react';
import { listarTrabajadores } from '../servicios/servicioListas';
import { listarClientesProyecto, listarProyectos } from '../servicios/servicioProyectos';
import { obtenerSesion } from '../servicios/servicioSesion';
import { comprobarArchivos, EXTENSIONES_ADJUNTOS } from '../utilidades/comprobarArchivos';

// Formulario para crear o editar una incidencia. Recibe los datos iniciales, el texto del boton, que hacer al guardar y al cancelar, y si se pueden adjuntar archivos. Devuelve el formulario
function FormularioIncidencia({ datosIniciales, textoBoton, alGuardar, alCancelar, permitirArchivos }) {
  const usuario = obtenerSesion();
  const esCliente = usuario?.rol === 'CLIENTE';

  // Lo que se escribe en el formulario (los codigos se guardan como texto porque asi los da el select)
  const [codigoProyecto, setCodigoProyecto] = useState(datosIniciales.codigoProyecto);
  const [codigoCliente, setCodigoCliente] = useState(datosIniciales.codigoCliente);
  const [titulo, setTitulo] = useState(datosIniciales.titulo);
  const [descripcion, setDescripcion] = useState(datosIniciales.descripcion);
  const [codigoAsignado, setCodigoAsignado] = useState(datosIniciales.codigoAsignado);
  const [prioridad, setPrioridad] = useState(datosIniciales.prioridad);
  const [archivos, setArchivos] = useState([]);
  const [proyectos, setProyectos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [trabajadores, setTrabajadores] = useState([]);
  const [cargado, setCargado] = useState(false);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Al abrir el formulario pide los proyectos (a un cliente la API solo le da los de su empresa) y, si es trabajador, los trabajadores
  useEffect(() => {
    listarProyectos()
      .then((lista) => setProyectos(lista))
      .catch(() => setProyectos([]))
      .finally(() => setCargado(true));
    if (!esCliente) {
      listarTrabajadores().then((lista) => setTrabajadores(lista));
    }
  }, [esCliente]);

  // Cada vez que cambia el proyecto, pide los clientes que estan dentro de ese proyecto
  useEffect(() => {
    if (!esCliente && codigoProyecto !== '') {
      listarClientesProyecto(codigoProyecto)
        .then((lista) => setClientes(lista))
        .catch(() => setClientes([]));
    }
  }, [codigoProyecto, esCliente]);

  // Al cambiar de proyecto se quita el cliente elegido, porque puede no estar en el proyecto nuevo. Recibe el codigo del proyecto. No devuelve nada
  function cambiarProyecto(valor) {
    setCodigoProyecto(valor);
    setCodigoCliente('');
    setClientes([]);
  }

  // Se ejecuta al pulsar Guardar. Recibe el evento del formulario. No devuelve nada
  async function enviarFormulario(evento) {
    evento.preventDefault();
    setError('');

    if (codigoProyecto === '') {
      setError('Hay que elegir un proyecto');
      return;
    }
    if (titulo.trim() === '') {
      setError('El título es obligatorio');
      return;
    }
    const problema = comprobarArchivos(archivos);
    if (problema) {
      setError(problema);
      return;
    }

    // Se pasan los codigos a numero (o null si no se ha elegido nada)
    const datos = {
      titulo: titulo.trim(),
      descripcion: descripcion.trim() === '' ? null : descripcion.trim(),
      codigoCliente: codigoCliente === '' ? null : Number(codigoCliente),
      codigoUsuarioAsignado: codigoAsignado === '' ? null : Number(codigoAsignado),
      codigoProyecto: Number(codigoProyecto),
      prioridad: prioridad,
    };

    setGuardando(true);
    try {
      await alGuardar(datos, archivos);
    } catch (e) {
      setError(e.message);
      setGuardando(false);
    }
  }

  return (
    <form className="tarjeta formulario" onSubmit={enviarFormulario}>
      {/* Primero el proyecto: de el dependen los clientes que se pueden elegir */}
      <label htmlFor="proyecto">Proyecto *</label>
      <select id="proyecto" required value={codigoProyecto} onChange={(e) => cambiarProyecto(e.target.value)}>
        <option value="">Elige un proyecto</option>
        {proyectos.map((proyecto) => (
          <option key={proyecto.codigoProyecto} value={proyecto.codigoProyecto}>
            #{proyecto.codigoProyecto} {proyecto.nombre}
          </option>
        ))}
      </select>
      {esCliente && cargado && proyectos.length === 0 && (
        <p className="texto-informativo aviso-campo">Tu empresa todavía no está en ningún proyecto. Habla con el administrador.</p>
      )}

      {!esCliente && (
        <>
          <label htmlFor="cliente">Cliente *</label>
          <select
            id="cliente"
            required
            disabled={codigoProyecto === ''}
            value={codigoCliente}
            onChange={(e) => setCodigoCliente(e.target.value)}
          >
            <option value="">{codigoProyecto === '' ? 'Primero elige un proyecto' : 'Elige un cliente'}</option>
            {clientes.map((cliente) => (
              <option key={cliente.codigoCliente} value={cliente.codigoCliente}>{cliente.nombre}</option>
            ))}
          </select>
        </>
      )}

      <label htmlFor="titulo">Título *</label>
      <input
        id="titulo"
        type="text"
        maxLength={200}
        required
        value={titulo}
        onChange={(e) => setTitulo(e.target.value)}
      />

      <label htmlFor="descripcion">Descripción</label>
      <textarea
        id="descripcion"
        rows={6}
        value={descripcion}
        onChange={(e) => setDescripcion(e.target.value)}
      />

      {/* Al crear se pueden adjuntar archivos (capturas del error, documentos...) */}
      {permitirArchivos && (
        <>
          <label htmlFor="archivos">Adjuntar archivos (imágenes, PDF, Word o Excel, máximo 5 MB cada uno)</label>
          <input id="archivos" type="file" multiple accept={EXTENSIONES_ADJUNTOS} onChange={(e) => setArchivos([...e.target.files])} />
        </>
      )}

      {!esCliente && (
        <>
          <label htmlFor="asignado">Asignado a</label>
          <select id="asignado" value={codigoAsignado} onChange={(e) => setCodigoAsignado(e.target.value)}>
            <option value="">Sin asignar</option>
            {trabajadores.map((trabajador) => (
              <option key={trabajador.codigo} value={trabajador.codigo}>{trabajador.nombre}</option>
            ))}
          </select>

          {/* Casilla de prioridad alta (solo trabajadores) */}
          <label className="casilla" htmlFor="prioridad">
            <input id="prioridad" type="checkbox" checked={prioridad} onChange={(e) => setPrioridad(e.target.checked)} />
            Prioridad alta
          </label>
        </>
      )}

      {error && <p className="mensaje-error" role="alert">{error}</p>}

      <div className="botones-formulario">
        <button type="button" className="boton boton-claro" onClick={alCancelar}>Cancelar</button>
        <button type="submit" className="boton" disabled={guardando}>
          {guardando ? 'Guardando...' : textoBoton}
        </button>
      </div>
    </form>
  );
}

export default FormularioIncidencia;
