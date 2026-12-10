import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Cabecera from '../componentes/Cabecera';
import FormularioProyecto from '../componentes/FormularioProyecto';
import PiePagina from '../componentes/PiePagina';
import { URL_LOGOS } from '../servicios/configuracion';
import { editarProyecto, obtenerProyecto } from '../servicios/servicioProyectos';

// Pagina para editar un proyecto (solo administrador). Sin parametros (el codigo viene en la direccion). Devuelve la pagina con el formulario relleno
function PaginaEditarProyecto() {
  const { codigo } = useParams();
  const navegar = useNavigate();
  const [proyecto, setProyecto] = useState(null);
  const [error, setError] = useState('');

  // Al abrir la pagina pide el proyecto para rellenar el formulario
  useEffect(() => {
    obtenerProyecto(codigo)
      .then((datos) => setProyecto(datos))
      .catch((e) => setError(e.message));
  }, [codigo]);

  // Manda los cambios a la API y vuelve a la ficha del proyecto. Recibe el nombre, la descripcion y el logo nuevo. No devuelve nada
  async function guardar(nombre, descripcion, archivoLogo) {
    await editarProyecto(codigo, nombre, descripcion, archivoLogo);
    navegar('/proyectos/' + codigo);
  }

  return (
    <div className="pagina">
      <Cabecera />
      <main className="contenido-pagina contenido-estrecho">
        <h1>Editar proyecto #{codigo}</h1>
        <p className="texto-informativo">Si no eliges un logo nuevo, se queda el que tenía.</p>
        {error && <p className="mensaje-error" role="alert">{error}</p>}
        {!proyecto && !error && <p className="texto-informativo">Cargando proyecto...</p>}

        {/* El formulario se pinta cuando ya han llegado los datos, para que salga relleno */}
        {proyecto && (
          <FormularioProyecto
            datosIniciales={{
              nombre: proyecto.nombre,
              descripcion: proyecto.descripcion ?? '',
              logoActual: proyecto.logo ? URL_LOGOS + proyecto.logo : '',
            }}
            textoBoton="Guardar cambios"
            alGuardar={guardar}
            alCancelar={() => navegar('/proyectos/' + codigo)}
          />
        )}
      </main>
      <PiePagina />
    </div>
  );
}

export default PaginaEditarProyecto;
