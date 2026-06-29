# EGI — Backend/Frontend conectado a AD + SQL Server

## Qué se arregló
- `backend-api/app.js`: agregadas las rutas POST /login (usa AD) y GET /equipos/:id (combina SQL + Mongo).
- `backend-api/config/ldapClient.js`: reescrito para Active Directory (bind con usuario@ITU.Local).
- `inventario-web/src/main.js`: login y búsqueda ahora le pegan de verdad al backend (sin simulación).
- `inventario-web/nginx.conf`: proxy corregido a `backend` (era backend-service, de Kubernetes).
- `docker-compose.yml`: sacado el OpenLDAP de contenedor; AD->192.168.1.10, SQL->192.168.1.20.
- `cargar-mongo.sh`: script que carga inventario.json en la colección `equipos` de Mongo.

## REVISÁ ANTES DE LEVANTAR (docker-compose.yml)
- LDAP_DOMAIN=ITU.Local        <- confirmá el nombre exacto del dominio
- SQL_PASSWORD=TuPasswordFuerte123  <- PONÉ la contraseña real de 'sa'
- Las IPs 192.168.1.10 (AD) y 192.168.1.20 (SQL) deben ser alcanzables desde el Ubuntu Server.

## Pasos en el Ubuntu Server

### 1. Borrar el proyecto viejo
cd ~
docker compose -f ProyectoEGI-VIEJO/docker-compose.yml down -v   # si estaba con compose
# o si era con minikube/k8s:  minikube delete
rm -rf ProyectoEGI-VIEJO    # ajustá el nombre de la carpeta vieja

### 2. Levantar este
cd ProyectoEGI-develop
docker compose up --build -d

### 3. Cargar datos en Mongo (una sola vez)
./cargar-mongo.sh

### 4. Probar
# Backend vivo:
curl http://localhost:3000/health
# Login AD (debe requerir VM Windows prendida):
curl -X POST http://localhost:3000/login -H "Content-Type: application/json" -d '{"username":"jdocente","password":"Laboratorio2025!"}'
# Búsqueda (requiere SQL Server prendido):
curl http://localhost:3000/equipos/EQ-1001
# Frontend en el navegador:
http://<IP-del-Ubuntu-Server>:8080

## Notas
- AD y SQL Server siguen estando en tus VMs Windows: deben estar PRENDIDAS y accesibles por red.
- Mongo corre en contenedor (local), por eso hay que cargarle los datos con el script.
- El SQL solo trae EQ-1001..EQ-1010; el JSON de Mongo solo trae EQ-1001..EQ-1006.
  La búsqueda completa (SQL+Mongo) funciona 100% para EQ-1001 a EQ-1006.
