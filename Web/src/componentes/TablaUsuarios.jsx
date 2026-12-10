import { useState } from 'react';
import { ordenarLista } from '../utilidades/ordenarLista';
import TituloOrdenable from './TituloOrdenable';

// Pasa una fecha de la API a formato dia/mes/anio. Recibe la fecha en texto. Devuelve la fecha formateada
function formatearFecha(fecha) {
  return new Date(fecha).toLocaleDateString('es-ES');
}

// Tabla de un grupo de usuarios que se puede plegar, ordenable pulsando en los titulos. Recibe el titulo, la lista, si se muestra la empresa y que hacer al abrir uno. Devuelve la seccion
function TablaUsuarios({ titulo, usuarios, mostrarEmpresa, alAbrir }) {
  const [orden, setOrden] = useState({ campo: 'nombre', ascendente: true });
  const [abierto, setAbierto] = useState(true);
  const lista = ordenarLista(usuarios, orden.campo, orden.ascendente);
  const idTitulo = 'titulo-' + titulo.toLowerCase().replace(' ', '-');
  const idContenido = 'contenido-' + titulo.toLowerCase().replace(' ', '-');

  return (
    <section className="grupo-usuarios" aria-labelledby={idTitulo}>
      {/* El titulo es un boton que pliega o despliega la tabla (aria-expanded dice si esta abierta) */}
      <h2 id={idTitulo}>
        <button
          type="button"
          className="boton-plegar"
          aria-expanded={abierto}
          aria-controls={idContenido}
          onClick={() => setAbierto(!abierto)}
        >
          <span className="flecha-plegar" aria-hidden="true">{abierto ? '▼' : '▶'}</span>
          {titulo} <span className="contador-columna">({usuarios.length})</span>
        </button>
      </h2>
      <div id={idContenido} hidden={!abierto}>
        {usuarios.length === 0 ? (
          <p className="texto-informativo">No hay usuarios con este rol.</p>
        ) : (
          <div className="contenedor-tabla">
            <table className="tabla">
              <thead>
                <tr>
                  <TituloOrdenable texto="Nombre" campo="nombre" orden={orden} setOrden={setOrden} />
                  <TituloOrdenable texto="Apellidos" campo="apellidos" orden={orden} setOrden={setOrden} />
                  <TituloOrdenable texto="Email" campo="email" orden={orden} setOrden={setOrden} />
                  {mostrarEmpresa && <TituloOrdenable texto="Empresa" campo="nombreCliente" orden={orden} setOrden={setOrden} />}
                  <TituloOrdenable texto="Fecha de alta" campo="fechaAlta" orden={orden} setOrden={setOrden} mayorPrimero={true} />
                </tr>
              </thead>
              <tbody>
                {lista.map((usuario) => (
                  <tr key={usuario.codigoUsuario}>
                    <td>
                      {/* El nombre abre el usuario en una ventana emergente para editarlo */}
                      <button type="button" className="enlace-incidencia boton-enlace" onClick={() => alAbrir(usuario)}>
                        {usuario.nombre}
                      </button>
                    </td>
                    <td>{usuario.apellidos ?? '-'}</td>
                    <td>{usuario.email}</td>
                    {mostrarEmpresa && <td>{usuario.nombreCliente}</td>}
                    <td>{formatearFecha(usuario.fechaAlta)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default TablaUsuarios;
