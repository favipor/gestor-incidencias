using Api.Modelos;
using Microsoft.Data.SqlClient;

namespace Api.Servicios;

// Servicio que hace las consultas a la tabla Proyectos
public class ServicioProyectos
{
    private readonly string cadenaConexion;

    // Guarda la cadena de conexion de appsettings.json. Recibe la configuracion de la API
    public ServicioProyectos(IConfiguration configuracion)
    {
        cadenaConexion = configuracion.GetConnectionString("Incidencias")
            ?? throw new Exception("Falta la cadena de conexion 'Incidencias' en appsettings.json");
    }

    // Lista los proyectos con cuantas incidencias tiene cada uno. Recibe el cliente (null = todos los proyectos). Devuelve la lista
    public List<Proyecto> ListarProyectos(int? codigoCliente)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        // La subconsulta cuenta las incidencias de cada proyecto
        string consulta =
            "SELECT p.CodigoProyecto, p.Nombre, p.Descripcion, p.Logo, p.FechaCreacion, " +
            "       (SELECT COUNT(*) FROM Incidencias i WHERE i.CodigoProyecto = p.CodigoProyecto) " +
            "FROM Proyectos p ";

        // Si es un cliente, solo los proyectos en los que esta su empresa
        if (codigoCliente != null)
        {
            consulta += "WHERE p.CodigoProyecto IN (SELECT CodigoProyecto FROM ProyectosClientes WHERE CodigoCliente = @CodigoCliente) ";
        }
        consulta += "ORDER BY p.CodigoProyecto";

        using SqlCommand comando = new SqlCommand(consulta, conexion);
        if (codigoCliente != null)
        {
            comando.Parameters.AddWithValue("@CodigoCliente", codigoCliente);
        }

        List<Proyecto> proyectos = new List<Proyecto>();
        using SqlDataReader lector = comando.ExecuteReader();
        while (lector.Read())
        {
            Proyecto proyecto = new Proyecto();
            proyecto.CodigoProyecto = lector.GetInt32(0);
            proyecto.Nombre = lector.GetString(1);
            proyecto.Descripcion = lector.IsDBNull(2) ? null : lector.GetString(2);
            proyecto.Logo = lector.IsDBNull(3) ? null : lector.GetString(3);
            proyecto.FechaCreacion = lector.GetDateTime(4);
            proyecto.NumeroIncidencias = lector.GetInt32(5);
            proyectos.Add(proyecto);
        }
        return proyectos;
    }

    // Busca un proyecto por su codigo. Recibe el codigo. Devuelve el proyecto, o null si no existe
    public Proyecto? ObtenerProyecto(int codigoProyecto)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta =
            "SELECT p.CodigoProyecto, p.Nombre, p.Descripcion, p.Logo, p.FechaCreacion, " +
            "       (SELECT COUNT(*) FROM Incidencias i WHERE i.CodigoProyecto = p.CodigoProyecto) " +
            "FROM Proyectos p WHERE p.CodigoProyecto = @CodigoProyecto";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@CodigoProyecto", codigoProyecto);

        using SqlDataReader lector = comando.ExecuteReader();
        if (!lector.Read())
        {
            return null;
        }

        Proyecto proyecto = new Proyecto();
        proyecto.CodigoProyecto = lector.GetInt32(0);
        proyecto.Nombre = lector.GetString(1);
        proyecto.Descripcion = lector.IsDBNull(2) ? null : lector.GetString(2);
        proyecto.Logo = lector.IsDBNull(3) ? null : lector.GetString(3);
        proyecto.FechaCreacion = lector.GetDateTime(4);
        proyecto.NumeroIncidencias = lector.GetInt32(5);
        return proyecto;
    }

    // Comprueba si ya hay otro proyecto con ese nombre. Recibe el nombre y el proyecto que no se mira (0 al crear). Devuelve true si ya existe
    public bool ExisteNombre(string nombre, int codigoProyectoExcluido)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        // Al editar no se cuenta el propio proyecto (si no, nunca se podria guardar con el mismo nombre)
        string consulta = "SELECT COUNT(*) FROM Proyectos WHERE Nombre = @Nombre AND CodigoProyecto <> @Excluido";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Nombre", nombre);
        comando.Parameters.AddWithValue("@Excluido", codigoProyectoExcluido);
        return Convert.ToInt32(comando.ExecuteScalar()) > 0;
    }

    // Crea un proyecto nuevo. Recibe el nombre, la descripcion y el nombre del archivo del logo (pueden ser null). Devuelve el codigo del proyecto nuevo
    public int CrearProyecto(string nombre, string? descripcion, string? logo)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta =
            "INSERT INTO Proyectos (Nombre, Descripcion, Logo) " +
            "OUTPUT INSERTED.CodigoProyecto " +
            "VALUES (@Nombre, @Descripcion, @Logo)";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Nombre", nombre);
        comando.Parameters.AddWithValue("@Descripcion", (object?)descripcion ?? DBNull.Value);
        comando.Parameters.AddWithValue("@Logo", (object?)logo ?? DBNull.Value);

        return Convert.ToInt32(comando.ExecuteScalar());
    }

    // Cambia el nombre, la descripcion y el logo de un proyecto. Recibe el codigo, el nombre, la descripcion y el logo. No devuelve nada
    public void EditarProyecto(int codigoProyecto, string nombre, string? descripcion, string? logo)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta = "UPDATE Proyectos SET Nombre = @Nombre, Descripcion = @Descripcion, Logo = @Logo " +
                          "WHERE CodigoProyecto = @CodigoProyecto";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Nombre", nombre);
        comando.Parameters.AddWithValue("@Descripcion", (object?)descripcion ?? DBNull.Value);
        comando.Parameters.AddWithValue("@Logo", (object?)logo ?? DBNull.Value);
        comando.Parameters.AddWithValue("@CodigoProyecto", codigoProyecto);
        comando.ExecuteNonQuery();
    }

    // Borra un proyecto y saca a sus clientes de el. Recibe el codigo del proyecto. No devuelve nada
    public void BorrarProyecto(int codigoProyecto)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        // Primero las filas de ProyectosClientes, porque mientras existan la relacion no deja borrar el proyecto
        string consulta =
            "DELETE FROM ProyectosClientes WHERE CodigoProyecto = @CodigoProyecto; " +
            "DELETE FROM Proyectos WHERE CodigoProyecto = @CodigoProyecto;";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@CodigoProyecto", codigoProyecto);
        comando.ExecuteNonQuery();
    }
}
