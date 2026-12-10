/*
=============================================================
  Proyecto: Gestor de Incidencias (TFG - 2 DAW)
  Script:   10_anadir_edicion_comentarios.sql
  Descripcion:
    Anade a Comentarios el campo FechaEdicion (con ALTER
    TABLE, sin tener que volver a crear la tabla). Se rellena
    cuando el autor cambia el texto de su comentario, y asi
    en la web se puede poner "(editado)".
  Importante:
    Si el campo ya existe se BORRA y se vuelve a crear, y los
    comentarios dejan de salir como editados.
  Como usarlo:
    Ejecutar despues de 09_anadir_prioridad.sql.
=============================================================
*/

USE Incidencias;
GO

-- -----------------------------------------------------------
-- 1. Quitar el campo si ya existe
-- -----------------------------------------------------------
IF COL_LENGTH('Comentarios', 'FechaEdicion') IS NOT NULL
    ALTER TABLE Comentarios DROP COLUMN FechaEdicion;
GO


-- -----------------------------------------------------------
-- 2. Anadir el campo FechaEdicion
--    Permite nulos: NULL quiere decir que nunca se ha editado.
-- -----------------------------------------------------------
ALTER TABLE Comentarios ADD FechaEdicion DATETIME NULL;
GO


-- -----------------------------------------------------------
-- 3. Comprobar los datos
-- -----------------------------------------------------------
SELECT CodigoComentario, CodigoIncidencia, CodigoUsuario, Texto, Fecha, FechaEdicion
FROM Comentarios
ORDER BY CodigoComentario;

PRINT 'Campo FechaEdicion anadido correctamente.';
GO
