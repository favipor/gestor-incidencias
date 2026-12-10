// Nombre con el que se guardan los ajustes de accesibilidad en el navegador (localStorage)
const CLAVE_ACCESIBILIDAD = 'ajustesAccesibilidad';

// Ajustes que hay al principio o al pulsar Restablecer
export const AJUSTES_INICIALES = { letra: 'normal', contraste: false, subrayar: false };

// Lee los ajustes guardados. Sin parametros. Devuelve un objeto con letra ('normal', 'grande' o 'muy-grande'), contraste y subrayar
export function obtenerAjustes() {
  try {
    const texto = localStorage.getItem(CLAVE_ACCESIBILIDAD);
    if (!texto) {
      return AJUSTES_INICIALES;
    }
    return { ...AJUSTES_INICIALES, ...JSON.parse(texto) };
  } catch {
    return AJUSTES_INICIALES;
  }
}

// Pone los ajustes en la pagina y los guarda para la proxima vez. Recibe el objeto con los ajustes. No devuelve nada
export function aplicarAjustes(ajustes) {
  // El CSS cambia el tamano de letra, los colores y los enlaces segun estos atributos de <html>
  document.documentElement.setAttribute('data-letra', ajustes.letra);
  document.documentElement.setAttribute('data-contraste', ajustes.contraste ? 'alto' : 'normal');
  document.documentElement.setAttribute('data-subrayar', ajustes.subrayar ? 'si' : 'no');
  localStorage.setItem(CLAVE_ACCESIBILIDAD, JSON.stringify(ajustes));
}
