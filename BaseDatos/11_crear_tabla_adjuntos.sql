/*
=============================================================
  Proyecto: Gestor de Incidencias (TFG - 2 DAW)
  Script:   11_crear_tabla_adjuntos.sql
  Descripcion:
    Crea la tabla Adjuntos, con los archivos (imagenes, PDF,
    Word o Excel) que se adjuntan a una incidencia o a uno de
    sus comentarios. El archivo no se guarda dentro de la base
    de datos: se guarda en la API (carpeta wwwroot/adjuntos) y
    aqui solo se guarda su nombre, igual que con los logos.
  Importante:
    Si la tabla ya existe se BORRA y se vuelve a crear.
  Como usarlo:
    Ejecutar despues de 10_anadir_edicion_comentarios.sql.
=============================================================
*/

USE Incidencias;
GO

-- -----------------------------------------------------------
-- 1. Borrar la tabla si ya existe
-- -----------------------------------------------------------
IF OBJECT_ID('Adjuntos', 'U') IS NOT NULL
    DROP TABLE Adjuntos;
GO


-- -----------------------------------------------------------
-- 2. Tabla Adjuntos
--    Todos los adjuntos guardan su incidencia. Los de un
--    comentario guardan ademas el codigo del comentario (los de
--    la incidencia lo tienen a NULL).
--    No se pone ON DELETE CASCADE: Comentarios ya se borra en
--    cascada con Incidencias, y SQL Server no deja dos caminos
--    de cascada hacia la misma tabla. Ademas al borrar hay que
--    borrar tambien el archivo de la carpeta, asi que los
--    adjuntos los borra la API antes de borrar la incidencia,
--    el comentario o el usuario.
-- -----------------------------------------------------------
CREATE TABLE Adjuntos (
    CodigoAdjunto     INT IDENTITY(1,1) NOT NULL,     -- Codigo unico del adjunto (se genera solo)
    CodigoIncidencia  INT               NOT NULL,     -- Incidencia a la que pertenece
    CodigoComentario  INT               NULL,         -- Comentario al que pertenece (NULL = es de la incidencia)
    CodigoUsuario     INT               NOT NULL,     -- Usuario que lo ha subido
    NombreOriginal    NVARCHAR(255)     NOT NULL,     -- Nombre que tenia el archivo en el ordenador del usuario
    NombreArchivo     NVARCHAR(255)     NOT NULL,     -- Nombre con el que se ha guardado en wwwroot/adjuntos
    Tamano            INT               NOT NULL,     -- Tamano en bytes
    Fecha             DATETIME          NOT NULL CONSTRAINT DF_Adjuntos_Fecha DEFAULT GETDATE(),  -- Fecha en la que se subio

    CONSTRAINT PK_Adjuntos PRIMARY KEY (CodigoAdjunto),

    -- Relaciones con Incidencias, Comentarios y Usuarios
    CONSTRAINT FK_Adjuntos_Incidencias FOREIGN KEY (CodigoIncidencia) REFERENCES Incidencias (CodigoIncidencia),
    CONSTRAINT FK_Adjuntos_Comentarios FOREIGN KEY (CodigoComentario) REFERENCES Comentarios (CodigoComentario),
    CONSTRAINT FK_Adjuntos_Usuarios FOREIGN KEY (CodigoUsuario) REFERENCES Usuarios (CodigoUsuario)
);
GO

PRINT 'Tabla Adjuntos creada correctamente.';
GO
