import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import BotonesFlotantes from './componentes/BotonesFlotantes';
import RutaProtegida from './componentes/RutaProtegida';
import PaginaCliente from './paginas/PaginaCliente';
import PaginaDetalleIncidencia from './paginas/PaginaDetalleIncidencia';
import PaginaDetalleProyecto from './paginas/PaginaDetalleProyecto';
import PaginaEditarIncidencia from './paginas/PaginaEditarIncidencia';
import PaginaEditarProyecto from './paginas/PaginaEditarProyecto';
import PaginaLogin from './paginas/PaginaLogin';
import PaginaNuevaIncidencia from './paginas/PaginaNuevaIncidencia';
import PaginaNuevoCliente from './paginas/PaginaNuevoCliente';
import PaginaNuevoProyecto from './paginas/PaginaNuevoProyecto';
import PaginaProyectos from './paginas/PaginaProyectos';
import PaginaTrabajador from './paginas/PaginaTrabajador';
import PaginaUsuarios from './paginas/PaginaUsuarios';

// Roles que pueden entrar en cada pagina
const TRABAJADORES = ['ADMINISTRADOR', 'TECNICO'];
const TODOS = ['ADMINISTRADOR', 'TECNICO', 'CLIENTE'];

// Componente principal: decide que pagina se ve segun la direccion. Sin parametros. Devuelve la pagina que toca
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PaginaLogin />} />
        <Route
          path="/trabajador"
          element={
            <RutaProtegida rolesPermitidos={TRABAJADORES}>
              <PaginaTrabajador />
            </RutaProtegida>
          }
        />
        <Route
          path="/cliente"
          element={
            <RutaProtegida rolesPermitidos={['CLIENTE']}>
              <PaginaCliente />
            </RutaProtegida>
          }
        />
        <Route
          path="/incidencias/nueva"
          element={
            <RutaProtegida rolesPermitidos={TODOS}>
              <PaginaNuevaIncidencia />
            </RutaProtegida>
          }
        />
        <Route
          path="/incidencias/:codigo"
          element={
            <RutaProtegida rolesPermitidos={TODOS}>
              <PaginaDetalleIncidencia />
            </RutaProtegida>
          }
        />
        <Route
          path="/incidencias/:codigo/editar"
          element={
            <RutaProtegida rolesPermitidos={TRABAJADORES}>
              <PaginaEditarIncidencia />
            </RutaProtegida>
          }
        />
        <Route
          path="/proyectos"
          element={
            <RutaProtegida rolesPermitidos={TRABAJADORES}>
              <PaginaProyectos />
            </RutaProtegida>
          }
        />
        <Route
          path="/proyectos/nuevo"
          element={
            <RutaProtegida rolesPermitidos={['ADMINISTRADOR']}>
              <PaginaNuevoProyecto />
            </RutaProtegida>
          }
        />
        <Route
          path="/proyectos/:codigo"
          element={
            <RutaProtegida rolesPermitidos={TRABAJADORES}>
              <PaginaDetalleProyecto />
            </RutaProtegida>
          }
        />
        <Route
          path="/proyectos/:codigo/editar"
          element={
            <RutaProtegida rolesPermitidos={['ADMINISTRADOR']}>
              <PaginaEditarProyecto />
            </RutaProtegida>
          }
        />
        <Route
          path="/proyectos/:codigo/clientes/nuevo"
          element={
            <RutaProtegida rolesPermitidos={['ADMINISTRADOR']}>
              <PaginaNuevoCliente />
            </RutaProtegida>
          }
        />
        <Route
          path="/usuarios"
          element={
            <RutaProtegida rolesPermitidos={['ADMINISTRADOR']}>
              <PaginaUsuarios />
            </RutaProtegida>
          }
        />
        {/* Cualquier otra direccion vuelve al login */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Botones de abajo a la derecha (subir, accesibilidad y modo oscuro): salen en todas las paginas */}
      <BotonesFlotantes />
    </BrowserRouter>
  );
}

export default App;
