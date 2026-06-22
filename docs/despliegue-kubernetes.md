# Despliegue Kubernetes - Estado Actual

## Rama de trabajo

El despliegue Kubernetes se encuentra desarrollado en la rama:

```bash
feature/k8s-devops-architecture
# Despliegue Kubernetes - Estado Actual

## Rama de trabajo

El despliegue Kubernetes se encuentra desarrollado en la rama:

```bash
feature/k8s-devops-architecture
```

## Arquitectura implementada

El sistema fue desplegado en Minikube separando los servicios internos del clúster y los servicios externos.

### Servicios desplegados dentro de Kubernetes

* Frontend `inventario-web`
* Backend `backend-api`
* MongoDB `inventario-db`

### Servicios externos representados en Kubernetes

* SQL Server externo mediante `Service + Endpoints`
* Active Directory / LDAP externo mediante `Service + Endpoints`

Esto permite que el backend no dependa directamente de direcciones IP externas, sino de nombres DNS internos del clúster:

```text
sqlserver-service
ldap-service
mongodb-service
backend-service
```

## Componentes creados

Estructura Kubernetes actual:

```text
k8s
├── backend
│   ├── backend-configmap.yaml
│   ├── backend-deployment.yaml
│   ├── backend-secret.yaml
│   └── backend-service.yaml
├── external
│   ├── ldap-external-service.yaml
│   └── sqlserver-external-service.yaml
├── frontend
│   ├── frontend-deployment.yaml
│   └── frontend-service.yaml
├── mongodb
│   ├── mongodb-deployment.yaml
│   ├── mongodb-pvc.yaml
│   └── mongodb-service.yaml
└── network
```

## Validaciones realizadas

### Estado de pods

Los pods principales del sistema fueron desplegados correctamente:

```text
backend    Running
frontend   Running
mongodb    Running
```

### Servicios Kubernetes

Se crearon correctamente los siguientes servicios:

```text
backend-service     ClusterIP   3000/TCP
frontend-service    NodePort    80:30080/TCP
mongodb-service     ClusterIP   27017/TCP
ldap-service        ClusterIP   389/TCP
sqlserver-service   ClusterIP   1433/TCP
```

### Endpoints externos

Los servicios externos quedaron representados mediante Endpoints:

```text
ldap-service        192.168.100.20:389
sqlserver-service   192.168.100.10:1433
```

### Validación frontend

El frontend quedó expuesto mediante NodePort:

```text
http://192.168.49.2:30080
```

La respuesta HTML del frontend fue validada correctamente desde la VM.

### Validación del proxy `/api`

El frontend utiliza Nginx para redirigir llamadas desde `/api` hacia el backend interno.

Prueba ejecutada:

```bash
curl http://192.168.49.2:30080/api/health
```

Respuesta obtenida:

```json
{"status":"OK","message":"Backend funcionando"}
```

Esto confirma la ruta:

```text
Usuario / navegador
   ↓
frontend-service:30080
   ↓
Nginx frontend
   ↓
/api/health
   ↓
backend-service:3000/health
   ↓
backend-api
```

### Validación backend

El backend fue probado desde dentro del clúster usando un pod temporal:

```bash
kubectl run curl-test --rm -it --image=curlimages/curl --restart=Never -- \
curl http://backend-service:3000/health
```

Respuesta obtenida:

```json
{"status":"OK","message":"Backend funcionando"}
```

### Validación MongoDB

El backend logró conectarse exitosamente a MongoDB:

```text
Conexión exitosa a MongoDB
```

También se validó el estado de la base `InventarioDB`:

```text
db: InventarioDB
collections: 0
objects: 0
ok: 1
```

Actualmente la base está operativa, pero aún no tiene datos cargados.

## Estado de SQL Server externo

El backend intenta conectarse correctamente usando el nombre DNS interno:

```text
sqlserver-service
```

El error actual es:

```text
Failed to connect to sqlserver-service:1433 in 15000ms
```

Esto no representa un error del manifiesto Kubernetes, sino una dependencia externa pendiente. La VM de SQL Server se encuentra en el equipo de otro integrante, por lo tanto la conectividad hacia SQL Server queda pendiente de validación cuando dicha VM esté disponible.

## Estado de LDAP externo

LDAP también fue representado mediante `Service + Endpoints`, pero su validación queda pendiente hasta contar con la VM correspondiente de Active Directory / LDAP.

## Pendientes

* Cargar datos iniciales en MongoDB desde `database-mongo/inventario.json`.
* Validar conectividad real hacia SQL Server externo.
* Validar conectividad real hacia Active Directory / LDAP.
* Crear un namespace propio para aislar los recursos del proyecto.
* Agregar NetworkPolicies.
* Documentar reglas de firewall / pfSense.
* Preparar evidencia para la presentación final.

Arquitectura implementada

El sistema fue desplegado en Minikube separando los servicios internos del clúster y los servicios externos.

Servicios desplegados dentro de Kubernetes
Frontend inventario-web
Backend backend-api
MongoDB inventario-db
Servicios externos representados en Kubernetes
SQL Server externo mediante Service + Endpoints
Active Directory / LDAP externo mediante Service + Endpoints

Esto permite que el backend no dependa directamente de direcciones IP externas, sino de nombres DNS internos del clúster:

sqlserver-service
ldap-service
mongodb-service
backend-service
Componentes creados

Estructura Kubernetes actual:

k8s
├── backend
│   ├── backend-configmap.yaml
│   ├── backend-deployment.yaml
│   ├── backend-secret.yaml
│   └── backend-service.yaml
├── external
│   ├── ldap-external-service.yaml
│   └── sqlserver-external-service.yaml
├── frontend
│   ├── frontend-deployment.yaml
│   └── frontend-service.yaml
├── mongodb
│   ├── mongodb-deployment.yaml
│   ├── mongodb-pvc.yaml
│   └── mongodb-service.yaml
└── network
Validaciones realizadas
Estado de pods

Los pods principales del sistema fueron desplegados correctamente:

backend    Running
frontend   Running
mongodb    Running
Servicios Kubernetes

Se crearon correctamente los siguientes servicios:

backend-service     ClusterIP   3000/TCP
frontend-service    NodePort    80:30080/TCP
mongodb-service     ClusterIP   27017/TCP
ldap-service        ClusterIP   389/TCP
sqlserver-service   ClusterIP   1433/TCP
Endpoints externos

Los servicios externos quedaron representados mediante Endpoints:

ldap-service        192.168.100.20:389
sqlserver-service   192.168.100.10:1433
Validación frontend

El frontend quedó expuesto mediante NodePort:

http://192.168.49.2:30080

La respuesta HTML del frontend fue validada correctamente desde la VM.

Validación del proxy /api

El frontend utiliza Nginx para redirigir llamadas desde /api hacia el backend interno.

Prueba ejecutada:

curl http://192.168.49.2:30080/api/health

Respuesta obtenida:

{"status":"OK","message":"Backend funcionando"}

Esto confirma la ruta:

Usuario / navegador
   ↓
frontend-service:30080
   ↓
Nginx frontend
   ↓
/api/health
   ↓
backend-service:3000/health
   ↓
backend-api
Validación backend

El backend fue probado desde dentro del clúster usando un pod temporal:

kubectl run curl-test --rm -it --image=curlimages/curl --restart=Never -- \
curl http://backend-service:3000/health

Respuesta obtenida:

{"status":"OK","message":"Backend funcionando"}
Validación MongoDB

El backend logró conectarse exitosamente a MongoDB:

Conexión exitosa a MongoDB

También se validó el estado de la base InventarioDB:

db: InventarioDB
collections: 0
objects: 0
ok: 1

Actualmente la base está operativa, pero aún no tiene datos cargados.

Estado de SQL Server externo

El backend intenta conectarse correctamente usando el nombre DNS interno:

sqlserver-service

El error actual es:

Failed to connect to sqlserver-service:1433 in 15000ms

Esto no representa un error del manifiesto Kubernetes, sino una dependencia externa pendiente. La VM de SQL Server se encuentra en el equipo de otro integrante, por lo tanto la conectividad hacia SQL Server queda pendiente de validación cuando dicha VM esté disponible.

Estado de LDAP externo

LDAP también fue representado mediante Service + Endpoints, pero su validación queda pendiente hasta contar con la VM correspondiente de Active Directory / LDAP.

Pendientes
Cargar datos iniciales en MongoDB desde database-mongo/inventario.json.
Validar conectividad real hacia SQL Server externo.
Validar conectividad real hacia Active Directory / LDAP.
Crear un namespace propio para aislar los recursos del proyecto.
Agregar NetworkPolicies.
Documentar reglas de firewall / pfSense.
Preparar evidencia para la presentación final.
