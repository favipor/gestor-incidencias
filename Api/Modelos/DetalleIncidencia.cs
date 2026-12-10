namespace Api.Modelos;

// Una incidencia con todos sus datos para la ficha (los codigos para editar y los nombres para mostrar)
public class DetalleIncidencia
{
    public int CodigoIncidencia { get; set; }
    public string Titulo { get; set; } = "";
    public string? Descripcion { get; set; }
    public string Estado { get; set; } = "";
    public bool Prioridad { get; set; }
    public int CodigoCliente { get; set; }
    public string NombreCliente { get; set; } = "";
    public int CodigoUsuarioCreador { get; set; }
    public string NombreCreador { get; set; } = "";
    public int? CodigoUsuarioAsignado { get; set; }
    public string? NombreAsignado { get; set; }
    public int? CodigoProyecto { get; set; }
    public string? NombreProyecto { get; set; }
    public string? LogoProyecto { get; set; }
    public DateTime FechaCreacion { get; set; }
    public DateTime? FechaModificacion { get; set; }
    public DateTime? FechaResolucion { get; set; }
}
