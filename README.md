# Gestor de Incidencias

Proyecto final del ciclo de Desarrollo de Aplicaciones Web (2º DAW).

Es una aplicación web para que una empresa de soporte informático lleve el control de las incidencias de sus clientes. El cliente da de alta sus problemas (un programa que falla, un ordenador que no arranca...) y ve cómo van, y los técnicos de la empresa se las reparten, las comentan y las van cerrando.

La idea sale de la aplicación tipo JIRA que se usaba en la empresa de prácticas, pero hecha desde cero y mucho más sencilla.

## Qué se puede hacer

- Iniciar sesión con tres roles: **administrador**, **técnico** y **cliente**.
- Crear, ver, editar, borrar y cambiar el estado de las incidencias (POR HACER, EN CURSO y HECHO).
- Verlas en forma de lista o de tablero, con buscador y filtros por proyecto, estado, prioridad, asignado y cliente.
- Escribir comentarios en cada incidencia y adjuntar archivos (imágenes, PDF, Word o Excel).
- Gestionar proyectos con su logo y los clientes de cada proyecto.
- Gestionar usuarios (solo el administrador).
- Modo oscuro y opciones de accesibilidad (tamaño de letra, alto contraste y subrayar enlaces).

Un cliente solo ve las incidencias de su empresa. Esto lo comprueba la API, no solo la web.

## Tecnologías

| Parte | Tecnología |
|---|---|
| Base de datos | SQL Server |
| API | .NET 10 (C#) con SqlClient, JWT y BCrypt |
| Web | React con Vite y React Router |
| Despliegue | Docker, docker compose y nginx |

## Carpetas

```
BaseDatos/            Scripts SQL (se ejecutan en orden, del 01 al 12)
Api/                  API en .NET
Web/                  Aplicación web en React
docker-compose.yml    Contenedores para el despliegue
.env                  Contraseñas y claves que usa docker compose
USUARIOS.txt          Usuarios de prueba
```

## Cómo arrancarlo con Docker (la forma más fácil)

Solo hace falta tener instalado **Docker Desktop** (en Windows necesita WSL 2).

1. Descargar o clonar el repositorio.
2. Abrir una terminal en la carpeta del proyecto y ejecutar:

   ```
   docker compose up -d --build web
   ```

3. Esperar un par de minutos la primera vez (descarga las imágenes, compila la API y la web y crea la base de datos con los scripts).
4. Abrir en el navegador **http://localhost:8080**

El archivo `.env` ya viene incluido para poder probarlo sin configurar nada.

> Se pone `web` al final para que arranque todo menos el túnel de ngrok, que es el que uso yo para publicar la aplicación en internet desde mi portátil. Para probarla en local no hace falta.

Para pararlo: `docker compose stop`. Para borrarlo todo, también la base de datos: `docker compose down -v`.

## Cómo arrancarlo sin Docker

Hace falta SQL Server (LocalDB o Express) con SQL Server Management Studio, el SDK de .NET 10 y Node.js.

1. **Base de datos:** en SQL Server Management Studio, conectarse a `(localdb)\MSSQLLocalDB` y ejecutar los scripts de `BaseDatos` en orden, del 01 al 11. El 12 es opcional: mete los mismos datos que tiene el despliegue.
2. **API:** en una terminal dentro de `Api`, ejecutar `dotnet run`. Queda en http://localhost:5250 y Swagger en http://localhost:5250/swagger
3. **Web:** en otra terminal dentro de `Web`, ejecutar `npm install` (solo la primera vez) y después `npm run dev`. Queda en http://localhost:5173

## Usuarios de prueba

Todos tienen la contraseña **123f321**.

| Rol | Email |
|---|---|
| Administrador | fernandoavipo@gmail.com |
| Técnico | laura.sanchez@infosoporte.es |
| Cliente | raul@asesoriamartinez.es |

El resto de usuarios están en `USUARIOS.txt`.

## Autor

Fernando Ávila Portillo - 2º Desarrollo de Aplicaciones Web (DAW), curso 2026.
