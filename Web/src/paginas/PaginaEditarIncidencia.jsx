import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Cabecera from '../componentes/Cabecera';
import FormularioIncidencia from '../componentes/FormularioIncidencia';
import PiePagina from '../componentes/PiePagina';
import { editarIncidencia, obtenerIncidencia } from '../servicios/servicioIncidencias';

// Pagina para editar una incidencia (solo trabajadores). Sin parametros (el codigo viene en la direccion). Devuelve la pagina con el formulario relleno
function PaginaEditarIncidencia() {
  const { codigo } = useParams();
  const navegar = useNavigate();
  const [incidencia, setIncidencia] = useState(null);
  const [error, setError] = useState('');

  // Al abrir la pagina pide la incidencia para rellenar el formulario
  useEffect(() => {
    obtenerIncidencia(codigo)
      .then((datos) => setIncidencia(datos))
      .catch((e) => setError(e.message));
  }, [codigo]);

  // Manda los cambios a la API y vuelve a la ficha. Recibe los datos del formulario. No devuelve nada
  async function guardar(datos) {
    await editarIncidencia(codigo, datos);
    navegar('/incidencias/' + codigo);
  }

  return (
    <div className="pagina">
      <Cabecera />
      <main className="contenido-pagina contenido-estrecho">
        <h1>Editar incidencia #{codigo}</h1>
        {error && <p className="mensaje-error" role="alert">{error}</p>}
        {!incidencia && !error && <p className="texto-informativo">Cargando incidencia...</p>}

        {/* El formulario se pinta cuando ya han llegado los datos, para que salga relleno */}
        {incidencia && (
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
            alGuardar={guardar}
            alCancelar={() => navegar('/incidencias/' + codigo)}
          />
        )}
      </main>
      <PiePagina />
    </div>
  );
}

export default PaginaEditarIncidencia;
