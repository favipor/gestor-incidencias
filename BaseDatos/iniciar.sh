#!/bin/bash
# Crea la base de datos en Docker ejecutando los scripts en orden (solo si no existe)

SQLCMD="/opt/mssql-tools18/bin/sqlcmd -S basedatos -U sa -P $CONTRASENA_SQL -C -f 65001"

# Espera a que SQL Server este arrancado
echo "Esperando a que arranque SQL Server..."
for intento in $(seq 1 60); do
    if $SQLCMD -Q "SELECT 1" > /dev/null 2>&1; then
        echo "SQL Server ya responde."
        break
    fi
    sleep 3
done

# Si la base de datos ya existe no se hace nada
EXISTE=$($SQLCMD -h -1 -Q "SET NOCOUNT ON; SELECT COUNT(*) FROM sys.databases WHERE name = 'Incidencias'" | tr -d ' \r')
if [ "$EXISTE" = "1" ]; then
    echo "La base de datos Incidencias ya existe. No se hace nada."
    exit 0
fi

# Ejecuta los scripts en orden y para si alguno falla
for script in /scripts/*.sql; do
    echo "Ejecutando $script"
    $SQLCMD -b -i "$script" || exit 1
done

echo "Base de datos creada correctamente."
