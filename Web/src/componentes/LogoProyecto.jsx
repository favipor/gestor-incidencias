import { URL_LOGOS } from '../servicios/configuracion';

// Logo pequeno del proyecto para la lista y el tablero (si no tiene logo, su primera letra). Recibe el nombre y el archivo del logo. Devuelve el logo
function LogoProyecto({ nombre, logo }) {
  // alt vacio porque el nombre del proyecto ya va escrito al lado
  if (logo) {
    return <img className="logo-mini" src={URL_LOGOS + logo} alt="" />;
  }
  return (
    <span className="logo-mini logo-vacio" aria-hidden="true">
      {nombre.charAt(0)}
    </span>
  );
}

export default LogoProyecto;
