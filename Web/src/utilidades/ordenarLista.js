// Ordena una lista por un campo sin cambiar la original. Recibe la lista, el nombre del campo y si es de menor a mayor. Devuelve una lista nueva ordenada
export function ordenarLista(lista, campo, ascendente) {
  const copia = [...lista];
  copia.sort((a, b) => {
    const valorA = a[campo];
    const valorB = b[campo];

    // Los vacios (sin asignar, sin proyecto...) siempre al final
    if (valorA === null || valorA === undefined) {
      return 1;
    }
    if (valorB === null || valorB === undefined) {
      return -1;
    }

    // Los textos se comparan alfabeticamente en espanol y los numeros restando
    let resultado;
    if (typeof valorA === 'string') {
      resultado = valorA.localeCompare(valorB, 'es');
    } else {
      resultado = valorA - valorB;
    }
    return ascendente ? resultado : -resultado;
  });
  return copia;
}
