// Tipos de archivo que se pueden adjuntar, tamano maximo de cada uno (5 MB) y cuantos a la vez
export const EXTENSIONES_ADJUNTOS = '.png,.jpg,.jpeg,.gif,.webp,.pdf,.doc,.docx,.xls,.xlsx';
const TAMANO_MAXIMO = 5 * 1024 * 1024;
const MAXIMO_ARCHIVOS = 5;

// Comprueba los archivos antes de subirlos para avisar rapido (la API lo vuelve a comprobar). Recibe la lista de archivos. Devuelve el motivo del error o '' si valen
export function comprobarArchivos(archivos) {
  if (archivos.length > MAXIMO_ARCHIVOS) {
    return 'Como máximo se pueden adjuntar ' + MAXIMO_ARCHIVOS + ' archivos a la vez';
  }
  const permitidas = EXTENSIONES_ADJUNTOS.split(',');
  for (const archivo of archivos) {
    const extension = archivo.name.substring(archivo.name.lastIndexOf('.')).toLowerCase();
    if (!permitidas.includes(extension)) {
      return 'El archivo ' + archivo.name + ' no es de un tipo permitido (imágenes, PDF, Word o Excel)';
    }
    if (archivo.size > TAMANO_MAXIMO) {
      return 'El archivo ' + archivo.name + ' ocupa más de 5 MB';
    }
  }
  return '';
}
