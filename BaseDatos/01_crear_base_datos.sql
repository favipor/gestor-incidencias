/*
=============================================================
  Proyecto: Gestor de Incidencias (TFG - 2 DAW)
  Script:   01_crear_base_datos.sql
  Descripcion:
    Crea la base de datos del proyecto si todavia no existe.
    No se indica ninguna ruta de ficheros para que SQL Server
    use la carpeta por defecto de cada equipo. Asi el script
    funciona igual en cualquier PC.
  Como usarlo:
    Abrir en SQL Server Management Studio y pulsar Ejecutar (F5).
=============================================================
*/

USE master;
GO

-- Solo se crea la base de datos si no existe ya
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'Incidencias')
BEGIN
    CREATE DATABASE Incidencias;
    PRINT 'Base de datos Incidencias creada correctamente.';
END
ELSE
BEGIN
    PRINT 'La base de datos Incidencias ya existia, no se ha creado de nuevo.';
END
GO
