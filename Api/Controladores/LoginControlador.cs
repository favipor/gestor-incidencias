using Api.Modelos;
using Api.Servicios;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controladores;

// Controlador con las rutas del login (todas empiezan por /api/login)
[ApiController]
[Route("api/login")]
public class LoginControlador : ControllerBase
{
    private readonly ServicioUsuarios servicioUsuarios;
    private readonly ServicioToken servicioToken;

    // Guarda los servicios que nos pasa .NET. Recibe los servicios registrados en Program.cs
    public LoginControlador(ServicioUsuarios servicioUsuarios, ServicioToken servicioToken)
    {
        this.servicioUsuarios = servicioUsuarios;
        this.servicioToken = servicioToken;
    }

    // Comprueba el email y la contrasena. Recibe los datos del login. Devuelve el token y el usuario (200) o un error (401)
    [HttpPost]
    public IActionResult IniciarSesion(DatosLogin datos)
    {
        Usuario? usuario = servicioUsuarios.BuscarPorEmail(datos.Email);

        // Mismo mensaje si falla el email o la contrasena, para no dar pistas de que emails existen
        if (usuario == null || !BCrypt.Net.BCrypt.Verify(datos.Contrasena, usuario.Contrasena))
        {
            return Unauthorized("Email o contrasena incorrectos");
        }

        RespuestaLogin respuesta = new RespuestaLogin();
        respuesta.Token = servicioToken.GenerarToken(usuario);
        respuesta.Usuario = usuario;
        return Ok(respuesta);
    }
}
