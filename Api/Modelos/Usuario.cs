using System.Text.Json.Serialization;

namespace Api.Modelos;

// Una fila de la tabla Usuarios
public class Usuario
{
    public int CodigoUsuario { get; set; }
    public string Nombre { get; set; } = "";
    public string? Apellidos { get; set; }
    public string Email { get; set; } = "";

    // [JsonIgnore] hace que la contrasena no se envie nunca en las respuestas de la API
    [JsonIgnore]
    public string Contrasena { get; set; } = "";

    public string Rol { get; set; } = "";
    public int? CodigoCliente { get; set; }
}
