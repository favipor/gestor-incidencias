import { useState } from 'react';

// Formulario para crear o editar un proyecto con su logo. Recibe los datos iniciales, el texto del boton, que hacer al guardar y al cancelar. Devuelve el formulario
function FormularioProyecto({ datosIniciales, textoBoton, alGuardar, alCancelar }) {
  const [nombre, setNombre] = useState(datosIniciales.nombre);
  const [descripcion, setDescripcion] = useState(datosIniciales.descripcion);
  const [archivoLogo, setArchivoLogo] = useState(null);
  // Al editar se ve el logo que ya tenia hasta que se elige otro
  const [vistaPrevia, setVistaPrevia] = useState(datosIniciales.logoActual);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Guarda el archivo elegido y prepara la vista previa. Recibe el evento del campo de archivo. No devuelve nada
  function elegirLogo(evento) {
    const archivo = evento.target.files[0];
    setError('');
    if (!archivo) {
      setArchivoLogo(null);
      setVistaPrevia(datosIniciales.logoActual);
      return;
    }
    // Se comprueba aqui para avisar rapido (la API lo vuelve a comprobar)
    if (archivo.size > 2 * 1024 * 1024) {
      setError('El logo no puede ocupar más de 2 MB');
      evento.target.value = '';
      return;
    }
    setArchivoLogo(archivo);
    // createObjectURL crea una direccion temporal para ver la imagen antes de subirla
    setVistaPrevia(URL.createObjectURL(archivo));
  }

  // Se ejecuta al pulsar el boton de guardar. Recibe el evento del formulario. No devuelve nada
  async function enviarFormulario(evento) {
    evento.preventDefault();
    setError('');

    if (nombre.trim() === '') {
      setError('El nombre es obligatorio');
      return;
    }

    setGuardando(true);
    try {
      await alGuardar(nombre.trim(), descripcion.trim(), archivoLogo);
    } catch (e) {
      setError(e.message);
      setGuardando(false);
    }
  }

  return (
    <form className="tarjeta formulario" onSubmit={enviarFormulario}>
      <label htmlFor="nombre">Nombre *</label>
      <input id="nombre" type="text" maxLength={100} required value={nombre} onChange={(e) => setNombre(e.target.value)} />

      <label htmlFor="descripcion">Descripción</label>
      <textarea id="descripcion" rows={3} maxLength={500} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />

      <label htmlFor="logo">Logo (PNG, JPG o WEBP, máximo 2 MB)</label>
      <input id="logo" type="file" accept=".png,.jpg,.jpeg,.webp" onChange={elegirLogo} />

      {vistaPrevia && <img className="vista-previa-logo" src={vistaPrevia} alt="Vista previa del logo" />}

      {error && <p className="mensaje-error" role="alert">{error}</p>}

      <div className="botones-formulario">
        <button type="button" className="boton boton-claro" onClick={alCancelar}>Cancelar</button>
        <button type="submit" className="boton" disabled={guardando}>
          {guardando ? 'Guardando...' : textoBoton}
        </button>
      </div>
    </form>
  );
}

export default FormularioProyecto;
