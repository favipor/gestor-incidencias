using Api.Modelos;
using Microsoft.Data.SqlClient;

namespace Api.Servicios;

// Servicio que hace las consultas a la tabla Usuarios
public class ServicioUsuarios
{
    private readonly string cadenaConexion;

    // Guarda la cadena de conexion de appsettings.json. Recibe la configuracion de la API
    public ServicioUsuarios(IConfiguration configuracion)
    {
        cadenaConexion = configuracion.GetConnectionString("Incidencias")
            ?? throw new Exception("Falta la cadena de conexion 'Incidencias' en appsettings.json");
    }

    // Cuenta los usuarios de la base de datos. Sin parametros. Devuelve el numero de usuarios
    public int ContarUsuarios()
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        using SqlCommand comando = new SqlCommand("SELECT COUNT(*) FROM Usuarios", conexion);
        return Convert.ToInt32(comando.ExecuteScalar());
    }

    // Busca un usuario por su email. Recibe el email. Devuelve el usuario, o null si no existe
    public Usuario? BuscarPorEmail(string email)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        // El email se pasa como parametro (@Email) para evitar la inyeccion SQL
        string consulta = "SELECT CodigoUsuario, Nombre, Apellidos, Email, Contrasena, Rol, CodigoCliente " +
                          "FROM Usuarios WHERE Email = @Email";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Email", email);

        using SqlDataReader lector = comando.ExecuteReader();
        if (!lector.Read())
        {
            return null;
        }

        Usuario usuario = new Usuario();
        usuario.CodigoUsuario = lector.GetInt32(0);
        usuario.Nombre = lector.GetString(1);
        usuario.Apellidos = lector.IsDBNull(2) ? null : lector.GetString(2);
        usuario.Email = lector.GetString(3);
        usuario.Contrasena = lector.GetString(4);
        usuario.Rol = lector.GetString(5);
        usuario.CodigoCliente = lector.IsDBNull(6) ? null : lector.GetInt32(6);
        return usuario;
    }

    // Lista los trabajadores (administradores y tecnicos) ordenados por nombre. Sin parametros. Devuelve la lista
    public List<OpcionLista> ListarTrabajadores()
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta = "SELECT CodigoUsuario, Nombre + ' ' + ISNULL(Apellidos, '') FROM Usuarios " +
                          "WHERE Rol IN ('ADMINISTRADOR', 'TECNICO') ORDER BY Nombre";
        using SqlCommand comando = new SqlCommand(consulta, conexion);

        List<OpcionLista> trabajadores = new List<OpcionLista>();
        using SqlDataReader lector = comando.ExecuteReader();
        while (lector.Read())
        {
            OpcionLista trabajador = new OpcionLista();
            trabajador.Codigo = lector.GetInt32(0);
            trabajador.Nombre = lector.GetString(1).Trim();
            trabajadores.Add(trabajador);
        }
        return trabajadores;
    }

    // Lista todos los usuarios con el nombre de su empresa (si son clientes), ordenados por nombre. Sin parametros. Devuelve la lista
    public List<UsuarioListado> ListarUsuarios()
    {
        return BuscarUsuarios("", 0);
    }

    // Busca un usuario por su codigo. Recibe el codigo. Devuelve el usuario, o null si no existe
    public UsuarioListado? ObtenerUsuario(int codigoUsuario)
    {
        List<UsuarioListado> lista = BuscarUsuarios("WHERE u.CodigoUsuario = @Codigo ", codigoUsuario);
        return lista.Count > 0 ? lista[0] : null;
    }

    // Comprueba si ya hay otro usuario con ese email. Recibe el email y el usuario que no se mira (0 al crear). Devuelve true si ya existe
    public bool ExisteEmail(string email, int codigoUsuarioExcluido)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta = "SELECT COUNT(*) FROM Usuarios WHERE Email = @Email AND CodigoUsuario <> @Excluido";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Email", email);
        comando.Parameters.AddWithValue("@Excluido", codigoUsuarioExcluido);
        return Convert.ToInt32(comando.ExecuteScalar()) > 0;
    }

    // Crea un usuario. Recibe los datos y la contrasena ya cifrada. Devuelve el codigo del usuario nuevo
    public int CrearUsuario(DatosUsuario datos, string contrasenaCifrada)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta =
            "INSERT INTO Usuarios (Nombre, Apellidos, Email, Contrasena, Rol, CodigoCliente) " +
            "OUTPUT INSERTED.CodigoUsuario " +
            "VALUES (@Nombre, @Apellidos, @Email, @Contrasena, @Rol, @CodigoCliente)";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Nombre", datos.Nombre);
        comando.Parameters.AddWithValue("@Apellidos", (object?)datos.Apellidos ?? DBNull.Value);
        comando.Parameters.AddWithValue("@Email", datos.Email);
        comando.Parameters.AddWithValue("@Contrasena", contrasenaCifrada);
        comando.Parameters.AddWithValue("@Rol", datos.Rol);
        comando.Parameters.AddWithValue("@CodigoCliente", (object?)datos.CodigoCliente ?? DBNull.Value);
        return Convert.ToInt32(comando.ExecuteScalar());
    }

    // Cambia los datos de un usuario. Recibe el codigo, los datos y la contrasena cifrada (null = se queda la que tenia). No devuelve nada
    public void EditarUsuario(int codigoUsuario, DatosUsuario datos, string? contrasenaCifrada)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta = "UPDATE Usuarios SET Nombre = @Nombre, Apellidos = @Apellidos, Email = @Email, Rol = @Rol, CodigoCliente = @CodigoCliente ";
        if (contrasenaCifrada != null)
        {
            consulta += ", Contrasena = @Contrasena ";
        }
        consulta += "WHERE CodigoUsuario = @CodigoUsuario";

        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Nombre", datos.Nombre);
        comando.Parameters.AddWithValue("@Apellidos", (object?)datos.Apellidos ?? DBNull.Value);
        comando.Parameters.AddWithValue("@Email", datos.Email);
        comando.Parameters.AddWithValue("@Rol", datos.Rol);
        comando.Parameters.AddWithValue("@CodigoCliente", (object?)datos.CodigoCliente ?? DBNull.Value);
        if (contrasenaCifrada != null)
        {
            comando.Parameters.AddWithValue("@Contrasena", contrasenaCifrada);
        }
        comando.Parameters.AddWithValue("@CodigoUsuario", codigoUsuario);
        comando.ExecuteNonQuery();
    }

    // Cuenta las incidencias que ha creado o que tiene asignadas un usuario. Recibe el codigo del usuario. Devuelve el numero
    public int ContarIncidencias(int codigoUsuario)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        string consulta = "SELECT COUNT(*) FROM Incidencias WHERE CodigoUsuarioCreador = @Codigo OR CodigoUsuarioAsignado = @Codigo";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Codigo", codigoUsuario);
        return Convert.ToInt32(comando.ExecuteScalar());
    }

    // Borra un usuario y sus comentarios (sus adjuntos se borran antes con ServicioAdjuntos). Recibe el codigo. No devuelve nada
    public void BorrarUsuario(int codigoUsuario)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        // Primero los comentarios, porque mientras existan la relacion no deja borrar el usuario
        string consulta =
            "DELETE FROM Comentarios WHERE CodigoUsuario = @Codigo; " +
            "DELETE FROM Usuarios WHERE CodigoUsuario = @Codigo;";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Codigo", codigoUsuario);
        comando.ExecuteNonQuery();
    }

    // Busca usuarios con su empresa. Recibe el WHERE (vacio = todos) y el codigo. Devuelve la lista
    private List<UsuarioListado> BuscarUsuarios(string condicion, int codigo)
    {
        using SqlConnection conexion = new SqlConnection(cadenaConexion);
        conexion.Open();

        // LEFT JOIN porque los trabajadores no tienen empresa
        string consulta =
            "SELECT u.CodigoUsuario, u.Nombre, u.Apellidos, u.Email, u.Rol, u.CodigoCliente, c.Nombre, u.FechaAlta " +
            "FROM Usuarios u LEFT JOIN Clientes c ON c.CodigoCliente = u.CodigoCliente " +
            condicion + "ORDER BY u.Nombre";
        using SqlCommand comando = new SqlCommand(consulta, conexion);
        comando.Parameters.AddWithValue("@Codigo", codigo);

        List<UsuarioListado> usuarios = new List<UsuarioListado>();
        using SqlDataReader lector = comando.ExecuteReader();
        while (lector.Read())
        {
            UsuarioListado usuario = new UsuarioListado();
            usuario.CodigoUsuario = lector.GetInt32(0);
            usuario.Nombre = lector.GetString(1);
            usuario.Apellidos = lector.IsDBNull(2) ? null : lector.GetString(2);
            usuario.Email = lector.GetString(3);
            usuario.Rol = lector.GetString(4);
            usuario.CodigoCliente = lector.IsDBNull(5) ? null : lector.GetInt32(5);
            usuario.NombreCliente = lector.IsDBNull(6) ? null : lector.GetString(6);
            usuario.FechaAlta = lector.GetDateTime(7);
            usuarios.Add(usuario);
        }
        return usuarios;
    }
}
