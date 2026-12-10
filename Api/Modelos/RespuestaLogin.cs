namespace Api.Modelos;

// Lo que devuelve la API cuando el inicio de sesion es correcto
public class RespuestaLogin
{
    public string Token { get; set; } = "";
    public Usuario Usuario { get; set; } = new Usuario();
}
