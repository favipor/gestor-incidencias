namespace Api.Modelos;

// Una incidencia para mostrar en el listado (con los nombres en vez de los codigos)
public class Incidencia
{
    public int CodigoIncidencia { get; set; }
    public string Titulo { get; set; } = "";
    public string Estado { get; set; } = "";
    public bool Prioridad { get; set; }
    public int CodigoCliente { get; set; }
    public string NombreCliente { get; set; } = "";
    public string NombreCreador { get; set; } = "";
    public int? CodigoUsuarioAsignado { get; set; }
    public string? NombreAsignado { get; set; }
    public int? CodigoProyecto { get; set; }
    public string? NombreProyecto { get; set; }
    public string? LogoProyecto { get; set; }
    public DateTime FechaCreacion { get; set; }
    public DateTime? FechaResolucion { get; set; }
}
