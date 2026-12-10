import { useEffect, useRef } from 'react';

// Ventana encima de la pagina con el fondo difuminado. Se cierra con la X, con Esc o pinchando fuera. Recibe el titulo (para el lector de pantalla), que hacer al cerrar y el contenido. Devuelve la ventana
function VentanaEmergente({ titulo, alCerrar, children }) {
  const ventana = useRef(null);

  // Al abrir: se lleva el foco dentro de la ventana y la pagina de detras deja de hacer scroll. Al cerrar se deja como estaba
  useEffect(() => {
    const anterior = document.activeElement;
    ventana.current.focus();

    const scrollAntes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = scrollAntes;
      if (anterior) {
        anterior.focus();
      }
    };
  }, []);

  // Esc cierra la ventana. Si hay una ventana dentro de otra (la imagen en grande dentro de la ficha), solo se cierra la de encima
  useEffect(() => {
    function pulsarTecla(evento) {
      const abiertas = document.querySelectorAll('.ventana');
      const esLaDeEncima = abiertas[abiertas.length - 1] === ventana.current;
      if (evento.key === 'Escape' && esLaDeEncima) {
        alCerrar();
      }
    }
    document.addEventListener('keydown', pulsarTecla);
    return () => document.removeEventListener('keydown', pulsarTecla);
  }, [alCerrar]);

  return (
    // Pinchar en el fondo (y no dentro de la ventana) la cierra
    <div className="fondo-ventana" onClick={(e) => e.target === e.currentTarget && alCerrar()}>
      <div className="ventana" role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} ref={ventana}>
        <button type="button" className="cerrar-ventana" aria-label="Cerrar" onClick={alCerrar}>
          ✕
        </button>
        {children}
      </div>
    </div>
  );
}

export default VentanaEmergente;
