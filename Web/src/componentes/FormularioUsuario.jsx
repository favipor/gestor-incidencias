import { useEffect, useState } from 'react';
import { listarClientes } from '../servicios/servicioListas';

// Formulario para crear o editar un usuario. Recibe el usuario (null al crear), que hacer al guardar, al cancelar y al borrar (solo al editar). Devuelve el formulario
function FormularioUsuario({ usuario, alGuardar, alCancelar, alBorrar }) {
  const esNuevo = usuario === null;

  const [nombre, setNombre] = useState(esNuevo ? '' : usuario.nombre);
  const [apellidos, setApellidos] = useState(esNuevo ? '' : usuario.apellidos ?? '');
  const [email, setEmail] = useState(esNuevo ? '' : usuario.email);
  const [contrasena, setContrasena] = useState('');
  const [rol, setRol] = useState(esNuevo ? 'TECNICO' : usuario.rol);
  const [codigoCliente, setCodigoCliente] = useState(esNuevo || !usuario.codigoCliente ? '' : String(usuario.codigoCliente));
  const [clientes, setClientes] = useState([]);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Al abrir el formulario pide las empresas para el desplegable (solo se usa si el rol es CLIENTE)
  useEffect(() => {
    listarClientes().then((lista) => setClientes(lista));
  }, []);

  // Comprueba los datos y llama a guardar. Recibe el evento del formulario. No devuelve nada
  async function enviarFormulario(evento) {
    evento.preventDefault();
    setError('');
    if (nombre.trim() === '' || email.trim() === '') {
      setError('El nombre y el email son obligatorios');
      return;
    }
    if (esNuevo && contrasena === '') {
      setError('La contraseña es obligatoria');
      return;
    }
    if (contrasena !== '' && contrasena.length < 6) {
      setError('La contraseña tiene que tener al menos 6 caracteres');
      return;
    }
    if (rol === 'CLIENTE' && codigoCliente === '') {
      setError('Hay que elegir la empresa del cliente');
      return;
    }

    const datos = {
      nombre: nombre.trim(),
      apellidos: apellidos.trim() === '' ? null : apellidos.trim(),
      email: email.trim(),
      contrasena: contrasena === '' ? null : contrasena,
      rol: rol,
      codigoCliente: rol === 'CLIENTE' ? Number(codigoCliente) : null,
    };

    setGuardando(true);
    try {
      await alGuardar(datos);
    } catch (e) {
      setError(e.message);
      setGuardando(false);
    }
  }

  // Borra el usuario y, si la API no deja (tiene incidencias), enseña el motivo. Sin parametros. No devuelve nada
  async function borrar() {
    setError('');
    try {
      await alBorrar();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <form className="formulario" onSubmit={enviarFormulario}>
      <h1 className="titulo-editar">{esNuevo ? 'Nuevo usuario' : 'Editar usuario'}</h1>

      <label htmlFor="usuario-nombre">Nombre *</label>
      <input id="usuario-nombre" type="text" maxLength={50} required value={nombre} onChange={(e) => setNombre(e.target.value)} />

      <label htmlFor="usuario-apellidos">Apellidos</label>
      <input id="usuario-apellidos" type="text" maxLength={100} value={apellidos} onChange={(e) => setApellidos(e.target.value)} />

      <label htmlFor="usuario-email">Email *</label>
      <input id="usuario-email" type="email" maxLength={100} required value={email} onChange={(e) => setEmail(e.target.value)} />

      <label htmlFor="usuario-contrasena">{esNuevo ? 'Contraseña *' : 'Contraseña nueva'}</label>
      <input
        id="usuario-contrasena"
        type="password"
        autoComplete="new-password"
        value={contrasena}
        onChange={(e) => setContrasena(e.target.value)}
      />
      {!esNuevo && <p className="texto-informativo aviso-campo">Déjala vacía para no cambiarla.</p>}

      <label htmlFor="usuario-rol">Rol *</label>
      <select id="usuario-rol" value={rol} onChange={(e) => setRol(e.target.value)}>
        <option value="ADMINISTRADOR">Administrador</option>
        <option value="TECNICO">Técnico</option>
        <option value="CLIENTE">Cliente</option>
      </select>

      {/* La empresa solo se elige si el usuario es un cliente */}
      {rol === 'CLIENTE' && (
        <>
          <label htmlFor="usuario-empresa">Empresa *</label>
          <select id="usuario-empresa" value={codigoCliente} onChange={(e) => setCodigoCliente(e.target.value)}>
            <option value="">Elige una empresa</option>
            {clientes.map((cliente) => (
              <option key={cliente.codigo} value={cliente.codigo}>{cliente.nombre}</option>
            ))}
          </select>
        </>
      )}

      {error && <p className="mensaje-error" role="alert">{error}</p>}

      <div className="botones-formulario">
        {/* Borrar a la izquierda, separado de guardar para no pulsarlo sin querer */}
        {!esNuevo && alBorrar && (
          <button type="button" className="boton boton-secundario boton-peligro boton-izquierda" onClick={borrar}>
            Borrar usuario
          </button>
        )}
        <button type="button" className="boton boton-claro" onClick={alCancelar}>Cancelar</button>
        <button type="submit" className="boton" disabled={guardando}>
          {guardando ? 'Guardando...' : esNuevo ? 'Crear usuario' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  );
}

export default FormularioUsuario;
