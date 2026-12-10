import { useState } from 'react';
import { Link } from 'react-router-dom';
import { obtenerSesion } from '../servicios/servicioSesion';
import { ordenarLista } from '../utilidades/ordenarLista';
import LogoProyecto from './LogoProyecto';
import TituloOrdenable from './TituloOrdenable';

// Orden logico de los estados (si se ordenaran por el texto, EN CURSO saldria antes que POR HACER)
const ORDEN_ESTADOS = ['POR HACER', 'EN CURSO', 'HECHO'];

// Ordena la lista por la columna elegida; el estado se ordena por su posicion en ORDEN_ESTADOS. Recibe la lista y el orden. Devuelve la lista ordenada
function ordenarIncidencias(incidencias, orden) {
  if (orden.campo === '') {
    return incidencias;
  }
  if (orden.campo === 'estado') {
    // A cada incidencia se le pone un numero segun su estado (0, 1 o 2) y se ordena por ese numero
    const conNumero = incidencias.map((i) => ({ ...i, numeroEstado: ORDEN_ESTADOS.indexOf(i.estado) }));
    return ordenarLista(conNumero, 'numeroEstado', orden.ascendente);
  }
  return ordenarLista(incidencias, orden.campo, orden.ascendente);
}

// Pasa una fecha de la API a formato dia/mes/anio. Recibe la fecha en texto. Devuelve la fecha formateada
function formatearFecha(fecha) {
  return new Date(fecha).toLocaleDateString('es-ES');
}

// Tabla con las incidencias, ordenable pulsando en los titulos. Recibe la lista, si se muestra la columna Cliente y que hacer al abrir una. Devuelve la tabla
function TablaIncidencias({ incidencias, mostrarCliente, alAbrir }) {
  const esCliente = obtenerSesion()?.rol === 'CLIENTE';

  // Columna por la que se ordena (vacia = el orden de la API: prioridad alta primero y luego la mas nueva)
  const [orden, setOrden] = useState({ campo: '', ascendente: true });

  if (incidencias.length === 0) {
    return <p className="texto-informativo">No hay incidencias.</p>;
  }

  const lista = ordenarIncidencias(incidencias, orden);

  return (
    <div className="contenedor-tabla">
      <table className="tabla">
        <caption>{incidencias.length} incidencias</caption>
        <thead>
          <tr>
            <TituloOrdenable texto="Código" campo="codigoIncidencia" orden={orden} setOrden={setOrden} mayorPrimero={true} />
            <TituloOrdenable texto="Título" campo="titulo" orden={orden} setOrden={setOrden} />
            <TituloOrdenable texto="Proyecto" campo="nombreProyecto" orden={orden} setOrden={setOrden} />
            {mostrarCliente && <TituloOrdenable texto="Cliente" campo="nombreCliente" orden={orden} setOrden={setOrden} />}
            <TituloOrdenable texto="Estado" campo="estado" orden={orden} setOrden={setOrden} />
            <TituloOrdenable texto="Asignado a" campo="nombreAsignado" orden={orden} setOrden={setOrden} />
            <TituloOrdenable texto="Creada por" campo="nombreCreador" orden={orden} setOrden={setOrden} />
            <TituloOrdenable texto="Fecha" campo="fechaCreacion" orden={orden} setOrden={setOrden} mayorPrimero={true} />
          </tr>
        </thead>
        <tbody>
          {lista.map((incidencia) => (
            <tr key={incidencia.codigoIncidencia}>
              <td>#{incidencia.codigoIncidencia}</td>
              <td>
                {incidencia.prioridad && !esCliente && (
                  <span className="estrella-prioridad" title="Prioridad alta">
                    <span aria-hidden="true">★ </span>
                    <span className="solo-lector">Prioridad alta:</span>
                  </span>
                )}
                {/* Abre la ficha en una ventana emergente (el enlace sigue sirviendo para abrirla en otra pestana) */}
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
              </td>
              <td>
                {incidencia.nombreProyecto ? (
                  <span className="proyecto-con-logo">
                    <LogoProyecto nombre={incidencia.nombreProyecto} logo={incidencia.logoProyecto} />
                    {incidencia.nombreProyecto}
                  </span>
                ) : (
                  <span className="sin-asignar">Sin proyecto</span>
                )}
              </td>
              {mostrarCliente && <td>{incidencia.nombreCliente}</td>}
              <td>
                <span className={'estado estado-' + incidencia.estado.replace(' ', '-').toLowerCase()}>
                  {incidencia.estado}
                </span>
              </td>
              <td>{incidencia.nombreAsignado ?? <span className="sin-asignar">Sin asignar</span>}</td>
              <td>{incidencia.nombreCreador}</td>
              <td>{formatearFecha(incidencia.fechaCreacion)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TablaIncidencias;
