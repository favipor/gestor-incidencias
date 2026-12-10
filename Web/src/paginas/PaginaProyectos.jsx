import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Cabecera from '../componentes/Cabecera';
import FichaProyecto from '../componentes/FichaProyecto';
import PiePagina from '../componentes/PiePagina';
import VentanaEmergente from '../componentes/VentanaEmergente';
import { URL_LOGOS } from '../servicios/configuracion';
import { listarProyectos } from '../servicios/servicioProyectos';
import { obtenerSesion } from '../servicios/servicioSesion';

// Pagina con el listado de proyectos en tarjetas (solo trabajadores; al pinchar uno se abre en una ventana). Sin parametros. Devuelve la pagina
function PaginaProyectos() {
  const navegar = useNavigate();
  const usuario = obtenerSesion();
  const esAdministrador = usuario?.rol === 'ADMINISTRADOR';
  const esTrabajador = esAdministrador || usuario?.rol === 'TECNICO';

  const [proyectos, setProyectos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Proyecto abierto en la ventana emergente (null = ninguno) y un contador para volver a pedir la lista cuando cambia algo
  const [codigoAbierto, setCodigoAbierto] = useState(null);
  const [recarga, setRecarga] = useState(0);

  // Pide los proyectos a la API al abrir la pagina y cuando se cambia algo en la ventana
  useEffect(() => {
    listarProyectos()
      .then((lista) => setProyectos(lista))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, [recarga]);

  // Cierra la ventana emergente (useCallback para que sea siempre la misma funcion). Sin parametros. No devuelve nada
  const cerrarFicha = useCallback(() => setCodigoAbierto(null), []);

  // Vuelve a pedir la lista de proyectos. Sin parametros. No devuelve nada
  const recargarLista = useCallback(() => setRecarga((r) => r + 1), []);

  return (
    <div className="pagina">
      <Cabecera />
      <main className="contenido-pagina">
        <div className="cabecera-listado">
          <h1>Proyectos</h1>
          {esAdministrador && (
            <div className="botones-listado">
              <button type="button" className="boton boton-secundario" onClick={() => navegar('/proyectos/nuevo')}>
                + Crear proyecto
              </button>
            </div>
          )}
        </div>

        {cargando && <p className="texto-informativo">Cargando proyectos...</p>}
        {error && <p className="mensaje-error" role="alert">{error}</p>}
        {!cargando && !error && proyectos.length === 0 && <p className="texto-informativo">Todavía no hay proyectos.</p>}

        <ul className="lista-proyectos">
          {proyectos.map((proyecto) => (
            <li key={proyecto.codigoProyecto} className="tarjeta-proyecto">
              {/* Si no tiene logo se pone la primera letra del nombre */}
              {proyecto.logo ? (
                <img className="logo-proyecto" src={URL_LOGOS + proyecto.logo} alt={'Logo de ' + proyecto.nombre} />
              ) : (
                <span className="logo-proyecto logo-vacio" aria-hidden="true">{proyecto.nombre.charAt(0)}</span>
              )}
              <div>
                <p className="codigo-proyecto">#{proyecto.codigoProyecto}</p>
                {/* Los trabajadores pueden abrir la ficha del proyecto (sus clientes); el cliente solo lo ve */}
                <h2>
                  {esTrabajador ? (
                    <Link
                      className="enlace-incidencia"
                      to={'/proyectos/' + proyecto.codigoProyecto}
                      onClick={(e) => {
                        e.preventDefault();
                        setCodigoAbierto(proyecto.codigoProyecto);
                      }}
                    >
                      {proyecto.nombre}
                    </Link>
                  ) : (
                    proyecto.nombre
                  )}
                </h2>
                <p className="texto-informativo">{proyecto.descripcion ?? 'Sin descripción.'}</p>
                <p className="numero-incidencias">{proyecto.numeroIncidencias} incidencias</p>
              </div>
            </li>
          ))}
        </ul>

        {/* Ficha del proyecto en una ventana emergente con el fondo difuminado */}
        {codigoAbierto && (
          <VentanaEmergente titulo={'Proyecto #' + codigoAbierto} alCerrar={cerrarFicha}>
            <FichaProyecto
              codigo={codigoAbierto}
              alCambiar={recargarLista}
              alBorrar={() => {
                cerrarFicha();
                recargarLista();
              }}
            />
          </VentanaEmergente>
        )}
      </main>
      <PiePagina />
    </div>
  );
}

export default PaginaProyectos;
