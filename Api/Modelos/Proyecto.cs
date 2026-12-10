namespace Api.Modelos;

// Un proyecto con su logo (Logo es el nombre del archivo guardado en wwwroot/logos)
public class Proyecto
{
    public int CodigoProyecto { get; set; }
    public string Nombre { get; set; } = "";
    public string? Descripcion { get; set; }
    public string? Logo { get; set; }
    public DateTime FechaCreacion { get; set; }
    public int NumeroIncidencias { get; set; }
}
