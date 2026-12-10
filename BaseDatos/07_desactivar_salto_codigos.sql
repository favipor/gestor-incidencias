/*
=============================================================
  Proyecto: Gestor de Incidencias (TFG - 2 DAW)
  Script:   07_desactivar_salto_codigos.sql
  Descripcion:
    SQL Server reserva los codigos IDENTITY de 1000 en 1000.
    Si se apaga el ordenador, los que no se usaron se pierden
    y el siguiente codigo salta (por ejemplo del 3 al 2001).
    Este script:
      1. Desactiva esa reserva para que no vuelva a pasar.
      2. Cambia los codigos que ya habian saltado (los de 1000
         o mas) por el siguiente numero que toca.
      3. Pone cada contador en el ultimo codigo que existe.
  Importante:
    Se puede ejecutar las veces que haga falta. Si no hay
    codigos saltados, el paso 2 no hace nada.
  Como usarlo:
    Ejecutar despues de 06_crear_tabla_proyectos_clientes.sql.
=============================================================
*/

USE Incidencias;
GO

-- -----------------------------------------------------------
-- 1. Desactivar la reserva de codigos
-- -----------------------------------------------------------
ALTER DATABASE SCOPED CONFIGURATION SET IDENTITY_CACHE = OFF;
GO


-- -----------------------------------------------------------
-- 2. Arreglar los codigos que ya habian saltado
--    Un codigo IDENTITY no se puede cambiar con UPDATE, asi que
--    se copia la fila con el codigo nuevo, se cambian las tablas
--    que apuntan a ella y se borra la fila vieja.
-- -----------------------------------------------------------
DECLARE @viejo INT;
DECLARE @nuevo INT;
DECLARE @nombre NVARCHAR(100);

-- 2.1 Clientes
WHILE EXISTS (SELECT 1 FROM Clientes WHERE CodigoCliente >= 1000)
BEGIN
    SELECT @viejo = MIN(CodigoCliente) FROM Clientes WHERE CodigoCliente >= 1000;
    SELECT @nuevo = ISNULL(MAX(CodigoCliente), 0) + 1 FROM Clientes WHERE CodigoCliente < 1000;

    SET IDENTITY_INSERT Clientes ON;
    INSERT INTO Clientes (CodigoCliente, Nombre, Cif, Email, Telefono, FechaAlta)
    SELECT @nuevo, Nombre, Cif, Email, Telefono, FechaAlta FROM Clientes WHERE CodigoCliente = @viejo;
    SET IDENTITY_INSERT Clientes OFF;

    UPDATE Usuarios SET CodigoCliente = @nuevo WHERE CodigoCliente = @viejo;
    UPDATE Incidencias SET CodigoCliente = @nuevo WHERE CodigoCliente = @viejo;
    UPDATE ProyectosClientes SET CodigoCliente = @nuevo WHERE CodigoCliente = @viejo;
    DELETE FROM Clientes WHERE CodigoCliente = @viejo;

    PRINT 'Cliente ' + CAST(@viejo AS NVARCHAR(10)) + ' -> ' + CAST(@nuevo AS NVARCHAR(10));
END

-- 2.2 Proyectos
--     El nombre no se puede repetir, asi que antes de copiar la
--     fila se le cambia el nombre a la vieja.
WHILE EXISTS (SELECT 1 FROM Proyectos WHERE CodigoProyecto >= 1000)
BEGIN
    SELECT @viejo = MIN(CodigoProyecto) FROM Proyectos WHERE CodigoProyecto >= 1000;
    SELECT @nuevo = ISNULL(MAX(CodigoProyecto), 0) + 1 FROM Proyectos WHERE CodigoProyecto < 1000;
    SELECT @nombre = Nombre FROM Proyectos WHERE CodigoProyecto = @viejo;

    UPDATE Proyectos SET Nombre = 'Cambiando ' + CAST(@viejo AS NVARCHAR(10)) WHERE CodigoProyecto = @viejo;

    SET IDENTITY_INSERT Proyectos ON;
    INSERT INTO Proyectos (CodigoProyecto, Nombre, Descripcion, Logo, FechaCreacion)
    SELECT @nuevo, @nombre, Descripcion, Logo, FechaCreacion FROM Proyectos WHERE CodigoProyecto = @viejo;
    SET IDENTITY_INSERT Proyectos OFF;

    UPDATE Incidencias SET CodigoProyecto = @nuevo WHERE CodigoProyecto = @viejo;
    UPDATE ProyectosClientes SET CodigoProyecto = @nuevo WHERE CodigoProyecto = @viejo;
    DELETE FROM Proyectos WHERE CodigoProyecto = @viejo;

    PRINT 'Proyecto ' + CAST(@viejo AS NVARCHAR(10)) + ' -> ' + CAST(@nuevo AS NVARCHAR(10));
END

-- 2.3 Incidencias (ninguna tabla apunta a ellas todavia)
WHILE EXISTS (SELECT 1 FROM Incidencias WHERE CodigoIncidencia >= 1000)
BEGIN
    SELECT @viejo = MIN(CodigoIncidencia) FROM Incidencias WHERE CodigoIncidencia >= 1000;
    SELECT @nuevo = ISNULL(MAX(CodigoIncidencia), 0) + 1 FROM Incidencias WHERE CodigoIncidencia < 1000;

    SET IDENTITY_INSERT Incidencias ON;
    INSERT INTO Incidencias (CodigoIncidencia, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador,
                             CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto)
    SELECT @nuevo, Titulo, Descripcion, Estado, CodigoCliente, CodigoUsuarioCreador,
           CodigoUsuarioAsignado, FechaCreacion, FechaModificacion, FechaResolucion, CodigoProyecto
    FROM Incidencias WHERE CodigoIncidencia = @viejo;
    SET IDENTITY_INSERT Incidencias OFF;

    DELETE FROM Incidencias WHERE CodigoIncidencia = @viejo;

    PRINT 'Incidencia ' + CAST(@viejo AS NVARCHAR(10)) + ' -> ' + CAST(@nuevo AS NVARCHAR(10));
END
GO


-- -----------------------------------------------------------
-- 3. Poner cada contador en el ultimo codigo que existe
--    Asi el siguiente que se cree sera el ultimo + 1.
-- -----------------------------------------------------------
DECLARE @ultimo INT;

SELECT @ultimo = ISNULL(MAX(CodigoCliente), 0) FROM Clientes;
DBCC CHECKIDENT ('Clientes', RESEED, @ultimo);

SELECT @ultimo = ISNULL(MAX(CodigoUsuario), 0) FROM Usuarios;
DBCC CHECKIDENT ('Usuarios', RESEED, @ultimo);

SELECT @ultimo = ISNULL(MAX(CodigoProyecto), 0) FROM Proyectos;
DBCC CHECKIDENT ('Proyectos', RESEED, @ultimo);

SELECT @ultimo = ISNULL(MAX(CodigoIncidencia), 0) FROM Incidencias;
DBCC CHECKIDENT ('Incidencias', RESEED, @ultimo);
GO


-- -----------------------------------------------------------
-- 4. Comprobar como ha quedado
-- -----------------------------------------------------------
SELECT name, value FROM sys.database_scoped_configurations WHERE name = 'IDENTITY_CACHE';
SELECT CodigoProyecto, Nombre FROM Proyectos;
SELECT CodigoCliente, Nombre FROM Clientes;
SELECT 'Clientes' AS Tabla, IDENT_CURRENT('Clientes') AS UltimoCodigo
UNION ALL SELECT 'Usuarios', IDENT_CURRENT('Usuarios')
UNION ALL SELECT 'Proyectos', IDENT_CURRENT('Proyectos')
UNION ALL SELECT 'Incidencias', IDENT_CURRENT('Incidencias');
GO
