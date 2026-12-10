/*
=============================================================
  Proyecto: Gestor de Incidencias (TFG - 2 DAW)
  Script:   05_insertar_proyectos_prueba.sql
  Descripcion:
    Inserta 3 proyectos de prueba (sin logo, el logo se sube
    desde la aplicacion) y reparte las 20 incidencias de
    prueba entre ellos segun su tema.
  Como usarlo:
    Ejecutar despues de 04_crear_tabla_proyectos.sql.
=============================================================
*/

USE Incidencias;
GO

-- -----------------------------------------------------------
-- 1. Borrar los proyectos que haya
--    Antes se quitan de las incidencias para que no falle la
--    relacion.
-- -----------------------------------------------------------
UPDATE Incidencias SET CodigoProyecto = NULL;
DELETE FROM Proyectos;
GO


-- -----------------------------------------------------------
-- 2. Proyectos
-- -----------------------------------------------------------
SET IDENTITY_INSERT Proyectos ON;

INSERT INTO Proyectos (CodigoProyecto, Nombre, Descripcion, Logo, FechaCreacion) VALUES
(1, 'Equipos y hardware',       'Ordenadores, portatiles, impresoras, monitores y perifericos.', NULL, '2026-07-01T09:00:00'),
(2, 'Redes y comunicaciones',   'Red, wifi, VPN, correo, centralita y carpetas compartidas.',    NULL, '2026-07-01T09:05:00'),
(3, 'Programas y aplicaciones', 'Instalacion, errores y actualizaciones de programas.',          NULL, '2026-07-01T09:10:00');

SET IDENTITY_INSERT Proyectos OFF;
GO


-- -----------------------------------------------------------
-- 3. Repartir las incidencias de prueba en los proyectos
-- -----------------------------------------------------------
UPDATE Incidencias SET CodigoProyecto = 1 WHERE CodigoIncidencia IN (1, 4, 5, 14, 15, 18);
UPDATE Incidencias SET CodigoProyecto = 2 WHERE CodigoIncidencia IN (3, 6, 7, 10, 11, 13, 19);
UPDATE Incidencias SET CodigoProyecto = 3 WHERE CodigoIncidencia IN (2, 8, 9, 12, 16, 17, 20);
GO


-- -----------------------------------------------------------
-- 4. Comprobar que se han insertado los datos
-- -----------------------------------------------------------
SELECT * FROM Proyectos;
SELECT CodigoIncidencia, Titulo, CodigoProyecto FROM Incidencias;

PRINT 'Proyectos de prueba insertados correctamente.';
GO
