namespace Api.Modelos;

// Datos que llegan del formulario al crear o editar una incidencia
public class DatosIncidencia
{
    public string Titulo { get; set; } = "";
    public string? Descripcion { get; set; }
    public int? CodigoCliente { get; set; }
    public int? CodigoUsuarioAsignado { get; set; }
    public int? CodigoProyecto { get; set; }
    public bool Prioridad { get; set; }
}
