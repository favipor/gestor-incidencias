// Titulo de una columna de tabla que ordena al pulsarlo. Recibe el texto, el campo, el orden actual, como cambiarlo y si empieza de mayor a menor (fechas y codigos). Devuelve la celda del titulo
function TituloOrdenable({ texto, campo, orden, setOrden, mayorPrimero }) {
  const activo = orden.campo === campo;

  // Si ya se ordenaba por esta columna se da la vuelta; si no, se empieza por su orden normal. Sin parametros. No devuelve nada
  function cambiarOrden() {
    if (activo) {
      setOrden({ campo: campo, ascendente: !orden.ascendente });
    } else {
      setOrden({ campo: campo, ascendente: !mayorPrimero });
    }
  }

  // aria-sort le dice al lector de pantalla por que columna esta ordenada la tabla
  let ariaOrden = 'none';
  if (activo) {
    ariaOrden = orden.ascendente ? 'ascending' : 'descending';
  }

  return (
    <th scope="col" aria-sort={ariaOrden}>
      <button type="button" className="boton-orden" onClick={cambiarOrden}>
        {texto}
        <span className={'flecha-orden' + (activo ? ' flecha-activa' : '')} aria-hidden="true">
          {activo && !orden.ascendente ? '▼' : '▲'}
        </span>
      </button>
    </th>
  );
}

export default TituloOrdenable;
