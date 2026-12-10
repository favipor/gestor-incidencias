/*
=============================================================
  Proyecto: Gestor de Incidencias (TFG - 2 DAW)
  Script:   04_crear_tabla_proyectos.sql
  Descripcion:
    Crea la tabla Proyectos y enlaza cada incidencia con su
    proyecto anadiendo el campo CodigoProyecto a Incidencias
    (con ALTER TABLE, sin tener que volver a crear la tabla).
  Importante:
    Si la tabla Proyectos ya existe se BORRA y se vuelve a
    crear, y las incidencias se quedan sin proyecto.
  Como usarlo:
    Ejecutar despues de 03_insertar_datos_prueba.sql.
=============================================================
*/

USE Incidencias;
GO

-- -----------------------------------------------------------
-- 1. Quitar lo que hubiera de una ejecucion anterior
--    Primero la relacion y el campo de Incidencias, porque
--    mientras exista la relacion no se puede borrar Proyectos.
-- -----------------------------------------------------------
IF OBJECT_ID('FK_Incidencias_Proyectos', 'F') IS NOT NULL
    ALTER TABLE Incidencias DROP CONSTRAINT FK_Incidencias_Proyectos;

IF COL_LENGTH('Incidencias', 'CodigoProyecto') IS NOT NULL
    ALTER TABLE Incidencias DROP COLUMN CodigoProyecto;

IF OBJECT_ID('Proyectos', 'U') IS NOT NULL
    DROP TABLE Proyectos;
GO


-- -----------------------------------------------------------
-- 2. Tabla Proyectos
--    Cada proyecto agrupa incidencias del mismo tema. El logo
--    no se guarda dentro de la base de datos: la imagen se
--    guarda como archivo en la API (carpeta wwwroot/logos) y
--    aqui solo se guarda el nombre del archivo.
-- -----------------------------------------------------------
CREATE TABLE Proyectos (
    CodigoProyecto  INT IDENTITY(1,1) NOT NULL,     -- Codigo unico del proyecto (se genera solo)
    Nombre          NVARCHAR(100)     NOT NULL,     -- Nombre del proyecto
    Descripcion     NVARCHAR(500)     NULL,         -- Explicacion corta de para que es
    Logo            NVARCHAR(255)     NULL,         -- Nombre del archivo del logo (puede no tener)
    FechaCreacion   DATETIME          NOT NULL CONSTRAINT DF_Proyectos_FechaCreacion DEFAULT GETDATE(),  -- Fecha en la que se creo

    CONSTRAINT PK_Proyectos PRIMARY KEY (CodigoProyecto),

    -- No puede haber dos proyectos con el mismo nombre
    CONSTRAINT UQ_Proyectos_Nombre UNIQUE (Nombre)
);
GO


-- -----------------------------------------------------------
-- 3. Enlazar Incidencias con Proyectos
--    El campo permite nulos porque las incidencias que ya
--    existian no tienen proyecto, y al crear una incidencia
--    el proyecto es opcional.
-- -----------------------------------------------------------
ALTER TABLE Incidencias ADD CodigoProyecto INT NULL;
GO

ALTER TABLE Incidencias ADD CONSTRAINT FK_Incidencias_Proyectos
    FOREIGN KEY (CodigoProyecto) REFERENCES Proyectos (CodigoProyecto);
GO

PRINT 'Tabla Proyectos creada y enlazada con Incidencias correctamente.';
GO
