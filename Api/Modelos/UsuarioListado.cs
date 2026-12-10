namespace Api.Modelos;

// Un usuario para la pantalla de usuarios (sin la contrasena y con el nombre de su empresa si es cliente)
public class UsuarioListado
{
    public int CodigoUsuario { get; set; }
    public string Nombre { get; set; } = "";
    public string? Apellidos { get; set; }
    public string Email { get; set; } = "";
    public string Rol { get; set; } = "";
    public int? CodigoCliente { get; set; }
    public string? NombreCliente { get; set; }
    public DateTime FechaAlta { get; set; }
}
