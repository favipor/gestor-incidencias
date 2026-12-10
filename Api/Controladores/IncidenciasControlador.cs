using System.Security.Claims;
using Api.Modelos;
using Api.Servicios;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controladores;

// Controlador con las rutas de las incidencias (todas empiezan por /api/incidencias). Hace falta token
[ApiController]
[Route("api/incidencias")]
[Authorize]
public class IncidenciasControlador : ControllerBase
{
    private readonly ServicioIncidencias servicioIncidencias;
    private readonly ServicioClientes servicioClientes;
    private readonly ServicioAdjuntos servicioAdjuntos;

    // Guarda los servicios que nos pasa .NET. Recibe los servicios registrados en Program.cs
    public IncidenciasControlador(ServicioIncidencias servicioIncidencias, ServicioClientes servicioClientes, ServicioAdjuntos servicioAdjuntos)
    {
        this.servicioIncidencias = servicioIncidencias;
        this.servicioClientes = servicioClientes;
        this.servicioAdjuntos = servicioAdjuntos;
    }

    // Lista las incidencias con el buscador y los filtros. Recibe por la direccion el texto, proyecto, asignado, cliente, estado y prioridad (todos opcionales). Devuelve la lista
    [HttpGet]
    public IActionResult Listar([FromQuery] string? texto, [FromQuery] int? proyecto, [FromQuery] int? asignado, [FromQuery] int? cliente, [FromQuery] string? estado, [FromQuery] bool? prioridad)
    {
        // Un cliente solo ve las de su empresa: se lee del token y no se hace caso al filtro que mande
        int? codigoCliente = cliente;
        if (User.IsInRole("CLIENTE"))
        {
            codigoCliente = int.Parse(User.FindFirstValue("codigoCliente")!);
        }

        return Ok(servicioIncidencias.ListarIncidencias(codigoCliente, texto, proyecto, asignado, estado, prioridad));
    }

    // Devuelve una incidencia con todos sus datos. Recibe el codigo por la ruta. Devuelve la incidencia, 404 si no existe o 403 si es de otra empresa
    [HttpGet("{codigo}")]
    public IActionResult Ver(int codigo)
    {
        DetalleIncidencia? incidencia = servicioIncidencias.ObtenerIncidencia(codigo);
        if (incidencia == null)
        {
            return NotFound("La incidencia no existe");
        }

        // Un cliente no puede ver las incidencias de otra empresa
        if (User.IsInRole("CLIENTE") && incidencia.CodigoCliente != int.Parse(User.FindFirstValue("codigoCliente")!))
        {
            return Forbid();
        }

        return Ok(incidencia);
    }

    // Crea una incidencia. Recibe los datos del formulario. Devuelve el codigo de la nueva incidencia o 400 si faltan datos
    [HttpPost]
    public IActionResult Crear(DatosIncidencia datos)
    {
        if (string.IsNullOrWhiteSpace(datos.Titulo))
        {
            return BadRequest("El titulo es obligatorio");
        }
        if (datos.CodigoProyecto == null)
        {
            return BadRequest("Hay que elegir un proyecto");
        }

        // El creador siempre es el usuario del token
        int codigoCreador = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        int codigoCliente;

        if (User.IsInRole("CLIENTE"))
        {
            // Un cliente crea la incidencia para su empresa y no puede elegir asignado ni prioridad
            codigoCliente = int.Parse(User.FindFirstValue("codigoCliente")!);
            datos.CodigoUsuarioAsignado = null;
            datos.Prioridad = false;
        }
        else
        {
            // Un trabajador tiene que elegir el cliente
            if (datos.CodigoCliente == null)
            {
                return BadRequest("Hay que elegir un cliente");
            }
            codigoCliente = datos.CodigoCliente.Value;
        }

        // El cliente tiene que estar dentro del proyecto elegido
        if (!servicioClientes.EstaEnProyecto(datos.CodigoProyecto.Value, codigoCliente))
        {
            return BadRequest("El cliente no pertenece a ese proyecto");
        }

        int codigoNuevo = servicioIncidencias.CrearIncidencia(datos, codigoCliente, codigoCreador);
        return Ok(codigoNuevo);
    }

    // Edita una incidencia (solo trabajadores). Recibe el codigo por la ruta y los datos. Devuelve 200, 400 si faltan datos o 404 si no existe
    [HttpPut("{codigo}")]
    [Authorize(Roles = "ADMINISTRADOR,TECNICO")]
    public IActionResult Editar(int codigo, DatosIncidencia datos)
    {
        if (string.IsNullOrWhiteSpace(datos.Titulo))
        {
            return BadRequest("El titulo es obligatorio");
        }
        if (datos.CodigoProyecto == null)
        {
            return BadRequest("Hay que elegir un proyecto");
        }
        if (datos.CodigoCliente == null)
        {
            return BadRequest("Hay que elegir un cliente");
        }
        if (!servicioClientes.EstaEnProyecto(datos.CodigoProyecto.Value, datos.CodigoCliente.Value))
        {
            return BadRequest("El cliente no pertenece a ese proyecto");
        }

        if (!servicioIncidencias.EditarIncidencia(codigo, datos))
        {
            return NotFound("La incidencia no existe");
        }
        return Ok();
    }

    // Cambia el estado de una incidencia (solo trabajadores). Recibe el codigo por la ruta y el estado. Devuelve 200, 400 si el estado no vale o 404 si no existe
    [HttpPut("{codigo}/estado")]
    [Authorize(Roles = "ADMINISTRADOR,TECNICO")]
    public IActionResult CambiarEstado(int codigo, DatosEstado datos)
    {
        if (datos.Estado != "POR HACER" && datos.Estado != "EN CURSO" && datos.Estado != "HECHO")
        {
            return BadRequest("El estado tiene que ser POR HACER, EN CURSO o HECHO");
        }

        if (!servicioIncidencias.CambiarEstado(codigo, datos.Estado))
        {
            return NotFound("La incidencia no existe");
        }
        return Ok();
    }

    // Borra una incidencia (solo administrador). Recibe el codigo por la ruta. Devuelve 200 o 404 si no existe
    [HttpDelete("{codigo}")]
    [Authorize(Roles = "ADMINISTRADOR")]
    public IActionResult Borrar(int codigo)
    {
        // Primero sus adjuntos (y los de sus comentarios) con sus archivos; los comentarios se borran solos (ON DELETE CASCADE)
        servicioAdjuntos.BorrarAdjuntosDeIncidencia(codigo);
        if (!servicioIncidencias.BorrarIncidencia(codigo))
        {
            return NotFound("La incidencia no existe");
        }
        return Ok();
    }
}
