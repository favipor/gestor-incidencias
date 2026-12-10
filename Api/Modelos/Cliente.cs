namespace Api.Modelos;

// Un cliente (empresa) con sus datos de contacto. Se usa para leer y para crear clientes
public class Cliente
{
    public int CodigoCliente { get; set; }
    public string Nombre { get; set; } = "";
    public string? Cif { get; set; }
    public string? Email { get; set; }
    public string? Telefono { get; set; }
}
