import { useEffect, useState } from 'react';
import { AJUSTES_INICIALES, aplicarAjustes, obtenerAjustes } from '../servicios/servicioAccesibilidad';
import { aplicarTema, obtenerTema } from '../servicios/servicioTema';

// Botones redondos de abajo a la derecha: subir arriba, accesibilidad y modo claro/oscuro. Sin parametros. Devuelve los botones
function BotonesFlotantes() {
  const [tema, setTema] = useState(obtenerTema());
  const [ajustes, setAjustes] = useState(obtenerAjustes());
  const [panelAbierto, setPanelAbierto] = useState(false);
  const [mostrarSubir, setMostrarSubir] = useState(false);

  // Mira cuanto se ha bajado en la pagina para mostrar la flecha de subir solo cuando hace falta
  useEffect(() => {
    function comprobarScroll() {
      setMostrarSubir(window.scrollY > 300);
    }
    window.addEventListener('scroll', comprobarScroll);
    return () => window.removeEventListener('scroll', comprobarScroll);
  }, []);

  // Pasa al otro tema. Sin parametros. No devuelve nada
  function cambiarTema() {
    const temaNuevo = tema === 'oscuro' ? 'claro' : 'oscuro';
    aplicarTema(temaNuevo);
    setTema(temaNuevo);
  }

  // Cambia un ajuste de accesibilidad y lo aplica. Recibe el nombre del ajuste y su valor nuevo. No devuelve nada
  function cambiarAjuste(nombre, valor) {
    const ajustesNuevos = { ...ajustes, [nombre]: valor };
    aplicarAjustes(ajustesNuevos);
    setAjustes(ajustesNuevos);
  }

  // Vuelve a dejar los ajustes como al principio. Sin parametros. No devuelve nada
  function restablecer() {
    aplicarAjustes(AJUSTES_INICIALES);
    setAjustes(AJUSTES_INICIALES);
  }

  return (
    <div className="botones-flotantes">
      {/* Panel de accesibilidad: se abre a la izquierda de los botones */}
      {panelAbierto && (
        <section id="panel-accesibilidad" className="panel-accesibilidad" aria-labelledby="titulo-accesibilidad">
          <h2 id="titulo-accesibilidad">Accesibilidad</h2>

          <p className="etiqueta-ajuste" id="etiqueta-letra">Tamaño de letra</p>
          <div className="grupo-letra" role="group" aria-labelledby="etiqueta-letra">
            <button type="button" aria-pressed={ajustes.letra === 'normal'} onClick={() => cambiarAjuste('letra', 'normal')}>
              A<span className="solo-lector"> normal</span>
            </button>
            <button type="button" aria-pressed={ajustes.letra === 'grande'} onClick={() => cambiarAjuste('letra', 'grande')}>
              A+<span className="solo-lector"> grande</span>
            </button>
            <button type="button" aria-pressed={ajustes.letra === 'muy-grande'} onClick={() => cambiarAjuste('letra', 'muy-grande')}>
              A++<span className="solo-lector"> muy grande</span>
            </button>
          </div>

          <label className="casilla">
            <input type="checkbox" checked={ajustes.contraste} onChange={(e) => cambiarAjuste('contraste', e.target.checked)} />
            Alto contraste
          </label>
          <label className="casilla">
            <input type="checkbox" checked={ajustes.subrayar} onChange={(e) => cambiarAjuste('subrayar', e.target.checked)} />
            Subrayar enlaces
          </label>

          <div className="botones-panel">
            <button type="button" className="boton boton-secundario boton-claro" onClick={restablecer}>Restablecer</button>
            <button type="button" className="boton boton-secundario" onClick={() => setPanelAbierto(false)}>Cerrar</button>
          </div>
        </section>
      )}

      <div className="columna-flotante">
        {mostrarSubir && (
          <button
            type="button"
            className="boton-redondo"
            aria-label="Volver arriba"
            title="Volver arriba"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            ↑
          </button>
        )}

        <button
          type="button"
          className="boton-redondo"
          aria-label="Opciones de accesibilidad"
          title="Accesibilidad"
          aria-expanded={panelAbierto}
          aria-controls="panel-accesibilidad"
          onClick={() => setPanelAbierto(!panelAbierto)}
        >
          {/* Icono de accesibilidad: una persona con los brazos abiertos */}
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <circle cx="12" cy="4" r="2" fill="currentColor" />
            <path d="M4 8h16M12 8v6M12 14l-4 7M12 14l4 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        </button>

        <button
          type="button"
          className="boton-redondo"
          aria-label={tema === 'oscuro' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          title={tema === 'oscuro' ? 'Modo claro' : 'Modo oscuro'}
          onClick={cambiarTema}
        >
          <span aria-hidden="true">{tema === 'oscuro' ? '☀' : '☾'}</span>
        </button>
      </div>
    </div>
  );
}

export default BotonesFlotantes;
