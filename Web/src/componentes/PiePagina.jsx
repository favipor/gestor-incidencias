// Anio actual para el copyright (se calcula una vez al cargar la web)
const anioActual = new Date().getFullYear();

// Pie de pagina con la empresa, los datos del proyecto y las tecnologias. Sin parametros. Devuelve el pie
function PiePagina() {
  return (
    <footer className="pie-pagina">
      <div className="pie-columnas">
        <div className="pie-empresa">
          <img src="/logo.svg" alt="" />
          <div>
            <p className="pie-nombre-empresa">INFONET</p>
            <p>Gestor de Incidencias</p>
          </div>
        </div>

        <div>
          <p className="pie-titulo">Proyecto Final de Ciclo</p>
          <p>2º Desarrollo de Aplicaciones Web (DAW)</p>
          <p>Fernando Ávila Portillo</p>
        </div>

        <div>
          <p className="pie-titulo">Hecho con</p>
          <p>React · .NET · SQL Server</p>
        </div>
      </div>

      <p className="pie-copyright">
        © {anioActual} INFONET · Gestor de Incidencias · Versión 1.0
      </p>
    </footer>
  );
}

export default PiePagina;
