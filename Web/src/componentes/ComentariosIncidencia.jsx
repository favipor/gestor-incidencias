import { useEffect, useState } from 'react';
import {
  borrarAdjunto,
  borrarComentario,
  crearComentario,
  editarComentario,
  listarComentarios,
  subirAdjuntos,
} from '../servicios/servicioIncidencias';
import { obtenerSesion } from '../servicios/servicioSesion';
import { comprobarArchivos, EXTENSIONES_ADJUNTOS } from '../utilidades/comprobarArchivos';
import ListaAdjuntos from './ListaAdjuntos';

// Pasa una fecha de la API a formato dia/mes/anio hora:minutos. Recibe la fecha en texto. Devuelve la fecha formateada
function formatearFechaHora(fecha) {
  return new Date(fecha).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
}

// Lista de comentarios de una incidencia y formulario para escribir uno nuevo (con archivos). El autor puede editar o borrar los suyos. Recibe el codigo de la incidencia, sus adjuntos y que hacer cuando cambian. Devuelve la seccion
function ComentariosIncidencia({ codigo, adjuntos, alCambiarAdjuntos }) {
  const usuario = obtenerSesion();
  const esCliente = usuario?.rol === 'CLIENTE';
  const [comentarios, setComentarios] = useState([]);
  const [texto, setTexto] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Archivos elegidos para el comentario nuevo. La clave sirve para vaciar el campo de archivos despues de enviar
  const [archivos, setArchivos] = useState([]);
  const [claveArchivos, setClaveArchivos] = useState(0);

  // Comentario que se esta editando (null = ninguno) y su texto nuevo
  const [codigoEditando, setCodigoEditando] = useState(null);
  const [textoEditado, setTextoEditado] = useState('');

  // Al abrir la ficha pide los comentarios a la API
  useEffect(() => {
    listarComentarios(codigo)
      .then((lista) => setComentarios(lista))
      .catch((e) => setError(e.message));
  }, [codigo]);

  // Guarda el comentario escrito y vuelve a pedir la lista para que salga el nuevo. Recibe el evento del formulario. No devuelve nada
  async function enviarComentario(evento) {
    evento.preventDefault();
    setError('');
    if (texto.trim() === '') {
      setError('Escribe algo antes de enviar el comentario');
      return;
    }
    const problema = comprobarArchivos(archivos);
    if (problema) {
      setError(problema);
      return;
    }
    setEnviando(true);
    try {
      // Primero se crea el comentario y con su codigo se suben los archivos
      const codigoNuevo = await crearComentario(codigo, texto);
      if (archivos.length > 0) {
        await subirAdjuntos(codigo, archivos, codigoNuevo);
        alCambiarAdjuntos();
      }
      setTexto('');
      setArchivos([]);
      setClaveArchivos(claveArchivos + 1);
      setComentarios(await listarComentarios(codigo));
    } catch (e) {
      setError(e.message);
    }
    setEnviando(false);
  }

  // Pone un comentario en modo edicion con su texto actual. Recibe el comentario. No devuelve nada
  function empezarEdicion(comentario) {
    setError('');
    setCodigoEditando(comentario.codigoComentario);
    setTextoEditado(comentario.texto);
  }

  // Guarda el texto nuevo del comentario que se esta editando. Sin parametros. No devuelve nada
  async function guardarEdicion() {
    setError('');
    if (textoEditado.trim() === '') {
      setError('El comentario no puede quedar vacío');
      return;
    }
    try {
      await editarComentario(codigo, codigoEditando, textoEditado);
      setCodigoEditando(null);
      setComentarios(await listarComentarios(codigo));
    } catch (e) {
      setError(e.message);
    }
  }

  // Pide confirmacion y borra un comentario. Recibe el codigo del comentario. No devuelve nada
  async function borrar(codigoComentario) {
    if (!window.confirm('¿Seguro que quieres borrar este comentario?')) {
      return;
    }
    setError('');
    try {
      await borrarComentario(codigo, codigoComentario);
      setComentarios(await listarComentarios(codigo));
      // La API borra tambien sus adjuntos
      alCambiarAdjuntos();
    } catch (e) {
      setError(e.message);
    }
  }

  // Pide confirmacion y quita un adjunto de un comentario. Recibe el adjunto. No devuelve nada
  async function quitarAdjunto(adjunto) {
    if (!window.confirm('¿Quitar el archivo ' + adjunto.nombreOriginal + '?')) {
      return;
    }
    try {
      await borrarAdjunto(codigo, adjunto.codigoAdjunto);
      alCambiarAdjuntos();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <section className="tarjeta" aria-labelledby="titulo-comentarios">
      <h2 id="titulo-comentarios" className="titulo-comentarios">Comentarios ({comentarios.length})</h2>

      {comentarios.length === 0 && <p className="texto-informativo">Todavía no hay comentarios.</p>}

      <ul className="lista-comentarios">
        {comentarios.map((comentario) => (
          <li key={comentario.codigoComentario} className="comentario">
            <p className="autor-comentario">
              <strong>{comentario.nombreUsuario}</strong>
              {/* El cliente no ve el rol de quien escribe */}
              {!esCliente && <span className="rol-comentario">{comentario.rolUsuario}</span>}
              <span className="fecha-comentario">
                {formatearFechaHora(comentario.fecha)}
                {comentario.fechaEdicion && ' (editado)'}
              </span>
            </p>

            {/* Si se esta editando sale un cuadro de texto, si no el texto normal */}
            {codigoEditando === comentario.codigoComentario ? (
              <div className="editar-comentario">
                <label htmlFor="texto-editado" className="solo-lector">Editar comentario</label>
                <textarea
                  id="texto-editado"
                  rows="3"
                  maxLength="1000"
                  value={textoEditado}
                  onChange={(e) => setTextoEditado(e.target.value)}
                />
                <div className="botones-comentario">
                  <button type="button" className="boton boton-secundario boton-claro" onClick={() => setCodigoEditando(null)}>
                    Cancelar
                  </button>
                  <button type="button" className="boton boton-secundario" onClick={guardarEdicion}>
                    Guardar
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="texto-comentario">{comentario.texto}</p>
                <ListaAdjuntos
                  adjuntos={adjuntos.filter((a) => a.codigoComentario === comentario.codigoComentario)}
                  alQuitar={quitarAdjunto}
                />
              </>
            )}

            {/* Solo el autor puede editar o borrar su comentario */}
            {comentario.codigoUsuario === usuario?.codigoUsuario && codigoEditando !== comentario.codigoComentario && (
              <div className="botones-comentario">
                <button type="button" className="boton-texto" onClick={() => empezarEdicion(comentario)}>
                  Editar
                </button>
                <button type="button" className="boton-texto boton-texto-peligro" onClick={() => borrar(comentario.codigoComentario)}>
                  Borrar
                </button>
              </div>
            )}
          </li>
        ))}
      </ul>

      <form className="formulario formulario-comentario" onSubmit={enviarComentario}>
        <label htmlFor="nuevo-comentario">Escribir un comentario</label>
        <textarea
          id="nuevo-comentario"
          rows="3"
          maxLength="1000"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
        <label htmlFor="archivos-comentario">Adjuntar archivos (imágenes, PDF, Word o Excel, máximo 5 MB cada uno)</label>
        <input
          key={claveArchivos}
          id="archivos-comentario"
          type="file"
          multiple
          accept={EXTENSIONES_ADJUNTOS}
          onChange={(e) => setArchivos([...e.target.files])}
        />
        {error && <p className="mensaje-error" role="alert">{error}</p>}
        <div className="botones-formulario">
          <button type="submit" className="boton boton-secundario" disabled={enviando}>
            {enviando ? 'Enviando...' : 'Enviar comentario'}
          </button>
        </div>
      </form>
    </section>
  );
}

export default ComentariosIncidencia;
