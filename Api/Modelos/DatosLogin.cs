namespace Api.Modelos;

// Datos que llegan desde React al iniciar sesion
public class DatosLogin
{
    public string Email { get; set; } = "";
    public string Contrasena { get; set; } = "";
}
