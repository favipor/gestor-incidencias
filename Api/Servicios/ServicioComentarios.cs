using Api.Modelos;
using Microsoft.Data.SqlClient;

namespace Api.Servicios;

// Servicio que hace las consultas a la tabla Comentarios
public class ServicioComentarios
{
    private readonly string cadenaConexion;

    // Guarda la cadena de conexion de appsettings.json. Recibe la configuracion de la API
    public ServicioComentarios(IConfiguration configuracion)
    {
        cadenaConexion = configuracion.GetConnectionString("Incidencias")
            ?? throw new Exception("Falta la cadena de conexion 'Incidencias' en appsettings.json");
    }

    // Lista los comentarios de una incidencia del mas antiguo al mas nuevo. Recibe el codigo de la incidencia. Devuelve la lista
    public List<Comentario> ListarComentarios(int codigoIncidencia)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        // JOIN con Usuarios para traer el nombre y el rol de quien lo escribio
        string consulta =
            "SELECT co.CodigoComentario, co.Texto, u.Nombre + ' ' + ISNULL(u.Apellidos, ''), u.Rol, co.Fecha, " +
            "       co.CodigoUsuario, co.FechaEdicion " +
            "FROM Comentarios co " +
            "JOIN Usuarios u ON u.CodigoUsuario = co.CodigoUsuario " +
            "WHERE co.CodigoIncidencia = @CodigoIncidencia " +
            "ORDER BY co.Fecha";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@CodigoIncidencia", codigoIncidencia);

        List<Comentario> comentarios = new List<Comentario>();
        using SqlDataReader lector = comando.ExecuteReader();
        while (lector.Read())
        {
            Comentario comentario = new Comentario();
            comentario.CodigoComentario = lector.GetInt32(0);
            comentario.Texto = lector.GetString(1);
            comentario.NombreUsuario = lector.GetString(2).Trim();
            comentario.RolUsuario = lector.GetString(3);
            comentario.Fecha = lector.GetDateTime(4);
            comentario.CodigoUsuario = lector.GetInt32(5);
            comentario.FechaEdicion = lector.IsDBNull(6) ? null : lector.GetDateTime(6);
            comentarios.Add(comentario);
        }
        return comentarios;
    }

    // Guarda un comentario nuevo. Recibe la incidencia, el usuario que lo escribe y el texto. Devuelve el codigo del comentario creado
    public int CrearComentario(int codigoIncidencia, int codigoUsuario, string texto)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        // La fecha la pone la base de datos (DEFAULT). OUTPUT devuelve el codigo generado
        string consulta =
            "INSERT INTO Comentarios (CodigoIncidencia, CodigoUsuario, Texto) " +
            "OUTPUT INSERTED.CodigoComentario " +
            "VALUES (@CodigoIncidencia, @CodigoUsuario, @Texto)";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@CodigoIncidencia", codigoIncidencia);
        comando.Parameters.AddWithValue("@CodigoUsuario", codigoUsuario);
        comando.Parameters.AddWithValue("@Texto", texto.Trim());

        return Convert.ToInt32(comando.ExecuteScalar());
    }

    // Busca quien escribio un comentario de una incidencia. Recibe el codigo de la incidencia y el del comentario. Devuelve el codigo del usuario, o null si no existe
    public int? ObtenerAutor(int codigoIncidencia, int codigoComentario)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        // Se mira tambien la incidencia para que no se pueda tocar un comentario desde otra incidencia
        string consulta =
            "SELECT CodigoUsuario FROM Comentarios " +
            "WHERE CodigoComentario = @CodigoComentario AND CodigoIncidencia = @CodigoIncidencia";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@CodigoComentario", codigoComentario);
        comando.Parameters.AddWithValue("@CodigoIncidencia", codigoIncidencia);

        object? resultado = comando.ExecuteScalar();
        if (resultado == null)
        {
            return null;
        }
        return Convert.ToInt32(resultado);
    }

    // Cambia el texto de un comentario y guarda la fecha de edicion. Recibe el codigo del comentario y el texto nuevo. No devuelve nada
    public void EditarComentario(int codigoComentario, string texto)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta =
            "UPDATE Comentarios SET Texto = @Texto, FechaEdicion = GETDATE() " +
            "WHERE CodigoComentario = @CodigoComentario";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Texto", texto.Trim());
        comando.Parameters.AddWithValue("@CodigoComentario", codigoComentario);
        comando.ExecuteNonQuery();
    }

    // Borra un comentario. Recibe el codigo del comentario. No devuelve nada
    public void BorrarComentario(int codigoComentario)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        using SqlCommand comando = new SqlCommand("DELETE FROM Comentarios WHERE CodigoComentario = @CodigoComentario", conexion);
        comando.Parameters.AddWithValue("@CodigoComentario", codigoComentario);
        comando.ExecuteNonQuery();
    }
}
