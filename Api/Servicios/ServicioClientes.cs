using Api.Modelos;
using Microsoft.Data.SqlClient;

namespace Api.Servicios;

// Servicio que hace las consultas a las tablas Clientes y ProyectosClientes
public class ServicioClientes
{
    private readonly string cadenaConexion;

    // Guarda la cadena de conexion de appsettings.json. Recibe la configuracion de la API
    public ServicioClientes(IConfiguration configuracion)
    {
        cadenaConexion = configuracion.GetConnectionString("Incidencias")
            ?? throw new Exception("Falta la cadena de conexion 'Incidencias' en appsettings.json");
    }

    // Lista todos los clientes ordenados por nombre. Sin parametros. Devuelve la lista
    public List<OpcionLista> ListarClientes()
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        using SqlCommand comando = new SqlCommand("SELECT CodigoCliente, Nombre FROM Clientes ORDER BY Nombre", conexion);

        List<OpcionLista> clientes = new List<OpcionLista>();
        using SqlDataReader lector = comando.ExecuteReader();
        while (lector.Read())
        {
            OpcionLista cliente = new OpcionLista();
            cliente.Codigo = lector.GetInt32(0);
            cliente.Nombre = lector.GetString(1);
            clientes.Add(cliente);
        }
        return clientes;
    }

    // Lista los clientes que estan dentro de un proyecto. Recibe el codigo del proyecto. Devuelve la lista con sus datos
    public List<Cliente> ListarClientesDeProyecto(int codigoProyecto)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        // JOIN con la tabla intermedia para quedarnos solo con los del proyecto
        string consulta =
            "SELECT c.CodigoCliente, c.Nombre, c.Cif, c.Email, c.Telefono " +
            "FROM Clientes c " +
            "JOIN ProyectosClientes pc ON pc.CodigoCliente = c.CodigoCliente " +
            "WHERE pc.CodigoProyecto = @CodigoProyecto " +
            "ORDER BY c.Nombre";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@CodigoProyecto", codigoProyecto);

        List<Cliente> clientes = new List<Cliente>();
        using SqlDataReader lector = comando.ExecuteReader();
        while (lector.Read())
        {
            Cliente cliente = new Cliente();
            cliente.CodigoCliente = lector.GetInt32(0);
            cliente.Nombre = lector.GetString(1);
            cliente.Cif = lector.IsDBNull(2) ? null : lector.GetString(2);
            cliente.Email = lector.IsDBNull(3) ? null : lector.GetString(3);
            cliente.Telefono = lector.IsDBNull(4) ? null : lector.GetString(4);
            clientes.Add(cliente);
        }
        return clientes;
    }

    // Crea un cliente nuevo. Recibe sus datos. Devuelve el codigo del cliente nuevo
    public int CrearCliente(Cliente datos)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta =
            "INSERT INTO Clientes (Nombre, Cif, Email, Telefono) " +
            "OUTPUT INSERTED.CodigoCliente " +
            "VALUES (@Nombre, @Cif, @Email, @Telefono)";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Nombre", datos.Nombre);
        comando.Parameters.AddWithValue("@Cif", (object?)datos.Cif ?? DBNull.Value);
        comando.Parameters.AddWithValue("@Email", (object?)datos.Email ?? DBNull.Value);
        comando.Parameters.AddWithValue("@Telefono", (object?)datos.Telefono ?? DBNull.Value);

        return Convert.ToInt32(comando.ExecuteScalar());
    }

    // Comprueba si existe un cliente. Recibe el codigo del cliente. Devuelve true si existe
    public bool ExisteCliente(int codigoCliente)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        using SqlCommand comando = new SqlCommand("SELECT COUNT(*) FROM Clientes WHERE CodigoCliente = @CodigoCliente", conexion);
        comando.Parameters.AddWithValue("@CodigoCliente", codigoCliente);
        return Convert.ToInt32(comando.ExecuteScalar()) > 0;
    }

    // Comprueba si un cliente esta dentro de un proyecto. Recibe el proyecto y el cliente. Devuelve true si esta
    public bool EstaEnProyecto(int codigoProyecto, int codigoCliente)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta = "SELECT COUNT(*) FROM ProyectosClientes " +
                          "WHERE CodigoProyecto = @CodigoProyecto AND CodigoCliente = @CodigoCliente";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@CodigoProyecto", codigoProyecto);
        comando.Parameters.AddWithValue("@CodigoCliente", codigoCliente);
        return Convert.ToInt32(comando.ExecuteScalar()) > 0;
    }

    // Mete un cliente dentro de un proyecto. Recibe el proyecto y el cliente. No devuelve nada
    public void AnadirAProyecto(int codigoProyecto, int codigoCliente)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta = "INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (@CodigoProyecto, @CodigoCliente)";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@CodigoProyecto", codigoProyecto);
        comando.Parameters.AddWithValue("@CodigoCliente", codigoCliente);
        comando.ExecuteNonQuery();
    }
}
