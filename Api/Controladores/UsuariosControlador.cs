using System.Security.Claims;
using Api.Modelos;
using Api.Servicios;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controladores;

// Controlador con las rutas de los usuarios (todas empiezan por /api/usuarios). Hace falta token
[ApiController]
[Route("api/usuarios")]
[Authorize]
public class UsuariosControlador : ControllerBase
{
    private readonly ServicioUsuarios servicioUsuarios;
    private readonly ServicioClientes servicioClientes;
    private readonly ServicioAdjuntos servicioAdjuntos;

    // Guarda los servicios que nos pasa .NET. Recibe los servicios registrados en Program.cs
    public UsuariosControlador(ServicioUsuarios servicioUsuarios, ServicioClientes servicioClientes, ServicioAdjuntos servicioAdjuntos)
    {
        this.servicioUsuarios = servicioUsuarios;
        this.servicioClientes = servicioClientes;
        this.servicioAdjuntos = servicioAdjuntos;
    }

    // Devuelve cuantos usuarios hay en la base de datos (solo administrador). Sin parametros. Devuelve el numero de usuarios
    [HttpGet("numero")]
    [Authorize(Roles = "ADMINISTRADOR")]
    public IActionResult NumeroUsuarios()
    {
        return Ok(servicioUsuarios.ContarUsuarios());
    }

    // Devuelve los trabajadores para el filtro Asignado. Sin parametros. Devuelve la lista de trabajadores
    [HttpGet("trabajadores")]
    public IActionResult ListarTrabajadores()
    {
        return Ok(servicioUsuarios.ListarTrabajadores());
    }

    // Lista todos los usuarios (solo administrador). Sin parametros. Devuelve la lista
    [HttpGet]
    [Authorize(Roles = "ADMINISTRADOR")]
    public IActionResult Listar()
    {
        return Ok(servicioUsuarios.ListarUsuarios());
    }

    // Crea un usuario (solo administrador). Recibe los datos del formulario. Devuelve el codigo del usuario nuevo o 400 si algo no vale
    [HttpPost]
    [Authorize(Roles = "ADMINISTRADOR")]
    public IActionResult Crear(DatosUsuario datos)
    {
        // Al crear la contrasena es obligatoria
        if (string.IsNullOrWhiteSpace(datos.Contrasena))
        {
            return BadRequest("La contrasena es obligatoria");
        }
        string? error = ComprobarDatos(datos, 0);
        if (error != null)
        {
            return BadRequest(error);
        }

        // La contrasena se guarda cifrada con BCrypt, igual que la de los usuarios de prueba
        string cifrada = BCrypt.Net.BCrypt.HashPassword(datos.Contrasena);
        return Ok(servicioUsuarios.CrearUsuario(datos, cifrada));
    }

    // Edita un usuario (solo administrador). Recibe el codigo por la ruta y los datos (contrasena vacia = no se cambia). Devuelve 200, 400 o 404
    [HttpPut("{codigo:int}")]
    [Authorize(Roles = "ADMINISTRADOR")]
    public IActionResult Editar(int codigo, DatosUsuario datos)
    {
        if (servicioUsuarios.ObtenerUsuario(codigo) == null)
        {
            return NotFound("El usuario no existe");
        }
        string? error = ComprobarDatos(datos, codigo);
        if (error != null)
        {
            return BadRequest(error);
        }

        // El administrador no se puede quitar a si mismo el rol (se quedaria sin poder entrar aqui)
        if (codigo == CodigoDelToken() && datos.Rol != "ADMINISTRADOR")
        {
            return BadRequest("No puedes quitarte a ti mismo el rol de administrador");
        }

        string? cifrada = null;
        if (!string.IsNullOrWhiteSpace(datos.Contrasena))
        {
            cifrada = BCrypt.Net.BCrypt.HashPassword(datos.Contrasena);
        }
        servicioUsuarios.EditarUsuario(codigo, datos, cifrada);
        return Ok();
    }

    // Borra un usuario y sus comentarios (solo administrador y si no tiene incidencias). Recibe el codigo por la ruta. Devuelve 200, 400 o 404
    [HttpDelete("{codigo:int}")]
    [Authorize(Roles = "ADMINISTRADOR")]
    public IActionResult Borrar(int codigo)
    {
        if (servicioUsuarios.ObtenerUsuario(codigo) == null)
        {
            return NotFound("El usuario no existe");
        }
        if (codigo == CodigoDelToken())
        {
            return BadRequest("No puedes eliminar tu propio usuario");
        }

        // Si ha creado o tiene asignada alguna incidencia no se borra, para no dejar incidencias sin creador o sin asignado
        int incidencias = servicioUsuarios.ContarIncidencias(codigo);
        if (incidencias > 0)
        {
            return BadRequest("Este usuario no se puede eliminar porque tiene incidencias (" + incidencias + ")");
        }

        // Primero sus adjuntos (con sus archivos) y despues el usuario con sus comentarios
        servicioAdjuntos.BorrarAdjuntosDeUsuario(codigo);
        servicioUsuarios.BorrarUsuario(codigo);
        return Ok();
    }

    // Comprueba los datos del formulario. Recibe los datos y el usuario que se edita (0 al crear). Devuelve el mensaje de error, o null si todo esta bien
    private string? ComprobarDatos(DatosUsuario datos, int codigoUsuario)
    {
        if (string.IsNullOrWhiteSpace(datos.Nombre))
        {
            return "El nombre es obligatorio";
        }
        if (string.IsNullOrWhiteSpace(datos.Email) || !datos.Email.Contains('@'))
        {
            return "El email no es valido";
        }
        if (!string.IsNullOrWhiteSpace(datos.Contrasena) && datos.Contrasena.Length < 6)
        {
            return "La contrasena tiene que tener al menos 6 caracteres";
        }
        if (datos.Rol != "ADMINISTRADOR" && datos.Rol != "TECNICO" && datos.Rol != "CLIENTE")
        {
            return "El rol tiene que ser ADMINISTRADOR, TECNICO o CLIENTE";
        }

        // Un cliente tiene que tener empresa y los trabajadores no (igual que dice la base de datos)
        if (datos.Rol == "CLIENTE")
        {
            if (datos.CodigoCliente == null || !servicioClientes.ExisteCliente(datos.CodigoCliente.Value))
            {
                return "Hay que elegir la empresa del cliente";
            }
        }
        else
        {
            datos.CodigoCliente = null;
        }

        // Los campos se guardan sin espacios de sobra y el email no se puede repetir
        datos.Nombre = datos.Nombre.Trim();
        datos.Apellidos = string.IsNullOrWhiteSpace(datos.Apellidos) ? null : datos.Apellidos.Trim();
        datos.Email = datos.Email.Trim();
        if (servicioUsuarios.ExisteEmail(datos.Email, codigoUsuario))
        {
            return "Ya existe un usuario con ese email";
        }
        return null;
    }

    // Lee el codigo del usuario que hace la peticion. Sin parametros. Devuelve el codigo que va en el token
    private int CodigoDelToken()
    {
        return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    }
}
