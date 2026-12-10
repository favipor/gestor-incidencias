/*
=============================================================
  Proyecto: Gestor de Incidencias (TFG - 2 DAW)
  Script:   06_crear_tabla_proyectos_clientes.sql
  Descripcion:
    Crea la tabla ProyectosClientes, que dice que clientes
    estan dentro de cada proyecto. Es una relacion de muchos a
    muchos (N a N): un proyecto tiene varios clientes y un
    cliente puede estar en varios proyectos.
    Despues mete en cada proyecto los clientes que ya tienen
    incidencias en el, para que los datos de prueba cuadren.
  Importante:
    Si la tabla ya existe se BORRA y se vuelve a crear.
  Como usarlo:
    Ejecutar despues de 05_insertar_proyectos_prueba.sql.
=============================================================
*/

USE Incidencias;
GO

-- -----------------------------------------------------------
-- 1. Borrar la tabla si ya existe
-- -----------------------------------------------------------
IF OBJECT_ID('ProyectosClientes', 'U') IS NOT NULL
    DROP TABLE ProyectosClientes;
GO


-- -----------------------------------------------------------
-- 2. Tabla ProyectosClientes (tabla intermedia)
--    Cada fila es "este cliente esta en este proyecto".
--    La clave principal son los dos campos juntos, asi un
--    cliente no puede estar dos veces en el mismo proyecto.
-- -----------------------------------------------------------
CREATE TABLE ProyectosClientes (
    CodigoProyecto  INT NOT NULL,     -- Proyecto
    CodigoCliente   INT NOT NULL,     -- Cliente que esta dentro del proyecto

    CONSTRAINT PK_ProyectosClientes PRIMARY KEY (CodigoProyecto, CodigoCliente),

    -- Relaciones con Proyectos y Clientes
    CONSTRAINT FK_ProyectosClientes_Proyectos FOREIGN KEY (CodigoProyecto) REFERENCES Proyectos (CodigoProyecto),
    CONSTRAINT FK_ProyectosClientes_Clientes FOREIGN KEY (CodigoCliente) REFERENCES Clientes (CodigoCliente)
);
GO


-- -----------------------------------------------------------
-- 3. Datos de prueba
--    Cada cliente entra en los proyectos donde ya tiene alguna
--    incidencia. DISTINCT quita las parejas repetidas.
-- -----------------------------------------------------------
INSERT INTO ProyectosClientes (CodigoProyecto, CodigoCliente)
SELECT DISTINCT CodigoProyecto, CodigoCliente
FROM Incidencias
WHERE CodigoProyecto IS NOT NULL;
GO


-- -----------------------------------------------------------
-- 4. Comprobar los datos
-- -----------------------------------------------------------
SELECT p.Nombre AS Proyecto, c.Nombre AS Cliente
FROM ProyectosClientes pc
JOIN Proyectos p ON p.CodigoProyecto = pc.CodigoProyecto
JOIN Clientes c ON c.CodigoCliente = pc.CodigoCliente
ORDER BY p.Nombre, c.Nombre;

PRINT 'Tabla ProyectosClientes creada correctamente.';
GO
