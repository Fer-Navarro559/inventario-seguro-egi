#!/bin/bash
# Carga los datos de inventario en el MongoDB del contenedor.
# Ejecutar UNA VEZ después de levantar docker compose up.
# La colección debe llamarse "equipos" (es la que consulta el backend).

echo "Copiando inventario.json al contenedor de Mongo..."
docker cp database-mongo/inventario.json inventario-mongo:/tmp/inventario.json

echo "Importando datos a InventarioDB.equipos..."
docker exec inventario-mongo mongoimport \
  --db InventarioDB \
  --collection equipos \
  --file /tmp/inventario.json \
  --jsonArray \
  --drop

echo "Verificando carga:"
docker exec inventario-mongo mongosh InventarioDB --quiet --eval "db.equipos.countDocuments()"

echo "Listo. Datos de Mongo cargados."
