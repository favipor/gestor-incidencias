import { useNavigate } from 'react-router-dom';
import Cabecera from '../componentes/Cabecera';
import FormularioIncidencia from '../componentes/FormularioIncidencia';
import PiePagina from '../componentes/PiePagina';
import { crearIncidencia, subirAdjuntos } from '../servicios/servicioIncidencias';
import { obtenerSesion, paginaSegunRol } from '../servicios/servicioSesion';

// Pagina para crear una incidencia (la pueden usar todos los roles). Sin parametros. Devuelve la pagina con el formulario vacio
function PaginaNuevaIncidencia() {
  const navegar = useNavigate();
  const usuario = obtenerSesion();
  const datosVacios = { titulo: '', descripcion: '', codigoCliente: '', codigoAsignado: '', codigoProyecto: '', prioridad: false };

  // Manda la incidencia a la API, sube sus archivos y abre su ficha. Recibe los datos y los archivos del formulario. No devuelve nada
  async function guardar(datos, archivos) {
    const codigoNuevo = await crearIncidencia(datos);
    // Los archivos se suben despues, porque hace falta el codigo de la incidencia
    if (archivos.length > 0) {
      await subirAdjuntos(codigoNuevo, archivos, null);
    }
    navegar('/incidencias/' + codigoNuevo);
  }

  return (
    <div className="pagina">
      <Cabecera />
      <main className="contenido-pagina contenido-estrecho">
        <h1>Nueva incidencia</h1>
        <p className="texto-informativo">Los campos con * son obligatorios.</p>
        <FormularioIncidencia
          datosIniciales={datosVacios}
          textoBoton="Crear incidencia"
          alGuardar={guardar}
          alCancelar={() => navegar(paginaSegunRol(usuario.rol))}
          permitirArchivos={true}
        />
      </main>
      <PiePagina />
    </div>
  );
}

export default PaginaNuevaIncidencia;
