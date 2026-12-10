using System.Security.Claims;
using Api.Modelos;
using Api.Servicios;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controladores;

// Controlador con las rutas de los comentarios de una incidencia (/api/incidencias/{codigo}/comentarios). Hace falta token
[ApiController]
[Route("api/incidencias/{codigo}/comentarios")]
[Authorize]
public class ComentariosControlador : ControllerBase
{
    private readonly ServicioComentarios servicioComentarios;
    private readonly ServicioIncidencias servicioIncidencias;
    private readonly ServicioAdjuntos servicioAdjuntos;

    // Guarda los servicios que nos pasa .NET. Recibe los servicios registrados en Program.cs
    public ComentariosControlador(ServicioComentarios servicioComentarios, ServicioIncidencias servicioIncidencias, ServicioAdjuntos servicioAdjuntos)
    {
        this.servicioComentarios = servicioComentarios;
        this.servicioIncidencias = servicioIncidencias;
        this.servicioAdjuntos = servicioAdjuntos;
    }

    // Lista los comentarios de una incidencia. Recibe el codigo de la incidencia por la ruta. Devuelve la lista, 404 si no existe o 403 si es de otra empresa
    [HttpGet]
    public IActionResult Listar(int codigo)
    {
        IActionResult? problema = ComprobarIncidencia(codigo);
        if (problema != null)
        {
            return problema;
        }

        return Ok(servicioComentarios.ListarComentarios(codigo));
    }

    // Escribe un comentario en una incidencia (todos los roles). Recibe el codigo por la ruta y el texto. Devuelve el codigo del comentario, 400 si esta vacio, 404 o 403
    [HttpPost]
    public IActionResult Crear(int codigo, DatosComentario datos)
    {
        if (string.IsNullOrWhiteSpace(datos.Texto))
        {
            return BadRequest("El comentario no puede estar vacio");
        }
        if (datos.Texto.Length > 1000)
        {
            return BadRequest("El comentario no puede tener mas de 1000 caracteres");
        }

        IActionResult? problema = ComprobarIncidencia(codigo);
        if (problema != null)
        {
            return problema;
        }

        // El autor siempre es el usuario del token
        int codigoUsuario = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        int codigoNuevo = servicioComentarios.CrearComentario(codigo, codigoUsuario, datos.Texto);
        return Ok(codigoNuevo);
    }

    // Cambia el texto de un comentario (solo su autor). Recibe el codigo de la incidencia y del comentario por la ruta y el texto. Devuelve 200, 400 si esta vacio, 403 si no es suyo o 404 si no existe
    [HttpPut("{codigoComentario}")]
    public IActionResult Editar(int codigo, int codigoComentario, DatosComentario datos)
    {
        if (string.IsNullOrWhiteSpace(datos.Texto))
        {
            return BadRequest("El comentario no puede estar vacio");
        }
        if (datos.Texto.Length > 1000)
        {
            return BadRequest("El comentario no puede tener mas de 1000 caracteres");
        }

        IActionResult? problema = ComprobarAutor(codigo, codigoComentario);
        if (problema != null)
        {
            return problema;
        }

        servicioComentarios.EditarComentario(codigoComentario, datos.Texto);
        return Ok();
    }

    // Borra un comentario (solo su autor). Recibe el codigo de la incidencia y del comentario por la ruta. Devuelve 200, 403 si no es suyo o 404 si no existe
    [HttpDelete("{codigoComentario}")]
    public IActionResult Borrar(int codigo, int codigoComentario)
    {
        IActionResult? problema = ComprobarAutor(codigo, codigoComentario);
        if (problema != null)
        {
            return problema;
        }

        // Primero sus adjuntos con sus archivos, porque si no la relacion no deja borrar el comentario
        servicioAdjuntos.BorrarAdjuntosDeComentario(codigoComentario);
        servicioComentarios.BorrarComentario(codigoComentario);
        return Ok();
    }

    // Comprueba que el comentario existe en esa incidencia y que lo escribio el usuario del token. Recibe los dos codigos. Devuelve el error (404 o 403) o null si todo esta bien
    private IActionResult? ComprobarAutor(int codigo, int codigoComentario)
    {
        int? codigoAutor = servicioComentarios.ObtenerAutor(codigo, codigoComentario);
        if (codigoAutor == null)
        {
            return NotFound("El comentario no existe");
        }

        // Solo el autor puede tocar su comentario (ni siquiera el administrador los de otros)
        int codigoUsuario = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        if (codigoAutor != codigoUsuario)
        {
            return Forbid();
        }
        return null;
    }

    // Comprueba que la incidencia existe y que un cliente no entra en la de otra empresa. Recibe el codigo. Devuelve el error (404 o 403) o null si todo esta bien
    private IActionResult? ComprobarIncidencia(int codigo)
    {
        DetalleIncidencia? incidencia = servicioIncidencias.ObtenerIncidencia(codigo);
        if (incidencia == null)
        {
            return NotFound("La incidencia no existe");
        }
        if (User.IsInRole("CLIENTE") && incidencia.CodigoCliente != int.Parse(User.FindFirstValue("codigoCliente")!))
        {
            return Forbid();
        }
        return null;
    }
}
