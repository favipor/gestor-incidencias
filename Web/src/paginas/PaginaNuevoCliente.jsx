import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Cabecera from '../componentes/Cabecera';
import PiePagina from '../componentes/PiePagina';
import { crearCliente, obtenerProyecto } from '../servicios/servicioProyectos';

// Pagina para crear un cliente dentro de un proyecto (solo administrador). Sin parametros (el codigo del proyecto viene en la direccion). Devuelve la pagina
function PaginaNuevoCliente() {
  const { codigo } = useParams();
  const navegar = useNavigate();
  const [nombreProyecto, setNombreProyecto] = useState('');
  const [nombre, setNombre] = useState('');
  const [cif, setCif] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Pide el proyecto solo para poner su nombre en el titulo
  useEffect(() => {
    obtenerProyecto(codigo)
      .then((proyecto) => setNombreProyecto(proyecto.nombre))
      .catch((e) => setError(e.message));
  }, [codigo]);

  // Se ejecuta al pulsar Crear cliente. Recibe el evento del formulario. No devuelve nada
  async function enviarFormulario(evento) {
    evento.preventDefault();
    setError('');

    if (nombre.trim() === '') {
      setError('El nombre es obligatorio');
      return;
    }

    setGuardando(true);
    try {
      await crearCliente(codigo, { nombre: nombre, cif: cif, email: email, telefono: telefono });
      navegar('/proyectos/' + codigo);
    } catch (e) {
      setError(e.message);
      setGuardando(false);
    }
  }

  return (
    <div className="pagina">
      <Cabecera />
      <main className="contenido-pagina contenido-estrecho">
        <h1>Nuevo cliente</h1>
        <p className="texto-informativo">
          Se creará dentro del proyecto <strong>{nombreProyecto}</strong>. Los campos con * son obligatorios.
        </p>

        <form className="tarjeta formulario" onSubmit={enviarFormulario}>
          <label htmlFor="nombre">Nombre de la empresa *</label>
          <input id="nombre" type="text" maxLength={100} required value={nombre} onChange={(e) => setNombre(e.target.value)} />

          <label htmlFor="cif">CIF</label>
          <input id="cif" type="text" maxLength={15} value={cif} onChange={(e) => setCif(e.target.value)} />

          <label htmlFor="email">Email de contacto</label>
          <input id="email" type="email" maxLength={100} value={email} onChange={(e) => setEmail(e.target.value)} />

          <label htmlFor="telefono">Teléfono</label>
          <input id="telefono" type="tel" maxLength={20} value={telefono} onChange={(e) => setTelefono(e.target.value)} />

          {error && <p className="mensaje-error" role="alert">{error}</p>}

          <div className="botones-formulario">
            <button type="button" className="boton boton-claro" onClick={() => navegar('/proyectos/' + codigo)}>Cancelar</button>
            <button type="submit" className="boton" disabled={guardando}>
              {guardando ? 'Guardando...' : 'Crear cliente'}
            </button>
          </div>
        </form>
      </main>
      <PiePagina />
    </div>
  );
}

export default PaginaNuevoCliente;
