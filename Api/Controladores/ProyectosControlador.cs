using System.Security.Claims;
using Api.Modelos;
using Api.Servicios;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controladores;

// Controlador con las rutas de los proyectos y de sus clientes (todas empiezan por /api/proyectos). Hace falta token
[ApiController]
[Route("api/proyectos")]
[Authorize]
public class ProyectosControlador : ControllerBase
{
    private readonly ServicioProyectos servicioProyectos;
    private readonly ServicioClientes servicioClientes;
    private readonly IWebHostEnvironment entorno;

    // Tipos de imagen que se aceptan como logo y tamano maximo (2 MB)
    private readonly string[] extensionesPermitidas = { ".png", ".jpg", ".jpeg", ".webp" };
    private const long TamanoMaximo = 2 * 1024 * 1024;

    // Guarda los servicios y el entorno (para saber donde esta la carpeta wwwroot). Recibe los tres de .NET
    public ProyectosControlador(ServicioProyectos servicioProyectos, ServicioClientes servicioClientes, IWebHostEnvironment entorno)
    {
        this.servicioProyectos = servicioProyectos;
        this.servicioClientes = servicioClientes;
        this.entorno = entorno;
    }

    // Lista los proyectos: todos para trabajadores y solo los de su empresa para clientes. Sin parametros. Devuelve la lista
    [HttpGet]
    public IActionResult Listar()
    {
        int? codigoCliente = null;
        if (User.IsInRole("CLIENTE"))
        {
            codigoCliente = int.Parse(User.FindFirstValue("codigoCliente")!);
        }
        return Ok(servicioProyectos.ListarProyectos(codigoCliente));
    }

    // Devuelve un proyecto (solo trabajadores). Recibe el codigo por la ruta. Devuelve el proyecto o 404 si no existe
    [HttpGet("{codigo}")]
    [Authorize(Roles = "ADMINISTRADOR,TECNICO")]
    public IActionResult Ver(int codigo)
    {
        Proyecto? proyecto = servicioProyectos.ObtenerProyecto(codigo);
        if (proyecto == null)
        {
            return NotFound("El proyecto no existe");
        }
        return Ok(proyecto);
    }

    // Crea un proyecto con su logo (solo administrador). Recibe el formulario con nombre, descripcion y logo. Devuelve el codigo nuevo o 400 si algo no vale
    [HttpPost]
    [Authorize(Roles = "ADMINISTRADOR")]
    public IActionResult Crear([FromForm] string? nombre, [FromForm] string? descripcion, IFormFile? logo)
    {
        if (string.IsNullOrWhiteSpace(nombre))
        {
            return BadRequest("El nombre es obligatorio");
        }
        nombre = nombre.Trim();
        if (servicioProyectos.ExisteNombre(nombre, 0))
        {
            return BadRequest("Ya existe un proyecto con ese nombre");
        }

        // El logo es opcional. Si viene, se comprueba y se guarda en wwwroot/logos
        string? nombreArchivo = null;
        if (logo != null)
        {
            string? errorLogo = ComprobarLogo(logo);
            if (errorLogo != null)
            {
                return BadRequest(errorLogo);
            }
            nombreArchivo = GuardarLogo(logo);
        }

        string? textoDescripcion = string.IsNullOrWhiteSpace(descripcion) ? null : descripcion.Trim();
        int codigoNuevo = servicioProyectos.CrearProyecto(nombre, textoDescripcion, nombreArchivo);
        return Ok(codigoNuevo);
    }

    // Edita un proyecto (solo administrador). Recibe el codigo por la ruta y el formulario (el logo solo si se cambia). Devuelve 200, 400 si algo no vale o 404 si no existe
    [HttpPut("{codigo}")]
    [Authorize(Roles = "ADMINISTRADOR")]
    public IActionResult Editar(int codigo, [FromForm] string? nombre, [FromForm] string? descripcion, IFormFile? logo)
    {
        Proyecto? proyecto = servicioProyectos.ObtenerProyecto(codigo);
        if (proyecto == null)
        {
            return NotFound("El proyecto no existe");
        }
        if (string.IsNullOrWhiteSpace(nombre))
        {
            return BadRequest("El nombre es obligatorio");
        }
        nombre = nombre.Trim();
        if (servicioProyectos.ExisteNombre(nombre, codigo))
        {
            return BadRequest("Ya existe un proyecto con ese nombre");
        }

        // Si no se manda logo nuevo se queda el que tenia. Si se manda, se guarda el nuevo y se borra el viejo
        string? nombreArchivo = proyecto.Logo;
        if (logo != null)
        {
            string? errorLogo = ComprobarLogo(logo);
            if (errorLogo != null)
            {
                return BadRequest(errorLogo);
            }
            nombreArchivo = GuardarLogo(logo);

            if (proyecto.Logo != null)
            {
                string rutaVieja = Path.Combine(entorno.WebRootPath, "logos", proyecto.Logo);
                if (System.IO.File.Exists(rutaVieja))
                {
                    System.IO.File.Delete(rutaVieja);
                }
            }
        }

        string? textoDescripcion = string.IsNullOrWhiteSpace(descripcion) ? null : descripcion.Trim();
        servicioProyectos.EditarProyecto(codigo, nombre, textoDescripcion, nombreArchivo);
        return Ok();
    }

    // Borra un proyecto (solo administrador y solo si no tiene incidencias). Recibe el codigo por la ruta. Devuelve 200, 400 si tiene incidencias o 404 si no existe
    [HttpDelete("{codigo}")]
    [Authorize(Roles = "ADMINISTRADOR")]
    public IActionResult Borrar(int codigo)
    {
        Proyecto? proyecto = servicioProyectos.ObtenerProyecto(codigo);
        if (proyecto == null)
        {
            return NotFound("El proyecto no existe");
        }

        // Si tiene incidencias no se borra, para no perderlas ni dejarlas sin proyecto
        if (proyecto.NumeroIncidencias > 0)
        {
            return BadRequest("Este proyecto no se puede eliminar porque tiene incidencias (" + proyecto.NumeroIncidencias + ")");
        }

        servicioProyectos.BorrarProyecto(codigo);

        // Tambien se borra el archivo del logo, para que no se queden imagenes sueltas en wwwroot/logos
        if (proyecto.Logo != null)
        {
            string rutaLogo = Path.Combine(entorno.WebRootPath, "logos", proyecto.Logo);
            if (System.IO.File.Exists(rutaLogo))
            {
                System.IO.File.Delete(rutaLogo);
            }
        }
        return Ok();
    }

    // Lista los clientes que estan dentro de un proyecto (solo trabajadores). Recibe el codigo del proyecto. Devuelve la lista o 404
    [HttpGet("{codigo}/clientes")]
    [Authorize(Roles = "ADMINISTRADOR,TECNICO")]
    public IActionResult ListarClientes(int codigo)
    {
        if (servicioProyectos.ObtenerProyecto(codigo) == null)
        {
            return NotFound("El proyecto no existe");
        }
        return Ok(servicioClientes.ListarClientesDeProyecto(codigo));
    }

    // Crea un cliente nuevo y lo mete en el proyecto (solo administrador). Recibe el codigo del proyecto y los datos del cliente. Devuelve el codigo del cliente nuevo
    [HttpPost("{codigo}/clientes")]
    [Authorize(Roles = "ADMINISTRADOR")]
    public IActionResult CrearCliente(int codigo, Cliente datos)
    {
        if (servicioProyectos.ObtenerProyecto(codigo) == null)
        {
            return NotFound("El proyecto no existe");
        }
        if (string.IsNullOrWhiteSpace(datos.Nombre))
        {
            return BadRequest("El nombre del cliente es obligatorio");
        }

        // Los campos vacios se guardan como NULL
        datos.Nombre = datos.Nombre.Trim();
        datos.Cif = string.IsNullOrWhiteSpace(datos.Cif) ? null : datos.Cif.Trim();
        datos.Email = string.IsNullOrWhiteSpace(datos.Email) ? null : datos.Email.Trim();
        datos.Telefono = string.IsNullOrWhiteSpace(datos.Telefono) ? null : datos.Telefono.Trim();

        int codigoCliente = servicioClientes.CrearCliente(datos);
        servicioClientes.AnadirAProyecto(codigo, codigoCliente);
        return Ok(codigoCliente);
    }

    // Mete en el proyecto un cliente que ya existia (solo administrador). Recibe el codigo del proyecto y el del cliente. Devuelve 200, 400 si ya estaba o 404
    [HttpPost("{codigo}/clientes/{codigoCliente}")]
    [Authorize(Roles = "ADMINISTRADOR")]
    public IActionResult AnadirCliente(int codigo, int codigoCliente)
    {
        if (servicioProyectos.ObtenerProyecto(codigo) == null)
        {
            return NotFound("El proyecto no existe");
        }
        if (!servicioClientes.ExisteCliente(codigoCliente))
        {
            return NotFound("El cliente no existe");
        }
        if (servicioClientes.EstaEnProyecto(codigo, codigoCliente))
        {
            return BadRequest("El cliente ya esta en este proyecto");
        }

        servicioClientes.AnadirAProyecto(codigo, codigoCliente);
        return Ok();
    }

    // Comprueba que el logo sea una imagen permitida y no pese demasiado. Recibe el archivo. Devuelve el mensaje de error, o null si vale
    private string? ComprobarLogo(IFormFile logo)
    {
        string extension = Path.GetExtension(logo.FileName).ToLower();
        if (!extensionesPermitidas.Contains(extension))
        {
            return "El logo tiene que ser una imagen PNG, JPG o WEBP";
        }
        if (logo.Length > TamanoMaximo)
        {
            return "El logo no puede ocupar mas de 2 MB";
        }
        return null;
    }

    // Guarda el logo en wwwroot/logos con un nombre nuevo y unico. Recibe el archivo. Devuelve el nombre con el que se ha guardado
    private string GuardarLogo(IFormFile logo)
    {
        // Se le pone un nombre nuevo para que no se pise con otro logo que se llame igual
        string nombreArchivo = Guid.NewGuid() + Path.GetExtension(logo.FileName).ToLower();
        string carpeta = Path.Combine(entorno.WebRootPath, "logos");
        Directory.CreateDirectory(carpeta);

        using FileStream archivo = new FileStream(Path.Combine(carpeta, nombreArchivo), FileMode.Create);
        logo.CopyTo(archivo);
        return nombreArchivo;
    }
}
