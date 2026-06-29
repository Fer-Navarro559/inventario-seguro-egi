# Guía de integración final con VMs externas

Este documento explica cómo usar el repositorio en dos escenarios: modo local/demo y modo integración final con las VMs externas del equipo.

## 1. Modo local/demo

Este modo permite validar frontend, backend, MongoDB, Nginx y login sin depender de las VMs de SQL Server, Active Directory/LDAP o pfSense.

Servicios locales:

- Frontend: http://localhost:8080
- Backend: http://localhost:3000
- MongoDB: localhost:27017
- Login demo: habilitado con AUTH_MODE=demo

Comandos de validación:

    docker compose up --build -d
    docker compose ps
    curl http://localhost:3000/health
    curl http://localhost:3000/equipos
    curl http://localhost:8080/api/health
    curl http://localhost:8080/api/equipos

Usuarios demo:

- admin.test / password123
- profe.test / password123
- tecnico.test / password123

## 2. Modo integración final con VMs

En la integración final, las siguientes VMs deben estar disponibles:

- SQL Server
- Active Directory o servidor LDAP
- pfSense / firewall perimetral

El repositorio ya deja preparados los nombres internos que usará Kubernetes:

- sqlserver-service
- ldap-service
- backend-service
- mongodb-service
- frontend-service

## 3. Variables de entorno

Para SQL Server externo:

    SQL_SERVER=192.168.100.10
    SQL_USER=sa
    SQL_PASSWORD=change_me
    SQL_DATABASE=UbicacionDB

La IP debe reemplazarse por la IP real de la VM SQL Server.

Para Active Directory / LDAP externo:

    LDAP_URL=ldap://192.168.100.20:389
    LDAP_BASEDN=dc=itu,dc=edu
    AUTH_MODE=ldap

La IP debe reemplazarse por la IP real de la VM de Active Directory o LDAP.

Formato de usuario LDAP/OpenLDAP:

    LDAP_USER_DN_TEMPLATE=uid={{username}},dc=itu,dc=edu

Para Active Directory puede ajustarse, por ejemplo, a:

    LDAP_USER_DN_TEMPLATE={{username}}@itu.edu

o:

    LDAP_USER_DN_TEMPLATE=CN={{username}},CN=Users,DC=itu,DC=edu

Esto permite adaptar la autenticación sin modificar código.

## 4. Kubernetes

Namespace utilizado:

    inventario-secure

Aplicar manifiestos principales:

    kubectl create namespace inventario-secure
    kubectl apply -n inventario-secure -f k8s/external/
    kubectl apply -n inventario-secure -f k8s/mongodb/
    kubectl apply -n inventario-secure -f k8s/backend/
    kubectl apply -n inventario-secure -f k8s/frontend/
    kubectl apply -n inventario-secure -f k8s/network/

Validar recursos:

    kubectl get pods -n inventario-secure
    kubectl get svc -n inventario-secure
    kubectl get endpoints -n inventario-secure
    kubectl get networkpolicy -n inventario-secure

Si kubectl muestra errores contra localhost:80, significa que Minikube o el contexto de Kubernetes no están activos. Validar primero:

    minikube status
    kubectl config current-context
    kubectl cluster-info

## 5. Servicios externos en Kubernetes

Los manifiestos de k8s/external/ representan servicios externos mediante Service + Endpoints.

Archivos principales:

- k8s/external/sqlserver-external-service.yaml
- k8s/external/ldap-external-service.yaml

Antes de la integración final, actualizar las IPs reales:

- SQL Server: 192.168.100.10:1433
- LDAP / AD: 192.168.100.20:389

## 6. Frontend en Minikube

El frontend queda expuesto por NodePort:

    30081

Ejemplo de prueba:

    curl http://192.168.49.2:30081/api/health
    curl http://192.168.49.2:30081/api/equipos

La IP 192.168.49.2 corresponde a Minikube y puede variar según el entorno.

## 7. SQL Server interno opcional

La arquitectura principal usa SQL Server externo en VM.

El manifiesto:

- k8s/optional/sqlserver-deployment.yaml

solo debe usarse para pruebas aisladas si no se dispone de la VM externa.

No forma parte del despliegue principal.

## 8. Pendientes de integración del equipo

- Validar conexión real con SQL Server externo.
- Validar login real contra Active Directory/LDAP.
- Validar reglas pfSense/firewall.
