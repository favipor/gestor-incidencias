namespace Api.Modelos;

// Datos que llegan del formulario al crear o editar un usuario (al editar, la contrasena vacia = no se cambia)
public class DatosUsuario
{
    public string Nombre { get; set; } = "";
    public string? Apellidos { get; set; }
    public string Email { get; set; } = "";
    public string? Contrasena { get; set; }
    public string Rol { get; set; } = "";
    public int? CodigoCliente { get; set; }
}
