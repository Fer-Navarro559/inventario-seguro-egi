# ProyectoEGI - Ecosistema de Inventario Seguro

Proyecto Integrador EGI orientado al diseño, despliegue y validación de un sistema seguro para la gestión de inventario de equipos informáticos.

El sistema integra frontend web, backend API, MongoDB, SQL Server externo, LDAP / Active Directory externo, Docker Compose, Kubernetes, Minikube y NetworkPolicies.

## Descripción

El objetivo del proyecto es centralizar información de inventario de computadoras de laboratorio.

La arquitectura separa responsabilidades:

* El frontend permite la interacción del usuario.
* El backend concentra la lógica de negocio.
* MongoDB almacena información de hardware y componentes.
* SQL Server almacena información relacional como ubicación, aula, banco y responsables.
* LDAP / Active Directory se utiliza para autenticación institucional.
* pfSense / firewall representa el control perimetral de red.

## Arquitectura general

Flujo principal:

Usuario → Frontend → Backend → MongoDB

Servicios externos consumidos por el backend:

Backend → SQL Server externo
Backend → LDAP / Active Directory externo

En Kubernetes, SQL Server y LDAP se representan mediante `Service + Endpoints`, permitiendo que el backend use nombres DNS internos como:

* `sqlserver-service`
* `ldap-service`
* `mongodb-service`
* `backend-service`

## Tecnologías utilizadas

* Node.js
* Express
* Vite
* Nginx
* MongoDB
* SQL Server
* LDAP / Active Directory
* Docker
* Docker Compose
* Kubernetes
* Minikube
* NetworkPolicies
* Git / GitHub

## Estructura del repositorio

```text
.
├── backend-api
├── database-mongo
├── database-sql
├── docs
├── inventario-web
├── k8s
├── docker-compose.yml
└── README.md
```

## Ejecución con Docker Compose

Antes de levantar el entorno local, crear el archivo `.env` a partir del ejemplo:

```bash
cp .env.example .env
```

El archivo `.env` contiene la configuración local del backend, incluyendo MongoDB, SQL Server externo y Active Directory externo expuesto por LDAP.

Este archivo no debe subirse al repositorio.


Para levantar el entorno local:

```bash
docker compose up -d --build
```

Validar backend:

```bash
curl http://localhost:3000/health
```

Validar proxy del frontend hacia backend:

```bash
curl http://localhost:8080/api/health
```

Respuesta esperada:

```json
{"status":"OK","message":"Backend funcionando"}
```

Nota: el backend puede tardar unos segundos en responder porque intenta conectarse a SQL Server externo antes de iniciar completamente.

## Despliegue con Kubernetes / Minikube

El despliegue Kubernetes se encuentra en la carpeta:

```text
k8s/
```

Namespace utilizado:

```text
inventario-secure
```

Aplicar manifiestos:

```bash
kubectl apply -n inventario-secure -f k8s/external/
kubectl apply -n inventario-secure -f k8s/mongodb/
kubectl apply -n inventario-secure -f k8s/backend/
kubectl apply -n inventario-secure -f k8s/frontend/
kubectl apply -n inventario-secure -f k8s/network/
```

Validar recursos:

```bash
kubectl get pods -n inventario-secure
kubectl get svc -n inventario-secure
kubectl get endpoints -n inventario-secure
kubectl get pvc -n inventario-secure
kubectl get networkpolicy -n inventario-secure
```

El frontend queda expuesto por NodePort:

```text
http://192.168.49.2:30081
```

Validación funcional:

```bash
curl http://192.168.49.2:30081/api/health
```

## MongoDB

MongoDB se despliega dentro de Kubernetes con un PVC para persistencia.

Dataset inicial:

```text
database-mongo/inventario.json
```

Se validó la importación de 6 documentos en:

```text
Base: InventarioDB
Colección: equipos
```

## SQL Server y LDAP externos

SQL Server y LDAP no se despliegan dentro del clúster Kubernetes.

Se representan mediante:

* `sqlserver-service`
* `ldap-service`

La validación real de conectividad queda pendiente hasta contar con las máquinas virtuales correspondientes.

## NetworkPolicies

Se agregaron NetworkPolicies en:

```text
k8s/network/
```

Objetivo:

* Bloquear tráfico no autorizado por defecto.
* Permitir ingreso externo al frontend.
* Permitir frontend → backend.
* Permitir backend → MongoDB.
* Permitir backend → SQL Server externo.
* Permitir backend → LDAP externo.
* Permitir resolución DNS dentro del clúster.

Nota: para que las NetworkPolicies tengan efecto real en Minikube, el clúster debe usar un CNI compatible, por ejemplo Calico.

## Documentación adicional

* `docs/despliegue-kubernetes.md`
* `docs/evidencia-validacion-kubernetes.md`
* `docs/Guia_Despliegue_Rol3.docx`

## Estado actual

Completado:

* Frontend, backend y MongoDB contenerizados.
* Docker Compose validado.
* Despliegue Kubernetes en namespace dedicado.
* MongoDB con PVC y datos iniciales.
* SQL Server y LDAP representados como servicios externos.
* NetworkPolicies creadas y aplicadas.
* Documentación y evidencia de validación agregadas.

Pendiente:

* Validar conectividad real con SQL Server externo.
* Validar conectividad real con LDAP / Active Directory externo.
* Integrar reglas definitivas de pfSense / firewall.
* Completar pruebas end-to-end con todos los servicios externos disponibles.

## Guía de integración final con VMs

Para conectar el repositorio con las VMs externas de SQL Server, Active Directory/LDAP y pfSense, consultar:

    docs/guia-integracion-vms.md
