import { useEffect, useState } from 'react';
import {
  borrarAdjunto,
  borrarIncidencia,
  cambiarEstado,
  editarIncidencia,
  listarAdjuntos,
  obtenerIncidencia,
  subirAdjuntos,
} from '../servicios/servicioIncidencias';
import { obtenerSesion } from '../servicios/servicioSesion';
import { comprobarArchivos, EXTENSIONES_ADJUNTOS } from '../utilidades/comprobarArchivos';
import ComentariosIncidencia from './ComentariosIncidencia';
import FormularioIncidencia from './FormularioIncidencia';
import ListaAdjuntos from './ListaAdjuntos';
import LogoProyecto from './LogoProyecto';

// Los tres estados, en orden, para las pastillas
const ESTADOS = ['POR HACER', 'EN CURSO', 'HECHO'];

// Pasa una fecha de la API a formato dia/mes/anio hora:minutos. Recibe la fecha en texto. Devuelve la fecha formateada o un guion si no hay
function formatearFechaHora(fecha) {
  if (!fecha) {
    return '-';
  }
  return new Date(fecha).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
}

// Ficha de una incidencia con sus adjuntos y comentarios; se edita en el mismo sitio. Recibe el codigo, que hacer cuando cambia algo y que hacer al borrarla. Devuelve la ficha
function FichaIncidencia({ codigo, alCambiar, alBorrar }) {
  const usuario = obtenerSesion();
  const esTrabajador = usuario?.rol === 'ADMINISTRADOR' || usuario?.rol === 'TECNICO';
  const esAdministrador = usuario?.rol === 'ADMINISTRADOR';

  const [incidencia, setIncidencia] = useState(null);
  const [adjuntos, setAdjuntos] = useState([]);
  const [editando, setEditando] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  // Al abrir la ficha pide la incidencia y sus adjuntos a la API
  useEffect(() => {
    obtenerIncidencia(codigo)
      .then((datos) => setIncidencia(datos))
      .catch((e) => setError(e.message));
    listarAdjuntos(codigo)
      .then((lista) => setAdjuntos(lista))
      .catch(() => setAdjuntos([]));
  }, [codigo]);

  // Vuelve a pedir la incidencia y avisa al listado para que se actualice. Sin parametros. No devuelve nada
  async function recargar() {
    setIncidencia(await obtenerIncidencia(codigo));
    if (alCambiar) {
      alCambiar();
    }
  }

  // Vuelve a pedir los adjuntos. Sin parametros. No devuelve nada
  async function recargarAdjuntos() {
    setAdjuntos(await listarAdjuntos(codigo));
  }

  // Guarda el estado de la pastilla pulsada. Recibe el estado. No devuelve nada
  async function guardarEstado(estadoNuevo) {
    if (estadoNuevo === incidencia.estado) {
      return;
    }
    setError('');
    setMensaje('');
    try {
      await cambiarEstado(codigo, estadoNuevo);
      await recargar();
      setMensaje('Estado cambiado a ' + estadoNuevo);
    } catch (e) {
      setError(e.message);
    }
  }

  // Guarda los cambios del formulario y vuelve a la ficha (si falla, el formulario enseña el error). Recibe los datos. No devuelve nada
  async function guardarCambios(datos) {
    await editarIncidencia(codigo, datos);
    await recargar();
    setEditando(false);
    setMensaje('Cambios guardados');
  }

  // Pide confirmacion y borra la incidencia. Sin parametros. No devuelve nada
  async function borrar() {
    if (!window.confirm('¿Seguro que quieres borrar la incidencia #' + codigo + '? No se puede deshacer.')) {
      return;
    }
    try {
      await borrarIncidencia(codigo);
      alBorrar();
    } catch (e) {
      setError(e.message);
    }
  }

  // Sube los archivos elegidos a la incidencia. Recibe el evento del campo de archivos. No devuelve nada
  async function adjuntar(evento) {
    const archivos = [...evento.target.files];
    evento.target.value = '';
    setError('');
    setMensaje('');
    const problema = comprobarArchivos(archivos);
    if (problema) {
      setError(problema);
      return;
    }
    try {
      await subirAdjuntos(codigo, archivos, null);
      await recargarAdjuntos();
      setMensaje(archivos.length === 1 ? 'Archivo adjuntado' : 'Archivos adjuntados');
    } catch (e) {
      setError(e.message);
    }
  }

  // Pide confirmacion y quita un adjunto. Recibe el adjunto. No devuelve nada
  async function quitarAdjunto(adjunto) {
    if (!window.confirm('¿Quitar el archivo ' + adjunto.nombreOriginal + '?')) {
      return;
    }
    try {
      await borrarAdjunto(codigo, adjunto.codigoAdjunto);
      await recargarAdjuntos();
    } catch (e) {
      setError(e.message);
    }
  }

  if (!incidencia) {
    return error ? <p className="mensaje-error" role="alert">{error}</p> : <p className="texto-informativo">Cargando incidencia...</p>;
  }

  // Modo edicion: el formulario sale en el mismo sitio que la ficha
  if (editando) {
    return (
      <>
        <h1 className="titulo-editar">Editar incidencia #{incidencia.codigoIncidencia}</h1>
        <FormularioIncidencia
          datosIniciales={{
            titulo: incidencia.titulo,
            descripcion: incidencia.descripcion ?? '',
            codigoCliente: String(incidencia.codigoCliente),
            codigoAsignado: incidencia.codigoUsuarioAsignado ? String(incidencia.codigoUsuarioAsignado) : '',
            codigoProyecto: incidencia.codigoProyecto ? String(incidencia.codigoProyecto) : '',
            prioridad: incidencia.prioridad,
          }}
          textoBoton="Guardar cambios"
          alGuardar={guardarCambios}
          alCancelar={() => setEditando(false)}
        />
      </>
    );
  }

  // Los adjuntos de la incidencia son los que no son de ningun comentario
  const adjuntosIncidencia = adjuntos.filter((a) => a.codigoComentario === null);

  return (
    <>
      <article className="tarjeta">
        <div className="cabecera-detalle">
          <h1>#{incidencia.codigoIncidencia} {incidencia.titulo}</h1>
          {/* Los trabajadores cambian el estado pulsando una pastilla; el cliente solo ve el estado */}
          {esTrabajador ? (
            <div className="pastillas-estado" role="group" aria-label="Estado de la incidencia">
              {ESTADOS.map((estado) => (
                <button
                  key={estado}
                  type="button"
                  className={
                    'pastilla' +
                    (estado === incidencia.estado ? ' pastilla-activa estado-' + estado.replace(' ', '-').toLowerCase() : '')
                  }
                  aria-pressed={estado === incidencia.estado}
                  onClick={() => guardarEstado(estado)}
                >
                  {estado}
                </button>
              ))}
            </div>
          ) : (
            <span className={'estado estado-' + incidencia.estado.replace(' ', '-').toLowerCase()}>{incidencia.estado}</span>
          )}
        </div>

        <h2>Descripción</h2>
        <p className="texto-descripcion">{incidencia.descripcion ?? 'Sin descripción.'}</p>

        {/* Adjuntos de la incidencia: imagenes en miniatura justo debajo del texto */}
        <ListaAdjuntos adjuntos={adjuntosIncidencia} alQuitar={quitarAdjunto} />
        <label className="boton boton-secundario boton-claro boton-adjuntar">
          <span aria-hidden="true">📎</span> Adjuntar archivos
          <input type="file" multiple accept={EXTENSIONES_ADJUNTOS} className="solo-lector" onChange={adjuntar} />
        </label>

        <hr className="separador" />

        <h2>Datos</h2>
        <dl className="datos-incidencia">
          {/* El cliente no ve la prioridad */}
          {esTrabajador && (
            <>
              <dt>Prioridad</dt>
              <dd>
                {incidencia.prioridad ? (
                  <span className="prioridad-alta"><span aria-hidden="true">★ </span>Alta</span>
                ) : (
                  'Normal'
                )}
              </dd>
            </>
          )}
          <dt>Proyecto</dt>
          <dd>
            {incidencia.nombreProyecto ? (
              <span className="proyecto-con-logo">
                <LogoProyecto nombre={incidencia.nombreProyecto} logo={incidencia.logoProyecto} />
                {incidencia.nombreProyecto}
              </span>
            ) : (
              <span className="sin-asignar">Sin proyecto</span>
            )}
          </dd>
          <dt>Cliente</dt>
          <dd>{incidencia.nombreCliente}</dd>
          <dt>Asignado a</dt>
          <dd>{incidencia.nombreAsignado ?? <span className="sin-asignar">Sin asignar</span>}</dd>
          <dt>Creada por</dt>
          <dd>{incidencia.nombreCreador}</dd>
          <dt>Fecha de creación</dt>
          <dd>{formatearFechaHora(incidencia.fechaCreacion)}</dd>
          <dt>Última modificación</dt>
          <dd>{formatearFechaHora(incidencia.fechaModificacion)}</dd>
          <dt>Fecha de resolución</dt>
          <dd>{formatearFechaHora(incidencia.fechaResolucion)}</dd>
        </dl>

        {/* Editar y borrar solo lo pueden hacer los trabajadores (borrar solo el administrador) */}
        {esTrabajador && (
          <div className="acciones-detalle">
            <div className="botones-listado">
              <button type="button" className="boton boton-secundario" onClick={() => setEditando(true)}>
                Editar
              </button>
              {esAdministrador && (
                <button type="button" className="boton boton-secundario boton-peligro" onClick={borrar}>
                  Borrar
                </button>
              )}
            </div>
          </div>
        )}

        {error && <p className="mensaje-error mensaje-ficha" role="alert">{error}</p>}
        {mensaje && <p className="mensaje-correcto" role="status">{mensaje}</p>}
      </article>

      {/* Los comentarios se ven debajo de la ficha, con sus adjuntos */}
      <ComentariosIncidencia codigo={codigo} adjuntos={adjuntos} alCambiarAdjuntos={recargarAdjuntos} />
    </>
  );
}

export default FichaIncidencia;
