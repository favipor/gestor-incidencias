import { useCallback, useEffect, useState } from 'react';
import Cabecera from '../componentes/Cabecera';
import FormularioUsuario from '../componentes/FormularioUsuario';
import PiePagina from '../componentes/PiePagina';
import TablaUsuarios from '../componentes/TablaUsuarios';
import VentanaEmergente from '../componentes/VentanaEmergente';
import { borrarUsuario, crearUsuario, editarUsuario, listarUsuarios } from '../servicios/servicioUsuarios';

// Pagina de usuarios (solo administrador): tres listas por rol y crear, editar y borrar en una ventana. Sin parametros. Devuelve la pagina
function PaginaUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  // Usuario abierto en la ventana: null = cerrada, 'nuevo' = crear, o el usuario que se edita
  const [abierto, setAbierto] = useState(null);

  // Pide los usuarios a la API. Sin parametros. No devuelve nada
  const cargarUsuarios = useCallback(() => {
    listarUsuarios()
      .then((lista) => setUsuarios(lista))
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  // Al abrir la pagina pide los usuarios
  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

  // Cierra la ventana (useCallback para que sea siempre la misma funcion). Sin parametros. No devuelve nada
  const cerrarVentana = useCallback(() => setAbierto(null), []);

  // Crea o edita segun lo que este abierto, cierra la ventana y recarga la lista. Recibe los datos del formulario. No devuelve nada
  async function guardar(datos) {
    if (abierto === 'nuevo') {
      await crearUsuario(datos);
      setMensaje('Usuario creado');
    } else {
      await editarUsuario(abierto.codigoUsuario, datos);
      setMensaje('Cambios guardados');
    }
    setAbierto(null);
    cargarUsuarios();
  }

  // Pide confirmacion y borra el usuario abierto (con sus comentarios). Sin parametros. No devuelve nada
  async function borrar() {
    if (!window.confirm('¿Seguro que quieres borrar a ' + abierto.nombre + '? También se borrarán sus comentarios. No se puede deshacer.')) {
      return;
    }
    await borrarUsuario(abierto.codigoUsuario);
    setMensaje('Usuario borrado');
    setAbierto(null);
    cargarUsuarios();
  }

  return (
    <div className="pagina">
      <Cabecera />
      <main className="contenido-pagina">
        <div className="cabecera-listado">
          <h1>Usuarios</h1>
          <div className="botones-listado">
            <button
              type="button"
              className="boton boton-secundario"
              onClick={() => {
                setMensaje('');
                setAbierto('nuevo');
              }}
            >
              + Nuevo usuario
            </button>
          </div>
        </div>

        {cargando && <p className="texto-informativo">Cargando usuarios...</p>}
        {error && <p className="mensaje-error" role="alert">{error}</p>}
        {mensaje && <p className="mensaje-correcto" role="status">{mensaje}</p>}

        {/* Un listado separado por cada rol */}
        {!cargando && !error && (
          <>
            <TablaUsuarios titulo="Administradores" usuarios={usuarios.filter((u) => u.rol === 'ADMINISTRADOR')} alAbrir={setAbierto} />
            <TablaUsuarios titulo="Técnicos" usuarios={usuarios.filter((u) => u.rol === 'TECNICO')} alAbrir={setAbierto} />
            <TablaUsuarios
              titulo="Clientes"
              usuarios={usuarios.filter((u) => u.rol === 'CLIENTE')}
              mostrarEmpresa={true}
              alAbrir={setAbierto}
            />
          </>
        )}

        {/* Crear o editar en una ventana emergente con el fondo difuminado */}
        {abierto && (
          <VentanaEmergente titulo={abierto === 'nuevo' ? 'Nuevo usuario' : 'Editar usuario'} alCerrar={cerrarVentana}>
            <FormularioUsuario
              usuario={abierto === 'nuevo' ? null : abierto}
              alGuardar={guardar}
              alCancelar={cerrarVentana}
              alBorrar={borrar}
            />
          </VentanaEmergente>
        )}
      </main>
      <PiePagina />
    </div>
  );
}

export default PaginaUsuarios;
