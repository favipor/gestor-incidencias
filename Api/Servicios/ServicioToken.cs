using System.Security.Claims;
using System.Text;
using Api.Modelos;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace Api.Servicios;

// Servicio que crea los tokens JWT que se dan al iniciar sesion
public class ServicioToken
{
    private readonly IConfiguration configuracion;

    // Guarda la configuracion para leer los datos del JWT de appsettings.json. Recibe la configuracion de la API
    public ServicioToken(IConfiguration configuracion)
    {
        this.configuracion = configuracion;
    }

    // Crea un token firmado con los datos del usuario. Recibe el usuario. Devuelve el token como texto
    public string GenerarToken(Usuario usuario)
    {
        // Datos del usuario que van dentro del token (se llaman claims)
        List<Claim> datos = new List<Claim>
        {
            new Claim(ClaimTypes.NameIdentifier, usuario.CodigoUsuario.ToString()),
            new Claim(ClaimTypes.Name, usuario.Nombre),
            new Claim(ClaimTypes.Role, usuario.Rol)
        };
        if (usuario.CodigoCliente != null)
        {
            datos.Add(new Claim("codigoCliente", usuario.CodigoCliente.Value.ToString()));
        }

        // La clave secreta con la que se firma el token (solo la conoce la API)
        SymmetricSecurityKey clave = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(configuracion["Jwt:Clave"]!));

        SecurityTokenDescriptor descripcion = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(datos),
            Issuer = configuracion["Jwt:Emisor"],
            Audience = configuracion["Jwt:Audiencia"],
            Expires = DateTime.UtcNow.AddHours(configuracion.GetValue<int>("Jwt:HorasValidez")),
            SigningCredentials = new SigningCredentials(clave, SecurityAlgorithms.HmacSha256)
        };

        return new JsonWebTokenHandler().CreateToken(descripcion);
    }
}
