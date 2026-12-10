import { useNavigate } from 'react-router-dom';
import Cabecera from '../componentes/Cabecera';
import FormularioProyecto from '../componentes/FormularioProyecto';
import PiePagina from '../componentes/PiePagina';
import { crearProyecto } from '../servicios/servicioProyectos';

// Pagina para crear un proyecto con su logo (solo administrador). Sin parametros. Devuelve la pagina con el formulario vacio
function PaginaNuevoProyecto() {
  const navegar = useNavigate();

  // Manda el proyecto a la API y abre su ficha. Recibe el nombre, la descripcion y el logo. No devuelve nada
  async function guardar(nombre, descripcion, archivoLogo) {
    const codigoNuevo = await crearProyecto(nombre, descripcion, archivoLogo);
    navegar('/proyectos/' + codigoNuevo);
  }

  return (
    <div className="pagina">
      <Cabecera />
      <main className="contenido-pagina contenido-estrecho">
        <h1>Nuevo proyecto</h1>
        <p className="texto-informativo">Los campos con * son obligatorios.</p>
        <FormularioProyecto
          datosIniciales={{ nombre: '', descripcion: '', logoActual: '' }}
          textoBoton="Crear proyecto"
          alGuardar={guardar}
          alCancelar={() => navegar('/proyectos')}
        />
      </main>
      <PiePagina />
    </div>
  );
}

export default PaginaNuevoProyecto;
