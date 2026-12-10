/*
=============================================================
  Proyecto: Gestor de Incidencias (TFG - 2 DAW)
  Script:   09_anadir_prioridad.sql
  Descripcion:
    Anade a Incidencias el campo Prioridad (con ALTER TABLE,
    sin tener que volver a crear la tabla). Es un BIT:
      1 = prioridad alta
      0 = prioridad normal (por defecto)
    Despues marca unas incidencias de prueba como alta.
  Importante:
    Si el campo ya existe se BORRA y se vuelve a crear, y
    todas las incidencias vuelven a prioridad normal.
  Como usarlo:
    Ejecutar despues de 08_crear_tabla_comentarios.sql.
=============================================================
*/

USE Incidencias;
GO

-- -----------------------------------------------------------
-- 1. Quitar el campo si ya existe
--    Primero el valor por defecto, porque mientras exista no
--    deja borrar el campo.
-- -----------------------------------------------------------
IF OBJECT_ID('DF_Incidencias_Prioridad', 'D') IS NOT NULL
    ALTER TABLE Incidencias DROP CONSTRAINT DF_Incidencias_Prioridad;

IF COL_LENGTH('Incidencias', 'Prioridad') IS NOT NULL
    ALTER TABLE Incidencias DROP COLUMN Prioridad;
GO


-- -----------------------------------------------------------
-- 2. Anadir el campo Prioridad
--    NOT NULL con DEFAULT 0: las incidencias que ya existen se
--    quedan en prioridad normal.
-- -----------------------------------------------------------
ALTER TABLE Incidencias ADD Prioridad BIT NOT NULL
    CONSTRAINT DF_Incidencias_Prioridad DEFAULT 0;
GO


-- -----------------------------------------------------------
-- 3. Datos de prueba: algunas incidencias con prioridad alta
-- -----------------------------------------------------------
UPDATE Incidencias SET Prioridad = 1
WHERE CodigoIncidencia IN (9, 13, 19);
GO


-- -----------------------------------------------------------
-- 4. Comprobar los datos
-- -----------------------------------------------------------
SELECT CodigoIncidencia, Titulo, Estado, Prioridad
FROM Incidencias
ORDER BY Prioridad DESC, CodigoIncidencia;

PRINT 'Campo Prioridad anadido correctamente.';
GO
