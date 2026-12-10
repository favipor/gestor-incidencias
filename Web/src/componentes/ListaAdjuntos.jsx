import { useState } from 'react';
import { URL_ADJUNTOS } from '../servicios/configuracion';
import { obtenerSesion } from '../servicios/servicioSesion';
import VentanaEmergente from './VentanaEmergente';

// Dice si un archivo es una imagen mirando su extension. Recibe el nombre. Devuelve true o false
function esImagen(nombre) {
  return /\.(png|jpe?g|gif|webp)$/i.test(nombre);
}

// Pasa los bytes a KB o MB para que se lean mejor. Recibe el tamano en bytes. Devuelve el texto
function formatearTamano(bytes) {
  if (bytes < 1024 * 1024) {
    return Math.round(bytes / 1024) + ' KB';
  }
  return (bytes / 1024 / 1024).toFixed(1) + ' MB';
}

// Adjuntos de una incidencia o un comentario: las imagenes en miniatura y el resto como enlace. Recibe la lista y que hacer al quitar uno (solo los subio el usuario). Devuelve la lista
function ListaAdjuntos({ adjuntos, alQuitar }) {
  const usuario = obtenerSesion();
  const [imagenGrande, setImagenGrande] = useState(null);

  if (adjuntos.length === 0) {
    return null;
  }

  const imagenes = adjuntos.filter((a) => esImagen(a.nombreOriginal));
  const archivos = adjuntos.filter((a) => !esImagen(a.nombreOriginal));

  // Solo puede quitar un adjunto quien lo subio. Recibe el adjunto. Devuelve el boton o nada
  function botonQuitar(adjunto) {
    if (!alQuitar || adjunto.codigoUsuario !== usuario?.codigoUsuario) {
      return null;
    }
    return (
      <button type="button" className="quitar-adjunto" aria-label={'Quitar ' + adjunto.nombreOriginal} onClick={() => alQuitar(adjunto)}>
        ✕
      </button>
    );
  }

  return (
    <div className="adjuntos">
      {imagenes.length > 0 && (
        <ul className="miniaturas">
          {imagenes.map((adjunto) => (
            <li key={adjunto.codigoAdjunto} className="miniatura">
              <button
                type="button"
                className="boton-miniatura"
                aria-label={'Ver en grande ' + adjunto.nombreOriginal}
                onClick={() => setImagenGrande(adjunto)}
              >
                <img src={URL_ADJUNTOS + adjunto.nombreArchivo} alt="" />
              </button>
              {botonQuitar(adjunto)}
            </li>
          ))}
        </ul>
      )}

      {archivos.length > 0 && (
        <ul className="lista-archivos">
          {archivos.map((adjunto) => (
            <li key={adjunto.codigoAdjunto}>
              <a href={URL_ADJUNTOS + adjunto.nombreArchivo} target="_blank" rel="noreferrer" download={adjunto.nombreOriginal}>
                <span aria-hidden="true">📄 </span>
                {adjunto.nombreOriginal}
              </a>
              <span className="tamano-archivo">({formatearTamano(adjunto.tamano)})</span>
              {botonQuitar(adjunto)}
            </li>
          ))}
        </ul>
      )}

      {/* La imagen en grande se abre en otra ventana emergente */}
      {imagenGrande && (
        <VentanaEmergente titulo={imagenGrande.nombreOriginal} alCerrar={() => setImagenGrande(null)}>
          <img className="imagen-grande" src={URL_ADJUNTOS + imagenGrande.nombreArchivo} alt={imagenGrande.nombreOriginal} />
          <p className="pie-imagen">
            {imagenGrande.nombreOriginal} ·{' '}
            <a href={URL_ADJUNTOS + imagenGrande.nombreArchivo} target="_blank" rel="noreferrer">
              Abrir en otra pestaña
            </a>
          </p>
        </VentanaEmergente>
      )}
    </div>
  );
}

export default ListaAdjuntos;
