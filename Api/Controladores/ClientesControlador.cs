using Api.Servicios;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controladores;

// Controlador con las rutas de los clientes (todas empiezan por /api/clientes). Solo para trabajadores
[ApiController]
[Route("api/clientes")]
[Authorize(Roles = "ADMINISTRADOR,TECNICO")]
public class ClientesControlador : ControllerBase
{
    private readonly ServicioClientes servicioClientes;

    // Guarda el servicio de clientes que nos pasa .NET. Recibe el servicio registrado en Program.cs
    public ClientesControlador(ServicioClientes servicioClientes)
    {
        this.servicioClientes = servicioClientes;
    }

    // Devuelve todos los clientes para el filtro Cliente. Sin parametros. Devuelve la lista de clientes
    [HttpGet]
    public IActionResult ListarClientes()
    {
        return Ok(servicioClientes.ListarClientes());
    }
}
