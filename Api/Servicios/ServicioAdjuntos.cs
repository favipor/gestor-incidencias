using Api.Modelos;
using Microsoft.Data.SqlClient;

namespace Api.Servicios;

// Servicio que hace las consultas a la tabla Adjuntos y borra sus archivos de la carpeta wwwroot/adjuntos
public class ServicioAdjuntos
{
    private readonly string cadenaConexion;
    private readonly string carpeta;

    // Guarda la cadena de conexion y la ruta de la carpeta de adjuntos. Recibe la configuracion y el entorno de la API
    public ServicioAdjuntos(IConfiguration configuracion, IWebHostEnvironment entorno)
    {
        cadenaConexion = configuracion.GetConnectionString("Incidencias")
            ?? throw new Exception("Falta la cadena de conexion 'Incidencias' en appsettings.json");
        carpeta = Path.Combine(entorno.WebRootPath, "adjuntos");
    }

    // Lista los adjuntos de una incidencia (los suyos y los de sus comentarios). Recibe el codigo de la incidencia. Devuelve la lista
    public List<Adjunto> ListarAdjuntos(int codigoIncidencia)
    {
        return BuscarAdjuntos("WHERE CodigoIncidencia = @Codigo", codigoIncidencia);
    }

    // Busca un adjunto por su codigo. Recibe el codigo. Devuelve el adjunto, o null si no existe
    public Adjunto? ObtenerAdjunto(int codigoAdjunto)
    {
        List<Adjunto> lista = BuscarAdjuntos("WHERE CodigoAdjunto = @Codigo", codigoAdjunto);
        return lista.Count > 0 ? lista[0] : null;
    }

    // Guarda un adjunto nuevo. Recibe sus datos (el archivo ya esta guardado en la carpeta). No devuelve nada
    public void CrearAdjunto(int codigoIncidencia, int? codigoComentario, int codigoUsuario, string nombreOriginal, string nombreArchivo, long tamano)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta =
            "INSERT INTO Adjuntos (CodigoIncidencia, CodigoComentario, CodigoUsuario, NombreOriginal, NombreArchivo, Tamano) " +
            "VALUES (@CodigoIncidencia, @CodigoComentario, @CodigoUsuario, @NombreOriginal, @NombreArchivo, @Tamano)";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@CodigoIncidencia", codigoIncidencia);
        comando.Parameters.AddWithValue("@CodigoComentario", (object?)codigoComentario ?? DBNull.Value);
        comando.Parameters.AddWithValue("@CodigoUsuario", codigoUsuario);
        comando.Parameters.AddWithValue("@NombreOriginal", nombreOriginal);
        comando.Parameters.AddWithValue("@NombreArchivo", nombreArchivo);
        comando.Parameters.AddWithValue("@Tamano", tamano);
        comando.ExecuteNonQuery();
    }

    // Borra un adjunto y su archivo. Recibe el codigo del adjunto. No devuelve nada
    public void BorrarAdjunto(int codigoAdjunto)
    {
        BorrarAdjuntos("WHERE CodigoAdjunto = @Codigo", codigoAdjunto);
    }

    // Borra todos los adjuntos de una incidencia (tambien los de sus comentarios) y sus archivos. Recibe el codigo de la incidencia. No devuelve nada
    public void BorrarAdjuntosDeIncidencia(int codigoIncidencia)
    {
        BorrarAdjuntos("WHERE CodigoIncidencia = @Codigo", codigoIncidencia);
    }

    // Borra los adjuntos de un comentario y sus archivos. Recibe el codigo del comentario. No devuelve nada
    public void BorrarAdjuntosDeComentario(int codigoComentario)
    {
        BorrarAdjuntos("WHERE CodigoComentario = @Codigo", codigoComentario);
    }

    // Borra los adjuntos que subio un usuario y sus archivos. Recibe el codigo del usuario. No devuelve nada
    public void BorrarAdjuntosDeUsuario(int codigoUsuario)
    {
        BorrarAdjuntos("WHERE CodigoUsuario = @Codigo", codigoUsuario);
    }

    // Busca adjuntos con una condicion. Recibe el WHERE (siempre con @Codigo) y el valor del codigo. Devuelve la lista
    private List<Adjunto> BuscarAdjuntos(string condicion, int codigo)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta =
            "SELECT CodigoAdjunto, CodigoIncidencia, CodigoComentario, CodigoUsuario, NombreOriginal, NombreArchivo, Tamano, Fecha " +
            "FROM Adjuntos " + condicion + " ORDER BY Fecha";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Codigo", codigo);

        List<Adjunto> adjuntos = new List<Adjunto>();
        using SqlDataReader lector = comando.ExecuteReader();
        while (lector.Read())
        {
            Adjunto adjunto = new Adjunto();
            adjunto.CodigoAdjunto = lector.GetInt32(0);
            adjunto.CodigoIncidencia = lector.GetInt32(1);
            adjunto.CodigoComentario = lector.IsDBNull(2) ? null : lector.GetInt32(2);
            adjunto.CodigoUsuario = lector.GetInt32(3);
            adjunto.NombreOriginal = lector.GetString(4);
            adjunto.NombreArchivo = lector.GetString(5);
            adjunto.Tamano = lector.GetInt32(6);
            adjunto.Fecha = lector.GetDateTime(7);
            adjuntos.Add(adjunto);
        }
        return adjuntos;
    }

    // Borra de la carpeta los archivos de los adjuntos que cumplen la condicion y despues sus filas. Recibe el WHERE y el valor del codigo. No devuelve nada
    private void BorrarAdjuntos(string condicion, int codigo)
    {
        foreach (Adjunto adjunto in BuscarAdjuntos(condicion, codigo))
        {
            string ruta = Path.Combine(carpeta, adjunto.NombreArchivo);
            if (File.Exists(ruta))
            {
                File.Delete(ruta);
            }
        }

        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        using SqlCommand comando = new SqlCommand("DELETE FROM Adjuntos " + condicion, conexion);
        comando.Parameters.AddWithValue("@Codigo", codigo);
        comando.ExecuteNonQuery();
    }
}
