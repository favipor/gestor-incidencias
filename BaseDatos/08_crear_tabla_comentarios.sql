/*
=============================================================
  Proyecto: Gestor de Incidencias (TFG - 2 DAW)
  Script:   08_crear_tabla_comentarios.sql
  Descripcion:
    Crea la tabla Comentarios. Cada incidencia puede tener
    varios comentarios (relacion de 1 a N) que escriben los
    trabajadores o el cliente para ir contando como va.
    Despues mete unos comentarios de prueba.
  Importante:
    Si la tabla ya existe se BORRA y se vuelve a crear.
  Como usarlo:
    Ejecutar despues de 07_desactivar_salto_codigos.sql.
=============================================================
*/

USE Incidencias;
GO

-- -----------------------------------------------------------
-- 1. Borrar la tabla si ya existe
-- -----------------------------------------------------------
IF OBJECT_ID('Comentarios', 'U') IS NOT NULL
    DROP TABLE Comentarios;
GO


-- -----------------------------------------------------------
-- 2. Tabla Comentarios
--    ON DELETE CASCADE: si se borra una incidencia se borran
--    tambien sus comentarios (si no, no dejaria borrarla).
-- -----------------------------------------------------------
CREATE TABLE Comentarios (
    CodigoComentario  INT IDENTITY(1,1) NOT NULL,     -- Codigo unico del comentario (se genera solo)
    CodigoIncidencia  INT               NOT NULL,     -- Incidencia a la que pertenece
    CodigoUsuario     INT               NOT NULL,     -- Usuario que lo ha escrito
    Texto             NVARCHAR(1000)    NOT NULL,     -- Lo que se ha escrito
    Fecha             DATETIME          NOT NULL CONSTRAINT DF_Comentarios_Fecha DEFAULT GETDATE(),  -- Fecha en la que se escribio

    CONSTRAINT PK_Comentarios PRIMARY KEY (CodigoComentario),

    -- Relaciones con Incidencias y Usuarios
    CONSTRAINT FK_Comentarios_Incidencias FOREIGN KEY (CodigoIncidencia) REFERENCES Incidencias (CodigoIncidencia) ON DELETE CASCADE,
    CONSTRAINT FK_Comentarios_Usuarios FOREIGN KEY (CodigoUsuario) REFERENCES Usuarios (CodigoUsuario)
);
GO


-- -----------------------------------------------------------
-- 3. Comentarios de prueba
--    Usuarios: 1 Fernando (admin), 2 Laura y 3 Javier
--    (tecnicos), 6 Pedro y 8 Carmen (clientes).
-- -----------------------------------------------------------
INSERT INTO Comentarios (CodigoIncidencia, CodigoUsuario, Texto, Fecha) VALUES
(1, 2, 'Se ha cambiado el cartucho de tinta y se ha reiniciado la impresora.', '2026-07-02T10:15:00'),
(1, 6, 'Ya imprime bien, muchas gracias.',                                     '2026-07-02T11:30:00'),
(6, 3, 'Parece un problema de permisos. Se va a revisar en el servidor.','2026-07-10T09:00:00'),
(6, 6, 'De acuerdo, mientras tanto trabajamos desde el escritorio.',           '2026-07-10T09:45:00'),
(8, 8, 'Sigue pasando con las citas de la tarde.',                             '2026-07-12T16:20:00'),
(8, 1, 'Se ha pasado a Lucia para que lo mire con el proveedor del programa.', '2026-07-12T17:00:00');
GO


-- -----------------------------------------------------------
-- 4. Comprobar los datos
-- -----------------------------------------------------------
SELECT co.CodigoIncidencia, u.Nombre AS Usuario, co.Texto, co.Fecha
FROM Comentarios co
JOIN Usuarios u ON u.CodigoUsuario = co.CodigoUsuario
ORDER BY co.CodigoIncidencia, co.Fecha;

PRINT 'Tabla Comentarios creada correctamente.';
GO
