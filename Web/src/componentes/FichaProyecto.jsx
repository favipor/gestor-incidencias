import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { URL_LOGOS } from '../servicios/configuracion';
import { listarClientes } from '../servicios/servicioListas';
import {
  anadirClienteAProyecto,
  borrarProyecto,
  editarProyecto,
  listarClientesProyecto,
  obtenerProyecto,
} from '../servicios/servicioProyectos';
import { obtenerSesion } from '../servicios/servicioSesion';
import { ordenarLista } from '../utilidades/ordenarLista';
import FormularioProyecto from './FormularioProyecto';
import TituloOrdenable from './TituloOrdenable';

// Ficha de un proyecto con sus clientes; el administrador lo edita en el mismo sitio. Recibe el codigo, que hacer cuando cambia y que hacer al borrarlo. Devuelve la ficha
function FichaProyecto({ codigo, alCambiar, alBorrar }) {
  const navegar = useNavigate();
  const usuario = obtenerSesion();
  const esAdministrador = usuario?.rol === 'ADMINISTRADOR';

  const [proyecto, setProyecto] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [todosClientes, setTodosClientes] = useState([]);
  const [clienteElegido, setClienteElegido] = useState('');
  const [editando, setEditando] = useState(false);
  const [orden, setOrden] = useState({ campo: 'nombre', ascendente: true });
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [errorBorrar, setErrorBorrar] = useState('');

  // Al abrir la ficha pide el proyecto y sus clientes. El administrador tambien todos los clientes (para anadir uno que ya existe)
  useEffect(() => {
    obtenerProyecto(codigo)
      .then((datos) => setProyecto(datos))
      .catch((e) => setError(e.message));
    listarClientesProyecto(codigo)
      .then((lista) => setClientes(lista))
      .catch((e) => setError(e.message));
    if (esAdministrador) {
      listarClientes().then((lista) => setTodosClientes(lista));
    }
  }, [codigo, esAdministrador]);

  // Guarda los cambios del formulario y vuelve a la ficha. Recibe el nombre, la descripcion y el logo nuevo. No devuelve nada
  async function guardarCambios(nombre, descripcion, archivoLogo) {
    await editarProyecto(codigo, nombre, descripcion, archivoLogo);
    setProyecto(await obtenerProyecto(codigo));
    setEditando(false);
    setMensaje('Cambios guardados');
    if (alCambiar) {
      alCambiar();
    }
  }

  // Mete en el proyecto el cliente elegido en el desplegable y vuelve a pedir la lista. Sin parametros. No devuelve nada
  async function anadirCliente() {
    setError('');
    setMensaje('');
    try {
      await anadirClienteAProyecto(codigo, clienteElegido);
      setClientes(await listarClientesProyecto(codigo));
      setClienteElegido('');
      setMensaje('Cliente añadido al proyecto');
    } catch (e) {
      setError(e.message);
    }
  }

  // Pide confirmacion y borra el proyecto. Si tiene incidencias la API no deja y se muestra el motivo. Sin parametros. No devuelve nada
  async function borrar() {
    setErrorBorrar('');
    if (!window.confirm('¿Seguro que quieres borrar el proyecto ' + proyecto.nombre + '? No se puede deshacer.')) {
      return;
    }
    try {
      await borrarProyecto(codigo);
      alBorrar();
    } catch (e) {
      setErrorBorrar(e.message);
    }
  }

  if (!proyecto) {
    return error ? <p className="mensaje-error" role="alert">{error}</p> : <p className="texto-informativo">Cargando proyecto...</p>;
  }

  // Modo edicion: el formulario sale en el mismo sitio que la ficha
  if (editando) {
    return (
      <>
        <h1 className="titulo-editar">Editar proyecto #{proyecto.codigoProyecto}</h1>
        <p className="texto-informativo">Si no eliges un logo nuevo, se queda el que tenía.</p>
        <FormularioProyecto
          datosIniciales={{
            nombre: proyecto.nombre,
            descripcion: proyecto.descripcion ?? '',
            logoActual: proyecto.logo ? URL_LOGOS + proyecto.logo : '',
          }}
          textoBoton="Guardar cambios"
          alGuardar={guardarCambios}
          alCancelar={() => setEditando(false)}
        />
      </>
    );
  }

  // Clientes que todavia no estan en el proyecto (son los que se pueden anadir)
  const clientesParaAnadir = todosClientes.filter((cliente) => !clientes.some((c) => c.codigoCliente === cliente.codigo));
  const clientesOrdenados = ordenarLista(clientes, orden.campo, orden.ascendente);

  return (
    <article className="tarjeta">
      <div className="cabecera-proyecto">
        {proyecto.logo ? (
          <img className="logo-proyecto" src={URL_LOGOS + proyecto.logo} alt={'Logo de ' + proyecto.nombre} />
        ) : (
          <span className="logo-proyecto logo-vacio" aria-hidden="true">{proyecto.nombre.charAt(0)}</span>
        )}
        {/* El codigo va como etiqueta al lado del nombre, asi el bloque de texto queda centrado con el logo */}
        <div className="datos-proyecto">
          <h1>
            {proyecto.nombre}
            <span className="etiqueta-codigo">#{proyecto.codigoProyecto}</span>
          </h1>
          <p className="texto-informativo">{proyecto.descripcion ?? 'Sin descripción.'}</p>
          <p className="numero-incidencias">{proyecto.numeroIncidencias} incidencias</p>
        </div>
      </div>

      {esAdministrador && (
        <div className="botones-listado acciones-proyecto">
          <button type="button" className="boton boton-secundario boton-claro" onClick={() => setEditando(true)}>
            Editar proyecto
          </button>
          <button type="button" className="boton boton-secundario" onClick={() => navegar('/proyectos/' + codigo + '/clientes/nuevo')}>
            + Crear cliente
          </button>
          <button type="button" className="boton boton-secundario boton-peligro" onClick={borrar}>
            Borrar proyecto
          </button>
        </div>
      )}
      {/* Aviso justo debajo de los botones si no se puede borrar */}
      {errorBorrar && <p className="mensaje-error aviso-borrar" role="alert">{errorBorrar}</p>}

      <h2>Clientes del proyecto</h2>
      {clientes.length === 0 ? (
        <p className="texto-informativo">Este proyecto todavía no tiene clientes.</p>
      ) : (
        <div className="contenedor-tabla">
          <table className="tabla">
            <caption>{clientes.length} clientes</caption>
            <thead>
              <tr>
                <TituloOrdenable texto="Nombre" campo="nombre" orden={orden} setOrden={setOrden} />
                <TituloOrdenable texto="CIF" campo="cif" orden={orden} setOrden={setOrden} />
                <TituloOrdenable texto="Email" campo="email" orden={orden} setOrden={setOrden} />
                <TituloOrdenable texto="Teléfono" campo="telefono" orden={orden} setOrden={setOrden} />
              </tr>
            </thead>
            <tbody>
              {clientesOrdenados.map((cliente) => (
                <tr key={cliente.codigoCliente}>
                  <td>{cliente.nombre}</td>
                  <td>{cliente.cif ?? '-'}</td>
                  <td>{cliente.email ?? '-'}</td>
                  <td>{cliente.telefono ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Anadir un cliente que ya existe (por ejemplo uno que ya esta en otro proyecto) */}
      {esAdministrador && clientesParaAnadir.length > 0 && (
        <div className="cambio-estado anadir-cliente">
          <label htmlFor="cliente-existente">Añadir cliente existente</label>
          <select id="cliente-existente" value={clienteElegido} onChange={(e) => setClienteElegido(e.target.value)}>
            <option value="">Elige un cliente</option>
            {clientesParaAnadir.map((cliente) => (
              <option key={cliente.codigo} value={cliente.codigo}>{cliente.nombre}</option>
            ))}
          </select>
          <button type="button" className="boton boton-secundario" disabled={clienteElegido === ''} onClick={anadirCliente}>
            Añadir
          </button>
        </div>
      )}

      {error && <p className="mensaje-error mensaje-ficha" role="alert">{error}</p>}
      {mensaje && <p className="mensaje-correcto" role="status">{mensaje}</p>}
    </article>
  );
}

export default FichaProyecto;
