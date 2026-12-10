using System.Text;
using Api.Servicios;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;

// Crea el constructor de la API
var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
// Genera la descripcion de las rutas de la API (la usara Swagger) y anade el boton Authorize para el token
builder.Services.AddOpenApi(opciones => opciones.AddDocumentTransformer((documento, contexto, cancelacion) =>
{
    documento.Components ??= new OpenApiComponents();
    documento.Components.SecuritySchemes = new Dictionary<string, IOpenApiSecurityScheme>
    {
        ["Bearer"] = new OpenApiSecurityScheme { Type = SecuritySchemeType.Http, Scheme = "bearer", BearerFormat = "JWT" }
    };
    documento.Security = [new OpenApiSecurityRequirement { [new OpenApiSecuritySchemeReference("Bearer", documento)] = [] }];
    return Task.CompletedTask;
}));

// Activa los controladores (donde se escriben las rutas de la API)
builder.Services.AddControllers();

// Registra los servicios para que .NET se los de a los controladores que los pidan
builder.Services.AddScoped<ServicioUsuarios>();
builder.Services.AddScoped<ServicioToken>();
builder.Services.AddScoped<ServicioIncidencias>();
builder.Services.AddScoped<ServicioClientes>();
builder.Services.AddScoped<ServicioProyectos>();
builder.Services.AddScoped<ServicioComentarios>();
builder.Services.AddScoped<ServicioAdjuntos>();

// Permite que la web de React (http://localhost:5173) llame a la API (CORS)
builder.Services.AddCors(opciones => opciones.AddPolicy("PermitirWeb", politica =>
    politica.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod()));

// Comprueba en cada peticion que el token JWT es valido (firmado por nosotros y sin caducar)
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(opciones =>
{
    opciones.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidIssuer = builder.Configuration["Jwt:Emisor"],
        ValidateAudience = true,
        ValidAudience = builder.Configuration["Jwt:Audiencia"],
        ValidateLifetime = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Clave"]!))
    };
});
builder.Services.AddAuthorization();

// Construye la API con lo anterior
var app = builder.Build();

// Configure the HTTP request pipeline.
// Solo en desarrollo, publica la descripcion de la API y la pagina de Swagger
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();

    // Pagina de Swagger para probar la API (se abre en /swagger)
    app.UseSwaggerUI(opciones => opciones.SwaggerEndpoint("/openapi/v1.json", "Api"));
}

// Redirige de http a https
app.UseHttpsRedirection();

// Deja ver los archivos de la carpeta wwwroot (los logos de los proyectos, por ejemplo /logos/archivo.png)
app.UseStaticFiles();

// Aplica el permiso de CORS para la web de React
app.UseCors("PermitirWeb");

// Lee el token de la peticion (quien eres) y comprueba si tienes permiso (que puedes hacer)
app.UseAuthentication();
app.UseAuthorization();

// Conecta las rutas de los controladores para que respondan
app.MapControllers();

// Arranca la API y la deja esperando peticiones
app.Run();
