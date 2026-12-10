namespace Api.Modelos;

// Un archivo adjunto de una incidencia o de uno de sus comentarios
public class Adjunto
{
    public int CodigoAdjunto { get; set; }
    public int CodigoIncidencia { get; set; }
    public int? CodigoComentario { get; set; }
    public int CodigoUsuario { get; set; }
    public string NombreOriginal { get; set; } = "";
    public string NombreArchivo { get; set; } = "";
    public int Tamano { get; set; }
    public DateTime Fecha { get; set; }
}
