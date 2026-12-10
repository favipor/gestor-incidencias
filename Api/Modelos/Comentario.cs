namespace Api.Modelos;

// Un comentario de una incidencia para mostrar en la ficha (con el nombre y el rol de quien lo escribio)
public class Comentario
{
    public int CodigoComentario { get; set; }
    public int CodigoUsuario { get; set; }
    public string Texto { get; set; } = "";
    public string NombreUsuario { get; set; } = "";
    public string RolUsuario { get; set; } = "";
    public DateTime Fecha { get; set; }
    public DateTime? FechaEdicion { get; set; }
}
