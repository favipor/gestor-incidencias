/*
=============================================================
  Proyecto: Gestor de Incidencias (TFG - 2 DAW)
  Script:   03_insertar_datos_prueba.sql
  Descripcion:
    Inserta datos de prueba para comprobar que todo funciona:
      - 5 clientes (empresas)
      - 11 usuarios (1 administrador, 4 tecnicos y 6 clientes)
      - 20 incidencias en distintos estados
  Contrasenas:
    Todos los usuarios tienen la contrasena 123f321.
    Se guarda con hash BCrypt (no se puede volver atras). Cada
    hash es distinto aunque la contrasena sea la misma (sal).
  Importante:
    Al principio BORRA todos los datos de las tablas, asi que
    se puede ejecutar varias veces sin que se dupliquen.
  Como usarlo:
    Ejecutar despues de 02_crear_tablas.sql.
=============================================================
*/

USE Incidencias;
GO

-- -----------------------------------------------------------
-- 1. Borrar los datos que haya
--    Se borra en orden inverso, porque Incidencias depende de
--    Usuarios y Clientes, y Usuarios depende de Clientes.
-- -----------------------------------------------------------
DELETE FROM Incidencias;
DELETE FROM Usuarios;
DELETE FROM Clientes;
GO


-- -----------------------------------------------------------
-- 2. Clientes
--    Con IDENTITY_INSERT ON se puede indicar el codigo a mano.
--    Asi sabemos seguro que codigo tiene cada cliente y lo
--    podemos usar abajo en Usuarios e Incidencias.
-- -----------------------------------------------------------
SET IDENTITY_INSERT Clientes ON;

INSERT INTO Clientes (CodigoCliente, Nombre, Cif, Email, Telefono, FechaAlta) VALUES
(1, 'Talleres Lopez SL',              'B12345678', 'info@tallereslopez.es',     '954112233', '2026-06-05T10:00:00'),
(2, 'Frutas Garcia SA',               'A23456789', 'pedidos@frutasgarcia.es',   '955223344', '2026-06-10T11:30:00'),
(3, 'Clinica Dental Sonrisa',         'B34567890', 'recepcion@clinicasonrisa.es', '954334455', '2026-06-18T09:15:00'),
(4, 'Asesoria Martinez y Asociados',  'B45678901', 'contacto@asesoriamartinez.es', '955445566', '2026-06-25T12:00:00'),
(5, 'Construcciones Ruiz SL',         'B56789012', 'oficina@construccionesruiz.es', '954556677', '2026-07-01T08:45:00');

SET IDENTITY_INSERT Clientes OFF;
GO


-- -----------------------------------------------------------
-- 3. Usuarios
--    1      -> ADMINISTRADOR (sin cliente)
--    2 a 5  -> TECNICOS (sin cliente)
--    6 a 11 -> CLIENTES (cada uno con su empresa)
--    Talleres Lopez (cliente 1) tiene dos usuarios: 6 y 11.
-- -----------------------------------------------------------
SET IDENTITY_INSERT Usuarios ON;

INSERT INTO Usuarios (CodigoUsuario, Nombre, Apellidos, Email, Contrasena, Rol, CodigoCliente, FechaAlta) VALUES
(1,  'Fernando', 'Avila Portillo',   'fernandoavipo@gmail.com',             '$2a$11$AKvXGY8zaUVOahrd1ALT3eB2NanjLxGokd8DIHFKeimGYDWczYWga', 'ADMINISTRADOR', NULL, '2026-06-01T09:00:00'),
(2,  'Laura',    'Sanchez Gil',      'laura.sanchez@infosoporte.es',        '$2a$11$qbXs.vHe7VtLi6G.wAG4Gucu.kd1KO0B2psqc6sfz1PTjgtD9qIGG', 'TECNICO',       NULL, '2026-06-02T09:00:00'),
(3,  'Javier',   'Moreno Diaz',      'javier.moreno@infosoporte.es',        '$2a$11$xzGe65uJMuPfZenJdYY4LuU0t5YB7/bjDh0RlUHYVlmcTPLndOC4u', 'TECNICO',       NULL, '2026-06-02T09:30:00'),
(4,  'Lucia',    'Romero Navarro',   'lucia.romero@infosoporte.es',         '$2a$11$T72NIpSl76JI199uhVNh5OUP.oESOnR6Ue0Fk5eprIxyrkt4CV9BG', 'TECNICO',       NULL, '2026-06-03T10:00:00'),
(5,  'Daniel',   'Torres Molina',    'daniel.torres@infosoporte.es',        '$2a$11$OS6nnKyqAq2dwOh8l3PZj.df0YQIia4IboOtdjhUGXA/nNjNds5X.', 'TECNICO',       NULL, '2026-06-03T10:30:00'),
(6,  'Pedro',    'Lopez Ramos',      'pedro@tallereslopez.es',              '$2a$11$RAntqGAb/joXQXBBzEVBduw19rdI.FYNKwmYRuXwdvas5.w5hQ1ge', 'CLIENTE',       1,    '2026-06-05T10:15:00'),
(7,  'Marta',    'Garcia Vidal',     'marta@frutasgarcia.es',               '$2a$11$cal2umOczx6QFaZ1BrzBcOfYySmT3SYEh3Dsxc678GdEIHp.3DgO2', 'CLIENTE',       2,    '2026-06-10T11:45:00'),
(8,  'Carmen',   'Ortega Blanco',    'carmen@clinicasonrisa.es',            '$2a$11$/7LW.VdGPUWqGnDeTHOeh.66NVImeexNC0WqKgwxoy3CQNPY.LNgi', 'CLIENTE',       3,    '2026-06-18T09:30:00'),
(9,  'Raul',     'Martinez Serrano', 'raul@asesoriamartinez.es',            '$2a$11$sZflBBS2VaRfmSqRHxSX7e7wFCfu3CLAkzEtLW1SHn9g8DkqYeVL.', 'CLIENTE',       4,    '2026-06-25T12:15:00'),
(10, 'Elena',    'Ruiz Castro',      'elena@construccionesruiz.es',         '$2a$11$.hbW8gd986xOpISBR2Nn7u4KKt2l3pbHzxKvzvKGfd0/OPOe0x4TS', 'CLIENTE',       5,    '2026-07-01T09:00:00'),
(11, 'Sergio',   'Lopez Prieto',     'sergio@tallereslopez.es',             '$2a$11$TvXl9jdr3FQTS2za8.wnPORI3x5FbMt2POlJPvnZV72UOndsRFLxe', 'CLIENTE',       1,    '2026-07-15T08:30:00');

SET IDENTITY_INSERT Usuarios OFF;
GO


-- -----------------------------------------------------------
-- 4. Incidencias
--    5 en HECHO     -> tienen FechaResolucion
--    7 en EN CURSO  -> tienen tecnico asignado
--    8 en POR HACER -> algunas todavia sin asignar (NULL)
--    Algunas las crea el propio cliente y otras un tecnico o
--    el administrador en nombre del cliente.
-- -----------------------------------------------------------
SET IDENTITY_INSERT Incidencias ON;

INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador, CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion) VALUES
-- HECHO
(1,  'No funciona la impresora de la oficina',
     'La impresora de la oficina no imprime y muestra un error de papel atascado, pero no hay papel dentro.',
     'HECHO',     1, 6,  2,    '2026-07-03T09:15:00', '2026-07-04T12:30:00', '2026-07-04T12:30:00'),
(2,  'Error al abrir el programa de facturacion',
     'Al abrir el programa de facturacion sale un mensaje de error y se cierra solo.',
     'HECHO',     2, 7,  3,    '2026-07-10T10:00:00', '2026-07-11T16:45:00', '2026-07-11T16:45:00'),
(3,  'Cambiar la clave del correo de recepcion',
     'Llaman por telefono para pedir que se cambie la clave del correo de recepcion porque creen que alguien la sabe.',
     'HECHO',     3, 2,  2,    '2026-07-22T11:00:00', '2026-07-22T13:10:00', '2026-07-22T13:10:00'),
(4,  'El ordenador va muy lento',
     'El ordenador del despacho principal tarda mucho en encender y los programas van muy lentos.',
     'HECHO',     4, 9,  4,    '2026-08-05T09:40:00', '2026-08-07T10:20:00', '2026-08-07T10:20:00'),
(5,  'Instalar antivirus en portatil nuevo',
     'Han comprado un portatil nuevo para la obra y necesitan que se le instale el antivirus.',
     'HECHO',     5, 10, 5,    '2026-08-19T08:30:00', '2026-08-20T13:00:00', '2026-08-20T13:00:00'),

-- EN CURSO
(6,  'No se puede acceder a la carpeta compartida',
     'Desde el ordenador del almacen no se puede entrar en la carpeta compartida de la red.',
     'EN CURSO',  1, 11, 3,    '2026-09-02T10:10:00', '2026-09-03T09:00:00', NULL),
(7,  'Configurar la nueva centralita',
     'El cliente ha cambiado de centralita de telefono y hay que configurarla. La crea el tecnico despues de hablar con ellos.',
     'EN CURSO',  2, 3,  3,    '2026-09-08T12:00:00', '2026-09-10T11:30:00', NULL),
(8,  'La agenda de citas no guarda los cambios',
     'Cuando se cambia la hora de una cita en la agenda y se guarda, al volver a entrar sigue la hora antigua.',
     'EN CURSO',  3, 8,  4,    '2026-09-15T16:20:00', '2026-09-16T10:00:00', NULL),
(9,  'Las copias de seguridad fallan por la noche',
     'Llegan avisos de que la copia de seguridad de la noche no se ha terminado bien.',
     'EN CURSO',  4, 9,  2,    '2026-09-21T08:50:00', '2026-09-22T09:15:00', NULL),
(10, 'Dar de alta a un trabajador nuevo',
     'Entra un trabajador nuevo en la oficina y necesita usuario, correo y acceso a las carpetas.',
     'EN CURSO',  5, 1,  5,    '2026-09-29T09:00:00', '2026-09-30T12:00:00', NULL),
(11, 'El wifi del taller se corta',
     'El wifi del taller se corta varias veces al dia, sobre todo por la tarde.',
     'EN CURSO',  1, 6,  4,    '2026-10-06T17:30:00', '2026-10-07T10:45:00', NULL),
(12, 'Actualizar el programa de radiografias',
     'Hay una version nueva del programa de radiografias y hay que instalarla en los dos gabinetes.',
     'EN CURSO',  3, 4,  4,    '2026-10-12T09:20:00', '2026-10-13T11:00:00', NULL),

-- POR HACER
(13, 'No llegan los correos de pedidos',
     'Desde ayer no llegan los correos con los pedidos de los clientes a la cuenta de pedidos.',
     'POR HACER', 2, 7,  NULL, '2026-10-15T08:15:00', NULL, NULL),
(14, 'Pedir presupuesto para dos monitores',
     'Quieren comprar dos monitores mas grandes para los puestos de contabilidad.',
     'POR HACER', 4, 9,  NULL, '2026-10-18T12:40:00', NULL, NULL),
(15, 'La pantalla del portatil parpadea',
     'La pantalla del portatil de la jefa de obra parpadea y a veces se queda en negro.',
     'POR HACER', 5, 10, 5,    '2026-10-20T10:05:00', NULL, NULL),
(16, 'Error al imprimir facturas en PDF',
     'Al intentar guardar una factura en PDF el programa se queda pensando y no hace nada.',
     'POR HACER', 1, 11, NULL, '2026-10-21T13:25:00', NULL, NULL),
(17, 'Instalar programa en el ordenador de recepcion',
     'Necesitan que se instale el programa de citas en el ordenador nuevo de recepcion.',
     'POR HACER', 3, 8,  2,    '2026-10-23T09:50:00', NULL, NULL),
(18, 'Revisar el raton y el teclado del mostrador',
     'Avisan por telefono de que el raton y el teclado del mostrador fallan a ratos.',
     'POR HACER', 2, 2,  NULL, '2026-10-24T11:10:00', NULL, NULL),
(19, 'No se puede conectar a la VPN desde casa',
     'Un trabajador no se puede conectar a la VPN desde su casa, le sale un error de usuario.',
     'POR HACER', 4, 9,  NULL, '2026-10-26T18:00:00', NULL, NULL),
(20, 'La pagina web de la empresa no carga',
     'Al entrar en la pagina web de la empresa se queda en blanco.',
     'POR HACER', 5, 10, NULL, '2026-10-27T08:35:00', NULL, NULL);

SET IDENTITY_INSERT Incidencias OFF;
GO


-- -----------------------------------------------------------
-- 5. Comprobar que se han insertado los datos
-- -----------------------------------------------------------
SELECT * FROM Clientes;
SELECT * FROM Usuarios;
SELECT * FROM Incidencias;

PRINT 'Datos de prueba insertados correctamente.';
GO
