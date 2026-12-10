/*
=============================================================
  Proyecto: Gestor de Incidencias (TFG - 2 DAW)
  Script:   12_copiar_datos_actuales.sql
  Descripcion:
    Borra los datos de prueba de los scripts anteriores y mete
    los datos actuales de la aplicacion (clientes, usuarios,
    proyectos, incidencias y comentarios).
  Como usarlo:
    Ejecutar despues de 11_crear_tabla_adjuntos.sql. En Docker
    lo ejecuta solo el contenedor iniciar-bd.
=============================================================
*/

USE Incidencias;
GO

-- -----------------------------------------------------------
-- 1. Borrar los datos que hubiera (en orden, por las relaciones)
-- -----------------------------------------------------------
DELETE FROM Adjuntos;
DELETE FROM Comentarios;
DELETE FROM Incidencias;
DELETE FROM ProyectosClientes;
DELETE FROM Usuarios;
DELETE FROM Proyectos;
DELETE FROM Clientes;
GO


-- -----------------------------------------------------------
-- 2. Clientes
-- -----------------------------------------------------------
SET IDENTITY_INSERT Clientes ON;
INSERT INTO Clientes (CodigoCliente, Nombre, Cif, Email, Telefono, FechaAlta) VALUES (1, N'Talleres Lopez SL', N'B12345678', N'info@tallereslopez.es', N'954112233', N'2026-06-05T10:00:00');
INSERT INTO Clientes (CodigoCliente, Nombre, Cif, Email, Telefono, FechaAlta) VALUES (2, N'Frutas Garcia SA', N'A23456789', N'pedidos@frutasgarcia.es', N'955223344', N'2026-06-10T11:30:00');
INSERT INTO Clientes (CodigoCliente, Nombre, Cif, Email, Telefono, FechaAlta) VALUES (3, N'Clinica Dental Sonrisa', N'B34567890', N'recepcion@clinicasonrisa.es', N'954334455', N'2026-06-18T09:15:00');
INSERT INTO Clientes (CodigoCliente, Nombre, Cif, Email, Telefono, FechaAlta) VALUES (4, N'Asesoria Martinez y Asociados', N'B45678901', N'contacto@asesoriamartinez.es', N'955445566', N'2026-06-25T12:00:00');
INSERT INTO Clientes (CodigoCliente, Nombre, Cif, Email, Telefono, FechaAlta) VALUES (5, N'Construcciones Ruiz SL', N'B56789012', N'oficina@construccionesruiz.es', N'954556677', N'2026-07-01T08:45:00');
INSERT INTO Clientes (CodigoCliente, Nombre, Cif, Email, Telefono, FechaAlta) VALUES (6, N'Claqueta', N'A21731765', N'contacto@claqueta.com', N'608124587', N'2026-11-20T10:48:32.127');
SET IDENTITY_INSERT Clientes OFF;
GO

-- -----------------------------------------------------------
-- 3. Usuarios
-- -----------------------------------------------------------
SET IDENTITY_INSERT Usuarios ON;
INSERT INTO Usuarios (CodigoUsuario, Nombre, Apellidos, Email, Contrasena, Rol, CodigoCliente, FechaAlta) VALUES (1, N'Fernando', N'Avila Portillo', N'fernandoavipo@gmail.com', N'$2a$11$AKvXGY8zaUVOahrd1ALT3eB2NanjLxGokd8DIHFKeimGYDWczYWga', N'ADMINISTRADOR', NULL, N'2026-06-01T09:00:00');
INSERT INTO Usuarios (CodigoUsuario, Nombre, Apellidos, Email, Contrasena, Rol, CodigoCliente, FechaAlta) VALUES (2, N'Laura', N'Sanchez Gil', N'laura.sanchez@infosoporte.es', N'$2a$11$qbXs.vHe7VtLi6G.wAG4Gucu.kd1KO0B2psqc6sfz1PTjgtD9qIGG', N'TECNICO', NULL, N'2026-06-02T09:00:00');
INSERT INTO Usuarios (CodigoUsuario, Nombre, Apellidos, Email, Contrasena, Rol, CodigoCliente, FechaAlta) VALUES (3, N'Javier', N'Moreno Diaz', N'javier.moreno@infosoporte.es', N'$2a$11$xzGe65uJMuPfZenJdYY4LuU0t5YB7/bjDh0RlUHYVlmcTPLndOC4u', N'TECNICO', NULL, N'2026-06-02T09:30:00');
INSERT INTO Usuarios (CodigoUsuario, Nombre, Apellidos, Email, Contrasena, Rol, CodigoCliente, FechaAlta) VALUES (4, N'Lucia', N'Romero Navarro', N'lucia.romero@infosoporte.es', N'$2a$11$T72NIpSl76JI199uhVNh5OUP.oESOnR6Ue0Fk5eprIxyrkt4CV9BG', N'TECNICO', NULL, N'2026-06-03T10:00:00');
INSERT INTO Usuarios (CodigoUsuario, Nombre, Apellidos, Email, Contrasena, Rol, CodigoCliente, FechaAlta) VALUES (5, N'Daniel', N'Torres Molina', N'daniel.torres@infosoporte.es', N'$2a$11$OS6nnKyqAq2dwOh8l3PZj.df0YQIia4IboOtdjhUGXA/nNjNds5X.', N'TECNICO', NULL, N'2026-06-03T10:30:00');
INSERT INTO Usuarios (CodigoUsuario, Nombre, Apellidos, Email, Contrasena, Rol, CodigoCliente, FechaAlta) VALUES (6, N'Pedro', N'Lopez Ramos', N'pedro@tallereslopez.es', N'$2a$11$RAntqGAb/joXQXBBzEVBduw19rdI.FYNKwmYRuXwdvas5.w5hQ1ge', N'CLIENTE', 1, N'2026-06-05T10:15:00');
INSERT INTO Usuarios (CodigoUsuario, Nombre, Apellidos, Email, Contrasena, Rol, CodigoCliente, FechaAlta) VALUES (7, N'Marta', N'Garcia Vidal', N'marta@frutasgarcia.es', N'$2a$11$cal2umOczx6QFaZ1BrzBcOfYySmT3SYEh3Dsxc678GdEIHp.3DgO2', N'CLIENTE', 2, N'2026-06-10T11:45:00');
INSERT INTO Usuarios (CodigoUsuario, Nombre, Apellidos, Email, Contrasena, Rol, CodigoCliente, FechaAlta) VALUES (8, N'Carmen', N'Ortega Blanco', N'carmen@clinicasonrisa.es', N'$2a$11$/7LW.VdGPUWqGnDeTHOeh.66NVImeexNC0WqKgwxoy3CQNPY.LNgi', N'CLIENTE', 3, N'2026-06-18T09:30:00');
INSERT INTO Usuarios (CodigoUsuario, Nombre, Apellidos, Email, Contrasena, Rol, CodigoCliente, FechaAlta) VALUES (9, N'Raul', N'Martinez Serrano', N'raul@asesoriamartinez.es', N'$2a$11$sZflBBS2VaRfmSqRHxSX7e7wFCfu3CLAkzEtLW1SHn9g8DkqYeVL.', N'CLIENTE', 4, N'2026-06-25T12:15:00');
INSERT INTO Usuarios (CodigoUsuario, Nombre, Apellidos, Email, Contrasena, Rol, CodigoCliente, FechaAlta) VALUES (10, N'Elena', N'Ruiz Castro', N'elena@construccionesruiz.es', N'$2a$11$.hbW8gd986xOpISBR2Nn7u4KKt2l3pbHzxKvzvKGfd0/OPOe0x4TS', N'CLIENTE', 5, N'2026-07-01T09:00:00');
INSERT INTO Usuarios (CodigoUsuario, Nombre, Apellidos, Email, Contrasena, Rol, CodigoCliente, FechaAlta) VALUES (11, N'Sergio', N'Lopez Prieto', N'sergio@tallereslopez.es', N'$2a$11$TvXl9jdr3FQTS2za8.wnPORI3x5FbMt2POlJPvnZV72UOndsRFLxe', N'CLIENTE', 1, N'2026-07-15T08:30:00');
SET IDENTITY_INSERT Usuarios OFF;
GO

-- -----------------------------------------------------------
-- 4. Proyectos
-- -----------------------------------------------------------
SET IDENTITY_INSERT Proyectos ON;
INSERT INTO Proyectos (CodigoProyecto, Nombre, Descripcion, Logo, FechaCreacion) VALUES (1, N'Equipos y hardware', N'Ordenadores, portatiles, impresoras, monitores y perifericos.', N'77e6fd4f-7c82-4f63-82f3-65a82efebb48.png', N'2026-07-01T09:00:00');
INSERT INTO Proyectos (CodigoProyecto, Nombre, Descripcion, Logo, FechaCreacion) VALUES (2, N'Redes y comunicaciones', N'Red, wifi, VPN, correo, centralita y carpetas compartidas.', NULL, N'2026-07-01T09:05:00');
INSERT INTO Proyectos (CodigoProyecto, Nombre, Descripcion, Logo, FechaCreacion) VALUES (3, N'Programas y aplicaciones', N'Instalacion, errores y actualizaciones de programas.', NULL, N'2026-07-01T09:10:00');
INSERT INTO Proyectos (CodigoProyecto, Nombre, Descripcion, Logo, FechaCreacion) VALUES (5, N'Claqueta', N'Creación de una página web de cine.', N'bbef05c2-c16b-4db2-83fb-5ba6f7cea678.png', N'2026-11-20T10:13:22.930');
SET IDENTITY_INSERT Proyectos OFF;
GO

-- -----------------------------------------------------------
-- 5. ProyectosClientes
-- -----------------------------------------------------------
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (1, 1);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (1, 2);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (1, 4);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (1, 5);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (2, 1);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (2, 2);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (2, 3);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (2, 4);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (2, 5);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (3, 1);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (3, 2);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (3, 3);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (3, 4);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (3, 5);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (5, 3);
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente) VALUES (5, 6);
GO

-- -----------------------------------------------------------
-- 6. Incidencias
-- -----------------------------------------------------------
SET IDENTITY_INSERT Incidencias ON;
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (1, N'No funciona la impresora de la oficina', N'La impresora de la oficina no imprime y muestra un error de papel atascado, pero no hay papel dentro.', N'HECHO', 1, 6, 2, N'2026-07-03T09:15:00', N'2026-07-04T12:30:00', N'2026-07-04T12:30:00', 1, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (2, N'Error al abrir el programa de facturacion', N'Al abrir el programa de facturacion sale un mensaje de error y se cierra solo.', N'HECHO', 2, 7, 3, N'2026-07-10T10:00:00', N'2026-07-11T16:45:00', N'2026-07-11T16:45:00', 3, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (3, N'Cambiar la clave del correo de recepcion', N'Llaman por telefono para pedir que se cambie la clave del correo de recepcion porque creen que alguien la sabe.', N'HECHO', 3, 2, 2, N'2026-07-22T11:00:00', N'2026-07-22T13:10:00', N'2026-07-22T13:10:00', 2, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (4, N'El ordenador va muy lento', N'El ordenador del despacho principal tarda mucho en encender y los programas van muy lentos.', N'HECHO', 4, 9, 4, N'2026-08-05T09:40:00', N'2026-08-07T10:20:00', N'2026-08-07T10:20:00', 1, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (5, N'Instalar antivirus en portatil nuevo', N'Han comprado un portatil nuevo para la obra y necesitan que se le instale el antivirus.', N'HECHO', 5, 10, 5, N'2026-08-19T08:30:00', N'2026-08-20T13:00:00', N'2026-08-20T13:00:00', 1, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (6, N'No se puede acceder a la carpeta compartida', N'Desde el ordenador del almacen no se puede entrar en la carpeta compartida de la red.', N'POR HACER', 1, 11, 3, N'2026-09-02T10:10:00', N'2026-12-02T09:23:17.217', NULL, 2, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (7, N'Configurar la nueva centralita', N'El cliente ha cambiado de centralita de telefono y hay que configurarla. La crea el tecnico despues de hablar con ellos.', N'POR HACER', 2, 3, 3, N'2026-09-08T12:00:00', N'2026-12-02T09:23:15.710', NULL, 2, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (8, N'La agenda de citas no guarda los cambios', N'Cuando se cambia la hora de una cita en la agenda y se guarda, al volver a entrar sigue la hora antigua.', N'POR HACER', 3, 8, 4, N'2026-09-15T16:20:00', N'2026-12-02T09:23:14.820', NULL, 3, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (9, N'Las copias de seguridad fallan por la noche', N'Llegan avisos de que la copia de seguridad de la noche no se ha terminado bien.', N'HECHO', 4, 9, 2, N'2026-09-21T08:50:00', N'2026-12-02T09:23:09.133', N'2026-12-02T09:23:09.133', 3, 1);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (10, N'Dar de alta a un trabajador nuevo', N'Entra un trabajador nuevo en la oficina y necesita usuario, correo y acceso a las carpetas.', N'HECHO', 5, 1, 5, N'2026-09-29T09:00:00', N'2026-12-02T09:23:12.077', N'2026-12-02T09:23:12.077', 2, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (11, N'El wifi del taller se corta', N'El wifi del taller se corta varias veces al dia, sobre todo por la tarde.', N'HECHO', 1, 6, 4, N'2026-10-06T17:30:00', N'2026-12-02T09:23:11.603', N'2026-12-02T09:23:11.603', 2, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (12, N'Actualizar el programa de radiografias', N'Hay una version nueva del programa de radiografias y hay que instalarla en los dos gabinetes.', N'POR HACER', 3, 4, 4, N'2026-10-12T09:20:00', N'2026-12-02T09:23:10.663', NULL, 3, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (13, N'No llegan los correos de pedidos', N'Desde ayer no llegan los correos con los pedidos de los clientes a la cuenta de pedidos.', N'EN CURSO', 2, 7, NULL, N'2026-10-15T08:15:00', N'2026-12-02T09:23:18.330', NULL, 2, 1);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (14, N'Pedir presupuesto para dos monitores', N'Quieren comprar dos monitores mas grandes para los puestos de contabilidad.', N'POR HACER', 4, 9, NULL, N'2026-10-18T12:40:00', NULL, NULL, 1, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (15, N'La pantalla del portatil parpadea', N'La pantalla del portatil de la jefa de obra parpadea y a veces se queda en negro.', N'POR HACER', 5, 10, 5, N'2026-10-20T10:05:00', NULL, NULL, 1, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (16, N'Error al imprimir facturas en PDF', N'Al intentar guardar una factura en PDF el programa se queda pensando y no hace nada.', N'EN CURSO', 1, 11, NULL, N'2026-10-21T13:25:00', N'2026-12-02T09:23:24.480', NULL, 3, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (17, N'Instalar programa en el ordenador de recepcion', N'Necesitan que se instale el programa de citas en el ordenador nuevo de recepcion.', N'EN CURSO', 3, 8, 2, N'2026-10-23T09:50:00', N'2026-12-02T09:23:20.367', NULL, 3, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (18, N'Revisar el raton y el teclado del mostrador', N'Avisan por telefono de que el raton y el teclado del mostrador fallan a ratos.', N'EN CURSO', 2, 2, NULL, N'2026-10-24T11:10:00', N'2026-12-02T09:23:20.160', NULL, 1, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (19, N'No se puede conectar a la VPN desde casa', N'Un trabajador no se puede conectar a la VPN desde su casa, le sale un error de usuario.', N'HECHO', 4, 9, NULL, N'2026-10-26T18:00:00', N'2026-12-02T08:53:00.590', N'2026-12-02T08:53:00.590', 2, 1);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (20, N'La pagina web de la empresa no carga', N'Al entrar en la pagina web de la empresa se queda en blanco.', N'HECHO', 5, 10, 1, N'2026-10-27T08:35:00', N'2026-11-20T10:03:44.117', N'2026-11-20T10:03:44.117', 3, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (21, N'Crear app', N'Necesario realizar la app', N'EN CURSO', 4, 1, 5, N'2026-11-19T11:43:28.270', N'2026-12-02T09:23:19.390', NULL, NULL, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (22, N'La web se ha caido', N'La web no responde, sale un mensaje de error.', N'EN CURSO', 6, 1, 1, N'2026-11-20T10:56:55.513', N'2026-12-02T09:23:18.773', NULL, 5, 0);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (23, N'Error de subida a Github', N'Error de subida a Github', N'POR HACER', 6, 1, 1, N'2026-12-02T10:11:01.940', NULL, NULL, 5, 1);
INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto, Prioridad) VALUES (24, N'Una película vuelve a aparecer en «Pendientes» después de marcarla como vista', N'Al marcar una película como vista desde la lista «Pendientes» de Claqueta, la aplicación muestra el mensaje «Película marcada como vista» y retira la película de la lista. El cambio parece guardarse correctamente, pero, al recargar la página o volver a entrar en la aplicación, la película aparece de nuevo en «Pendientes». Si en ese momento se abre su ficha, el botón vuelve a mostrar «Marcar como vista».

En mi caso me ha pasado con Interstellar y La llegada. La primera vez me di cuenta al volver a abrir la aplicación al día siguiente. Después hice otra prueba y vi que bastaba con recargar la página justo después de marcar una película. El fallo también se reproduce si se cierra la pestaña y se vuelve a abrir con la misma cuenta.

Lo que más confunde es que la aplicación da el cambio por guardado y la película desaparece inmediatamente de la lista. Hasta que vuelves a entrar, no hay ninguna señal de que se haya perdido el cambio.
Pasos para reproducirlo
1. Iniciar sesión en Claqueta.
2. Buscar Interstellar y añadirla a la lista «Pendientes».
3. Ir a Mis listas → Pendientes y pulsar Marcar como vista en la tarjeta de la película.
4. Comprobar que aparece el mensaje de confirmación y que la película desaparece de la lista.
5. Recargar la página con Ctrl + R.
6. Comprobar que Interstellar vuelve a aparecer en «Pendientes».
7. Abrir la ficha de la película y comprobar que el botón vuelve a mostrar Marcar como vista.
Resultado esperado
Al marcar una película como vista desde «Pendientes», el cambio debe mantenerse al recargar la página y al volver a iniciar sesión. La película debe aparecer en «Vistas» y su ficha debe mostrar el mismo estado que la lista.
Resultado actual
El cambio solo se refleja hasta que se recarga la página. Después, la película vuelve a «Pendientes» y no figura en «Vistas», aunque la aplicación haya mostrado el mensaje de confirmación.
Alcance e impacto
Lo he reproducido tres veces seguidas en Chrome para Windows 11. En una prueba adicional, marqué Interstellar como vista directamente desde su ficha y, al recargar, el cambio sí se mantuvo. Por ahora, el fallo se reproduce al usar el botón de la lista «Pendientes».

Esto hace que el historial de películas vistas quede incompleto y que el usuario tenga que volver a marcar películas que ya había registrado. Como solución temporal, se puede marcar la película como vista desde su ficha.', N'POR HACER', 3, 1, 1, N'2026-12-02T12:32:21.260', N'2026-12-02T12:36:19.520', NULL, 5, 1);
SET IDENTITY_INSERT Incidencias OFF;
GO

-- -----------------------------------------------------------
-- 7. Comentarios
-- -----------------------------------------------------------
SET IDENTITY_INSERT Comentarios ON;
INSERT INTO Comentarios (CodigoComentario, CodigoIncidencia, CodigoUsuario, Texto, Fecha, FechaEdicion) VALUES (1, 1, 2, N'Se ha cambiado el cartucho de tinta y se ha reiniciado la impresora.', N'2026-07-02T10:15:00', NULL);
INSERT INTO Comentarios (CodigoComentario, CodigoIncidencia, CodigoUsuario, Texto, Fecha, FechaEdicion) VALUES (2, 1, 6, N'Ya imprime bien, muchas gracias.', N'2026-07-02T11:30:00', NULL);
INSERT INTO Comentarios (CodigoComentario, CodigoIncidencia, CodigoUsuario, Texto, Fecha, FechaEdicion) VALUES (3, 6, 3, N'Parece un problema de permisos. Se va a revisar en el servidor.', N'2026-07-10T09:00:00', NULL);
INSERT INTO Comentarios (CodigoComentario, CodigoIncidencia, CodigoUsuario, Texto, Fecha, FechaEdicion) VALUES (4, 6, 6, N'De acuerdo, mientras tanto trabajamos desde el escritorio.', N'2026-07-10T09:45:00', NULL);
INSERT INTO Comentarios (CodigoComentario, CodigoIncidencia, CodigoUsuario, Texto, Fecha, FechaEdicion) VALUES (5, 8, 8, N'Sigue pasando con las citas de la tarde.', N'2026-07-12T16:20:00', NULL);
INSERT INTO Comentarios (CodigoComentario, CodigoIncidencia, CodigoUsuario, Texto, Fecha, FechaEdicion) VALUES (6, 8, 1, N'Se ha pasado a Lucia para que lo mire con el proveedor del programa.', N'2026-07-12T17:00:00', NULL);
INSERT INTO Comentarios (CodigoComentario, CodigoIncidencia, CodigoUsuario, Texto, Fecha, FechaEdicion) VALUES (7, 19, 1, N'Comentario', N'2026-12-02T09:25:34.623', NULL);
INSERT INTO Comentarios (CodigoComentario, CodigoIncidencia, CodigoUsuario, Texto, Fecha, FechaEdicion) VALUES (8, 19, 1, N'Comentario2', N'2026-12-02T09:25:43.893', NULL);
INSERT INTO Comentarios (CodigoComentario, CodigoIncidencia, CodigoUsuario, Texto, Fecha, FechaEdicion) VALUES (9, 23, 1, N'Error fatal', N'2026-12-02T11:18:15.133', N'2026-12-02T11:18:20.613');
INSERT INTO Comentarios (CodigoComentario, CodigoIncidencia, CodigoUsuario, Texto, Fecha, FechaEdicion) VALUES (10, 23, 1, N'Al intentar subir el archivo informe.pdf desde la web de GitHub, aparece el mensaje «Something went wrong» al pulsar Commit changes. Tras recargar la página, el archivo sigue sin aparecer en la rama main.

Pasos para reproducirlo
1. Abrir el repositorio y seleccionar la rama main.
2. Pulsar Add file → Upload files y seleccionar informe.pdf.
3. Escribir un mensaje de commit y pulsar Commit changes.
Resultado esperado: El archivo se guarda y aparece en la rama main.

Resultado actual: GitHub muestra un error y el archivo no se guarda. El fallo se ha repetido en dos intentos.', N'2026-12-02T11:59:38.480', NULL);
INSERT INTO Comentarios (CodigoComentario, CodigoIncidencia, CodigoUsuario, Texto, Fecha, FechaEdicion) VALUES (11, 24, 1, N'Al marcar una película como vista desde «Pendientes», el cambio debe mantenerse al recargar la página y al volver a iniciar sesión. La película debe aparecer en «Vistas» y su ficha debe mostrar el mismo estado que la lista.
Resultado actual
El cambio solo se refleja hasta que se recarga la página. Después, la película vuelve a «Pendientes» y no figura en «Vistas», aunque la aplicación haya mostrado el mensaje de confirmación.
Alcance e impacto
Lo he reproducido tres veces seguidas en Chrome para Windows 11. En una prueba adicional, marqué Interstellar como vista directamente desde su ficha y, al recargar, el cambio sí se mantuvo. Por ahora, el fallo se reproduce al usar el botón de la lista «Pendientes».

Esto hace que el historial de películas vistas quede incompleto y que el usuario tenga que volver a marcar películas que ya había registrado. Como solución temporal, se puede marcar la película como vista desde su ficha.', N'2026-12-02T12:33:37.247', NULL);
INSERT INTO Comentarios (CodigoComentario, CodigoIncidencia, CodigoUsuario, Texto, Fecha, FechaEdicion) VALUES (12, 24, 8, N'El cambio solo se refleja hasta que se recarga la página. Después, la película vuelve a «Pendientes» y no figura en «Vistas», aunque la aplicación haya mostrado el mensaje de confirmación.
Alcance e impacto
Lo he reproducido tres veces seguidas en Chrome para Windows 11. En una prueba adicional, marqué Interstellar como vista directamente desde su ficha y, al recargar, el cambio sí se mantuvo. Por ahora, el fallo se reproduce al usar el botón de la lista «Pendientes».', N'2026-12-02T12:37:19.177', NULL);
SET IDENTITY_INSERT Comentarios OFF;
GO

-- -----------------------------------------------------------
-- 8. Poner cada contador en el ultimo codigo que existe
--    (para que la siguiente incidencia, comentario... siga
--    por el numero que toca). Si la tabla esta vacia no se
--    toca, para que empiece en 1
-- -----------------------------------------------------------
DECLARE @maximo INT;
SELECT @maximo = ISNULL(MAX(CodigoCliente), 0) FROM Clientes; IF @maximo > 0 DBCC CHECKIDENT ('Clientes', RESEED, @maximo);
SELECT @maximo = ISNULL(MAX(CodigoUsuario), 0) FROM Usuarios; IF @maximo > 0 DBCC CHECKIDENT ('Usuarios', RESEED, @maximo);
SELECT @maximo = ISNULL(MAX(CodigoProyecto), 0) FROM Proyectos; IF @maximo > 0 DBCC CHECKIDENT ('Proyectos', RESEED, @maximo);
SELECT @maximo = ISNULL(MAX(CodigoIncidencia), 0) FROM Incidencias; IF @maximo > 0 DBCC CHECKIDENT ('Incidencias', RESEED, @maximo);
SELECT @maximo = ISNULL(MAX(CodigoComentario), 0) FROM Comentarios; IF @maximo > 0 DBCC CHECKIDENT ('Comentarios', RESEED, @maximo);
SELECT @maximo = ISNULL(MAX(CodigoAdjunto), 0) FROM Adjuntos; IF @maximo > 0 DBCC CHECKIDENT ('Adjuntos', RESEED, @maximo);
GO

PRINT 'Datos actuales copiados correctamente.';
GO
