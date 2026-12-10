// Nombre con el que se guarda el tema elegido en el navegador (localStorage)
const CLAVE_TEMA = 'temaElegido';

// Lee el tema que hay que usar. Sin parametros. Devuelve 'claro' u 'oscuro' (si no se ha elegido nunca, el del ordenador)
export function obtenerTema() {
  const tema = localStorage.getItem(CLAVE_TEMA);
  if (tema === 'claro' || tema === 'oscuro') {
    return tema;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
}

// Pone el tema en la pagina y lo guarda para la proxima vez. Recibe 'claro' u 'oscuro'. No devuelve nada
export function aplicarTema(tema) {
  // El CSS cambia los colores segun este atributo de la etiqueta <html>
  document.documentElement.setAttribute('data-tema', tema);
  localStorage.setItem(CLAVE_TEMA, tema);
}
