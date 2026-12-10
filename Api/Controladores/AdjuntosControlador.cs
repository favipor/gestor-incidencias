using System.Security.Claims;
using Api.Modelos;
using Api.Servicios;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controladores;

// Controlador con las rutas de los adjuntos de una incidencia (/api/incidencias/{codigo}/adjuntos). Hace falta token
[ApiController]
[Route("api/incidencias/{codigo}/adjuntos")]
[Authorize]
public class AdjuntosControlador : ControllerBase
{
    private readonly ServicioAdjuntos servicioAdjuntos;
    private readonly ServicioIncidencias servicioIncidencias;
    private readonly ServicioComentarios servicioComentarios;
    private readonly IWebHostEnvironment entorno;

    // Tipos de archivo que se aceptan, tamano maximo de cada uno (5 MB) y cuantos a la vez
    private readonly string[] extensionesPermitidas = { ".png", ".jpg", ".jpeg", ".gif", ".webp", ".pdf", ".doc", ".docx", ".xls", ".xlsx" };
    private const long TamanoMaximo = 5 * 1024 * 1024;
    private const int MaximoArchivos = 5;

    // Guarda los servicios y el entorno (para saber donde esta wwwroot). Recibe lo registrado en Program.cs
    public AdjuntosControlador(ServicioAdjuntos servicioAdjuntos, ServicioIncidencias servicioIncidencias,
        ServicioComentarios servicioComentarios, IWebHostEnvironment entorno)
    {
        this.servicioAdjuntos = servicioAdjuntos;
        this.servicioIncidencias = servicioIncidencias;
        this.servicioComentarios = servicioComentarios;
        this.entorno = entorno;
    }

    // Lista los adjuntos de una incidencia y de sus comentarios. Recibe el codigo de la incidencia. Devuelve la lista, 404 o 403
    [HttpGet]
    public IActionResult Listar(int codigo)
    {
        IActionResult? problema = ComprobarIncidencia(codigo);
        if (problema != null)
        {
            return problema;
        }
        return Ok(servicioAdjuntos.ListarAdjuntos(codigo));
    }

    // Sube archivos a una incidencia o a un comentario propio. Recibe el codigo, los archivos y el comentario (opcional). Devuelve 200, 400 si algun archivo no vale, 403 o 404
    [HttpPost]
    public IActionResult Subir(int codigo, [FromForm] List<IFormFile> archivos, [FromForm] int? codigoComentario)
    {
        IActionResult? problema = ComprobarIncidencia(codigo);
        if (problema != null)
        {
            return problema;
        }

        int codigoUsuario = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        // A un comentario solo le puede adjuntar archivos su autor
        if (codigoComentario != null)
        {
            int? codigoAutor = servicioComentarios.ObtenerAutor(codigo, codigoComentario.Value);
            if (codigoAutor == null)
            {
                return NotFound("El comentario no existe");
            }
            if (codigoAutor != codigoUsuario)
            {
                return Forbid();
            }
        }

        // Se comprueban todos los archivos antes de guardar ninguno
        if (archivos.Count == 0)
        {
            return BadRequest("No se ha elegido ningun archivo");
        }
        if (archivos.Count > MaximoArchivos)
        {
            return BadRequest("Como maximo se pueden adjuntar " + MaximoArchivos + " archivos a la vez");
        }
        foreach (IFormFile archivo in archivos)
        {
            string extension = Path.GetExtension(archivo.FileName).ToLower();
            if (!extensionesPermitidas.Contains(extension))
            {
                return BadRequest("El archivo " + archivo.FileName + " no es de un tipo permitido (imagenes, PDF, Word o Excel)");
            }
            if (archivo.Length > TamanoMaximo)
            {
                return BadRequest("El archivo " + archivo.FileName + " ocupa mas de 5 MB");
            }
        }

        // Cada archivo se guarda con un nombre nuevo y unico (igual que los logos) y se apunta en la base de datos
        string carpeta = Path.Combine(entorno.WebRootPath, "adjuntos");
        Directory.CreateDirectory(carpeta);
        foreach (IFormFile archivo in archivos)
        {
            string nombreArchivo = Guid.NewGuid() + Path.GetExtension(archivo.FileName).ToLower();
            using (FileStream destino = new FileStream(Path.Combine(carpeta, nombreArchivo), FileMode.Create))
            {
                archivo.CopyTo(destino);
            }
            servicioAdjuntos.CrearAdjunto(codigo, codigoComentario, codigoUsuario, Path.GetFileName(archivo.FileName), nombreArchivo, archivo.Length);
        }
        return Ok();
    }

    // Quita un adjunto (solo quien lo subio). Recibe el codigo de la incidencia y el del adjunto. Devuelve 200, 403 o 404
    [HttpDelete("{codigoAdjunto}")]
    public IActionResult Borrar(int codigo, int codigoAdjunto)
    {
        Adjunto? adjunto = servicioAdjuntos.ObtenerAdjunto(codigoAdjunto);
        if (adjunto == null || adjunto.CodigoIncidencia != codigo)
        {
            return NotFound("El archivo no existe");
        }

        int codigoUsuario = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        if (adjunto.CodigoUsuario != codigoUsuario)
        {
            return Forbid();
        }

        servicioAdjuntos.BorrarAdjunto(codigoAdjunto);
        return Ok();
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
