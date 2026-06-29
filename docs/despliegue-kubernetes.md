# Despliegue Kubernetes - Estado Actual

## Rama de trabajo

El despliegue Kubernetes se encuentra desarrollado en la rama:

feature/k8s-devops-architecture

## Arquitectura implementada

El sistema fue desplegado en Minikube separando los servicios internos del clúster y los servicios externos.

Servicios desplegados dentro de Kubernetes:

- Frontend: inventario-web
- Backend: backend-api
- MongoDB: inventario-db

Servicios externos representados en Kubernetes:

- SQL Server externo mediante Service + Endpoints
- Active Directory / LDAP externo mediante Service + Endpoints

Esto permite que el backend no dependa directamente de direcciones IP externas, sino de nombres DNS internos del clúster:

- sqlserver-service
- ldap-service
- mongodb-service
- backend-service

## Componentes creados

Estructura Kubernetes actual:

k8s/
├── backend/
│   ├── backend-configmap.yaml
│   ├── backend-deployment.yaml
│   ├── backend-secret.yaml
│   └── backend-service.yaml
├── external/
│   ├── ldap-external-service.yaml
│   └── sqlserver-external-service.yaml
├── frontend/
│   ├── frontend-deployment.yaml
│   └── frontend-service.yaml
├── mongodb/
│   ├── mongodb-deployment.yaml
│   ├── mongodb-pvc.yaml
│   └── mongodb-service.yaml
└── network/

## Validaciones realizadas

### Estado de pods

Los pods principales del sistema fueron desplegados correctamente:

- backend: Running
- frontend: Running
- mongodb: Running

### Servicios Kubernetes

Se crearon correctamente los siguientes servicios:

- backend-service: ClusterIP, puerto 3000
- frontend-service: NodePort, puerto 80 expuesto en 30081
- mongodb-service: ClusterIP, puerto 27017
- ldap-service: ClusterIP, puerto 389
- sqlserver-service: ClusterIP, puerto 1433

### Endpoints externos

Los servicios externos quedaron representados mediante Endpoints:

- ldap-service: 192.168.100.20:389
- sqlserver-service: 192.168.100.10:1433

## Validación frontend

El frontend quedó expuesto mediante NodePort en la siguiente URL de Minikube:

http://192.168.49.2:30081

La respuesta HTML del frontend fue validada correctamente desde la VM.

## Validación del proxy /api

El frontend utiliza Nginx para redirigir llamadas desde /api hacia el backend interno.

Prueba ejecutada:

curl http://192.168.49.2:30081/api/health

Respuesta obtenida:

{"status":"OK","message":"Backend funcionando"}

Esto confirma la ruta:

Usuario / navegador
→ frontend-service:30081
→ Nginx frontend
→ /api/health
→ backend-service:3000/health
→ backend-api

## Validación backend

El backend fue probado desde dentro del clúster usando un pod temporal:

kubectl run curl-test --rm -it --image=curlimages/curl --restart=Never -- curl http://backend-service:3000/health

Respuesta obtenida:

{"status":"OK","message":"Backend funcionando"}

## Validación MongoDB

El backend logró conectarse exitosamente a MongoDB.

Mensaje observado en logs del backend:

Conexión exitosa a MongoDB

También se validó el estado de la base InventarioDB:

- Base: InventarioDB
- Collections: 0
- Objects: 0
- Estado: OK

Actualmente la base está operativa, pero aún no tiene datos cargados.

## Estado de SQL Server externo

El backend intenta conectarse correctamente usando el nombre DNS interno:

sqlserver-service

El error actual observado fue:

Failed to connect to sqlserver-service:1433 in 15000ms

Esto no representa un error del manifiesto Kubernetes. La VM de SQL Server se encuentra en el equipo de otro integrante, por lo tanto la conectividad real hacia SQL Server queda pendiente de validación cuando dicha VM esté disponible.

## Estado de LDAP externo

LDAP también fue representado mediante Service + Endpoints.

Su validación queda pendiente hasta contar con la VM correspondiente de Active Directory / LDAP.

## Estado actual

Completado:

- Despliegue de frontend en Kubernetes.
- Despliegue de backend en Kubernetes.
- Despliegue de MongoDB en Kubernetes con PVC.
- Exposición del frontend mediante NodePort.
- Comunicación frontend → backend mediante proxy /api.
- Comunicación backend → MongoDB.
- Representación de SQL Server externo mediante Service + Endpoints.
- Representación de LDAP externo mediante Service + Endpoints.

Pendiente:

- Cargar datos iniciales en MongoDB desde database-mongo/inventario.json.
- Validar conectividad real hacia SQL Server externo.
- Validar conectividad real hacia Active Directory / LDAP.
- Crear un namespace propio para aislar los recursos del proyecto.
- Agregar NetworkPolicies.
- Documentar reglas de firewall / pfSense.
- Preparar evidencia para la presentación final.

## Carga de datos iniciales en MongoDB

Se completó el archivo `database-mongo/inventario.json` con datos de inventario de hardware para equipos del laboratorio.

El archivo fue copiado al pod de MongoDB con:

kubectl cp database-mongo/inventario.json mongodb-b8c87f687-xcwk7:/tmp/inventario.json

Luego se importó en la base `InventarioDB`, colección `equipos`, mediante:

kubectl exec mongodb-b8c87f687-xcwk7 -- mongoimport --db InventarioDB --collection equipos --file /tmp/inventario.json --jsonArray

Resultado de la importación:

6 document(s) imported successfully. 0 document(s) failed to import.

Validaciones realizadas:

- Colección creada: equipos
- Cantidad de documentos: 6
- Consulta de prueba con db.equipos.findOne(): correcta

Con esto, MongoDB no solo queda desplegado en Kubernetes, sino también operativo con datos iniciales del inventario.

## Namespace dedicado

Para evitar mezclar los recursos del proyecto con otros recursos existentes en el namespace `default`, se creó un namespace dedicado:

inventario-secure

Los manifiestos Kubernetes fueron aplicados en dicho namespace usando la opción `-n inventario-secure`.

Recursos validados dentro del namespace:

- backend
- frontend
- mongodb
- backend-service
- frontend-service
- mongodb-service
- ldap-service
- sqlserver-service
- mongodb-pvc

El frontend del namespace `inventario-secure` fue expuesto mediante NodePort 30081:

http://192.168.49.2:30081

Validación del proxy `/api` en el namespace dedicado:

curl http://192.168.49.2:30081/api/health

Respuesta obtenida:

{"status":"OK","message":"Backend funcionando"}

También se volvió a importar el dataset inicial en el MongoDB del namespace `inventario-secure`, validando 6 documentos en la colección `equipos`.

## NetworkPolicies

Se agregaron manifiestos de NetworkPolicy en `k8s/network/` para aplicar un enfoque de menor privilegio dentro del namespace `inventario-secure`.

Políticas creadas:

- `default-deny-all`: bloquea por defecto tráfico ingress y egress no autorizado.
- `allow-dns-egress`: permite resolución DNS hacia kube-system.
- `allow-ingress-to-frontend`: permite ingreso externo al frontend por puerto 80.
- `allow-frontend-to-backend`: permite tráfico del frontend hacia el backend por puerto 3000.
- `allow-frontend-egress-to-backend`: permite salida del frontend hacia el backend.
- `allow-backend-to-mongodb`: permite ingreso a MongoDB solamente desde el backend.
- `allow-backend-egress-to-mongodb`: permite salida del backend hacia MongoDB por puerto 27017.
- `allow-backend-egress-to-external-services`: permite salida del backend hacia SQL Server externo y LDAP externo.

Flujo permitido:

Usuario externo
→ frontend
→ backend
→ MongoDB

También se permite:

backend
→ SQL Server externo
backend
→ LDAP externo

Flujos no autorizados por diseño:

- frontend → MongoDB
- frontend → SQL Server
- frontend → LDAP
- MongoDB → otros servicios internos
- tráfico lateral no autorizado entre pods

Luego de aplicar las NetworkPolicies, se validó que la aplicación continuara respondiendo correctamente mediante:

curl http://192.168.49.2:30081/api/health

Respuesta obtenida:

{"status":"OK","message":"Backend funcionando"}

Nota: para que las NetworkPolicies tengan enforcement real en Minikube, el clúster debe utilizar un CNI compatible con NetworkPolicies, por ejemplo Calico.
