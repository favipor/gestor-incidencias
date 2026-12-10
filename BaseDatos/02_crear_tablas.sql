/*
=============================================================
  Proyecto: Gestor de Incidencias (TFG - 2 DAW)
  Script:   02_crear_tablas.sql
  Descripcion:
    Crea las tablas Clientes, Usuarios e Incidencias con sus
    claves principales, claves foraneas y restricciones.
  Importante:
    Si las tablas ya existen se BORRAN y se vuelven a crear,
    por lo que se pierden los datos que tuvieran.
  Como usarlo:
    Ejecutar despues de 01_crear_base_datos.sql.
=============================================================
*/

USE Incidencias;
GO

-- -----------------------------------------------------------
-- 1. Borrar las tablas si ya existen
--    Se borran en orden inverso a como se crean, porque
--    Incidencias depende de Usuarios y Clientes, y Usuarios
--    depende de Clientes.
-- -----------------------------------------------------------
IF OBJECT_ID('Incidencias', 'U') IS NOT NULL
    DROP TABLE Incidencias;

IF OBJECT_ID('Usuarios', 'U') IS NOT NULL
    DROP TABLE Usuarios;

IF OBJECT_ID('Clientes', 'U') IS NOT NULL
    DROP TABLE Clientes;
GO


-- -----------------------------------------------------------
-- 2. Tabla Clientes
--    Guarda las empresas a las que se les da soporte.
-- -----------------------------------------------------------
CREATE TABLE Clientes (
    CodigoCliente   INT IDENTITY(1,1) NOT NULL,     -- Codigo unico del cliente (se genera solo)
    Nombre          NVARCHAR(100)     NOT NULL,     -- Nombre de la empresa
    Cif             NVARCHAR(15)      NULL,         -- CIF de la empresa
    Email           NVARCHAR(100)     NULL,         -- Email de contacto
    Telefono        NVARCHAR(20)      NULL,         -- Telefono de contacto
    FechaAlta       DATETIME          NOT NULL CONSTRAINT DF_Clientes_FechaAlta DEFAULT GETDATE(),  -- Fecha en la que se dio de alta

    CONSTRAINT PK_Clientes PRIMARY KEY (CodigoCliente)
);
GO


-- -----------------------------------------------------------
-- 3. Tabla Usuarios
--    Guarda las personas que pueden entrar en la aplicacion.
--    Hay tres roles:
--      ADMINISTRADOR -> puede hacerlo todo
--      TECNICO       -> trabajador que resuelve incidencias
--      CLIENTE       -> persona de una empresa cliente, solo
--                       vera las incidencias de su empresa
-- -----------------------------------------------------------
CREATE TABLE Usuarios (
    CodigoUsuario   INT IDENTITY(1,1) NOT NULL,     -- Codigo unico del usuario (se genera solo)
    Nombre          NVARCHAR(50)      NOT NULL,     -- Nombre del usuario
    Apellidos       NVARCHAR(100)     NULL,         -- Apellidos del usuario
    Email           NVARCHAR(100)     NOT NULL,     -- Email, se usa para iniciar sesion
    Contrasena      NVARCHAR(255)     NOT NULL,     -- Contrasena cifrada (la cifra la API, nunca se guarda en texto plano)
    Rol             NVARCHAR(20)      NOT NULL,     -- ADMINISTRADOR, TECNICO o CLIENTE
    CodigoCliente   INT               NULL,         -- Empresa del usuario (solo si su rol es CLIENTE)
    FechaAlta       DATETIME          NOT NULL CONSTRAINT DF_Usuarios_FechaAlta DEFAULT GETDATE(),  -- Fecha en la que se dio de alta

    CONSTRAINT PK_Usuarios PRIMARY KEY (CodigoUsuario),

    -- No puede haber dos usuarios con el mismo email
    CONSTRAINT UQ_Usuarios_Email UNIQUE (Email),

    -- El rol solo puede tener uno de estos tres valores
    CONSTRAINT CK_Usuarios_Rol CHECK (Rol IN ('ADMINISTRADOR', 'TECNICO', 'CLIENTE')),

    -- Un CLIENTE tiene que tener empresa y los demas roles no
    CONSTRAINT CK_Usuarios_Cliente CHECK (
        (Rol = 'CLIENTE' AND CodigoCliente IS NOT NULL)
        OR
        (Rol <> 'CLIENTE' AND CodigoCliente IS NULL)
    ),

    -- Relacion con la tabla Clientes
    CONSTRAINT FK_Usuarios_Clientes FOREIGN KEY (CodigoCliente) REFERENCES Clientes (CodigoCliente)
);
GO


-- -----------------------------------------------------------
-- 4. Tabla Incidencias
--    Guarda cada incidencia: de que cliente es, quien la ha
--    creado, a quien se le ha asignado y en que estado esta.
--    Estados posibles:
--      POR HACER -> recien creada, nadie ha empezado
--      EN CURSO  -> alguien esta trabajando en ella
--      HECHO     -> ya esta resuelta
-- -----------------------------------------------------------
CREATE TABLE Incidencias (
    CodigoIncidencia        INT IDENTITY(1,1) NOT NULL,     -- Codigo unico de la incidencia (se genera solo)
    Titulo                  NVARCHAR(200)     NOT NULL,     -- Resumen corto de la incidencia
    Descripcion             NVARCHAR(MAX)     NULL,         -- Explicacion completa del problema
    Estado                  NVARCHAR(20)      NOT NULL CONSTRAINT DF_Incidencias_Estado DEFAULT 'POR HACER',  -- Estado actual
    CodigoCliente           INT               NOT NULL,     -- Cliente al que pertenece la incidencia
    CodigoUsuarioCreador    INT               NOT NULL,     -- Usuario que ha creado la incidencia
    CodigoUsuarioAsignado   INT               NULL,         -- Tecnico que la lleva (puede no tener nadie todavia)
    FechaCreacion           DATETIME          NOT NULL CONSTRAINT DF_Incidencias_FechaCreacion DEFAULT GETDATE(),  -- Fecha en la que se creo
    FechaModificacion       DATETIME          NULL,         -- Fecha del ultimo cambio
    FechaResolucion         DATETIME          NULL,         -- Fecha en la que paso a HECHO

    CONSTRAINT PK_Incidencias PRIMARY KEY (CodigoIncidencia),

    -- El estado solo puede tener uno de estos tres valores
    CONSTRAINT CK_Incidencias_Estado CHECK (Estado IN ('POR HACER', 'EN CURSO', 'HECHO')),

    -- Relacion con la tabla Clientes
    CONSTRAINT FK_Incidencias_Clientes FOREIGN KEY (CodigoCliente) REFERENCES Clientes (CodigoCliente),

    -- Relaciones con la tabla Usuarios (creador y asignado)
    CONSTRAINT FK_Incidencias_UsuarioCreador FOREIGN KEY (CodigoUsuarioCreador) REFERENCES Usuarios (CodigoUsuario),
    CONSTRAINT FK_Incidencias_UsuarioAsignado FOREIGN KEY (CodigoUsuarioAsignado) REFERENCES Usuarios (CodigoUsuario)
);
GO

PRINT 'Tablas Clientes, Usuarios e Incidencias creadas correctamente.';
GO
