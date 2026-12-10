using Api.Modelos;
using Microsoft.Data.SqlClient;

namespace Api.Servicios;

// Servicio que hace las consultas a la tabla Incidencias
public class ServicioIncidencias
{
    private readonly string cadenaConexion;

    // Guarda la cadena de conexion de appsettings.json. Recibe la configuracion de la API
    public ServicioIncidencias(IConfiguration configuracion)
    {
        cadenaConexion = configuracion.GetConnectionString("Incidencias")
            ?? throw new Exception("Falta la cadena de conexion 'Incidencias' en appsettings.json");
    }

    // Lista las incidencias (primero las de prioridad alta y luego de la mas nueva a la mas antigua). Recibe el texto buscado y los filtros (null = sin filtro). Devuelve la lista
    public List<Incidencia> ListarIncidencias(int? codigoCliente, string? texto, int? codigoProyecto, int? codigoAsignado, string? estado, bool? prioridad)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        // JOIN para traer los nombres. El asignado y el proyecto son LEFT JOIN porque pueden estar vacios
        string consulta =
            "SELECT i.CodigoIncidencia, i.Titulo, i.Estado, c.Nombre, " +
            "       cr.Nombre + ' ' + ISNULL(cr.Apellidos, ''), " +
            "       a.Nombre + ' ' + ISNULL(a.Apellidos, ''), " +
            "       i.FechaCreacion, i.FechaResolucion, i.CodigoCliente, i.CodigoUsuarioAsignado, " +
            "       i.CodigoProyecto, p.Nombre, i.Prioridad, p.Logo " +
            "FROM Incidencias i " +
            "JOIN Clientes c ON c.CodigoCliente = i.CodigoCliente " +
            "JOIN Usuarios cr ON cr.CodigoUsuario = i.CodigoUsuarioCreador " +
            "LEFT JOIN Usuarios a ON a.CodigoUsuario = i.CodigoUsuarioAsignado " +
            "LEFT JOIN Proyectos p ON p.CodigoProyecto = i.CodigoProyecto " +
            "WHERE 1 = 1 ";

        // Se anade una condicion por cada filtro que llegue (WHERE 1 = 1 es para poder poner siempre AND)
        if (codigoCliente != null)
        {
            consulta += "AND i.CodigoCliente = @CodigoCliente ";
        }
        if (codigoProyecto != null)
        {
            consulta += "AND i.CodigoProyecto = @CodigoProyecto ";
        }
        if (codigoAsignado != null)
        {
            consulta += "AND i.CodigoUsuarioAsignado = @CodigoAsignado ";
        }
        if (!string.IsNullOrWhiteSpace(estado))
        {
            consulta += "AND i.Estado = @Estado ";
        }
        if (prioridad != null)
        {
            consulta += "AND i.Prioridad = @Prioridad ";
        }
        if (!string.IsNullOrWhiteSpace(texto))
        {
            // Busca el texto dentro del titulo o el codigo exacto
            consulta += "AND (i.Titulo LIKE @Texto OR CAST(i.CodigoIncidencia AS NVARCHAR(10)) = @Codigo) ";
        }
        // Las de prioridad alta (1) salen siempre primero
        consulta += "ORDER BY i.Prioridad DESC, i.FechaCreacion DESC";

        using SqlCommand comando = new SqlCommand(consulta, conexion);
        if (codigoCliente != null)
        {
            comando.Parameters.AddWithValue("@CodigoCliente", codigoCliente);
        }
        if (codigoProyecto != null)
        {
            comando.Parameters.AddWithValue("@CodigoProyecto", codigoProyecto);
        }
        if (codigoAsignado != null)
        {
            comando.Parameters.AddWithValue("@CodigoAsignado", codigoAsignado);
        }
        if (!string.IsNullOrWhiteSpace(estado))
        {
            comando.Parameters.AddWithValue("@Estado", estado);
        }
        if (prioridad != null)
        {
            comando.Parameters.AddWithValue("@Prioridad", prioridad);
        }
        if (!string.IsNullOrWhiteSpace(texto))
        {
            string limpio = texto.Trim().Replace("#", "");
            comando.Parameters.AddWithValue("@Texto", "%" + limpio + "%");
            comando.Parameters.AddWithValue("@Codigo", limpio);
        }

        List<Incidencia> incidencias = new List<Incidencia>();
        using SqlDataReader lector = comando.ExecuteReader();
        while (lector.Read())
        {
            Incidencia incidencia = new Incidencia();
            incidencia.CodigoIncidencia = lector.GetInt32(0);
            incidencia.Titulo = lector.GetString(1);
            incidencia.Estado = lector.GetString(2);
            incidencia.NombreCliente = lector.GetString(3);
            incidencia.NombreCreador = lector.GetString(4).Trim();
            incidencia.NombreAsignado = lector.IsDBNull(5) ? null : lector.GetString(5).Trim();
            incidencia.FechaCreacion = lector.GetDateTime(6);
            incidencia.FechaResolucion = lector.IsDBNull(7) ? null : lector.GetDateTime(7);
            incidencia.CodigoCliente = lector.GetInt32(8);
            incidencia.CodigoUsuarioAsignado = lector.IsDBNull(9) ? null : lector.GetInt32(9);
            incidencia.CodigoProyecto = lector.IsDBNull(10) ? null : lector.GetInt32(10);
            incidencia.NombreProyecto = lector.IsDBNull(11) ? null : lector.GetString(11);
            incidencia.Prioridad = lector.GetBoolean(12);
            incidencia.LogoProyecto = lector.IsDBNull(13) ? null : lector.GetString(13);
            incidencias.Add(incidencia);
        }
        return incidencias;
    }

    // Busca una incidencia con todos sus datos. Recibe el codigo de la incidencia. Devuelve la incidencia, o null si no existe
    public DetalleIncidencia? ObtenerIncidencia(int codigoIncidencia)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta =
            "SELECT i.CodigoIncidencia, i.Titulo, i.Descripcion, i.Estado, " +
            "       i.CodigoCliente, c.Nombre, " +
            "       i.CodigoUsuarioCreador, cr.Nombre + ' ' + ISNULL(cr.Apellidos, ''), " +
            "       i.CodigoUsuarioAsignado, a.Nombre + ' ' + ISNULL(a.Apellidos, ''), " +
            "       i.FechaCreacion, i.FechaModificacion, i.FechaResolucion, i.CodigoProyecto, p.Nombre, i.Prioridad, p.Logo " +
            "FROM Incidencias i " +
            "JOIN Clientes c ON c.CodigoCliente = i.CodigoCliente " +
            "JOIN Usuarios cr ON cr.CodigoUsuario = i.CodigoUsuarioCreador " +
            "LEFT JOIN Usuarios a ON a.CodigoUsuario = i.CodigoUsuarioAsignado " +
            "LEFT JOIN Proyectos p ON p.CodigoProyecto = i.CodigoProyecto " +
            "WHERE i.CodigoIncidencia = @CodigoIncidencia";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@CodigoIncidencia", codigoIncidencia);

        using SqlDataReader lector = comando.ExecuteReader();
        if (!lector.Read())
        {
            return null;
        }

        DetalleIncidencia incidencia = new DetalleIncidencia();
        incidencia.CodigoIncidencia = lector.GetInt32(0);
        incidencia.Titulo = lector.GetString(1);
        incidencia.Descripcion = lector.IsDBNull(2) ? null : lector.GetString(2);
        incidencia.Estado = lector.GetString(3);
        incidencia.CodigoCliente = lector.GetInt32(4);
        incidencia.NombreCliente = lector.GetString(5);
        incidencia.CodigoUsuarioCreador = lector.GetInt32(6);
        incidencia.NombreCreador = lector.GetString(7).Trim();
        incidencia.CodigoUsuarioAsignado = lector.IsDBNull(8) ? null : lector.GetInt32(8);
        incidencia.NombreAsignado = lector.IsDBNull(9) ? null : lector.GetString(9).Trim();
        incidencia.FechaCreacion = lector.GetDateTime(10);
        incidencia.FechaModificacion = lector.IsDBNull(11) ? null : lector.GetDateTime(11);
        incidencia.FechaResolucion = lector.IsDBNull(12) ? null : lector.GetDateTime(12);
        incidencia.CodigoProyecto = lector.IsDBNull(13) ? null : lector.GetInt32(13);
        incidencia.NombreProyecto = lector.IsDBNull(14) ? null : lector.GetString(14);
        incidencia.Prioridad = lector.GetBoolean(15);
        incidencia.LogoProyecto = lector.IsDBNull(16) ? null : lector.GetString(16);
        return incidencia;
    }

    // Crea una incidencia nueva en estado POR HACER. Recibe los datos, el cliente y el creador. Devuelve el codigo de la nueva incidencia
    public int CrearIncidencia(DatosIncidencia datos, int codigoCliente, int codigoCreador)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        // El estado y la fecha de creacion los pone la base de datos (DEFAULT). OUTPUT devuelve el codigo generado
        string consulta =
            "INSERT INTO Incidencias (Titulo, Descripcion, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, CodigoProyecto, Prioridad) " +
            "OUTPUT INSERTED.CodigoIncidencia " +
            "VALUES (@Titulo, @Descripcion, @CodigoCliente, @CodigoCreador, @CodigoAsignado, @CodigoProyecto, @Prioridad)";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Titulo", datos.Titulo);
        comando.Parameters.AddWithValue("@Descripcion", (object?)datos.Descripcion ?? DBNull.Value);
        comando.Parameters.AddWithValue("@CodigoCliente", codigoCliente);
        comando.Parameters.AddWithValue("@CodigoCreador", codigoCreador);
        comando.Parameters.AddWithValue("@CodigoAsignado", (object?)datos.CodigoUsuarioAsignado ?? DBNull.Value);
        comando.Parameters.AddWithValue("@CodigoProyecto", (object?)datos.CodigoProyecto ?? DBNull.Value);
        comando.Parameters.AddWithValue("@Prioridad", datos.Prioridad);

        return Convert.ToInt32(comando.ExecuteScalar());
    }

    // Cambia el titulo, la descripcion, el cliente, el asignado, el proyecto y la prioridad de una incidencia. Recibe el codigo y los datos. Devuelve true si existia
    public bool EditarIncidencia(int codigoIncidencia, DatosIncidencia datos)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta =
            "UPDATE Incidencias SET Titulo = @Titulo, Descripcion = @Descripcion, CodigoCliente = @CodigoCliente, " +
            "       CodigoUsuarioAsignado = @CodigoAsignado, CodigoProyecto = @CodigoProyecto, Prioridad = @Prioridad, FechaModificacion = GETDATE() " +
            "WHERE CodigoIncidencia = @CodigoIncidencia";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Titulo", datos.Titulo);
        comando.Parameters.AddWithValue("@Descripcion", (object?)datos.Descripcion ?? DBNull.Value);
        comando.Parameters.AddWithValue("@CodigoCliente", datos.CodigoCliente);
        comando.Parameters.AddWithValue("@CodigoAsignado", (object?)datos.CodigoUsuarioAsignado ?? DBNull.Value);
        comando.Parameters.AddWithValue("@CodigoProyecto", (object?)datos.CodigoProyecto ?? DBNull.Value);
        comando.Parameters.AddWithValue("@Prioridad", datos.Prioridad);
        comando.Parameters.AddWithValue("@CodigoIncidencia", codigoIncidencia);

        // ExecuteNonQuery devuelve cuantas filas ha cambiado (0 = no existe esa incidencia)
        return comando.ExecuteNonQuery() > 0;
    }

    // Cambia el estado de una incidencia (si pasa a HECHO guarda la fecha de resolucion). Recibe el codigo y el estado. Devuelve true si existia
    public bool CambiarEstado(int codigoIncidencia, string estado)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        // Si vuelve a POR HACER o EN CURSO se borra la fecha de resolucion
        string consulta;
        if (estado == "HECHO")
        {
            consulta = "UPDATE Incidencias SET Estado = @Estado, FechaResolucion = GETDATE(), FechaModificacion = GETDATE() " +
                       "WHERE CodigoIncidencia = @CodigoIncidencia";
        }
        else
        {
            consulta = "UPDATE Incidencias SET Estado = @Estado, FechaResolucion = NULL, FechaModificacion = GETDATE() " +
                       "WHERE CodigoIncidencia = @CodigoIncidencia";
        }
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Estado", estado);
        comando.Parameters.AddWithValue("@CodigoIncidencia", codigoIncidencia);

        return comando.ExecuteNonQuery() > 0;
    }

    // Borra una incidencia. Recibe el codigo de la incidencia. Devuelve true si existia
    public bool BorrarIncidencia(int codigoIncidencia)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        using SqlCommand comando = new SqlCommand("DELETE FROM Incidencias WHERE CodigoIncidencia = @CodigoIncidencia", conexion);
        comando.Parameters.AddWithValue("@CodigoIncidencia", codigoIncidencia);

        return comando.ExecuteNonQuery() > 0;
    }
}
