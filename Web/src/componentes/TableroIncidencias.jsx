import { useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerSesion } from '../servicios/servicioSesion';
import LogoProyecto from './LogoProyecto';

// Las tres columnas del tablero, en orden
const COLUMNAS = ['POR HACER', 'EN CURSO', 'HECHO'];

// Tablero con una columna por estado. Los trabajadores pueden arrastrar las tarjetas (o usar las flechas) para cambiar el estado. Recibe la lista, si se muestra el cliente, que hacer al mover y al abrir una. Devuelve el tablero
function TableroIncidencias({ incidencias, mostrarCliente, alMover, alAbrir }) {
  const usuario = obtenerSesion();
  const puedeMover = usuario?.rol === 'ADMINISTRADOR' || usuario?.rol === 'TECNICO';
  const esCliente = usuario?.rol === 'CLIENTE';
  const [columnaEncima, setColumnaEncima] = useState('');
  const [error, setError] = useState('');

  // Cambia el estado de una incidencia y avisa si falla. Recibe el codigo y el estado nuevo. No devuelve nada
  async function mover(codigo, estado) {
    setError('');
    try {
      await alMover(codigo, estado);
    } catch (e) {
      setError(e.message);
    }
  }

  // Se ejecuta al soltar una tarjeta en una columna. Recibe el evento y el estado de la columna. No devuelve nada
  function soltar(evento, estado) {
    evento.preventDefault();
    setColumnaEncima('');
    // El codigo de la tarjeta se guardo al empezar a arrastrar (onDragStart)
    const codigo = Number(evento.dataTransfer.getData('text/plain'));
    const incidencia = incidencias.find((i) => i.codigoIncidencia === codigo);
    if (incidencia && incidencia.estado !== estado) {
      mover(codigo, estado);
    }
  }

  return (
    <>
      {error && <p className="mensaje-error" role="alert">{error}</p>}
      {puedeMover && (
        <p className="texto-informativo nota-tablero">
          Arrastra una tarjeta a otra columna (o usa las flechas) para cambiar su estado.
        </p>
      )}

      <div className="tablero">
        {COLUMNAS.map((estado, posicion) => {
          const deLaColumna = incidencias.filter((i) => i.estado === estado);
          return (
            <section
              key={estado}
              className={'columna-tablero' + (columnaEncima === estado ? ' columna-encima' : '')}
              aria-labelledby={'columna-' + posicion}
              onDragOver={(e) => {
                // preventDefault es lo que permite soltar aqui (por defecto el navegador no deja)
                if (puedeMover) {
                  e.preventDefault();
                  setColumnaEncima(estado);
                }
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                  setColumnaEncima('');
                }
              }}
              onDrop={(e) => soltar(e, estado)}
            >
              <h2 id={'columna-' + posicion} className="titulo-columna">
                <span className={'estado estado-' + estado.replace(' ', '-').toLowerCase()}>{estado}</span>
                <span className="contador-columna">{deLaColumna.length}</span>
              </h2>

              {deLaColumna.length === 0 && <p className="texto-informativo columna-vacia">Sin incidencias</p>}

              <ul className="lista-tarjetas">
                {deLaColumna.map((incidencia) => (
                  <li
                    key={incidencia.codigoIncidencia}
                    className={'tarjeta-incidencia' + (puedeMover ? ' tarjeta-movible' : '')}
                    draggable={puedeMover}
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', incidencia.codigoIncidencia)}
                  >
                    {/* Primera linea: logo del proyecto, codigo y estrella (asi el texto de abajo queda alineado) */}
                    <span className="codigo-proyecto cabecera-tarjeta">
                      {incidencia.nombreProyecto && (
                        <LogoProyecto nombre={incidencia.nombreProyecto} logo={incidencia.logoProyecto} />
                      )}
                      #{incidencia.codigoIncidencia}
                      {incidencia.prioridad && !esCliente && (
                        <span className="estrella-prioridad" title="Prioridad alta">
                          <span aria-hidden="true"> ★</span>
                          <span className="solo-lector"> Prioridad alta</span>
                        </span>
                      )}
                    </span>
                    <Link
                      className="enlace-incidencia"
                      to={'/incidencias/' + incidencia.codigoIncidencia}
                      onClick={(e) => {
                        e.preventDefault();
                        alAbrir(incidencia.codigoIncidencia);
                      }}
                    >
                      {incidencia.titulo}
                    </Link>
                    <p className="datos-tarjeta">{incidencia.nombreProyecto ?? 'Sin proyecto'}</p>
                    {mostrarCliente && <p className="datos-tarjeta">{incidencia.nombreCliente}</p>}
                    <p className="datos-tarjeta">
                      {incidencia.nombreAsignado ?? <span className="sin-asignar">Sin asignar</span>}
                    </p>

                    {/* Flechas para mover con el teclado o en el movil, donde no se puede arrastrar */}
                    {puedeMover && (
                      <div className="flechas-tarjeta">
                        {posicion > 0 && (
                          <button
                            type="button"
                            aria-label={'Mover #' + incidencia.codigoIncidencia + ' a ' + COLUMNAS[posicion - 1]}
                            onClick={() => mover(incidencia.codigoIncidencia, COLUMNAS[posicion - 1])}
                          >
                            ←
                          </button>
                        )}
                        {posicion < COLUMNAS.length - 1 && (
                          <button
                            type="button"
                            aria-label={'Mover #' + incidencia.codigoIncidencia + ' a ' + COLUMNAS[posicion + 1]}
                            onClick={() => mover(incidencia.codigoIncidencia, COLUMNAS[posicion + 1])}
                          >
                            →
                          </button>
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}

export default TableroIncidencias;
